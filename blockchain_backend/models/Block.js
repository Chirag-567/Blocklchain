const mongoose = require('mongoose');

const BlockSchema = new mongoose.Schema(
  {
    index: {
      type: Number,
      required: [true, 'Block index is required'],
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    transactions: {
      type: Array,
      default: [],
    },
    nonce: {
      type: Number,
      required: true,
      default: 0,
    },
    hash: {
      type: String,
      required: [true, 'Block hash is required'],
    },
    previousHash: {
      type: String,
      required: [true, 'Previous block hash is required'],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Block', BlockSchema);

