import { ethers } from "ethers";
import { getProvider, isBlockchainConfigured } from "./provider";
import { PropertyTokenABI } from "../../shared/abis";
import { storage } from "../storage";

let listening = false;

export function startEventListeners(): void {
  if (!isBlockchainConfigured() || listening) {
    if (!isBlockchainConfigured()) {
      console.log("[Blockchain] No blockchain config found - running in database-only mode");
    }
    return;
  }

  listening = true;
  const provider = getProvider();
  const tokenAddress = process.env.PROPERTY_TOKEN_ADDRESS;

  if (!tokenAddress) return;

  const contract = new ethers.Contract(tokenAddress, PropertyTokenABI, provider);

  contract.on("Transfer", async (from: string, to: string, value: bigint) => {
    const amount = ethers.formatUnits(value, 18);
    console.log(`[Blockchain] Transfer: ${from} -> ${to} (${amount} tokens)`);

    try {
      await storage.createAuditLog({
        action: "on-chain_transfer",
        details: `Transfer ${amount} tokens from ${from.slice(0, 8)}... to ${to.slice(0, 8)}...`,
      });
    } catch (err) {
      console.error("[Blockchain] Error logging transfer:", err);
    }
  });

  contract.on("Whitelisted", async (account: string, status: boolean) => {
    console.log(`[Blockchain] Whitelist: ${account} -> ${status}`);

    try {
      await storage.createAuditLog({
        action: "on-chain_whitelist",
        details: `Address ${account.slice(0, 8)}... whitelist status: ${status}`,
      });
    } catch (err) {
      console.error("[Blockchain] Error logging whitelist:", err);
    }
  });

  console.log("[Blockchain] Event listeners started for token:", tokenAddress);
}

export function stopEventListeners(): void {
  listening = false;
  console.log("[Blockchain] Event listeners stopped");
}
