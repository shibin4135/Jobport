import { prisma } from "@/app/lib/prisma";
import { Application, ApplicationFormData } from "@/types";
import { ApplicationStatus } from "@prisma/client";

/**
 * Create application
 */
export async function createApplication(
  userId: string,
  jobId: string,
  data: ApplicationFormData
): Promise<Application> {
  // Check if already applied
  const existing = await prisma.application.findUnique({
    where: {
      jobId_userId: {
        jobId,
        userId,
      },
    },
  });

  if (existing) {
    throw new Error("You have already applied for this job");
  }

  // Create application
  const application = await prisma.application.create({
    data: {
      userId,
      jobId,
      coverLetter: data.coverLetter,
      resumeUrl: data.resumeFile ? undefined : undefined, // Will be set after file upload
      status: ApplicationStatus.PENDING,
    },
    include: {
      job: {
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
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
        },
      },
    },
  });

  // Update job applications count
  await prisma.job.update({
    where: { id: jobId },
    data: {
      applicationsCount: { increment: 1 },
    },
  });

  return application as Application;
}

/**
 * Get application by ID
 */
export async function getApplicationById(id: string): Promise<Application | null> {
  const application = await prisma.application.findUnique({
    where: { id },
    include: {
      job: {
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
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
        },
      },
    },
  });

  return application as Application | null;
}

/**
 * Get applications by user
 */
export async function getApplicationsByUser(
  userId: string,
  page: number = 1,
  limit: number = 12
): Promise<{ data: Application[]; total: number }> {
  const skip = (page - 1) * limit;

  const [applications, total] = await Promise.all([
    prisma.application.findMany({
      where: { userId },
      skip,
      take: limit,
      orderBy: { appliedAt: "desc" },
      include: {
        job: {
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
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
          },
        },
      },
    }),
    prisma.application.count({
      where: { userId },
    }),
  ]);

  return {
    data: applications as Application[],
    total,
  };
}

/**
 * Get applications for a job (recruiter view)
 */
export async function getApplicationsByJob(
  jobId: string,
  userId: string,
  page: number = 1,
  limit: number = 12
): Promise<{ data: Application[]; total: number }> {
  // Verify job ownership
  const job = await prisma.job.findUnique({
    where: { id: jobId },
  });

  if (!job) {
    throw new Error("Job not found");
  }

  if (job.userId !== userId) {
    throw new Error("Unauthorized: You can only view applications for your own jobs");
  }

  const skip = (page - 1) * limit;

  const [applications, total] = await Promise.all([
    prisma.application.findMany({
      where: { jobId },
      skip,
      take: limit,
      orderBy: { appliedAt: "desc" },
      include: {
        job: {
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
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
          },
        },
      },
    }),
    prisma.application.count({
      where: { jobId },
    }),
  ]);

  return {
    data: applications as Application[],
    total,
  };
}

/**
 * Update application status
 */
export async function updateApplicationStatus(
  applicationId: string,
  status: ApplicationStatus,
  userId: string
): Promise<Application> {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      job: true,
    },
  });

  if (!application) {
    throw new Error("Application not found");
  }

  // Verify job ownership
  if (application.job.userId !== userId) {
    throw new Error("Unauthorized: You can only update applications for your own jobs");
  }

  const updated = await prisma.application.update({
    where: { id: applicationId },
    data: { status },
    include: {
      job: {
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
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
        },
      },
    },
  });

  return updated as Application;
}

/**
 * Withdraw application
 */
export async function withdrawApplication(
  applicationId: string,
  userId: string
): Promise<void> {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    throw new Error("Application not found");
  }

  if (application.userId !== userId) {
    throw new Error("Unauthorized: You can only withdraw your own applications");
  }

  await prisma.application.update({
    where: { id: applicationId },
    data: { status: ApplicationStatus.WITHDRAWN },
  });
}

