import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/lib/theme-provider";
import { RoleProvider } from "@/lib/role-context";
import { WalletProvider } from "@/lib/wallet-context";
import LandingPage from "@/components/landing-page";
import DashboardLayout from "@/components/dashboard-layout";
import DashboardOverview from "@/pages/dashboard-overview";
import Properties from "@/pages/properties";
import Holdings from "@/pages/holdings";
import Marketplace from "@/pages/marketplace";
import Portfolio from "@/pages/portfolio";
import Transactions from "@/pages/transactions";
import Compliance from "@/pages/compliance";
import YieldManagement from "@/pages/yield-management";
import AuditLogs from "@/pages/audit-logs";
import UsersPage from "@/pages/users";
import Milestones from "@/pages/milestones";
import Lending from "@/pages/lending";
import NotFound from "@/pages/not-found";

function DashboardRouter() {
  return (
    <DashboardLayout>
      <Switch>
        <Route path="/dashboard" component={DashboardOverview} />
        <Route path="/dashboard/properties" component={Properties} />
        <Route path="/dashboard/holdings" component={Holdings} />
        <Route path="/dashboard/marketplace" component={Marketplace} />
        <Route path="/dashboard/portfolio" component={Portfolio} />
        <Route path="/dashboard/transactions" component={Transactions} />
        <Route path="/dashboard/compliance" component={Compliance} />
        <Route path="/dashboard/yield" component={YieldManagement} />
        <Route path="/dashboard/audit" component={AuditLogs} />
        <Route path="/dashboard/users" component={UsersPage} />
        <Route path="/dashboard/milestones" component={Milestones} />
        <Route path="/dashboard/lending" component={Lending} />
        <Route component={NotFound} />
      </Switch>
    </DashboardLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/dashboard/:rest*" component={DashboardRouter} />
      <Route path="/dashboard" component={DashboardRouter} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <WalletProvider>
          <RoleProvider>
            <TooltipProvider>
              <Toaster />
              <Router />
            </TooltipProvider>
          </RoleProvider>
        </WalletProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
