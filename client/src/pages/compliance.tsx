import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useRole } from "@/lib/role-context";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@shared/schema";
import {
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  Globe,
  UserCheck,
} from "lucide-react";

const statusConfig = {
  pending: { icon: Clock, color: "text-yellow-500", bg: "bg-yellow-500/10" },
  approved: { icon: CheckCircle, color: "text-green-500", bg: "bg-green-500/10" },
  rejected: { icon: XCircle, color: "text-red-500", bg: "bg-red-500/10" },
};

export default function Compliance() {
  const { role } = useRole();
  const { toast } = useToast();

  const { data: users, isLoading } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const updateKyc = useMutation({
    mutationFn: async ({ userId, status }: { userId: string; status: string }) => {
      await apiRequest("PATCH", `/api/users/${userId}/kyc`, { kycStatus: status });
    },
    onSuccess: () => {
      toast({ title: "KYC Updated", description: "User compliance status updated" });
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
    },
    onError: (err: Error) => {
      toast({ title: "Update Failed", description: err.message, variant: "destructive" });
    },
  });

  const pendingCount = users?.filter((u) => u.kycStatus === "pending").length || 0;
  const approvedCount = users?.filter((u) => u.kycStatus === "approved").length || 0;
  const rejectedCount = users?.filter((u) => u.kycStatus === "rejected").length || 0;

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-[1000px]">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1000px]">
      <div>
        <h1 className="text-2xl font-serif font-bold mb-1" data-testid="text-compliance-title">
          {role === "regulator" ? "Compliance Oversight" : "KYC/AML Compliance"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {role === "regulator" ? "Monitor investor compliance and verification status" : "Manage investor verification and compliance status"}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-yellow-500" />
            <span className="text-xs text-muted-foreground">Pending</span>
          </div>
          <div className="text-2xl font-bold font-serif text-yellow-500">{pendingCount}</div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <span className="text-xs text-muted-foreground">Approved</span>
          </div>
          <div className="text-2xl font-bold font-serif text-green-500">{approvedCount}</div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <XCircle className="w-4 h-4 text-red-500" />
            <span className="text-xs text-muted-foreground">Rejected</span>
          </div>
          <div className="text-2xl font-bold font-serif text-red-500">{rejectedCount}</div>
        </Card>
      </div>

      <Card className="divide-y divide-border">
        {users?.map((user) => {
          const cfg = statusConfig[user.kycStatus || "pending"];
          const Icon = cfg.icon;
          return (
            <div key={user.id} className="flex items-center justify-between gap-4 p-4" data-testid={`user-kyc-${user.id}`}>
              <div className="flex items-center gap-3">
                <Avatar className="w-9 h-9">
                  <AvatarFallback className="text-xs">{(user.fullName || user.username).slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="text-sm font-medium">{user.fullName || user.username}</div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{user.email || "No email"}</span>
                    {user.country && (
                      <>
                        <Globe className="w-3 h-3" />
                        <span>{user.country}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={`text-[10px] ${cfg.bg} ${cfg.color}`}>
                  <Icon className="w-3 h-3 mr-1" />
                  {user.kycStatus || "pending"}
                </Badge>
                {role === "admin" && user.kycStatus === "pending" && (
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => updateKyc.mutate({ userId: user.id, status: "approved" })}
                      disabled={updateKyc.isPending}
                      data-testid={`button-approve-${user.id}`}
                    >
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => updateKyc.mutate({ userId: user.id, status: "rejected" })}
                      disabled={updateKyc.isPending}
                      data-testid={`button-reject-${user.id}`}
                    >
                      <XCircle className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </Card>
    </div>
  );
}
