import { prisma } from "@/app/lib/prisma";
import { Job } from "@/types";

/**
 * Save job (bookmark)
 */
export async function saveJob(userId: string, jobId: string): Promise<void> {
  // Check if already saved
  const existing = await prisma.savedJob.findUnique({
    where: {
      userId_jobId: {
        userId,
        jobId,
      },
    },
  });

  if (existing) {
    throw new Error("Job is already saved");
  }

  await prisma.savedJob.create({
    data: {
      userId,
      jobId,
    },
  });
}

/**
 * Unsave job
 */
export async function unsaveJob(userId: string, jobId: string): Promise<void> {
  await prisma.savedJob.deleteMany({
    where: {
      userId,
      jobId,
    },
  });
}

/**
 * Get saved jobs for user
 */
export async function getSavedJobs(
  userId: string,
  page: number = 1,
  limit: number = 12
): Promise<{ data: Job[]; total: number }> {
  const skip = (page - 1) * limit;

  const [savedJobs, total] = await Promise.all([
    prisma.savedJob.findMany({
      where: { userId },
      skip,
      take: limit,
      orderBy: { savedAt: "desc" },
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
      },
    }),
    prisma.savedJob.count({
      where: { userId },
    }),
  ]);

  return {
    data: savedJobs.map((sj) => sj.job) as Job[],
    total,
  };
}

/**
 * Check if job is saved
 */
export async function isJobSaved(userId: string, jobId: string): Promise<boolean> {
  const saved = await prisma.savedJob.findUnique({
    where: {
      userId_jobId: {
        userId,
        jobId,
      },
    },
  });

  return !!saved;
}

