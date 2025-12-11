import { RateLimiterMemory } from "rate-limiter-flexible";
import { NextRequest, NextResponse } from "next/server";

// Create rate limiters
const apiLimiter = new RateLimiterMemory({
  points: 100, // Number of requests
  duration: 15 * 60, // Per 15 minutes
});

const authLimiter = new RateLimiterMemory({
  points: 5, // Number of requests
  duration: 15 * 60, // Per 15 minutes
});

const jobPostLimiter = new RateLimiterMemory({
  points: 10, // Number of requests
  duration: 60 * 60, // Per hour
});

/**
 * Rate limiting middleware
 */
export async function rateLimit(
  req: NextRequest,
  limiter: RateLimiterMemory,
  identifier?: string
): Promise<NextResponse | null> {
  const ip = req.headers.get("x-forwarded-for") || 
             req.headers.get("x-real-ip") || 
             "unknown";
  
  const key = identifier || ip;
  
  try {
    await limiter.consume(key);
    return null; // No rate limit exceeded
  } catch (rejRes: any) {
    const secs = Math.round(rejRes.msBeforeNext / 1000) || 1;
    return NextResponse.json(
      {
        success: false,
        error: "Too many requests. Please try again later.",
        retryAfter: secs,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(secs),
        },
      }
    );
  }
}

/**
 * API rate limiter
 */
export async function apiRateLimit(req: NextRequest): Promise<NextResponse | null> {
  return rateLimit(req, apiLimiter);
}

/**
 * Auth rate limiter
 */
export async function authRateLimit(
  req: NextRequest,
  identifier?: string
): Promise<NextResponse | null> {
  return rateLimit(req, authLimiter, identifier);
}

/**
 * Job post rate limiter
 */
export async function jobPostRateLimit(
  req: NextRequest,
  identifier?: string
): Promise<NextResponse | null> {
  return rateLimit(req, jobPostLimiter, identifier);
}

