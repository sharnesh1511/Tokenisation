import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useRole } from "@/lib/role-context";
import type { Property, Holding } from "@shared/schema";
import {
  BarChart3,
  TrendingUp,
  Shield,
  PieChart as PieChartIcon,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from "recharts";

const COLORS = ["hsl(43, 88%, 48%)", "hsl(32, 78%, 45%)", "hsl(20, 65%, 48%)", "hsl(15, 72%, 42%)", "hsl(5, 68%, 45%)"];

export default function Portfolio() {
  const { role, userId } = useRole();

  const { data: properties, isLoading: loadingP } = useQuery<Property[]>({ queryKey: ["/api/properties"] });
  const { data: holdings, isLoading: loadingH } = useQuery<Holding[]>({ queryKey: ["/api/holdings", userId] });

  const isLoading = loadingP || loadingH;

  const enriched = (holdings || []).map((h) => ({
    ...h,
    property: properties?.find((p) => p.id === h.propertyId),
  })).filter((h) => h.property);

  const sectorData = Object.entries(
    enriched.reduce((acc, h) => {
      const sector = h.property!.sector;
      acc[sector] = (acc[sector] || 0) + h.tokenCount * Number(h.property!.tokenPrice);
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const yieldData = enriched.map((h) => ({
    name: h.property!.name.split(" ").slice(0, 2).join(" "),
    yield: Number(h.property!.annualYield),
    value: h.tokenCount * Number(h.property!.tokenPrice),
  }));

  const riskData = [
    { subject: "Liquidity", A: 78 },
    { subject: "Yield", A: 85 },
    { subject: "Growth", A: 72 },
    { subject: "Stability", A: 90 },
    { subject: "Diversification", A: enriched.length > 2 ? 85 : 45 },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-[1200px]">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-64" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1200px]">
      <div>
        <h1 className="text-2xl font-serif font-bold mb-1" data-testid="text-portfolio-title">
          {role === "developer" ? "Funding Analytics" : role === "regulator" ? "Market Oversight" : "Portfolio Analytics"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {role === "developer" ? "Track project funding and performance" : role === "regulator" ? "Regulatory oversight of tokenized assets" : "Risk analysis and sector classification"}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <PieChartIcon className="w-4 h-4 text-chart-1" />
            <h3 className="font-semibold text-sm">Sector Allocation</h3>
          </div>
          {sectorData.length > 0 ? (
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={sectorData} cx="50%" cy="50%" innerRadius={60} outerRadius={95} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {sectorData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: "hsl(0, 0%, 10%)", border: "1px solid hsl(0, 0%, 20%)", borderRadius: "6px", fontSize: 12 }}
                    formatter={(value: number) => [`$${value.toLocaleString()}`, "Value"]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-sm text-muted-foreground">
              No holdings to display
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-green-500" />
            <h3 className="font-semibold text-sm">Yield by Property</h3>
          </div>
          {yieldData.length > 0 ? (
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={yieldData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(0, 0%, 20%)" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "hsl(0, 0%, 50%)" }} />
                  <YAxis tick={{ fontSize: 10, fill: "hsl(0, 0%, 50%)" }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "hsl(0, 0%, 10%)", border: "1px solid hsl(0, 0%, 20%)", borderRadius: "6px", fontSize: 12 }}
                    formatter={(value: number) => [`${value}%`, "Yield"]}
                  />
                  <Bar dataKey="yield" fill="hsl(43, 88%, 48%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-sm text-muted-foreground">
              No data available
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-4 h-4 text-chart-1" />
            <h3 className="font-semibold text-sm">Risk Assessment</h3>
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={riskData}>
                <PolarGrid stroke="hsl(0, 0%, 20%)" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: "hsl(0, 0%, 60%)" }} />
                <PolarRadiusAxis tick={{ fontSize: 9, fill: "hsl(0, 0%, 40%)" }} />
                <Radar name="Score" dataKey="A" stroke="hsl(43, 88%, 48%)" fill="hsl(43, 88%, 48%)" fillOpacity={0.2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-4 h-4 text-chart-1" />
            <h3 className="font-semibold text-sm">Portfolio Summary</h3>
          </div>
          <div className="space-y-4">
            {enriched.length > 0 ? (
              enriched.map((h, i) => {
                const value = h.tokenCount * Number(h.property!.tokenPrice);
                const totalVal = enriched.reduce((s, x) => s + x.tokenCount * Number(x.property!.tokenPrice), 0);
                const pct = totalVal > 0 ? Math.round((value / totalVal) * 100) : 0;
                return (
                  <div key={h.id} className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm truncate">{h.property!.name}</span>
                      <span className="text-xs text-muted-foreground">{pct}%</span>
                    </div>
                    <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: COLORS[i % COLORS.length] }} />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span>{h.tokenCount} tokens</span>
                      <span>${value.toLocaleString()}</span>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-muted-foreground text-center py-6">No portfolio data</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
