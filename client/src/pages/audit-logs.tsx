import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { AuditLog } from "@shared/schema";
import {
  FileCheck,
  Clock,
  Shield,
} from "lucide-react";

export default function AuditLogs() {
  const { data: logs, isLoading } = useQuery<AuditLog[]>({
    queryKey: ["/api/audit-logs"],
  });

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
        <h1 className="text-2xl font-serif font-bold mb-1" data-testid="text-audit-title">Audit Trail</h1>
        <p className="text-sm text-muted-foreground">Immutable record of all platform actions and compliance events</p>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <Badge variant="secondary" className="text-xs">
          <Shield className="w-3 h-3 mr-1" /> On-Chain Verified
        </Badge>
        <Badge variant="secondary" className="text-xs">
          <FileCheck className="w-3 h-3 mr-1" /> {logs?.length || 0} Entries
        </Badge>
      </div>

      {!logs || logs.length === 0 ? (
        <Card className="p-10 text-center">
          <FileCheck className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <h3 className="font-semibold mb-1">No Audit Logs</h3>
          <p className="text-sm text-muted-foreground">Audit trail entries will appear here as actions occur</p>
        </Card>
      ) : (
        <Card className="divide-y divide-border">
          {logs.map((log) => (
            <div key={log.id} className="flex items-start gap-3 p-4" data-testid={`audit-log-${log.id}`}>
              <div className="w-8 h-8 rounded-md bg-chart-1/10 flex items-center justify-center shrink-0 mt-0.5">
                <FileCheck className="w-3.5 h-3.5 text-chart-1" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">{log.action}</div>
                {log.details && <div className="text-xs text-muted-foreground mt-0.5">{log.details}</div>}
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                <Clock className="w-3 h-3" />
                {log.createdAt ? new Date(log.createdAt).toLocaleString() : "N/A"}
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
