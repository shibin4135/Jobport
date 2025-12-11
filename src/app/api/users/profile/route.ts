import { NextRequest } from "next/server";
import { createSuccessResponse, createErrorResponse, requireAuth } from "@/middleware/auth";
import { apiRateLimit } from "@/middleware/rateLimit";
import * as userService from "@/services/user.service";
import { userProfileSchema } from "@/lib/validations";
import { z } from "zod";

/**
 * GET /api/users/profile - Get user profile
 */
export async function GET(req: NextRequest) {
  const rateLimitResponse = await apiRateLimit(req);
  if (rateLimitResponse) return rateLimitResponse;

  const authResult = await requireAuth();
  if ("error" in authResult) {
    return createErrorResponse(authResult.error, authResult.status);
  }

  try {
    const profile = await userService.getUserProfile(authResult.session.user.id);
    
    if (!profile) {
      return createErrorResponse("Profile not found", 404);
    }

    return createSuccessResponse(profile, "Profile retrieved successfully");
  } catch (error) {
    console.error("Error fetching profile:", error);
    return createErrorResponse("Failed to fetch profile", 500);
  }
}

/**
 * PATCH /api/users/profile - Update user profile
 */
export async function PATCH(req: NextRequest) {
  const rateLimitResponse = await apiRateLimit(req);
  if (rateLimitResponse) return rateLimitResponse;

  const authResult = await requireAuth();
  if ("error" in authResult) {
    return createErrorResponse(authResult.error, authResult.status);
  }

  try {
    const body = await req.json();
    const validatedData = userProfileSchema.parse(body);

    const profile = await userService.updateUserProfile(
      authResult.session.user.id,
      validatedData
    );

    return createSuccessResponse(profile, "Profile updated successfully");
  } catch (error) {
    if (error instanceof z.ZodError) {
      return createErrorResponse("Invalid profile data", 400);
    }
    console.error("Error updating profile:", error);
    return createErrorResponse(
      error instanceof Error ? error.message : "Failed to update profile",
      500
    );
  }
}

