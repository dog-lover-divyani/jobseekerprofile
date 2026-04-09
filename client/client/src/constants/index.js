// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
export const UPLOADS_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '') || 'http://localhost:5000';

// User Roles
export const USER_ROLES = {
  JOB_SEEKER: 'jobseeker',
  EMPLOYER: 'employer',
};

// Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  JOBS: '/',
  JOB_DETAILS: '/jobs/:id',
  SEEKER_DASHBOARD: '/seeker',
  EMPLOYER_DASHBOARD: '/employer',
  PROFILE: '/profile',
  USER_PROFILE: '/user/:id',
  SAVED_JOBS: '/saved-jobs',
  JOB_ALERTS: '/job-alerts',
  PRIVACY: '/privacy-policy',
  TERMS: '/terms-of-service',
};

// Local Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
};

// Application Status
export const APPLICATION_STATUS = {
  APPLIED: 'Applied',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
};
