// utils/mlService.js - ML Service for Job Matching
const Job = require('../models/Job');

/**
 * Calculate match score between user profile and job
 * @param {Object} userProfile - User object from database
 * @param {Object} job - Job object from database
 * @returns {Number} - Match score (0-100)
 */
const calculateMatchScore = (userProfile, job) => {
  let totalScore = 0;

  // 1. SKILL MATCH (50% weight)
  const userSkills = (userProfile.skills || []).map(s => s.toLowerCase());
  const requiredSkills = (job.requiredSkills || []).map(s => s.toLowerCase());
  const preferredSkills = (job.preferredSkills || []).map(s => s.toLowerCase());

  // Calculate required skills match
  const matchedRequired = requiredSkills.filter(skill => 
    userSkills.includes(skill)
  );

  // Calculate preferred skills match
  const matchedPreferred = preferredSkills.filter(skill => 
    userSkills.includes(skill)
  );

  let skillScore = 0;
  if (requiredSkills.length > 0) {
    const requiredScore = (matchedRequired.length / requiredSkills.length) * 100;
    skillScore = requiredScore * 0.7; // 70% weight for required skills
  }

  if (preferredSkills.length > 0) {
    const preferredScore = (matchedPreferred.length / preferredSkills.length) * 100;
    skillScore += preferredScore * 0.3; // 30% weight for preferred skills
  }

  totalScore += skillScore * 0.5; // 50% weight for overall skill match

  // 2. LOCATION MATCH (20% weight)
  let locationScore = 0;
  
  if (job.locationType === 'Remote') {
    locationScore = 100; // Remote jobs match everyone
  } else if (userProfile.preferences?.locations?.length > 0) {
    // Check if job location matches any of user's preferred locations
    const jobLocation = job.location?.toLowerCase() || '';
    const matchesPreference = userProfile.preferences.locations.some(loc => 
      jobLocation.includes(loc.toLowerCase()) || loc.toLowerCase().includes(jobLocation)
    );
    locationScore = matchesPreference ? 100 : 50;
  } else if (userProfile.location) {
    // Compare with user's current location
    const userLoc = userProfile.location.toLowerCase();
    const jobLoc = (job.location || '').toLowerCase();
    locationScore = userLoc.includes(jobLoc) || jobLoc.includes(userLoc) ? 100 : 50;
  } else {
    locationScore = 70; // Neutral score if no location data
  }

  totalScore += locationScore * 0.2; // 20% weight for location

  // 3. SALARY MATCH (15% weight)
  let salaryScore = 100; // Default to full score
  
  if (userProfile.preferences?.salaryExpectation && job.salary) {
    const userMin = userProfile.preferences.salaryExpectation.min || 0;
    const userMax = userProfile.preferences.salaryExpectation.max || Infinity;
    const jobMin = job.salary.min || 0;
    const jobMax = job.salary.max || Infinity;

    if (jobMin >= userMin && jobMax >= userMin) {
      salaryScore = 100; // Job salary meets expectations
    } else if (jobMax >= userMin * 0.8) {
      salaryScore = 80; // Close to expectations
    } else if (jobMax >= userMin * 0.6) {
      salaryScore = 60; // Somewhat below expectations
    } else {
      salaryScore = 40; // Significantly below expectations
    }
  }

  totalScore += salaryScore * 0.15; // 15% weight for salary

  // 4. JOB TYPE MATCH (15% weight)
  let jobTypeScore = 100; // Default to full score

  if (userProfile.preferences?.jobType?.length > 0) {
    const matchesJobType = userProfile.preferences.jobType.includes(job.jobType);
    jobTypeScore = matchesJobType ? 100 : 50;
  }

  totalScore += jobTypeScore * 0.15; // 15% weight for job type

  return Math.round(totalScore);
};

/**
 * Analyze skill gap between user and job
 * @param {Object} userProfile - User object
 * @param {Object} job - Job object
 * @returns {Object} - Skill gap analysis
 */
const analyzeSkillGap = (userProfile, job) => {
  const userSkills = (userProfile.skills || []).map(s => s.toLowerCase());
  const requiredSkills = (job.requiredSkills || []).map(s => s.toLowerCase());
  const preferredSkills = (job.preferredSkills || []).map(s => s.toLowerCase());

  // Find matching skills
  const matchingRequired = job.requiredSkills.filter(skill => 
    userSkills.includes(skill.toLowerCase())
  );

  const matchingPreferred = job.preferredSkills.filter(skill => 
    userSkills.includes(skill.toLowerCase())
  );

  // Find missing skills
  const missingRequired = job.requiredSkills.filter(skill => 
    !userSkills.includes(skill.toLowerCase())
  );

  const missingPreferred = job.preferredSkills.filter(skill => 
    !userSkills.includes(skill.toLowerCase())
  );

  // Calculate match percentage
  const totalRequired = requiredSkills.length;
  const matchedRequired = matchingRequired.length;
  const matchPercentage = totalRequired > 0 
    ? Math.round((matchedRequired / totalRequired) * 100) 
    : 0;

  return {
    matchingSkills: {
      required: matchingRequired,
      preferred: matchingPreferred
    },
    missingSkills: {
      required: missingRequired,
      preferred: missingPreferred
    },
    matchPercentage,
    totalRequired,
    matchedRequired,
    recommendation: getRecommendation(matchPercentage, missingRequired.length)
  };
};

/**
 * Get recommendation based on skill gap
 * @param {Number} matchPercentage - Percentage of matched skills
 * @param {Number} missingCount - Number of missing skills
 * @returns {String} - Recommendation message
 */
const getRecommendation = (matchPercentage, missingCount) => {
  if (matchPercentage >= 80) {
    return 'Excellent match! You have most of the required skills. Apply now!';
  } else if (matchPercentage >= 60) {
    return 'Good match! You have many required skills. Consider learning the missing ones and apply.';
  } else if (matchPercentage >= 40) {
    return 'Fair match. Focus on learning the missing required skills before applying.';
  } else {
    return 'Low match. This job requires skills you need to develop. Use this as a learning goal.';
  }
};

/**
 * Get learning resources for missing skills
 * @param {Array} missingSkills - Array of missing skill names
 * @returns {Array} - Array of learning resources
 */
const getLearningResources = (missingSkills) => {
  const resourceDatabase = {
    'JavaScript': [
      { title: 'JavaScript.info', url: 'https://javascript.info', platform: 'Free Website' },
      { title: 'freeCodeCamp JavaScript', url: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/', platform: 'Free Course' }
    ],
    'Python': [
      { title: 'Python.org Tutorial', url: 'https://docs.python.org/3/tutorial/', platform: 'Official Docs' },
      { title: 'Automate the Boring Stuff', url: 'https://automatetheboringstuff.com/', platform: 'Free Book' }
    ],
    'React': [
      { title: 'React Official Docs', url: 'https://react.dev', platform: 'Official Docs' },
      { title: 'Scrimba React Course', url: 'https://scrimba.com/learn/learnreact', platform: 'Free Course' }
    ],
    'Node.js': [
      { title: 'Node.js Documentation', url: 'https://nodejs.org/en/docs/', platform: 'Official Docs' },
      { title: 'Node.js Tutorial', url: 'https://www.w3schools.com/nodejs/', platform: 'Free Tutorial' }
    ],
    'MongoDB': [
      { title: 'MongoDB University', url: 'https://university.mongodb.com/', platform: 'Free Courses' },
      { title: 'MongoDB Docs', url: 'https://docs.mongodb.com/', platform: 'Official Docs' }
    ],
    'SQL': [
      { title: 'SQLBolt', url: 'https://sqlbolt.com/', platform: 'Interactive Tutorial' },
      { title: 'W3Schools SQL', url: 'https://www.w3schools.com/sql/', platform: 'Free Tutorial' }
    ],
    'Git': [
      { title: 'Git Documentation', url: 'https://git-scm.com/doc', platform: 'Official Docs' },
      { title: 'GitHub Learning Lab', url: 'https://lab.github.com/', platform: 'Interactive' }
    ],
    'HTML': [
      { title: 'MDN HTML Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML', platform: 'Free Guide' },
      { title: 'freeCodeCamp HTML', url: 'https://www.freecodecamp.org/learn/responsive-web-design/', platform: 'Free Course' }
    ],
    'CSS': [
      { title: 'CSS Tricks', url: 'https://css-tricks.com/', platform: 'Free Website' },
      { title: 'Flexbox Froggy', url: 'https://flexboxfroggy.com/', platform: 'Interactive Game' }
    ]
  };

  return missingSkills.map(skill => {
    const resources = resourceDatabase[skill] || [
      { 
        title: `Learn ${skill}`, 
        url: `https://www.google.com/search?q=learn+${encodeURIComponent(skill)}`,
        platform: 'Search' 
      }
    ];

    return {
      skill,
      resources,
      priority: 'High' // Can be calculated based on frequency in job market
    };
  });
};

module.exports = {
  calculateMatchScore,
  analyzeSkillGap,
  getLearningResources
};