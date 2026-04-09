import axios from 'axios';
import { API_BASE_URL, STORAGE_KEYS } from '../constants';

// Create axios instance
const API = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add token to requests
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear storage and redirect to login
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API Service Functions
export const authService = {
  login: (credentials) => API.post('/auth/login', credentials),
  register: (userData) => API.post('/auth/register', userData),
  logout: () => API.post('/auth/logout'),
};

export const jobService = {
  getAll: (params = {}) => API.get('/jobs', { params }),
  getById: (id) => API.get(`/jobs/${id}`),
  getMyJobs: () => API.get('/jobs/my'),
  getRecommended: () => API.get('/jobs/recommended'),
  create: (jobData) => API.post('/jobs', jobData),
  update: (id, jobData) => API.put(`/jobs/${id}`, jobData),
  delete: (id) => API.delete(`/jobs/${id}`),
  apply: (jobId, applicationData) => {
    const formData = new FormData();
    if (applicationData.resume) formData.append('resume', applicationData.resume);
    if (applicationData.coverLetter) formData.append('coverLetter', applicationData.coverLetter);
    return API.post(`/applications/apply/${jobId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  quickApply: (jobId) => {
    const formData = new FormData();
    return API.post(`/applications/apply/${jobId}`, formData);
  },
};

export const applicationService = {
  getMyApplications: () => API.get('/applications/my'),
  getApplicationsByJob: (jobId) => API.get(`/applications/job/${jobId}`),
  getApplicationById: (id) => API.get(`/applications/${id}`),
  updateStatus: (applicationId, status) =>
    API.put(`/applications/status/${applicationId}`, { status }),
};

export const userService = {
  getProfile: () => API.get('/users/profile'),
  updateProfile: (userData) => API.put('/users/profile', userData),
  getUserById: (id) => API.get(`/users/${id}`),
};

export const savedJobService = {
  saveJob: (jobId) => API.post(`/saved-jobs/${jobId}`),
  unsaveJob: (jobId) => API.delete(`/saved-jobs/${jobId}`),
  getSavedJobs: () => API.get('/saved-jobs'),
  checkSaved: (jobId) => API.get(`/saved-jobs/check/${jobId}`),
};

export const jobAlertService = {
  create: (alertData) => API.post('/job-alerts', alertData),
  getAll: () => API.get('/job-alerts'),
  update: (id, alertData) => API.put(`/job-alerts/${id}`, alertData),
  delete: (id) => API.delete(`/job-alerts/${id}`),
  getMatches: (id) => API.get(`/job-alerts/${id}/matches`),
};

export const analyticsService = {
  getProfileAnalytics: () => API.get('/analytics/profile'),
  getJobAnalytics: () => API.get('/analytics/jobs'),
  incrementProfileViews: (userId) => API.post(`/analytics/profile/${userId}/view`),
};

export const subscriberService = {
  subscribe: (email) => API.post('/subscribers', { email }),
};

export default API;
