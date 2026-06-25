// routes/userRoutes.js - User Profile Routes
const express = require('express');
const router = express.Router();
const { 
  getProfile, 
  updateProfile, 
  uploadResume, 
  uploadAvatar,
  getUserById 
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Protected routes
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/upload-resume', protect, upload.single('resume'), uploadResume);
router.post('/upload-avatar', protect, upload.single('avatar'), uploadAvatar);

// Public route
router.get('/:id', getUserById);

module.exports = router;