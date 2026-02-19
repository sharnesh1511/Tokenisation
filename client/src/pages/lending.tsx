import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRole } from "@/lib/role-context";
import { useWallet } from "@/hooks/useWallet";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Property, Holding, Loan } from "@shared/schema";
import { useState } from "react";
import { isBlockchainAvailable, borrowFromPool, repayLoanOnChain } from "@/lib/contract";
import {
  Lock,
  Unlock,
  DollarSign,
  AlertTriangle,
  TrendingUp,
  Shield,
  Zap,
  Database,
} from "lucide-react";

export default function Lending() {
  const { role, userId } = useRole();
  const wallet = useWallet();
  const { toast } = useToast();
  const [selectedProperty, setSelectedProperty] = useState("");
  const [collateralTokens, setCollateralTokens] = useState(1);
  const [loanAmount, setLoanAmount] = useState("");

  const { data: properties } = useQuery<Property[]>({ queryKey: ["/api/properties"] });
  const { data: holdings } = useQuery<Holding[]>({ queryKey: ["/api/holdings", userId] });
  const { data: loans, isLoading } = useQuery<Loan[]>({ queryKey: ["/api/loans", userId] });

  const selectedProp = properties?.find((p) => p.id === selectedProperty);
  const selectedHolding = holdings?.find((h) => h.propertyId === selectedProperty);
  const maxCollateral = selectedHolding?.tokenCount || 0;
  const collateralValue = selectedProp ? collateralTokens * Number(selectedProp.tokenPrice) : 0;
  const maxLoan = (collateralValue * 100) / 150;

  const useOnChain = wallet.isConnected && wallet.signer && isBlockchainAvailable() && selectedProp?.tokenAddress;

  const propertiesWithHoldings = properties?.filter((p) =>
    holdings?.some((h) => h.propertyId === p.id && h.tokenCount > 0)
  ) || [];

  const createLoan = useMutation({
    mutationFn: async () => {
      let txHash: string | undefined;

      if (useOnChain && wallet.signer && selectedProp?.tokenAddress) {
        try {
          txHash = await borrowFromPool(
            selectedProp.tokenAddress,
            collateralTokens,
            String(selectedProp.tokenPrice),
            wallet.signer
          );
        } catch (err: any) {
          throw new Error(`Blockchain transaction failed: ${err.message}`);
        }
      }

      await apiRequest("POST", "/api/loans", {
        userId,
        propertyId: selectedProperty,
        collateralTokens,
        loanAmount: loanAmount || maxLoan.toFixed(2),
        txHash,
        walletAddress: wallet.address || undefined,
      });
    },
    onSuccess: () => {
      toast({
        title: "Loan Created",
        description: `Your loan has been approved and disbursed${useOnChain ? " (on-chain)" : ""}`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/loans", userId] });
      setCollateralTokens(1);
      setLoanAmount("");
      setSelectedProperty("");
    },
    onError: (err: Error) => {
      toast({ title: "Loan Failed", description: err.message, variant: "destructive" });
    },
  });

  const repayLoan = useMutation({
    mutationFn: async (loanId: string) => {
      const loan = loans?.find((l) => l.id === loanId);
      if (!loan) throw new Error("Loan not found");

      if (wallet.isConnected && wallet.signer && isBlockchainAvailable()) {
        try {
          const elapsed = (Date.now() - new Date(loan.createdAt!).getTime()) / (365.25 * 24 * 60 * 60 * 1000);
          const interest = Number(loan.loanAmount) * (Number(loan.interestRate) / 100) * elapsed;
          const totalRepay = Number(loan.loanAmount) + interest;
          await repayLoanOnChain(0, totalRepay.toFixed(6), wallet.signer);
        } catch (err: any) {
          throw new Error(`Blockchain repayment failed: ${err.message}`);
        }
      }

      await apiRequest("POST", `/api/loans/${loanId}/repay`, { userId });
    },
    onSuccess: () => {
      toast({ title: "Loan Repaid", description: "Your collateral has been released" });
      queryClient.invalidateQueries({ queryKey: ["/api/loans", userId] });
    },
    onError: (err: Error) => {
      toast({ title: "Repayment Failed", description: err.message, variant: "destructive" });
    },
  });

  const activeLoans = loans?.filter((l) => l.status === "active") || [];
  const repaidLoans = loans?.filter((l) => l.status === "repaid") || [];
  const totalBorrowed = activeLoans.reduce((s, l) => s + Number(l.loanAmount), 0);
  const totalCollateral = activeLoans.reduce((s, l) => s + Number(l.collateralValue), 0);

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
        <h1 className="text-2xl font-serif font-bold mb-1" data-testid="text-lending-title">Asset-Backed Lending</h1>
        <p className="text-sm text-muted-foreground">Collateralize your property tokens for instant liquidity</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-chart-1" />
            <span className="text-xs text-muted-foreground">Active Borrowing</span>
          </div>
          <div className="text-2xl font-bold font-serif" data-testid="text-total-borrowed">${totalBorrowed.toLocaleString()}</div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <Lock className="w-4 h-4 text-chart-1" />
            <span className="text-xs text-muted-foreground">Total Collateral</span>
          </div>
          <div className="text-2xl font-bold font-serif" data-testid="text-total-collateral">${totalCollateral.toLocaleString()}</div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-green-500" />
            <span className="text-xs text-muted-foreground">Collateral Ratio</span>
          </div>
          <div className="text-2xl font-bold font-serif text-green-500" data-testid="text-collateral-ratio">150%</div>
          <div className="text-xs text-muted-foreground mt-1">Overcollateralized</div>
        </Card>
      </div>

      {(role === "investor" || role === "developer") && (
        <Card className="p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-chart-1" />
              <h3 className="font-semibold text-sm">New Loan</h3>
            </div>
            {wallet.isConnected && isBlockchainAvailable() ? (
              <Badge variant="outline" className="text-xs text-green-500 border-green-500/30">
                <Zap className="w-3 h-3 mr-1" /> On-Chain Ready
              </Badge>
            ) : (
              <Badge variant="outline" className="text-xs text-muted-foreground">
                <Database className="w-3 h-3 mr-1" /> Database Mode
              </Badge>
            )}
          </div>

          {propertiesWithHoldings.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">You need property token holdings to use as collateral</p>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Collateral Property</label>
                  <Select value={selectedProperty} onValueChange={setSelectedProperty}>
                    <SelectTrigger data-testid="select-loan-property">
                      <SelectValue placeholder="Select..." />
                    </SelectTrigger>
                    <SelectContent>
                      {propertiesWithHoldings.map((p) => (
                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Tokens ({maxCollateral} available)</label>
                  <Input
                    type="number"
                    min={1}
                    max={maxCollateral}
                    value={collateralTokens}
                    onChange={(e) => setCollateralTokens(Math.min(parseInt(e.target.value) || 1, maxCollateral))}
                    data-testid="input-collateral-tokens"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Loan Amount ($)</label>
                  <Input
                    type="number"
                    step="0.01"
                    max={maxLoan}
                    value={loanAmount}
                    onChange={(e) => setLoanAmount(e.target.value)}
                    placeholder={maxLoan > 0 ? `Max: $${maxLoan.toFixed(0)}` : "0.00"}
                    data-testid="input-loan-amount"
                  />
                </div>
                <Button
                  onClick={() => createLoan.mutate()}
                  disabled={!selectedProperty || collateralTokens < 1 || createLoan.isPending}
                  data-testid="button-create-loan"
                >
                  {createLoan.isPending
                    ? (useOnChain ? "Confirming on-chain..." : "Processing...")
                    : "Borrow"}
                </Button>
              </div>
              {selectedProperty && collateralValue > 0 && (
                <div className="flex items-center gap-4 flex-wrap text-xs text-muted-foreground bg-muted/50 rounded-md p-3">
                  <div className="flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    <span>Collateral Value: <strong className="text-foreground">${collateralValue.toLocaleString()}</strong></span>
                  </div>
                  <div>Max Loan: <strong className="text-foreground">${maxLoan.toFixed(2)}</strong></div>
                  <div>Interest Rate: <strong className="text-foreground">5.00% APR</strong></div>
                  <div>Liquidation at: <strong className="text-red-500">120% ratio</strong></div>
                </div>
              )}
            </div>
          )}
        </Card>
      )}

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-sm">Active Loans</h3>
          <Badge variant="secondary" className="text-[10px]">{activeLoans.length}</Badge>
        </div>

        {activeLoans.length === 0 ? (
          <Card className="p-8 text-center">
            <Unlock className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No active loans</p>
          </Card>
        ) : (
          activeLoans.map((loan) => {
            const prop = properties?.find((p) => p.id === loan.propertyId);
            return (
              <Card key={loan.id} className="p-4" data-testid={`loan-card-${loan.id}`}>
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-semibold">{prop?.name || "Property"}</h4>
                      <Badge variant="secondary" className="text-[10px] text-green-500">ACTIVE</Badge>
                    </div>
                    <div className="flex items-center gap-4 mt-1.5 flex-wrap">
                      <div className="text-xs">
                        <span className="text-muted-foreground">Borrowed: </span>
                        <span className="font-semibold">${Number(loan.loanAmount).toLocaleString()}</span>
                      </div>
                      <div className="text-xs">
                        <span className="text-muted-foreground">Collateral: </span>
                        <span className="font-semibold">{loan.collateralTokens} tokens (${Number(loan.collateralValue).toLocaleString()})</span>
                      </div>
                      <div className="text-xs">
                        <span className="text-muted-foreground">Rate: </span>
                        <span className="font-semibold">{Number(loan.interestRate)}% APR</span>
                      </div>
                      <div className="text-xs">
                        <span className="text-muted-foreground">Since: </span>
                        <span>{loan.createdAt ? new Date(loan.createdAt).toLocaleDateString() : "N/A"}</span>
                      </div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => repayLoan.mutate(loan.id)}
                    disabled={repayLoan.isPending}
                    data-testid={`button-repay-${loan.id}`}
                  >
                    Repay Loan
                  </Button>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {repaidLoans.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-sm">Loan History</h3>
            <Badge variant="secondary" className="text-[10px]">{repaidLoans.length}</Badge>
          </div>
          {repaidLoans.map((loan) => {
            const prop = properties?.find((p) => p.id === loan.propertyId);
            return (
              <Card key={loan.id} className="p-4 opacity-70" data-testid={`loan-history-${loan.id}`}>
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-semibold">{prop?.name || "Property"}</h4>
                      <Badge variant="secondary" className="text-[10px]">REPAID</Badge>
                    </div>
                    <div className="flex items-center gap-4 mt-1.5 flex-wrap">
                      <div className="text-xs text-muted-foreground">
                        ${Number(loan.loanAmount).toLocaleString()} borrowed against {loan.collateralTokens} tokens
                      </div>
                    </div>
                  </div>
                  <TrendingUp className="w-4 h-4 text-green-500 shrink-0" />
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
