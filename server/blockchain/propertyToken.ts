import { ethers } from "ethers";
import { getProvider, getSigner, isBlockchainConfigured } from "./provider";
import { PropertyTokenABI } from "../../shared/abis";

function getContract(address: string, useSigner = false): ethers.Contract {
  const signerOrProvider = useSigner ? getSigner() : getProvider();
  if (!signerOrProvider) throw new Error("Provider/signer not available");
  return new ethers.Contract(address, PropertyTokenABI, signerOrProvider);
}

export async function getBalance(tokenAddress: string, walletAddress: string): Promise<string> {
  if (!isBlockchainConfigured()) return "0";
  const contract = getContract(tokenAddress);
  const balance = await contract.balanceOf(walletAddress);
  return ethers.formatUnits(balance, 18);
}

export async function whitelistUser(tokenAddress: string, userAddress: string): Promise<string | null> {
  if (!isBlockchainConfigured()) return null;
  const contract = getContract(tokenAddress, true);
  const tx = await contract.setWhitelisted(userAddress, true);
  const receipt = await tx.wait();
  return receipt.hash;
}

export async function mintTokens(tokenAddress: string, to: string, amount: string): Promise<string | null> {
  if (!isBlockchainConfigured()) return null;
  const contract = getContract(tokenAddress, true);
  const tx = await contract.mint(to, ethers.parseUnits(amount, 18));
  const receipt = await tx.wait();
  return receipt.hash;
}

export async function transferTokens(tokenAddress: string, to: string, amount: string): Promise<string | null> {
  if (!isBlockchainConfigured()) return null;
  const contract = getContract(tokenAddress, true);
  const tx = await contract.transfer(to, ethers.parseUnits(amount, 18));
  const receipt = await tx.wait();
  return receipt.hash;
}

export async function isWhitelisted(tokenAddress: string, address: string): Promise<boolean> {
  if (!isBlockchainConfigured()) return false;
  const contract = getContract(tokenAddress);
  return contract.whitelisted(address);
}
