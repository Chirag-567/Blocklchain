const StudentRecord = require('../models/StudentRecord');

// @desc    Get all indexed student records with optional filters & search
// @route   GET /api/records
// @access  Public
const getRecords = async (req, res) => {
  try {
    const { student, issuer, recordType, search, page = 1, limit = 50 } = req.query;
    const filter = {};

    if (student) {
      filter.student = student.toLowerCase();
    }
    if (issuer) {
      filter.issuer = issuer.toLowerCase();
    }
    if (recordType && recordType !== 'all') {
      filter.recordType = recordType;
    }
    if (search && search.trim() !== '') {
      filter.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
        { student: { $regex: search.trim(), $options: 'i' } },
        { ipfsHash: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const [records, total] = await Promise.all([
      StudentRecord.find(filter)
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      StudentRecord.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: records.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum) || 1,
      data: records,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all records for a specific student
// @route   GET /api/records/student/:address
// @access  Public
const getStudentRecords = async (req, res) => {
  try {
    const { address } = req.params;
    if (!address) {
      return res.status(400).json({ success: false, message: 'Student address is required' });
    }

    const records = await StudentRecord.find({
      student: address.toLowerCase(),
    })
      .sort({ timestamp: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: records.length,
      data: records,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single record by recordId, ipfsHash, or MongoDB ID
// @route   GET /api/records/:idOrHash
// @access  Public
const getRecordByIdOrHash = async (req, res) => {
  try {
    const { idOrHash } = req.params;
    if (!idOrHash) {
      return res.status(400).json({ success: false, message: 'Identifier is required' });
    }

    const trimmed = idOrHash.trim();
    let record = await StudentRecord.findOne({
      $or: [
        { recordId: trimmed },
        { ipfsHash: trimmed },
        { txHash: trimmed.toLowerCase() },
      ],
    }).lean();

    if (!record && trimmed.match(/^[0-9a-fA-F]{24}$/)) {
      record = await StudentRecord.findById(trimmed).lean();
    }

    if (!record) {
      return res.status(404).json({
        success: false,
        message: `Record '${trimmed}' not found in indexer cache`,
      });
    }

    res.status(200).json({
      success: true,
      data: record,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Index or update a student record in cache
// @route   POST /api/records
// @access  Public
const cacheRecord = async (req, res) => {
  try {
    const {
      recordId,
      student,
      recordType,
      title,
      description,
      ipfsHash,
      issuer,
      timestamp,
      txHash,
      blockNumber,
      network,
      isOnChain,
      metadata,
    } = req.body;

    if (!student || !title || !ipfsHash) {
      return res.status(400).json({
        success: false,
        message: 'Missing required record parameters (student, title, ipfsHash)',
      });
    }

    const resolvedRecordId = recordId ? String(recordId) : `rec_${Date.now()}`;
    const normalizedStudent = student.toLowerCase();
    const normalizedIssuer = issuer ? issuer.toLowerCase() : 'unknown';

    // Upsert so re-indexing or updating existing record is idempotent
    const record = await StudentRecord.findOneAndUpdate(
      {
        $or: [
          { recordId: resolvedRecordId, student: normalizedStudent },
          { ipfsHash: ipfsHash, student: normalizedStudent },
        ],
      },
      {
        recordId: resolvedRecordId,
        student: normalizedStudent,
        recordType: recordType || 'certificate',
        title,
        description: description || '',
        ipfsHash,
        issuer: normalizedIssuer,
        timestamp: timestamp || Math.floor(Date.now() / 1000),
        txHash: txHash || '',
        blockNumber: blockNumber || null,
        network: network || 'Polygon Amoy Testnet',
        isOnChain: isOnChain !== undefined ? isOnChain : true,
        metadata: metadata || {},
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(201).json({
      success: true,
      message: 'Record successfully indexed in cache',
      data: record,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Bulk seed initial mock records if cache is empty
// @route   POST /api/records/seed
// @access  Public
const seedRecords = async (req, res) => {
  try {
    const records = req.body.records || [];
    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid records array' });
    }

    let insertedCount = 0;
    for (const r of records) {
      await StudentRecord.findOneAndUpdate(
        {
          recordId: String(r.id || r.recordId),
          student: (r.student || '').toLowerCase(),
        },
        {
          recordId: String(r.id || r.recordId),
          student: (r.student || '').toLowerCase(),
          recordType: r.recordType || 'certificate',
          title: r.title,
          description: r.description || '',
          ipfsHash: r.ipfsHash,
          issuer: (r.issuer || '').toLowerCase(),
          timestamp: r.timestamp || Math.floor(Date.now() / 1000),
          txHash: r.txHash || '',
          isOnChain: true,
        },
        { upsert: true }
      );
      insertedCount++;
    }

    res.status(200).json({
      success: true,
      message: `Indexed ${insertedCount} seed records in cache`,
      count: insertedCount,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get overall indexing statistics
// @route   GET /api/records/stats
// @access  Public
const getRecordStats = async (req, res) => {
  try {
    const totalRecords = await StudentRecord.countDocuments();
    const typeCounts = await StudentRecord.aggregate([
      { $group: { _id: '$recordType', count: { $sum: 1 } } },
    ]);

    const distinctStudents = await StudentRecord.distinct('student');
    const distinctIssuers = await StudentRecord.distinct('issuer');

    const byType = {
      project: 0,
      grade: 0,
      certificate: 0,
    };
    typeCounts.forEach((item) => {
      if (item._id) byType[item._id] = item.count;
    });

    const recentRecords = await StudentRecord.find()
      .sort({ timestamp: -1 })
      .limit(5)
      .lean();

    res.status(200).json({
      success: true,
      data: {
        totalRecords,
        uniqueStudents: distinctStudents.length,
        uniqueIssuers: distinctIssuers.length,
        byType,
        recentRecords,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getRecords,
  getStudentRecords,
  getRecordByIdOrHash,
  cacheRecord,
  seedRecords,
  getRecordStats,
};
