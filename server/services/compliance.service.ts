import { storage } from "../storage";
import { isBlockchainConfigured } from "../blockchain/provider";
import { whitelistUser } from "../blockchain/propertyToken";

export async function verifyKyc(userId: string, status: "approved" | "rejected"): Promise<{ success: boolean; txHash?: string | null }> {
  const user = await storage.updateUserKyc(userId, status);
  if (!user) throw new Error("User not found");

  let txHash: string | null = null;

  if (status === "approved" && user.walletAddress && isBlockchainConfigured()) {
    const tokenAddress = process.env.PROPERTY_TOKEN_ADDRESS;
    if (tokenAddress) {
      txHash = await whitelistUser(tokenAddress, user.walletAddress);
    }
  }

  await storage.createAuditLog({
    action: `KYC ${status}`,
    userId,
    details: `User ${user.username} KYC status changed to ${status}${txHash ? ` (tx: ${txHash})` : ""}`,
  });

  return { success: true, txHash };
}

export async function checkWhitelistStatus(walletAddress: string): Promise<boolean> {
  if (!isBlockchainConfigured()) return false;
  const { isWhitelisted } = await import("../blockchain/propertyToken");
  const tokenAddress = process.env.PROPERTY_TOKEN_ADDRESS;
  if (!tokenAddress) return false;
  return isWhitelisted(tokenAddress, walletAddress);
}
