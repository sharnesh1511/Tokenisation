# QatarEstate Token - Real Estate Tokenization Platform

## Overview
A production-ready web application for real estate tokenization in Qatar. Features fractional property ownership, secondary marketplace, rental yield distribution, developer financing milestones, and regulatory compliance dashboards.

## Tech Stack
- **Frontend**: React + TypeScript + Tailwind CSS + Framer Motion + Recharts
- **Backend**: Express.js + Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Routing**: Wouter (client-side), Express (server-side)
- **State**: TanStack React Query
- **UI**: Shadcn components, dark theme with gold accents

## Architecture
- `client/src/` - React frontend
  - `components/` - Reusable components (landing-page, dashboard-layout, property-detail-modal)
  - `pages/` - Route pages (dashboard-overview, properties, holdings, marketplace, portfolio, transactions, compliance, yield-management, audit-logs, users, milestones)
  - `lib/` - Utilities (theme-provider, role-context, queryClient)
- `server/` - Express backend
  - `routes.ts` - API endpoints
  - `storage.ts` - Database storage layer (IStorage interface)
  - `db.ts` - Drizzle database connection
  - `seed.ts` - Seed data
- `shared/schema.ts` - Drizzle schema and TypeScript types

## User Roles
- **Investor**: View properties, buy tokens, track yield, trade tokens
- **Developer**: Track projects, milestones, funding progress
- **Admin**: Manage properties, KYC/AML, yield distribution, audit logs
- **Regulator**: View ownership registry, audit trail, compliance

## API Routes
- GET/POST `/api/properties` - Property CRUD
- GET `/api/holdings/:userId` - User holdings
- POST `/api/holdings/buy` - Purchase tokens
- GET/POST `/api/market-orders` - Marketplace orders
- GET `/api/transactions/:userId` - Transaction history
- GET/POST `/api/yield-distributions` - Yield management
- GET `/api/milestones` - Project milestones
- GET `/api/audit-logs` - Audit trail
- GET `/api/users` - User listing
- PATCH `/api/users/:id/kyc` - KYC status update

## Database
- PostgreSQL via Drizzle ORM
- Schema pushed with `npm run db:push`
- Seeded with 5 Qatar properties (Lusail, Pearl, West Bay, Katara, Msheireb)

## Design
- Dark theme default with gold (hsl 43) accents
- Font: Inter (sans), Playfair Display (serif), JetBrains Mono (mono)
- Role-based sidebar navigation with role switcher
