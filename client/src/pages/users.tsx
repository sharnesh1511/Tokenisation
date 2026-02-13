import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { User } from "@shared/schema";
import { Users as UsersIcon, Globe } from "lucide-react";

const roleColors: Record<string, string> = {
  investor: "bg-blue-500/10 text-blue-400",
  developer: "bg-purple-500/10 text-purple-400",
  admin: "bg-chart-1/10 text-chart-1",
  regulator: "bg-emerald-500/10 text-emerald-400",
};

export default function UsersPage() {
  const { data: users, isLoading } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-[1000px]">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1000px]">
      <div>
        <h1 className="text-2xl font-serif font-bold mb-1" data-testid="text-users-title">User Management</h1>
        <p className="text-sm text-muted-foreground">All registered platform users and their roles</p>
      </div>

      <Card className="divide-y divide-border">
        {users?.map((user) => (
          <div key={user.id} className="flex items-center justify-between gap-4 p-4" data-testid={`user-row-${user.id}`}>
            <div className="flex items-center gap-3">
              <Avatar className="w-9 h-9">
                <AvatarFallback className="text-xs">{(user.fullName || user.username).slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div>
                <div className="text-sm font-medium">{user.fullName || user.username}</div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{user.email || user.username}</span>
                  {user.country && (
                    <>
                      <Globe className="w-3 h-3" />
                      <span>{user.country}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
            <Badge className={`text-[10px] ${roleColors[user.role] || ""}`}>
              {user.role}
            </Badge>
          </div>
        ))}
      </Card>
    </div>
  );
}
