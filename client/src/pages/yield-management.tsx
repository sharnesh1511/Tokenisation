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
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Property, YieldDistribution } from "@shared/schema";
import { useState } from "react";
import {
  Wallet,
  TrendingUp,
  Calendar,
} from "lucide-react";

export default function YieldManagement() {
  const { toast } = useToast();
  const [selectedProperty, setSelectedProperty] = useState("");
  const [totalAmount, setTotalAmount] = useState("");

  const { data: properties } = useQuery<Property[]>({ queryKey: ["/api/properties"] });
  const { data: distributions, isLoading } = useQuery<YieldDistribution[]>({ queryKey: ["/api/yield-distributions"] });

  const distribute = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/yield-distributions", {
        propertyId: selectedProperty,
        totalAmount,
      });
    },
    onSuccess: () => {
      toast({ title: "Yield Distributed", description: "Rental income has been distributed to investors" });
      queryClient.invalidateQueries({ queryKey: ["/api/yield-distributions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      setTotalAmount("");
    },
    onError: (err: Error) => {
      toast({ title: "Distribution Failed", description: err.message, variant: "destructive" });
    },
  });

  const getPropertyName = (id: string) => properties?.find((p) => p.id === id)?.name || "Unknown";

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-[1000px]">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1000px]">
      <div>
        <h1 className="text-2xl font-serif font-bold mb-1" data-testid="text-yield-title">Yield Management</h1>
        <p className="text-sm text-muted-foreground">Upload rental income and distribute to token holders</p>
      </div>

      <Card className="p-5">
        <h3 className="font-semibold text-sm mb-4">Distribute Rental Income</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Property</label>
            <Select value={selectedProperty} onValueChange={setSelectedProperty}>
              <SelectTrigger data-testid="select-yield-property">
                <SelectValue placeholder="Select property..." />
              </SelectTrigger>
              <SelectContent>
                {properties?.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Total Amount ($)</label>
            <Input
              type="number"
              step="0.01"
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              placeholder="0.00"
              data-testid="input-yield-amount"
            />
          </div>
          <Button
            onClick={() => distribute.mutate()}
            disabled={!selectedProperty || !totalAmount || distribute.isPending}
            data-testid="button-distribute-yield"
          >
            {distribute.isPending ? "Distributing..." : "Distribute"}
          </Button>
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="font-semibold text-sm mb-4">Distribution History</h3>
        {!distributions || distributions.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">No distributions yet</p>
        ) : (
          <div className="space-y-3">
            {distributions.map((d) => (
              <div key={d.id} className="flex items-center justify-between gap-4 py-3 border-b border-border last:border-0" data-testid={`distribution-${d.id}`}>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-md bg-green-500/10 flex items-center justify-center">
                    <Wallet className="w-4 h-4 text-green-500" />
                  </div>
                  <div>
                    <div className="text-sm font-medium">{getPropertyName(d.propertyId)}</div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      {d.distributedAt ? new Date(d.distributedAt).toLocaleDateString() : "N/A"}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-green-500">${Number(d.totalAmount).toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">${Number(d.perTokenAmount).toFixed(4)}/token</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
