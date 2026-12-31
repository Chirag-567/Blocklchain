const express = require('express');
const router = express.Router();
const {
  getRecords,
  getStudentRecords,
  getRecordByIdOrHash,
  cacheRecord,
  seedRecords,
  getRecordStats,
} = require('../controllers/recordController');

router.get('/stats', getRecordStats);
router.post('/seed', seedRecords);
router.get('/student/:address', getStudentRecords);

router.route('/')
  .get(getRecords)
  .post(cacheRecord);

router.route('/:idOrHash')
  .get(getRecordByIdOrHash);

module.exports = router;
