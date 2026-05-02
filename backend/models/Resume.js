const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  personalInfo: {
    fullName: { type: String, default: '' },
    email:    { type: String, default: '' },
    phone:    { type: String, default: '' },
    location: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    github:   { type: String, default: '' },
    portfolio:{ type: String, default: '' },
    summary:  { type: String, default: '' },
  },
  education: [{
    institution: String, degree: String, field: String,
    startYear: String, endYear: String, grade: String,
  }],
  experience: [{
    company: String, role: String, startDate: String, endDate: String,
    current: { type: Boolean, default: false }, description: String,
  }],
  skills:  [String],
  projects:[{ name: String, description: String, techStack: String, link: String }],
  certifications:[{ name: String, issuer: String, year: String }],
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);
