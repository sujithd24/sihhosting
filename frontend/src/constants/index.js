// User roles for role-based access control
export const USER_ROLES = {
  ADMIN: 'admin',
  ALUMNI: 'alumni',
  STUDENT: 'student',
};

// Route paths for different user roles
export const ROUTES = {
  // Public routes
  LOGIN: '/login',
  SIGNUP: '/signup',
  
  // Admin routes
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_USERS: '/admin/users',
  ADMIN_CHAT: '/admin/chat',
  ADMIN_EVENTS: '/admin/events',
  ADMIN_ANALYTICS: '/admin/analytics',
  ADMIN_FUNDING: '/admin/funding',
  ADMIN_FREELANCING: '/admin/freelancing',
  ADMIN_DATA_IMPORT: '/admin/data-import',
  
  // Alumni routes
  ALUMNI_DASHBOARD: '/alumni/dashboard',
  ALUMNI_PROFILE: '/alumni/profile',
  ALUMNI_PODS: '/alumni/pods',
  ALUMNI_PROJECTS: '/alumni/projects',
  ALUMNI_CREDITS: '/alumni/credits',
  ALUMNI_EVENTS: '/alumni/events',
  ALUMNI_CHAT: '/alumni/chat',
  ALUMNI_FREELANCING: '/alumni/freelancing',
  ALUMNI_EXPERIENCES: '/alumni/experiences',
  ALUMNI_FUNDING: '/alumni/funding',
  
  // Student routes
  STUDENT_DASHBOARD: '/student/dashboard',
  STUDENT_PROFILE: '/student/profile',
  STUDENT_CONNECT: '/student/connect',
  STUDENT_CHAT: '/student/chat',
  STUDENT_MENTOR_BOT: '/student/mentor-bot',
  STUDENT_PROJECTS: '/student/projects',
  STUDENT_EVENTS: '/student/events',
  STUDENT_SCHOLARSHIPS: '/student/scholarships',
  STUDENT_FUNDING: '/student/funding',
  STUDENT_PODS: '/student/pods',
  STUDENT_TESTIMONIALS: '/student/testimonials',
  
  // Testimonial routes for all roles
  ADMIN_TESTIMONIALS: '/admin/testimonials',
  ALUMNI_TESTIMONIALS: '/alumni/testimonials',
};

// API endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    SIGNUP: '/auth/signup',
    PROFILE: '/auth/profile',
  },
  USERS: '/users',
  EVENTS: '/events',
  PROJECTS: '/projects',
  PODS: '/pods',
  CREDITS: '/credits',
  CHAT: '/chat',
  ANALYTICS: '/analytics',
  SCHOLARSHIPS: '/scholarships',
  FREELANCING: '/freelancers',
  MENTOR_BOT: '/mentor-bot',
  EXPERIENCES: '/experiences',
};

// Event status options
export const EVENT_STATUS = {
  UPCOMING: 'upcoming',
  ONGOING: 'ongoing',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

// Project status options
export const PROJECT_STATUS = {
  DRAFT: 'draft',
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

// Application status options
export const APPLICATION_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  WITHDRAWN: 'withdrawn',
};

// User status options
export const USER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  BLOCKED: 'blocked',
  PENDING: 'pending',
};

// Badge types for gamification
export const BADGE_TYPES = {
  MENTOR: 'mentor',
  CONTRIBUTOR: 'contributor',
  PARTICIPANT: 'participant',
  ORGANIZER: 'organizer',
  SCHOLAR: 'scholar',
  FREELANCER: 'freelancer',
};

// Credit values for different actions
export const CREDIT_VALUES = {
  MENTORING_SESSION: 50,
  PROJECT_COMPLETION: 100,
  EVENT_PARTICIPATION: 25,
  SCHOLARSHIP_CONTRIBUTION: 200,
  POD_ACTIVITY: 30,
  PROFILE_COMPLETION: 20,
};

// Pagination defaults
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
};

// Date formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM DD, YYYY',
  DISPLAY_WITH_TIME: 'MMM DD, YYYY hh:mm A',
  API: 'YYYY-MM-DD',
  API_WITH_TIME: 'YYYY-MM-DDTHH:mm:ss.SSSZ',
};

// File upload limits
export const FILE_LIMITS = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'],
  MAX_FILES: 5,
};

// Chat settings
export const CHAT_SETTINGS = {
  MESSAGE_RETENTION_DAYS: 30,
  MAX_MESSAGE_LENGTH: 1000,
  TYPING_INDICATOR_TIMEOUT: 3000,
};

// Notification types
export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
};

// Local storage keys
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  THEME: 'theme',
  LANGUAGE: 'language',
};

// Socket events for real-time communication
export const SOCKET_EVENTS = {
  // Chat events
  MESSAGE_SENT: 'message_sent',
  MESSAGE_RECEIVED: 'message_received',
  TYPING_START: 'typing_start',
  TYPING_STOP: 'typing_stop',
  
  // Notification events
  NOTIFICATION_RECEIVED: 'notification_received',
  
  // Project events
  PROJECT_UPDATED: 'project_updated',
  APPLICATION_RECEIVED: 'application_received',
  
  // Event events
  EVENT_REMINDER: 'event_reminder',
  EVENT_UPDATED: 'event_updated',
};

// MUI theme colors
export const THEME_COLORS = {
  PRIMARY: '#1976d2',
  SECONDARY: '#dc004e',
  SUCCESS: '#2e7d32',
  ERROR: '#d32f2f',
  WARNING: '#ed6c02',
  INFO: '#0288d1',
};

// Validation rules
export const VALIDATION_RULES = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD_MIN_LENGTH: 8,
  NAME_MIN_LENGTH: 2,
  PHONE: /^[\+]?[1-9][\d]{0,15}$/,
};

// Default values
export const DEFAULTS = {
  AVATAR: '/default-avatar.png',
  BANNER: '/default-banner.jpg',
  COMPANY_LOGO: '/default-company.png',
};

export default {
  USER_ROLES,
  ROUTES,
  API_ENDPOINTS,
  EVENT_STATUS,
  PROJECT_STATUS,
  APPLICATION_STATUS,
  USER_STATUS,
  BADGE_TYPES,
  CREDIT_VALUES,
  PAGINATION,
  DATE_FORMATS,
  FILE_LIMITS,
  CHAT_SETTINGS,
  NOTIFICATION_TYPES,
  STORAGE_KEYS,
  SOCKET_EVENTS,
  THEME_COLORS,
  VALIDATION_RULES,
  DEFAULTS,
};
