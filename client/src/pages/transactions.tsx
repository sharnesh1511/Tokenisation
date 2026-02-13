import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useRole } from "@/lib/role-context";
import type { Transaction, Property } from "@shared/schema";
import { BookOpen } from "lucide-react";

const typeColors: Record<string, string> = {
  purchase: "bg-blue-500/10 text-blue-400",
  sale: "bg-emerald-500/10 text-emerald-400",
  yield_distribution: "bg-green-500/10 text-green-400",
  milestone_release: "bg-purple-500/10 text-purple-400",
};

export default function Transactions() {
  const { userId } = useRole();

  const { data: transactions, isLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions", userId],
  });

  const { data: properties } = useQuery<Property[]>({ queryKey: ["/api/properties"] });

  const getPropertyName = (id: string | null) => {
    if (!id) return "Platform";
    return properties?.find((p) => p.id === id)?.name || "Unknown";
  };

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-[1000px]">
        <Skeleton className="h-8 w-48" />
        {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1000px]">
      <div>
        <h1 className="text-2xl font-serif font-bold mb-1" data-testid="text-transactions-title">Transaction History</h1>
        <p className="text-sm text-muted-foreground">Complete record of all your token transactions</p>
      </div>

      {!transactions || transactions.length === 0 ? (
        <Card className="p-10 text-center">
          <BookOpen className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <h3 className="font-semibold mb-1">No Transactions</h3>
          <p className="text-sm text-muted-foreground">Your transaction history will appear here</p>
        </Card>
      ) : (
        <Card className="divide-y divide-border">
          {transactions.map((tx) => (
            <div key={tx.id} className="flex items-center justify-between gap-4 p-4" data-testid={`transaction-${tx.id}`}>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">{tx.description || tx.type.replace(/_/g, " ")}</div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {getPropertyName(tx.propertyId)} {tx.createdAt ? ` \u00B7 ${new Date(tx.createdAt).toLocaleDateString()}` : ""}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className={`text-sm font-bold ${tx.type === "yield_distribution" || tx.type === "sale" ? "text-green-500" : ""}`}>
                  {tx.type === "yield_distribution" || tx.type === "sale" ? "+" : "-"}${Number(tx.amount).toLocaleString()}
                </div>
                <Badge className={`text-[10px] ${typeColors[tx.type] || ""}`}>
                  {tx.type.replace(/_/g, " ")}
                </Badge>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
