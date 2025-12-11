import { prisma } from "@/app/lib/prisma";
import { Job, JobFilters, JobFormData, PaginatedResponse } from "@/types";
import { JobStatus, JobType, ExperienceLevel } from "@/types";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";

/**
 * Generate slug from title
 */
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Create a new job
 */
export async function createJob(
  userId: string,
  data: JobFormData
): Promise<Job> {
  const slug = `${generateSlug(data.title)}-${Date.now()}`;
  
  const job = await prisma.job.create({
    data: {
      ...data,
      slug,
      userId,
      status: JobStatus.ACTIVE,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
        },
      },
      company: true,
    },
  });
  
  return job as Job;
}

/**
 * Get job by ID
 */
export async function getJobById(id: string): Promise<Job | null> {
  const job = await prisma.job.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
        },
      },
      company: true,
    },
  });
  
  if (job) {
    // Increment views
    await prisma.job.update({
      where: { id },
      data: { views: { increment: 1 } },
    });
  }
  
  return job as Job | null;
}

/**
 * Get job by slug
 */
export async function getJobBySlug(slug: string): Promise<Job | null> {
  const job = await prisma.job.findUnique({
    where: { slug },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
        },
      },
      company: true,
    },
  });
  
  if (job) {
    await prisma.job.update({
      where: { slug },
      data: { views: { increment: 1 } },
    });
  }
  
  return job as Job | null;
}

/**
 * Search and filter jobs
 */
export async function searchJobs(
  filters: JobFilters
): Promise<PaginatedResponse<Job>> {
  const {
    search,
    category,
    location,
    jobType,
    experienceLevel,
    salaryMin,
    salaryMax,
    remote,
    featured,
    page = 1,
    limit = DEFAULT_PAGE_SIZE,
  } = filters;

  const skip = (page - 1) * limit;

  // Build where clause
  const where: any = {
    status: JobStatus.ACTIVE,
  };

  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
      { requirements: { contains: search, mode: "insensitive" } },
    ];
  }

  if (category) {
    where.category = category;
  }

  if (location) {
    where.location = { contains: location, mode: "insensitive" };
  }

  if (jobType && jobType.length > 0) {
    where.jobType = { in: jobType };
  }

  if (experienceLevel && experienceLevel.length > 0) {
    where.experienceLevel = { in: experienceLevel };
  }

  if (salaryMin || salaryMax) {
    where.OR = [
      ...(where.OR || []),
      {
        AND: [
          salaryMin ? { salaryMin: { gte: salaryMin } } : {},
          salaryMax ? { salaryMax: { lte: salaryMax } } : {},
        ],
      },
    ];
  }

  if (remote !== undefined) {
    where.remote = remote;
  }

  if (featured !== undefined) {
    where.featured = featured;
  }

  // Get total count
  const total = await prisma.job.count({ where });

  // Get jobs
  const jobs = await prisma.job.findMany({
    where,
    skip,
    take: limit,
    orderBy: [
      { featured: "desc" },
      { postedAt: "desc" },
    ],
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
        },
      },
      company: true,
      _count: {
        select: {
          applications: true,
        },
      },
    },
  });

  return {
    data: jobs as Job[],
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

/**
 * Update job
 */
export async function updateJob(
  jobId: string,
  userId: string,
  data: Partial<JobFormData>
): Promise<Job> {
  // Verify ownership
  const existingJob = await prisma.job.findUnique({
    where: { id: jobId },
  });

  if (!existingJob) {
    throw new Error("Job not found");
  }

  if (existingJob.userId !== userId) {
    throw new Error("Unauthorized: You can only update your own jobs");
  }

  const updateData: any = { ...data };
  
  if (data.title && data.title !== existingJob.title) {
    updateData.slug = `${generateSlug(data.title)}-${Date.now()}`;
  }

  const job = await prisma.job.update({
    where: { id: jobId },
    data: updateData,
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
        },
      },
      company: true,
    },
  });

  return job as Job;
}

/**
 * Delete job
 */
export async function deleteJob(jobId: string, userId: string): Promise<void> {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
  });

  if (!job) {
    throw new Error("Job not found");
  }

  if (job.userId !== userId) {
    throw new Error("Unauthorized: You can only delete your own jobs");
  }

  await prisma.job.delete({
    where: { id: jobId },
  });
}

/**
 * Get jobs by user (recruiter)
 */
export async function getJobsByUser(
  userId: string,
  page: number = 1,
  limit: number = DEFAULT_PAGE_SIZE
): Promise<PaginatedResponse<Job>> {
  const skip = (page - 1) * limit;

  const total = await prisma.job.count({
    where: { userId },
  });

  const jobs = await prisma.job.findMany({
    where: { userId },
    skip,
    take: limit,
    orderBy: { postedAt: "desc" },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
        },
      },
      company: true,
      _count: {
        select: {
          applications: true,
        },
      },
    },
  });

  return {
    data: jobs as Job[],
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

/**
 * Get featured jobs
 */
export async function getFeaturedJobs(limit: number = 6): Promise<Job[]> {
  const jobs = await prisma.job.findMany({
    where: {
      featured: true,
      status: JobStatus.ACTIVE,
    },
    take: limit,
    orderBy: { postedAt: "desc" },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
        },
      },
      company: true,
    },
  });

  return jobs as Job[];
}

/**
 * Update job status
 */
export async function updateJobStatus(
  jobId: string,
  status: JobStatus,
  userId?: string
): Promise<Job> {
  const where: any = { id: jobId };
  
  if (userId) {
    where.userId = userId;
  }

  const job = await prisma.job.update({
    where: { id: jobId },
    data: { status },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
        },
      },
      company: true,
    },
  });

  return job as Job;
}

