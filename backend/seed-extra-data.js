/**
 * One-off script to seed extra demo data (testimonials, scholarships, funding,
 * freelancing, experiences, credits) on top of the base users/projects/events/pods
 * that server.js already seeds on first boot.
 *
 * Usage: node seed-extra-data.js
 * Reads MONGODB_URI from backend/.env (same as server.js).
 */
require('dotenv').config();
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error('MONGODB_URI is not set (check backend/.env)');
  process.exit(1);
}

// Schemas mirrored from server.js so this writes to the same collections.
const userSchema = new mongoose.Schema({}, { strict: false });
const User = mongoose.model('User', userSchema, 'users');

const testimonialSchema = new mongoose.Schema({
  fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  toUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fromUserName: String,
  toUserName: String,
  fromUserRole: String,
  toUserRole: String,
  title: String,
  content: String,
  rating: Number,
  category: String,
  isPublic: { type: Boolean, default: true },
  isApproved: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});
const Testimonial = mongoose.model('Testimonial', testimonialSchema);

const scholarshipSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  amount: Number,
  reason: String,
  status: { type: String, default: 'pending' },
  appliedAt: { type: Date, default: Date.now },
});
const Scholarship = mongoose.model('Scholarship', scholarshipSchema);

const fundingRequestSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  amountNeeded: Number,
  reason: String,
  fulfilledAmount: { type: Number, default: 0 },
  status: { type: String, default: 'open' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});
const FundingRequest = mongoose.model('FundingRequest', fundingRequestSchema);

const fundingContributionSchema = new mongoose.Schema({
  request: { type: mongoose.Schema.Types.ObjectId, ref: 'FundingRequest' },
  alumni: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  amount: Number,
  createdAt: { type: Date, default: Date.now },
});
const FundingContribution = mongoose.model('FundingContribution', fundingContributionSchema);

const freelancerProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  title: String,
  description: String,
  skills: [String],
  hourlyRate: Number,
  experience: String,
  availability: String,
  responseTime: String,
  languages: [String],
  timezone: String,
  completedProjects: Number,
  totalEarnings: Number,
  rating: Number,
  education: String,
  location: String,
  certifications: [String],
  status: { type: String, default: 'active' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});
const FreelancerProfile = mongoose.model('FreelancerProfile', freelancerProfileSchema);

const freelanceProjectSchema = new mongoose.Schema({
  title: String,
  description: String,
  client: String,
  freelancer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  budget: Number,
  status: { type: String, default: 'pending' },
  startDate: Date,
  deadline: Date,
  category: String,
  createdAt: { type: Date, default: Date.now },
});
const FreelanceProject = mongoose.model('FreelanceProject', freelanceProjectSchema);

const experienceSchema = new mongoose.Schema({
  title: String,
  category: String,
  company: String,
  position: String,
  experience: String,
  challenges: String,
  learnings: String,
  advice: String,
  rating: Number,
  location: String,
  duration: String,
  skills: [String],
  tags: [String],
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  authorName: String,
  authorEmail: String,
  authorRole: String,
  views: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});
const Experience = mongoose.model('Experience', experienceSchema);

const creditsSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true },
  totalCredits: { type: Number, default: 0 },
  availableCredits: { type: Number, default: 0 },
  redeemedCredits: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  lastUpdated: { type: Date, default: Date.now },
}, { timestamps: true });
const Credits = mongoose.model('Credits', creditsSchema);

async function run() {
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  console.log('Connected to MongoDB for seeding.');

  const admin = await User.findOne({ email: 'admin@test.com' });
  const alumni1 = await User.findOne({ email: 'alumni@test.com' });
  const alumni2 = await User.findOne({ email: 'sarah@alumni.com' });
  const alumni3 = await User.findOne({ email: 'mike@alumni.com' });
  const student1 = await User.findOne({ email: 'student@test.com' });
  const student2 = await User.findOne({ email: 'emily@student.com' });

  if (!admin || !alumni1 || !student1) {
    console.error('Base users not found. Start the backend once first so it seeds admin/alumni/student, then re-run this script.');
    process.exit(1);
  }

  const alumniUsers = [alumni1, alumni2, alumni3].filter(Boolean);
  const studentUsers = [student1, student2].filter(Boolean);

  // ---- Testimonials ----
  if ((await Testimonial.countDocuments()) === 0) {
    const testimonialData = [
      {
        fromUser: student1._id, toUser: alumni1._id,
        fromUserName: `${student1.firstName} ${student1.lastName}`, toUserName: `${alumni1.firstName} ${alumni1.lastName}`,
        fromUserRole: 'student', toUserRole: 'alumni',
        title: 'Incredible mentor', content: 'Helped me land my first internship with great interview prep.',
        rating: 5, category: 'mentorship', isApproved: true,
      },
      {
        fromUser: alumni1._id, toUser: student1._id,
        fromUserName: `${alumni1.firstName} ${alumni1.lastName}`, toUserName: `${student1.firstName} ${student1.lastName}`,
        fromUserRole: 'alumni', toUserRole: 'student',
        title: 'Sharp and dependable', content: 'Delivered great work on our project collaboration, highly recommended.',
        rating: 5, category: 'collaboration', isApproved: true,
      },
      {
        fromUser: studentUsers[1] ? studentUsers[1]._id : student1._id,
        toUser: alumniUsers[1] ? alumniUsers[1]._id : alumni1._id,
        fromUserName: studentUsers[1] ? `${studentUsers[1].firstName} ${studentUsers[1].lastName}` : `${student1.firstName} ${student1.lastName}`,
        toUserName: alumniUsers[1] ? `${alumniUsers[1].firstName} ${alumniUsers[1].lastName}` : `${alumni1.firstName} ${alumni1.lastName}`,
        fromUserRole: 'student', toUserRole: 'alumni',
        title: 'Great career advice', content: 'Gave me clear direction on which skills to focus on for placements.',
        rating: 4, category: 'professional', isApproved: false,
      },
    ];
    await Testimonial.insertMany(testimonialData);
    console.log(`Seeded ${testimonialData.length} testimonials.`);
  } else {
    console.log('Testimonials already exist, skipping.');
  }

  // ---- Scholarships ----
  if ((await Scholarship.countDocuments()) === 0) {
    const scholarshipData = studentUsers.map((s, i) => ({
      student: s._id,
      amount: 500 + i * 250,
      reason: 'Tuition support for final year project expenses.',
      status: i === 0 ? 'pending' : 'approved',
    }));
    await Scholarship.insertMany(scholarshipData);
    console.log(`Seeded ${scholarshipData.length} scholarships.`);
  } else {
    console.log('Scholarships already exist, skipping.');
  }

  // ---- Funding requests + a contribution ----
  if ((await FundingRequest.countDocuments()) === 0) {
    const request = await FundingRequest.create({
      student: student1._id,
      amountNeeded: 2000,
      reason: 'Laptop upgrade needed to complete capstone project.',
      fulfilledAmount: 500,
      status: 'open',
    });
    await FundingContribution.create({
      request: request._id,
      alumni: alumni1._id,
      student: student1._id,
      amount: 500,
    });
    console.log('Seeded 1 funding request with 1 contribution.');
  } else {
    console.log('Funding requests already exist, skipping.');
  }

  // ---- Freelancer profiles + a project ----
  if ((await FreelancerProfile.countDocuments()) === 0) {
    const profileData = alumniUsers.map((a) => ({
      user: a._id,
      title: 'Full-Stack Developer',
      description: 'Available for short-term contract work in React and Node.js.',
      skills: ['React', 'Node.js', 'MongoDB'],
      hourlyRate: 35,
      experience: '5+ years',
      availability: 'Part-time',
      responseTime: 'Within 24 hours',
      languages: ['English'],
      timezone: 'IST',
      completedProjects: 3,
      totalEarnings: 1200,
      rating: 4.5,
      location: 'Remote',
      status: 'active',
    }));
    await FreelancerProfile.insertMany(profileData);

    await FreelanceProject.create({
      title: 'Portfolio Website Revamp',
      description: 'Redesign and rebuild a personal portfolio site.',
      client: 'External Client',
      freelancer: alumniUsers[0]._id,
      budget: 400,
      status: 'in_progress',
      startDate: new Date(),
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      category: 'Web Development',
    });
    console.log(`Seeded ${profileData.length} freelancer profiles and 1 freelance project.`);
  } else {
    console.log('Freelancer profiles already exist, skipping.');
  }

  // ---- Experiences ----
  if ((await Experience.countDocuments()) === 0) {
    const experienceData = alumniUsers.map((a, i) => ({
      title: i === 0 ? 'From Intern to Senior Developer' : 'Breaking into Tech',
      category: 'fulltime',
      company: a.company || 'Tech Corp',
      position: a.position || 'Software Engineer',
      experience: 'Started as an intern and grew into a full-time engineering role through consistent learning and mentorship.',
      challenges: 'Balancing coursework with real production deadlines early on.',
      learnings: 'Clear communication matters as much as technical skill.',
      advice: 'Build projects, ask questions early, and find a mentor.',
      rating: 5,
      location: a.location || 'Remote',
      duration: '2 years',
      skills: a.skills && a.skills.length ? a.skills : ['JavaScript', 'React'],
      tags: ['career-growth', 'mentorship'],
      author: a._id,
      authorName: `${a.firstName} ${a.lastName}`,
      authorEmail: a.email,
      authorRole: 'alumni',
    }));
    await Experience.insertMany(experienceData);
    console.log(`Seeded ${experienceData.length} experiences.`);
  } else {
    console.log('Experiences already exist, skipping.');
  }

  // ---- Credits for alumni ----
  for (const a of alumniUsers) {
    const existing = await Credits.findOne({ user: a._id });
    if (!existing) {
      await Credits.create({
        user: a._id,
        totalCredits: 150,
        availableCredits: 120,
        redeemedCredits: 30,
        level: 2,
      });
      console.log(`Seeded credits for ${a.email}.`);
    }
  }

  console.log('\nSeeding complete.');
  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
