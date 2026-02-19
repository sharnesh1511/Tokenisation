# QatarEstate Token - Real Estate Tokenization Platform

## Overview
A hybrid Web3 real estate tokenization platform for Qatar. Features fractional property ownership via ERC20 tokens, secondary marketplace trading, automated yield distribution, asset-backed lending, and regulatory compliance dashboards. Integrates Ethereum blockchain (Sepolia testnet) with smart contracts while maintaining database fallback for non-blockchain operations.

## Tech Stack
- **Frontend**: React + TypeScript + Tailwind CSS + Framer Motion + Recharts + ethers v6
- **Backend**: Express.js + Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Blockchain**: Solidity smart contracts, Hardhat, OpenZeppelin, ethers v6
- **Routing**: Wouter (client-side), Express (server-side)
- **State**: TanStack React Query
- **UI**: Shadcn components, dark theme with gold accents

## Architecture
- `client/src/` - React frontend
  - `components/` - Reusable components (landing-page, dashboard-layout, property-detail-modal)
  - `pages/` - Route pages (dashboard-overview, properties, holdings, marketplace, portfolio, transactions, compliance, yield-management, audit-logs, users, milestones, lending)
  - `hooks/` - Custom hooks (useWallet for MetaMask connection)
  - `lib/` - Utilities (theme-provider, role-context, queryClient, contract.ts for blockchain)
- `server/` - Express backend
  - `routes.ts` - API endpoints (uses service layer)
  - `storage.ts` - Database storage layer (IStorage interface)
  - `services/` - Business logic (property, marketplace, yield, lending, compliance)
  - `blockchain/` - Chain interaction (provider, propertyToken, marketplace, eventListener)
  - `db.ts` - Drizzle database connection
  - `seed.ts` - Seed data
- `contracts/` - Solidity smart contracts (PropertyToken, Marketplace, YieldDistributor, LendingPool)
- `scripts/deploy.ts` - Hardhat deployment script
- `shared/schema.ts` - Drizzle schema and TypeScript types
- `shared/abis.ts` - Contract ABIs (ethers v6 human-readable format)

## Smart Contracts
- **PropertyToken.sol** - ERC20 with KYC whitelist enforcement, per-property token
- **Marketplace.sol** - Peer-to-peer token trading with reentrancy guards
- **YieldDistributor.sol** - Automated rental income distribution with claim mechanism
- **LendingPool.sol** - Collateralized borrowing at 150% ratio, 120% liquidation threshold

## Blockchain Integration
- Hybrid architecture: `isBlockchainAvailable()` on frontend checks VITE_ contract address env vars; `isBlockchainConfigured()` on backend checks server env vars
- WalletProvider context (`client/src/lib/wallet-context.tsx`) shares wallet state globally; `useWallet()` hook wraps the context
- Dual-write pattern: UI calls blockchain contract -> gets txHash -> records transaction in DB with txHash for audit trail
- Event listener syncs Transfer, OrderCreated, OrderFilled, YieldClaimed, LoanCreated, LoanRepaid on-chain events to audit logs and transactions
- All UI pages (PropertyDetailModal, Marketplace, Yield, Lending) execute real blockchain transactions when wallet is connected and contracts are deployed
- Transactions table includes txHash and walletAddress columns; transactions page shows Etherscan links for on-chain txs
- API supports walletAddress query param to merge userId and wallet-based transactions
- Deployment: `npx hardhat run scripts/deploy.ts --network sepolia` (user-initiated)
- Required env vars: SEPOLIA_RPC_URL, DEPLOYER_PRIVATE_KEY, PROPERTY_TOKEN_ADDRESS, MARKETPLACE_ADDRESS, YIELD_DISTRIBUTOR_ADDRESS, LENDING_POOL_ADDRESS
- Frontend env vars: VITE_PROPERTY_TOKEN_ADDRESS, VITE_MARKETPLACE_ADDRESS, VITE_YIELD_DISTRIBUTOR_ADDRESS, VITE_LENDING_POOL_ADDRESS

## User Roles
- **Investor**: View properties, buy tokens, track yield, trade tokens, borrow against holdings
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
- GET `/api/blockchain/status` - Blockchain configuration status
- POST `/api/wallet/link` - Link wallet address to user
- GET/POST `/api/loans` - Loan management
- POST `/api/loans/:id/repay` - Loan repayment

## Database
- PostgreSQL via Drizzle ORM
- Schema pushed with `npm run db:push`
- Seeded with 5 Qatar properties (Lusail, Pearl, West Bay, Katara, Msheireb)
- Tables: users (with walletAddress), properties (with tokenAddress), holdings, transactions, marketOrders, yieldDistributions, milestones, auditLogs, loans

## Design
- Dark theme default with gold (hsl 43) accents
- Font: Inter (sans), Playfair Display (serif), JetBrains Mono (mono)
- Role-based sidebar navigation with role switcher
- Wallet connection button in header (MetaMask)
