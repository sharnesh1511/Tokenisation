import { storage } from "./storage";
import { db } from "./db";
import { users } from "@shared/schema";

export async function seedDatabase() {
  const existingUsers = await storage.getUsers();
  if (existingUsers.length > 0) return;

  console.log("Seeding database...");

  const investor = await db.insert(users).values({
    id: "user-1",
    username: "investor1",
    password: "demo",
    role: "investor",
    fullName: "Ahmed Al-Thani",
    email: "ahmed@qatarestate.qa",
    kycStatus: "approved",
    country: "Qatar",
  }).returning().then(r => r[0]);

  const developer = await db.insert(users).values({
    id: "user-2",
    username: "developer1",
    password: "demo",
    role: "developer",
    fullName: "Fatima Al-Mansouri",
    email: "fatima@lusaildev.qa",
    kycStatus: "approved",
    country: "Qatar",
  }).returning().then(r => r[0]);

  const admin = await db.insert(users).values({
    id: "user-3",
    username: "admin1",
    password: "demo",
    role: "admin",
    fullName: "Mohammed Al-Khalifi",
    email: "mohammed@qatarestate.qa",
    kycStatus: "approved",
    country: "Qatar",
  }).returning().then(r => r[0]);

  await db.insert(users).values({
    id: "user-4",
    username: "regulator1",
    password: "demo",
    role: "regulator",
    fullName: "Sara Al-Jaber",
    email: "sara@qfcra.gov.qa",
    kycStatus: "approved",
    country: "Qatar",
  });

  await db.insert(users).values({
    id: "user-5",
    username: "investor2",
    password: "demo",
    role: "investor",
    fullName: "James Chen",
    email: "james.chen@globalinvest.com",
    kycStatus: "pending",
    country: "Singapore",
  });

  const prop1 = await storage.createProperty({
    name: "Lusail Marina Tower",
    location: "Lusail City, Qatar",
    description: "A landmark 42-story luxury residential tower in Lusail City offering panoramic views of the Arabian Gulf. Features premium finishes, smart home technology, and world-class amenities including an infinity pool, spa, and private marina access.",
    imageUrl: "/images/property-lusail.png",
    totalValue: "25000000",
    tokenPrice: "125",
    totalTokens: 200000,
    annualYield: "8.5",
    sector: "Residential",
    status: "active",
    developerId: "user-2",
  });

  const prop2 = await storage.createProperty({
    name: "Pearl Waterfront Residences",
    location: "The Pearl-Qatar",
    description: "Exclusive waterfront living at The Pearl-Qatar featuring Mediterranean-inspired architecture. Premium 2-4 bedroom residences with private beach access, concierge services, and proximity to luxury retail and dining.",
    imageUrl: "/images/property-pearl.png",
    totalValue: "18000000",
    tokenPrice: "95",
    totalTokens: 189473,
    annualYield: "7.8",
    sector: "Residential",
    status: "active",
    developerId: "user-2",
  });

  const prop3 = await storage.createProperty({
    name: "West Bay Business Hub",
    location: "West Bay, Doha",
    description: "Grade A commercial office space in Doha's premier business district. 30 floors of modern workspace with LEED Gold certification, advanced telecom infrastructure, conference facilities, and executive lounges.",
    imageUrl: "/images/property-westbay.png",
    totalValue: "45000000",
    tokenPrice: "150",
    totalTokens: 300000,
    annualYield: "9.2",
    sector: "Commercial",
    status: "active",
    developerId: "user-2",
  });

  const prop4 = await storage.createProperty({
    name: "Katara Hospitality Resort",
    location: "Katara Cultural Village",
    description: "A five-star boutique resort adjacent to Katara Cultural Village. 120 luxury suites with traditional Qatari design elements, a rooftop restaurant, spa, and direct access to a private beach.",
    imageUrl: "/images/property-hospitality.png",
    totalValue: "32000000",
    tokenPrice: "160",
    totalTokens: 200000,
    annualYield: "7.2",
    sector: "Hospitality",
    status: "active",
    developerId: "user-2",
  });

  const prop5 = await storage.createProperty({
    name: "Msheireb Downtown Complex",
    location: "Msheireb, Doha",
    description: "Mixed-use development in the heart of Doha's sustainable downtown regeneration project. Retail spaces, premium offices, and luxury apartments with traditional Qatari architectural elements and modern sustainability features.",
    imageUrl: "/images/property-mixed.png",
    totalValue: "38000000",
    tokenPrice: "110",
    totalTokens: 345454,
    annualYield: "8.8",
    sector: "Mixed-Use",
    status: "upcoming",
    developerId: "user-2",
  });

  // Seed holdings for investor
  await storage.createHolding({
    userId: "user-1",
    propertyId: prop1.id,
    tokenCount: 500,
    purchasePrice: "125",
  });
  await storage.updatePropertySoldTokens(prop1.id, 500);

  await storage.createHolding({
    userId: "user-1",
    propertyId: prop2.id,
    tokenCount: 300,
    purchasePrice: "95",
  });
  await storage.updatePropertySoldTokens(prop2.id, 300);

  await storage.createHolding({
    userId: "user-1",
    propertyId: prop3.id,
    tokenCount: 200,
    purchasePrice: "150",
  });
  await storage.updatePropertySoldTokens(prop3.id, 200);

  // Seed some additional sold tokens
  await storage.updatePropertySoldTokens(prop1.id, 45000);
  await storage.updatePropertySoldTokens(prop2.id, 32000);
  await storage.updatePropertySoldTokens(prop3.id, 78000);
  await storage.updatePropertySoldTokens(prop4.id, 28000);

  // Seed transactions
  await storage.createTransaction({
    userId: "user-1",
    propertyId: prop1.id,
    type: "purchase",
    amount: "62500",
    description: "Purchased 500 tokens of Lusail Marina Tower",
  });

  await storage.createTransaction({
    userId: "user-1",
    propertyId: prop2.id,
    type: "purchase",
    amount: "28500",
    description: "Purchased 300 tokens of Pearl Waterfront Residences",
  });

  await storage.createTransaction({
    userId: "user-1",
    propertyId: prop3.id,
    type: "purchase",
    amount: "30000",
    description: "Purchased 200 tokens of West Bay Business Hub",
  });

  await storage.createTransaction({
    userId: "user-1",
    propertyId: prop1.id,
    type: "yield_distribution",
    amount: "4425",
    description: "Rental yield from Lusail Marina Tower",
  });

  await storage.createTransaction({
    userId: "user-1",
    propertyId: prop2.id,
    type: "yield_distribution",
    amount: "1862",
    description: "Rental yield from Pearl Waterfront Residences",
  });

  await storage.createTransaction({
    userId: "user-1",
    propertyId: prop3.id,
    type: "yield_distribution",
    amount: "2760",
    description: "Rental yield from West Bay Business Hub",
  });

  // Seed milestones for a developer property
  await storage.createMilestone({
    propertyId: prop1.id,
    title: "Foundation & Structure",
    description: "Complete foundation and structural framework",
    targetAmount: "5000000",
    releasedAmount: "5000000",
    completed: true,
    orderIndex: 1,
  });

  await storage.createMilestone({
    propertyId: prop1.id,
    title: "Interior Finishing",
    description: "Premium interior finishing and smart home installation",
    targetAmount: "8000000",
    releasedAmount: "4500000",
    completed: false,
    orderIndex: 2,
  });

  await storage.createMilestone({
    propertyId: prop1.id,
    title: "Amenities & Landscaping",
    description: "Pool, spa, marina, and premium landscaping",
    targetAmount: "6000000",
    releasedAmount: "0",
    completed: false,
    orderIndex: 3,
  });

  await storage.createMilestone({
    propertyId: prop1.id,
    title: "Final Handover",
    description: "Final inspection, certifications, and handover",
    targetAmount: "6000000",
    releasedAmount: "0",
    completed: false,
    orderIndex: 4,
  });

  // Seed yield distributions
  await storage.createYieldDistribution({
    propertyId: prop1.id,
    totalAmount: "425000",
    perTokenAmount: "9.3407",
  });

  await storage.createYieldDistribution({
    propertyId: prop2.id,
    totalAmount: "280800",
    perTokenAmount: "8.6955",
  });

  // Seed audit logs
  const auditEntries = [
    { action: "Platform initialized", details: "QatarEstate Token platform launched" },
    { action: "Property listed", details: `Lusail Marina Tower listed - $25,000,000` },
    { action: "Property listed", details: `Pearl Waterfront Residences listed - $18,000,000` },
    { action: "Property listed", details: `West Bay Business Hub listed - $45,000,000` },
    { action: "Property listed", details: `Katara Hospitality Resort listed - $32,000,000` },
    { action: "KYC approved", userId: "user-1", details: "Ahmed Al-Thani KYC verification approved" },
    { action: "KYC approved", userId: "user-2", details: "Fatima Al-Mansouri KYC verification approved" },
    { action: "Token purchase", userId: "user-1", details: "500 tokens purchased for Lusail Marina Tower" },
    { action: "Token purchase", userId: "user-1", details: "300 tokens purchased for Pearl Waterfront Residences" },
    { action: "Token purchase", userId: "user-1", details: "200 tokens purchased for West Bay Business Hub" },
    { action: "Yield distribution", details: "$425,000 distributed for Lusail Marina Tower" },
    { action: "Yield distribution", details: "$280,800 distributed for Pearl Waterfront Residences" },
    { action: "Compliance audit", details: "Quarterly compliance review completed - all clear" },
    { action: "Transfer restriction", details: "Cross-border transfer rules updated for international investors" },
  ];

  for (const entry of auditEntries) {
    await storage.createAuditLog(entry);
  }

  // Seed market orders
  await storage.createMarketOrder({
    userId: "user-1",
    propertyId: prop1.id,
    orderType: "sell",
    tokenCount: 50,
    pricePerToken: "132",
    status: "open",
  });

  await storage.createMarketOrder({
    userId: "user-5",
    propertyId: prop2.id,
    orderType: "buy",
    tokenCount: 100,
    pricePerToken: "93",
    status: "open",
  });

  await storage.createMarketOrder({
    userId: "user-5",
    propertyId: prop3.id,
    orderType: "buy",
    tokenCount: 75,
    pricePerToken: "148",
    status: "open",
  });

  console.log("Database seeded successfully!");
}
