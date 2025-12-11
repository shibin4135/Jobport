import { NextRequest } from "next/server";
import { createSuccessResponse, createErrorResponse } from "@/middleware/auth";
import { apiRateLimit } from "@/middleware/rateLimit";
import * as jobService from "@/services/job.service";

/**
 * GET /api/jobs/featured - Get featured jobs
 */
export async function GET(req: NextRequest) {
  const rateLimitResponse = await apiRateLimit(req);
  if (rateLimitResponse) return rateLimitResponse;

  try {
    const { searchParams } = new URL(req.url);
    const limit = Number(searchParams.get("limit")) || 6;

    const jobs = await jobService.getFeaturedJobs(limit);

    return createSuccessResponse(jobs, "Featured jobs retrieved successfully");
  } catch (error) {
    console.error("Error fetching featured jobs:", error);
    return createErrorResponse("Failed to fetch featured jobs", 500);
  }
}

