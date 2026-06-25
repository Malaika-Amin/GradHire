// routes/dashboardRoutes.js - Dashboard Routes
const express = require('express');
const router = express.Router();
const {
  getGraduateDashboard,
  getEmployerDashboard
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

// Protected routes
router.get('/graduate', protect, getGraduateDashboard);
router.get('/employer', protect, getEmployerDashboard);

module.exports = router;