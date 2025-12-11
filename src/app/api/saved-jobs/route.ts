import { NextRequest } from "next/server";
import { createSuccessResponse, createErrorResponse, requireAuth } from "@/middleware/auth";
import { apiRateLimit } from "@/middleware/rateLimit";
import * as savedJobService from "@/services/savedJob.service";

/**
 * GET /api/saved-jobs - Get user's saved jobs
 */
export async function GET(req: NextRequest) {
  const rateLimitResponse = await apiRateLimit(req);
  if (rateLimitResponse) return rateLimitResponse;

  const authResult = await requireAuth();
  if ("error" in authResult) {
    return createErrorResponse(authResult.error, authResult.status);
  }

  try {
    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get("jobId");
    
    // Check if a specific job is saved
    if (jobId) {
      const isSaved = await savedJobService.isJobSaved(
        authResult.session.user.id,
        jobId
      );
      return createSuccessResponse({ isSaved }, "Saved status retrieved successfully");
    }
    
    // Get all saved jobs
    const page = Number(searchParams.get("page")) || 1;
    const limit = Number(searchParams.get("limit")) || 12;

    const result = await savedJobService.getSavedJobs(
      authResult.session.user.id,
      page,
      limit
    );

    return createSuccessResponse(result, "Saved jobs retrieved successfully");
  } catch (error) {
    console.error("Error fetching saved jobs:", error);
    return createErrorResponse("Failed to fetch saved jobs", 500);
  }
}

/**
 * POST /api/saved-jobs - Save a job
 */
export async function POST(req: NextRequest) {
  const rateLimitResponse = await apiRateLimit(req);
  if (rateLimitResponse) return rateLimitResponse;

  const authResult = await requireAuth();
  if ("error" in authResult) {
    return createErrorResponse(authResult.error, authResult.status);
  }

  try {
    const { jobId } = await req.json();

    if (!jobId) {
      return createErrorResponse("Job ID is required", 400);
    }

    await savedJobService.saveJob(authResult.session.user.id, jobId);

    return createSuccessResponse(null, "Job saved successfully", 201);
  } catch (error) {
    console.error("Error saving job:", error);
    return createErrorResponse(
      error instanceof Error ? error.message : "Failed to save job",
      500
    );
  }
}

/**
 * DELETE /api/saved-jobs - Unsave a job
 */
export async function DELETE(req: NextRequest) {
  const rateLimitResponse = await apiRateLimit(req);
  if (rateLimitResponse) return rateLimitResponse;

  const authResult = await requireAuth();
  if ("error" in authResult) {
    return createErrorResponse(authResult.error, authResult.status);
  }

  try {
    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get("jobId");

    if (!jobId) {
      return createErrorResponse("Job ID is required", 400);
    }

    await savedJobService.unsaveJob(authResult.session.user.id, jobId);

    return createSuccessResponse(null, "Job unsaved successfully");
  } catch (error) {
    console.error("Error unsaving job:", error);
    return createErrorResponse("Failed to unsave job", 500);
  }
}

