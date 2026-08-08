const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema(
  {
    sender: {
      type: String,
      required: [true, 'Sender is required'],
    },
    recipient: {
      type: String,
      required: [true, 'Recipient is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    signature: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'failed'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Transaction', TransactionSchema);

