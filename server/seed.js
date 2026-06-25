// server/seed.js - Database Seeding Script
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import models
const User = require('./models/User');
const Job = require('./models/Job');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

// Sample Employers
const createEmployers = async () => {
  const employers = [
    {
      email: 'techstart@company.com',
      password: await bcrypt.hash('password123', 10),
      role: 'employer',
      companyName: 'TechStart Inc.',
      industry: 'Technology',
      companySize: '50-200',
      website: 'https://techstart.com',
      companyDescription: 'Leading tech startup specializing in web development and cloud solutions. We believe in innovation and nurturing fresh talent.'
    },
    {
      email: 'datacorp@company.com',
      password: await bcrypt.hash('password123', 10),
      role: 'employer',
      companyName: 'DataCorp Solutions',
      industry: 'Data Analytics',
      companySize: '200-500',
      website: 'https://datacorp.com',
      companyDescription: 'Data analytics and business intelligence company helping businesses make data-driven decisions.'
    },
    {
      email: 'websolutions@company.com',
      password: await bcrypt.hash('password123', 10),
      role: 'employer',
      companyName: 'WebSolutions Co.',
      industry: 'Web Development',
      companySize: '10-50',
      website: 'https://websolutions.com',
      companyDescription: 'Full-service web development agency creating beautiful and functional websites for clients worldwide.'
    }
  ];

  console.log('Creating employers...');
  const createdEmployers = await User.insertMany(employers);
  console.log(`✅ Created ${createdEmployers.length} employers`);
  return createdEmployers;
};

// Sample Jobs
const createJobs = async (employers) => {
  const jobs = [
    {
      employer: employers[0]._id,
      company: 'TechStart Inc.',
      title: 'Frontend Developer',
      description: 'We are looking for a passionate Frontend Developer to join our growing team. You will work on exciting projects using modern technologies and frameworks. This is a perfect opportunity for fresh graduates who want to start their career in web development.',
      requirements: [
        'Bachelor\'s degree in Computer Science or related field',
        'Strong understanding of JavaScript, HTML, and CSS',
        'Knowledge of React.js and modern frontend frameworks',
        'Good problem-solving skills',
        'Ability to work in a team environment'
      ],
      responsibilities: [
        'Develop responsive web applications using React',
        'Collaborate with designers and backend developers',
        'Write clean, maintainable code',
        'Participate in code reviews',
        'Stay updated with latest frontend technologies'
      ],
      requiredSkills: ['JavaScript', 'React', 'HTML', 'CSS', 'Git'],
      preferredSkills: ['TypeScript', 'Tailwind CSS', 'Redux'],
      location: 'Remote',
      locationType: 'Remote',
      salary: { min: 50000, max: 70000, currency: 'USD' },
      jobType: 'Full-time',
      experienceLevel: 'Entry-level',
      numberOfOpenings: 2,
      status: 'Active'
    },
    {
      employer: employers[1]._id,
      company: 'DataCorp Solutions',
      title: 'Junior Data Analyst',
      description: 'Entry-level position for graduates interested in data analytics and business intelligence. You will work with senior analysts to extract insights from data and create meaningful reports.',
      requirements: [
        'Degree in Statistics, Mathematics, Computer Science or related field',
        'Basic knowledge of SQL',
        'Understanding of data analysis concepts',
        'Strong analytical and problem-solving skills',
        'Excellent attention to detail'
      ],
      responsibilities: [
        'Analyze business data and identify trends',
        'Create reports and dashboards',
        'Support data-driven decision making',
        'Learn and apply advanced analytics techniques',
        'Collaborate with cross-functional teams'
      ],
      requiredSkills: ['Python', 'SQL', 'Excel', 'Problem Solving'],
      preferredSkills: ['Tableau', 'Statistics', 'Power BI'],
      location: 'New York, NY',
      locationType: 'Hybrid',
      salary: { min: 55000, max: 65000, currency: 'USD' },
      jobType: 'Full-time',
      experienceLevel: 'Fresh Graduate',
      numberOfOpenings: 3,
      status: 'Active'
    },
    {
      employer: employers[2]._id,
      company: 'WebSolutions Co.',
      title: 'Full Stack Developer',
      description: 'Join our startup as a full stack developer. Great learning opportunity with exposure to latest technologies. Work on real projects from day one and grow your skills rapidly.',
      requirements: [
        'CS degree or coding bootcamp graduate',
        'Knowledge of MERN stack (MongoDB, Express, React, Node.js)',
        'Understanding of RESTful APIs',
        'Team player with good communication skills',
        'Eager to learn and adapt'
      ],
      responsibilities: [
        'Develop full stack web applications',
        'Build and maintain RESTful APIs',
        'Database design and optimization',
        'Deploy applications to cloud platforms',
        'Write technical documentation'
      ],
      requiredSkills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Git'],
      preferredSkills: ['Docker', 'AWS', 'Express'],
      location: 'San Francisco, CA',
      locationType: 'On-site',
      salary: { min: 60000, max: 80000, currency: 'USD' },
      jobType: 'Full-time',
      experienceLevel: 'Entry-level',
      numberOfOpenings: 1,
      status: 'Active'
    },
    {
      employer: employers[0]._id,
      company: 'TechStart Inc.',
      title: 'Backend Developer',
      description: 'Backend developer position focusing on API development and database management. Work with experienced engineers and learn best practices in software development.',
      requirements: [
        'Bachelor\'s degree in Computer Science',
        'Proficiency in Java or Python',
        'Understanding of database fundamentals',
        'Knowledge of RESTful API design',
        'Good debugging and problem-solving skills'
      ],
      responsibilities: [
        'Develop and maintain backend APIs',
        'Database design and optimization',
        'Write unit and integration tests',
        'Code documentation and maintenance',
        'Collaborate with frontend developers'
      ],
      requiredSkills: ['Java', 'SQL', 'Git', 'Problem Solving'],
      preferredSkills: ['Spring Boot', 'Microservices', 'Docker'],
      location: 'Austin, TX',
      locationType: 'Hybrid',
      salary: { min: 55000, max: 75000, currency: 'USD' },
      jobType: 'Full-time',
      experienceLevel: 'Entry-level',
      numberOfOpenings: 2,
      status: 'Active'
    },
    {
      employer: employers[0]._id,
      company: 'TechStart Inc.',
      title: 'UI/UX Designer',
      description: 'Looking for creative UI/UX designer to create beautiful and intuitive user interfaces for web and mobile applications. Perfect for design graduates with a passion for user experience.',
      requirements: [
        'Design degree or strong portfolio',
        'Proficiency in Figma or Adobe XD',
        'Understanding of UX design principles',
        'Knowledge of responsive design',
        'Portfolio showcasing previous work'
      ],
      responsibilities: [
        'Design user interfaces for web and mobile',
        'Create wireframes and prototypes',
        'Conduct user research and testing',
        'Collaborate with developers',
        'Maintain design system and guidelines'
      ],
      requiredSkills: ['Figma', 'Adobe XD', 'UI Design', 'UX Design'],
      preferredSkills: ['HTML', 'CSS', 'Prototyping', 'User Research'],
      location: 'Remote',
      locationType: 'Remote',
      salary: { min: 45000, max: 60000, currency: 'USD' },
      jobType: 'Full-time',
      experienceLevel: 'Fresh Graduate',
      numberOfOpenings: 1,
      status: 'Active'
    },
    {
      employer: employers[1]._id,
      company: 'DataCorp Solutions',
      title: 'Machine Learning Intern',
      description: '6-month internship program for students interested in machine learning and AI. Learn from experienced ML engineers and work on real-world projects.',
      requirements: [
        'Currently pursuing or recently completed degree in CS/AI',
        'Basic understanding of machine learning concepts',
        'Knowledge of Python',
        'Familiarity with ML libraries',
        'Strong mathematical foundation'
      ],
      responsibilities: [
        'Assist in developing ML models',
        'Data preprocessing and analysis',
        'Experiment with different algorithms',
        'Document findings and results',
        'Present work to team members'
      ],
      requiredSkills: ['Python', 'Machine Learning', 'Data Analysis'],
      preferredSkills: ['TensorFlow', 'PyTorch', 'Statistics', 'Pandas'],
      location: 'Boston, MA',
      locationType: 'On-site',
      salary: { min: 25000, max: 35000, currency: 'USD' },
      jobType: 'Internship',
      experienceLevel: 'Entry-level',
      numberOfOpenings: 2,
      status: 'Active'
    },
    {
      employer: employers[2]._id,
      company: 'WebSolutions Co.',
      title: 'Mobile App Developer',
      description: 'React Native developer position for building cross-platform mobile applications. Great opportunity to learn mobile development from scratch.',
      requirements: [
        'Knowledge of JavaScript and React',
        'Interest in mobile app development',
        'Understanding of mobile UI/UX principles',
        'Problem-solving mindset',
        'Portfolio of projects (academic or personal)'
      ],
      responsibilities: [
        'Develop mobile apps using React Native',
        'Implement responsive UI components',
        'Integrate with backend APIs',
        'Debug and fix issues',
        'Publish apps to app stores'
      ],
      requiredSkills: ['JavaScript', 'React', 'Mobile Development'],
      preferredSkills: ['React Native', 'iOS', 'Android', 'Redux'],
      location: 'Seattle, WA',
      locationType: 'Hybrid',
      salary: { min: 55000, max: 70000, currency: 'USD' },
      jobType: 'Full-time',
      experienceLevel: 'Entry-level',
      numberOfOpenings: 1,
      status: 'Active'
    },
    {
      employer: employers[1]._id,
      company: 'DataCorp Solutions',
      title: 'Business Intelligence Analyst',
      description: 'Entry-level BI analyst role focusing on creating reports and dashboards to support business decisions. Training provided for the right candidate.',
      requirements: [
        'Degree in Business, Statistics, or related field',
        'Strong Excel skills',
        'Basic SQL knowledge',
        'Analytical thinking',
        'Good communication skills'
      ],
      responsibilities: [
        'Create business intelligence reports',
        'Design and maintain dashboards',
        'Analyze business metrics',
        'Present findings to stakeholders',
        'Identify opportunities for improvement'
      ],
      requiredSkills: ['Excel', 'SQL', 'Data Analysis', 'Communication'],
      preferredSkills: ['Power BI', 'Tableau', 'Python'],
      location: 'Chicago, IL',
      locationType: 'On-site',
      salary: { min: 50000, max: 65000, currency: 'USD' },
      jobType: 'Full-time',
      experienceLevel: 'Fresh Graduate',
      numberOfOpenings: 2,
      status: 'Active'
    },
    {
      employer: employers[2]._id,
      company: 'WebSolutions Co.',
      title: 'QA Tester',
      description: 'Quality assurance position for testing web applications. Learn software testing methodologies and automation frameworks.',
      requirements: [
        'CS degree or related field',
        'Attention to detail',
        'Basic understanding of software development',
        'Good written and verbal communication',
        'Problem-solving skills'
      ],
      responsibilities: [
        'Test web applications for bugs and issues',
        'Write test cases and documentation',
        'Perform manual and automated testing',
        'Report and track bugs',
        'Work with developers to resolve issues'
      ],
      requiredSkills: ['Testing', 'Attention to Detail', 'Communication'],
      preferredSkills: ['Selenium', 'JavaScript', 'API Testing'],
      location: 'Denver, CO',
      locationType: 'Hybrid',
      salary: { min: 45000, max: 60000, currency: 'USD' },
      jobType: 'Full-time',
      experienceLevel: 'Entry-level',
      numberOfOpenings: 2,
      status: 'Active'
    },
    {
      employer: employers[0]._id,
      company: 'TechStart Inc.',
      title: 'DevOps Engineer',
      description: 'Junior DevOps engineer to help maintain and improve our infrastructure. Learn cloud technologies and automation tools.',
      requirements: [
        'CS degree or equivalent',
        'Basic understanding of Linux',
        'Interest in automation and infrastructure',
        'Knowledge of Git',
        'Willingness to learn new technologies'
      ],
      responsibilities: [
        'Maintain CI/CD pipelines',
        'Monitor application performance',
        'Automate deployment processes',
        'Manage cloud infrastructure',
        'Support development teams'
      ],
      requiredSkills: ['Linux', 'Git', 'Problem Solving'],
      preferredSkills: ['Docker', 'AWS', 'Jenkins', 'Kubernetes'],
      location: 'Portland, OR',
      locationType: 'Remote',
      salary: { min: 60000, max: 75000, currency: 'USD' },
      jobType: 'Full-time',
      experienceLevel: 'Entry-level',
      numberOfOpenings: 1,
      status: 'Active'
    }
  ];

  console.log('Creating jobs...');
  const createdJobs = await Job.insertMany(jobs);
  console.log(`✅ Created ${createdJobs.length} jobs`);
  return createdJobs;
};

// Main seed function
const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({ role: 'employer' });
    await Job.deleteMany({});
    console.log('✅ Cleared old data');

    // Create new data
    const employers = await createEmployers();
    const jobs = await createJobs(employers);

    console.log('\n🎉 Database seeded successfully!');
    console.log(`\n📊 Summary:`);
    console.log(`   - Employers: ${employers.length}`);
    console.log(`   - Jobs: ${jobs.length}`);
    console.log(`\n🔑 Employer Login Credentials:`);
    console.log(`   Email: techstart@company.com | Password: password123`);
    console.log(`   Email: datacorp@company.com | Password: password123`);
    console.log(`   Email: websolutions@company.com | Password: password123`);
    console.log(`\n✅ You can now browse and apply to jobs!`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

// Run seed
seedDatabase();