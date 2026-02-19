import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRole } from "@/lib/role-context";
import { useWallet } from "@/hooks/useWallet";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Property, MarketOrder } from "@shared/schema";
import { useState } from "react";
import { isBlockchainAvailable, createSellOrder, buyMarketOrder } from "@/lib/contract";
import {
  ArrowLeftRight,
  TrendingUp,
  TrendingDown,
  Zap,
  Database,
} from "lucide-react";

export default function Marketplace() {
  const { role, userId } = useRole();
  const wallet = useWallet();
  const { toast } = useToast();
  const [selectedProperty, setSelectedProperty] = useState("");
  const [orderType, setOrderType] = useState<"buy" | "sell">("buy");
  const [tokenCount, setTokenCount] = useState(1);
  const [pricePerToken, setPricePerToken] = useState("");

  const { data: properties } = useQuery<Property[]>({ queryKey: ["/api/properties"] });
  const { data: orders, isLoading } = useQuery<MarketOrder[]>({ queryKey: ["/api/market-orders"] });

  const selectedProp = properties?.find((p) => p.id === selectedProperty);
  const useOnChain = wallet.isConnected && wallet.signer && isBlockchainAvailable() && selectedProp?.tokenAddress;

  const createOrder = useMutation({
    mutationFn: async () => {
      let txHash: string | undefined;

      if (useOnChain && wallet.signer && selectedProp?.tokenAddress && orderType === "sell") {
        try {
          txHash = await createSellOrder(
            selectedProp.tokenAddress,
            tokenCount,
            pricePerToken,
            wallet.signer
          );
        } catch (err: any) {
          throw new Error(`Blockchain transaction failed: ${err.message}`);
        }
      }

      await apiRequest("POST", "/api/market-orders", {
        userId,
        propertyId: selectedProperty,
        orderType,
        tokenCount,
        pricePerToken,
        txHash,
        walletAddress: wallet.address || undefined,
      });
    },
    onSuccess: () => {
      toast({
        title: "Order Placed",
        description: `${orderType} order created successfully${useOnChain ? " (on-chain)" : ""}`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/market-orders"] });
      setTokenCount(1);
      setPricePerToken("");
    },
    onError: (err: Error) => {
      toast({ title: "Order Failed", description: err.message, variant: "destructive" });
    },
  });

  const buyOrders = orders?.filter((o) => o.orderType === "buy" && o.status === "open") || [];
  const sellOrders = orders?.filter((o) => o.orderType === "sell" && o.status === "open") || [];

  const getPropertyName = (id: string) => properties?.find((p) => p.id === id)?.name || "Unknown";

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-[1200px]">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1200px]">
      <div>
        <h1 className="text-2xl font-serif font-bold mb-1" data-testid="text-marketplace-title">Secondary Marketplace</h1>
        <p className="text-sm text-muted-foreground">Trade property tokens on our internal marketplace</p>
      </div>

      {(role === "investor" || role === "developer") && (
        <Card className="p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="font-semibold text-sm">Place Order</h3>
            {wallet.isConnected && isBlockchainAvailable() ? (
              <Badge variant="outline" className="text-xs text-green-500 border-green-500/30">
                <Zap className="w-3 h-3 mr-1" /> On-Chain Ready
              </Badge>
            ) : (
              <Badge variant="outline" className="text-xs text-muted-foreground">
                <Database className="w-3 h-3 mr-1" /> Database Mode
              </Badge>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Property</label>
              <Select value={selectedProperty} onValueChange={setSelectedProperty}>
                <SelectTrigger data-testid="select-order-property">
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent>
                  {properties?.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Type</label>
              <Select value={orderType} onValueChange={(v) => setOrderType(v as any)}>
                <SelectTrigger data-testid="select-order-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="buy">Buy</SelectItem>
                  <SelectItem value="sell">Sell</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Tokens</label>
              <Input
                type="number"
                min={1}
                value={tokenCount}
                onChange={(e) => setTokenCount(parseInt(e.target.value) || 1)}
                data-testid="input-order-tokens"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Price/Token ($)</label>
              <Input
                type="number"
                step="0.01"
                value={pricePerToken}
                onChange={(e) => setPricePerToken(e.target.value)}
                placeholder="0.00"
                data-testid="input-order-price"
              />
            </div>
            <Button
              onClick={() => createOrder.mutate()}
              disabled={!selectedProperty || !pricePerToken || createOrder.isPending}
              data-testid="button-place-order"
            >
              {createOrder.isPending
                ? (useOnChain ? "Confirming on-chain..." : "Placing...")
                : "Place Order"}
            </Button>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-green-500" />
            <h3 className="font-semibold text-sm">Buy Orders</h3>
            <Badge variant="secondary" className="text-[10px]">{buyOrders.length}</Badge>
          </div>
          {buyOrders.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No open buy orders</p>
          ) : (
            <div className="space-y-2">
              {buyOrders.map((o) => (
                <div key={o.id} className="flex items-center justify-between gap-3 py-2 border-b border-border last:border-0" data-testid={`order-buy-${o.id}`}>
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{getPropertyName(o.propertyId)}</div>
                    <div className="text-xs text-muted-foreground">{o.tokenCount} tokens @ ${Number(o.pricePerToken)}</div>
                  </div>
                  <Badge variant="secondary" className="text-[10px] text-green-500 shrink-0">BUY</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingDown className="w-4 h-4 text-red-500" />
            <h3 className="font-semibold text-sm">Sell Orders</h3>
            <Badge variant="secondary" className="text-[10px]">{sellOrders.length}</Badge>
          </div>
          {sellOrders.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No open sell orders</p>
          ) : (
            <div className="space-y-2">
              {sellOrders.map((o) => (
                <div key={o.id} className="flex items-center justify-between gap-3 py-2 border-b border-border last:border-0" data-testid={`order-sell-${o.id}`}>
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{getPropertyName(o.propertyId)}</div>
                    <div className="text-xs text-muted-foreground">{o.tokenCount} tokens @ ${Number(o.pricePerToken)}</div>
                  </div>
                  <Badge variant="secondary" className="text-[10px] text-red-500 shrink-0">SELL</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
