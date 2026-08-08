const express = require('express');
const router = express.Router();
const {
  getBlocks,
  getBlockById,
  createBlock,
  updateBlock,
  deleteBlock,
} = require('../controllers/blockController');

router.route('/')
  .get(getBlocks)
  .post(createBlock);

router.route('/:id')
  .get(getBlockById)
  .put(updateBlock)
  .delete(deleteBlock);

module.exports = router;

