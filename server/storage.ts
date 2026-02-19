import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import {
  users, properties, holdings, marketOrders, transactions,
  yieldDistributions, milestones, auditLogs,
  type User, type InsertUser,
  type Property, type InsertProperty,
  type Holding, type InsertHolding,
  type MarketOrder, type InsertMarketOrder,
  type Transaction, type InsertTransaction,
  type YieldDistribution, type InsertYieldDistribution,
  type Milestone, type InsertMilestone,
  type AuditLog, type InsertAuditLog,
} from "@shared/schema";
import { or } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getUsers(): Promise<User[]>;
  updateUserKyc(id: string, status: string): Promise<User | undefined>;
  updateUserWallet(id: string, walletAddress: string): Promise<User | undefined>;

  getProperties(): Promise<Property[]>;
  getProperty(id: string): Promise<Property | undefined>;
  createProperty(prop: InsertProperty): Promise<Property>;
  updatePropertySoldTokens(id: string, count: number): Promise<void>;

  getHoldings(userId: string): Promise<Holding[]>;
  getHoldingsByProperty(propertyId: string): Promise<Holding[]>;
  createHolding(h: InsertHolding): Promise<Holding>;
  updateHoldingTokens(id: string, count: number): Promise<void>;
  getHoldingByUserAndProperty(userId: string, propertyId: string): Promise<Holding | undefined>;

  getMarketOrders(): Promise<MarketOrder[]>;
  createMarketOrder(o: InsertMarketOrder): Promise<MarketOrder>;

  getTransactions(userId: string): Promise<Transaction[]>;
  getTransactionsByWallet(walletAddress: string): Promise<Transaction[]>;
  createTransaction(t: InsertTransaction): Promise<Transaction>;

  getYieldDistributions(): Promise<YieldDistribution[]>;
  createYieldDistribution(d: InsertYieldDistribution): Promise<YieldDistribution>;

  getMilestones(): Promise<Milestone[]>;
  createMilestone(m: InsertMilestone): Promise<Milestone>;

  getAuditLogs(): Promise<AuditLog[]>;
  createAuditLog(l: InsertAuditLog): Promise<AuditLog>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string) {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser) {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }

  async getUsers() {
    return db.select().from(users);
  }

  async updateUserKyc(id: string, status: string) {
    const [updated] = await db.update(users)
      .set({ kycStatus: status as any })
      .where(eq(users.id, id))
      .returning();
    return updated;
  }

  async updateUserWallet(id: string, walletAddress: string) {
    const [updated] = await db.update(users)
      .set({ walletAddress })
      .where(eq(users.id, id))
      .returning();
    return updated;
  }

  async getProperties() {
    return db.select().from(properties);
  }

  async getProperty(id: string) {
    const [prop] = await db.select().from(properties).where(eq(properties.id, id));
    return prop;
  }

  async createProperty(prop: InsertProperty) {
    const [created] = await db.insert(properties).values(prop).returning();
    return created;
  }

  async updatePropertySoldTokens(id: string, count: number) {
    const prop = await this.getProperty(id);
    if (prop) {
      await db.update(properties)
        .set({ soldTokens: prop.soldTokens + count })
        .where(eq(properties.id, id));
    }
  }

  async getHoldings(userId: string) {
    return db.select().from(holdings).where(eq(holdings.userId, userId));
  }

  async getHoldingsByProperty(propertyId: string) {
    return db.select().from(holdings).where(eq(holdings.propertyId, propertyId));
  }

  async createHolding(h: InsertHolding) {
    const [created] = await db.insert(holdings).values(h).returning();
    return created;
  }

  async updateHoldingTokens(id: string, count: number) {
    const [h] = await db.select().from(holdings).where(eq(holdings.id, id));
    if (h) {
      await db.update(holdings)
        .set({ tokenCount: h.tokenCount + count })
        .where(eq(holdings.id, id));
    }
  }

  async getHoldingByUserAndProperty(userId: string, propertyId: string) {
    const results = await db.select().from(holdings)
      .where(eq(holdings.userId, userId));
    return results.find(h => h.propertyId === propertyId);
  }

  async getMarketOrders() {
    return db.select().from(marketOrders).orderBy(desc(marketOrders.createdAt));
  }

  async createMarketOrder(o: InsertMarketOrder) {
    const [created] = await db.insert(marketOrders).values(o).returning();
    return created;
  }

  async getTransactions(userId: string) {
    return db.select().from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.createdAt));
  }

  async getTransactionsByWallet(walletAddress: string) {
    return db.select().from(transactions)
      .where(eq(transactions.walletAddress, walletAddress))
      .orderBy(desc(transactions.createdAt));
  }

  async createTransaction(t: InsertTransaction) {
    const [created] = await db.insert(transactions).values(t).returning();
    return created;
  }

  async getYieldDistributions() {
    return db.select().from(yieldDistributions).orderBy(desc(yieldDistributions.distributedAt));
  }

  async createYieldDistribution(d: InsertYieldDistribution) {
    const [created] = await db.insert(yieldDistributions).values(d).returning();
    return created;
  }

  async getMilestones() {
    return db.select().from(milestones);
  }

  async createMilestone(m: InsertMilestone) {
    const [created] = await db.insert(milestones).values(m).returning();
    return created;
  }

  async getAuditLogs() {
    return db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt));
  }

  async createAuditLog(l: InsertAuditLog) {
    const [created] = await db.insert(auditLogs).values(l).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
