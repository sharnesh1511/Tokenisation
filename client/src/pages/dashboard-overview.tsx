import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { useRole } from "@/lib/role-context";
import { useLocation } from "wouter";
import type { Property, Holding, Transaction } from "@shared/schema";
import {
  Building2,
  TrendingUp,
  Wallet,
  ArrowLeftRight,
  ChevronRight,
  BarChart3,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const yieldData = [
  { month: "Jul", value: 12400 },
  { month: "Aug", value: 14200 },
  { month: "Sep", value: 13800 },
  { month: "Oct", value: 15600 },
  { month: "Nov", value: 16400 },
  { month: "Dec", value: 18200 },
  { month: "Jan", value: 17800 },
  { month: "Feb", value: 19600 },
];

function StatCard({ icon: Icon, label, value, sub, color }: { icon: any; label: string; value: string; sub?: string; color?: string }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="w-9 h-9 rounded-md flex items-center justify-center bg-chart-1/10">
          <Icon className="w-4 h-4 text-chart-1" />
        </div>
        {sub && <Badge variant="secondary" className="text-[10px]">{sub}</Badge>}
      </div>
      <div className="text-2xl font-bold font-serif mb-1" data-testid={`text-stat-${label.toLowerCase().replace(/\s+/g, '-')}`}>{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </Card>
  );
}

export default function DashboardOverview() {
  const { role, userId } = useRole();
  const [, navigate] = useLocation();

  const { data: properties, isLoading: loadingProps } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  const { data: holdings, isLoading: loadingHoldings } = useQuery<Holding[]>({
    queryKey: ["/api/holdings", userId],
  });

  const { data: transactions, isLoading: loadingTx } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions", userId],
  });

  const isLoading = loadingProps || loadingHoldings || loadingTx;

  const totalPortfolioValue = holdings?.reduce((sum, h) => {
    const prop = properties?.find((p) => p.id === h.propertyId);
    if (!prop) return sum;
    return sum + h.tokenCount * Number(prop.tokenPrice);
  }, 0) || 0;

  const totalYieldEarned = transactions
    ?.filter((t) => t.type === "yield_distribution")
    .reduce((sum, t) => sum + Number(t.amount), 0) || 0;

  const totalTokensHeld = holdings?.reduce((sum, h) => sum + h.tokenCount, 0) || 0;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1200px]">
      <div>
        <h1 className="text-2xl font-serif font-bold mb-1" data-testid="text-dashboard-title">
          {role === "admin" ? "Admin Dashboard" : role === "regulator" ? "Regulatory Overview" : role === "developer" ? "Developer Dashboard" : "Investor Dashboard"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {role === "admin" ? "Monitor platform activity and compliance" : role === "regulator" ? "Immutable ownership registry and audit oversight" : role === "developer" ? "Track project funding and milestones" : "Track your real estate token portfolio and yields"}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {role === "investor" && (
          <>
            <StatCard icon={Wallet} label="Portfolio Value" value={`$${totalPortfolioValue.toLocaleString()}`} sub="+4.2%" />
            <StatCard icon={TrendingUp} label="Total Yield Earned" value={`$${totalYieldEarned.toLocaleString()}`} sub="This Quarter" />
            <StatCard icon={Building2} label="Tokens Held" value={totalTokensHeld.toString()} />
            <StatCard icon={ArrowLeftRight} label="Active Orders" value="0" />
          </>
        )}
        {role === "admin" && (
          <>
            <StatCard icon={Building2} label="Total Properties" value={(properties?.length || 0).toString()} />
            <StatCard icon={Wallet} label="Platform TVL" value={`$${(properties?.reduce((s, p) => s + Number(p.totalValue), 0) || 0).toLocaleString()}`} />
            <StatCard icon={TrendingUp} label="KYC Approved" value="3" sub="of 4" />
            <StatCard icon={ArrowLeftRight} label="Pending Transfers" value="0" />
          </>
        )}
        {role === "developer" && (
          <>
            <StatCard icon={Building2} label="Active Projects" value={(properties?.filter(p => p.developerId === userId).length || 0).toString()} />
            <StatCard icon={Wallet} label="Total Funding" value={`$${(properties?.filter(p => p.developerId === userId).reduce((s, p) => s + Number(p.totalValue), 0) || 0).toLocaleString()}`} />
            <StatCard icon={TrendingUp} label="Tokens Sold" value={(properties?.filter(p => p.developerId === userId).reduce((s, p) => s + p.soldTokens, 0) || 0).toString()} />
            <StatCard icon={BarChart3} label="Avg Yield" value="8.2%" />
          </>
        )}
        {role === "regulator" && (
          <>
            <StatCard icon={Building2} label="Registered Properties" value={(properties?.length || 0).toString()} />
            <StatCard icon={Wallet} label="Total Assets" value={`$${(properties?.reduce((s, p) => s + Number(p.totalValue), 0) || 0).toLocaleString()}`} />
            <StatCard icon={TrendingUp} label="Compliance Rate" value="100%" sub="All Clear" />
            <StatCard icon={ArrowLeftRight} label="Audit Entries" value="24" />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="col-span-1 lg:col-span-2 p-5">
          <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
            <h3 className="font-semibold text-sm">Yield Performance</h3>
            <Badge variant="secondary" className="text-[10px] font-mono">Last 8 Months</Badge>
          </div>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={yieldData}>
                <defs>
                  <linearGradient id="yieldGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(43, 88%, 48%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(43, 88%, 48%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0, 0%, 20%)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(0, 0%, 50%)" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(0, 0%, 50%)" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(0, 0%, 10%)",
                    border: "1px solid hsl(0, 0%, 20%)",
                    borderRadius: "6px",
                    fontSize: 12,
                  }}
                  formatter={(value: number) => [`$${value.toLocaleString()}`, "Yield"]}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="hsl(43, 88%, 48%)"
                  strokeWidth={2}
                  fill="url(#yieldGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
            <h3 className="font-semibold text-sm">Top Properties</h3>
            <button onClick={() => navigate("/dashboard/properties")} className="text-xs text-chart-1 flex items-center gap-1" data-testid="link-view-all-properties">
              View all <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-4">
            {properties?.slice(0, 4).map((prop) => {
              const pct = prop.totalTokens > 0 ? Math.round((prop.soldTokens / prop.totalTokens) * 100) : 0;
              return (
                <div key={prop.id} className="space-y-1.5" data-testid={`property-summary-${prop.id}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium truncate">{prop.name}</span>
                    <span className="text-xs text-muted-foreground">{pct}%</span>
                  </div>
                  <Progress value={pct} className="h-1.5" />
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {(role === "investor" || role === "admin") && (
        <Card className="p-5">
          <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
            <h3 className="font-semibold text-sm">Recent Transactions</h3>
            <button onClick={() => navigate("/dashboard/transactions")} className="text-xs text-chart-1 flex items-center gap-1" data-testid="link-view-all-transactions">
              View all <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          {transactions && transactions.length > 0 ? (
            <div className="space-y-3">
              {transactions.slice(0, 5).map((tx) => (
                <div key={tx.id} className="flex items-center justify-between gap-4 py-2 border-b border-border last:border-0" data-testid={`transaction-row-${tx.id}`}>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{tx.description || tx.type}</div>
                    <div className="text-xs text-muted-foreground">{tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : ""}</div>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-semibold ${tx.type === "yield_distribution" ? "text-green-500" : ""}`}>
                      {tx.type === "yield_distribution" ? "+" : ""}${Number(tx.amount).toLocaleString()}
                    </div>
                    <Badge variant="secondary" className="text-[10px]">{tx.type.replace(/_/g, " ")}</Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">No transactions yet</p>
          )}
        </Card>
      )}
    </div>
  );
}
