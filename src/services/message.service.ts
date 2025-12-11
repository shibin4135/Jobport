import { prisma } from "@/app/lib/prisma";
import { Message } from "@/types";

/**
 * Send message
 */
export async function sendMessage(
  senderId: string,
  receiverId: string,
  content: string,
  jobId?: string,
  applicationId?: string
): Promise<Message> {
  const message = await prisma.message.create({
    data: {
      senderId,
      receiverId,
      content,
      jobId,
      applicationId,
    },
    include: {
      sender: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
        },
      },
      receiver: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
        },
      },
    },
  });

  // Create notification for receiver
  await prisma.notification.create({
    data: {
      userId: receiverId,
      type: "NEW_MESSAGE",
      title: "New Message",
      message: `You have a new message from ${message.sender.name || "a user"}`,
      link: `/messages?conversation=${senderId}`,
    },
  });

  return message as Message;
}

/**
 * Get conversation between two users
 */
export async function getConversation(
  userId1: string,
  userId2: string,
  page: number = 1,
  limit: number = 50
): Promise<{ data: Message[]; total: number }> {
  const skip = (page - 1) * limit;

  const [messages, total] = await Promise.all([
    prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId1, receiverId: userId2 },
          { senderId: userId2, receiverId: userId1 },
        ],
      },
      skip,
      take: limit,
      orderBy: { createdAt: "asc" },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
          },
        },
        receiver: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
          },
        },
      },
    }),
    prisma.message.count({
      where: {
        OR: [
          { senderId: userId1, receiverId: userId2 },
          { senderId: userId2, receiverId: userId1 },
        ],
      },
    }),
  ]);

  // Mark messages as read
  await prisma.message.updateMany({
    where: {
      receiverId: userId1,
      senderId: userId2,
      read: false,
    },
    data: { read: true },
  });

  return {
    data: messages as Message[],
    total,
  };
}

/**
 * Get all conversations for a user
 */
export async function getUserConversations(userId: string): Promise<{
  userId: string;
  userName: string;
  userImage: string | null;
  lastMessage: Message | null;
  unreadCount: number;
}[]> {
  // Get all unique conversation partners
  const messages = await prisma.message.findMany({
    where: {
      OR: [{ senderId: userId }, { receiverId: userId }],
    },
    include: {
      sender: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
      receiver: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Group by conversation partner
  const conversationsMap = new Map<string, {
    userId: string;
    userName: string;
    userImage: string | null;
    lastMessage: Message | null;
    unreadCount: number;
  }>();

  for (const message of messages) {
    const partnerId = message.senderId === userId ? message.receiverId : message.senderId;
    const partner = message.senderId === userId ? message.receiver : message.sender;

    if (!conversationsMap.has(partnerId)) {
      conversationsMap.set(partnerId, {
        userId: partnerId,
        userName: partner.name || "Unknown",
        userImage: partner.image,
        lastMessage: null,
        unreadCount: 0,
      });
    }

    const conversation = conversationsMap.get(partnerId)!;
    
    if (!conversation.lastMessage || message.createdAt > conversation.lastMessage.createdAt) {
      conversation.lastMessage = message as Message;
    }

    if (message.receiverId === userId && !message.read) {
      conversation.unreadCount++;
    }
  }

  return Array.from(conversationsMap.values());
}

/**
 * Mark messages as read
 */
export async function markMessagesAsRead(
  userId: string,
  senderId: string
): Promise<void> {
  await prisma.message.updateMany({
    where: {
      receiverId: userId,
      senderId,
      read: false,
    },
    data: { read: true },
  });
}

/**
 * Get unread message count
 */
export async function getUnreadMessageCount(userId: string): Promise<number> {
  return prisma.message.count({
    where: {
      receiverId: userId,
      read: false,
    },
  });
}

