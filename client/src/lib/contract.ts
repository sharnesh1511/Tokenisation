import { Contract, BrowserProvider, JsonRpcSigner, formatUnits, parseUnits } from "ethers";
import { PropertyTokenABI, MarketplaceABI, YieldDistributorABI, LendingPoolABI } from "../../../shared/abis";

export function getPropertyTokenContract(address: string, signer: JsonRpcSigner): Contract {
  return new Contract(address, PropertyTokenABI, signer);
}

export function getMarketplaceContract(address: string, signer: JsonRpcSigner): Contract {
  return new Contract(address, MarketplaceABI, signer);
}

export function getYieldDistributorContract(address: string, signer: JsonRpcSigner): Contract {
  return new Contract(address, YieldDistributorABI, signer);
}

export function getLendingPoolContract(address: string, signer: JsonRpcSigner): Contract {
  return new Contract(address, LendingPoolABI, signer);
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

export async function claimYield(yieldDistAddress: string, signer: JsonRpcSigner): Promise<string> {
  const contract = getYieldDistributorContract(yieldDistAddress, signer);
  const tx = await contract.claimYield();
  const receipt = await tx.wait();
  return receipt.hash;
}

export async function getClaimableYield(yieldDistAddress: string, walletAddress: string, signer: JsonRpcSigner): Promise<string> {
  const contract = getYieldDistributorContract(yieldDistAddress, signer);
  const amount = await contract.getClaimable(walletAddress);
  return formatUnits(amount, 18);
}
