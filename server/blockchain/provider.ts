import { ethers } from "ethers";

const RPC_URL = process.env.SEPOLIA_RPC_URL || "https://rpc.sepolia.org";
const PRIVATE_KEY = process.env.DEPLOYER_PRIVATE_KEY;

let provider: ethers.JsonRpcProvider | null = null;
let signer: ethers.Wallet | null = null;

export function getProvider(): ethers.JsonRpcProvider {
  if (!provider) {
    provider = new ethers.JsonRpcProvider(RPC_URL);
  }
  return provider;
}

export function getSigner(): ethers.Wallet | null {
  if (!signer && PRIVATE_KEY) {
    signer = new ethers.Wallet(PRIVATE_KEY, getProvider());
  }
  return signer;
}

export function isBlockchainConfigured(): boolean {
  return Boolean(PRIVATE_KEY && process.env.PROPERTY_TOKEN_ADDRESS);
}
