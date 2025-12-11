import { 
  UserRole, 
  JobType, 
  ExperienceLevel, 
  JobStatus, 
  ApplicationStatus,
  NotificationType,
  SkillLevel 
} from '@prisma/client';

// User types
export interface UserProfile {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  role: UserRole;
  bio: string | null;
  phone: string | null;
  location: string | null;
  company?: Company;
  skills?: UserSkill[];
  resume?: Resume;
}

export interface UserSkill {
  id: string;
  name: string;
  level: SkillLevel;
}

// Company types
export interface Company {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  website: string | null;
  logo: string | null;
  industry: string | null;
  size: string | null;
  location: string | null;
  foundedYear: number | null;
}

// Job types
export interface Job {
  id: string;
  title: string;
  slug: string;
  description: string;
  requirements: string | null;
  benefits: string | null;
  location: string;
  remote: boolean;
  jobType: JobType;
  experienceLevel: ExperienceLevel;
  category: string;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string;
  status: JobStatus;
  featured: boolean;
  views: number;
  applicationsCount: number;
  postedAt: Date;
  expiresAt: Date | null;
  user?: UserProfile;
  company?: Company;
}

export interface JobFilters {
  search?: string;
  category?: string;
  location?: string;
  jobType?: JobType[];
  experienceLevel?: ExperienceLevel[];
  salaryMin?: number;
  salaryMax?: number;
  remote?: boolean;
  featured?: boolean;
}

// Application types
export interface Application {
  id: string;
  status: ApplicationStatus;
  coverLetter: string | null;
  resumeUrl: string | null;
  appliedAt: Date;
  job: Job;
  user: UserProfile;
}

// Message types
export interface Message {
  id: string;
  content: string;
  read: boolean;
  createdAt: Date;
  sender: UserProfile;
  receiver: UserProfile;
  jobId?: string | null;
  applicationId?: string | null;
}

// Notification types
export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  link: string | null;
  createdAt: Date;
}

// Resume types
export interface Resume {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  parsedData: ParsedResumeData | null;
  uploadedAt: Date;
}

export interface ParsedResumeData {
  skills: string[];
  experience: WorkExperience[];
  education: Education[];
  summary?: string;
}

export interface WorkExperience {
  title: string;
  company: string;
  duration: string;
  description?: string;
}

export interface Education {
  degree: string;
  institution: string;
  year?: string;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Analytics types
export interface DashboardStats {
  totalJobs: number;
  activeJobs: number;
  totalApplications: number;
  pendingApplications: number;
  totalViews: number;
  savedJobs: number;
}

export interface RecruiterStats extends DashboardStats {
  jobsPosted: number;
  applicantsReceived: number;
  averageApplicationsPerJob: number;
}

export interface AdminStats extends DashboardStats {
  totalUsers: number;
  totalRecruiters: number;
  totalJobSeekers: number;
  totalCompanies: number;
  platformGrowth: {
    users: number;
    jobs: number;
    applications: number;
  };
}

// Form types
export interface JobFormData {
  title: string;
  description: string;
  requirements?: string;
  benefits?: string;
  location: string;
  remote: boolean;
  jobType: JobType;
  experienceLevel: ExperienceLevel;
  category: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  expiresAt?: Date;
}

export interface ApplicationFormData {
  coverLetter?: string;
  resumeFile?: File;
}

export interface CompanyFormData {
  name: string;
  description?: string;
  website?: string;
  logo?: File | string;
  industry?: string;
  size?: string;
  location?: string;
  foundedYear?: number;
}

// Re-export Prisma enums
export { UserRole, JobType, ExperienceLevel, JobStatus, ApplicationStatus, NotificationType, SkillLevel };

