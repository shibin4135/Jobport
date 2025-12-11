import { NextRequest } from "next/server";
import { createSuccessResponse, createErrorResponse, requireAuth } from "@/middleware/auth";
import { apiRateLimit } from "@/middleware/rateLimit";
import * as jobService from "@/services/job.service";
import { jobSchema } from "@/lib/validations";
import { z } from "zod";

/**
 * GET /api/jobs/[id] - Get job by ID
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const rateLimitResponse = await apiRateLimit(req);
  if (rateLimitResponse) return rateLimitResponse;

  try {
    const { id } = await params;
    const job = await jobService.getJobById(id);

    if (!job) {
      return createErrorResponse("Job not found", 404);
    }

    return createSuccessResponse(job, "Job retrieved successfully");
  } catch (error) {
    console.error("Error fetching job:", error);
    return createErrorResponse("Failed to fetch job", 500);
  }
}

/**
 * PATCH /api/jobs/[id] - Update job
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const rateLimitResponse = await apiRateLimit(req);
  if (rateLimitResponse) return rateLimitResponse;

  const authResult = await requireAuth();
  if ("error" in authResult) {
    return createErrorResponse(authResult.error, authResult.status);
  }

  try {
    const { id } = await params;
    const body = await req.json();
    
    // Validate partial job data
    const validatedData = jobSchema.partial().parse(body);

    const job = await jobService.updateJob(
      id,
      authResult.session.user.id,
      validatedData
    );

    return createSuccessResponse(job, "Job updated successfully");
  } catch (error) {
    if (error instanceof z.ZodError) {
      return createErrorResponse("Invalid job data", 400);
    }
    console.error("Error updating job:", error);
    return createErrorResponse(
      error instanceof Error ? error.message : "Failed to update job",
      500
    );
  }
}

/**
 * DELETE /api/jobs/[id] - Delete job
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const rateLimitResponse = await apiRateLimit(req);
  if (rateLimitResponse) return rateLimitResponse;

  const authResult = await requireAuth();
  if ("error" in authResult) {
    return createErrorResponse(authResult.error, authResult.status);
  }

  try {
    const { id } = await params;
    await jobService.deleteJob(id, authResult.session.user.id);

    return createSuccessResponse(null, "Job deleted successfully");
  } catch (error) {
    console.error("Error deleting job:", error);
    return createErrorResponse(
      error instanceof Error ? error.message : "Failed to delete job",
      500
    );
  }
}

