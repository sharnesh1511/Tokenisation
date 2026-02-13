import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRole } from "@/lib/role-context";
import type { Property } from "@shared/schema";
import {
  Building2,
  MapPin,
  TrendingUp,
  Coins,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import PropertyDetailModal from "@/components/property-detail-modal";

const sectorColors: Record<string, string> = {
  Residential: "bg-blue-500/10 text-blue-400",
  Commercial: "bg-emerald-500/10 text-emerald-400",
  Hospitality: "bg-purple-500/10 text-purple-400",
  "Mixed-Use": "bg-orange-500/10 text-orange-400",
  Retail: "bg-pink-500/10 text-pink-400",
};

export default function Properties() {
  const { role } = useRole();
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [sectorFilter, setSectorFilter] = useState("all");

  const { data: properties, isLoading } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  const filtered = properties?.filter(
    (p) => sectorFilter === "all" || p.sector === sectorFilter
  );

  const sectors = ["all", ...new Set(properties?.map((p) => p.sector) || [])];

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-[1200px]">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-80" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1200px]">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-serif font-bold mb-1" data-testid="text-properties-title">
            {role === "regulator" ? "Ownership Registry" : "Properties"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {role === "regulator"
              ? "On-chain ownership registry of all tokenized properties"
              : "Browse and invest in tokenized Qatar real estate"}
          </p>
        </div>
      </div>

      <Tabs value={sectorFilter} onValueChange={setSectorFilter}>
        <TabsList>
          {sectors.map((s) => (
            <TabsTrigger key={s} value={s} data-testid={`tab-sector-${s}`}>
              {s === "all" ? "All Sectors" : s}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered?.map((prop) => {
          const fundedPct = prop.totalTokens > 0 ? Math.round((prop.soldTokens / prop.totalTokens) * 100) : 0;
          return (
            <Card
              key={prop.id}
              className="overflow-visible hover-elevate cursor-pointer"
              onClick={() => setSelectedProperty(prop)}
              data-testid={`card-property-${prop.id}`}
            >
              <div className="aspect-[4/3] overflow-hidden rounded-t-md">
                <img
                  src={prop.imageUrl || "/images/property-lusail.png"}
                  alt={prop.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm truncate" data-testid={`text-property-name-${prop.id}`}>{prop.name}</h3>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                      <MapPin className="w-3 h-3" />
                      <span>{prop.location}</span>
                    </div>
                  </div>
                  <Badge className={`text-[10px] shrink-0 ${sectorColors[prop.sector] || ""}`}>
                    {prop.sector}
                  </Badge>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground">Funded</span>
                    <span className="text-xs font-mono">{fundedPct}%</span>
                  </div>
                  <Progress value={fundedPct} className="h-1.5" />
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div>
                    <div className="text-[10px] text-muted-foreground">Value</div>
                    <div className="text-xs font-semibold">${Number(prop.totalValue).toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted-foreground">Token</div>
                    <div className="text-xs font-semibold text-chart-1">${Number(prop.tokenPrice)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted-foreground">Yield</div>
                    <div className="text-xs font-semibold text-green-500">{Number(prop.annualYield)}%</div>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {selectedProperty && (
        <PropertyDetailModal
          property={selectedProperty}
          onClose={() => setSelectedProperty(null)}
        />
      )}
    </div>
  );
}
