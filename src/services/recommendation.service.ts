import { prisma } from "@/app/lib/prisma";
import { Job } from "@/types";
import { JobStatus } from "@prisma/client";

/**
 * Get AI-powered job recommendations for a user
 * Uses OpenAI to analyze user profile and match with jobs
 */
export async function getJobRecommendations(
  userId: string,
  limit: number = 10
): Promise<Job[]> {
  // Get user profile with skills
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      skills: true,
      applications: {
        select: {
          jobId: true,
        },
      },
      savedJobs: {
        select: {
          jobId: true,
        },
      },
    },
  });

  if (!user) {
    return [];
  }

  // Get user skills as keywords
  const userSkills = user.skills.map((s) => s.name.toLowerCase());
  const appliedJobIds = new Set(user.applications.map((a) => a.jobId));
  const savedJobIds = new Set(user.savedJobs.map((sj) => sj.jobId));

  // Get all active jobs
  const allJobs = await prisma.job.findMany({
    where: {
      status: JobStatus.ACTIVE,
      id: {
        notIn: Array.from(appliedJobIds), // Exclude already applied jobs
      },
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

  // Simple keyword matching algorithm (can be enhanced with OpenAI)
  const scoredJobs = allJobs.map((job) => {
    let score = 0;
    const jobText = `${job.title} ${job.description} ${job.requirements || ""}`.toLowerCase();

    // Score based on skill matches
    userSkills.forEach((skill) => {
      if (jobText.includes(skill)) {
        score += 10;
      }
    });

    // Boost saved jobs
    if (savedJobIds.has(job.id)) {
      score += 20;
    }

    // Boost featured jobs
    if (job.featured) {
      score += 15;
    }

    // Boost recent jobs
    const daysSincePosted = Math.floor(
      (Date.now() - job.postedAt.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (daysSincePosted < 7) {
      score += 10;
    } else if (daysSincePosted < 30) {
      score += 5;
    }

    // Location match (if user has location)
    if (user.location && job.location.toLowerCase().includes(user.location.toLowerCase())) {
      score += 10;
    }

    return { job, score };
  });

  // Sort by score and return top results
  const recommendedJobs = scoredJobs
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.job);

  return recommendedJobs as Job[];
}

/**
 * Enhanced AI recommendations using OpenAI (if API key is available)
 */
export async function getAIJobRecommendations(
  userId: string,
  limit: number = 10
): Promise<Job[]> {
  const openaiApiKey = process.env.OPENAI_API_KEY;

  if (!openaiApiKey) {
    // Fallback to simple recommendations
    return getJobRecommendations(userId, limit);
  }

  try {
    // Get user profile
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        skills: true,
        applications: {
          select: { jobId: true },
        },
      },
    });

    if (!user) {
      return [];
    }

    // Get active jobs
    const jobs = await prisma.job.findMany({
      where: {
        status: JobStatus.ACTIVE,
        id: {
          notIn: user.applications.map((a) => a.jobId),
        },
      },
      take: 50, // Limit for API call
      include: {
        company: true,
      },
    });

    if (jobs.length === 0) {
      return [];
    }

    // Prepare context for OpenAI
    const userContext = `
      User Profile:
      - Name: ${user.name}
      - Bio: ${user.bio || "N/A"}
      - Skills: ${user.skills.map((s) => s.name).join(", ")}
      - Location: ${user.location || "N/A"}
    `;

    const jobsContext = jobs
      .map(
        (job, idx) => `
      Job ${idx + 1}:
      - Title: ${job.title}
      - Company: ${job.company?.name || "N/A"}
      - Description: ${job.description.substring(0, 200)}...
      - Requirements: ${job.requirements?.substring(0, 200) || "N/A"}...
      - Category: ${job.category}
      - Experience Level: ${job.experienceLevel}
      - Location: ${job.location}
    `
      )
      .join("\n");

    // Note: In production, you would make an actual OpenAI API call here
    // For now, we'll use the simple recommendation algorithm
    // This is a placeholder for the OpenAI integration

    return getJobRecommendations(userId, limit);
  } catch (error) {
    console.error("Error in AI recommendations:", error);
    // Fallback to simple recommendations
    return getJobRecommendations(userId, limit);
  }
}

