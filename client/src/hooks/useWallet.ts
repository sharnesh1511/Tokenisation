import { useWalletContext } from "@/lib/wallet-context";

export function useWallet() {
  return useWalletContext();
}
