import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useRole } from "@/lib/role-context";
import type { Property, Holding } from "@shared/schema";
import {
  Wallet,
  TrendingUp,
  Building2,
  ArrowRight,
} from "lucide-react";
import { useLocation } from "wouter";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const COLORS = ["hsl(43, 88%, 48%)", "hsl(32, 78%, 45%)", "hsl(20, 65%, 48%)", "hsl(15, 72%, 42%)", "hsl(5, 68%, 45%)"];

export default function Holdings() {
  const { userId } = useRole();
  const [, navigate] = useLocation();

  const { data: holdings, isLoading: loadingH } = useQuery<Holding[]>({
    queryKey: ["/api/holdings", userId],
  });

  const { data: properties, isLoading: loadingP } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  const isLoading = loadingH || loadingP;

  const enriched = holdings?.map((h) => {
    const prop = properties?.find((p) => p.id === h.propertyId);
    return { ...h, property: prop };
  }).filter((h) => h.property) || [];

  const totalValue = enriched.reduce((s, h) => s + h.tokenCount * Number(h.property!.tokenPrice), 0);
  const totalYield = enriched.reduce((s, h) => s + (h.tokenCount * Number(h.property!.tokenPrice) * Number(h.property!.annualYield)) / 100, 0);

  const pieData = enriched.map((h) => ({
    name: h.property!.name,
    value: h.tokenCount * Number(h.property!.tokenPrice),
  }));

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-[1200px]">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1200px]">
      <div>
        <h1 className="text-2xl font-serif font-bold mb-1" data-testid="text-holdings-title">My Holdings</h1>
        <p className="text-sm text-muted-foreground">Your tokenized property portfolio</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <Wallet className="w-4 h-4 text-chart-1" />
            <span className="text-xs text-muted-foreground">Total Value</span>
          </div>
          <div className="text-2xl font-bold font-serif" data-testid="text-total-value">${totalValue.toLocaleString()}</div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-green-500" />
            <span className="text-xs text-muted-foreground">Annual Yield</span>
          </div>
          <div className="text-2xl font-bold font-serif text-green-500" data-testid="text-annual-yield">${totalYield.toLocaleString()}</div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <Building2 className="w-4 h-4 text-chart-1" />
            <span className="text-xs text-muted-foreground">Properties</span>
          </div>
          <div className="text-2xl font-bold font-serif" data-testid="text-property-count">{enriched.length}</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {pieData.length > 0 && (
          <Card className="p-5">
            <h3 className="font-semibold text-sm mb-4">Allocation</h3>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(0, 0%, 10%)",
                      border: "1px solid hsl(0, 0%, 20%)",
                      borderRadius: "6px",
                      fontSize: 12,
                    }}
                    formatter={(value: number) => [`$${value.toLocaleString()}`, "Value"]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 mt-2">
              {pieData.map((d, i) => (
                <div key={d.name} className="flex items-center gap-2 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="truncate text-muted-foreground">{d.name}</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        <div className={`space-y-3 ${pieData.length > 0 ? "lg:col-span-2" : "lg:col-span-3"}`}>
          {enriched.length === 0 ? (
            <Card className="p-10 text-center">
              <Wallet className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <h3 className="font-semibold mb-1">No Holdings Yet</h3>
              <p className="text-sm text-muted-foreground mb-4">Start investing in tokenized properties to build your portfolio</p>
              <Button onClick={() => navigate("/dashboard/properties")} data-testid="button-browse-properties">
                Browse Properties <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Card>
          ) : (
            enriched.map((h) => (
              <Card key={h.id} className="p-4 hover-elevate" data-testid={`holding-card-${h.id}`}>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-md overflow-hidden shrink-0">
                    <img
                      src={h.property!.imageUrl || "/images/property-lusail.png"}
                      alt={h.property!.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h3 className="font-semibold text-sm truncate">{h.property!.name}</h3>
                      <Badge variant="secondary" className="text-[10px]">{h.property!.sector}</Badge>
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">{h.property!.location}</div>
                    <div className="flex items-center gap-4 mt-2 flex-wrap">
                      <div className="text-xs">
                        <span className="text-muted-foreground">Tokens: </span>
                        <span className="font-semibold">{h.tokenCount}</span>
                      </div>
                      <div className="text-xs">
                        <span className="text-muted-foreground">Value: </span>
                        <span className="font-semibold">${(h.tokenCount * Number(h.property!.tokenPrice)).toLocaleString()}</span>
                      </div>
                      <div className="text-xs">
                        <span className="text-muted-foreground">Yield: </span>
                        <span className="font-semibold text-green-500">{Number(h.property!.annualYield)}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
