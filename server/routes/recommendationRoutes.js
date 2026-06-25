// routes/recommendationRoutes.js - Recommendation Routes
const express = require('express');
const router = express.Router();
const {
  getRecommendedJobs,
  getMatchScore
} = require('../controllers/recommendationController');
const { protect, authorize } = require('../middleware/auth');

// Protected routes - Graduate only
router.get('/', protect, authorize('graduate'), getRecommendedJobs);
router.get('/match-score/:jobId', protect, authorize('graduate'), getMatchScore);

module.exports = router;