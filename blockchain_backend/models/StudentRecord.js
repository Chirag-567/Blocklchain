const mongoose = require('mongoose');

const StudentRecordSchema = new mongoose.Schema(
  {
    recordId: {
      type: String,
      required: true,
      index: true,
    },
    student: {
      type: String,
      required: [true, 'Student address is required'],
      lowercase: true,
      trim: true,
      index: true,
    },
    recordType: {
      type: String,
      required: [true, 'Record type is required'],
      enum: ['project', 'grade', 'certificate', 'other'],
      default: 'certificate',
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    ipfsHash: {
      type: String,
      required: [true, 'IPFS Hash is required'],
      trim: true,
      index: true,
    },
    issuer: {
      type: String,
      required: [true, 'Issuer address is required'],
      lowercase: true,
      trim: true,
      index: true,
    },
    timestamp: {
      type: Number,
      required: true,
      default: () => Math.floor(Date.now() / 1000),
    },
    txHash: {
      type: String,
      default: '',
      trim: true,
      index: true,
    },
    blockNumber: {
      type: Number,
      default: null,
    },
    network: {
      type: String,
      default: 'Polygon Amoy Testnet',
    },
    isOnChain: {
      type: Boolean,
      default: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for fast filtered lookups & student queries
StudentRecordSchema.index({ student: 1, timestamp: -1 });
StudentRecordSchema.index({ student: 1, recordType: 1 });
StudentRecordSchema.index({ recordId: 1, student: 1 }, { unique: true });

// Text search on title and description
StudentRecordSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('StudentRecord', StudentRecordSchema);
