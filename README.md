# Blockchain Student Portfolio System

A full-stack decentralized application (dApp) for issuing, storing, caching, and verifying tamper-proof student credentials (projects, grades, and certificates) using an Ethereum-compatible smart contract, IPFS metadata hashes, a React + Vite frontend, and an Express + MongoDB indexing backend.

## Features

- **On-Chain Credential Storage:** `StudentPortfolio` Solidity smart contract (`^0.8.20`) storing student records (`project`, `grade`, `certificate`) with IPFS hashes, issuer addresses, and timestamps.
- **Role-Based Issuer Management:** Contract owner can authorize or revoke trusted issuers (`addIssuer` / `removeIssuer`). Only authorized issuers (or the owner) can issue credentials.
- **Credential Verification:** Look up and verify student records by record ID, student wallet address, or IPFS hash.
- **MongoDB Caching & Indexer API:** Node.js/Express REST API that caches and searches student records, blocks, and transactions for fast querying.
- **Dual Mode Support:** Connects to MetaMask on **Ethereum Sepolia Testnet** (default, Chain ID `11155111`) or **Polygon Amoy Testnet** (Chain ID `80002`), with standalone Demo Mode fallback using mock issuers and records.
- **Diagnostics Logging:** Built-in frontend (`/__wallet_log` in Vite dev server) and backend (`POST /api/diagnostics`) endpoints to log wallet events and errors directly to the terminal.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Smart Contract** | Solidity (`^0.8.20`), `solc`, `ethers.js` v6 |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, React Router v7, `lucide-react` |
| **Backend** | Node.js, Express 5, Mongoose 9, MongoDB, CORS, `dotenv` |
| **Storage / Networks** | IPFS (Pinata / public gateways), Ethereum Sepolia, Polygon Amoy |

## Project Structure

```text
.
├── package.json                        # Root scripts (install, dev, seed, compile, deploy)
├── scripts/
│   └── deploy.js                       # Deploys StudentPortfolio to Sepolia and updates frontend .env
├── contracts_build/                    # Compiled ABI and bytecode artifacts
├── blockchain_backend/
│   ├── server.js                       # Express server & diagnostic/DB middleware
│   ├── config/db.js                    # MongoDB connection helpers
│   ├── models/                         # Mongoose models (StudentRecord, Block, Transaction)
│   ├── controllers/                    # Route controllers
│   ├── routes/                         # /api/records, /api/blocks, /api/transactions
│   ├── scripts/addData.js              # Database seed script
│   └── .env                            # Backend environment configuration
└── blockchain_frontend/
    ├── package.json                    # Wrapper scripts delegating to ./blockchain
    └── blockchain/
        ├── contracts/
        │   └── StudentPortfolio.sol    # Solidity smart contract
        ├── src/
        │   ├── components/             # Navbar, Footer, NetworkBanner, AddDataModal, badges/alerts
        │   ├── constants/              # contractConfig.js (ABI, contract address, networks, IPFS)
        │   ├── context/                # WalletContext & ContractContext
        │   ├── pages/                  # Home, PortfolioView, IssueRecord, VerifyRecord, AdminPage
        │   └── services/apiService.js  # Backend REST API client
        ├── vite.config.js              # Vite config with wallet diagnostic middleware
        └── .env                        # Frontend environment configuration
```

## Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (local instance or MongoDB Atlas URI) for the backend indexer API
- **MetaMask** browser extension (for live wallet transactions)
- **Sepolia ETH** (optional, only required to deploy the contract or submit live transactions)

## Installation

1. Install root dependencies (for `concurrently`):
   ```bash
   npm install
   ```

2. Install backend and frontend dependencies:
   ```bash
   npm run install:all
   ```

## Environment Configuration

### Backend (`blockchain_backend/.env`)

```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/blockchain
NODE_ENV=development
```

> **Security:** Never commit real database credentials or private keys to Git. If you switch to MongoDB Atlas, keep credentials out of version control.

### Frontend (`blockchain_frontend/blockchain/.env`)

```env
# Backend Indexer & Caching API URL
VITE_API_URL=http://localhost:5001/api

# Deployed Smart Contract Address (Sepolia / Polygon Amoy)
VITE_CONTRACT_ADDRESS=0x742d35Cc6634C0532925a3b844Bc454e4438f44e

# Optional: Default network chain ID (defaults to 11155111 - Sepolia)
# VITE_DEFAULT_CHAIN_ID=11155111

# Optional: Pinata IPFS API Credentials for live IPFS pinning
# VITE_PINATA_API_KEY=your_pinata_api_key_here
# VITE_PINATA_SECRET_KEY=your_pinata_secret_key_here
```

## Running the Project

From the project root:

```bash
# Run both backend and frontend concurrently
npm run dev
```

Or run them separately:

```bash
# Start backend API (default: http://localhost:5001)
npm run dev:backend

# Start frontend dev server (default: http://localhost:5173)
npm run dev:frontend
```

### Seed Sample Data (Optional)

With MongoDB running, populate sample student records, blocks, and transactions:

```bash
npm run seed
```

### Build Frontend for Production

```bash
npm --prefix blockchain_frontend run build
```

## Smart Contract Compilation & Deployment

### Compile

Compiles `StudentPortfolio.sol` into `contracts_build/` (ABI + bytecode):

```bash
npm run compile
```

### Deploy to Ethereum Sepolia

Pass your deployer private key via environment variable (recommended) or CLI argument:

```bash
export SEPOLIA_PRIVATE_KEY="0xYOUR_PRIVATE_KEY"
npm run deploy:sepolia
```

You can optionally override the RPC endpoint using `SEPOLIA_RPC_URL` (defaults to `https://ethereum-sepolia-rpc.publicnode.com`).

After deployment, the script automatically updates `VITE_CONTRACT_ADDRESS` in `blockchain_frontend/blockchain/.env`. Restart the frontend dev server afterward.

## Smart Contract Overview (`StudentPortfolio.sol`)

| Function | Access | Description |
| --- | --- | --- |
| `issueRecord(student, recordType, title, description, ipfsHash)` | `onlyIssuer` | Creates a new student credential record and emits `RecordIssued`. |
| `getStudentRecords(student)` | Public (`view`) | Returns all records issued to a student address. |
| `getRecordById(id)` | Public (`view`) | Returns a specific record by ID. |
| `addIssuer(issuer)` | `onlyOwner` | Authorizes an address to issue records. |
| `removeIssuer(issuer)` | `onlyOwner` | Revokes issuer privileges (owner cannot be removed). |
| `getAllIssuers()` | Public (`view`) | Returns the list of authorized issuer addresses. |
| `isAdmin(addr)` | Public (`view`) | Checks whether `addr` is the contract owner. |

## Backend API Endpoints

All `/api` routes (except `/api/diagnostics`) return `503` if MongoDB is disconnected.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Health check and database connection status. |
| `POST` | `/api/diagnostics` | Logs frontend wallet diagnostic events to the server terminal. |
| `GET` | `/api/records` | List cached student records (supports `student`, `issuer`, `recordType`, `search`, `page`, `limit`). |
| `GET` | `/api/records/stats` | Get aggregate record statistics. |
| `GET` | `/api/records/student/:address` | Get all records for a specific student wallet address. |
| `GET` | `/api/records/:idOrHash` | Fetch a single record by ID or hash. |
| `POST` | `/api/records` | Cache a newly issued record. |
| `POST` | `/api/records/seed` | Seed sample student records via API. |
| `GET/POST` | `/api/blocks` | List or create blocks (`GET/PUT/DELETE /api/blocks/:id`). |
| `GET/POST` | `/api/transactions` | List or create transactions (`GET/PUT/DELETE /api/transactions/:id`). |

## Frontend Routes

| Route | Page | Description |
| --- | --- | --- |
| `/` | Home | Landing page and credential overview. |
| `/portfolio` / `/portfolio/:address` | Portfolio View | View a student's verified credentials. |
| `/issue` | Issue Record | Issue a new credential (for authorized issuers / demo mode). |
| `/verify` | Verify Record | Verify credentials by ID, address, or IPFS hash. |
| `/admin` | Admin Page | Manage authorized issuer addresses. |

## License

ISC
