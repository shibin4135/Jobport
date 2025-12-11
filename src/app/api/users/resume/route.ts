import { NextRequest } from "next/server";
import { createSuccessResponse, createErrorResponse, requireAuth } from "@/middleware/auth";
import { apiRateLimit } from "@/middleware/rateLimit";
import * as resumeService from "@/services/resume.service";

/**
 * GET /api/users/resume - Get user's resume
 */
export async function GET(req: NextRequest) {
  const rateLimitResponse = await apiRateLimit(req);
  if (rateLimitResponse) return rateLimitResponse;

  const authResult = await requireAuth();
  if ("error" in authResult) {
    return createErrorResponse(authResult.error, authResult.status);
  }

  try {
    const resume = await resumeService.getUserResume(authResult.session.user.id);
    
    if (!resume) {
      return createSuccessResponse(null, "No resume found");
    }

    return createSuccessResponse(resume, "Resume retrieved successfully");
  } catch (error) {
    console.error("Error fetching resume:", error);
    return createErrorResponse("Failed to fetch resume", 500);
  }
}

