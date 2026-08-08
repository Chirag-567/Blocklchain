const Block = require('../models/Block');

// @desc    Get all blocks in the blockchain
// @route   GET /api/blocks
// @access  Public
const getBlocks = async (req, res) => {
  try {
    const blocks = await Block.find().sort({ index: 1 });
    res.status(200).json({ success: true, count: blocks.length, data: blocks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single block by ID or index
// @route   GET /api/blocks/:id
// @access  Public
const getBlockById = async (req, res) => {
  try {
    const param = req.params.id;
    let block;
    if (/^\d+$/.test(param)) {
      block = await Block.findOne({ index: Number(param) });
    } else {
      block = await Block.findById(param);
    }

    if (!block) {
      return res.status(404).json({ success: false, message: 'Block not found' });
    }

    res.status(200).json({ success: true, data: block });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add a new block to the blockchain
// @route   POST /api/blocks
// @access  Public
const createBlock = async (req, res) => {
  try {
    const { index, transactions, nonce, hash, previousHash } = req.body;
    const newBlock = await Block.create({
      index,
      transactions,
      nonce,
      hash,
      previousHash,
    });
    res.status(201).json({ success: true, data: newBlock });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update a block by ID
// @route   PUT /api/blocks/:id
// @access  Public
const updateBlock = async (req, res) => {
  try {
    const block = await Block.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!block) {
      return res.status(404).json({ success: false, message: 'Block not found' });
    }

    res.status(200).json({ success: true, data: block });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete a block by ID
// @route   DELETE /api/blocks/:id
// @access  Public
const deleteBlock = async (req, res) => {
  try {
    const block = await Block.findByIdAndDelete(req.params.id);

    if (!block) {
      return res.status(404).json({ success: false, message: 'Block not found' });
    }

    res.status(200).json({ success: true, message: 'Block deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getBlocks,
  getBlockById,
  createBlock,
  updateBlock,
  deleteBlock,
};

