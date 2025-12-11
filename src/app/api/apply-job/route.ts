// Legacy endpoint - redirects to new /api/applications endpoint
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import * as applicationService from "@/services/application.service";

export const POST = async (req: NextRequest) => {
  const session = await auth();
  
  if (!session?.user?.id) {
    return NextResponse.json(
      {
        success: false,
        message: "Unauthorized",
      },
      { status: 401 }
    );
  }

  try {
    const { jobId } = await req.json();

    if (!jobId) {
      return NextResponse.json({
        success: false,
        message: "Job ID is required",
      }, { status: 400 });
    }

    const application = await applicationService.createApplication(
      session.user.id,
      jobId,
      {}
    );

    return NextResponse.json({
      success: true,
      message: "Applied Successfully",
      newApplication: application,
    });
  } catch (error) {
    console.error("Error applying:", error);
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Internal Server Error",
      },
      {
        status: 500,
      }
    );
  }
};
