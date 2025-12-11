// Legacy endpoint - redirects to new /api/jobs endpoint with search
import { NextRequest, NextResponse } from "next/server";
import * as jobService from "@/services/job.service";

export const GET = async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const title = searchParams.get("title") || "";
    const location = searchParams.get("location") || "";

    const filters = {
      search: title,
      location: location || undefined,
      page: 1,
      limit: 100,
    };

    const result = await jobService.searchJobs(filters);
    
    // Return in old format for backward compatibility
    return NextResponse.json({
      result: result.data,
    });
  } catch (error) {
    console.error("Error fetching jobs:", error);
    return NextResponse.json(
      {
        message: "Internal server error",
      },
      {
        status: 500,
      }
    );
  }
};
