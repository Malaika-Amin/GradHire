// controllers/skillController.js - Skill Analysis Controller
const Job = require('../models/Job');
const { analyzeSkillGap, getLearningResources } = require('../utils/mlService');

// @desc    Get skill gap analysis for a job
// @route   GET /api/skills/gap-analysis/:jobId
// @access  Private (Graduate only)
exports.getSkillGapAnalysis = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    const analysis = analyzeSkillGap(req.user, job);
    const resources = getLearningResources(analysis.missingRequired);

    res.status(200).json({
      success: true,
      analysis,
      learningResources: resources
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get market trends for skills
// @route   GET /api/skills/market-trends
// @access  Public
exports.getMarketTrends = async (req, res) => {
  try {
    // Get all active jobs
    const jobs = await Job.find({ status: 'Active' });

    // Count skill frequency
    const skillCount = {};

    jobs.forEach(job => {
      [...job.requiredSkills, ...job.preferredSkills].forEach(skill => {
        skillCount[skill] = (skillCount[skill] || 0) + 1;
      });
    });

    // Convert to array and sort
    const trends = Object.entries(skillCount)
      .map(([skill, count]) => ({ skill, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20); // Top 20 skills

    res.status(200).json({
      success: true,
      trends
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};