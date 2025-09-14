require('dotenv').config();
const express = require('express');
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
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});
const PORT = process.env.PORT || 5002;
const JWT_SECRET = process.env.JWT_SECRET || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY2NTQ0YzcyN2E1NzZhOTI2ZTVjYjU0NCIsInJvbGUiOiJtYW5hZ2VyIiwiaWF0IjoxNzE2ODMwMjcxLCJleHAiOjE3MTY4MzM4NzF9.bmRE5vnASnjXjd_0jYzYpbO968mMe12ljdAWJr9B5qk';

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI;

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

    // Create sample projects
    const existingProjects = await Project.countDocuments();
    if (existingProjects === 0) {
      const alumniUsers = await User.find({ role: 'alumni' });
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

// Freelancer Profile Schema
const freelancerProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skills: [String],
  hourlyRate: Number,
  experience: String,
  completedProjects: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  status: { type: String, enum: ['pending', 'active', 'inactive'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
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
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Pod = mongoose.model('Pod', podSchema);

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
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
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
    // Map userId to id for consistency
    req.user = {
      id: user.userId,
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
    const { search, role, status, limit = 10, page = 1 } = req.query;
    
    let query = {};
    
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (role) query.role = role;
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

    const user = await User.findByIdAndUpdate(
      userId, 
      updateData, 
      { new: true }
    ).select('-password');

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

    res.json({
      success: true,
      events,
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
    
    // For now, return basic credits structure
    // In a real app, you'd have a Credits collection
    res.json({
      success: true,
      credits: 0,
      totalCredits: 0
    });
  } catch (error) {
    console.error('Get credits error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/credits/badges', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // For now, return empty badges array
    // In a real app, you'd have a Badges collection
    res.json({
      success: true,
      badges: []
    });
  } catch (error) {
    console.error('Get badges error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/credits/transactions', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // For now, return empty transactions array
    // In a real app, you'd have a Transactions collection
    res.json({
      success: true,
      transactions: []
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's registered events
app.get('/api/events/my-events', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Find events where the user is registered
    const events = await Event.find({
      participants: userId
    }).sort({ date: 1 });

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
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if event is full
    if (event.participants >= event.maxParticipants) {
      return res.status(400).json({ message: 'Event is full' });
    }

    // Check if user is already registered (in a real app, you'd have a separate registrations collection)
    // For now, we'll just increment the participant count
    event.participants += 1;
    await event.save();

    res.json({
      success: true,
      message: 'Successfully registered for event',
      event
    });
  } catch (error) {
    console.error('Register for event error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/events/:id/unregister', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Decrement participant count
    if (event.participants > 0) {
      event.participants -= 1;
      await event.save();
    }

    res.json({
      success: true,
      message: 'Successfully unregistered from event',
      event
    });
  } catch (error) {
    console.error('Unregister from event error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/events/:id/remind', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // In a real application, you would send actual notifications here
    // For now, we'll just return success
    
    res.json({
      success: true,
      message: 'Reminder sent successfully'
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
    const projectData = {
      ...req.body,
      createdBy: req.user.id
    };

    const project = await Project.create(projectData);
    await project.populate('createdBy', 'firstName lastName email');

      res.status(201).json({
        success: true,
      project
    });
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

    const pod = await Pod.create(podData);
    await pod.populate('createdBy', 'firstName lastName email');
    await pod.populate('members', 'firstName lastName email role');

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

// Chat API endpoints
app.get('/api/chat', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const chats = await Chat.find({
      participants: userId
    }).populate('participants', 'firstName lastName email role');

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
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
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

// Start server
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});
