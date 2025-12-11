import { auth } from "@/auth";
import { UserRole } from "@/types";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Middleware to check if user is authenticated
 */
export async function requireAuth() {
  const session = await auth();
  
  if (!session?.user) {
    return {
      error: "Unauthorized",
      status: 401,
    };
  }
  
  return { session };
}

/**
 * Middleware to check if user has required role
 */
export async function requireRole(allowedRoles: UserRole[]) {
  const authResult = await requireAuth();
  
  if ("error" in authResult) {
    return authResult;
  }
  
  const { session } = authResult;
  const userRole = session.user.role as UserRole;
  
  if (!allowedRoles.includes(userRole)) {
    return {
      error: "Forbidden: Insufficient permissions",
      status: 403,
    };
  }
  
  return { session };
}

/**
 * Middleware to check if user is admin
 */
export async function requireAdmin() {
  return requireRole([UserRole.ADMIN]);
}

/**
 * Middleware to check if user is recruiter or admin
 */
export async function requireRecruiter() {
  return requireRole([UserRole.RECRUITER, UserRole.ADMIN]);
}

/**
 * Create error response
 */
export function createErrorResponse(
  message: string,
  status: number = 500
): NextResponse {
  return NextResponse.json(
    { success: false, error: message },
    { status }
  );
}

/**
 * Create success response
 */
export function createSuccessResponse<T>(
  data: T,
  message?: string,
  status: number = 200
): NextResponse {
  return NextResponse.json(
    { success: true, data, message },
    { status }
  );
}

