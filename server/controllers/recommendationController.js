// controllers/recommendationController.js - Recommendation Controller
const Job = require('../models/Job');
const { calculateMatchScore } = require('../utils/mlService');

// @desc    Get recommended jobs for user
// @route   GET /api/recommendations
// @access  Private (Graduate only)
exports.getRecommendedJobs = async (req, res) => {
  try {
    // Get all active jobs
    const jobs = await Job.find({ status: 'Active' })
      .populate('employer', 'companyName logo');

    // Calculate match score for each job
    const jobsWithScores = jobs.map(job => {
      const matchScore = calculateMatchScore(req.user, job);
      return {
        ...job.toObject(),
        matchScore
      };
    });

    // Sort by match score (highest first)
    jobsWithScores.sort((a, b) => b.matchScore - a.matchScore);

    // Return top 10 recommendations
    const recommendations = jobsWithScores.slice(0, 10);

    res.status(200).json({
      success: true,
      count: recommendations.length,
      recommendations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get match score for specific job
// @route   GET /api/recommendations/match-score/:jobId
// @access  Private (Graduate only)
exports.getMatchScore = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    const matchScore = calculateMatchScore(req.user, job);

    res.status(200).json({
      success: true,
      matchScore,
      breakdown: {
        skills: 'Based on matching required and preferred skills',
        location: 'Based on location preference',
        salary: 'Based on salary expectations',
        jobType: 'Based on job type preference'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};