// models/User.js - User Schema
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false
  },
  role: {
    type: String,
    enum: ['graduate', 'employer'],
    required: true
  },
  
  // Graduate fields
  firstName: String,
  lastName: String,
  phone: String,
  location: String,
  avatar: String,
  bio: String,
  
  education: {
    degree: String,
    fieldOfStudy: String,
    university: String,
    graduationYear: Number,
    gpa: Number
  },
  
  skills: [String],
  
  projects: [{
    title: String,
    description: String,
    technologies: [String],
    githubLink: String,
    liveLink: String
  }],
  
  resume: String,
  
  preferences: {
    desiredRole: String,
    locations: [String],
    salaryExpectation: {
      min: Number,
      max: Number
    },
    jobType: [String]
  },
  
  // Employer fields
  companyName: String,
  industry: String,
  companySize: String,
  website: String,
  companyDescription: String,
  logo: String
  
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password method
userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);