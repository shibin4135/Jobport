import { NextRequest } from "next/server";
import { createSuccessResponse, createErrorResponse, requireAuth } from "@/middleware/auth";
import { apiRateLimit } from "@/middleware/rateLimit";
import * as savedJobService from "@/services/savedJob.service";

/**
 * GET /api/saved-jobs/[jobId] - Check if job is saved
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  const rateLimitResponse = await apiRateLimit(req);
  if (rateLimitResponse) return rateLimitResponse;

  const authResult = await requireAuth();
  if ("error" in authResult) {
    return createErrorResponse(authResult.error, authResult.status);
  }

  try {
    const { jobId } = await params;
    const isSaved = await savedJobService.isJobSaved(authResult.session.user.id, jobId);

    return createSuccessResponse({ isSaved }, "Status retrieved successfully");
  } catch (error) {
    console.error("Error checking saved status:", error);
    return createErrorResponse("Failed to check saved status", 500);
  }
}

