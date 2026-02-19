import { storage } from "../storage";
import { isBlockchainConfigured } from "../blockchain/provider";
import { getBalance } from "../blockchain/propertyToken";
import type { Property, InsertProperty } from "@shared/schema";

export async function listProperties(): Promise<Property[]> {
  return storage.getProperties();
}

export async function getProperty(id: string): Promise<Property | undefined> {
  return storage.getProperty(id);
}

export async function createProperty(data: InsertProperty): Promise<Property> {
  const prop = await storage.createProperty(data);
  await storage.createAuditLog({
    action: "Property listed",
    details: `Property "${prop.name}" listed with value $${prop.totalValue}`,
  });
  return prop;
}

export async function getTokenBalance(propertyTokenAddress: string, walletAddress: string): Promise<string> {
  if (!isBlockchainConfigured()) return "0";
  return getBalance(propertyTokenAddress, walletAddress);
}

export async function purchaseTokens(
  userId: string,
  propertyId: string,
  tokenCount: number,
  txHash?: string,
  walletAddress?: string
): Promise<{ success: boolean }> {
  const prop = await storage.getProperty(propertyId);
  if (!prop) throw new Error("Property not found");

  const available = prop.totalTokens - prop.soldTokens;
  if (tokenCount > available) throw new Error("Not enough tokens available");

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
    txHash: txHash || null,
    walletAddress: walletAddress || null,
  });

  await storage.createAuditLog({
    action: "Token purchase",
    userId,
    details: `${tokenCount} tokens purchased for ${prop.name} at $${prop.tokenPrice}/token`,
  });

  return { success: true };
}
