import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { useRole } from "@/lib/role-context";
import { useWallet } from "@/hooks/useWallet";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Property } from "@shared/schema";
import { useState } from "react";
import { isBlockchainAvailable, transferTokens } from "@/lib/contract";
import { MapPin, Building2, Shield, Zap, Database } from "lucide-react";

interface Props {
  property: Property;
  onClose: () => void;
}

export default function PropertyDetailModal({ property, onClose }: Props) {
  const { role, userId } = useRole();
  const wallet = useWallet();
  const { toast } = useToast();
  const [tokenCount, setTokenCount] = useState(1);

  const fundedPct =
    property.totalTokens > 0
      ? Math.round((property.soldTokens / property.totalTokens) * 100)
      : 0;

  const availableTokens = property.totalTokens - property.soldTokens;

  const uiUseOnChain =
    wallet.isConnected &&
    !!wallet.signer &&
    isBlockchainAvailable() &&
    !!property.tokenAddress;

  const buyMutation = useMutation({
    mutationFn: async () => {
      const blockchainAvailable = isBlockchainAvailable();
      const isConnected = wallet.isConnected;
      const hasSigner = !!wallet.signer;
      const tokenAddress = property.tokenAddress;

      const useOnChain =
        isConnected && hasSigner && blockchainAvailable && !!tokenAddress;

      console.log("BUY DEBUG:", {
        isConnected,
        hasSigner,
        blockchainAvailable,
        tokenAddress,
        useOnChain,
        walletAddress: wallet.address,
      });

      let txHash: string | undefined;

      if (useOnChain && wallet.signer && tokenAddress) {
        try {
          txHash = await transferTokens(
            tokenAddress,
            wallet.address!,
            tokenCount.toString(),
            wallet.signer,
          );
        } catch (err: any) {
          throw new Error(
            `Blockchain transaction failed: ${err?.message || "Unknown error"}`,
          );
        }
      } else {
        console.warn(
          "Blockchain conditions not met. Falling back to database mode.",
        );
      }

      await apiRequest("POST", "/api/holdings/buy", {
        userId,
        propertyId: property.id,
        tokenCount,
        txHash,
        walletAddress: wallet.address || undefined,
      });
    },

    onSuccess: () => {
      toast({
        title: "Tokens Purchased",
        description: `Successfully purchased ${tokenCount} tokens of ${property.name}${
          uiUseOnChain ? " (on-chain)" : " (database)"
        }`,
      });

      queryClient.invalidateQueries({ queryKey: ["/api/holdings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });

      onClose();
    },

    onError: (err: Error) => {
      toast({
        title: "Purchase Failed",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  return (
    <Dialog open onOpenChange={() => onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            {property.name}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Details and purchase options for {property.name}
          </DialogDescription>
        </DialogHeader>

        <div className="aspect-[16/9] overflow-hidden rounded-md mb-4">
          <img
            src={property.imageUrl || "/images/property-lusail.png"}
            alt={property.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap mb-4">
          <Badge variant="secondary" className="text-xs">
            <MapPin className="w-3 h-3 mr-1" /> {property.location}
          </Badge>
          <Badge variant="secondary" className="text-xs">
            <Building2 className="w-3 h-3 mr-1" /> {property.sector}
          </Badge>
          <Badge variant="secondary" className="text-xs">
            <Shield className="w-3 h-3 mr-1" /> {property.status}
          </Badge>

          {property.tokenAddress && (
            <Badge variant="outline" className="text-xs font-mono">
              <Zap className="w-3 h-3 mr-1" />
              {property.tokenAddress.slice(0, 6)}...
              {property.tokenAddress.slice(-4)}
            </Badge>
          )}
        </div>

        <p className="text-sm text-muted-foreground mb-4">
          {property.description}
        </p>

        <Separator className="my-4" />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div>
            <div className="text-xs text-muted-foreground">Total Value</div>
            <div className="text-sm font-bold">
              ${Number(property.totalValue).toLocaleString()}
            </div>
          </div>

          <div>
            <div className="text-xs text-muted-foreground">Token Price</div>
            <div className="text-sm font-bold text-chart-1">
              ${Number(property.tokenPrice)}
            </div>
          </div>

          <div>
            <div className="text-xs text-muted-foreground">Annual Yield</div>
            <div className="text-sm font-bold text-green-500">
              {Number(property.annualYield)}%
            </div>
          </div>

          <div>
            <div className="text-xs text-muted-foreground">Available</div>
            <div className="text-sm font-bold">
              {availableTokens.toLocaleString()} tokens
            </div>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">
              Funding Progress
            </span>
            <span className="text-xs font-mono">{fundedPct}%</span>
          </div>

          <Progress value={fundedPct} className="h-2" />

          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>{property.soldTokens.toLocaleString()} sold</span>
            <span>{property.totalTokens.toLocaleString()} total</span>
          </div>
        </div>

        {role === "investor" && availableTokens > 0 && (
          <>
            <Separator className="my-4" />

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold">Purchase Tokens</h4>

                {uiUseOnChain ? (
                  <Badge
                    variant="outline"
                    className="text-xs text-green-500 border-green-500/30"
                  >
                    <Zap className="w-3 h-3 mr-1" /> On-Chain
                  </Badge>
                ) : (
                  <Badge
                    variant="outline"
                    className="text-xs text-muted-foreground"
                  >
                    <Database className="w-3 h-3 mr-1" /> Database
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-3">
                <Input
                  type="number"
                  min={1}
                  max={availableTokens}
                  value={tokenCount}
                  onChange={(e) =>
                    setTokenCount(Math.max(1, parseInt(e.target.value) || 1))
                  }
                  className="w-24"
                />

                <span className="text-sm text-muted-foreground">
                  Total:{" "}
                  <span className="font-semibold text-foreground">
                    $
                    {(
                      tokenCount * Number(property.tokenPrice)
                    ).toLocaleString()}
                  </span>
                </span>
              </div>

              <Button
                onClick={() => buyMutation.mutate()}
                disabled={buyMutation.isPending}
                className="w-full"
              >
                {buyMutation.isPending
                  ? uiUseOnChain
                    ? "Confirming on-chain..."
                    : "Processing..."
                  : `Buy ${tokenCount} Token${tokenCount > 1 ? "s" : ""}`}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
