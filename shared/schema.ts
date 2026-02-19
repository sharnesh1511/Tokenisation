import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const userRoleEnum = pgEnum("user_role", ["investor", "developer", "admin", "regulator"]);
export const kycStatusEnum = pgEnum("kyc_status", ["pending", "approved", "rejected"]);
export const propertyStatusEnum = pgEnum("property_status", ["active", "funded", "upcoming"]);
export const orderTypeEnum = pgEnum("order_type", ["buy", "sell"]);
export const orderStatusEnum = pgEnum("order_status", ["open", "filled", "cancelled"]);
export const transactionTypeEnum = pgEnum("transaction_type", ["purchase", "sale", "yield_distribution", "milestone_release"]);
export const loanStatusEnum = pgEnum("loan_status", ["active", "repaid", "liquidated"]);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: userRoleEnum("role").notNull().default("investor"),
  fullName: text("full_name"),
  email: text("email"),
  kycStatus: kycStatusEnum("kyc_status").default("pending"),
  country: text("country"),
  walletAddress: text("wallet_address"),
});

export const properties = pgTable("properties", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  location: text("location").notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url"),
  totalValue: decimal("total_value", { precision: 14, scale: 2 }).notNull(),
  tokenPrice: decimal("token_price", { precision: 10, scale: 2 }).notNull(),
  totalTokens: integer("total_tokens").notNull(),
  soldTokens: integer("sold_tokens").notNull().default(0),
  annualYield: decimal("annual_yield", { precision: 5, scale: 2 }).notNull(),
  sector: text("sector").notNull(),
  status: propertyStatusEnum("status").default("active"),
  developerId: varchar("developer_id"),
  tokenAddress: text("token_address"),
});

export const holdings = pgTable("holdings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  propertyId: varchar("property_id").notNull(),
  tokenCount: integer("token_count").notNull(),
  purchasePrice: decimal("purchase_price", { precision: 10, scale: 2 }).notNull(),
});

export const marketOrders = pgTable("market_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  propertyId: varchar("property_id").notNull(),
  orderType: orderTypeEnum("order_type").notNull(),
  tokenCount: integer("token_count").notNull(),
  pricePerToken: decimal("price_per_token", { precision: 10, scale: 2 }).notNull(),
  status: orderStatusEnum("status").default("open"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  propertyId: varchar("property_id"),
  type: transactionTypeEnum("type").notNull(),
  amount: decimal("amount", { precision: 14, scale: 2 }).notNull(),
  description: text("description"),
  txHash: text("tx_hash"),
  walletAddress: text("wallet_address"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const yieldDistributions = pgTable("yield_distributions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  propertyId: varchar("property_id").notNull(),
  totalAmount: decimal("total_amount", { precision: 14, scale: 2 }).notNull(),
  perTokenAmount: decimal("per_token_amount", { precision: 10, scale: 4 }).notNull(),
  distributedAt: timestamp("distributed_at").defaultNow(),
});

export const milestones = pgTable("milestones", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  propertyId: varchar("property_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  targetAmount: decimal("target_amount", { precision: 14, scale: 2 }).notNull(),
  releasedAmount: decimal("released_amount", { precision: 14, scale: 2 }).default("0"),
  completed: boolean("completed").default(false),
  orderIndex: integer("order_index").notNull().default(0),
});

export const loans = pgTable("loans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  propertyId: varchar("property_id").notNull(),
  collateralTokens: integer("collateral_tokens").notNull(),
  collateralValue: decimal("collateral_value", { precision: 14, scale: 2 }).notNull(),
  loanAmount: decimal("loan_amount", { precision: 14, scale: 2 }).notNull(),
  interestRate: decimal("interest_rate", { precision: 5, scale: 2 }).notNull().default("5.00"),
  status: loanStatusEnum("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  action: text("action").notNull(),
  userId: varchar("user_id"),
  details: text("details"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  role: true,
  fullName: true,
  email: true,
  country: true,
});

export const insertPropertySchema = createInsertSchema(properties).omit({
  id: true,
  soldTokens: true,
});

export const insertHoldingSchema = createInsertSchema(holdings).omit({ id: true });
export const insertMarketOrderSchema = createInsertSchema(marketOrders).omit({ id: true, createdAt: true });
export const insertTransactionSchema = createInsertSchema(transactions).omit({ id: true, createdAt: true });
export const insertYieldDistributionSchema = createInsertSchema(yieldDistributions).omit({ id: true, distributedAt: true });
export const insertMilestoneSchema = createInsertSchema(milestones).omit({ id: true });
export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({ id: true, createdAt: true });
export const insertLoanSchema = createInsertSchema(loans).omit({ id: true, createdAt: true, collateralValue: true, interestRate: true, status: true });

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Property = typeof properties.$inferSelect;
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Holding = typeof holdings.$inferSelect;
export type InsertHolding = z.infer<typeof insertHoldingSchema>;
export type MarketOrder = typeof marketOrders.$inferSelect;
export type InsertMarketOrder = z.infer<typeof insertMarketOrderSchema>;
export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type YieldDistribution = typeof yieldDistributions.$inferSelect;
export type InsertYieldDistribution = z.infer<typeof insertYieldDistributionSchema>;
export type Milestone = typeof milestones.$inferSelect;
export type InsertMilestone = z.infer<typeof insertMilestoneSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type Loan = typeof loans.$inferSelect;
export type InsertLoan = z.infer<typeof insertLoanSchema>;
