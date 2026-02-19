import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLocation, Link } from "wouter";
import { useRole } from "@/lib/role-context";
import { useTheme } from "@/lib/theme-provider";
import { useWallet } from "@/hooks/useWallet";
import {
  LayoutDashboard,
  Building2,
  ArrowLeftRight,
  Wallet,
  Landmark,
  BarChart3,
  Shield,
  FileCheck,
  Briefcase,
  Moon,
  Sun,
  Users,
  ClipboardList,
  BookOpen,
  Eye,
  Lock,
  LinkIcon,
  Unlink,
  Coins,
} from "lucide-react";

const investorNav = [
  { title: "Overview", url: "/dashboard", icon: LayoutDashboard },
  { title: "Properties", url: "/dashboard/properties", icon: Building2 },
  { title: "My Holdings", url: "/dashboard/holdings", icon: Wallet },
  { title: "Marketplace", url: "/dashboard/marketplace", icon: ArrowLeftRight },
  { title: "Yield", url: "/dashboard/yield", icon: Coins },
  { title: "Lending", url: "/dashboard/lending", icon: Lock },
  { title: "Portfolio", url: "/dashboard/portfolio", icon: BarChart3 },
  { title: "Transactions", url: "/dashboard/transactions", icon: BookOpen },
];

const developerNav = [
  { title: "Overview", url: "/dashboard", icon: LayoutDashboard },
  { title: "My Projects", url: "/dashboard/properties", icon: Building2 },
  { title: "Milestones", url: "/dashboard/milestones", icon: ClipboardList },
  { title: "Funding", url: "/dashboard/portfolio", icon: Briefcase },
  { title: "Transactions", url: "/dashboard/transactions", icon: BookOpen },
];

const adminNav = [
  { title: "Overview", url: "/dashboard", icon: LayoutDashboard },
  { title: "Properties", url: "/dashboard/properties", icon: Building2 },
  { title: "KYC/AML", url: "/dashboard/compliance", icon: Shield },
  { title: "Yield Mgmt", url: "/dashboard/yield", icon: Wallet },
  { title: "Marketplace", url: "/dashboard/marketplace", icon: ArrowLeftRight },
  { title: "Audit Logs", url: "/dashboard/audit", icon: FileCheck },
  { title: "Users", url: "/dashboard/users", icon: Users },
];

const regulatorNav = [
  { title: "Overview", url: "/dashboard", icon: LayoutDashboard },
  { title: "Registry", url: "/dashboard/properties", icon: Building2 },
  { title: "Audit Trail", url: "/dashboard/audit", icon: FileCheck },
  { title: "Compliance", url: "/dashboard/compliance", icon: Shield },
  { title: "Oversight", url: "/dashboard/portfolio", icon: Eye },
];

const navByRole: Record<string, typeof investorNav> = {
  investor: investorNav,
  developer: developerNav,
  admin: adminNav,
  regulator: regulatorNav,
};

const roleLabels: Record<string, string> = {
  investor: "Investor",
  developer: "Developer",
  admin: "Admin",
  regulator: "Regulator",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { role, setRole } = useRole();
  const { theme, toggleTheme } = useTheme();
  const wallet = useWallet();
  const navItems = navByRole[role] || investorNav;

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <Sidebar>
          <SidebarHeader className="p-4">
            <Link href="/" className="flex items-center gap-2">
              <Landmark className="w-5 h-5 text-chart-1" />
              <span className="font-serif font-semibold text-sm">QatarEstate</span>
              <Badge variant="outline" className="text-[10px] font-mono">TOKEN</Badge>
            </Link>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs uppercase tracking-wider">Navigation</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navItems.map((item) => {
                    const isActive = location === item.url || (item.url !== "/dashboard" && location.startsWith(item.url));
                    return (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                          asChild
                          isActive={isActive}
                          data-testid={`nav-${item.title.toLowerCase().replace(/[\s/]+/g, '-')}`}
                        >
                          <Link href={item.url}>
                            <item.icon className="w-4 h-4" />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="p-4 space-y-3">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Role</label>
              <Select value={role} onValueChange={(v) => setRole(v as any)}>
                <SelectTrigger data-testid="select-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="investor">Investor</SelectItem>
                  <SelectItem value="developer">Developer</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="regulator">Regulator</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </SidebarFooter>
        </Sidebar>

        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center justify-between gap-4 flex-wrap p-3 border-b border-border h-14 sticky top-0 z-50 bg-background">
            <div className="flex items-center gap-3">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <div className="text-sm text-muted-foreground">
                <Badge variant="secondary" className="text-xs">{roleLabels[role]}</Badge>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {wallet.isConnected ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={wallet.disconnect}
                  data-testid="button-wallet-connected"
                >
                  <Unlink className="w-3.5 h-3.5 mr-1.5" />
                  <span className="font-mono text-xs">{wallet.address?.slice(0, 6)}...{wallet.address?.slice(-4)}</span>
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={wallet.connect}
                  disabled={wallet.isConnecting}
                  data-testid="button-connect-wallet"
                >
                  <LinkIcon className="w-3.5 h-3.5 mr-1.5" />
                  {wallet.isConnecting ? "Connecting..." : "Connect Wallet"}
                </Button>
              )}
              <Button size="icon" variant="ghost" onClick={toggleTheme} data-testid="button-theme-toggle">
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </Button>
            </div>
          </header>

          <main className="flex-1 overflow-auto p-6">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
