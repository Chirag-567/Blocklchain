/**
 * Smart Contract Configuration & Network Constants
 * 
 * Target contract address on Polygon Amoy or Ethereum Sepolia.
 * Reads dynamically from VITE_CONTRACT_ADDRESS in `.env` if provided.
 */
export const CONTRACT_ADDRESS = 
  (import.meta.env && import.meta.env.VITE_CONTRACT_ADDRESS) 
    ? import.meta.env.VITE_CONTRACT_ADDRESS 
    : "0x742d35Cc6634C0532925a3b844Bc454e4438f44e";

// Smart Contract ABI matching student portfolio records storage & issuer management
export const CONTRACT_ABI = [
  // Read Functions
  "function owner() view returns (address)",
  "function isAdmin(address _addr) view returns (bool)",
  "function isIssuer(address _addr) view returns (bool)",
  "function getStudentRecords(address _student) view returns (tuple(uint256 id, address student, string recordType, string title, string description, string ipfsHash, address issuer, uint256 timestamp)[])",
  "function getRecordById(uint256 _id) view returns (tuple(uint256 id, address student, string recordType, string title, string description, string ipfsHash, address issuer, uint256 timestamp))",
  "function getAllIssuers() view returns (address[])",
  "function recordCount() view returns (uint256)",

  // Write Functions
  "function issueRecord(address _student, string _recordType, string _title, string _description, string _ipfsHash) returns (uint256)",
  "function addIssuer(address _issuer)",
  "function removeIssuer(address _issuer)",

  // Events
  "event RecordIssued(uint256 indexed recordId, address indexed student, address indexed issuer, string recordType, string title, string ipfsHash, uint256 timestamp)",
  "event IssuerAdded(address indexed issuer, address indexed addedBy)",
  "event IssuerRemoved(address indexed issuer, address indexed removedBy)"
];

// Supported Networks configuration
export const SUPPORTED_NETWORKS = {
  80002: {
    chainIdHex: "0x13882",
    chainName: "Polygon Amoy Testnet",
    nativeCurrency: {
      name: "POL",
      symbol: "POL",
      decimals: 18,
    },
    rpcUrls: ["https://rpc-amoy.polygon.technology/"],
    blockExplorerUrls: ["https://amoy.polygonscan.com/"],
  },
  11155111: {
    chainIdHex: "0xaa36a7",
    chainName: "Ethereum Sepolia Testnet",
    nativeCurrency: {
      name: "Sepolia Ether",
      symbol: "ETH",
      decimals: 18,
    },
    rpcUrls: [
      "https://ethereum-sepolia-rpc.publicnode.com",
      "https://rpc2.sepolia.org",
      "https://rpc.sepolia.org"
    ],
    blockExplorerUrls: ["https://sepolia.etherscan.io/"],
  },
};

// Default network ID (Defaults to Sepolia 11155111, or configurable via VITE_DEFAULT_CHAIN_ID)
export const DEFAULT_CHAIN_ID = 
  Number(import.meta.env?.VITE_DEFAULT_CHAIN_ID) || 11155111;

// IPFS Gateway URLs for reading content
export const IPFS_GATEWAYS = [
  "https://gateway.pinata.cloud/ipfs/",
  "https://ipfs.io/ipfs/",
  "https://cloudflare-ipfs.com/ipfs/"
];

// Default Admin & Issuers for initial Demo / Standalone fallback mode
export const MOCK_ADMIN_ADDRESS = "0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7";
export const INITIAL_MOCK_ISSUERS = [
  "0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7", // Standard Demo Issuer
  "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", // MIT Blockchain Lab Issuer
  "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"  // Stanford Credentials Issuer
];

// Initial mock records for demonstration when contract is not connected or in demo mode
export const MOCK_RECORDS = [
  {
    id: "1",
    student: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    recordType: "project",
    title: "Decentralized Voting System",
    description: "Architected an end-to-end zero-knowledge voting protocol on Ethereum. Achieved 99.9% uptime with gas-optimized smart contracts.",
    ipfsHash: "QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco",
    issuer: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    timestamp: 1718884800 // June 20, 2024
  },
  {
    id: "2",
    student: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    recordType: "grade",
    title: "CS492: Advanced Smart Contract Security",
    description: "Grade: A+ (98.5%). Demonstrated mastery in reentrancy prevention, formal verification using Certora, and EVM assembly auditing.",
    ipfsHash: "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
    issuer: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    timestamp: 1716206400 // May 20, 2024
  },
  {
    id: "3",
    student: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    recordType: "certificate",
    title: "Full-Stack Web3 Developer Certification",
    description: "Issued upon completing 120+ hours of rigorous coursework in Solidity, ethers.js, IPFS storage, and frontend dApp architecture.",
    ipfsHash: "QmZTMf6sH7V7bY7Fqg1gJ5V9Yh9J8q6sK5X4v3b2N1M0Pq",
    issuer: "0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7",
    timestamp: 1712059200 // April 2, 2024
  },
  {
    id: "4",
    student: "0x15d34AA5453081A56681c258380D461036570160",
    recordType: "project",
    title: "Cross-Chain DeFi Yield Aggregator",
    description: "Built using LayerZero for cross-chain liquidity routing with automated yield optimization.",
    ipfsHash: "QmW2WqiRUz1NL5864545b546b546b546b546b546b546b5",
    issuer: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    timestamp: 1721044800 // July 15, 2024
  }
];
