import { ethers } from "ethers";
import { getProvider, isBlockchainConfigured } from "./provider";
import { PropertyTokenABI, MarketplaceABI, YieldDistributorABI, LendingPoolABI } from "../../shared/abis";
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
  const marketplaceAddress = process.env.MARKETPLACE_ADDRESS;
  const yieldDistAddress = process.env.YIELD_DISTRIBUTOR_ADDRESS;
  const lendingPoolAddress = process.env.LENDING_POOL_ADDRESS;

  if (tokenAddress) {
    const tokenContract = new ethers.Contract(tokenAddress, PropertyTokenABI, provider);

    tokenContract.on("Transfer", async (from: string, to: string, value: bigint, event: any) => {
      const amount = ethers.formatUnits(value, 18);
      console.log(`[Blockchain] Transfer: ${from} -> ${to} (${amount} tokens)`);
      try {
        await storage.createAuditLog({
          action: "on-chain_transfer",
          details: `Transfer ${amount} tokens from ${from.slice(0, 8)}... to ${to.slice(0, 8)}... | txHash: ${event?.log?.transactionHash || "unknown"}`,
        });
      } catch (err) {
        console.error("[Blockchain] Error logging transfer:", err);
      }
    });

    tokenContract.on("Whitelisted", async (account: string, status: boolean) => {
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

  if (marketplaceAddress) {
    const marketContract = new ethers.Contract(marketplaceAddress, MarketplaceABI, provider);

    marketContract.on("OrderCreated", async (orderId: bigint, seller: string, tokenAddress: string, tokenAmount: bigint, pricePerToken: bigint) => {
      const amount = ethers.formatUnits(tokenAmount, 18);
      const price = ethers.formatEther(pricePerToken);
      console.log(`[Blockchain] OrderCreated #${orderId}: ${seller} selling ${amount} tokens at ${price} ETH`);
      try {
        await storage.createAuditLog({
          action: "on-chain_order_created",
          details: `Order #${orderId}: ${seller.slice(0, 8)}... selling ${amount} tokens at ${price} ETH/token`,
        });
      } catch (err) {
        console.error("[Blockchain] Error logging order:", err);
      }
    });

    marketContract.on("OrderFilled", async (orderId: bigint, buyer: string, tokenAmount: bigint, totalPrice: bigint) => {
      const amount = ethers.formatUnits(tokenAmount, 18);
      const price = ethers.formatEther(totalPrice);
      console.log(`[Blockchain] OrderFilled #${orderId}: ${buyer} bought ${amount} tokens for ${price} ETH`);
      try {
        await storage.createAuditLog({
          action: "on-chain_order_filled",
          details: `Order #${orderId} filled by ${buyer.slice(0, 8)}...: ${amount} tokens for ${price} ETH`,
        });
      } catch (err) {
        console.error("[Blockchain] Error logging order fill:", err);
      }
    });

    marketContract.on("OrderCancelled", async (orderId: bigint) => {
      console.log(`[Blockchain] OrderCancelled #${orderId}`);
      try {
        await storage.createAuditLog({
          action: "on-chain_order_cancelled",
          details: `Order #${orderId} cancelled`,
        });
      } catch (err) {
        console.error("[Blockchain] Error logging order cancel:", err);
      }
    });

    console.log("[Blockchain] Event listeners started for marketplace:", marketplaceAddress);
  }

  if (yieldDistAddress) {
    const yieldContract = new ethers.Contract(yieldDistAddress, YieldDistributorABI, provider);

    yieldContract.on("YieldClaimed", async (holder: string, amount: bigint) => {
      const claimed = ethers.formatUnits(amount, 18);
      console.log(`[Blockchain] YieldClaimed: ${holder} claimed ${claimed}`);
      try {
        await storage.createAuditLog({
          action: "on-chain_yield_claimed",
          details: `${holder.slice(0, 8)}... claimed ${claimed} ETH in yield`,
        });
      } catch (err) {
        console.error("[Blockchain] Error logging yield claim:", err);
      }
    });

    console.log("[Blockchain] Event listeners started for yield distributor:", yieldDistAddress);
  }

  if (lendingPoolAddress) {
    const lendingContract = new ethers.Contract(lendingPoolAddress, LendingPoolABI, provider);

    lendingContract.on("LoanCreated", async (loanId: bigint, borrower: string, collateral: bigint, loanAmount: bigint) => {
      const col = ethers.formatUnits(collateral, 18);
      const amount = ethers.formatEther(loanAmount);
      console.log(`[Blockchain] LoanCreated #${loanId}: ${borrower} collateral=${col} loan=${amount}`);
      try {
        await storage.createAuditLog({
          action: "on-chain_loan_created",
          details: `Loan #${loanId} by ${borrower.slice(0, 8)}...: collateral ${col} tokens, loan ${amount} ETH`,
        });
      } catch (err) {
        console.error("[Blockchain] Error logging loan:", err);
      }
    });

    lendingContract.on("LoanRepaid", async (loanId: bigint, borrower: string, repayAmount: bigint) => {
      const amount = ethers.formatEther(repayAmount);
      console.log(`[Blockchain] LoanRepaid #${loanId}: ${borrower} repaid ${amount}`);
      try {
        await storage.createAuditLog({
          action: "on-chain_loan_repaid",
          details: `Loan #${loanId} repaid by ${borrower.slice(0, 8)}...: ${amount} ETH`,
        });
      } catch (err) {
        console.error("[Blockchain] Error logging loan repay:", err);
      }
    });

    console.log("[Blockchain] Event listeners started for lending pool:", lendingPoolAddress);
  }
}

export function stopEventListeners(): void {
  listening = false;
  console.log("[Blockchain] Event listeners stopped");
}
