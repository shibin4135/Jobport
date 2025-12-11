import { NextRequest } from "next/server";
import { createSuccessResponse, createErrorResponse, requireAuth } from "@/middleware/auth";
import { apiRateLimit } from "@/middleware/rateLimit";
import * as applicationService from "@/services/application.service";
import { applicationSchema } from "@/lib/validations";
import { z } from "zod";

/**
 * GET /api/applications - Get user's applications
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
    const page = Number(searchParams.get("page")) || 1;
    const limit = Number(searchParams.get("limit")) || 12;
    const jobId = searchParams.get("jobId");

    let result;
    if (jobId) {
      // Recruiter viewing applications for their job
      result = await applicationService.getApplicationsByJob(
        jobId,
        authResult.session.user.id,
        page,
        limit
      );
    } else {
      // User viewing their own applications
      result = await applicationService.getApplicationsByUser(
        authResult.session.user.id,
        page,
        limit
      );
    }

    return createSuccessResponse(result, "Applications retrieved successfully");
  } catch (error) {
    console.error("Error fetching applications:", error);
    return createErrorResponse(
      error instanceof Error ? error.message : "Failed to fetch applications",
      500
    );
  }
}

/**
 * POST /api/applications - Create new application
 */
export async function POST(req: NextRequest) {
  const rateLimitResponse = await apiRateLimit(req);
  if (rateLimitResponse) return rateLimitResponse;

  const authResult = await requireAuth();
  if ("error" in authResult) {
    return createErrorResponse(authResult.error, authResult.status);
  }

  // Only job seekers can apply
  if (authResult.session.user.role !== "JOB_SEEKER") {
    return createErrorResponse("Only job seekers can apply for jobs", 403);
  }

  try {
    const body = await req.json();
    const validatedData = applicationSchema.parse(body);

    const application = await applicationService.createApplication(
      authResult.session.user.id,
      validatedData.jobId,
      {
        coverLetter: validatedData.coverLetter,
      }
    );

    return createSuccessResponse(application, "Application submitted successfully", 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return createErrorResponse("Invalid application data", 400);
    }
    console.error("Error creating application:", error);
    return createErrorResponse(
      error instanceof Error ? error.message : "Failed to create application",
      500
    );
  }
}

