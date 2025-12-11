// Legacy endpoint - redirects to new /api/jobs endpoint
import { NextRequest, NextResponse } from "next/server";
import * as jobService from "@/services/job.service";

export const GET = async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const filters = {
      page: Number(searchParams.get("page")) || 1,
      limit: Number(searchParams.get("limit")) || 12,
    };

    const result = await jobService.searchJobs(filters);
    
    // Return in old format for backward compatibility
    return NextResponse.json({
      jobs: result.data,
    });
  } catch (error) {
    console.error("Error fetching jobs:", error);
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
