require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "*",
    methods: ["GET", "POST"]
  }
});
const PORT = process.env.PORT || 5002;
const JWT_SECRET = process.env.JWT_SECRET || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY2NTQ0YzcyN2E1NzZhOTI2ZTVjYjU0NCIsInJvbGUiOiJtYW5hZ2VyIiwiaWF0IjoxNzE2ODMwMjcxLCJleHAiOjE3MTY4MzM4NzF9.bmRE5vnASnjXjd_0jYzYpbO968mMe12ljdAWJr9B5qk';

// Middleware
app.use(cors());
app.use(express.json());
// Email transporter (configure SMTP via environment variables)
const mailTransporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: process.env.SMTP_USER && process.env.SMTP_PASS ? {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  } : undefined,
});


// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI;


const fs = require('fs');
const path = require("path");

// Remove in-memory storage - force MongoDB usage

// Connect to MongoDB - required for operation
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 10000, // Increased timeout
})
.then(async () => {
  console.log('MongoDB connected successfully');
  
  // Create test users for development
  try {
    const existingAdmin = await User.findOne({ email: 'admin@test.com' });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await User.create({
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@test.com',
        password: hashedPassword,
        role: 'admin',
        status: 'active'
      });
      console.log('Test admin user created: admin@test.com / admin123');
    }

    const existingAlumni = await User.findOne({ email: 'alumni@test.com' });
    if (!existingAlumni) {
      const hashedPassword = await bcrypt.hash('alumni123', 10);
      await User.create({
        firstName: 'John',
        lastName: 'Doe',
        email: 'alumni@test.com',
        password: hashedPassword,
        role: 'alumni',
        status: 'active',
        company: 'Tech Corp',
        position: 'Senior Developer',
        batch: '2020',
        skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
        linkedin: 'https://linkedin.com/in/johndoe',
        github: 'https://github.com/johndoe'
      });
      console.log('Test alumni user created: alumni@test.com / alumni123');
    }

    const existingStudent = await User.findOne({ email: 'student@test.com' });
    if (!existingStudent) {
      const hashedPassword = await bcrypt.hash('student123', 10);
      await User.create({
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'student@test.com',
        password: hashedPassword,
        role: 'student',
        status: 'active',
        batch: '2024',
        major: 'Computer Science',
        gpa: '3.8',
        skills: ['Python', 'Java', 'React'],
        interests: ['Web Development', 'Machine Learning', 'Data Science']
      });
      console.log('Test student user created: student@test.com / student123');
    }

    // Create additional sample users
    const sampleUsers = [
      {
        firstName: 'Sarah',
        lastName: 'Wilson',
        email: 'sarah@alumni.com',
        password: await bcrypt.hash('password123', 10),
        role: 'alumni',
        status: 'active',
        company: 'Google',
        position: 'Software Engineer',
        batch: '2019',
        skills: ['Python', 'Machine Learning', 'TensorFlow', 'AWS'],
        linkedin: 'https://linkedin.com/in/sarahwilson',
        github: 'https://github.com/sarahwilson'
      },
      {
        firstName: 'Mike',
        lastName: 'Johnson',
        email: 'mike@alumni.com',
        password: await bcrypt.hash('password123', 10),
        role: 'alumni',
        status: 'active',
        company: 'Microsoft',
        position: 'Senior Developer',
        batch: '2018',
        skills: ['C#', '.NET', 'Azure', 'SQL Server'],
        linkedin: 'https://linkedin.com/in/mikejohnson',
        github: 'https://github.com/mikejohnson'
      },
      {
        firstName: 'Emily',
        lastName: 'Davis',
        email: 'emily@student.com',
        password: await bcrypt.hash('password123', 10),
        role: 'student',
        status: 'active',
        batch: '2025',
        major: 'Data Science',
        gpa: '3.9',
        skills: ['Python', 'R', 'SQL', 'Tableau'],
        interests: ['Data Analysis', 'Statistics', 'Visualization']
      }
    ];

    for (const userData of sampleUsers) {
      const existingUser = await User.findOne({ email: userData.email });
      if (!existingUser) {
        await User.create(userData);
        console.log(`Sample user created: ${userData.email}`);
      }
    }

    // Fetch alumni users for sample data (used by projects and pods)
    const alumniUsers = await User.find({ role: 'alumni' });

    // Create sample projects
    const existingProjects = await Project.countDocuments();
    if (existingProjects === 0) {
      const sampleProjects = [
        {
          title: 'E-commerce Website Development',
          description: 'Build a modern e-commerce platform using React and Node.js',
          requirements: 'Experience with React, Node.js, MongoDB, and payment integration',
          skills: ['React', 'Node.js', 'MongoDB', 'Stripe API'],
          duration: '3 months',
          budget: 5000,
          deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
          maxParticipants: 2,
          category: 'Web Development',
          status: 'active',
          createdBy: alumniUsers[0]?._id
        },
        {
          title: 'Mobile App for Campus Events',
          description: 'Develop a mobile application for managing campus events and notifications',
          requirements: 'React Native, Firebase, and mobile UI/UX design experience',
          skills: ['React Native', 'Firebase', 'JavaScript', 'Mobile Design'],
          duration: '2 months',
          budget: 3000,
          deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
          maxParticipants: 1,
          category: 'Mobile Development',
          status: 'active',
          createdBy: alumniUsers[1]?._id
        },
        {
          title: 'Data Analytics Dashboard',
          description: 'Create an interactive dashboard for analyzing student performance data',
          requirements: 'Python, data visualization libraries, and statistical analysis skills',
          skills: ['Python', 'Pandas', 'Matplotlib', 'Seaborn', 'Statistics'],
          duration: '1.5 months',
          budget: 2500,
          deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days from now
          maxParticipants: 1,
          category: 'Data Science',
          status: 'active',
          createdBy: alumniUsers[0]?._id
        }
      ];

      for (const projectData of sampleProjects) {
        if (projectData.createdBy) {
          await Project.create(projectData);
        }
      }
      console.log('Sample projects created');
    }

    // Create sample project applications
    const existingApplications = await ProjectApplication.countDocuments();
    if (existingApplications === 0) {
      const studentUsers = await User.find({ role: 'student' });
      const projects = await Project.find({ status: 'active' });
      
      if (studentUsers.length > 0 && projects.length > 0) {
        const sampleApplications = [
          {
            project: projects[0]._id,
            student: studentUsers[0]._id,
            coverLetter: 'I am very interested in this e-commerce project. I have 2 years of experience with React and Node.js, and I have worked on similar projects before.',
            status: 'approved'
          },
          {
            project: projects[1]._id,
            student: studentUsers[0]._id,
            coverLetter: 'I have experience with React Native and mobile app development. I would love to work on this campus events app.',
            status: 'pending'
          },
          {
            project: projects[2]._id,
            student: studentUsers[0]._id,
            coverLetter: 'I have strong Python skills and experience with data visualization. I am excited about this analytics dashboard project.',
            status: 'rejected'
          }
        ];

        for (const appData of sampleApplications) {
          await ProjectApplication.create(appData);
        }
      }
      console.log('Sample applications created');
    }

    // Create sample events
    const existingEvents = await Event.countDocuments();
    if (existingEvents === 0) {
      const sampleEvents = [
        {
          title: 'Tech Career Workshop',
          description: 'Learn about career opportunities in technology and how to prepare for interviews',
          date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
          location: 'Main Campus - Room 101',
          targetBatch: '2024,2025',
          maxParticipants: 50,
          participants: 0,
          status: 'upcoming'
        },
        {
          title: 'Alumni Networking Event',
          description: 'Connect with successful alumni and build professional relationships',
          date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
          location: 'Alumni Center',
          targetBatch: 'All',
          maxParticipants: 100,
          participants: 0,
          status: 'upcoming'
        },
        {
          title: 'Startup Pitch Competition',
          description: 'Present your innovative ideas and compete for funding opportunities',
          date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
          location: 'Innovation Hub',
          targetBatch: '2023,2024,2025',
          maxParticipants: 20,
          participants: 0,
          status: 'upcoming'
        }
      ];

      for (const eventData of sampleEvents) {
        await Event.create(eventData);
      }
      console.log('Sample events created');
    }

    // Create default badges
    const existingBadges = await Badge.countDocuments();
    if (existingBadges === 0) {
      const defaultBadges = [
        {
          name: 'Profile Master',
          description: 'Complete your profile with all information',
          icon: 'profile',
          rarity: 'common',
          credits: 50,
          requirements: { profileComplete: true }
        },
        {
          name: 'Project Creator',
          description: 'Create your first project',
          icon: 'project',
          rarity: 'uncommon',
          credits: 100,
          requirements: { projectsCreated: 1 }
        },
        {
          name: 'Project Master',
          description: 'Create 5 or more projects',
          icon: 'project',
          rarity: 'rare',
          credits: 200,
          requirements: { projectsCreated: 5 }
        },
        {
          name: 'Pod Leader',
          description: 'Create your first skill exchange pod',
          icon: 'pod',
          rarity: 'uncommon',
          credits: 75,
          requirements: { podsCreated: 1 }
        },
        {
          name: 'Social Butterfly',
          description: 'Join 3 or more pods',
          icon: 'pod',
          rarity: 'common',
          credits: 90,
          requirements: { podsJoined: 3 }
        },
        {
          name: 'Mentor Ready',
          description: 'Have a complete profile and be active in the community',
          icon: 'mentor',
          rarity: 'epic',
          credits: 300,
          requirements: { profileComplete: true, activeInCommunity: true }
        }
      ];

      for (const badgeData of defaultBadges) {
        await Badge.create(badgeData);
      }
      console.log('Default badges created');
    }

    // Create sample pods (skill exchange groups)
    const existingPods = await Pod.countDocuments();
    if (existingPods === 0) {
      const samplePods = [
        {
          name: 'Web Development Masters',
          description: 'Advanced web development techniques and modern frameworks',
          skills: ['React', 'Node.js', 'TypeScript', 'GraphQL'],
          maxMembers: 8,
          members: alumniUsers.slice(0, 3).map(user => user._id),
          status: 'active',
          createdBy: alumniUsers[0]?._id
        },
        {
          name: 'Data Science Enthusiasts',
          description: 'Machine learning, data analysis, and AI applications',
          skills: ['Python', 'Machine Learning', 'TensorFlow', 'Pandas'],
          maxMembers: 6,
          members: alumniUsers.slice(1, 2).map(user => user._id),
          status: 'active',
          createdBy: alumniUsers[1]?._id
        },
        {
          name: 'Mobile App Developers',
          description: 'Cross-platform mobile development and app store optimization',
          skills: ['React Native', 'Flutter', 'iOS', 'Android'],
          maxMembers: 5,
          members: [],
          status: 'active',
          createdBy: alumniUsers[0]?._id
        }
      ];

      for (const podData of samplePods) {
        if (podData.createdBy) {
          await Pod.create(podData);
        }
      }
      console.log('Sample pods created');
    }

  } catch (error) {
    console.log('Error creating test data:', error.message);
  }
})
.catch((err) => {
  console.error('MongoDB connection failed:', err);
  process.exit(1); // Exit if MongoDB connection fails
});

// Connection Request Schema
const ConnectionRequestSchema = new mongoose.Schema({
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  target: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
  message: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Connection Schema
const ConnectionSchema = new mongoose.Schema({
  user1: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  user2: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['connected', 'blocked'], default: 'connected' },
  createdAt: { type: Date, default: Date.now }
});

// Notification Schema
const NotificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  data: { type: mongoose.Schema.Types.Mixed, default: {} },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

// Mentor Question Schema
const MentorQuestionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  question: { type: String, required: true },
  answer: { type: String, default: '' },
  confidence: { type: Number, default: 0 },
  needsEscalation: { type: Boolean, default: false },
  escalatedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  suggestedAlumni: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  status: { type: String, enum: ['pending', 'answered', 'escalated'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

// Create models
const ConnectionRequest = mongoose.model('ConnectionRequest', ConnectionRequestSchema);
const Connection = mongoose.model('Connection', ConnectionSchema);
const Notification = mongoose.model('Notification', NotificationSchema);
const MentorQuestion = mongoose.model('MentorQuestion', MentorQuestionSchema);

// User Schema
const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'alumni', 'student'], required: true },
  phone: String,
  batch: String,
  major: String,
  gpa: String,
  company: String,
  position: String,
  skills: [String],
  interests: [String],
  linkedin: String,
  github: String,
  bio: String,
  location: String,
  status: { type: String, enum: ['active', 'inactive', 'blocked'], default: 'active' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Event Schema
const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  date: { type: Date, required: true },
  location: String,
  targetBatch: String,
  maxParticipants: Number,
  participants: { type: Number, default: 0 },
  status: { type: String, enum: ['upcoming', 'ongoing', 'completed', 'cancelled'], default: 'upcoming' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Event = mongoose.model('Event', eventSchema);

// Project Schema
const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  requirements: String,
  skills: [String],
  duration: String,
  budget: { type: Number, required: true },
  deadline: { type: Date, required: true },
  maxParticipants: { type: Number, default: 1 },
  category: { type: String, required: true },
  status: { type: String, enum: ['active', 'completed', 'cancelled'], default: 'active' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  applications: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ProjectApplication' }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Project = mongoose.model('Project', projectSchema);

// Project Application Schema
const projectApplicationSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  coverLetter: String,
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  appliedAt: { type: Date, default: Date.now }
});

const ProjectApplication = mongoose.model('ProjectApplication', projectApplicationSchema);

// Project Progress Schema (student updates with optional image)
const projectProgressSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, default: '' },
  imageUrl: { type: String },
  createdAt: { type: Date, default: Date.now }
});
const ProjectProgress = mongoose.model('ProjectProgress', projectProgressSchema);

// Scholarship Schema
const scholarshipSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  reason: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  appliedAt: { type: Date, default: Date.now },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewedAt: Date
});

const Scholarship = mongoose.model('Scholarship', scholarshipSchema);

// Alumni Contribution Schema
const alumniContributionSchema = new mongoose.Schema({
  alumni: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  purpose: String,
  status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
  contributedAt: { type: Date, default: Date.now }
});

const AlumniContribution = mongoose.model('AlumniContribution', alumniContributionSchema);

// Funding Request Schema (Student requests for funding)
const fundingRequestSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amountNeeded: { type: Number, required: true },
  reason: { type: String, required: true },
  fulfilledAmount: { type: Number, default: 0 },
  status: { type: String, enum: ['open', 'funded', 'closed'], default: 'open' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const FundingRequest = mongoose.model('FundingRequest', fundingRequestSchema);

// Funding Contribution Schema (Alumni contributions to a request)
const fundingContributionSchema = new mongoose.Schema({
  request: { type: mongoose.Schema.Types.ObjectId, ref: 'FundingRequest', required: true },
  alumni: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
});

const FundingContribution = mongoose.model('FundingContribution', fundingContributionSchema);

// Stripe setup
const Stripe = require('stripe');
const stripe = Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_123');

// Freelancer Profile Schema
const freelancerProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // Core
  title: String,
  description: String,
  skills: [String],
  hourlyRate: { type: Number, default: 0 },
  experience: String,
  availability: String,
  responseTime: String,
  languages: [String],
  timezone: String,
  // Metrics
  completedProjects: { type: Number, default: 0 },
  totalEarnings: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  // Misc
  education: String,
  location: String,
  certifications: [String],
  portfolio: [
    {
      title: String,
      description: String,
      url: String,
    }
  ],
  // Status
  status: { type: String, enum: ['pending', 'active', 'inactive'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const FreelancerProfile = mongoose.model('FreelancerProfile', freelancerProfileSchema);

// Freelance Project Schema
const freelanceProjectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  client: String,
  freelancer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  budget: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'in_progress', 'completed', 'cancelled'], default: 'pending' },
  startDate: Date,
  deadline: Date,
  category: String,
  createdAt: { type: Date, default: Date.now }
});

const FreelanceProject = mongoose.model('FreelanceProject', freelanceProjectSchema);

// Pod Schema (Skill Exchange Groups)
const podSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  skills: [String],
  maxMembers: { type: Number, default: 10 },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  status: { type: String, enum: ['active', 'inactive', 'full'], default: 'active' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // Associated group chat for this pod
  chat: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Pod = mongoose.model('Pod', podSchema);

// Mentorship Schema (Alumni mentors specific students; optional pod association)
const mentorshipSchema = new mongoose.Schema({
  mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pod: { type: mongoose.Schema.Types.ObjectId, ref: 'Pod' },
  createdAt: { type: Date, default: Date.now },
});
mentorshipSchema.index({ mentor: 1, student: 1 }, { unique: true });
const Mentorship = mongoose.model('Mentorship', mentorshipSchema);

// Mentor settings (per-mentor overrides)
const mentorSettingsSchema = new mongoose.Schema({
  mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, required: true },
  menteeLimit: { type: Number, default: 5 },
});
const MentorSettings = mongoose.model('MentorSettings', mentorSettingsSchema);

// Mentorship Requests (student -> alumni)
const mentorshipRequestSchema = new mongoose.Schema({
  alumni: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String },
  status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
});
mentorshipRequestSchema.index({ alumni: 1, student: 1 }, { unique: true });
const MentorshipRequest = mongoose.model('MentorshipRequest', mentorshipRequestSchema);

// Credits Schema
const creditsSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  totalCredits: { type: Number, default: 0 },
  availableCredits: { type: Number, default: 0 },
  redeemedCredits: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true });

const Credits = mongoose.model('Credits', creditsSchema);

// Badges Schema
const badgeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  icon: { type: String, required: true },
  rarity: { type: String, enum: ['common', 'uncommon', 'rare', 'epic', 'legendary'], default: 'common' },
  credits: { type: Number, default: 0 },
  requirements: { type: Object, default: {} }, // Store requirements for earning the badge
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const Badge = mongoose.model('Badge', badgeSchema);

// User Badges Schema (junction table for user-badge relationships)
const userBadgeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  badge: { type: mongoose.Schema.Types.ObjectId, ref: 'Badge', required: true },
  earnedDate: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

userBadgeSchema.index({ user: 1, badge: 1 }, { unique: true });
const UserBadge = mongoose.model('UserBadge', userBadgeSchema);

// Credit Transactions Schema
const creditTransactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['earned', 'redeemed', 'awarded', 'penalty'], required: true },
  amount: { type: Number, required: true },
  description: { type: String, required: true },
  category: { type: String, enum: ['profile', 'project', 'pod', 'event', 'mentoring', 'redemption', 'award'], required: true },
  source: { type: String }, // e.g., 'project_creation', 'profile_completion'
  sourceId: { type: mongoose.Schema.Types.ObjectId }, // ID of the source (project, pod, etc.)
  isProcessed: { type: Boolean, default: true }
}, { timestamps: true });

const CreditTransaction = mongoose.model('CreditTransaction', creditTransactionSchema);

// Event Registration Schema
const eventRegistrationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  registeredAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['registered', 'cancelled'], default: 'registered' }
}, { timestamps: true });

// Ensure one registration per user per event
eventRegistrationSchema.index({ user: 1, event: 1 }, { unique: true });
const EventRegistration = mongoose.model('EventRegistration', eventRegistrationSchema);

// Credits Service Functions
const CreditsService = {
  // Initialize credits for a new user
  async initializeUserCredits(userId) {
    try {
      const existingCredits = await Credits.findOne({ user: userId });
      if (!existingCredits) {
        await Credits.create({
          user: userId,
          totalCredits: 0,
          availableCredits: 0,
          redeemedCredits: 0,
          level: 1
        });
      }
    } catch (error) {
      console.error('Error initializing user credits:', error);
    }
  },

  // Award credits to a user
  async awardCredits(userId, amount, description, category, source = null, sourceId = null) {
    try {
      // Initialize credits if they don't exist
      await this.initializeUserCredits(userId);

      // Create transaction record
      const transaction = await CreditTransaction.create({
        user: userId,
        type: 'earned',
        amount: amount,
        description: description,
        category: category,
        source: source,
        sourceId: sourceId
      });

      // Update user's credits
      await Credits.findOneAndUpdate(
        { user: userId },
        {
          $inc: {
            totalCredits: amount,
            availableCredits: amount
          },
          $set: { lastUpdated: new Date() }
        },
        { upsert: true }
      );

      // Check for badge eligibility
      await this.checkBadgeEligibility(userId);

      return transaction;
    } catch (error) {
      console.error('Error awarding credits:', error);
      throw error;
    }
  },

  // Check if user is eligible for any badges
  async checkBadgeEligibility(userId) {
    try {
      const user = await User.findById(userId);
      if (!user) return;

      const userCredits = await Credits.findOne({ user: userId });
      const projectsCreated = await Project.countDocuments({ createdBy: userId });
      const podsCreated = await Pod.countDocuments({ createdBy: userId });
      const podsJoined = await Pod.countDocuments({ members: userId });

      // Get all available badges
      const badges = await Badge.find({ isActive: true });

      for (const badge of badges) {
        const hasBadge = await UserBadge.findOne({ user: userId, badge: badge._id });
        if (hasBadge) continue;

        let isEligible = false;

        switch (badge.name) {
          case 'Profile Master':
            isEligible = !!(user.skills?.length > 0 && user.bio && user.linkedin && user.github);
            break;
          case 'Project Creator':
            isEligible = projectsCreated > 0;
            break;
          case 'Project Master':
            isEligible = projectsCreated >= 5;
            break;
          case 'Pod Leader':
            isEligible = podsCreated > 0;
            break;
          case 'Social Butterfly':
            isEligible = podsJoined >= 3;
            break;
          case 'Mentor Ready':
            isEligible = !!(user.skills?.length > 0 && user.bio && (projectsCreated > 0 || podsJoined > 0));
            break;
        }

        if (isEligible) {
          await UserBadge.create({
            user: userId,
            badge: badge._id,
            earnedDate: new Date()
          });

          // Award badge credits
          if (badge.credits > 0) {
            await this.awardCredits(
              userId,
              badge.credits,
              `Badge earned: ${badge.name}`,
              'award',
              'badge_earned',
              badge._id
            );
          }
        }
      }
    } catch (error) {
      console.error('Error checking badge eligibility:', error);
    }
  },

  // Recalculate user credits based on current activity
  async recalculateUserCredits(userId) {
    try {
      const user = await User.findById(userId);
      if (!user) return;

      let totalCredits = 0;

      // Profile completion credits
      if (user.skills && user.skills.length > 0) totalCredits += 50;
      if (user.bio) totalCredits += 25;
      if (user.linkedin) totalCredits += 25;
      if (user.github) totalCredits += 25;

      // Project credits
      const projectsCreated = await Project.countDocuments({ createdBy: userId });
      totalCredits += projectsCreated * 100;

      // Pod credits
      const podsCreated = await Pod.countDocuments({ createdBy: userId });
      const podsJoined = await Pod.countDocuments({ members: userId });
      totalCredits += podsCreated * 75;
      totalCredits += podsJoined * 30;

      // Update credits
      await Credits.findOneAndUpdate(
        { user: userId },
        {
          totalCredits: totalCredits,
          availableCredits: totalCredits,
          lastUpdated: new Date()
        },
        { upsert: true }
      );

      // Check badges
      await this.checkBadgeEligibility(userId);
    } catch (error) {
      console.error('Error recalculating user credits:', error);
    }
  }
};

// Analytics Data Schema
const analyticsDataSchema = new mongoose.Schema({
  type: { type: String, required: true, enum: ['placement_trend', 'monthly_activity', 'company_distribution'] },
  year: { type: String }, // For placement trend
  month: { type: String }, // For monthly activity
  data: { type: mongoose.Schema.Types.Mixed, required: true }, // Flexible data storage
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const AnalyticsData = mongoose.model('AnalyticsData', analyticsDataSchema);

// Chat Schema
const chatSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
  messages: [{
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: mongoose.Schema.Types.Mixed, required: true }, // Can be string or encrypted object
    originalContent: { type: String }, // Store original content for email notifications
    isEncrypted: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    type: { type: String, enum: ['text', 'image', 'file'], default: 'text' }
  }],
  lastMessage: {
    content: String,
    timestamp: Date,
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Chat = mongoose.model('Chat', chatSchema);

// Pinned Chat Schema
const pinnedChatSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  chat: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat', required: true },
  pinnedAt: { type: Date, default: Date.now }
}, {
  unique: true,
  index: { user: 1, chat: 1 }
});

const PinnedChat = mongoose.model('PinnedChat', pinnedChatSchema);

// Blocked User Schema
const blockedUserSchema = new mongoose.Schema({
  blocker: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  blocked: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  blockedAt: { type: Date, default: Date.now }
}, {
  unique: true,
  index: { blocker: 1, blocked: 1 }
});

const BlockedUser = mongoose.model('BlockedUser', blockedUserSchema);

// Experience Schema
const experienceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { 
    type: String, 
    required: true,
    enum: ['internship', 'fulltime', 'freelance', 'startup', 'research', 'volunteer', 'other']
  },
  company: { type: String, required: true },
  position: { type: String, required: true },
  experience: { type: String, required: true },
  challenges: { type: String },
  learnings: { type: String },
  advice: { type: String },
  rating: { type: Number, min: 1, max: 5, default: 5 },
  location: { type: String },
  duration: { type: String },
  skills: [{ type: String }],
  tags: [{ type: String }],
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  authorName: { type: String, required: true },
  authorEmail: { type: String, required: true },
  authorRole: { type: String, required: true },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  views: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Experience = mongoose.model('Experience', experienceSchema);

// Testimonial Schema
const testimonialSchema = new mongoose.Schema({
  fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  toUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fromUserName: { type: String, required: true },
  toUserName: { type: String, required: true },
  fromUserRole: { type: String, required: true },
  toUserRole: { type: String, required: true },
  title: { type: String, required: true },
  content: { type: String, required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  category: { 
    type: String, 
    required: true,
    enum: ['mentorship', 'collaboration', 'project', 'general', 'professional', 'academic']
  },
  isPublic: { type: Boolean, default: true },
  isApproved: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Testimonial = mongoose.model('Testimonial', testimonialSchema);

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  console.log('Auth header:', authHeader);
  console.log('Token:', token);

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      console.log('JWT verification error:', err);
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    console.log('JWT verified successfully, user:', user);
    // Keep both `id` and `userId` populated - different routes read either one
    req.user = {
      id: user.userId,
      userId: user.userId,
      email: user.email,
      role: user.role
    };
    next();
  });
};

// Auth Routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    // Find user in MongoDB
    const user = await User.findOne({ email, role });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate JWT token
    const tokenPayload = { userId: user._id, email: user.email, role: user.role };
    console.log('JWT payload:', tokenPayload);
    console.log('JWT secret:', JWT_SECRET);
    
    const token = jwt.sign(
      tokenPayload,
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    console.log('Generated token:', token);

    // Return user data (without password) and token
    const userData = {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      status: user.status,
      company: user.company,
      position: user.position,
      batch: user.batch,
      skills: user.skills,
      linkedin: user.linkedin,
      github: user.github,
    };

    console.log('Login successful, returning user data:', userData);

    res.json({
      success: true,
      token,
      user: userData
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/signup', async (req, res) => {
  try {
    const { firstName, lastName, email, password, role, phone, batch, company, position, skills, linkedin, github } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user in MongoDB
    const user = await User.create({
          firstName,
          lastName,
          email,
          password: hashedPassword,
          role,
          phone,
          batch,
          company,
          position,
          skills: skills || [],
          linkedin,
          github,
          status: 'active'
        });

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Return user data (without password) and token
    const userData = {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      status: user.status,
      company: user.company,
      position: user.position,
      batch: user.batch,
      skills: user.skills,
      linkedin: user.linkedin,
      github: user.github,
    };

    res.status(201).json({
      success: true,
      token,
      user: userData
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Users API
app.get('/api/users', authenticateToken, async (req, res) => {
  try {
    const { search, role, status, batch, limit = 10, page = 1 } = req.query;
    
    let query = {};
    
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (role) query.role = role;
    if (batch) query.batch = batch;
    if (status) query.status = status;

    const users = await User.find(query)
      .select('-password')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      users,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new user (Admin only)
app.post('/api/users', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin role required.' });
    }

    const {
      firstName,
      lastName,
      email,
      password,
      role,
      status = 'active',
      company,
      position,
      batch,
      phone,
      major,
      gpa,
      interests,
      bio,
      location
    } = req.body;

    // Validate required fields
    if (!firstName || !lastName || !email || !password || !role) {
      return res.status(400).json({ message: 'Missing required fields: firstName, lastName, email, password, and role are required' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    // Validate password strength
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists. Please use a different email address.' });
    }

    // Hash password
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role,
      status,
      company,
      position,
      batch,
      phone,
      major,
      gpa,
      interests,
      bio,
      location
    });

    await newUser.save();

    // Return user without password
    const userResponse = { ...newUser.toObject() };
    delete userResponse.password;

    res.status(201).json({
      message: 'User created successfully',
      user: userResponse
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Bulk create users from data import
app.post('/api/users/bulk', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin role required.' });
    }

    const { users } = req.body;

    if (!Array.isArray(users) || users.length === 0) {
      return res.status(400).json({ message: 'Users array is required and cannot be empty' });
    }

    const results = {
      successful: [],
      failed: [],
      total: users.length
    };

    // Process each user
    for (let i = 0; i < users.length; i++) {
      const userData = users[i];
      
      try {
        // Validate required fields
        if (!userData.firstName || !userData.lastName || !userData.email || !userData.role) {
          throw new Error('Missing required fields: firstName, lastName, email, and role are required');
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(userData.email)) {
          throw new Error('Invalid email format');
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email: userData.email });
        if (existingUser) {
          throw new Error('User with this email already exists');
        }

        // Hash password (use default password if not provided)
        const password = userData.password || 'defaultPassword123';
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        const newUser = new User({
          firstName: userData.firstName,
          lastName: userData.lastName,
          email: userData.email,
          password: hashedPassword,
          role: userData.role,
          status: userData.status || 'active',
          company: userData.company || '',
          position: userData.position || '',
          batch: userData.batch || '',
          phone: userData.phone || '',
          major: userData.major || '',
          gpa: userData.gpa || '',
          interests: userData.interests || [],
          bio: userData.bio || '',
          location: userData.location || '',
          skills: userData.skills || [],
          linkedin: userData.linkedin || '',
          github: userData.github || ''
        });

        await newUser.save();

        // Return user without password
        const userResponse = { ...newUser.toObject() };
        delete userResponse.password;

        results.successful.push({
          index: i,
          user: userResponse
        });

      } catch (error) {
        results.failed.push({
          index: i,
          email: userData.email || 'unknown',
          error: error.message
        });
      }
    }

    res.status(201).json({
      message: `Bulk user creation completed: ${results.successful.length} successful, ${results.failed.length} failed`,
      results
    });

  } catch (error) {
    console.error('Bulk create users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    const user = await User.findByIdAndUpdate(id, updateData, { new: true }).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    const user = await User.findByIdAndDelete(id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.patch('/api/users/:id/toggle-status', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.status = user.status === 'active' ? 'blocked' : 'active';
    await user.save();

    res.json({
      success: true,
      user: {
        id: user._id,
        status: user.status
      }
    });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get current user profile
app.get('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const user = await User.findById(userId).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        status: user.status,
        company: user.company,
        position: user.position,
        batch: user.batch,
        skills: user.skills,
        linkedin: user.linkedin,
        github: user.github,
        phone: user.phone,
        bio: user.bio,
        location: user.location,
        major: user.major,
        gpa: user.gpa,
        interests: user.interests,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile (for current user)
app.put('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const updateData = req.body;

    // Remove fields that shouldn't be updated directly
    delete updateData.password;
    delete updateData.role;
    delete updateData.status;
    delete updateData.createdAt;

    // Add updatedAt timestamp
    updateData.updatedAt = new Date();

    // Get old user data for comparison
    const oldUser = await User.findById(userId).select('-password');

    const user = await User.findByIdAndUpdate(
      userId, 
      updateData, 
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check for profile completion credits
    if (user.skills && user.skills.length > 0 && (!oldUser.skills || oldUser.skills.length === 0)) {
      await CreditsService.awardCredits(
        userId,
        50,
        'Profile completion: Skills added',
        'profile',
        'profile_skills'
      );
    }

    if (user.bio && !oldUser.bio) {
      await CreditsService.awardCredits(
        userId,
        25,
        'Profile completion: Bio added',
        'profile',
        'profile_bio'
      );
    }

    if (user.linkedin && !oldUser.linkedin) {
      await CreditsService.awardCredits(
        userId,
        25,
        'Profile completion: LinkedIn added',
        'profile',
        'profile_linkedin'
      );
    }

    if (user.github && !oldUser.github) {
      await CreditsService.awardCredits(
        userId,
        25,
        'Profile completion: GitHub added',
        'profile',
        'profile_github'
      );
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        status: user.status,
        company: user.company,
        position: user.position,
        batch: user.batch,
        skills: user.skills,
        linkedin: user.linkedin,
        github: user.github,
        phone: user.phone,
        bio: user.bio,
        location: user.location,
        major: user.major,
        gpa: user.gpa,
        interests: user.interests,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Events API
app.get('/api/events', authenticateToken, async (req, res) => {
  try {
    const { search, status, limit = 10, page = 1 } = req.query;
    const userId = req.user.id;
    
    let query = {};
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const events = await Event.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    const total = await Event.countDocuments(query);

    // Get all user's registered events for same-day conflict checking
    const userRegistrations = await EventRegistration.find({
      user: userId,
      status: 'registered'
    }).populate('event');

    // Add registration counts and user registration status to each event
    const eventsWithRegistrationInfo = await Promise.all(
      events.map(async (evt) => {
        try {
        const registrationCount = await EventRegistration.countDocuments({ 
            event: evt._id, 
          status: 'registered' 
        });
        
        const userRegistration = await EventRegistration.findOne({ 
          user: userId, 
            event: evt._id,
          status: 'registered'
        });

          // Safe date handling
          const hasDate = !!evt.date;
          let hasSameDayConflict = false;
          let conflictingEvent = null;
          if (hasDate) {
            const eventDate = new Date(evt.date);
        const startOfDay = new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate());
        const endOfDay = new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate() + 1);
            const sameDay = userRegistrations.find(registration => {
              const regEvt = registration.event;
              if (!regEvt || !regEvt.date) return false;
              const registeredEventDate = new Date(regEvt.date);
          return registeredEventDate >= startOfDay && registeredEventDate < endOfDay;
        });
            hasSameDayConflict = !!sameDay && !userRegistration;
            conflictingEvent = sameDay ? sameDay.event?.title || null : null;
          }

          const max = Number.isFinite(Number(evt.maxParticipants)) ? Number(evt.maxParticipants) : Infinity;

        return {
            ...evt.toObject(),
          currentParticipants: registrationCount,
          isRegistered: !!userRegistration,
            isFull: registrationCount >= max && max !== Infinity,
            hasSameDayConflict,
            conflictingEvent
          };
        } catch (innerErr) {
          console.error('Error enriching event', evt?._id, innerErr);
          return {
            ...evt.toObject(),
            currentParticipants: 0,
            isRegistered: false,
            isFull: false,
            hasSameDayConflict: false,
            conflictingEvent: null
          };
        }
      })
    );

    res.json({
      success: true,
      events: eventsWithRegistrationInfo,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Credits API endpoints
app.get('/api/credits', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Initialize credits if they don't exist
    await CreditsService.initializeUserCredits(userId);
    
    // Get user's credits from database
    const userCredits = await Credits.findOne({ user: userId });
    
    if (!userCredits) {
      return res.status(404).json({ message: 'Credits not found' });
    }
    
    res.json({
      success: true,
      credits: userCredits.availableCredits,
      totalCredits: userCredits.totalCredits,
      redeemedCredits: userCredits.redeemedCredits,
      level: userCredits.level
    });
  } catch (error) {
    console.error('Get credits error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/credits/badges', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get all badges from database
    const allBadges = await Badge.find({ isActive: true });
    
    // Get user's earned badges
    const userBadges = await UserBadge.find({ user: userId }).populate('badge');
    
    // Create a map of earned badges for quick lookup
    const earnedBadgeIds = new Set(userBadges.map(ub => ub.badge._id.toString()));
    
    // Transform badges to include earned status
    const badgesWithStatus = allBadges.map(badge => ({
      _id: badge._id,
      name: badge.name,
      description: badge.description,
      icon: badge.icon,
      rarity: badge.rarity,
      credits: badge.credits,
      earned: earnedBadgeIds.has(badge._id.toString()),
      earnedDate: earnedBadgeIds.has(badge._id.toString()) 
        ? userBadges.find(ub => ub.badge._id.toString() === badge._id.toString())?.earnedDate 
        : null
    }));
    
    res.json({
      success: true,
      badges: badgesWithStatus
    });
  } catch (error) {
    console.error('Get badges error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/credits/transactions', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get user's credit transactions from database
    const transactions = await CreditTransaction.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(50); // Limit to last 50 transactions
    
    res.json({
      success: true,
      transactions: transactions
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Credits by month for charting (last 6 months)
app.get('/api/credits/by-month', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const start = new Date();
    start.setMonth(start.getMonth() - 5, 1);
    start.setHours(0,0,0,0);

    const data = await CreditTransaction.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId), createdAt: { $gte: start } } },
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, credits: { $sum: '$amount' } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Normalize to last 6 months
    const result = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const y = dt.getFullYear();
      const m = dt.getMonth() + 1;
      const found = data.find(d => d._id.year === y && d._id.month === m);
      result.push({ month: `${y}-${String(m).padStart(2,'0')}`, credits: found ? found.credits : 0 });
    }

    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Credits by month error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's registered events
app.get('/api/events/my-events', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Find user's registered events using EventRegistration model
    const registrations = await EventRegistration.find({
      user: userId,
      status: 'registered'
    }).populate('event').sort({ registeredAt: -1 });

    const events = registrations.map(registration => ({
      ...registration.event.toObject(),
      registeredAt: registration.registeredAt,
      registrationId: registration._id
    }));

    res.json({
      success: true,
      events
    });
  } catch (error) {
    console.error('Get my events error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/events', authenticateToken, async (req, res) => {
  try {
    const eventData = req.body;
    
    const event = await Event.create(eventData);
        res.status(201).json({
          success: true,
          event
        });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/events/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const event = await Event.findByIdAndUpdate(id, updateData, { new: true });
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({
      success: true,
      event
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/events/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findByIdAndDelete(id);
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/events/:id/register', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    console.log('=== EVENT REGISTRATION ATTEMPT ===');
    console.log('Event ID:', id);
    console.log('User ID:', userId);
    console.log('Event ID is valid ObjectId:', mongoose.Types.ObjectId.isValid(id));
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      console.log('ERROR: Invalid event ID');
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const event = await Event.findById(id);
    if (!event) {
      console.log('ERROR: Event not found');
      return res.status(404).json({ message: 'Event not found' });
    }

    console.log('Event found:', event.title, 'Date:', event.date, 'Max participants:', event.maxParticipants);

    // Check if user is already registered for this specific event
    const existingRegistration = await EventRegistration.findOne({ 
      user: userId, 
      event: id
    });

    console.log('Existing registration check:', existingRegistration);

    if (existingRegistration && existingRegistration.status === 'registered') {
      console.log('ERROR: User already registered for this event');
      return res.status(400).json({ message: 'You are already registered for this event' });
    }

    // Check if user is already registered for any event on the same day
    const eventDate = new Date(event.date);
    const startOfDay = new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate());
    const endOfDay = new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate() + 1);

    // Find all user's registered events (excluding the current event)
    const userRegistrations = await EventRegistration.find({
      user: userId,
      status: 'registered',
      event: { $ne: id }
    }).populate('event');

    // Check if any of the registered events are on the same day
    const sameDayRegistration = userRegistrations.find(registration => {
      const regEvt = registration.event;
      if (!regEvt || !regEvt.date) return false;
      const registeredEventDate = new Date(regEvt.date);
      return registeredEventDate >= startOfDay && registeredEventDate < endOfDay;
    });

    if (sameDayRegistration) {
      const conflictingEvent = sameDayRegistration.event;
      console.log('ERROR: Same day conflict with event:', conflictingEvent.title);
      return res.status(400).json({ 
        message: `You are already registered for "${conflictingEvent.title}" on the same day. You can only register for one event per day.` 
      });
    }

    // Check if event is full
    const currentRegistrations = await EventRegistration.countDocuments({ 
      event: id, 
      status: 'registered' 
    });

    console.log('Current registrations:', currentRegistrations, 'Max participants:', event.maxParticipants);

    if (currentRegistrations >= event.maxParticipants) {
      console.log('ERROR: Event is full');
      return res.status(400).json({ message: 'Event is full' });
    }

    // Create or update registration
    console.log('Creating/updating registration for user:', userId, 'event:', id);
    
    let registration;
    if (existingRegistration) {
      // Update existing registration to registered status
      existingRegistration.status = 'registered';
      existingRegistration.registeredAt = new Date();
      registration = await existingRegistration.save();
      console.log('Registration updated successfully:', registration._id);
    } else {
      // Create new registration
      registration = await EventRegistration.create({
        user: userId,
        event: id,
        status: 'registered'
      });
      console.log('Registration created successfully:', registration._id);
    }

    // Award credits for event registration
    try {
      await CreditsService.awardCredits(
        userId,
        25,
        `Event registration: ${event.title}`,
        'event',
        'event_registration',
        event._id
      );
      console.log('Credits awarded successfully');
    } catch (creditError) {
      console.error('Error awarding credits:', creditError);
      // Don't fail the registration if credits fail
    }

    console.log('SUCCESS: Registration completed');
    res.json({
      success: true,
      message: 'Successfully registered for event',
      registration
    });
  } catch (error) {
    console.error('=== REGISTRATION ERROR ===');
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    console.error('Full error:', error);
    
    if (error.code === 11000) {
      console.log('Duplicate key error - user already registered');
      return res.status(400).json({ message: 'You are already registered for this event' });
    }
    console.error('Register for event error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});
// Update event participation (mark attended/not-attended)
app.post('/api/events/:id/participation', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, attended } = req.body || {};
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'Invalid IDs' });
    }
    const registration = await EventRegistration.findOne({ user: userId, event: id });
    if (!registration) return res.status(404).json({ message: 'Registration not found' });
    registration.attended = !!attended;
    await registration.save();
    res.json({ success: true, registration });
  } catch (error) {
    console.error('Update participation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/events/:id/unregister', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Find user's registration
    const registration = await EventRegistration.findOne({ 
      user: userId, 
      event: id,
      status: 'registered'
    });

    if (!registration) {
      return res.status(400).json({ message: 'You are not registered for this event' });
    }

    // Update registration status to cancelled
    registration.status = 'cancelled';
    await registration.save();

    res.json({
      success: true,
      message: 'Successfully unregistered from event',
      registration
    });
  } catch (error) {
    console.error('Unregister from event error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Check if user is registered for an event
app.get('/api/events/:id/registration-status', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const registration = await EventRegistration.findOne({ 
      user: userId, 
      event: id,
      status: 'registered'
    });

    res.json({
      success: true,
      isRegistered: !!registration,
      registration: registration || null
    });
  } catch (error) {
    console.error('Check registration status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/events/:id/remind', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin role required.' });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Find registrants
    const registrations = await EventRegistration.find({ event: id, status: 'registered' })
      .populate('user', 'firstName lastName email');

    const recipientEmails = registrations
      .map(r => r.user?.email)
      .filter(Boolean);

    if (recipientEmails.length === 0) {
      return res.json({ success: true, message: 'No registered users to remind' });
    }

    const subject = `Reminder: ${event.title} on ${new Date(event.date).toLocaleString()}`;
    const text = `Hello,

This is a friendly reminder for the event "${event.title}" scheduled on ${new Date(event.date).toLocaleString()} at ${event.location || 'the specified venue'}.

Description: ${event.description || 'N/A'}

Thank you,
Admin Team`;

    // Send emails (best-effort)
    try {
      await mailTransporter.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER || 'no-reply@example.com',
        to: recipientEmails.join(','),
        subject,
        text,
      });
    } catch (mailError) {
      console.error('Email sending failed:', mailError);
      // Continue; don't block response
    }
    
    res.json({
      success: true,
      message: `Reminder processed for ${recipientEmails.length} registrants`
    });
  } catch (error) {
    console.error('Send reminder error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Analytics API
app.get('/api/analytics/platform-stats', authenticateToken, async (req, res) => {
      try {
        const totalUsers = await User.countDocuments();
        const totalAlumni = await User.countDocuments({ role: 'alumni' });
        const totalStudents = await User.countDocuments({ role: 'student' });
        const totalEvents = await Event.countDocuments();
    const activeProjects = await Project.countDocuments({ status: 'active' });
    const totalProjects = await Project.countDocuments();
    const placementRate = totalAlumni > 0 ? Math.round((totalAlumni / (totalAlumni + totalStudents)) * 100) : 0;
        
    const stats = {
          totalUsers,
          totalAlumni,
          totalStudents,
          totalEvents,
      activeProjects,
      totalProjects,
      placementRate
        };

    res.json({
      success: true,
      ...stats
    });
      } catch (error) {
    console.error('Get platform stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Placement trend analytics
app.get('/api/analytics/placement-trend', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin role required.' });
    }

    // Get placement data by year from user batch data
    const alumniByBatch = await User.aggregate([
      { $match: { role: 'alumni', batch: { $exists: true, $ne: null } } },
      { $group: { _id: '$batch', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    // Get students by batch
    const studentsByBatch = await User.aggregate([
      { $match: { role: 'student', batch: { $exists: true, $ne: null } } },
      { $group: { _id: '$batch', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    // Create trend data
    const trendData = [];
    const currentYear = new Date().getFullYear();
    
    for (let year = currentYear - 4; year <= currentYear; year++) {
      const alumniCount = alumniByBatch.find(item => item._id === year.toString())?.count || 0;
      const studentCount = studentsByBatch.find(item => item._id === year.toString())?.count || 0;
      const totalCount = alumniCount + studentCount;
      const rate = totalCount > 0 ? Math.round((alumniCount / totalCount) * 100) : 0;
      
      const yearData = {
        year: year.toString(),
        rate: rate,
        students: totalCount
      };
      
      trendData.push(yearData);
      
      // Store each year's data in database
      await AnalyticsData.findOneAndUpdate(
        { type: 'placement_trend', year: year.toString() },
        { 
          type: 'placement_trend', 
          year: year.toString(), 
          data: yearData,
          updatedAt: new Date()
        },
        { upsert: true, new: true }
      );
    }

    res.json({
      success: true,
      trendData
    });
  } catch (error) {
    console.error('Get placement trend error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Monthly activity analytics
app.get('/api/analytics/monthly-activity', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin role required.' });
    }

    const currentDate = new Date();
    const sixMonthsAgo = new Date(currentDate.getFullYear(), currentDate.getMonth() - 5, 1);
    
    // Get events by month
    const eventsByMonth = await Event.aggregate([
      { $match: { date: { $gte: sixMonthsAgo } } },
      { $group: { 
        _id: { 
          year: { $year: '$date' }, 
          month: { $month: '$date' } 
        }, 
        count: { $sum: 1 } 
      }},
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Get projects by month
    const projectsByMonth = await Project.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      { $group: { 
        _id: { 
          year: { $year: '$createdAt' }, 
          month: { $month: '$createdAt' } 
        }, 
        count: { $sum: 1 } 
      }},
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Create activity data for last 6 months
    const activityData = [];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthKey = `${date.getFullYear()}-${date.getMonth() + 1}`;
      const monthName = monthNames[date.getMonth()];
      
      const events = eventsByMonth.find(item => 
        `${item._id.year}-${item._id.month}` === monthKey
      )?.count || 0;
      
      const projects = projectsByMonth.find(item => 
        `${item._id.year}-${item._id.month}` === monthKey
      )?.count || 0;
      
      const monthData = {
        month: monthName,
        events: events,
        projects: projects,
        connections: Math.floor(Math.random() * 20) + 10 // Mock connections data
      };
      
      activityData.push(monthData);
      
      // Store each month's data in database
      await AnalyticsData.findOneAndUpdate(
        { type: 'monthly_activity', month: monthName, year: date.getFullYear().toString() },
        { 
          type: 'monthly_activity', 
          month: monthName,
          year: date.getFullYear().toString(),
          data: monthData,
          updatedAt: new Date()
        },
        { upsert: true, new: true }
      );
    }

    res.json({
      success: true,
      activityData
    });
  } catch (error) {
    console.error('Get monthly activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Company distribution analytics
app.get('/api/analytics/company-distribution', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin role required.' });
    }

    // Get alumni by company
    const alumniByCompany = await User.aggregate([
      { $match: { role: 'alumni', company: { $exists: true, $ne: null, $ne: '' } } },
      { $group: { _id: '$company', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    const totalAlumni = await User.countDocuments({ role: 'alumni' });
    
    const companyData = alumniByCompany.map(item => ({
      name: item._id,
      count: item.count,
      percentage: totalAlumni > 0 ? Math.round((item.count / totalAlumni) * 100) : 0
    }));

    res.json({
      success: true,
      companyData
    });
      } catch (error) {
    console.error('Get company distribution error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get stored placement trend data
app.get('/api/analytics/placement-trend-stored', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin role required.' });
    }

    const storedData = await AnalyticsData.find({ type: 'placement_trend' }).sort({ year: 1 });
    const trendData = storedData.map(item => item.data);

    res.json({
      success: true,
      trendData
    });
  } catch (error) {
    console.error('Get stored placement trend error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get stored monthly activity data
app.get('/api/analytics/monthly-activity-stored', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin role required.' });
    }

    const currentYear = new Date().getFullYear();
    const storedData = await AnalyticsData.find({ 
      type: 'monthly_activity', 
      year: currentYear.toString() 
    }).sort({ month: 1 });
    
    const activityData = storedData.map(item => item.data);

    res.json({
      success: true,
      activityData
    });
  } catch (error) {
    console.error('Get stored monthly activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Projects API
app.get('/api/projects', authenticateToken, async (req, res) => {
  try {
    const { search, status, category, limit = 10, page = 1, studentId } = req.query;
    
    let query = {};
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (status) query.status = status;
    if (category) query.category = category;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const projects = await Project.find(query)
      .populate('createdBy', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    const total = await Project.countDocuments(query);

    res.json({
      success: true,
      projects,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/projects', authenticateToken, async (req, res) => {
  try {
    const projectData = { ...req.body, createdBy: req.user.id };
    const project = await Project.create(projectData);
    await project.populate('createdBy', 'firstName lastName email');

    // Award credits for project creation
    await CreditsService.awardCredits(
      req.user.id,
      100,
      `Project created: ${project.title}`,
      'project',
      'project_creation',
      project._id
    );

    // Sync project required skills to pods
    if (Array.isArray(project.skills) && project.skills.length > 0) {
      try {
        await Pod.updateMany(
          { status: 'active' },
          { $addToSet: { skills: { $each: project.skills } } }
        );
      } catch (podErr) {
        console.warn('Pod sync warning:', podErr.message);
      }
    }

    res.status(201).json({ success: true, project });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/projects/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }

    const project = await Project.findByIdAndUpdate(id, updateData, { new: true })
      .populate('createdBy', 'firstName lastName email');
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json({
          success: true,
      project
        });
      } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/projects/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }

    const project = await Project.findByIdAndDelete(id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json({
          success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Project Applications API
app.post('/api/projects/:id/apply', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { coverLetter } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user already applied
    const existingApplication = await ProjectApplication.findOne({
      project: id,
      student: req.user.id
    });

    if (existingApplication) {
      return res.status(400).json({ message: 'You have already applied to this project' });
    }

    const application = await ProjectApplication.create({
      project: id,
      student: req.user.id,
      coverLetter
    });

    res.status(201).json({
      success: true,
      application
    });
  } catch (error) {
    console.error('Apply to project error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/projects/:id/applications', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }

    const applications = await ProjectApplication.find({ project: id })
      .populate('student', 'firstName lastName email skills');

    res.json({
      success: true,
      applications
    });
  } catch (error) {
    console.error('Get project applications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all project applications for alumni
app.get('/api/projects/applications', authenticateToken, async (req, res) => {
  try {
    // Get all projects created by the current user
    const userProjects = await Project.find({ createdBy: req.user.id }).select('_id');
    const projectIds = userProjects.map(p => p._id);

    // Get applications for those projects
    const applications = await ProjectApplication.find({ project: { $in: projectIds } })
      .populate('student', 'firstName lastName email skills')
      .populate('project', 'title')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      applications
    });
  } catch (error) {
    console.error('Get project applications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.patch('/api/project-applications/:id/status', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid application ID' });
    }

    const application = await ProjectApplication.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate('student', 'firstName lastName email');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    res.json({
      success: true,
      application
    });
  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Student posts project progress (with optional base64 image)
app.post('/api/projects/:projectId/progress', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'student') return res.status(403).json({ message: 'Only students can post progress' });
    const { projectId } = req.params;
    const { text, imageBase64 } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const approved = await ProjectApplication.findOne({ project: projectId, student: req.user.id, status: 'approved' });
    if (!approved) return res.status(400).json({ message: 'You must be approved to post progress' });

    const imageUrl = imageBase64 ? `data:image/*;base64,${imageBase64}` : undefined;
    const progress = await ProjectProgress.create({ project: projectId, student: req.user.id, text: text || '', imageUrl });
    res.status(201).json({ success: true, progress });
  } catch (error) {
    console.error('Create project progress error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// List project progress (owner alumni, admin, or approved student)
app.get('/api/projects/:projectId/progress', authenticateToken, async (req, res) => {
  try {
    const { projectId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (project.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
      const approved = await ProjectApplication.findOne({ project: projectId, student: req.user.id, status: 'approved' });
      if (!approved) return res.status(403).json({ message: 'Forbidden' });
    }

    const items = await ProjectProgress.find({ project: projectId })
      .populate('student', 'firstName lastName email')
      .sort({ createdAt: -1 });
    res.json({ success: true, progress: items });
  } catch (error) {
    console.error('List project progress error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Scholarships API
app.get('/api/scholarships', authenticateToken, async (req, res) => {
  try {
    const { status, limit = 10, page = 1 } = req.query;
    
    let query = {};
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const scholarships = await Scholarship.find(query)
      .populate('student', 'firstName lastName email batch gpa')
      .populate('reviewedBy', 'firstName lastName')
      .sort({ appliedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    const total = await Scholarship.countDocuments(query);

    res.json({
      success: true,
      scholarships,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get scholarships error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/scholarships', authenticateToken, async (req, res) => {
  try {
    const scholarshipData = {
      ...req.body,
      student: req.user.id
    };

    const scholarship = await Scholarship.create(scholarshipData);
    await scholarship.populate('student', 'firstName lastName email batch gpa');

    res.status(201).json({
      success: true,
      scholarship
    });
  } catch (error) {
    console.error('Create scholarship error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.patch('/api/scholarships/:id/status', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid scholarship ID' });
    }

    const scholarship = await Scholarship.findByIdAndUpdate(
      id,
      { 
        status,
        reviewedBy: req.user.id,
        reviewedAt: new Date()
      },
      { new: true }
    ).populate('student', 'firstName lastName email batch gpa');

    if (!scholarship) {
      return res.status(404).json({ message: 'Scholarship not found' });
    }
    
    res.json({
      success: true,
      scholarship
    });
  } catch (error) {
    console.error('Update scholarship status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Alumni Contributions API
app.get('/api/alumni-contributions', authenticateToken, async (req, res) => {
  try {
    const contributions = await AlumniContribution.find()
      .populate('alumni', 'firstName lastName email')
      .sort({ contributedAt: -1 });

    res.json({
      success: true,
      contributions
    });
  } catch (error) {
    console.error('Get alumni contributions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Funding Requests (Student) and Contributions (Alumni)
app.post('/api/funding/requests', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'student') return res.status(403).json({ message: 'Only students can create funding requests' });
    const { amountNeeded, reason } = req.body || {};
    if (!amountNeeded || !reason) return res.status(400).json({ message: 'amountNeeded and reason are required' });
    const request = await FundingRequest.create({ student: req.user.id, amountNeeded, reason });

    // Notify alumni (simple broadcast notification)
    const alumniUsers = await User.find({ role: 'alumni', status: 'active' }).select('_id');
    const notifications = alumniUsers.map(a => ({
      user: a._id,
      type: 'fund_request',
      title: 'New Funding Request',
      message: `${req.user.email} requested funding: ${reason}`,
      data: { requestId: request._id, amountNeeded }
    }));
    if (notifications.length) {
      await Notification.insertMany(notifications);
    }

    res.json({ success: true, request });
  } catch (error) {
    console.error('Create funding request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/funding/requests', authenticateToken, async (req, res) => {
  try {
    const { status } = req.query || {};
    const query = {};
    if (status) query.status = status;
    const requests = await FundingRequest.find(query).populate('student', 'firstName lastName email batch');
    res.json({ success: true, requests });
  } catch (error) {
    console.error('List funding requests error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/funding/requests/:id/contribute', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'alumni' && req.user.role !== 'admin') return res.status(403).json({ message: 'Only alumni/admin can contribute' });
    const { id } = req.params;
    const { amount } = req.body || {};
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid request ID' });
    if (!amount || amount <= 0) return res.status(400).json({ message: 'Valid amount required' });
    const request = await FundingRequest.findById(id);
    if (!request) return res.status(404).json({ message: 'Funding request not found' });
    if (request.status !== 'open') return res.status(400).json({ message: 'Request is not open' });

    const contribution = await FundingContribution.create({
      request: request._id,
      alumni: req.user.id,
      student: request.student,
      amount,
    });

    request.fulfilledAmount += amount;
    if (request.fulfilledAmount >= request.amountNeeded) request.status = 'funded';
    request.updatedAt = new Date();
    await request.save();

    // Emit realtime update
    io.emit('funding_update', { requestId: request._id.toString(), fulfilledAmount: request.fulfilledAmount, status: request.status });

    res.json({ success: true, request, contribution });
  } catch (error) {
    console.error('Contribute funding error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/funding/analytics', authenticateToken, async (req, res) => {
  try {
    const totalNeededAgg = await FundingRequest.aggregate([{ $group: { _id: null, totalNeeded: { $sum: '$amountNeeded' }, totalFulfilled: { $sum: '$fulfilledAmount' } } }]);
    const totals = totalNeededAgg[0] || { totalNeeded: 0, totalFulfilled: 0 };
    const byStatus = await FundingRequest.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
    res.json({ success: true, ...totals, byStatus });
  } catch (error) {
    console.error('Funding analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/funding/students/:id/history', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid student ID' });
    // All requests and contributions for a student
    const requests = await FundingRequest.find({ student: id }).sort({ createdAt: -1 });
    const contributions = await FundingContribution.find({ student: id }).populate('alumni', 'firstName lastName email').sort({ createdAt: -1 });
    res.json({ success: true, requests, contributions });
  } catch (error) {
    console.error('Funding history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Stripe checkout for funding contributions
app.post('/api/funding/requests/:id/checkout', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { amount } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid request ID' });
    const request = await FundingRequest.findById(id).populate('student', 'firstName lastName email');
    if (!request) return res.status(404).json({ message: 'Funding request not found' });
    if (!amount || amount <= 0) return res.status(400).json({ message: 'Valid amount required' });

    const currency = (process.env.STRIPE_CURRENCY || 'inr').toLowerCase();

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency,
          product_data: { name: `Funding for ${request.student.firstName} ${request.student.lastName}`, description: request.reason },
          unit_amount: Math.round(Number(amount) * 100),
        },
        quantity: 1,
      }],
      metadata: {
        requestId: request._id.toString(),
        studentId: request.student._id.toString(),
        alumniId: req.user.id,
        type: 'funding_contribution'
      },
      success_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/alumni/funding?funding=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/alumni/funding?funding=cancel`,
    });

    res.json({ success: true, url: session.url, sessionId: session.id });
  } catch (error) {
    console.error('Create Stripe checkout session error:', error?.raw?.message || error.message || error);
    console.error('Full error object:', JSON.stringify(error, null, 2));
    res.status(500).json({ message: error?.raw?.message || error.message || 'Server error' });
  }
});

// Stripe webhook to confirm payment and record contribution
app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  console.log('Stripe webhook received:', req.headers['stripe-signature'] ? 'with signature' : 'without signature');
  
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
  let event;

  try {
    if (endpointSecret) {
      event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    } else {
      event = JSON.parse(req.body);
    }
    console.log('Webhook event type:', event.type);
  } catch (err) {
    console.error('Stripe webhook signature verification failed.', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    if (event.type === 'checkout.session.completed') {
      console.log('Processing checkout.session.completed event');
      const session = event.data.object;
      const metadata = session.metadata || {};
      console.log('Session metadata:', metadata);
      
      if (metadata.type === 'funding_contribution') {
        const requestId = metadata.requestId;
        const studentId = metadata.studentId;
        const alumniId = metadata.alumniId;
        const amountPaid = session.amount_total / 100;

        console.log('Processing funding contribution:', { requestId, studentId, alumniId, amountPaid });

        const request = await FundingRequest.findById(requestId);
        if (request) {
          console.log('Found funding request:', request._id);
          
          // Create contribution record
          const contribution = await FundingContribution.create({ 
            request: request._id, 
            alumni: alumniId, 
            student: studentId, 
            amount: amountPaid 
          });
          console.log('Created contribution:', contribution._id);
          
          // Update request
          const previousAmount = request.fulfilledAmount || 0;
          request.fulfilledAmount = previousAmount + amountPaid;
          if (request.fulfilledAmount >= request.amountNeeded) {
            request.status = 'funded';
          }
          request.updatedAt = new Date();
          await request.save();
          
          console.log('Updated funding request:', {
            id: request._id,
            previousAmount,
            newAmount: request.fulfilledAmount,
            status: request.status
          });

          // Emit real-time update
          io.emit('funding_update', { 
            requestId: request._id.toString(), 
            fulfilledAmount: request.fulfilledAmount, 
            status: request.status 
          });
          console.log('Emitted funding_update event');
        } else {
          console.error('Funding request not found:', requestId);
        }
      } else {
        console.log('Not a funding contribution, metadata type:', metadata.type);
      }
    } else {
      console.log('Event type not handled:', event.type);
    }

    res.status(200).json({ received: true });
  } catch (e) {
    console.error('Stripe webhook processing error:', e);
    console.error('Error stack:', e.stack);
    res.status(500).json({ message: 'Webhook processing failed' });
  }
});

// Test endpoint to manually process a completed checkout session (for testing)
app.post('/api/funding/test-webhook', authenticateToken, async (req, res) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId) {
      return res.status(400).json({ message: 'Session ID required' });
    }

    // Retrieve the session from Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    console.log('Retrieved session:', session.id, 'Status:', session.payment_status);

    if (session.payment_status === 'paid') {
      const metadata = session.metadata || {};
      if (metadata.type === 'funding_contribution') {
        const requestId = metadata.requestId;
        const studentId = metadata.studentId;
        const alumniId = metadata.alumniId;
        const amountPaid = session.amount_total / 100;

        console.log('Manually processing funding contribution:', { requestId, studentId, alumniId, amountPaid });

        const request = await FundingRequest.findById(requestId);
        if (request) {
          // Check if contribution already exists
          const existingContribution = await FundingContribution.findOne({
            request: request._id,
            alumni: alumniId,
            amount: amountPaid
          });

          if (!existingContribution) {
            // Create contribution record
            const contribution = await FundingContribution.create({ 
              request: request._id, 
              alumni: alumniId, 
              student: studentId, 
              amount: amountPaid 
            });
            console.log('Created contribution:', contribution._id);
            
            // Update request
            const previousAmount = request.fulfilledAmount || 0;
            request.fulfilledAmount = previousAmount + amountPaid;
            if (request.fulfilledAmount >= request.amountNeeded) {
              request.status = 'funded';
            }
            request.updatedAt = new Date();
            await request.save();
            
            console.log('Updated funding request:', {
              id: request._id,
              previousAmount,
              newAmount: request.fulfilledAmount,
              status: request.status
            });

            // Emit real-time update
            io.emit('funding_update', { 
              requestId: request._id.toString(), 
              fulfilledAmount: request.fulfilledAmount, 
              status: request.status 
            });

            res.json({ 
              success: true, 
              message: 'Contribution processed successfully',
              contribution: contribution._id,
              request: {
                id: request._id,
                fulfilledAmount: request.fulfilledAmount,
                status: request.status
              }
            });
          } else {
            res.json({ 
              success: true, 
              message: 'Contribution already exists',
              contribution: existingContribution._id
            });
          }
        } else {
          res.status(404).json({ message: 'Funding request not found' });
        }
      } else {
        res.status(400).json({ message: 'Not a funding contribution' });
      }
    } else {
      res.status(400).json({ message: 'Payment not completed' });
    }
  } catch (error) {
    console.error('Test webhook error:', error);
    res.status(500).json({ message: 'Error processing contribution' });
  }
});

app.post('/api/alumni-contributions', authenticateToken, async (req, res) => {
  try {
    const contributionData = {
      ...req.body,
      alumni: req.user.id
    };

    const contribution = await AlumniContribution.create(contributionData);
    await contribution.populate('alumni', 'firstName lastName email');

    res.status(201).json({
      success: true,
      contribution
    });
  } catch (error) {
    console.error('Create contribution error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Freelancer Profiles API
app.get('/api/freelancers', authenticateToken, async (req, res) => {
  try {
    const { status, limit = 10, page = 1 } = req.query;
    
    let query = {};
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const freelancers = await FreelancerProfile.find(query)
      .populate('user', 'firstName lastName email company position')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    const total = await FreelancerProfile.countDocuments(query);

    res.json({
      success: true,
      freelancers,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
      } catch (error) {
    console.error('Get freelancers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin freelancing analytics
app.get('/api/freelancers/analytics', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin role required.' });
    }

    const completedCount = await FreelanceProject.countDocuments({ status: 'completed' });
    const ongoingCount = await FreelanceProject.countDocuments({ status: 'in_progress' });
    const totalProjects = await FreelanceProject.countDocuments();

    // Members per project: count unique users per project from registrations or assignments
    const perProject = await FreelanceProject.aggregate([
      { $group: { _id: '$_id', members: { $addToSet: '$freelancer' }, doc: { $first: '$$ROOT' } } },
      { $project: { _id: 1, title: '$doc.title', status: '$doc.status', budget: '$doc.budget', membersCount: { $size: '$members' } } },
      { $sort: { title: 1 } }
    ]);

    res.json({ success: true, completedCount, ongoingCount, totalProjects, projects: perProject });
  } catch (error) {
    console.error('Freelancers analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/freelancers', authenticateToken, async (req, res) => {
  try {
    const freelancerData = {
      ...req.body,
      user: req.user.id
    };

    const freelancer = await FreelancerProfile.create(freelancerData);
    await freelancer.populate('user', 'firstName lastName email company position');

    res.status(201).json({
      success: true,
      freelancer
    });
  } catch (error) {
    console.error('Create freelancer profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.patch('/api/freelancers/:id/status', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid freelancer ID' });
    }

    const freelancer = await FreelancerProfile.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate('user', 'firstName lastName email company position');

    if (!freelancer) {
      return res.status(404).json({ message: 'Freelancer profile not found' });
    }

    res.json({
      success: true,
      freelancer
    });
  } catch (error) {
    console.error('Update freelancer status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Toggle active availability for current user
app.post('/api/freelancers/availability', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { isActive } = req.body; // boolean
    const status = isActive ? 'active' : 'inactive';
    const freelancer = await FreelancerProfile.findOneAndUpdate(
      { user: userId },
      { status, updatedAt: new Date() },
      { new: true }
    );
    if (!freelancer) {
      return res.status(404).json({ message: 'Freelancer profile not found' });
    }
    res.json({ success: true, freelancer });
  } catch (error) {
    console.error('Update availability error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get current user's freelancer profile
app.get('/api/freelancers/profile', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const freelancer = await FreelancerProfile.findOne({ user: userId })
      .populate('user', 'firstName lastName email company position');

    if (!freelancer) {
      return res.status(404).json({ 
        success: false,
        message: 'Freelancer profile not found' 
      });
    }

    res.json({
      success: true,
      freelancer
    });
  } catch (error) {
    console.error('Get freelancer profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update current user's freelancer profile (create if missing)
app.put('/api/freelancers/profile', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const update = { ...req.body, user: userId };
    const options = { new: true, upsert: true, setDefaultsOnInsert: true };
    const freelancer = await FreelancerProfile.findOneAndUpdate(
      { user: userId },
      update,
      options
    ).populate('user', 'firstName lastName email company position');

    res.json({ success: true, freelancer });
  } catch (error) {
    console.error('Update freelancer profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get current user's freelance projects
app.get('/api/freelancers/projects', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // For now, return empty array since we don't have a projects collection
    // In a real app, you would query a FreelanceProject collection
    res.json({
      success: true,
      projects: []
    });
  } catch (error) {
    console.error('Get freelance projects error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get current user's inquiries
app.get('/api/freelancers/inquiries', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // For now, return empty array since we don't have an inquiries collection
    // In a real app, you would query an Inquiry collection
    res.json({
      success: true,
      inquiries: []
    });
  } catch (error) {
    console.error('Get inquiries error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Connection requests
app.post('/api/users/:userId/connect', authenticateToken, async (req, res) => {
  try {
    const requesterId = req.user.id;
    const targetUserId = req.params.userId;
    console.log('[CONNECT] incoming request', { requesterId, targetUserId, body: req.body });

    if (requesterId === targetUserId) {
      console.log('[CONNECT] rejected: self-connect');
      return res.status(400).json({ message: 'Cannot connect to yourself' });
    }

    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      console.log('[CONNECT] rejected: invalid target id', targetUserId);
      return res.status(400).json({ message: 'Invalid target user id' });
    }

    // Check if connection request already exists
    const existingRequest = await ConnectionRequest.findOne({
      $or: [
        { requester: requesterId, target: targetUserId },
        { requester: targetUserId, target: requesterId }
      ]
    });

    if (existingRequest) {
      console.log('[CONNECT] existing request', existingRequest._id, existingRequest.status);
      // Idempotent behavior
      if (existingRequest.status === 'accepted') {
        return res.json({ success: true, message: 'You are already connected' });
      }
      if (existingRequest.status === 'pending') {
        // If student re-sends to same target while pending, acknowledge
        if (existingRequest.requester.toString() === requesterId && existingRequest.target.toString() === targetUserId) {
          return res.json({ success: true, message: 'Connection request already pending' });
        }
        // If inverse pending exists (target already requested), inform awaiting approval
        return res.json({ success: true, message: 'Awaiting approval from recipient' });
      }
      // For other statuses, block
      return res.status(400).json({ message: 'Connection request already exists' });
    }

    // Create new connection request
    const connectionRequest = new ConnectionRequest({
      requester: requesterId,
      target: targetUserId,
      status: 'pending',
      message: req.body.message || ''
    });

    await connectionRequest.save();
    console.log('[CONNECT] created request', connectionRequest._id);

    // Send notification to target user
    const notification = new Notification({
      user: targetUserId,
      type: 'connection_request',
      title: 'New Connection Request',
      message: `You have a new connection request from ${req.user.email}`,
      data: { connectionRequestId: connectionRequest._id, requesterId }
    });

    await notification.save();
    console.log('[CONNECT] notification created', notification._id);

    res.json({ success: true, message: 'Connection request sent' });
  } catch (error) {
    console.error('Send connection request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Accept connection request
app.post('/api/users/:userId/accept-connection', authenticateToken, async (req, res) => {
  try {
    const accepterId = req.user.id;
    const requesterId = req.params.userId;

    // Enforce mentee limit when accepter is alumni
    if (req.user.role === 'alumni') {
      const MENTEE_LIMIT = Number(process.env.MENTEE_LIMIT || 5);
      // Count current connected students for this alumni
      const currentConnections = await Connection.find({ user1: accepterId, status: 'connected' });
      const studentIds = currentConnections.map(c => c.user2);
      const countStudents = await User.countDocuments({ _id: { $in: studentIds }, role: 'student' });
      if (countStudents >= MENTEE_LIMIT) {
        return res.status(400).json({ message: `Mentee limit reached (${MENTEE_LIMIT}).` });
      }
    }

    // Find and update connection request
    const connectionRequest = await ConnectionRequest.findOneAndUpdate(
      { requester: requesterId, target: accepterId, status: 'pending' },
      { status: 'accepted' },
      { new: true }
    );

    if (!connectionRequest) {
      return res.status(404).json({ message: 'Connection request not found' });
    }

    // Create mutual connection
    const connection1 = new Connection({
      user1: requesterId,
      user2: accepterId,
      status: 'connected'
    });

    const connection2 = new Connection({
      user1: accepterId,
      user2: requesterId,
      status: 'connected'
    });

    await Promise.all([connection1.save(), connection2.save()]);

    // Send notification to requester
    const notification = new Notification({
      user: requesterId,
      type: 'connection_accepted',
      title: 'Connection Request Accepted',
      message: `Your connection request to ${req.user.email} has been accepted`,
      data: { connectionId: connection1._id }
    });

    await notification.save();

    res.json({ success: true, message: 'Connection accepted' });
  } catch (error) {
    console.error('Accept connection error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Reject connection request
app.post('/api/users/:userId/reject-connection', authenticateToken, async (req, res) => {
  try {
    const rejecterId = req.user.id;
    const requesterId = req.params.userId;

    // Find and update connection request
    const connectionRequest = await ConnectionRequest.findOneAndUpdate(
      { requester: requesterId, target: rejecterId, status: 'pending' },
      { status: 'rejected' },
      { new: true }
    );

    if (!connectionRequest) {
      return res.status(404).json({ message: 'Connection request not found' });
    }

    // Send notification to requester
    const notification = new Notification({
      user: requesterId,
      type: 'connection_rejected',
      title: 'Connection Request Rejected',
      message: `Your connection request to ${req.user.email} has been rejected`,
      data: { connectionRequestId: connectionRequest._id }
    });

    await notification.save();

    res.json({ success: true, message: 'Connection rejected' });
  } catch (error) {
    console.error('Reject connection error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's connections
app.get('/api/users/connections', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const connections = await Connection.find({
      $or: [{ user1: userId }, { user2: userId }],
      status: 'connected'
    }).populate('user1 user2', 'firstName lastName email');

    res.json({ success: true, connections });
  } catch (error) {
    console.error('Get connections error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Remove a connection with a specific user
app.delete('/api/users/connections/:userId', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const otherId = req.params.userId;
    if (!mongoose.Types.ObjectId.isValid(otherId)) {
      return res.status(400).json({ message: 'Invalid user id' });
    }
    // Remove only the two symmetric connection docs for these users
    const condA = { user1: userId, user2: otherId, status: 'connected' };
    const condB = { user1: otherId, user2: userId, status: 'connected' };
    const delA = await Connection.deleteOne(condA);
    const delB = await Connection.deleteOne(condB);
    // Optionally remove pending requests between the two
    await ConnectionRequest.deleteMany({
      $or: [
        { requester: userId, target: otherId },
        { requester: otherId, target: userId }
      ]
    });
    const removed = (delA?.deletedCount || 0) + (delB?.deletedCount || 0);
    res.json({ success: true, removed });
  } catch (error) {
    console.error('Remove connection error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get connection requests (pending) for current user
app.get('/api/users/connection-requests', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const pendingReceived = await ConnectionRequest.find({ target: userId, status: 'pending' })
      .populate('requester', 'firstName lastName email batch');
    const pendingSent = await ConnectionRequest.find({ requester: userId, status: 'pending' })
      .populate('target', 'firstName lastName email batch');
    res.json({ success: true, pendingReceived, pendingSent });
  } catch (error) {
    console.error('Get connection requests error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's notifications
app.get('/api/users/notifications', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const notifications = await Notification.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ success: true, notifications });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: send generic email notification
app.post('/api/admin/notify-email', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin role required.' });
    }
    const { to, subject, text, html } = req.body || {};
    if (!to || !subject || (!text && !html)) {
      return res.status(400).json({ message: 'Fields required: to, subject, and text or html' });
    }
    await mailTransporter.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER || 'no-reply@example.com',
      to: Array.isArray(to) ? to.join(',') : to,
      subject,
      text,
      html,
    });
    res.json({ success: true, message: 'Email sent' });
  } catch (error) {
    console.error('Admin notify email error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark notification as read
app.put('/api/users/notifications/:notificationId/read', authenticateToken, async (req, res) => {
  try {
    const notificationId = req.params.notificationId;
    const userId = req.user.id;

    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, user: userId },
      { read: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    res.json({ success: true, notification });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// MentorBot API
app.post('/api/mentor-bot/ask', authenticateToken, async (req, res) => {
  try {
    const { question } = req.body;
    const userId = req.user.id;

    if (!question) {
      return res.status(400).json({ message: 'Question is required' });
    }

    // Extract keywords from the question for matching
    const questionLower = question.toLowerCase();
    const keywords = questionLower.split(/\s+/).filter(word => 
      word.length > 3 && 
      !['what', 'how', 'when', 'where', 'why', 'which', 'who', 'can', 'will', 'should', 'could', 'would'].includes(word)
    );

    // Search for relevant experiences
    const relevantExperiences = await Experience.find({
      $or: [
        { title: { $regex: new RegExp(keywords.join('|'), 'i') } },
        { experience: { $regex: new RegExp(keywords.join('|'), 'i') } },
        { advice: { $regex: new RegExp(keywords.join('|'), 'i') } },
        { learnings: { $regex: new RegExp(keywords.join('|'), 'i') } },
        { skills: { $in: keywords } },
        { tags: { $in: keywords } }
      ]
    })
    .populate('author', 'firstName lastName company position level credits')
    .sort({ views: -1, likes: -1, createdAt: -1 })
    .limit(5);

    let answer = '';
    let confidence = 0.3; // Low confidence by default
    let needsEscalation = true;
    let suggestedAlumni = [];

    if (relevantExperiences.length > 0) {
      // Build answer from relevant experiences
      const topExperience = relevantExperiences[0];
      answer = `Based on alumni experiences, here's what I found:\n\n`;
      
      // Add the most relevant experience
      answer += `**${topExperience.title}** (${topExperience.category})\n`;
      answer += `*${topExperience.author.firstName} ${topExperience.author.lastName} at ${topExperience.company}*\n\n`;
      
      if (topExperience.advice) {
        answer += `**Advice:** ${topExperience.advice}\n\n`;
      }
      
      if (topExperience.learnings) {
        answer += `**Key Learnings:** ${topExperience.learnings}\n\n`;
      }
      
      if (topExperience.challenges) {
        answer += `**Challenges Faced:** ${topExperience.challenges}\n\n`;
      }

      // Add other relevant experiences
      if (relevantExperiences.length > 1) {
        answer += `**Other relevant experiences:**\n`;
        relevantExperiences.slice(1, 3).forEach(exp => {
          answer += `• ${exp.title} by ${exp.author.firstName} ${exp.author.lastName}\n`;
        });
      }

      confidence = 0.8; // High confidence when we have relevant experiences
      needsEscalation = false;

      // Suggest alumni for follow-up
      suggestedAlumni = relevantExperiences.map(exp => ({
        id: exp.author._id,
        name: `${exp.author.firstName} ${exp.author.lastName}`,
        company: exp.author.company,
        position: exp.author.position,
        level: exp.author.level || Math.floor((exp.author.credits || 0) / 100) + 1,
        credits: exp.author.credits || 0
      }));
    } else {
      // No relevant experiences found - suggest alumni based on skills
      const suggestedAlumniList = await User.find({
        role: 'alumni',
        status: 'active',
        $or: [
          { skills: { $in: keywords } },
          { position: { $regex: new RegExp(keywords.join('|'), 'i') } },
          { company: { $regex: new RegExp(keywords.join('|'), 'i') } }
        ]
      })
      .sort({ credits: -1, level: -1 })
      .limit(3)
      .select('firstName lastName company position skills level credits');

      if (suggestedAlumniList.length > 0) {
        answer = `I couldn't find specific experiences related to your question, but I can connect you with alumni who might have relevant expertise:\n\n`;
        
        suggestedAlumniList.forEach((alumnus, index) => {
          answer += `${index + 1}. **${alumnus.firstName} ${alumnus.lastName}**\n`;
          answer += `   - ${alumnus.position} at ${alumnus.company}\n`;
          answer += `   - Skills: ${(alumnus.skills || []).join(', ')}\n`;
          answer += `   - Level: ${alumnus.level || Math.floor((alumnus.credits || 0) / 100) + 1}\n\n`;
        });

        answer += `I recommend reaching out to these alumni for personalized guidance on your question.`;

        suggestedAlumni = suggestedAlumniList.map(alumnus => ({
          id: alumnus._id,
          name: `${alumnus.firstName} ${alumnus.lastName}`,
          company: alumnus.company,
          position: alumnus.position,
          level: alumnus.level || Math.floor((alumnus.credits || 0) / 100) + 1,
          credits: alumnus.credits || 0,
          skills: alumnus.skills || []
        }));

        confidence = 0.6;
        needsEscalation = true;
      } else {
        // Fallback to generic response
    const responses = [
          "That's a great question! I don't have specific experiences to share on this topic, but I'd recommend focusing on the fundamentals first.",
          "I understand your concern. This is a common challenge many students face. Let me connect you with some experienced alumni.",
          "Excellent question! While I don't have specific experiences on this topic, I can help you find the right alumni to guide you.",
          "This is an interesting question. I'd suggest reaching out to our alumni community for personalized insights on this topic."
        ];

        answer = responses[Math.floor(Math.random() * responses.length)];
        confidence = 0.4;
        needsEscalation = true;

        // Get top alumni as fallback
        const topAlumni = await User.find({
          role: 'alumni',
          status: 'active'
        })
        .sort({ credits: -1, level: -1 })
        .limit(3)
        .select('firstName lastName company position level credits');

        suggestedAlumni = topAlumni.map(alumnus => ({
          id: alumnus._id,
          name: `${alumnus.firstName} ${alumnus.lastName}`,
          company: alumnus.company,
          position: alumnus.position,
          level: alumnus.level || Math.floor((alumnus.credits || 0) / 100) + 1,
          credits: alumnus.credits || 0
        }));
      }
    }

    // Save question to database
    const questionRecord = new MentorQuestion({
      user: userId,
      question: question,
      answer: answer,
      confidence: confidence,
      needsEscalation: needsEscalation,
      status: 'answered',
      suggestedAlumni: suggestedAlumni.map(alum => alum.id)
    });

    await questionRecord.save();

    res.json({
      success: true,
      answer: answer,
      confidence: confidence,
      needsEscalation: needsEscalation,
      questionId: questionRecord._id,
      suggestedAlumni: suggestedAlumni
    });
  } catch (error) {
    console.error('MentorBot ask question error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's questions
app.get('/api/mentor-bot/user-questions', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const questions = await MentorQuestion.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ success: true, questions });
  } catch (error) {
    console.error('Get user questions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get question history
app.get('/api/mentor-bot/history', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 20, page = 1 } = req.query;

    const questions = await MentorQuestion.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({ success: true, questions });
  } catch (error) {
    console.error('Get question history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Escalate question to alumni
app.post('/api/mentor-bot/:questionId/escalate', authenticateToken, async (req, res) => {
  try {
    const questionId = req.params.questionId;
    const { alumniId } = req.body;
    const userId = req.user.id;

    const question = await MentorQuestion.findOneAndUpdate(
      { _id: questionId, user: userId },
      { 
        needsEscalation: true,
        escalatedTo: alumniId,
        status: 'escalated'
      },
      { new: true }
    );

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Send notification to alumni
    const notification = new Notification({
      user: alumniId,
      type: 'mentor_question',
      title: 'New Mentor Question',
      message: `A student has escalated a question to you: "${question.question}"`,
      data: { questionId: question._id, studentId: userId }
    });

    await notification.save();

    res.json({ success: true, message: 'Question escalated successfully' });
  } catch (error) {
    console.error('Escalate question error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get student's own project applications
app.get('/api/projects/my-applications', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get applications submitted by the current user (student)
    const applications = await ProjectApplication.find({ student: userId })
      .populate('project', 'title description category budget deadline status createdBy')
      .populate('project.createdBy', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      applications
    });
  } catch (error) {
    console.error('Get my applications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Pods API
app.get('/api/pods', authenticateToken, async (req, res) => {
  try {
    const { search, status, limit = 10, page = 1 } = req.query;
    
    let query = {};
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const pods = await Pod.find(query)
      .populate('createdBy', 'firstName lastName email')
      .populate('members', 'firstName lastName email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    const total = await Pod.countDocuments(query);

    res.json({
      success: true,
      pods,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get pods error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/pods', authenticateToken, async (req, res) => {
  try {
    const podData = {
      ...req.body,
      createdBy: req.user.id,
      members: [req.user.id] // Creator is automatically a member
    };

    let pod = await Pod.create(podData);
    // Create a group chat for the pod
    const podChat = await Chat.create({
      participants: [req.user.id],
      messages: [],
    });
    pod.chat = podChat._id;
    await pod.save();
    await pod.populate('createdBy', 'firstName lastName email');
    await pod.populate('members', 'firstName lastName email role');

    // Award credits for pod creation
    await CreditsService.awardCredits(
      req.user.id,
      75,
      `Pod created: ${pod.name}`,
      'pod',
      'pod_creation',
      pod._id
    );

    res.status(201).json({
      success: true,
      pod
    });
  } catch (error) {
    console.error('Create pod error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/pods/:id/join', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid pod ID' });
    }

    const pod = await Pod.findById(id);
    if (!pod) {
      return res.status(404).json({ message: 'Pod not found' });
    }

    // Check if user is already a member
    if (pod.members.includes(req.user.id)) {
      return res.status(400).json({ message: 'You are already a member of this pod' });
    }

    // Check if pod is full
    if (pod.members.length >= pod.maxMembers) {
      return res.status(400).json({ message: 'This pod is full' });
    }

    // Add user to pod
    pod.members.push(req.user.id);
    if (pod.members.length >= pod.maxMembers) {
      pod.status = 'full';
    }
    await pod.save();

    // Also add user to the pod's chat participants if exists
    if (pod.chat) {
      await Chat.findByIdAndUpdate(pod.chat, {
        $addToSet: { participants: req.user.id },
        $set: { updatedAt: new Date() }
      });
    }

    // Award credits for joining pod
    await CreditsService.awardCredits(
      req.user.id,
      30,
      `Joined pod: ${pod.name}`,
      'pod',
      'pod_join',
      pod._id
    );

    await pod.populate('members', 'firstName lastName email role');

    res.json({
      success: true,
      pod
    });
  } catch (error) {
    console.error('Join pod error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/pods/:id/leave', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid pod ID' });
    }

    const pod = await Pod.findById(id);
    if (!pod) {
      return res.status(404).json({ message: 'Pod not found' });
    }

    // Check if user is a member
    if (!pod.members.includes(req.user.id)) {
      return res.status(400).json({ message: 'You are not a member of this pod' });
    }

    // Remove user from pod
    pod.members = pod.members.filter(memberId => memberId.toString() !== req.user.id);
    if (pod.status === 'full' && pod.members.length < pod.maxMembers) {
      pod.status = 'active';
    }
    await pod.save();

    // Also remove user from pod chat participants if exists
    if (pod.chat) {
      await Chat.findByIdAndUpdate(pod.chat, {
        $pull: { participants: req.user.id },
        $set: { updatedAt: new Date() }
      });
    }

    await pod.populate('members', 'firstName lastName email role');

    res.json({
      success: true,
      pod
    });
  } catch (error) {
    console.error('Leave pod error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/pods/my-pods', authenticateToken, async (req, res) => {
  try {
    const pods = await Pod.find({ members: req.user.id })
      .populate('createdBy', 'firstName lastName email')
      .populate('members', 'firstName lastName email role')
      .populate('chat')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      pods
    });
  } catch (error) {
    console.error('Get user pods error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mentorship API
// Set per-mentor mentee limit (can be overridden via env)
const DEFAULT_MENTEE_LIMIT = parseInt(process.env.MENTEE_LIMIT || '5');

async function getMentorLimit(mentorId) {
  const settings = await MentorSettings.findOne({ mentor: mentorId });
  return settings?.menteeLimit ?? DEFAULT_MENTEE_LIMIT;
}

// Add a student to mentor's study list (optionally link to a pod)
app.post('/api/mentorships', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'alumni' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only alumni/admin can mentor students' });
    }
    const { studentId, podId } = req.body || {};
    if (!studentId || !mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({ message: 'Valid studentId is required' });
    }
    if (podId && !mongoose.Types.ObjectId.isValid(podId)) {
      return res.status(400).json({ message: 'Invalid podId' });
    }

    // Enforce mentee limit per mentor
    const currentCount = await Mentorship.countDocuments({ mentor: req.user.id });
    const limit = await getMentorLimit(req.user.id);
    if (currentCount >= limit) {
      return res.status(400).json({ message: `Mentee limit reached (${limit}).` });
    }

    // Create mentorship if not exists
    const mentorship = await Mentorship.findOneAndUpdate(
      { mentor: req.user.id, student: studentId },
      { $setOnInsert: { mentor: req.user.id, student: studentId, pod: podId || undefined, createdAt: new Date() }, ...(podId ? { $set: { pod: podId } } : {}) },
      { new: true, upsert: true }
    ).populate('student', 'firstName lastName email').populate('pod', 'name');

    res.status(201).json({ success: true, mentorship });
  } catch (error) {
    console.error('Create mentorship error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Remove a student from mentor's study list
app.delete('/api/mentorships/:studentId', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'alumni' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only alumni/admin can remove mentees' });
    }
    const { studentId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({ message: 'Invalid studentId' });
    }
    await Mentorship.deleteOne({ mentor: req.user.id, student: studentId });
    res.json({ success: true });
  } catch (error) {
    console.error('Delete mentorship error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get mentor's mentees and count
app.get('/api/mentorships/my-mentees', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'alumni' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only alumni/admin can view mentees' });
    }
    const mentees = await Mentorship.find({ mentor: req.user.id })
      .populate('student', 'firstName lastName email batch')
      .populate('pod', 'name');
    const limit = await getMentorLimit(req.user.id);
    res.json({ success: true, menteeCount: mentees.length, limit, mentees });
  } catch (error) {
    console.error('Get mentees error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update mentee limit for the current mentor
app.put('/api/mentorships/limit', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'alumni' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only alumni/admin can update limits' });
    }
    let { limit } = req.body || {};
    limit = parseInt(limit);
    if (!Number.isFinite(limit) || limit < 1 || limit > 50) {
      return res.status(400).json({ message: 'Limit must be between 1 and 50' });
    }
    const doc = await MentorSettings.findOneAndUpdate(
      { mentor: req.user.id },
      { $set: { mentor: req.user.id, menteeLimit: limit } },
      { new: true, upsert: true }
    );
    res.json({ success: true, limit: doc.menteeLimit });
  } catch (error) {
    console.error('Update mentee limit error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Student requests mentorship from alumni
app.post('/api/mentorships/request', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can request mentorship' });
    }
    const { alumniId, message } = req.body || {};
    if (!alumniId || !mongoose.Types.ObjectId.isValid(alumniId)) {
      return res.status(400).json({ message: 'Valid alumniId is required' });
    }
    const alumni = await User.findById(alumniId);
    if (!alumni || alumni.role !== 'alumni') {
      return res.status(400).json({ message: 'Target user is not an alumni' });
    }
    const reqDoc = await MentorshipRequest.findOneAndUpdate(
      { alumni: alumniId, student: req.user.id },
      { $setOnInsert: { alumni: alumniId, student: req.user.id, message: message || '' }, $set: { message: message || '' } },
      { new: true, upsert: true }
    );
    res.status(201).json({ success: true, request: reqDoc });
  } catch (error) {
    console.error('Create mentorship request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Alumni views incoming mentorship requests
app.get('/api/mentorships/requests', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'alumni' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only alumni/admin can view requests' });
    }
    const requests = await MentorshipRequest.find({ alumni: req.user.id, status: 'pending' })
      .populate('student', 'firstName lastName email batch');
    res.json({ success: true, requests });
  } catch (error) {
    console.error('List mentorship requests error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Alumni accepts or rejects a mentorship request
app.post('/api/mentorships/requests/:id/:action', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'alumni' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only alumni/admin can act on requests' });
    }
    const { id, action } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid request id' });
    const reqDoc = await MentorshipRequest.findById(id);
    if (!reqDoc || reqDoc.alumni.toString() !== req.user.id) return res.status(404).json({ message: 'Request not found' });
    if (reqDoc.status !== 'pending') return res.status(400).json({ message: 'Request already processed' });
    if (!['accept', 'reject'].includes(action)) return res.status(400).json({ message: 'Invalid action' });

    if (action === 'accept') {
      // Enforce limit before accepting
      const currentCount = await Mentorship.countDocuments({ mentor: req.user.id });
      const limit = await getMentorLimit(req.user.id);
      if (currentCount >= limit) {
        return res.status(400).json({ message: `Mentee limit reached (${limit}).` });
      }
      await Mentorship.findOneAndUpdate(
        { mentor: req.user.id, student: reqDoc.student },
        { $setOnInsert: { mentor: req.user.id, student: reqDoc.student, createdAt: new Date() } },
        { upsert: true }
      );
      reqDoc.status = 'accepted';
      await reqDoc.save();
      return res.json({ success: true, status: 'accepted' });
    } else {
      reqDoc.status = 'rejected';
      await reqDoc.save();
      return res.json({ success: true, status: 'rejected' });
    }
  } catch (error) {
    console.error('Act on mentorship request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Chat API endpoints
// Get (or create) the group chat for a pod
app.get('/api/pods/:id/chat', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid pod ID' });
    }

    const pod = await Pod.findById(id);
    if (!pod) {
      return res.status(404).json({ message: 'Pod not found' });
    }

    // Ensure requester is a member
    if (!pod.members.map(m => m.toString()).includes(req.user.id)) {
      return res.status(403).json({ message: 'You are not a member of this pod' });
    }

    // Create chat if missing
    if (!pod.chat) {
      const chat = await Chat.create({ participants: pod.members });
      pod.chat = chat._id;
      await pod.save();
    }

    const chat = await Chat.findById(pod.chat)
      .populate('participants', 'firstName lastName email role');

    res.json({ success: true, chat });
  } catch (error) {
    console.error('Get pod chat error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});
app.get('/api/chat', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const chats = await Chat.find({
      participants: userId
    }).populate('participants', 'firstName lastName email role');

    console.log('Chats found for user:', userId, chats.length);
    console.log('Sample chat:', chats[0]);

    res.json({
      success: true,
      chats
    });
  } catch (error) {
    console.error('Get chats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/chat/conversations', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const conversations = await Chat.find({ participants: userId })
      .populate('participants', 'firstName lastName email role')
      .populate('lastMessage.sender', 'firstName lastName')
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      conversations
    });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/chat/:chatId/messages', authenticateToken, async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user.id;

    const chat = await Chat.findOne({
      _id: chatId,
      participants: userId
    }).populate('messages.sender', 'firstName lastName email');

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    res.json({
      success: true,
      messages: chat.messages
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/chat/available-users', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get all users except the current user
    const users = await User.find({ _id: { $ne: userId } })
      .select('firstName lastName email role')
      .sort({ firstName: 1 });

    res.json({
      success: true,
      users
    });
  } catch (error) {
    console.error('Get available users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/chat/create', authenticateToken, async (req, res) => {
  try {
    const { participantId } = req.body;
    const userId = req.user.id;

    // Check if chat already exists
    let chat = await Chat.findOne({
      participants: { $all: [userId, participantId] }
    }).populate('participants', 'firstName lastName email role');

    if (!chat) {
      // Create new chat
      chat = new Chat({
        participants: [userId, participantId],
        messages: []
      });
      await chat.save();
      await chat.populate('participants', 'firstName lastName email role');
    }

    res.json({
      success: true,
      chat
    });
  } catch (error) {
    console.error('Create chat error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Health check endpoint
// Send message with encryption and email notification
app.post('/api/chat/:chatId/messages', authenticateToken, async (req, res) => {
  try {
    const { chatId } = req.params;
    const { content, originalContent, senderId, senderEmail, recipientId, recipientEmail, isEncrypted } = req.body;
    const userId = req.user.id;

    // Verify user is part of this chat
    const chat = await Chat.findOne({
      _id: chatId,
      participants: userId
    });

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Check if users have blocked each other
    const senderBlocked = await BlockedUser.findOne({
      blocker: recipientId,
      blocked: senderId
    });

    const recipientBlocked = await BlockedUser.findOne({
      blocker: senderId,
      blocked: recipientId
    });

    if (senderBlocked || recipientBlocked) {
      return res.status(403).json({ 
        message: 'Cannot send message. One or both users have blocked each other.' 
      });
    }

    // Save encrypted message to database
    const message = {
      sender: senderId,
      content: isEncrypted ? content : originalContent, // Store encrypted content
      originalContent: originalContent, // Store original for email notifications
      isEncrypted: isEncrypted || false,
      timestamp: new Date(),
      readBy: [senderId]
    };

    const updatedChat = await Chat.findByIdAndUpdate(
      chatId,
      {
        $push: { messages: message },
        $set: {
          lastMessage: {
            content: isEncrypted ? '[Encrypted Message]' : originalContent,
            timestamp: new Date(),
            sender: senderId
          },
          updatedAt: new Date()
        }
      },
      { new: true }
    ).populate('messages.sender', 'firstName lastName email');

    // Send email notification to recipient
    if (recipientEmail && originalContent) {
      try {
        // In a real implementation, you would use a proper email service
        console.log(`Email notification to ${recipientEmail}: New message from ${senderEmail}: "${originalContent}"`);
        
        // Here you would integrate with an email service like SendGrid, Nodemailer, etc.
        // For now, we'll just log it
      } catch (emailError) {
        console.error('Error sending email notification:', emailError);
        // Don't fail the message sending if email fails
      }
    }

    // Emit Socket.IO event for real-time updates
    if (io) {
      const messageForSocket = {
        chatId: chatId,
        message: {
          _id: message._id || Date.now().toString(),
          sender: {
            _id: senderId,
            firstName: req.user.firstName,
            lastName: req.user.lastName,
            email: req.user.email
          },
          content: isEncrypted ? content : originalContent,
          timestamp: message.timestamp,
          isEncrypted: isEncrypted || false
        }
      };
      
      // Emit to all participants in the chat
      chat.participants.forEach(participantId => {
        io.to(participantId.toString()).emit('new_message', messageForSocket);
      });
      
      // Also emit conversation update
      chat.participants.forEach(participantId => {
        io.to(participantId.toString()).emit('conversation_updated', {
          chatId: chatId,
          lastMessage: messageForSocket.message
        });
      });
    }

    res.json({
      success: true,
      message: updatedChat.messages[updatedChat.messages.length - 1]
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Bulk delete users (Admin only)
app.post('/api/users/bulk-delete', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const { userIds } = req.body;
    if (!Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ message: 'userIds is required' });
    }
    const result = await User.deleteMany({ _id: { $in: userIds } });
    res.json({ success: true, deletedCount: result.deletedCount || 0 });
  } catch (error) {
    console.error('Bulk delete users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Reset passwords for users (Admin only)
// Body: { userIds: [], strategy: 'dob' | 'specific', password?: '...' }
app.post('/api/users/reset-password', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const { userIds, strategy, password, requireChange } = req.body;
    if (!Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ message: 'userIds is required' });
    }
    if (!strategy || !['dob', 'specific'].includes(strategy)) {
      return res.status(400).json({ message: 'Invalid strategy' });
    }

    const users = await User.find({ _id: { $in: userIds } });
    const updates = [];
    for (const u of users) {
      let newPlain = '';
      if (strategy === 'specific') {
        if (!password) {
          return res.status(400).json({ message: 'password is required for specific strategy' });
        }
        newPlain = password;
      } else if (strategy === 'dob') {
        // Format DOB as DDMMYYYY
        if (!u.dob) {
          // Skip if no dob
          continue;
        }
        const d = new Date(u.dob);
        const dd = String(d.getDate()).padStart(2, '0');
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const yyyy = d.getFullYear();
        newPlain = `${dd}${mm}${yyyy}`;
      }
      const bcrypt = require('bcryptjs');
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash(newPlain, salt);
      updates.push({ id: u._id, pwd: hash });
    }
    const bulk = updates.map(up => ({
      updateOne: { filter: { _id: up.id }, update: { $set: { password: up.pwd, mustChangePassword: requireChange !== false } } }
    }));
    if (bulk.length > 0) {
      await User.bulkWrite(bulk);
    }
    res.json({ success: true, updated: bulk.length });
  } catch (error) {
    console.error('Reset passwords error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});
// Pin/Unpin Chat API endpoints
app.post('/api/chat/:chatId/pin', authenticateToken, async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user.id;

    // Verify user is part of this chat
    const chat = await Chat.findOne({
      _id: chatId,
      participants: userId
    });

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Check if already pinned
    const existingPin = await PinnedChat.findOne({
      user: userId,
      chat: chatId
    });

    if (existingPin) {
      return res.status(400).json({ message: 'Chat is already pinned' });
    }

    // Create pinned chat record
    await PinnedChat.create({
      user: userId,
      chat: chatId
    });

    res.json({
      success: true,
      message: 'Chat pinned successfully'
    });
  } catch (error) {
    console.error('Pin chat error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/chat/:chatId/pin', authenticateToken, async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user.id;

    // Remove pinned chat record
    const result = await PinnedChat.findOneAndDelete({
      user: userId,
      chat: chatId
    });

    if (!result) {
      return res.status(404).json({ message: 'Pinned chat not found' });
    }

    res.json({
      success: true,
      message: 'Chat unpinned successfully'
    });
  } catch (error) {
    console.error('Unpin chat error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Block/Unblock User API endpoints
app.post('/api/users/:userId/block', authenticateToken, async (req, res) => {
  try {
    const { userId: targetUserId } = req.params;
    const blockerId = req.user.id;

    if (blockerId === targetUserId) {
      return res.status(400).json({ message: 'Cannot block yourself' });
    }

    // Check if user exists
    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already blocked
    const existingBlock = await BlockedUser.findOne({
      blocker: blockerId,
      blocked: targetUserId
    });

    if (existingBlock) {
      return res.status(400).json({ message: 'User is already blocked' });
    }

    // Create blocked user record
    await BlockedUser.create({
      blocker: blockerId,
      blocked: targetUserId
    });

    res.json({
      success: true,
      message: 'User blocked successfully'
    });
  } catch (error) {
    console.error('Block user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/users/:userId/block', authenticateToken, async (req, res) => {
  try {
    const { userId: targetUserId } = req.params;
    const blockerId = req.user.id;

    // Remove blocked user record
    const result = await BlockedUser.findOneAndDelete({
      blocker: blockerId,
      blocked: targetUserId
    });

    if (!result) {
      return res.status(404).json({ message: 'Blocked user not found' });
    }

    res.json({
      success: true,
      message: 'User unblocked successfully'
    });
  } catch (error) {
    console.error('Unblock user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get blocked users for current user
app.get('/api/users/blocked', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const blockedUsers = await BlockedUser.find({ blocker: userId })
      .populate('blocked', 'firstName lastName email role');

    res.json({
      success: true,
      blockedUsers: blockedUsers.map(block => ({
        id: block.blocked._id,
        name: `${block.blocked.firstName} ${block.blocked.lastName}`,
        email: block.blocked.email,
        role: block.blocked.role,
        blockedAt: block.blockedAt
      }))
    });
  } catch (error) {
    console.error('Get blocked users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get pinned chats for current user
app.get('/api/chat/pinned', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const pinnedChats = await PinnedChat.find({ user: userId })
      .populate('chat')
      .populate('chat.participants', 'firstName lastName email role');

    res.json({
      success: true,
      pinnedChats: pinnedChats.map(pin => ({
        chatId: pin.chat._id,
        pinnedAt: pin.pinnedAt
      }))
    });
  } catch (error) {
    console.error('Get pinned chats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Experiences API endpoints
app.get('/api/experiences', authenticateToken, async (req, res) => {
  try {
    const { category, author, limit = 20, skip = 0 } = req.query;
    
    let query = {};
    if (category && category !== 'all') {
      query.category = category;
    }
    if (author) {
      query.author = author;
    }
    
    const experiences = await Experience.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .populate('author', 'firstName lastName email');
    
    res.json({
      success: true,
      experiences
    });
  } catch (error) {
    console.error('Get experiences error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/experiences/:id', authenticateToken, async (req, res) => {
  try {
    const experience = await Experience.findById(req.params.id)
      .populate('author', 'firstName lastName email');
    
    if (!experience) {
      return res.status(404).json({ message: 'Experience not found' });
    }
    
    // Increment view count
    await Experience.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
    
    res.json({
      success: true,
      experience
    });
  } catch (error) {
    console.error('Get experience error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/experiences', authenticateToken, async (req, res) => {
  try {
    const experienceData = {
      ...req.body,
      author: req.user.id,
      authorName: `${req.user.firstName} ${req.user.lastName}`,
      authorEmail: req.user.email,
      authorRole: req.user.role
    };
    
    const experience = new Experience(experienceData);
    await experience.save();
    
    res.status(201).json({
      success: true,
      message: 'Experience created successfully',
      experience
    });
  } catch (error) {
    console.error('Create experience error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/experiences/:id', authenticateToken, async (req, res) => {
  try {
    const experience = await Experience.findById(req.params.id);
    
    if (!experience) {
      return res.status(404).json({ message: 'Experience not found' });
    }
    
    // Check if user is the author
    if (experience.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const updatedExperience = await Experience.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true }
    );
    
    res.json({
      success: true,
      message: 'Experience updated successfully',
      experience: updatedExperience
    });
  } catch (error) {
    console.error('Update experience error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/experiences/:id', authenticateToken, async (req, res) => {
  try {
    const experience = await Experience.findById(req.params.id);
    
    if (!experience) {
      return res.status(404).json({ message: 'Experience not found' });
    }
    
    // Check if user is the author
    if (experience.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    await Experience.findByIdAndDelete(req.params.id);
    
    res.json({
      success: true,
      message: 'Experience deleted successfully'
    });
  } catch (error) {
    console.error('Delete experience error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Enhanced Mentor Bot API endpoints
app.get('/api/mentor-bot/most-asked', authenticateToken, async (req, res) => {
  try {
    // Get most asked questions from the database
    const mostAskedQuestions = await MentorQuestion.aggregate([
      {
        $group: {
          _id: '$question',
          count: { $sum: 1 },
          lastAsked: { $max: '$createdAt' }
        }
      },
      {
        $sort: { count: -1, lastAsked: -1 }
      },
      {
        $limit: 10
      },
      {
        $project: {
          text: '$_id',
          count: 1,
          _id: 0
        }
      }
    ]);

    // If no questions in DB, return sample data
    if (mostAskedQuestions.length === 0) {
      const sampleQuestions = [
        { text: "How do I prepare for technical interviews?", count: 45 },
        { text: "What programming languages should I learn?", count: 38 },
        { text: "How to build a strong portfolio?", count: 32 },
        { text: "Career advice for software engineering", count: 28 },
        { text: "How to get internship opportunities?", count: 25 },
        { text: "What are the best practices for coding?", count: 22 },
        { text: "How to network with professionals?", count: 20 },
        { text: "What skills are in demand?", count: 18 }
      ];
      
      return res.json({
        success: true,
        questions: sampleQuestions
      });
    }
    
    res.json({
      success: true,
      questions: mostAskedQuestions
    });
  } catch (error) {
    console.error('Get most asked questions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/mentor-bot/active-alumni', authenticateToken, async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    
    // Get alumni sorted by credits and activity
    const activeAlumni = await User.find({ 
      role: 'alumni', 
      status: 'active' 
    })
    .sort({ credits: -1, updatedAt: -1 })
    .limit(parseInt(limit))
    .select('firstName lastName email company position credits level');
    
    // Add calculated level based on credits
    const alumniWithLevels = activeAlumni.map(alumnus => ({
      ...alumnus.toObject(),
      level: Math.floor((alumnus.credits || 0) / 100) + 1
    }));
    
    res.json({
      success: true,
      alumni: alumniWithLevels
    });
  } catch (error) {
    console.error('Get active alumni error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Testimonial API Routes
// Get all testimonials for a user (received)
app.get('/api/testimonials/received/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId: paramUserId } = req.params;
    const { page = 1, limit = 10, category, rating } = req.query;

    // Use provided userId if valid; otherwise fall back to authenticated user
    const userId = (paramUserId && paramUserId !== 'null' && mongoose.Types.ObjectId.isValid(paramUserId))
      ? paramUserId
      : req.user.userId;

    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;

    const filter = { toUser: userId, isPublic: true };
    if (category) filter.category = category;
    if (rating) filter.rating = parseInt(rating);

    const testimonials = await Testimonial.find(filter)
      .populate('fromUser', 'firstName lastName email role')
      .sort({ createdAt: -1 })
      .limit(limitNum)
      .skip((pageNum - 1) * limitNum);

    const total = await Testimonial.countDocuments(filter);

    res.json({
      testimonials,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      total
    });
  } catch (error) {
    console.error('Get received testimonials error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all testimonials sent by a user
app.get('/api/testimonials/sent/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId: paramUserId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    // Use provided userId if valid; otherwise fall back to authenticated user
    const userId = (paramUserId && paramUserId !== 'null' && mongoose.Types.ObjectId.isValid(paramUserId))
      ? paramUserId
      : req.user.userId;

    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;

    const testimonials = await Testimonial.find({ fromUser: userId })
      .populate('toUser', 'firstName lastName email role')
      .sort({ createdAt: -1 })
      .limit(limitNum)
      .skip((pageNum - 1) * limitNum);

    const total = await Testimonial.countDocuments({ fromUser: userId });

    res.json({
      testimonials,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      total
    });
  } catch (error) {
    console.error('Get sent testimonials error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a new testimonial
app.post('/api/testimonials', authenticateToken, async (req, res) => {
  try {
    const { toUserId, title, content, rating, category, isPublic = true } = req.body;
    const fromUserId = req.user.userId;
    
    // Get user details
    const fromUser = await User.findById(fromUserId);
    const toUser = await User.findById(toUserId);
    
    if (!fromUser || !toUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if user already sent a testimonial to this user
    const existingTestimonial = await Testimonial.findOne({
      fromUser: fromUserId,
      toUser: toUserId
    });
    
    if (existingTestimonial) {
      return res.status(400).json({ message: 'You have already sent a testimonial to this user' });
    }
    
    const testimonial = new Testimonial({
      fromUser: fromUserId,
      toUser: toUserId,
      fromUserName: `${fromUser.firstName} ${fromUser.lastName}`,
      toUserName: `${toUser.firstName} ${toUser.lastName}`,
      fromUserRole: fromUser.role,
      toUserRole: toUser.role,
      title,
      content,
      rating,
      category,
      isPublic
    });
    
    await testimonial.save();
    
    // Populate the testimonial with user details
    await testimonial.populate('fromUser toUser', 'firstName lastName email role');
    
    res.status(201).json(testimonial);
  } catch (error) {
    console.error('Create testimonial error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update a testimonial
app.put('/api/testimonials/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, rating, category, isPublic } = req.body;
    const userId = req.user.userId;
    
    const testimonial = await Testimonial.findOne({ _id: id, fromUser: userId });
    
    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }
    
    testimonial.title = title || testimonial.title;
    testimonial.content = content || testimonial.content;
    testimonial.rating = rating || testimonial.rating;
    testimonial.category = category || testimonial.category;
    testimonial.isPublic = isPublic !== undefined ? isPublic : testimonial.isPublic;
    testimonial.updatedAt = new Date();
    
    await testimonial.save();
    await testimonial.populate('fromUser toUser', 'firstName lastName email role');
    
    res.json(testimonial);
  } catch (error) {
    console.error('Update testimonial error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a testimonial
app.delete('/api/testimonials/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    
    const testimonial = await Testimonial.findOne({ _id: id, fromUser: userId });
    
    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }
    
    await Testimonial.findByIdAndDelete(id);
    res.json({ message: 'Testimonial deleted successfully' });
  } catch (error) {
    console.error('Delete testimonial error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all testimonials (Admin only)
app.get('/api/testimonials', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const pageNum = parseInt(req.query.page) || 1;
    const limitNum = parseInt(req.query.limit) || 10;
    const { category, rating, status } = req.query;
    
    const filter = {};
    if (category) filter.category = category;
    if (rating) filter.rating = parseInt(rating);
    if (status === 'approved') filter.isApproved = true;
    if (status === 'pending') filter.isApproved = false;
    
    const testimonials = await Testimonial.find(filter)
      .populate('fromUser toUser', 'firstName lastName email role')
      .sort({ createdAt: -1 })
      .limit(limitNum)
      .skip((pageNum - 1) * limitNum);
    
    const total = await Testimonial.countDocuments(filter);
    
    res.json({
      testimonials,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      total
    });
  } catch (error) {
    console.error('Get all testimonials error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve/Reject testimonial (Admin only)
app.patch('/api/testimonials/:id/approve', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const { id } = req.params;
    const { isApproved } = req.body;
    
    const testimonial = await Testimonial.findByIdAndUpdate(
      id,
      { isApproved, updatedAt: new Date() },
      { new: true }
    ).populate('fromUser toUser', 'firstName lastName email role');
    
    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }
    
    res.json(testimonial);
  } catch (error) {
    console.error('Approve testimonial error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get testimonial statistics
app.get('/api/testimonials/stats/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    
    const stats = await Testimonial.aggregate([
      { $match: { toUser: new mongoose.Types.ObjectId(userId), isPublic: true, isApproved: true } },
      {
        $group: {
          _id: null,
          totalTestimonials: { $sum: 1 },
          averageRating: { $avg: '$rating' },
          categoryCounts: {
            $push: {
              category: '$category',
              rating: '$rating'
            }
          }
        }
      }
    ]);
    
    const categoryStats = {};
    if (stats.length > 0) {
      stats[0].categoryCounts.forEach(item => {
        if (!categoryStats[item.category]) {
          categoryStats[item.category] = { count: 0, totalRating: 0 };
        }
        categoryStats[item.category].count++;
        categoryStats[item.category].totalRating += item.rating;
      });
      
      // Calculate average rating for each category
      Object.keys(categoryStats).forEach(category => {
        categoryStats[category].averageRating = 
          categoryStats[category].totalRating / categoryStats[category].count;
      });
    }
    
    res.json({
      totalTestimonials: stats.length > 0 ? stats[0].totalTestimonials : 0,
      averageRating: stats.length > 0 ? Math.round(stats[0].averageRating * 10) / 10 : 0,
      categoryStats
    });
  } catch (error) {
    console.error('Get testimonial stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all funding contributions (Admin only)
app.get('/api/funding/contributions', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const pageNum = parseInt(req.query.page) || 1;
    const limitNum = parseInt(req.query.limit) || 50;
    
    const contributions = await FundingContribution.find()
      .populate('alumni', 'firstName lastName email')
      .populate('student', 'firstName lastName email')
      .populate('request', 'reason amountNeeded')
      .sort({ createdAt: -1 })
      .limit(limitNum)
      .skip((pageNum - 1) * limitNum);
    
    const total = await FundingContribution.countDocuments();
    
    res.json({
      contributions,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      total
    });
  } catch (error) {
    console.error('Get all contributions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve funding request (Admin only)
app.patch('/api/funding/requests/:id/approve', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const request = await FundingRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Funding request not found' });
    }
    
    request.status = 'approved';
    await request.save();
    
    res.json({ message: 'Funding request approved successfully' });
  } catch (error) {
    console.error('Approve funding request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Reject funding request (Admin only)
app.patch('/api/funding/requests/:id/reject', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const request = await FundingRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Funding request not found' });
    }
    
    request.status = 'rejected';
    await request.save();
    
    res.json({ message: 'Funding request rejected successfully' });
  } catch (error) {
    console.error('Reject funding request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Socket.IO connection handling
const connectedUsers = new Map();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join user to their personal room
  socket.on('join', (userId) => {
    connectedUsers.set(userId, socket.id);
    socket.join(userId);
    console.log(`User ${userId} joined their room`);
  });

  // Handle sending messages
  socket.on('send_message', async (data) => {
    try {
      const { chatId, senderId, content, recipientId } = data;
      
      // Save message to database
      const message = {
        sender: senderId,
        content: content,
        timestamp: new Date(),
        readBy: [senderId]
      };

      const chat = await Chat.findByIdAndUpdate(
        chatId,
        {
          $push: { messages: message },
          $set: {
            lastMessage: {
              content: content,
              timestamp: new Date(),
              sender: senderId
            },
            updatedAt: new Date()
          }
        },
        { new: true }
      ).populate('messages.sender', 'firstName lastName');

      // Send message to recipient if online
      if (connectedUsers.has(recipientId)) {
        io.to(connectedUsers.get(recipientId)).emit('new_message', {
          chatId,
          message: chat.messages[chat.messages.length - 1]
        });
      }

      // Send confirmation back to sender
      socket.emit('message_sent', {
        chatId,
        message: chat.messages[chat.messages.length - 1]
      });

    } catch (error) {
      console.error('Error sending message:', error);
      socket.emit('message_error', { error: 'Failed to send message' });
    }
  });

  // Handle typing indicators
  socket.on('typing', (data) => {
    const { chatId, userId, isTyping } = data;
    socket.to(chatId).emit('user_typing', { userId, isTyping });
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    // Remove user from connected users
    for (let [userId, socketId] of connectedUsers.entries()) {
      if (socketId === socket.id) {
        connectedUsers.delete(userId);
        break;
      }
    }
  });
});

// Serve frontend build (only if it exists) - must be registered after all /api routes
// so the SPA catch-all doesn't shadow the API.
const distDir = path.join(__dirname, '..', 'frontend', 'dist');
const distIndex = path.join(distDir, 'index.html');
if (fs.existsSync(distIndex)) {
  console.log('Serving frontend from:', distDir);
  app.use(express.static(distDir));

  // Catch-all route to serve index.html for client-side routing
  app.get('*', (req, res) => {
    res.sendFile(distIndex);
  });
} else {
  console.log('No frontend build found at', distDir, '- skipping static file serving.');
}

// Start server
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});
