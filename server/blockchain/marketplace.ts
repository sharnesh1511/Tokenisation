import { ethers } from "ethers";
import { getProvider, getSigner, isBlockchainConfigured } from "./provider";
import { MarketplaceABI } from "../../shared/abis";

const MARKETPLACE_ADDRESS = process.env.MARKETPLACE_ADDRESS || "";

function getContract(useSigner = false): ethers.Contract | null {
  if (!isBlockchainConfigured() || !MARKETPLACE_ADDRESS) return null;
  const signerOrProvider = useSigner ? getSigner() : getProvider();
  if (!signerOrProvider) return null;
  return new ethers.Contract(MARKETPLACE_ADDRESS, MarketplaceABI, signerOrProvider);
}

export async function getOrder(orderId: number) {
  const contract = getContract();
  if (!contract) return null;
  const order = await contract.orders(orderId);
  return {
    id: Number(order.id),
    seller: order.seller,
    tokenAddress: order.tokenAddress,
    tokenAmount: ethers.formatUnits(order.tokenAmount, 18),
    pricePerToken: ethers.formatEther(order.pricePerToken),
    active: order.active,
  };
}

export async function getNextOrderId(): Promise<number> {
  const contract = getContract();
  if (!contract) return 0;
  return Number(await contract.nextOrderId());
}
