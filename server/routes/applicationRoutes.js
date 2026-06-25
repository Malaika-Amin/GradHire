// routes/applicationRoutes.js - Application Routes
const express = require('express');
const router = express.Router();
const {
  applyToJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus,
  deleteApplication,
  saveJob,
  getSavedJobs,
  unsaveJob
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');

// Graduate routes
router.post('/', protect, authorize('graduate'), applyToJob);
router.get('/my-applications', protect, authorize('graduate'), getMyApplications);
router.delete('/:id', protect, authorize('graduate'), deleteApplication);

// Saved jobs
router.post('/save/:jobId', protect, authorize('graduate'), saveJob);
router.get('/saved', protect, authorize('graduate'), getSavedJobs);
router.delete('/unsave/:jobId', protect, authorize('graduate'), unsaveJob);

// Employer routes
router.get('/job/:jobId', protect, authorize('employer'), getJobApplications);
router.put('/:id/status', protect, authorize('employer'), updateApplicationStatus);

module.exports = router;