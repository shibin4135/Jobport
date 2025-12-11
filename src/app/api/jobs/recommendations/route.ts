import { NextRequest } from "next/server";
import { createSuccessResponse, createErrorResponse, requireAuth } from "@/middleware/auth";
import { apiRateLimit } from "@/middleware/rateLimit";
import * as recommendationService from "@/services/recommendation.service";

/**
 * GET /api/jobs/recommendations - Get AI-powered job recommendations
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
    const limit = Number(searchParams.get("limit")) || 10;
    const useAI = searchParams.get("ai") === "true";

    const recommendations = useAI
      ? await recommendationService.getAIJobRecommendations(
          authResult.session.user.id,
          limit
        )
      : await recommendationService.getJobRecommendations(
          authResult.session.user.id,
          limit
        );

    return createSuccessResponse(
      recommendations,
      "Job recommendations retrieved successfully"
    );
  } catch (error) {
    console.error("Error fetching recommendations:", error);
    return createErrorResponse("Failed to fetch recommendations", 500);
  }
}

