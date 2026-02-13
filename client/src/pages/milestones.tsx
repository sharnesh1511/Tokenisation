import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import type { Milestone, Property } from "@shared/schema";
import {
  ClipboardList,
  CheckCircle,
  Clock,
  Building2,
} from "lucide-react";

export default function Milestones() {
  const { data: milestones, isLoading: loadingM } = useQuery<Milestone[]>({
    queryKey: ["/api/milestones"],
  });

  const { data: properties } = useQuery<Property[]>({ queryKey: ["/api/properties"] });

  const getPropertyName = (id: string) => properties?.find((p) => p.id === id)?.name || "Unknown";

  if (loadingM) {
    return (
      <div className="space-y-6 max-w-[1000px]">
        <Skeleton className="h-8 w-48" />
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24" />)}
      </div>
    );
  }

  const grouped = (milestones || []).reduce((acc, m) => {
    if (!acc[m.propertyId]) acc[m.propertyId] = [];
    acc[m.propertyId].push(m);
    return acc;
  }, {} as Record<string, Milestone[]>);

  return (
    <div className="space-y-6 max-w-[1000px]">
      <div>
        <h1 className="text-2xl font-serif font-bold mb-1" data-testid="text-milestones-title">Project Milestones</h1>
        <p className="text-sm text-muted-foreground">Track funding milestones and capital release schedule</p>
      </div>

      {Object.keys(grouped).length === 0 ? (
        <Card className="p-10 text-center">
          <ClipboardList className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <h3 className="font-semibold mb-1">No Milestones</h3>
          <p className="text-sm text-muted-foreground">Project milestones will appear here</p>
        </Card>
      ) : (
        Object.entries(grouped).map(([propId, ms]) => (
          <Card key={propId} className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Building2 className="w-4 h-4 text-chart-1" />
              <h3 className="font-semibold text-sm">{getPropertyName(propId)}</h3>
            </div>
            <div className="space-y-4">
              {ms.sort((a, b) => a.orderIndex - b.orderIndex).map((m) => {
                const released = Number(m.releasedAmount || 0);
                const target = Number(m.targetAmount);
                const pct = target > 0 ? Math.round((released / target) * 100) : 0;
                return (
                  <div key={m.id} className="space-y-2" data-testid={`milestone-${m.id}`}>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        {m.completed ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <Clock className="w-4 h-4 text-yellow-500" />
                        )}
                        <span className="text-sm font-medium">{m.title}</span>
                      </div>
                      <Badge variant="secondary" className="text-[10px]">
                        ${released.toLocaleString()} / ${target.toLocaleString()}
                      </Badge>
                    </div>
                    {m.description && <p className="text-xs text-muted-foreground ml-6">{m.description}</p>}
                    <Progress value={pct} className="h-1.5 ml-6" />
                  </div>
                );
              })}
            </div>
          </Card>
        ))
      )}
    </div>
  );
}
