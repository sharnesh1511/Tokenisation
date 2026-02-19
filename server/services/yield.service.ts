import { storage } from "../storage";
import type { YieldDistribution } from "@shared/schema";

export async function listDistributions(): Promise<YieldDistribution[]> {
  return storage.getYieldDistributions();
}

export async function distributeYield(
  propertyId: string,
  totalAmount: string
): Promise<YieldDistribution> {
  const prop = await storage.getProperty(propertyId);
  if (!prop) throw new Error("Property not found");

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

  return dist;
}
