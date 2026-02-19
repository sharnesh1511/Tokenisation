import { Contract, JsonRpcSigner, formatUnits, parseUnits, parseEther } from "ethers";
import { PropertyTokenABI, MarketplaceABI, YieldDistributorABI, LendingPoolABI } from "../../../shared/abis";

const CONTRACTS = {
  propertyToken: import.meta.env.VITE_PROPERTY_TOKEN_ADDRESS || "",
  marketplace: import.meta.env.VITE_MARKETPLACE_ADDRESS || "",
  yieldDistributor: import.meta.env.VITE_YIELD_DISTRIBUTOR_ADDRESS || "",
  lendingPool: import.meta.env.VITE_LENDING_POOL_ADDRESS || "",
};

export function isBlockchainAvailable(): boolean {
  return Boolean(CONTRACTS.propertyToken || CONTRACTS.marketplace);
}

export function getContractAddresses() {
  return CONTRACTS;
}

export function getPropertyTokenContract(address: string, signer: JsonRpcSigner): Contract {
  return new Contract(address, PropertyTokenABI, signer);
}

export function getMarketplaceContract(signer: JsonRpcSigner): Contract {
  return new Contract(CONTRACTS.marketplace, MarketplaceABI, signer);
}

export function getYieldDistributorContract(signer: JsonRpcSigner): Contract {
  return new Contract(CONTRACTS.yieldDistributor, YieldDistributorABI, signer);
}

export function getLendingPoolContract(signer: JsonRpcSigner): Contract {
  return new Contract(CONTRACTS.lendingPool, LendingPoolABI, signer);
}

export async function getTokenBalance(tokenAddress: string, walletAddress: string, signer: JsonRpcSigner): Promise<string> {
  const contract = getPropertyTokenContract(tokenAddress, signer);
  const balance = await contract.balanceOf(walletAddress);
  return formatUnits(balance, 18);
}

export async function approveTokens(tokenAddress: string, spenderAddress: string, amount: string, signer: JsonRpcSigner): Promise<string> {
  const contract = getPropertyTokenContract(tokenAddress, signer);
  const tx = await contract.approve(spenderAddress, parseUnits(amount, 18));
  const receipt = await tx.wait();
  return receipt.hash;
}

export async function transferTokens(tokenAddress: string, toAddress: string, amount: string, signer: JsonRpcSigner): Promise<string> {
  const contract = getPropertyTokenContract(tokenAddress, signer);
  const tx = await contract.transfer(toAddress, parseUnits(amount, 18));
  const receipt = await tx.wait();
  return receipt.hash;
}

export async function createSellOrder(
  tokenAddress: string,
  tokenAmount: number,
  pricePerToken: string,
  signer: JsonRpcSigner
): Promise<string> {
  await approveTokens(tokenAddress, CONTRACTS.marketplace, tokenAmount.toString(), signer);
  const marketplace = getMarketplaceContract(signer);
  const tx = await marketplace.createSellOrder(
    tokenAddress,
    parseUnits(tokenAmount.toString(), 18),
    parseEther(pricePerToken)
  );
  const receipt = await tx.wait();
  return receipt.hash;
}

export async function buyMarketOrder(orderId: number, totalPrice: string, signer: JsonRpcSigner): Promise<string> {
  const marketplace = getMarketplaceContract(signer);
  const tx = await marketplace.buyOrder(orderId, { value: parseEther(totalPrice) });
  const receipt = await tx.wait();
  return receipt.hash;
}

export async function cancelMarketOrder(orderId: number, signer: JsonRpcSigner): Promise<string> {
  const marketplace = getMarketplaceContract(signer);
  const tx = await marketplace.cancelOrder(orderId);
  const receipt = await tx.wait();
  return receipt.hash;
}

export async function claimYield(signer: JsonRpcSigner): Promise<string> {
  const contract = getYieldDistributorContract(signer);
  const tx = await contract.claimYield();
  const receipt = await tx.wait();
  return receipt.hash;
}

export async function getClaimableYield(walletAddress: string, signer: JsonRpcSigner): Promise<string> {
  const contract = getYieldDistributorContract(signer);
  const amount = await contract.getClaimable(walletAddress);
  return formatUnits(amount, 18);
}

export async function borrowFromPool(
  tokenAddress: string,
  collateralAmount: number,
  tokenPrice: string,
  signer: JsonRpcSigner
): Promise<string> {
  await approveTokens(tokenAddress, CONTRACTS.lendingPool, collateralAmount.toString(), signer);
  const pool = getLendingPoolContract(signer);
  const tx = await pool.borrow(
    tokenAddress,
    parseUnits(collateralAmount.toString(), 18),
    parseEther(tokenPrice)
  );
  const receipt = await tx.wait();
  return receipt.hash;
}

export async function repayLoanOnChain(loanId: number, repayAmount: string, signer: JsonRpcSigner): Promise<string> {
  const pool = getLendingPoolContract(signer);
  const tx = await pool.repay(loanId, { value: parseEther(repayAmount) });
  const receipt = await tx.wait();
  return receipt.hash;
}
