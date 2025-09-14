# Alumni Networking Platform

A comprehensive role-based alumni networking platform built with React, Express, and MongoDB. This platform connects students with alumni for mentorship, project collaboration, and professional networking.

## 🏗️ Project Structure

```
alumni-networking-platform/
├── frontend/                 # React Vite + MUI Frontend
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── admin/       # Admin-specific components
│   │   │   ├── alumni/      # Alumni-specific components
│   │   │   ├── student/     # Student-specific components
│   │   │   ├── auth/        # Authentication components
│   │   │   └── shared/      # Shared components
│   │   ├── contexts/        # React contexts
│   │   ├── services/        # API services
│   │   ├── constants/       # Application constants
│   │   └── utils/           # Utility functions
│   ├── package.json
│   └── vite.config.js
├── backend/                  # Express + MongoDB Backend
│   ├── server.js            # Main server file
│   ├── package.json
│   └── node_modules/
├── package.json             # Root package.json
└── README.md
```

## ✨ Features

### 🔐 Authentication & Role-Based Access
- **Login/Signup** with role selection (Student/Alumni/Admin)
- **JWT-based authentication** with role-based route protection
- **Protected routes** that redirect users based on their roles

### 👨‍💼 Admin Dashboard
- **User Management**: View, edit, block, and delete users
- **Event Management**: Create, edit, and manage events with automatic reminders
- **Analytics**: Platform statistics with interactive charts
- **Scholarship Management**: Approve student scholarships
- **Freelancing Oversight**: Monitor freelancing activities

### 🎓 Alumni Dashboard
- **Profile Management**: Edit personal information, skills, and social links
- **Project Creation**: Post projects for students to apply
- **Skill Exchange Pods**: AI-matched collaboration groups
- **Credits & Badges**: Gamification system for engagement
- **Event Participation**: Register and attend networking events
- **Real-time Chat**: Connect with students
- **Freelancing**: Offer services to students

### 🎒 Student Dashboard
- **Profile Setup**: Upload resume and edit skills
- **Alumni Connection**: Search and connect with alumni by domain, batch, company
- **MentorBot**: AI-powered mentor for career guidance
- **Project Applications**: Apply for alumni projects and track progress
- **Event Registration**: Attend networking events
- **Real-time Chat**: Communicate with alumni

## 🛠️ Technology Stack

### Frontend
- **React 18** with Vite for fast development
- **Material-UI (MUI)** for beautiful, responsive UI components
- **React Router** for client-side routing
- **Axios** for API communication
- **Recharts** for data visualization
- **Socket.io** for real-time features

### Backend
- **Express.js** for RESTful API
- **MongoDB** with Mongoose for data persistence
- **JWT** for authentication
- **bcryptjs** for password hashing
- **CORS** for cross-origin requests

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- MongoDB Atlas account (or local MongoDB)
- Git

### 1. Clone the Repository
```bash
git clone <repository-url>
cd alumni-networking-platform
```

### 2. Install All Dependencies
```bash
npm run install:all
```

### 3. Environment Setup

Create a `.env` file in the `backend/` directory:
```env
PORT=5000
JWT_SECRET=your-super-secret-jwt-key
MONGODB_URI=mongodb+srv://kavyaal23_db_user:kd@al137@aluminidats.rfiyotw.mongodb.net/?retryWrites=true&w=majority&appName=aluminidats
NODE_ENV=development
```

### 4. Start the Application

#### Option 1: Start Both Frontend and Backend (Recommended)
```bash
npm run dev
```

#### Option 2: Start Separately
```bash
# Terminal 1 - Start Backend
npm run backend:dev

# Terminal 2 - Start Frontend
npm run frontend:dev
```

### 5. Access the Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/api/health

## 📁 Directory Structure Details

### Frontend (`/frontend`)
- **React Vite** application with hot reload
- **Material-UI** components for consistent design
- **Modular component structure** for maintainability
- **Context-based state management** for authentication
- **Axios services** for API communication

### Backend (`/backend`)
- **Express.js** server with RESTful API
- **MongoDB** integration with Mongoose
- **JWT authentication** middleware
- **CORS** configuration for frontend communication
- **Modular route structure** for scalability

## 🔧 Development Commands

### Root Level Commands
```bash
npm run dev              # Start both frontend and backend in development mode
npm run start            # Start production build
npm run install:all      # Install dependencies for all projects
npm run build            # Build frontend for production
```

### Frontend Commands
```bash
cd frontend
npm run dev              # Start Vite development server
npm run build            # Build for production
npm run preview          # Preview production build
npm run lint             # Run ESLint
```

### Backend Commands
```bash
cd backend
npm run dev              # Start with nodemon (auto-restart)
npm start                # Start production server
```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User registration
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Users (Admin)
- `GET /api/users` - Get all users with filters
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `PATCH /api/users/:id/toggle-status` - Block/unblock user

### Events
- `GET /api/events` - Get all events
- `POST /api/events` - Create event
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event
- `POST /api/events/:id/remind` - Send event reminder

### Analytics
- `GET /api/analytics/platform-stats` - Get platform statistics

## 🎯 Usage Guide

### 1. First Time Setup
1. Start the application using `npm run dev`
2. Navigate to http://localhost:5173
3. Click "Sign up" to create an account
4. Select your role (Student/Alumni/Admin)
5. Fill in the registration form

### 2. Admin Features
- Access admin dashboard at `/admin/dashboard`
- Manage users, events, and view analytics
- Create events and send reminders
- Monitor platform activity

### 3. Alumni Features
- Access alumni dashboard at `/alumni/dashboard`
- Create and manage projects
- Connect with students
- Participate in skill exchange pods
- Earn credits and badges

### 4. Student Features
- Access student dashboard at `/student/dashboard`
- Search and connect with alumni
- Use MentorBot for career guidance
- Apply for projects
- Attend networking events

## 🔑 Key Features Explained

### Role-Based Access Control
- Each user has a specific role (Admin/Alumni/Student)
- Routes are protected based on user roles
- Users are redirected to appropriate dashboards after login

### Real-time Features
- Chat functionality between alumni and students
- Event reminders and notifications
- Live updates for project applications

### Gamification
- Credits system for alumni engagement
- Badges for achievements
- Leaderboards and progress tracking

### AI-Powered MentorBot
- Answers common career questions
- Escalates complex queries to human alumni
- Learns from interactions to improve responses

## 🚀 Deployment

### Frontend Deployment
```bash
cd frontend
npm run build
# Deploy the 'dist' folder to your hosting service
```

### Backend Deployment
```bash
cd backend
npm start
# Deploy to your server (Heroku, AWS, etc.)
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please contact the development team or create an issue in the repository.

---

**Built with ❤️ for the alumni community**

## 🔧 Troubleshooting

### Common Issues

1. **Port already in use**: Make sure ports 5000 and 5173 are available
2. **MongoDB connection error**: Check your MongoDB URI in the .env file
3. **Frontend build errors**: Ensure all dependencies are installed with `npm run install:all`
4. **CORS errors**: Verify backend CORS configuration allows frontend origin

### Development Tips

- Use `npm run dev` to start both servers simultaneously
- Check browser console for frontend errors
- Check terminal for backend errors
- Use MongoDB Compass to view database data
- Use Postman to test API endpoints
