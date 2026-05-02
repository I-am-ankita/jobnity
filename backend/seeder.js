/**
 * Jobnity Demo Seeder
 * Run:   node seeder.js
 * Clear: node seeder.js --clear
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const User     = require('./models/User');
const Job      = require('./models/Job');
const Post     = require('./models/Post');
const Resume   = require('./models/Resume');

async function main() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  if (process.argv.includes('--clear')) {
    await Promise.all([User.deleteMany(), Job.deleteMany(), Post.deleteMany(), Resume.deleteMany()]);
    console.log('All data cleared.');
    return process.exit(0);
  }

  await Promise.all([User.deleteMany(), Job.deleteMany(), Post.deleteMany(), Resume.deleteMany()]);

  // Create users
  const hash = (p) => bcrypt.hash(p, 12);
  const [freeUser, premUser] = await User.create([
    { name: 'Demo User',   email: 'demo@jobnity.com',    password: await hash('demo1234'), isPremium: false },
    { name: 'Premium Raj', email: 'premium@jobnity.com', password: await hash('demo1234'), isPremium: true,  premiumExpiresAt: new Date(Date.now() + 365*24*60*60*1000) },
  ]);
  console.log('✓ Created 2 users');

  // Jobs for freeUser
  const companies = ['Google','Amazon','Microsoft','Flipkart','Swiggy','Zomato','Razorpay','CRED'];
  const statuses  = ['Applied','Interview','Selected','Rejected'];
  await Job.create(companies.map((company, i) => ({
    user:            freeUser._id,
    company,
    role:            ['SDE-1','SDE-2','Frontend Engineer','Backend Developer','Full Stack Dev'][i % 5],
    status:          statuses[i % 4],
    applicationDate: new Date(Date.now() - i * 3 * 24*60*60*1000),
    notes:           i % 2 === 0 ? 'Applied via LinkedIn referral.' : 'Direct application on careers page.',
    location:        i % 2 === 0 ? 'Bangalore' : 'Remote',
    salary:          `${14 + i * 2} LPA`,
  })));
  console.log('✓ Created 8 job applications');

  // Resume for freeUser
  await Resume.create({
    user: freeUser._id,
    personalInfo: {
      fullName: 'Demo User', email: 'demo@jobnity.com', phone: '+91 98765 43210',
      location: 'Bangalore, India', linkedin: 'https://linkedin.com/in/demo', github: 'https://github.com/demo',
      summary: 'Passionate full-stack developer with 2+ years experience building scalable web apps.',
    },
    education:      [{ institution: 'IIT Bombay', degree: 'B.Tech', field: 'Computer Science', startYear: '2019', endYear: '2023', grade: '8.7 CGPA' }],
    experience:     [{ company: 'StartupXYZ', role: 'Software Engineer', startDate: 'Jul 2023', endDate: '', current: true, description: 'Built React frontend and Node.js APIs serving 50k+ users.' }],
    skills:         ['JavaScript','TypeScript','React.js','Node.js','MongoDB','Express.js','PostgreSQL','Docker','AWS'],
    projects:       [{ name: 'E-Commerce Platform', description: 'Full-stack store with cart, payments, and admin panel.', techStack: 'React, Node.js, MongoDB, Stripe', link: 'https://github.com/demo/ecom' }],
    certifications: [{ name: 'AWS Solutions Architect', issuer: 'Amazon', year: '2023' }],
  });
  console.log('✓ Created demo resume');

  // Community posts by premUser
  const posts = [
    { company:'Google',    role:'SDE L3',         difficulty:'Hard',   outcome:'Selected', description:'5 rounds: 2 DSA (trees/DP), 1 system design (URL shortener), 1 Googleyness, 1 hiring committee. Tip: think out loud, always discuss trade-offs before coding. Offers arrived in ~1 week.', tags:['DSA','System Design','Googleyness'] },
    { company:'Amazon',    role:'SDE-2',           difficulty:'Medium', outcome:'Selected', description:'Strong LP focus. Prepare STAR stories for all 16 Leadership Principles. Technical rounds: coding + LLD (parking lot) + system design (Amazon cart). Bar raiser round was toughest. Offer in 5 days.', tags:['Leadership Principles','LLD','STAR'] },
    { company:'Razorpay',  role:'Backend Engineer',difficulty:'Medium', outcome:'Selected', description:'3 rounds. Take-home: build a payment REST API in Node.js. Code review of that + architecture discussion. Final: system design (payment processing at scale). Very collaborative interviewers. 2-week process.', tags:['Node.js','Payments','System Design'] },
    { company:'Microsoft', role:'SDE-2',           difficulty:'Hard',   outcome:'Rejected', description:'4 rounds same day. Coding on shared VS Code — graph traversal, interval problems. System design: OneDrive sync. "As Appropriate" round with director was very evaluative. Rejected at final stage. Feedback: deepen system design knowledge.', tags:['DSA','System Design','AA Round'] },
    { company:'Swiggy',    role:'Senior SDE',      difficulty:'Medium', outcome:'Pending',  description:'2 telephonic + 1 HackerEarth assessment (3 problems, 90 min). Interviewer gave hints when stuck. Still awaiting decision after 2 weeks.', tags:['HackerEarth','Telephonic'] },
  ];
  await Post.create(posts.map(p => ({ ...p, author: premUser._id, authorName: premUser.name, likes: [freeUser._id] })));
  console.log('✓ Created 5 community posts');

  console.log('\n🎉 Seeding complete!\n');
  console.log('Demo accounts:');
  console.log('  📧 demo@jobnity.com    / demo1234  (Free plan)');
  console.log('  📧 premium@jobnity.com / demo1234  (Premium plan)');
  process.exit(0);
}

main().catch(err => { console.error(err); process.exit(1); });
