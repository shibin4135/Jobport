import { NextRequest } from "next/server";
import { createSuccessResponse, createErrorResponse, requireAuth } from "@/middleware/auth";
import { apiRateLimit } from "@/middleware/rateLimit";
import * as messageService from "@/services/message.service";
import { messageSchema } from "@/lib/validations";
import { z } from "zod";

/**
 * GET /api/messages - Get user's conversations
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
    const userId = searchParams.get("userId");

    if (userId) {
      // Get conversation with specific user
      const page = Number(searchParams.get("page")) || 1;
      const limit = Number(searchParams.get("limit")) || 50;

      const result = await messageService.getConversation(
        authResult.session.user.id,
        userId,
        page,
        limit
      );

      return createSuccessResponse(result, "Conversation retrieved successfully");
    } else {
      // Get all conversations
      const conversations = await messageService.getUserConversations(
        authResult.session.user.id
      );

      return createSuccessResponse(conversations, "Conversations retrieved successfully");
    }
  } catch (error) {
    console.error("Error fetching messages:", error);
    return createErrorResponse("Failed to fetch messages", 500);
  }
}

/**
 * POST /api/messages - Send a message
 */
export async function POST(req: NextRequest) {
  const rateLimitResponse = await apiRateLimit(req);
  if (rateLimitResponse) return rateLimitResponse;

  const authResult = await requireAuth();
  if ("error" in authResult) {
    return createErrorResponse(authResult.error, authResult.status);
  }

  try {
    const body = await req.json();
    const validatedData = messageSchema.parse(body);

    const message = await messageService.sendMessage(
      authResult.session.user.id,
      validatedData.receiverId,
      validatedData.content,
      validatedData.jobId,
      validatedData.applicationId
    );

    return createSuccessResponse(message, "Message sent successfully", 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return createErrorResponse("Invalid message data", 400);
    }
    console.error("Error sending message:", error);
    return createErrorResponse("Failed to send message", 500);
  }
}

