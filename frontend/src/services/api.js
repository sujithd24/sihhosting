import axios from 'axios';

// Backend origin. In production the Express server serves this build itself,
// so the API lives on the same origin as the page ('' = relative URLs).
// In `npm run dev` the Vite server is separate, so point at the local backend.
// Set VITE_BACKEND_URL at build time only if the backend is hosted elsewhere.
const BACKEND_ORIGIN = (
  import.meta.env.VITE_BACKEND_URL ?? (import.meta.env.DEV ? 'http://localhost:5002' : '')
).replace(/\/$/, '');

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || `${BACKEND_ORIGIN}/api`;

// Socket.IO server URL (undefined = connect to the page's own origin)
export const SOCKET_URL = BACKEND_ORIGIN || undefined;

// Log the resolved API base URL (helps when env is missing)
console.log('API base URL:', API_BASE_URL);

// Create axios instance with default configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token to all requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication API endpoints
export const authAPI = {
  // Login user with email, password, and role
  login: (credentials) => api.post('/auth/login', credentials),
  
  // Register new user
  signup: (userData) => api.post('/auth/signup', userData),
  
  // Get current user profile
  getProfile: () => api.get('/auth/profile'),
  
  // Update user profile
  updateProfile: (userData) => api.put('/auth/profile', userData),
};

// Users management API (Admin only)
export const usersAPI = {
  // Get all users with pagination and filters
  getUsers: (params) => api.get('/users', { params }),
  // Search students by batch/name
  searchStudents: (params) => api.get('/users', { params: { role: 'student', ...params } }),
  
  // Get user by ID
  getUserById: (id) => api.get(`/users/${id}`),
  
  // Create new user
  createUser: (userData) => api.post('/users', userData),
  
  // Bulk create users
  createUsersBulk: (usersData) => api.post('/users/bulk', { users: usersData }),

  // Bulk delete users
  deleteUsersBulk: (userIds) => api.post('/users/bulk-delete', { userIds }),

  // Reset passwords (strategy: 'dob' | 'specific')
  resetPasswords: (userIds, strategy, password, requireChange = true) => 
    api.post('/users/reset-password', { userIds, strategy, password, requireChange }),
  
  // Update user
  updateUser: (id, userData) => api.put(`/users/${id}`, userData),
  
  // Delete user
  deleteUser: (id) => api.delete(`/users/${id}`),
  
  // Block/Unblock user
  toggleUserStatus: (id) => api.patch(`/users/${id}/toggle-status`),
  
  // Block user
  blockUser: (userId) => api.post(`/users/${userId}/block`),
  
  // Unblock user
  unblockUser: (userId) => api.delete(`/users/${userId}/block`),
  
  // Get blocked users
  getBlockedUsers: () => api.get('/users/blocked'),
  
  // Connections
  getConnections: () => api.get('/users/connections'),
  getConnectionRequests: () => api.get('/users/connection-requests'),
  sendConnectionRequest: (userId, message) => api.post(`/users/${userId}/connect`, { message }),
  acceptConnection: (userId) => api.post(`/users/${userId}/accept-connection`),
  rejectConnection: (userId) => api.post(`/users/${userId}/reject-connection`),
  removeConnection: (userId) => api.delete(`/users/connections/${userId}`),
  
  // Notifications
  getNotifications: () => api.get('/users/notifications'),
  markNotificationRead: (notificationId) => api.put(`/users/notifications/${notificationId}/read`),
};

// Events API
export const eventsAPI = {
  // Get all events
  getEvents: (params) => api.get('/events', { params }),
  
  // Get my events (registered events)
  getMyEvents: () => api.get('/events/my-events'),
  
  // Get event by ID
  getEventById: (id) => api.get(`/events/${id}`),
  
  // Create new event
  createEvent: (eventData) => api.post('/events', eventData),
  
  // Update event
  updateEvent: (id, eventData) => api.put(`/events/${id}`, eventData),
  
  // Delete event
  deleteEvent: (id) => api.delete(`/events/${id}`),
  
  // Register for event
  registerForEvent: (eventId) => api.post(`/events/${eventId}/register`),
  
  // Unregister from event
  unregisterFromEvent: (eventId) => api.post(`/events/${eventId}/unregister`),
  
  // Send event reminder
  sendEventReminder: (eventId) => api.post(`/events/${eventId}/remind`),
  
  // Check event registration status
  getEventRegistrationStatus: (eventId) => api.get(`/events/${eventId}/registration-status`),
  // Update participation
  updateParticipation: (eventId, { userId, attended }) => api.post(`/events/${eventId}/participation`, { userId, attended }),
};

// Projects API
export const projectsAPI = {
  // Get all projects
  getProjects: (params) => api.get('/projects', { params }),
  
  // Get project by ID
  getProjectById: (id) => api.get(`/projects/${id}`),
  
  // Create new project
  createProject: (projectData) => api.post('/projects', projectData),
  
  // Update project
  updateProject: (id, projectData) => api.put(`/projects/${id}`, projectData),
  
  // Delete project
  deleteProject: (id) => api.delete(`/projects/${id}`),
  
  // Apply for project
  applyForProject: (projectId, applicationData) => 
    api.post(`/projects/${projectId}/apply`, applicationData),
  
  // Approve project application
  approveApplication: (applicationId) => 
    api.patch(`/project-applications/${applicationId}/status`, { status: 'approved' }),
  
  // Reject project application
  rejectApplication: (applicationId) => 
    api.patch(`/project-applications/${applicationId}/status`, { status: 'rejected' }),
  
  // Get project applications (for alumni)
  getProjectApplications: () => api.get('/projects/applications'),
  
  // Get my project applications (for students)
  getMyProjectApplications: () => api.get('/projects/my-applications'),

  // Progress updates
  postProgress: (projectId, { text, imageBase64 }) => api.post(`/projects/${projectId}/progress`, { text, imageBase64 }),
  getProgress: (projectId) => api.get(`/projects/${projectId}/progress`),
};

// Pods API (Skill Exchange)
export const podsAPI = {
  // Get all pods
  getPods: (params) => api.get('/pods', { params }),
  
  // Get pod by ID
  getPodById: (id) => api.get(`/pods/${id}`),
  
  // Create new pod
  createPod: (podData) => api.post('/pods', podData),
  
  // Join pod
  joinPod: (podId) => api.post(`/pods/${podId}/join`),
  
  // Leave pod
  leavePod: (podId) => api.post(`/pods/${podId}/leave`),
  
  // Get user's pods
  getUserPods: () => api.get('/pods/my-pods'),

  // Get pod group chat
  getPodChat: (podId) => api.get(`/pods/${podId}/chat`),
};

// Credits and Badges API
export const creditsAPI = {
  // Get user credits
  getCredits: () => api.get('/credits'),
  
  // Get user badges
  getBadges: () => api.get('/credits/badges'),
  
  // Get user transactions
  getTransactions: () => api.get('/credits/transactions'),
  // Credits by month for charts
  getCreditsByMonth: () => api.get('/credits/by-month'),
  
  // Award credits
  awardCredits: (userId, credits, reason) => 
    api.post('/credits/award', { userId, credits, reason }),
  
  // Redeem credits
  redeemCredits: (amount, purpose) => 
    api.post('/credits/redeem', { amount, purpose }),
};

// Chat API
export const chatAPI = {
  // Get all conversations for current user
  getConversations: () => api.get('/chat/conversations'),
  
  // Get messages for a specific chat
  getMessages: (chatId) => api.get(`/chat/${chatId}/messages`),
  
  // Create or get existing chat with a user
  createChat: (participantId) => api.post('/chat/create', { participantId }),
  
  // Send message (for non-real-time fallback)
  sendMessage: (chatId, message) => api.post(`/chat/${chatId}/messages`, message),
  
  // Get user's chats (alternative endpoint)
  getUserChats: () => api.get('/chat'),
  
  // Get chats (alias for getUserChats)
  getChats: () => api.get('/chat'),
  
  // Delete chat
  deleteChat: (chatId) => api.delete(`/chat/${chatId}`),
  
  // Get available users for chat
  getAvailableUsers: () => api.get('/chat/available-users'),
  
  // Pin/Unpin chat
  pinChat: (chatId) => api.post(`/chat/${chatId}/pin`),
  unpinChat: (chatId) => api.delete(`/chat/${chatId}/pin`),
  
  // Get pinned chats
  getPinnedChats: () => api.get('/chat/pinned'),
};

// Analytics API (Admin only)
export const analyticsAPI = {
  // Get user analytics
  getUserAnalytics: (params) => api.get('/analytics/users', { params }),
  
  // Get event analytics
  getEventAnalytics: (params) => api.get('/analytics/events', { params }),
  
  // Get project analytics
  getProjectAnalytics: (params) => api.get('/analytics/projects', { params }),
  
  // Get overall platform statistics
  getPlatformStats: () => api.get('/analytics/platform-stats'),
  
  // Get placement trend data
  getPlacementTrend: () => api.get('/analytics/placement-trend'),
  
  // Get monthly activity data
  getMonthlyActivity: () => api.get('/analytics/monthly-activity'),
  
  // Get company distribution data
  getCompanyDistribution: () => api.get('/analytics/company-distribution'),
  
  // Get stored placement trend data
  getPlacementTrendStored: () => api.get('/analytics/placement-trend-stored'),
  
  // Get stored monthly activity data
  getMonthlyActivityStored: () => api.get('/analytics/monthly-activity-stored'),
};


// Scholarships API
export const scholarshipsAPI = {
  // Get all scholarships
  getScholarships: (params) => api.get('/scholarships', { params }),
  
  // Create scholarship
  createScholarship: (scholarshipData) => api.post('/scholarships', scholarshipData),
  
  // Apply for scholarship
  applyForScholarship: (scholarshipId, applicationData) => 
    api.post(`/scholarships/${scholarshipId}/apply`, applicationData),
  
  // Approve scholarship application
  approveScholarship: (scholarshipId, applicationId) => 
    api.post(`/scholarships/${scholarshipId}/applications/${applicationId}/approve`),

  // Alumni contributions summary/list
  getAlumniContributions: () => api.get('/alumni-contributions'),
};

// Admin notifications API
export const adminAPI = {
  sendEmail: ({ to, subject, text, html }) => api.post('/admin/notify-email', { to, subject, text, html }),
};

// Funding API
export const fundingAPI = {
  // Students
  createRequest: ({ amountNeeded, reason }) => api.post('/funding/requests', { amountNeeded, reason }),
  listRequests: (params) => api.get('/funding/requests', { params }),
  getStudentHistory: (studentId) => api.get(`/funding/students/${studentId}/history`),
  // Alumni/Admin
  contribute: (requestId, amount) => api.post(`/funding/requests/${requestId}/contribute`, { amount }),
  getAnalytics: () => api.get('/funding/analytics'),
  createCheckoutSession: (requestId, amount) => api.post(`/funding/requests/${requestId}/checkout`, { amount }),
  // Admin only
  getAllContributions: (params = {}) => api.get('/funding/contributions', { params }),
  approveRequest: (requestId) => api.patch(`/funding/requests/${requestId}/approve`),
  rejectRequest: (requestId) => api.patch(`/funding/requests/${requestId}/reject`),
};

// Freelancing API
export const freelancingAPI = {
  // Get freelancers
  getFreelancers: (params) => api.get('/freelancers', { params }),
  
  // Get current user's freelancer profile
  getFreelancerProfile: () => api.get('/freelancers/profile'),
  
  // Create freelancer profile
  createFreelancerProfile: (profileData) => api.post('/freelancers', profileData),
  
  // Update freelancer profile
  updateFreelancerProfile: (profileData) => api.put('/freelancers/profile', profileData),

  // Update availability (active/inactive)
  setAvailability: (isActive) => api.post('/freelancers/availability', { isActive }),

  // Admin: update freelancer status
  updateFreelancerStatus: (id, status) => api.patch(`/freelancers/${id}/status`, { status }),
  
  // Get freelancer by ID
  getFreelancerById: (id) => api.get(`/freelancers/${id}`),
  
  // Contact freelancer
  contactFreelancer: (freelancerId, message) => 
    api.post(`/freelancers/${freelancerId}/contact`, { message }),
  
  // Get freelance projects for current user
  getFreelanceProjects: () => api.get('/freelancers/projects'),
  
  // Get inquiries for current user
  getInquiries: () => api.get('/freelancers/inquiries'),
  
  // Admin analytics
  getAnalytics: () => api.get('/freelancers/analytics'),
};

// MentorBot API
export const mentorBotAPI = {
  // Ask question to MentorBot
  askQuestion: (question) => api.post('/mentor-bot/ask', { question }),
  
  // Get question history
  getQuestionHistory: (params) => api.get('/mentor-bot/history', { params }),
  
  // Escalate question to alumni
  escalateQuestion: (questionId, alumniId) => 
    api.post(`/mentor-bot/${questionId}/escalate`, { alumniId }),
  
  // Get user's questions
  getUserQuestions: () => api.get('/mentor-bot/user-questions'),
  
  // Get most asked questions
  getMostAskedQuestions: () => api.get('/mentor-bot/most-asked'),
  
  // Get active alumni suggestions
  getActiveAlumni: (params) => api.get('/mentor-bot/active-alumni', { params }),
};

// Experiences API
export const experiencesAPI = {
  // Get all experiences
  getExperiences: (params) => api.get('/experiences', { params }),
  
  // Get experience by ID
  getExperienceById: (id) => api.get(`/experiences/${id}`),
  
  // Create new experience
  createExperience: (experienceData) => api.post('/experiences', experienceData),
  
  // Update experience
  updateExperience: (id, experienceData) => api.put(`/experiences/${id}`, experienceData),
  
  // Delete experience
  deleteExperience: (id) => api.delete(`/experiences/${id}`),
  
  // Get experiences by category
  getExperiencesByCategory: (category) => api.get(`/experiences/category/${category}`),
  
  // Get experiences by author
  getExperiencesByAuthor: (authorId) => api.get(`/experiences/author/${authorId}`),
};

// Mentorships API
export const mentorshipsAPI = {
  // Add a student to mentor's study list (optional pod link)
  addMentee: ({ studentId, podId }) => api.post('/mentorships', { studentId, podId }),
  // Remove a student from study list
  removeMentee: (studentId) => api.delete(`/mentorships/${studentId}`),
  // Get my mentees and limit
  getMyMentees: () => api.get('/mentorships/my-mentees'),
  // Update mentee limit for current mentor
  updateLimit: (limit) => api.put('/mentorships/limit', { limit }),
  // Student creates mentorship request
  requestMentorship: (alumniId, message) => api.post('/mentorships/request', { alumniId, message }),
  // Alumni list incoming requests
  listRequests: () => api.get('/mentorships/requests'),
  // Alumni act on request
  actOnRequest: (requestId, action) => api.post(`/mentorships/requests/${requestId}/${action}`),
};

// Testimonial API endpoints
export const testimonialsAPI = {
  // Get testimonials received by a user
  getReceived: (userId, params = {}) => api.get(`/testimonials/received/${userId}`, { params }),
  
  // Get testimonials sent by a user
  getSent: (userId, params = {}) => api.get(`/testimonials/sent/${userId}`, { params }),
  
  // Create a new testimonial
  create: (data) => api.post('/testimonials', data),
  
  // Update a testimonial
  update: (id, data) => api.put(`/testimonials/${id}`, data),
  
  // Delete a testimonial
  delete: (id) => api.delete(`/testimonials/${id}`),
  
  // Get all testimonials (Admin only)
  getAll: (params = {}) => api.get('/testimonials', { params }),
  
  // Approve/Reject testimonial (Admin only)
  approve: (id, isApproved) => api.patch(`/testimonials/${id}/approve`, { isApproved }),
  
  // Get testimonial statistics
  getStats: (userId) => api.get(`/testimonials/stats/${userId}`),
};

// Test webhook endpoint for funding
export const testWebhookAPI = {
  processSession: (sessionId) => api.post('/funding/test-webhook', { sessionId }),
};

export default api;
