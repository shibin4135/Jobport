// Job Categories
export const JOB_CATEGORIES = [
  'Software Engineering',
  'Data Science',
  'Product Management',
  'Design',
  'Marketing',
  'Sales',
  'Operations',
  'Finance',
  'Human Resources',
  'Customer Support',
  'Business Development',
  'Other',
] as const;

// Experience Levels
export const EXPERIENCE_LEVELS = [
  { value: 'ENTRY', label: 'Entry Level (0-2 years)' },
  { value: 'MID', label: 'Mid Level (3-5 years)' },
  { value: 'SENIOR', label: 'Senior Level (6-10 years)' },
  { value: 'EXECUTIVE', label: 'Executive (10+ years)' },
] as const;

// Job Types
export const JOB_TYPES = [
  { value: 'FULL_TIME', label: 'Full Time' },
  { value: 'PART_TIME', label: 'Part Time' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'INTERNSHIP', label: 'Internship' },
  { value: 'FREELANCE', label: 'Freelance' },
] as const;

// Application Status Colors
export const APPLICATION_STATUS_COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  REVIEWING: 'bg-blue-100 text-blue-800',
  SHORTLISTED: 'bg-purple-100 text-purple-800',
  INTERVIEWING: 'bg-indigo-100 text-indigo-800',
  OFFERED: 'bg-green-100 text-green-800',
  ACCEPTED: 'bg-emerald-100 text-emerald-800',
  REJECTED: 'bg-red-100 text-red-800',
  WITHDRAWN: 'bg-gray-100 text-gray-800',
} as const;

// Job Status Colors
export const JOB_STATUS_COLORS = {
  DRAFT: 'bg-gray-100 text-gray-800',
  ACTIVE: 'bg-green-100 text-green-800',
  PAUSED: 'bg-yellow-100 text-yellow-800',
  CLOSED: 'bg-red-100 text-red-800',
  EXPIRED: 'bg-gray-100 text-gray-800',
} as const;

// Company Sizes
export const COMPANY_SIZES = [
  '1-10',
  '11-50',
  '51-200',
  '201-500',
  '501-1000',
  '1000+',
] as const;

// Salary Currencies
export const CURRENCIES = [
  { value: 'USD', label: 'USD ($)' },
  { value: 'EUR', label: 'EUR (€)' },
  { value: 'GBP', label: 'GBP (£)' },
  { value: 'INR', label: 'INR (₹)' },
  { value: 'CAD', label: 'CAD (C$)' },
  { value: 'AUD', label: 'AUD (A$)' },
] as const;

// File Upload Limits
export const MAX_RESUME_SIZE = 5 * 1024 * 1024; // 5MB
export const ALLOWED_RESUME_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

// Pagination
export const DEFAULT_PAGE_SIZE = 12;
export const MAX_PAGE_SIZE = 100;

// Rate Limiting
export const RATE_LIMIT = {
  API: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests per window
  },
  AUTH: {
    windowMs: 15 * 60 * 1000,
    max: 5, // 5 login attempts per window
  },
  JOB_POST: {
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // 10 job posts per hour
  },
} as const;

// SEO
export const DEFAULT_METADATA = {
  title: 'JobPort - Find Your Dream Job',
  description: 'Discover thousands of job opportunities. Connect with top employers and advance your career.',
  keywords: 'jobs, careers, employment, job search, hiring, recruitment',
} as const;

// Routes
export const ROUTES = {
  HOME: '/',
  JOBS: '/jobs',
  JOB_DETAIL: (id: string) => `/jobs/${id}`,
  POST_JOB: '/post-job',
  DASHBOARD: '/dashboard',
  RECRUITER_DASHBOARD: '/recruiter',
  ADMIN_DASHBOARD: '/admin',
  PROFILE: '/profile',
  APPLICATIONS: '/applications',
  SAVED_JOBS: '/saved-jobs',
  MESSAGES: '/messages',
  COMPANIES: '/companies',
  SIGN_IN: '/auth/signin',
  SIGN_UP: '/auth/signup',
} as const;

// API Routes
export const API_ROUTES = {
  JOBS: '/api/jobs',
  APPLICATIONS: '/api/applications',
  MESSAGES: '/api/messages',
  NOTIFICATIONS: '/api/notifications',
  COMPANIES: '/api/companies',
  ADMIN: '/api/admin',
  UPLOAD: '/api/upload',
  RECOMMENDATIONS: '/api/recommendations',
} as const;

