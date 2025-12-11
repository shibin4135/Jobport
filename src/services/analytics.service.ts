import { prisma } from "@/app/lib/prisma";
import { DashboardStats, RecruiterStats, AdminStats } from "@/types";
import { UserRole, JobStatus, ApplicationStatus } from "@prisma/client";

/**
 * Get dashboard stats for job seeker
 */
export async function getJobSeekerStats(userId: string): Promise<DashboardStats> {
  const [totalJobs, activeJobs, totalApplications, pendingApplications, totalViews, savedJobs] =
    await Promise.all([
      prisma.job.count({ where: { status: JobStatus.ACTIVE } }),
      prisma.job.count({ where: { status: JobStatus.ACTIVE } }),
      prisma.application.count({ where: { userId } }),
      prisma.application.count({
        where: { userId, status: ApplicationStatus.PENDING },
      }),
      prisma.job.aggregate({
        where: { status: JobStatus.ACTIVE },
        _sum: { views: true },
      }),
      prisma.savedJob.count({ where: { userId } }),
    ]);

  return {
    totalJobs,
    activeJobs,
    totalApplications,
    pendingApplications,
    totalViews: totalViews._sum.views || 0,
    savedJobs,
  };
}

/**
 * Get dashboard stats for recruiter
 */
export async function getRecruiterStats(userId: string): Promise<RecruiterStats> {
  const [jobsPosted, applicantsReceived, applications, jobs] = await Promise.all([
    prisma.job.count({ where: { userId } }),
    prisma.application.count({
      where: {
        job: { userId },
      },
    }),
    prisma.application.findMany({
      where: {
        job: { userId },
      },
      include: {
        job: true,
      },
    }),
    prisma.job.findMany({
      where: { userId },
      include: {
        _count: {
          select: { applications: true },
        },
      },
    }),
  ]);

  const totalApplications = applications.length;
  const pendingApplications = applications.filter(
    (a) => a.status === ApplicationStatus.PENDING
  ).length;

  const totalViews = jobs.reduce((sum, job) => sum + job.views, 0);
  const averageApplicationsPerJob =
    jobs.length > 0
      ? jobs.reduce((sum, job) => sum + job._count.applications, 0) / jobs.length
      : 0;

  return {
    totalJobs: jobsPosted,
    activeJobs: jobs.filter((j) => j.status === JobStatus.ACTIVE).length,
    totalApplications,
    pendingApplications,
    totalViews,
    savedJobs: 0, // Not applicable for recruiters
    jobsPosted,
    applicantsReceived,
    averageApplicationsPerJob: Math.round(averageApplicationsPerJob * 10) / 10,
  };
}

/**
 * Get dashboard stats for admin
 */
export async function getAdminStats(): Promise<AdminStats> {
  const [
    totalUsers,
    totalRecruiters,
    totalJobSeekers,
    totalCompanies,
    totalJobs,
    activeJobs,
    totalApplications,
    pendingApplications,
    platformGrowth,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: UserRole.RECRUITER } }),
    prisma.user.count({ where: { role: UserRole.JOB_SEEKER } }),
    prisma.company.count(),
    prisma.job.count(),
    prisma.job.count({ where: { status: "ACTIVE" } }),
    prisma.application.count(),
    prisma.application.count({
      where: { status: ApplicationStatus.PENDING },
    }),
    getPlatformGrowth(),
  ]);

  const totalViews = await prisma.job.aggregate({
    _sum: { views: true },
  });

  return {
    totalJobs,
    activeJobs,
    totalApplications,
    pendingApplications,
    totalViews: totalViews._sum.views || 0,
    savedJobs: await prisma.savedJob.count(),
    totalUsers,
    totalRecruiters,
    totalJobSeekers,
    totalCompanies,
    platformGrowth,
  };
}

/**
 * Get platform growth metrics
 */
async function getPlatformGrowth(): Promise<{
  users: number;
  jobs: number;
  applications: number;
}> {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [users, jobs, applications] = await Promise.all([
    prisma.user.count({
      where: {
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
    }),
    prisma.job.count({
      where: {
        postedAt: {
          gte: thirtyDaysAgo,
        },
      },
    }),
    prisma.application.count({
      where: {
        appliedAt: {
          gte: thirtyDaysAgo,
        },
      },
    }),
  ]);

  return {
    users,
    jobs,
    applications,
  };
}

/**
 * Log activity
 */
export async function logActivity(
  action: string,
  userId?: string,
  jobId?: string,
  metadata?: Record<string, any>
): Promise<void> {
  await prisma.activityLog.create({
    data: {
      action,
      userId,
      jobId,
      metadata: metadata || {},
    },
  });
}

/**
 * Get activity logs
 */
export async function getActivityLogs(
  userId?: string,
  jobId?: string,
  limit: number = 50
) {
  const where: any = {};
  if (userId) where.userId = userId;
  if (jobId) where.jobId = jobId;

  return prisma.activityLog.findMany({
    where,
    take: limit,
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}

