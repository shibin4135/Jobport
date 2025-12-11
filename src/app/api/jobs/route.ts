import { NextRequest } from "next/server";
import { createSuccessResponse, createErrorResponse, requireAuth } from "@/middleware/auth";
import { apiRateLimit } from "@/middleware/rateLimit";
import * as jobService from "@/services/job.service";
import { jobFiltersSchema, jobSchema } from "@/lib/validations";
import { z } from "zod";

/**
 * GET /api/jobs - Search and filter jobs
 */
export async function GET(req: NextRequest) {
  // Rate limiting
  const rateLimitResponse = await apiRateLimit(req);
  if (rateLimitResponse) return rateLimitResponse;

  try {
    const { searchParams } = new URL(req.url);
    
    // Parse query parameters
    const filters = {
      search: searchParams.get("search") || undefined,
      category: searchParams.get("category") || undefined,
      location: searchParams.get("location") || undefined,
      jobType: searchParams.get("jobType")?.split(",") as any,
      experienceLevel: searchParams.get("experienceLevel")?.split(",") as any,
      salaryMin: searchParams.get("salaryMin") ? Number(searchParams.get("salaryMin")) : undefined,
      salaryMax: searchParams.get("salaryMax") ? Number(searchParams.get("salaryMax")) : undefined,
      remote: searchParams.get("remote") === "true",
      featured: searchParams.get("featured") === "true",
      page: Number(searchParams.get("page")) || 1,
      limit: Number(searchParams.get("limit")) || 12,
    };

    // Validate filters
    const validatedFilters = jobFiltersSchema.parse(filters);

    // Get jobs
    const result = await jobService.searchJobs(validatedFilters);

    // Return response with no-cache headers to ensure fresh data
    const response = createSuccessResponse(result, "Jobs retrieved successfully");
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    response.headers.set("Pragma", "no-cache");
    response.headers.set("Expires", "0");
    
    return response;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return createErrorResponse("Invalid filter parameters", 400);
    }
    console.error("Error fetching jobs:", error);
    return createErrorResponse("Failed to fetch jobs", 500);
  }
}

/**
 * POST /api/jobs - Create a new job
 */
export async function POST(req: NextRequest) {
  // Rate limiting
  const rateLimitResponse = await apiRateLimit(req);
  if (rateLimitResponse) return rateLimitResponse;

  // Authentication
  const authResult = await requireAuth();
  if ("error" in authResult) {
    return createErrorResponse(authResult.error, authResult.status);
  }

  // Require recruiter role
  const { session } = authResult;
  if (session.user.role !== "RECRUITER" && session.user.role !== "ADMIN") {
    return createErrorResponse("Only recruiters can post jobs", 403);
  }

  try {
    const body = await req.json();
    
    // Clean and transform data before validation
    const cleanedData = {
      ...body,
      // Convert empty strings to undefined for optional fields
      salaryMin: body.salaryMin === '' || body.salaryMin === null ? undefined : Number(body.salaryMin),
      salaryMax: body.salaryMax === '' || body.salaryMax === null ? undefined : Number(body.salaryMax),
      // Ensure boolean for remote
      remote: Boolean(body.remote),
      // Ensure category is not empty
      category: body.category || undefined,
    };

    // Validate job data
    const validatedData = jobSchema.parse(cleanedData);

    // Create job
    const job = await jobService.createJob(session.user.id, validatedData);

    return createSuccessResponse(job, "Job created successfully", 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      // Return detailed validation errors
      const errors = error.errors.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }));
      console.error("Validation errors:", errors);
      return createErrorResponse(
        `Invalid job data: ${errors.map((e) => `${e.field}: ${e.message}`).join(', ')}`,
        400
      );
    }
    console.error("Error creating job:", error);
    return createErrorResponse(
      error instanceof Error ? error.message : "Failed to create job",
      500
    );
  }
}

