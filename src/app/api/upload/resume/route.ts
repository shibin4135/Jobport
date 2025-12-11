import { NextRequest } from "next/server";
import { createSuccessResponse, createErrorResponse, requireAuth } from "@/middleware/auth";
import { apiRateLimit } from "@/middleware/rateLimit";
import * as resumeService from "@/services/resume.service";
import { MAX_RESUME_SIZE, ALLOWED_RESUME_TYPES } from "@/lib/constants";

/**
 * POST /api/upload/resume - Upload and parse resume
 */
export async function POST(req: NextRequest) {
  const rateLimitResponse = await apiRateLimit(req);
  if (rateLimitResponse) return rateLimitResponse;

  const authResult = await requireAuth();
  if ("error" in authResult) {
    return createErrorResponse(authResult.error, authResult.status);
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return createErrorResponse("No file provided", 400);
    }

    // Validate file type
    if (!ALLOWED_RESUME_TYPES.includes(file.type)) {
      return createErrorResponse(
        "Invalid file type. Only PDF and Word documents are allowed.",
        400
      );
    }

    // Validate file size
    if (file.size > MAX_RESUME_SIZE) {
      return createErrorResponse(
        `File size exceeds maximum of ${MAX_RESUME_SIZE / 1024 / 1024}MB`,
        400
      );
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload and parse resume
    const result = await resumeService.uploadResume(
      authResult.session.user.id,
      buffer,
      file.name,
      file.type
    );

    return createSuccessResponse(result, "Resume uploaded and parsed successfully", 201);
  } catch (error) {
    console.error("Error uploading resume:", error);
    return createErrorResponse(
      error instanceof Error ? error.message : "Failed to upload resume",
      500
    );
  }
}

