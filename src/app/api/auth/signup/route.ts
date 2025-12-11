import { NextRequest } from "next/server";
import { createSuccessResponse, createErrorResponse } from "@/middleware/auth";
import { apiRateLimit } from "@/middleware/rateLimit";
import * as userService from "@/services/user.service";
import { z } from "zod";
import { UserRole } from "@/types";

const signupSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().min(1, "Name is required"),
  role: z.nativeEnum(UserRole).default(UserRole.JOB_SEEKER),
});

/**
 * POST /api/auth/signup - Create a new user account
 */
export async function POST(req: NextRequest) {
  const rateLimitResponse = await apiRateLimit(req);
  if (rateLimitResponse) return rateLimitResponse;

  try {
    const body = await req.json();
    const validatedData = signupSchema.parse(body);

    // Check if user already exists
    const { prisma } = await import("@/app/lib/prisma");
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    if (existingUser) {
      return createErrorResponse("User with this email already exists", 400);
    }

    // Create user
    const user = await userService.createUserWithPassword({
      email: validatedData.email,
      password: validatedData.password,
      name: validatedData.name,
      role: validatedData.role,
    });

    return createSuccessResponse(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      "Account created successfully",
      201
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return createErrorResponse(
        error.errors[0]?.message || "Invalid input data",
        400
      );
    }
    console.error("Signup error:", error);
    return createErrorResponse(
      error instanceof Error ? error.message : "Failed to create account",
      500
    );
  }
}

