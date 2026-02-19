import { storage } from "../storage";
import type { MarketOrder, InsertMarketOrder } from "@shared/schema";

export async function listOrders(): Promise<MarketOrder[]> {
  return storage.getMarketOrders();
}

export async function createOrder(data: InsertMarketOrder): Promise<MarketOrder> {
  if (data.orderType === "sell") {
    const holdings = await storage.getHoldings(data.userId);
    const holding = holdings.find((h) => h.propertyId === data.propertyId);
    if (!holding || holding.tokenCount < data.tokenCount) {
      throw new Error("Insufficient token holdings to create sell order");
    }
  }

  const order = await storage.createMarketOrder(data);

  await storage.createAuditLog({
    action: `Market order placed`,
    userId: data.userId,
    details: `${data.orderType} order: ${data.tokenCount} tokens at $${data.pricePerToken}`,
  });

  return order;
}
