// server/utils/nlpService.js - Robust Resume Parsing
const fs = require('fs');
const path = require('path');

// Skill database for extraction
const skillDatabase = [
  // Programming Languages
  'JavaScript', 'Python', 'Java', 'C++', 'C#', 'PHP', 'Ruby', 'Swift',
  'Kotlin', 'Go', 'Rust', 'TypeScript', 'Scala', 'R', 'MATLAB', 'Perl',
  // Web Technologies
  'HTML', 'CSS', 'React', 'Angular', 'Vue.js', 'Node.js', 'Express',
  'Django', 'Flask', 'Spring', 'Laravel', 'jQuery', 'Bootstrap',
  'Tailwind CSS', 'Next.js', 'Nuxt.js', 'Redux', 'GraphQL', 'REST API',
  // Databases
  'MongoDB', 'MySQL', 'PostgreSQL', 'Oracle', 'SQL Server', 'SQLite',
  'Redis', 'Firebase', 'DynamoDB', 'Elasticsearch', 'SQL',
  // Cloud & DevOps
  'AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'Jenkins',
  'Git', 'GitHub', 'GitLab', 'CI/CD', 'Linux', 'Nginx',
  // Mobile
  'React Native', 'Flutter', 'iOS', 'Android', 'Xamarin',
  // Data Science & ML
  'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Keras',
  'Scikit-learn', 'Pandas', 'NumPy', 'Data Analysis', 'Data Visualization',
  'Tableau', 'Power BI', 'Apache Spark', 'NLP', 'Computer Vision',
  // Tools
  'Figma', 'Adobe XD', 'Photoshop', 'Illustrator', 'Excel', 'Jira',
  'Selenium', 'Postman', 'Agile', 'Scrum',
  // Soft Skills
  'Communication', 'Teamwork', 'Leadership', 'Problem Solving',
  'Critical Thinking', 'Time Management', 'Adaptability',
  'Project Management', 'Collaboration'
];

// Extract email
const extractEmail = (text) => {
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/;
  const match = text.match(emailRegex);
  return match ? match[0] : null;
};

// Extract phone
const extractPhone = (text) => {
  const phoneRegex = /(\+?\d{1,3}[-.\s]?)?(\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}/;
  const match = text.match(phoneRegex);
  return match ? match[0] : null;
};

// Extract skills
const extractSkills = (text) => {
  const foundSkills = [];
  const lowerText = text.toLowerCase();
  skillDatabase.forEach(skill => {
    const regex = new RegExp(`\\b${skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (regex.test(lowerText)) {
      foundSkills.push(skill);
    }
  });
  return [...new Set(foundSkills)];
};

// Extract education
const extractEducation = (text) => {
  const education = {};
  const degreeKeywords = [
    'Bachelor', 'B.S.', 'B.Sc', 'B.A.', 'BS', 'BA', 'B.E.',
    'Master', 'M.S.', 'M.Sc', 'M.A.', 'MS', 'MA', 'MBA', 'M.E.',
    'Ph.D.', 'PhD', 'Doctorate'
  ];
  degreeKeywords.forEach(degree => {
    if (text.toLowerCase().includes(degree.toLowerCase())) {
      education.degree = degree;
    }
  });
  const yearRegex = /\b(19|20)\d{2}\b/g;
  const years = text.match(yearRegex);
  if (years && years.length > 0) {
    education.graduationYear = Math.max(...years.map(y => parseInt(y)));
  }
  const universityRegex = /([A-Z][a-z]+\s+){0,3}(University|College|Institute|School)/g;
  const universities = text.match(universityRegex);
  if (universities && universities.length > 0) {
    education.university = universities[0].trim();
  }
  return education;
};

// Main parse function - tries multiple methods
const parseResume = async (filePath) => {
  try {
    // Check file exists
    if (!fs.existsSync(filePath)) {
      throw new Error('Resume file not found');
    }

    const ext = path.extname(filePath).toLowerCase();
    let text = '';

    if (ext === '.pdf') {
      try {
        // Method 1: Try pdf-parse
        const pdfParse = require('pdf-parse');
        const dataBuffer = fs.readFileSync(filePath);
        const data = await pdfParse(dataBuffer);
        text = data.text || '';
      } catch (pdfError) {
        console.log('pdf-parse failed, trying fallback...', pdfError.message);
        
        // Method 2: Read raw bytes and extract text
        try {
          const buffer = fs.readFileSync(filePath);
          text = buffer.toString('utf8', 0, buffer.length);
          // Clean up binary garbage
          text = text.replace(/[^\x20-\x7E\n\r\t]/g, ' ');
        } catch (fallbackError) {
          console.log('Fallback also failed:', fallbackError.message);
          text = '';
        }
      }
    } else if (ext === '.txt') {
      text = fs.readFileSync(filePath, 'utf8');
    } else {
      // For any other format just return empty extraction
      return {
        email: null,
        phone: null,
        skills: [],
        education: {},
        text: '',
        message: 'File format not supported for parsing. Skills extracted manually.'
      };
    }

    // Even if text is empty, return gracefully
    if (!text || text.trim().length < 10) {
      return {
        email: null,
        phone: null,
        skills: [],
        education: {},
        text: '',
        message: 'Could not extract text from this PDF. Please add skills manually.'
      };
    }

    // Extract data
    const extractedData = {
      email: extractEmail(text),
      phone: extractPhone(text),
      skills: extractSkills(text),
      education: extractEducation(text),
      text: text.slice(0, 500),
      message: 'Resume parsed successfully'
    };

    return extractedData;

  } catch (error) {
    console.error('Resume parsing error:', error.message);
    // Return empty data instead of throwing error
    return {
      email: null,
      phone: null,
      skills: [],
      education: {},
      text: '',
      message: 'Could not parse resume. Please add your skills manually in your profile.'
    };
  }
};

module.exports = {
  parseResume,
  extractEmail,
  extractPhone,
  extractSkills,
  extractEducation
};