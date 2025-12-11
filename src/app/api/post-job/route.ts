// Legacy endpoint - redirects to new /api/jobs endpoint
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import * as jobService from "@/services/job.service";
import { jobSchema } from "@/lib/validations";
import { z } from "zod";

export const POST = async (req: NextRequest) => {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.redirect(new URL("/auth/signin", req.url));
    }

    const data = await req.json();
    
    // Map old format to new format
    const jobData = {
      title: data.title,
      description: data.description || "",
      location: data.location,
      remote: false,
      jobType: "FULL_TIME" as const,
      experienceLevel: "ENTRY" as const,
      category: data.category || "Other",
      salaryMin: data.salary ? Number(data.salary) : undefined,
      salaryMax: undefined,
      salaryCurrency: "USD",
    };

    const validatedData = jobSchema.parse(jobData);
    const newPost = await jobService.createJob(session.user.id, validatedData);

    return NextResponse.json({
      message: "New Job added Successfully",
      newPost,
      id: newPost.id,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          message: "Validation Error",
          errors: error.errors,
        },
        {
          status: 400,
        }
      );
    }
    console.error("Error creating job:", error);
    return NextResponse.json(
      {
        message: "Internal Server Error",
      },
      {
        status: 500,
      }
    );
  }
};
