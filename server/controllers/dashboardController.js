// controllers/dashboardController.js - Dashboard Controller
const Application = require('../models/Application');
const Job = require('../models/Job');
const SavedJob = require('../models/SavedJob');

// @desc    Get graduate dashboard data
// @route   GET /api/dashboard/graduate
// @access  Private (Graduate only)
exports.getGraduateDashboard = async (req, res) => {
  try {
    // Get applications with status counts
    const applications = await Application.find({ applicant: req.user._id })
      .populate('job', 'title company location');

    const statusCounts = {
      Applied: 0,
      'Under Review': 0,
      Shortlisted: 0,
      Rejected: 0,
      Accepted: 0
    };

    applications.forEach(app => {
      statusCounts[app.status]++;
    });

    // Get saved jobs count
    const savedJobsCount = await SavedJob.countDocuments({ user: req.user._id });

    // Profile completion percentage
    let completionScore = 0;
    const user = req.user;

    if (user.firstName && user.lastName) completionScore += 10;
    if (user.email) completionScore += 10;
    if (user.phone) completionScore += 10;
    if (user.location) completionScore += 10;
    if (user.bio) completionScore += 10;
    if (user.education && user.education.degree) completionScore += 15;
    if (user.skills && user.skills.length > 0) completionScore += 15;
    if (user.resume) completionScore += 10;
    if (user.projects && user.projects.length > 0) completionScore += 10;

    // Recent applications (last 5)
    const recentApplications = applications.slice(0, 5);

    res.status(200).json({
      success: true,
      dashboard: {
        profileCompletion: completionScore,
        totalApplications: applications.length,
        statusCounts,
        savedJobsCount,
        recentApplications
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get employer dashboard data
// @route   GET /api/dashboard/employer
// @access  Private (Employer only)
exports.getEmployerDashboard = async (req, res) => {
  try {
    // Get all jobs posted by employer
    const jobs = await Job.find({ employer: req.user._id });

    const activeJobs = jobs.filter(job => job.status === 'Active').length;
    const totalJobs = jobs.length;

    // Get all applications for employer's jobs
    const jobIds = jobs.map(job => job._id);
    const applications = await Application.find({ job: { $in: jobIds } })
      .populate('applicant', 'firstName lastName email skills')
      .populate('job', 'title');

    const statusCounts = {
      Applied: 0,
      'Under Review': 0,
      Shortlisted: 0,
      Rejected: 0,
      Accepted: 0
    };

    applications.forEach(app => {
      statusCounts[app.status]++;
    });

    // Recent applications (last 10)
    const recentApplications = applications
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 10);

    // Top applicants by match score
    const topApplicants = applications
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 5);

    res.status(200).json({
      success: true,
      dashboard: {
        totalJobs,
        activeJobs,
        totalApplications: applications.length,
        statusCounts,
        recentApplications,
        topApplicants
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};