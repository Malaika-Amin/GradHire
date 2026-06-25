// routes/skillRoutes.js - Skill Analysis Routes
const express = require('express');
const router = express.Router();
const {
  getSkillGapAnalysis,
  getMarketTrends
} = require('../controllers/skillController');
const { protect, authorize } = require('../middleware/auth');

// Protected routes - Graduate only
router.get('/gap-analysis/:jobId', protect, authorize('graduate'), getSkillGapAnalysis);

// Public route
router.get('/market-trends', getMarketTrends);

module.exports = router;