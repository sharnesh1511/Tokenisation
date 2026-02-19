import { storage } from "../storage";
import { db } from "../db";
import { eq, desc, and } from "drizzle-orm";
import { loans, type Loan, type InsertLoan } from "@shared/schema";

export async function createLoan(data: InsertLoan): Promise<Loan> {
  const prop = await storage.getProperty(data.propertyId);
  if (!prop) throw new Error("Property not found");

  const holdings = await storage.getHoldings(data.userId);
  const holding = holdings.find((h) => h.propertyId === data.propertyId);
  if (!holding || holding.tokenCount < data.collateralTokens) {
    throw new Error("Insufficient token holdings for collateral");
  }

  const collateralValue = data.collateralTokens * Number(prop.tokenPrice);
  const maxLoan = (collateralValue * 100) / 150;
  const loanAmount = Math.min(Number(data.loanAmount), maxLoan);

  const [loan] = await db.insert(loans).values({
    ...data,
    loanAmount: loanAmount.toFixed(2),
    collateralValue: collateralValue.toFixed(2),
    interestRate: "5.00",
    status: "active",
  }).returning();

  await storage.createTransaction({
    userId: data.userId,
    propertyId: data.propertyId,
    type: "purchase",
    amount: loanAmount.toFixed(2),
    description: `Loan disbursement against ${data.collateralTokens} tokens of ${prop.name}`,
  });

  await storage.createAuditLog({
    action: "Loan created",
    userId: data.userId,
    details: `Loan $${loanAmount.toFixed(2)} against ${data.collateralTokens} tokens of ${prop.name}`,
  });

  return loan;
}

export async function getUserLoans(userId: string): Promise<Loan[]> {
  return db.select().from(loans).where(eq(loans.userId, userId)).orderBy(desc(loans.createdAt));
}

export async function getAllLoans(): Promise<Loan[]> {
  return db.select().from(loans).orderBy(desc(loans.createdAt));
}

export async function repayLoan(loanId: string, userId: string): Promise<Loan> {
  const [loan] = await db.select().from(loans).where(eq(loans.id, loanId));
  if (!loan) throw new Error("Loan not found");
  if (loan.userId !== userId) throw new Error("Not authorized");
  if (loan.status !== "active") throw new Error("Loan not active");

  const elapsed = (Date.now() - new Date(loan.createdAt!).getTime()) / (365.25 * 24 * 60 * 60 * 1000);
  const interest = Number(loan.loanAmount) * (Number(loan.interestRate) / 100) * elapsed;
  const totalRepay = Number(loan.loanAmount) + interest;

  const [updated] = await db.update(loans)
    .set({ status: "repaid" as any })
    .where(eq(loans.id, loanId))
    .returning();

  await storage.createTransaction({
    userId,
    propertyId: loan.propertyId,
    type: "purchase",
    amount: totalRepay.toFixed(2),
    description: `Loan repayment: $${totalRepay.toFixed(2)} (principal + interest)`,
  });

  await storage.createAuditLog({
    action: "Loan repaid",
    userId,
    details: `Loan ${loanId} repaid: $${totalRepay.toFixed(2)}`,
  });

  return updated;
}
