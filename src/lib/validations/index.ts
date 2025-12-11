import { z } from 'zod';
import { JobType, ExperienceLevel, UserRole, ApplicationStatus } from '@prisma/client';

// User validation
export const userProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  bio: z.string().max(500).optional(),
  phone: z.string().regex(/^\+?[\d\s-()]+$/, 'Invalid phone number').optional(),
  location: z.string().max(100).optional(),
  role: z.nativeEnum(UserRole).optional(),
});

// Job validation
export const jobSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200).trim(),
  description: z.string().min(50, 'Description must be at least 50 characters').trim(),
  requirements: z.string().optional().or(z.literal('')),
  benefits: z.string().optional().or(z.literal('')),
  location: z.string().min(2, 'Location is required').trim(),
  remote: z.boolean().default(false),
  jobType: z.nativeEnum(JobType, {
    errorMap: () => ({ message: 'Invalid job type. Please select a valid job type.' }),
  }),
  experienceLevel: z.nativeEnum(ExperienceLevel, {
    errorMap: () => ({ message: 'Invalid experience level. Please select a valid experience level.' }),
  }),
  category: z.string().min(1, 'Category is required').trim(),
  salaryMin: z.number().int().positive().optional().or(z.undefined()),
  salaryMax: z.number().int().positive().optional().or(z.undefined()),
  salaryCurrency: z.string().default('USD'),
  expiresAt: z.coerce.date().optional(),
}).refine(
  (data) => {
    if (data.salaryMin && data.salaryMax) {
      return data.salaryMax >= data.salaryMin;
    }
    return true;
  },
  {
    message: 'Maximum salary must be greater than or equal to minimum salary',
    path: ['salaryMax'],
  }
);

// Application validation
export const applicationSchema = z.object({
  coverLetter: z.string().max(2000).optional(),
  jobId: z.string().uuid('Invalid job ID'),
});

// Company validation
export const companySchema = z.object({
  name: z.string().min(2, 'Company name must be at least 2 characters').max(100),
  description: z.string().max(1000).optional(),
  website: z.string().url('Invalid website URL').optional().or(z.literal('')),
  industry: z.string().max(100).optional(),
  size: z.string().optional(),
  location: z.string().max(100).optional(),
  foundedYear: z.number().int().min(1800).max(new Date().getFullYear()).optional(),
});

// Message validation
export const messageSchema = z.object({
  content: z.string().min(1, 'Message cannot be empty').max(5000),
  receiverId: z.string().uuid('Invalid receiver ID'),
  jobId: z.string().uuid().optional(),
  applicationId: z.string().uuid().optional(),
});

// Search/Filter validation
export const jobFiltersSchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  location: z.string().optional(),
  jobType: z.array(z.nativeEnum(JobType)).optional(),
  experienceLevel: z.array(z.nativeEnum(ExperienceLevel)).optional(),
  salaryMin: z.coerce.number().int().positive().optional(),
  salaryMax: z.coerce.number().int().positive().optional(),
  remote: z.coerce.boolean().optional(),
  featured: z.coerce.boolean().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(12),
});

// Application status update
export const applicationStatusSchema = z.object({
  status: z.nativeEnum(ApplicationStatus, {
    errorMap: () => ({ message: 'Invalid status. Please select a valid application status.' }),
  }),
});

// Resume upload validation (file size and type checked separately)
export const resumeUploadSchema = z.object({
  fileName: z.string().min(1),
  fileSize: z.number().int().positive().max(5 * 1024 * 1024), // 5MB
  mimeType: z.enum(['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
});

// Pagination schema
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(12),
});

// User skill schema
export const userSkillSchema = z.object({
  name: z.string().min(1, 'Skill name is required').max(50),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']),
});

