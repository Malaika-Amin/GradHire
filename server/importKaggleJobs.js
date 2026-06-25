// server/importKaggleJobs.js - LinkedIn Job Postings 2023 (Real Data)
const fs = require('fs');
const csv = require('csv-parser');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Job = require('./models/Job');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

// ── Helpers ──────────────────────────────────────────────────────────────────

const cleanText = (text) => {
  if (!text) return '';
  return text
    .replace(/â€™/g, "'")
    .replace(/â€œ/g, '"')
    .replace(/â€/g, '"')
    .replace(/Ã©/g, 'e')
    .replace(/â€¦/g, '...')
    .replace(/[^\x00-\x7F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

const extractSkillsFromDesc = (skillsDesc, description) => {
  const techSkills = [
    'JavaScript', 'Python', 'Java', 'C++', 'C#', 'PHP', 'Ruby', 'Swift',
    'TypeScript', 'Go', 'Kotlin', 'R', 'MATLAB', 'Scala',
    'React', 'Angular', 'Vue.js', 'Node.js', 'Express', 'Django', 'Flask',
    'Spring', 'Laravel', 'Next.js', 'Redux',
    'MongoDB', 'MySQL', 'PostgreSQL', 'SQL', 'Redis', 'Firebase',
    'AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'Git',
    'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'NLP',
    'Data Analysis', 'Tableau', 'Power BI', 'Excel', 'Pandas', 'NumPy',
    'React Native', 'Flutter', 'iOS', 'Android',
    'Figma', 'Adobe XD', 'Photoshop', 'Illustrator',
    'HTML', 'CSS', 'Tailwind', 'Bootstrap', 'SEO', 'WordPress',
    'Agile', 'Scrum', 'Jira', 'Linux', 'Selenium', 'Postman',
    'Communication', 'Teamwork', 'Leadership', 'Problem Solving',
    'Microsoft Office', 'Salesforce', 'HubSpot',
  ];

  const combined = `${skillsDesc || ''} ${description || ''}`.toLowerCase();
  const found = techSkills.filter(skill =>
    combined.includes(skill.toLowerCase())
  );

  return [...new Set(found)].slice(0, 8);
};

const mapExperienceLevel = (level) => {
  if (!level) return 'Entry level';
  const l = level.toLowerCase();
  if (l.includes('entry') || l.includes('internship')) return 'Fresh Graduate';
  if (l.includes('associate')) return 'Fresh Graduate';
  if (l.includes('mid') || l.includes('intermediate')) return 'Entry-level';
  if (l.includes('senior') || l.includes('director') || l.includes('executive')) return 'Senior';
  return 'Entry-level';
};

const mapJobType = (workType) => {
  if (!workType) return 'Full-time';
  const w = workType.toLowerCase();
  if (w.includes('part')) return 'Part-time';
  if (w.includes('contract')) return 'Contract';
  if (w.includes('intern')) return 'Internship';
  return 'Full-time';
};

const mapLocationType = (remoteAllowed) => {
  if (remoteAllowed === '1' || remoteAllowed === 'true' || remoteAllowed === true) return 'Remote';
  return 'On-site';
};

const parseSalary = (min, max, med, period) => {
  let minVal = parseFloat(min) || 0;
  let maxVal = parseFloat(max) || 0;
  let medVal = parseFloat(med) || 0;

  // Convert hourly to annual
  if (period && period.toUpperCase() === 'HOURLY') {
    minVal = minVal * 2080;
    maxVal = maxVal * 2080;
    medVal = medVal * 2080;
  }

  // If only one value, estimate range
  if (minVal && !maxVal) maxVal = Math.round(minVal * 1.3);
  if (maxVal && !minVal) minVal = Math.round(maxVal * 0.75);
  if (medVal && !minVal && !maxVal) {
    minVal = Math.round(medVal * 0.85);
    maxVal = Math.round(medVal * 1.15);
  }

  // Sanity check - skip unrealistic values
  if (minVal > 500000 || maxVal > 1000000) return null;
  if (minVal < 10000 && maxVal < 10000) return null;

  return {
    min: Math.round(minVal) || 30000,
    max: Math.round(maxVal) || 60000,
    currency: 'USD',
  };
};

// Check if job is suitable for fresh graduates
const isFresherFriendly = (row) => {
  const level = (row.formatted_experience_level || '').toLowerCase();
  const title = (row.title || '').toLowerCase();
  const desc = (row.description || '').toLowerCase();

  // Explicitly entry level or internship
  if (level.includes('entry') || level.includes('internship') || level.includes('associate')) return true;

  // Title-based signals
  const fresherKeywords = ['junior', 'associate', 'entry', 'graduate', 'intern',
    'trainee', 'apprentice', 'fresher', 'coordinator', 'assistant', 'analyst'];
  if (fresherKeywords.some(kw => title.includes(kw))) return true;

  // Description signals
  const descSignals = ['fresh graduate', 'new graduate', 'entry level', 'no experience required',
    '0-1 year', '0-2 year', '1 year', '1-2 year', 'recent graduate', 'new grad'];
  if (descSignals.some(s => desc.includes(s))) return true;

  return false;
};

// Employer cache
const employerCache = {};

const getOrCreateEmployer = async (companyName, companyId) => {
  if (!companyName || companyName.trim() === '') return null;

  const key = companyName.trim();
  if (employerCache[key]) return employerCache[key];

  let employer = await User.findOne({ role: 'employer', companyName: key });

  if (!employer) {
    const emailSlug = key.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 25);
    const uniqueSuffix = Date.now() + Math.floor(Math.random() * 1000);

    try {
      employer = await User.create({
        email: `${emailSlug}${uniqueSuffix}@linkedin-jobs.io`,
        password: await bcrypt.hash('password123', 10),
        role: 'employer',
        companyName: key,
        industry: 'Technology',
        companySize: '100-500',
        companyDescription: `${key} is a company hiring fresh graduates and early-career professionals through LinkedIn.`,
      });
    } catch (err) {
      // If duplicate email, try once more with different suffix
      try {
        employer = await User.create({
          email: `${emailSlug}${uniqueSuffix + 1}@ln.io`,
          password: await bcrypt.hash('password123', 10),
          role: 'employer',
          companyName: key,
          industry: 'Technology',
          companySize: '100-500',
          companyDescription: `${key} is actively hiring on LinkedIn.`,
        });
      } catch (e) {
        return null;
      }
    }
  }

  employerCache[key] = employer;
  return employer;
};

// ── Main import ───────────────────────────────────────────────────────────────

const importJobs = async () => {
  try {
    await connectDB();

    const csvPath = './data/job_postings.csv';
    if (!fs.existsSync(csvPath)) {
      console.error('❌ File not found: ./data/job_postings.csv');
      console.error('   Make sure you placed the CSV in D:\\gradhire\\server\\data\\');
      process.exit(1);
    }

    console.log('📂 Reading LinkedIn job postings CSV...');
    console.log('   (This may take 30-60 seconds for large files)\n');

    const allRows = [];

    await new Promise((resolve, reject) => {
      fs.createReadStream(csvPath)
        .pipe(csv())
        .on('data', row => allRows.push(row))
        .on('end', resolve)
        .on('error', reject);
    });

    console.log(`📊 Total rows in CSV: ${allRows.length}`);

    // Filter out rows with missing critical data
    const validRows = allRows.filter(row =>
      row.title &&
      row.title.trim() !== '' &&
      row.description &&
      row.description.trim().length > 100
    );

    console.log(`✅ Valid rows (have title + description): ${validRows.length}`);

    // Split into fresher-friendly and experienced
    const fresherRows = validRows.filter(isFresherFriendly);
    const experiencedRows = validRows.filter(r => !isFresherFriendly(r));

    console.log(`🎓 Fresher-friendly jobs: ${fresherRows.length}`);
    console.log(`💼 Experienced jobs: ${experiencedRows.length}`);

    // Target: 400 fresher + 100 experienced = 500 total
    const targetFresher = Math.min(fresherRows.length, 400);
    const targetExperienced = Math.min(experiencedRows.length, 100);

    // Shuffle for variety
    const shuffle = arr => arr.sort(() => Math.random() - 0.5);
    const selectedFresher = shuffle(fresherRows).slice(0, targetFresher);
    const selectedExperienced = shuffle(experiencedRows).slice(0, targetExperienced);
    const toImport = [...selectedFresher, ...selectedExperienced];

    console.log(`\n🗑️  Clearing previous LinkedIn imports...`);
    await Job.deleteMany({ source: 'linkedin' });

    console.log(`⚙️  Importing ${toImport.length} jobs...`);
    console.log(`   (${selectedFresher.length} fresher + ${selectedExperienced.length} experienced)\n`);

    let imported = 0;
    let skipped = 0;

    for (const row of toImport) {
      try {
        // Skip if no company name
        if (!row.company_name || row.company_name.trim() === '') {
          skipped++;
          continue;
        }

        const employer = await getOrCreateEmployer(row.company_name, row.company_id);
        if (!employer) {
          skipped++;
          continue;
        }

        const salary = parseSalary(row.min_salary, row.max_salary, row.med_salary, row.pay_period);

        const cleanedDesc = cleanText(row.description);
        const skills = extractSkillsFromDesc(row.skills_desc, cleanedDesc);

        const location = cleanText(row.location) || 'United States';
        const locationType = mapLocationType(row.remote_allowed);
        const expLevel = mapExperienceLevel(row.formatted_experience_level);
        const jobType = mapJobType(row.formatted_work_type || row.work_type);
        const isFresher = isFresherFriendly(row);

        // Build requirements from description if skills_desc exists
        const requirements = [];
        if (isFresher) {
          requirements.push('Fresh graduates and recent degree holders are welcome to apply');
        }
        if (row.formatted_experience_level) {
          requirements.push(`Experience level: ${row.formatted_experience_level}`);
        }
        if (skills.length > 0) {
          requirements.push(`Key skills: ${skills.slice(0, 4).join(', ')}`);
        }
        requirements.push('Strong communication and teamwork skills');
        requirements.push('Ability to learn quickly and adapt to new challenges');

        await Job.create({
          employer: employer._id,
          company: employer.companyName,
          title: cleanText(row.title),
          description: cleanedDesc.slice(0, 3000), // cap at 3000 chars
          requirements,
          responsibilities: [
            'Perform duties as outlined in the job description',
            'Collaborate with team members and report to senior staff',
            'Meet deadlines and deliver quality work',
            'Participate in team meetings and reviews',
            'Continuously improve skills and knowledge',
          ],
          requiredSkills: skills,
          preferredSkills: [],
          location,
          locationType,
          salary: salary || { min: 40000, max: 70000, currency: 'USD' },
          jobType,
          experienceLevel: expLevel,
          numberOfOpenings: 1,
          status: 'Active',
          source: 'linkedin',
        });

        imported++;

        if (imported % 50 === 0) {
          console.log(`   ✅ ${imported} jobs imported...`);
        }

      } catch (err) {
        skipped++;
      }
    }

    console.log(`\n🎉 Import Complete!`);
    console.log(`   ✅ Successfully imported : ${imported} real LinkedIn jobs`);
    console.log(`   🎓 Fresher-friendly      : ~${selectedFresher.length}`);
    console.log(`   💼 Experienced           : ~${selectedExperienced.length}`);
    console.log(`   ⏭️  Skipped               : ${skipped}`);
    console.log(`\n👉 Open your app and browse ${imported} REAL jobs from LinkedIn!\n`);

    process.exit(0);
  } catch (err) {
    console.error('❌ Fatal error:', err);
    process.exit(1);
  }
};

importJobs();