import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";

const buySchema = z.object({
  userId: z.string().min(1),
  propertyId: z.string().min(1),
  tokenCount: z.number().int().positive(),
});

const marketOrderSchema = z.object({
  userId: z.string().min(1),
  propertyId: z.string().min(1),
  orderType: z.enum(["buy", "sell"]),
  tokenCount: z.number().int().positive(),
  pricePerToken: z.string().min(1),
  status: z.enum(["open", "filled", "cancelled"]).optional().default("open"),
});

const kycUpdateSchema = z.object({
  kycStatus: z.enum(["pending", "approved", "rejected"]),
});

const yieldDistSchema = z.object({
  propertyId: z.string().min(1),
  totalAmount: z.string().min(1),
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get("/api/users", async (_req, res) => {
    const users = await storage.getUsers();
    res.json(users);
  });

  app.patch("/api/users/:id/kyc", async (req, res) => {
    const parsed = kycUpdateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid kycStatus" });
    const user = await storage.updateUserKyc(req.params.id, parsed.data.kycStatus);
    if (!user) return res.status(404).json({ message: "User not found" });
    await storage.createAuditLog({
      action: `KYC status updated to ${parsed.data.kycStatus}`,
      userId: req.params.id,
      details: `User ${user.username} KYC status changed to ${parsed.data.kycStatus}`,
    });
    res.json(user);
  });

  app.get("/api/properties", async (_req, res) => {
    const props = await storage.getProperties();
    res.json(props);
  });

  app.get("/api/properties/:id", async (req, res) => {
    const prop = await storage.getProperty(req.params.id);
    if (!prop) return res.status(404).json({ message: "Property not found" });
    res.json(prop);
  });

  app.post("/api/properties", async (req, res) => {
    try {
      const prop = await storage.createProperty(req.body);
      await storage.createAuditLog({
        action: "Property listed",
        details: `Property "${prop.name}" listed with value $${prop.totalValue}`,
      });
      res.status(201).json(prop);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.get("/api/holdings/:userId", async (req, res) => {
    const h = await storage.getHoldings(req.params.userId);
    res.json(h);
  });

  app.post("/api/holdings/buy", async (req, res) => {
    try {
      const parsed = buySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "userId, propertyId, tokenCount required" });
      }
      const { userId, propertyId, tokenCount } = parsed.data;

      const prop = await storage.getProperty(propertyId);
      if (!prop) return res.status(404).json({ message: "Property not found" });

      const available = prop.totalTokens - prop.soldTokens;
      if (tokenCount > available) {
        return res.status(400).json({ message: "Not enough tokens available" });
      }

      const totalCost = tokenCount * Number(prop.tokenPrice);

      const existing = await storage.getHoldingByUserAndProperty(userId, propertyId);
      if (existing) {
        await storage.updateHoldingTokens(existing.id, tokenCount);
      } else {
        await storage.createHolding({
          userId,
          propertyId,
          tokenCount,
          purchasePrice: prop.tokenPrice,
        });
      }

      await storage.updatePropertySoldTokens(propertyId, tokenCount);

      await storage.createTransaction({
        userId,
        propertyId,
        type: "purchase",
        amount: totalCost.toString(),
        description: `Purchased ${tokenCount} tokens of ${prop.name}`,
      });

      await storage.createAuditLog({
        action: "Token purchase",
        userId,
        details: `${tokenCount} tokens purchased for ${prop.name} at $${prop.tokenPrice}/token`,
      });

      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/market-orders", async (_req, res) => {
    const orders = await storage.getMarketOrders();
    res.json(orders);
  });

  app.post("/api/market-orders", async (req, res) => {
    try {
      const parsed = marketOrderSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.message });
      }
      const order = await storage.createMarketOrder(parsed.data);
      await storage.createAuditLog({
        action: `Market order placed`,
        userId: parsed.data.userId,
        details: `${parsed.data.orderType} order: ${parsed.data.tokenCount} tokens at $${parsed.data.pricePerToken}`,
      });
      res.status(201).json(order);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.get("/api/transactions/:userId", async (req, res) => {
    const txs = await storage.getTransactions(req.params.userId);
    res.json(txs);
  });

  app.get("/api/yield-distributions", async (_req, res) => {
    const dists = await storage.getYieldDistributions();
    res.json(dists);
  });

  app.post("/api/yield-distributions", async (req, res) => {
    try {
      const parsed = yieldDistSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "propertyId and totalAmount required" });
      }
      const { propertyId, totalAmount } = parsed.data;

      const prop = await storage.getProperty(propertyId);
      if (!prop) return res.status(404).json({ message: "Property not found" });

      const perTokenAmount = prop.soldTokens > 0 ? Number(totalAmount) / prop.soldTokens : 0;

      const dist = await storage.createYieldDistribution({
        propertyId,
        totalAmount,
        perTokenAmount: perTokenAmount.toFixed(4),
      });

      const propHoldings = await storage.getHoldingsByProperty(propertyId);
      for (const h of propHoldings) {
        const amount = h.tokenCount * perTokenAmount;
        await storage.createTransaction({
          userId: h.userId,
          propertyId,
          type: "yield_distribution",
          amount: amount.toFixed(2),
          description: `Rental yield from ${prop.name}`,
        });
      }

      await storage.createAuditLog({
        action: "Yield distribution",
        details: `$${totalAmount} distributed for ${prop.name} ($${perTokenAmount.toFixed(4)}/token)`,
      });

      res.status(201).json(dist);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/milestones", async (_req, res) => {
    const ms = await storage.getMilestones();
    res.json(ms);
  });

  app.get("/api/audit-logs", async (_req, res) => {
    const logs = await storage.getAuditLogs();
    res.json(logs);
  });

  return httpServer;
}
