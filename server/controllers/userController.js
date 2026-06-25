// controllers/userController.js - User Profile Controller
const User = require('../models/User');
const { parseResume } = require('../utils/nlpService');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    const fieldsToUpdate = { ...req.body };

    // Don't allow updating email, password, role directly
    delete fieldsToUpdate.email;
    delete fieldsToUpdate.password;
    delete fieldsToUpdate.role;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      fieldsToUpdate,
      {
        new: true,
        runValidators: true
      }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Upload resume
// @route   POST /api/users/upload-resume
// @access  Private
exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a resume file'
      });
    }

    const resumePath = req.file.path;

    // Try to parse resume - even if it fails we still save the file
    let parsedData = { skills: [], message: 'Resume uploaded successfully' };
    
    try {
      parsedData = await parseResume(resumePath);
    } catch (parseError) {
      console.error('Parse error (non-fatal):', parseError.message);
    }

    // Update user with resume path
    const updateData = { resume: resumePath };

    // Add extracted skills if any were found
    if (parsedData.skills && parsedData.skills.length > 0) {
      const currentUser = await User.findById(req.user._id);
      const existingSkills = currentUser.skills || [];
      updateData.skills = [...new Set([...existingSkills, ...parsedData.skills])];
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: parsedData.message || 'Resume uploaded successfully',
      resumePath,
      extractedData: parsedData,
      user
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload resume: ' + error.message
    });
  }
};

// @desc    Upload avatar
// @route   POST /api/users/upload-avatar
// @access  Private
exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image file'
      });
    }

    const avatarPath = req.file.path;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: avatarPath },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Avatar uploaded successfully',
      avatarPath,
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Public
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};