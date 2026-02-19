import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import * as propertyService from "./services/property.service";
import * as marketplaceService from "./services/marketplace.service";
import * as yieldService from "./services/yield.service";
import * as lendingService from "./services/lending.service";
import * as complianceService from "./services/compliance.service";
import { isBlockchainConfigured } from "./blockchain/provider";
import { startEventListeners } from "./blockchain/eventListener";

const buySchema = z.object({
  userId: z.string().min(1),
  propertyId: z.string().min(1),
  tokenCount: z.number().int().positive(),
  txHash: z.string().optional(),
  walletAddress: z.string().optional(),
});

const marketOrderSchema = z.object({
  userId: z.string().min(1),
  propertyId: z.string().min(1),
  orderType: z.enum(["buy", "sell"]),
  tokenCount: z.number().int().positive(),
  pricePerToken: z.string().min(1),
  status: z.enum(["open", "filled", "cancelled"]).optional().default("open"),
  txHash: z.string().optional(),
  walletAddress: z.string().optional(),
});

const kycUpdateSchema = z.object({
  kycStatus: z.enum(["pending", "approved", "rejected"]),
});

const yieldDistSchema = z.object({
  propertyId: z.string().min(1),
  totalAmount: z.string().min(1),
});

const loanSchema = z.object({
  userId: z.string().min(1),
  propertyId: z.string().min(1),
  collateralTokens: z.number().int().positive(),
  loanAmount: z.string().min(1),
  txHash: z.string().optional(),
  walletAddress: z.string().optional(),
});

const walletLinkSchema = z.object({
  walletAddress: z.string().min(1),
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  startEventListeners();

  app.get("/api/blockchain/status", (_req, res) => {
    res.json({
      configured: isBlockchainConfigured(),
      network: process.env.SEPOLIA_RPC_URL ? "sepolia" : "none",
      contracts: {
        propertyToken: process.env.PROPERTY_TOKEN_ADDRESS || null,
        marketplace: process.env.MARKETPLACE_ADDRESS || null,
        yieldDistributor: process.env.YIELD_DISTRIBUTOR_ADDRESS || null,
        lendingPool: process.env.LENDING_POOL_ADDRESS || null,
      },
    });
  });

  app.get("/api/users", async (_req, res) => {
    const users = await storage.getUsers();
    res.json(users);
  });

  app.patch("/api/users/:id/kyc", async (req, res) => {
    try {
      const parsed = kycUpdateSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ message: "Invalid kycStatus" });
      const result = await complianceService.verifyKyc(req.params.id, parsed.data.kycStatus as "approved" | "rejected");
      res.json(result);
    } catch (err: any) {
      res.status(404).json({ message: err.message });
    }
  });

  app.patch("/api/users/:id/wallet", async (req, res) => {
    try {
      const parsed = walletLinkSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ message: "walletAddress required" });
      const user = await storage.updateUserWallet(req.params.id, parsed.data.walletAddress);
      if (!user) return res.status(404).json({ message: "User not found" });
      res.json(user);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/properties", async (_req, res) => {
    const props = await propertyService.listProperties();
    res.json(props);
  });

  app.get("/api/properties/:id", async (req, res) => {
    const prop = await propertyService.getProperty(req.params.id);
    if (!prop) return res.status(404).json({ message: "Property not found" });
    res.json(prop);
  });

  app.post("/api/properties", async (req, res) => {
    try {
      const prop = await propertyService.createProperty(req.body);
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
      const result = await propertyService.purchaseTokens(
        parsed.data.userId,
        parsed.data.propertyId,
        parsed.data.tokenCount,
        parsed.data.txHash,
        parsed.data.walletAddress
      );
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.get("/api/market-orders", async (_req, res) => {
    const orders = await marketplaceService.listOrders();
    res.json(orders);
  });

  app.post("/api/market-orders", async (req, res) => {
    try {
      const parsed = marketOrderSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.message });
      }
      const order = await marketplaceService.createOrder(parsed.data);
      res.status(201).json(order);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.get("/api/transactions/:userId", async (req, res) => {
    const walletAddress = req.query.walletAddress as string | undefined;
    const txs = await storage.getTransactions(req.params.userId);
    if (walletAddress) {
      const walletTxs = await storage.getTransactionsByWallet(walletAddress);
      const allIds = new Set(txs.map(t => t.id));
      for (const wt of walletTxs) {
        if (!allIds.has(wt.id)) {
          txs.push(wt);
        }
      }
      txs.sort((a, b) => {
        const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return db - da;
      });
    }
    res.json(txs);
  });

  app.get("/api/yield-distributions", async (_req, res) => {
    const dists = await yieldService.listDistributions();
    res.json(dists);
  });

  app.post("/api/yield-distributions", async (req, res) => {
    try {
      const parsed = yieldDistSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "propertyId and totalAmount required" });
      }
      const dist = await yieldService.distributeYield(parsed.data.propertyId, parsed.data.totalAmount);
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

  app.get("/api/loans/:userId", async (req, res) => {
    try {
      const userLoans = await lendingService.getUserLoans(req.params.userId);
      res.json(userLoans);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.get("/api/loans", async (_req, res) => {
    try {
      const allLoans = await lendingService.getAllLoans();
      res.json(allLoans);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  });

  app.post("/api/loans", async (req, res) => {
    try {
      const parsed = loanSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "userId, propertyId, collateralTokens, loanAmount required" });
      }
      const loan = await lendingService.createLoan(parsed.data);
      res.status(201).json(loan);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.post("/api/loans/:id/repay", async (req, res) => {
    try {
      const { userId } = req.body;
      if (!userId) return res.status(400).json({ message: "userId required" });
      const loan = await lendingService.repayLoan(req.params.id, userId);
      res.json(loan);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  return httpServer;
}
