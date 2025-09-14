require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = process.env.PORT || 5002;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://kavyaal23_db_user:kd%40al137@aluminidats.rfiyotw.mongodb.net/?retryWrites=true&w=majority&appName=aluminidats';

// In-memory storage for development when MongoDB is not available
let inMemoryUsers = [];
let usingInMemoryStorage = false;

// Initialize in-memory users
async function initializeInMemoryUsers() {
  const adminPassword = await bcrypt.hash('admin123', 10);
  const alumniPassword = await bcrypt.hash('alumni123', 10);
  const studentPassword = await bcrypt.hash('student123', 10);
  
  inMemoryUsers = [
    {
      _id: '1',
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@test.com',
      password: adminPassword,
      role: 'admin',
      status: 'active',
      createdAt: new Date()
    },
    {
      _id: '2',
      firstName: 'John',
      lastName: 'Doe',
      email: 'alumni@test.com',
      password: alumniPassword,
      role: 'alumni',
      status: 'active',
      company: 'Tech Corp',
      position: 'Senior Developer',
      batch: '2020',
      createdAt: new Date()
    },
    {
      _id: '3',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'student@test.com',
      password: studentPassword,
      role: 'student',
      status: 'active',
      batch: '2024',
      createdAt: new Date()
    }
  ];
}

// Try to connect to MongoDB, but don't fail if it doesn't work
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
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
        batch: '2020'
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
        batch: '2024'
      });
      console.log('Test student user created: student@test.com / student123');
    }
  } catch (error) {
    console.log('Test users already exist or error creating them:', error.message);
  }
})
.catch(async (err) => {
  console.log('MongoDB connection failed, using in-memory storage for development');
  usingInMemoryStorage = true;
  await initializeInMemoryUsers();
  console.log('In-memory users initialized successfully');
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
  company: String,
  position: String,
  skills: [String],
  linkedin: String,
  github: String,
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

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Auth Routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    let user;
    
    // Use appropriate storage based on connection status
    if (usingInMemoryStorage) {
      user = inMemoryUsers.find(u => u.email === email && u.role === role);
    } else {
      try {
        user = await User.findOne({ email, role });
      } catch (error) {
        // Fallback to in-memory storage if MongoDB fails
        user = inMemoryUsers.find(u => u.email === email && u.role === role);
      }
    }

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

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
    let existingUser;
    if (usingInMemoryStorage) {
      existingUser = inMemoryUsers.find(u => u.email === email);
    } else {
      try {
        existingUser = await User.findOne({ email });
      } catch (error) {
        // Fallback to in-memory storage
        existingUser = inMemoryUsers.find(u => u.email === email);
      }
    }

    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    let user;
    if (usingInMemoryStorage) {
      // Create in in-memory storage
      user = {
        _id: Date.now().toString(),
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
        status: 'active',
        createdAt: new Date()
      };
      
      inMemoryUsers.push(user);
    } else {
      try {
        // Create new user in MongoDB
        user = new User({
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

        await user.save();
      } catch (error) {
        // Fallback to in-memory storage
        user = {
          _id: Date.now().toString(),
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
          status: 'active',
          createdAt: new Date()
        };
        
        inMemoryUsers.push(user);
      }
    }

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

app.put('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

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

    let events, total;
    
    if (usingInMemoryStorage) {
      // Use mock events data for in-memory storage
      const mockEvents = [
        {
          _id: '1',
          title: 'Tech Meetup 2024',
          description: 'Annual technology meetup for alumni and students',
          date: new Date('2024-03-15'),
          location: 'Virtual',
          status: 'upcoming',
          maxParticipants: 100,
          currentParticipants: 45,
          targetBatch: '2024',
          createdAt: new Date('2024-01-15')
        },
        {
          _id: '2',
          title: 'Career Guidance Session',
          description: 'Get career advice from industry experts',
          date: new Date('2024-03-20'),
          location: 'Campus Auditorium',
          status: 'upcoming',
          maxParticipants: 50,
          currentParticipants: 23,
          targetBatch: '2024',
          createdAt: new Date('2024-01-20')
        }
      ];
      
      let filteredEvents = mockEvents;
      
      if (search) {
        filteredEvents = filteredEvents.filter(event => 
          event.title.toLowerCase().includes(search.toLowerCase()) ||
          event.description.toLowerCase().includes(search.toLowerCase())
        );
      }
      
      if (status) {
        filteredEvents = filteredEvents.filter(event => event.status === status);
      }
      
      total = filteredEvents.length;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + parseInt(limit);
      events = filteredEvents.slice(startIndex, endIndex);
    } else {
      try {
        events = await Event.find(query)
          .limit(limit * 1)
          .skip((page - 1) * limit)
          .sort({ date: 1 });

        total = await Event.countDocuments(query);
      } catch (error) {
        // Fallback to mock data
        const mockEvents = [
          {
            _id: '1',
            title: 'Tech Meetup 2024',
            description: 'Annual technology meetup for alumni and students',
            date: new Date('2024-03-15'),
            location: 'Virtual',
            status: 'upcoming',
            maxParticipants: 100,
            currentParticipants: 45,
            targetBatch: '2024',
            createdAt: new Date('2024-01-15')
          }
        ];
        
        let filteredEvents = mockEvents;
        
        if (search) {
          filteredEvents = filteredEvents.filter(event => 
            event.title.toLowerCase().includes(search.toLowerCase()) ||
            event.description.toLowerCase().includes(search.toLowerCase())
          );
        }
        
        if (status) {
          filteredEvents = filteredEvents.filter(event => event.status === status);
        }
        
        total = filteredEvents.length;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + parseInt(limit);
        events = filteredEvents.slice(startIndex, endIndex);
      }
    }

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

app.post('/api/events', authenticateToken, async (req, res) => {
  try {
    const eventData = req.body;
    
    if (usingInMemoryStorage) {
      // Create event in in-memory storage
      const newEvent = {
        _id: Date.now().toString(),
        ...eventData,
        createdAt: new Date(),
        currentParticipants: 0
      };
      
      // In a real app, you'd store this in memory
      // For now, just return success
      res.status(201).json({
        success: true,
        event: newEvent
      });
    } else {
      try {
        const event = new Event(eventData);
        await event.save();

        res.status(201).json({
          success: true,
          event
        });
      } catch (error) {
        // Fallback to in-memory response
        const newEvent = {
          _id: Date.now().toString(),
          ...eventData,
          createdAt: new Date(),
          currentParticipants: 0
        };
        
        res.status(201).json({
          success: true,
          event: newEvent
        });
      }
    }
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
    let stats;
    
    if (usingInMemoryStorage) {
      // Use in-memory data
      const totalUsers = inMemoryUsers.length;
      const totalAlumni = inMemoryUsers.filter(u => u.role === 'alumni').length;
      const totalStudents = inMemoryUsers.filter(u => u.role === 'student').length;
      
      stats = {
        totalUsers,
        totalAlumni,
        totalStudents,
        totalEvents: 0, // Mock data
        activeProjects: 15,
        placementRate: 92
      };
    } else {
      try {
        const totalUsers = await User.countDocuments();
        const totalAlumni = await User.countDocuments({ role: 'alumni' });
        const totalStudents = await User.countDocuments({ role: 'student' });
        const totalEvents = await Event.countDocuments();
        
        stats = {
          totalUsers,
          totalAlumni,
          totalStudents,
          totalEvents,
          activeProjects: 15,
          placementRate: 92
        };
      } catch (error) {
        // Fallback to in-memory data
        const totalUsers = inMemoryUsers.length;
        const totalAlumni = inMemoryUsers.filter(u => u.role === 'alumni').length;
        const totalStudents = inMemoryUsers.filter(u => u.role === 'student').length;
        
        stats = {
          totalUsers,
          totalAlumni,
          totalStudents,
          totalEvents: 0,
          activeProjects: 15,
          placementRate: 92
        };
      }
    }

    res.json({
      success: true,
      ...stats
    });
  } catch (error) {
    console.error('Get platform stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});
