import { NextRequest } from "next/server";
import { createSuccessResponse, createErrorResponse, requireAuth } from "@/middleware/auth";
import { apiRateLimit } from "@/middleware/rateLimit";
import * as applicationService from "@/services/application.service";
import { applicationStatusSchema } from "@/lib/validations";
import { z } from "zod";

/**
 * GET /api/applications/[id] - Get application by ID
 */
export async function GET(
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
    const application = await applicationService.getApplicationById(id);

    if (!application) {
      return createErrorResponse("Application not found", 404);
    }

    // Check authorization
    const isOwner = application.userId === authResult.session.user.id;
    const isRecruiter = application.job.userId === authResult.session.user.id;

    if (!isOwner && !isRecruiter) {
      return createErrorResponse("Unauthorized", 403);
    }

    return createSuccessResponse(application, "Application retrieved successfully");
  } catch (error) {
    console.error("Error fetching application:", error);
    return createErrorResponse("Failed to fetch application", 500);
  }
}

/**
 * PATCH /api/applications/[id] - Update application status (recruiter only)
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

  // Only recruiters can update application status
  if (authResult.session.user.role !== "RECRUITER" && authResult.session.user.role !== "ADMIN") {
    return createErrorResponse("Only recruiters can update application status", 403);
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const validatedData = applicationStatusSchema.parse(body);

    const application = await applicationService.updateApplicationStatus(
      id,
      validatedData.status,
      authResult.session.user.id
    );

    return createSuccessResponse(application, "Application status updated successfully");
  } catch (error) {
    if (error instanceof z.ZodError) {
      return createErrorResponse("Invalid status data", 400);
    }
    console.error("Error updating application:", error);
    return createErrorResponse(
      error instanceof Error ? error.message : "Failed to update application",
      500
    );
  }
}

/**
 * DELETE /api/applications/[id] - Withdraw application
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
    await applicationService.withdrawApplication(id, authResult.session.user.id);

    return createSuccessResponse(null, "Application withdrawn successfully");
  } catch (error) {
    console.error("Error withdrawing application:", error);
    return createErrorResponse(
      error instanceof Error ? error.message : "Failed to withdraw application",
      500
    );
  }
}

