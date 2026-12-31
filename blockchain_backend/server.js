const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Wallet & Client Diagnostic Logger (prints frontend wallet errors directly in terminal)
app.post('/api/diagnostics', (req, res) => {
  const payload = req.body || {};
  const timestamp = new Date().toISOString();
  const level = (payload.level || 'ERROR').toUpperCase();
  const divider = '='.repeat(65);
  console.log(`\n${divider}`);
  console.log(`🚨 [BACKEND WALLET DIAGNOSTIC - ${level}] (${timestamp})`);
  console.log(`📍 Page Route : ${payload.route || 'unknown'}`);
  console.log(`🎭 Demo Mode  : ${payload.demoMode ? 'ON' : 'OFF'}`);
  console.log(`🦊 Ethereum   : ${payload.hasEthereum ? 'Detected (window.ethereum present)' : 'MISSING (No MetaMask/Web3 provider)'}`);
  if (payload.code !== undefined) {
    console.log(`🔢 Error Code : ${payload.code}`);
  }
  console.log(`💬 Message    : ${payload.message || 'Unknown wallet event'}`);
  if (payload.details) {
    console.log(`🔍 Details    : ${typeof payload.details === 'string' ? payload.details : JSON.stringify(payload.details, null, 2)}`);
  }
  console.log(`${divider}\n`);
  res.status(200).json({ success: true });
});

// Database connection check middleware
app.use('/api', (req, res, next) => {
  const mongoose = require('mongoose');
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: 'MongoDB database is currently disconnected. Database operations are disabled.',
    });
  }
  next();
});

// Routes
app.use('/api/blocks', require('./routes/blockRoutes'));
app.use('/api/transactions', require('./routes/transactionRoutes'));
app.use('/api/records', require('./routes/recordRoutes'));

// Health check route
app.get('/', (req, res) => {
  const mongoose = require('mongoose');
  res.json({
    message: 'Blockchain Backend API is running',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
