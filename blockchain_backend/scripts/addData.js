const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const StudentRecord = require('../models/StudentRecord');
const Block = require('../models/Block');
const Transaction = require('../models/Transaction');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/blockchain';

const newStudentRecords = [
  {
    recordId: '5',
    student: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    recordType: 'certificate',
    title: 'Master of Science in Computer Science & Distributed Systems',
    description: 'Conferred with Distinction for pioneering research in EVM state trie optimization and cryptographic consensus algorithms.',
    ipfsHash: 'QmPZ9gcCEpqKTo6aq61g2FaaRETxzxGaNGePXUjjJeH8V9',
    issuer: '0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7',
    timestamp: Math.floor(Date.now() / 1000) - 86400 * 15,
    txHash: '0x3a4b91f2c7e09845d10a9f5c228d4889c379bf9134a761ef2dc355931db9c14a',
    blockNumber: 4983210,
    network: 'Polygon Amoy Testnet',
    isOnChain: true,
  },
  {
    recordId: '6',
    student: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    recordType: 'project',
    title: 'AI Autonomous Research Agent with Blockchain Oracles',
    description: 'Engineered an autonomous agent workflow connecting Chainlink Oracles with decentralized LLM inferencing pipelines for automated verification.',
    ipfsHash: 'QmX5uY22gqL73eGf2qR29u8QjK6Xw3n8N9wV1eZ4Y8mK8T',
    issuer: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
    timestamp: Math.floor(Date.now() / 1000) - 86400 * 7,
    txHash: '0x8f19da3761cc2407ec41a29bd4909ea1bcae3f28cf610f4492bf445f187a53c2',
    blockNumber: 4991204,
    network: 'Polygon Amoy Testnet',
    isOnChain: true,
  },
  {
    recordId: '7',
    student: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    recordType: 'grade',
    title: 'CS506: Cloud Native Architecture & Microservices',
    description: 'Final Grade: A+ (99.0%). Comprehensive practical mastery in Kubernetes orchestration, gRPC service mesh, and zero-trust security.',
    ipfsHash: 'QmVRkQ6qN2u8m8k9W3p2eX5uY8zT7bY1fQ9vK6Xw3n8N9w',
    issuer: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    timestamp: Math.floor(Date.now() / 1000) - 86400 * 3,
    txHash: '0x5c4a7e9301daec7891289cf49021e90b8f413a29cb190a4481ecff602a819034',
    blockNumber: 5002130,
    network: 'Polygon Amoy Testnet',
    isOnChain: true,
  },
  {
    recordId: '8',
    student: '0x2546BcD3c84621e976D8185a91A922aE77ECEc30',
    recordType: 'certificate',
    title: 'Certified Blockchain Solutions Architect (CBSA)',
    description: 'Validated expertise in enterprise Ethereum architecture, consensus mechanism design, and audited smart contract deployments.',
    ipfsHash: 'QmTFyZq8GqK8u3N9wV1eZ4Y8mK8TxVRkQ6qN2u8m8k9W3p',
    issuer: '0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7',
    timestamp: Math.floor(Date.now() / 1000) - 86400 * 2,
    txHash: '0x1e9b2075da78a449cf90b413e190345c4a7e9301daec7891289cf49021e90b8f',
    blockNumber: 5004810,
    network: 'Polygon Amoy Testnet',
    isOnChain: true,
  },
  {
    recordId: '9',
    student: '0x2546BcD3c84621e976D8185a91A922aE77ECEc30',
    recordType: 'project',
    title: 'Decentralized Identity (DID) & Verifiable Credentials Portal',
    description: 'W3C compliant DID resolver implementing ERC-1056 and IPFS storage for tamper-proof student credentials verification.',
    ipfsHash: 'QmNk9W3p2eX5uY8zT7bY1fQ9vK6Xw3n8N9wVRkQ6qN2u8m',
    issuer: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
    timestamp: Math.floor(Date.now() / 1000) - 3600 * 12,
    txHash: '0x7b4a190345c4a7e9301daec7891289cf49021e90b8f1e9b2075da78a449cf90b',
    blockNumber: 5006900,
    network: 'Polygon Amoy Testnet',
    isOnChain: true,
  }
];

const sampleTransactions = [
  {
    sender: '0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7',
    recipient: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    amount: 0.05,
    signature: '0x3045022100e470c1a938...sig1',
    status: 'confirmed',
    timestamp: new Date(Date.now() - 86400 * 5 * 1000),
  },
  {
    sender: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
    recipient: '0x2546BcD3c84621e976D8185a91A922aE77ECEc30',
    amount: 0.12,
    signature: '0x3045022100f980d2b145...sig2',
    status: 'confirmed',
    timestamp: new Date(Date.now() - 86400 * 2 * 1000),
  },
  {
    sender: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    recipient: '0x15d34AA5453081A56681c258380D461036570160',
    amount: 0.25,
    signature: '0x3045022100a123c5e678...sig3',
    status: 'confirmed',
    timestamp: new Date(Date.now() - 3600 * 4 * 1000),
  }
];

const sampleBlocks = [
  {
    index: 1,
    timestamp: new Date(Date.now() - 86400 * 10 * 1000),
    transactions: [
      {
        txHash: '0x3a4b91f2c7e09845d10a9f5c228d4889c379bf9134a761ef2dc355931db9c14a',
        action: 'ISSUE_CREDENTIAL',
        student: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
        recordId: '5'
      }
    ],
    nonce: 104231,
    hash: '0x0000abc1245def78901234567890abcdef1234567890abcdef1234567890abcd',
    previousHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
  },
  {
    index: 2,
    timestamp: new Date(Date.now() - 86400 * 3 * 1000),
    transactions: [
      {
        txHash: '0x8f19da3761cc2407ec41a29bd4909ea1bcae3f28cf610f4492bf445f187a53c2',
        action: 'ISSUE_CREDENTIAL',
        student: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
        recordId: '6'
      },
      {
        txHash: '0x5c4a7e9301daec7891289cf49021e90b8f413a29cb190a4481ecff602a819034',
        action: 'ISSUE_CREDENTIAL',
        student: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
        recordId: '7'
      }
    ],
    nonce: 849204,
    hash: '0x0000fedcba9876543210abcdef1234567890abcdef1234567890abcdef123456',
    previousHash: '0x0000abc1245def78901234567890abcdef1234567890abcdef1234567890abcd',
  }
];

async function addData() {
  try {
    console.log(`Connecting to MongoDB at: ${MONGO_URI}`);
    await mongoose.connect(MONGO_URI);
    console.log(' Connected to MongoDB.');

    // 1. Add Student Records
    console.log('\n--- Adding Student Records ---');
    for (const record of newStudentRecords) {
      const res = await StudentRecord.findOneAndUpdate(
        {
          recordId: record.recordId,
          student: record.student.toLowerCase(),
        },
        {
          ...record,
          student: record.student.toLowerCase(),
          issuer: record.issuer.toLowerCase(),
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      console.log(` Added/Updated StudentRecord #${res.recordId}: "${res.title}" for ${res.student}`);
    }

    // 2. Add Transactions
    console.log('\n--- Adding Transactions ---');
    for (const tx of sampleTransactions) {
      const existing = await Transaction.findOne({
        sender: tx.sender,
        recipient: tx.recipient,
        amount: tx.amount
      });
      if (!existing) {
        const created = await Transaction.create(tx);
        console.log(` Added Transaction from ${created.sender.slice(0, 8)}... to ${created.recipient.slice(0, 8)}... (Amount: ${created.amount})`);
      } else {
        console.log(` Transaction already exists.`);
      }
    }

    // 3. Add Blocks
    console.log('\n--- Adding Blocks ---');
    for (const blk of sampleBlocks) {
      const existing = await Block.findOne({ index: blk.index });
      if (!existing) {
        const created = await Block.create(blk);
        console.log(` Added Block #${created.index} [Hash: ${created.hash.slice(0, 16)}...] with ${created.transactions.length} transactions`);
      } else {
        console.log(` Block #${blk.index} already exists.`);
      }
    }

    const totalRecords = await StudentRecord.countDocuments();
    const totalBlocks = await Block.countDocuments();
    const totalTxs = await Transaction.countDocuments();

    console.log('\n========================================');
    console.log(' DATABASE DATA SUMMARY');
    console.log('========================================');
    console.log(` Total Student Records in DB : ${totalRecords}`);
    console.log(` Total Blocks in DB          : ${totalBlocks}`);
    console.log(` Total Transactions in DB    : ${totalTxs}`);
    console.log('========================================\n');

    await mongoose.disconnect();
    console.log('MongoDB connection closed.');
    process.exit(0);
  } catch (err) {
    console.error(' Error adding data:', err);
    process.exit(1);
  }
}

addData();
