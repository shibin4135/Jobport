"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageCircle, Send, Mail, Check, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

interface Conversation {
  userId: string;
  userName: string;
  userImage: string | null;
  lastMessage: {
    id: string;
    content: string;
    createdAt: string;
    senderId: string;
    read: boolean;
  } | null;
  unreadCount: number;
}

interface MessageItem {
  id: string;
  content: string;
  read: boolean;
  createdAt: string;
  sender: {
    id: string;
    name: string | null;
    image: string | null;
  };
  receiver: {
    id: string;
    name: string | null;
    image: string | null;
  };
  optimistic?: boolean; // Flag for optimistic messages
}

const MessagesPage = () => {
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [messageContent, setMessageContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const optimisticIdRef = useRef(0);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages, selectedUserId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchConversations();
    }
  }, [status]);

  // Set selected user from URL query parameter
  useEffect(() => {
    const userIdFromUrl = searchParams.get("userId");
    if (userIdFromUrl && status === "authenticated") {
      setSelectedUserId(userIdFromUrl);
    }
  }, [searchParams, status]);

  useEffect(() => {
    if (selectedUserId && status === "authenticated") {
      fetchMessages(selectedUserId);
      // Poll for new messages
      const interval = setInterval(() => {
        fetchMessages(selectedUserId, false); // Silent fetch, don't show loading
      }, 3000); // Reduced polling interval for faster updates
      return () => clearInterval(interval);
    }
  }, [selectedUserId, status]);

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/messages");
      const result = await response.json();
      if (result.success) {
        // Transform the conversations data to match our interface
        const transformed = (result.data || []).map((conv: {
          userId?: string;
          id?: string;
          userName?: string;
          name?: string;
          userImage?: string | null;
          image?: string | null;
          lastMessage?: any;
          unreadCount?: number;
        }) => ({
          userId: conv.userId || conv.id,
          userName: conv.userName || conv.name || "Unknown User",
          userImage: conv.userImage || conv.image || null,
          lastMessage: conv.lastMessage || null,
          unreadCount: conv.unreadCount || 0,
        }));
        setConversations(transformed);
      }
    } catch (error) {
      console.error("Error fetching conversations:", error);
      toast.error("Failed to load conversations");
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (userId: string, showLoading: boolean = true) => {
    try {
      if (showLoading) {
        setLoading(true);
      }
      const response = await fetch(`/api/messages?userId=${userId}&_t=${Date.now()}`);
      const result = await response.json();
      if (result.success) {
        // Handle both direct array and paginated response
        const messagesData = result.data?.data || result.data || [];
        
        // Remove optimistic messages before setting new ones
        setMessages((prev) => {
          const withoutOptimistic = prev.filter((m) => !m.optimistic);
          // Merge with new messages, avoiding duplicates
          const existingIds = new Set(withoutOptimistic.map((m) => m.id));
          const newMessages = messagesData.filter((m: MessageItem) => !existingIds.has(m.id));
          return [...withoutOptimistic, ...newMessages].sort(
            (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        });
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  };

  const sendMessage = async () => {
    if (!messageContent.trim() || !selectedUserId || sending || !session?.user?.id) return;

    const content = messageContent.trim();
    const tempId = `optimistic-${Date.now()}-${optimisticIdRef.current++}`;
    
    // Create optimistic message
    const optimisticMessage: MessageItem = {
      id: tempId,
      content,
      read: false,
      createdAt: new Date().toISOString(),
      sender: {
        id: session.user.id,
        name: session.user.name || null,
        image: session.user.image || null,
      },
      receiver: {
        id: selectedUserId,
        name: conversations.find((c) => c.userId === selectedUserId)?.userName || null,
        image: conversations.find((c) => c.userId === selectedUserId)?.userImage || null,
      },
      optimistic: true,
    };

    // Add optimistic message immediately
    setMessages((prev) => [...prev, optimisticMessage]);
    setMessageContent("");
    
    // Update conversation list optimistically
    setConversations((prev) =>
      prev.map((conv) =>
        conv.userId === selectedUserId
          ? {
              ...conv,
              lastMessage: {
                id: tempId,
                content,
                createdAt: new Date().toISOString(),
                senderId: session.user.id,
                read: false,
              },
            }
          : conv
      )
    );

    try {
      setSending(true);
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          receiverId: selectedUserId,
          content,
        }),
      });

      const result = await response.json();
      if (result.success) {
        // Remove optimistic message and add real one
        setMessages((prev) => {
          const withoutOptimistic = prev.filter((m) => m.id !== tempId);
          return [...withoutOptimistic, result.data].sort(
            (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        });

        // Update conversation list with real message
        await fetchConversations();
        // Silently fetch messages to ensure we have latest
        await fetchMessages(selectedUserId, false);
      } else {
        // Rollback on error
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        setMessageContent(content); // Restore message content
        toast.error(result.error || "Failed to send message");
      }
    } catch (error) {
      console.error("Error sending message:", error);
      // Rollback on error
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setMessageContent(content); // Restore message content
      toast.error("Failed to send message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="container mx-auto py-8 md:py-12">
        <div className="flex items-center justify-center min-h-screen">
          <Skeleton className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="container mx-auto py-8 md:py-12">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-foreground">Sign In Required</CardTitle>
            <CardDescription className="text-muted-foreground">Please sign in to view your messages</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/auth/signin">Sign In</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const selectedConversation = conversations.find((c) => c.userId === selectedUserId);

  return (
    <div className="container mx-auto py-6 md:py-8 px-4 max-w-7xl">
      <div className="mb-6">
        <div className="inline-block p-4 rounded-2xl bg-foreground mb-3 shadow-lg">
          <h1 className="text-3xl md:text-4xl font-bold mb-1 flex items-center gap-2 text-background">
            <Mail className="h-7 w-7 md:h-8 md:w-8" />
            Messages
          </h1>
        </div>
        <p className="text-muted-foreground text-base md:text-lg">
          Connect with recruiters and applicants
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-4 md:gap-6 h-[calc(100vh-200px)] md:h-[calc(100vh-250px)]">
        {/* Conversations List */}
        <Card className="md:col-span-1 flex flex-col border-2 border-border bg-card shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg md:text-xl font-semibold text-foreground">
              Conversations
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              {conversations.length} conversation{conversations.length !== 1 ? "s" : ""}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto space-y-2 px-3 pb-3">
            {loading ? (
              [...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full rounded-lg" />
              ))
            ) : conversations.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-50 dark:opacity-40" />
                <p className="text-sm font-medium">No conversations yet</p>
                <p className="text-xs mt-1">Start messaging to see conversations here</p>
              </div>
            ) : (
              conversations.map((conversation) => (
                <button
                  key={conversation.userId}
                  onClick={() => setSelectedUserId(conversation.userId)}
                  className={`w-full text-left p-3 rounded-lg border transition-all duration-200 ${
                    selectedUserId === conversation.userId
                      ? "bg-foreground text-background border-foreground shadow-md"
                      : "hover:bg-muted border-border bg-card text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Avatar className={`h-10 w-10 flex-shrink-0 ${selectedUserId === conversation.userId ? 'ring-2 ring-background/50' : ''}`}>
                      <AvatarImage src={conversation.userImage || undefined} />
                      <AvatarFallback className={`${selectedUserId === conversation.userId ? 'bg-background/20 text-background' : 'bg-muted text-foreground'}`}>
                        {conversation.userName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className={`font-semibold truncate text-sm md:text-base ${
                          selectedUserId === conversation.userId ? 'text-background' : 'text-foreground'
                        }`}>
                          {conversation.userName}
                        </p>
                        {conversation.unreadCount > 0 && (
                          <span className={`text-xs rounded-full px-2 py-0.5 flex-shrink-0 ml-2 ${
                            selectedUserId === conversation.userId
                              ? "bg-background text-foreground font-semibold"
                              : "bg-foreground text-background font-semibold"
                          }`}>
                            {conversation.unreadCount}
                          </span>
                        )}
                      </div>
                      {conversation.lastMessage && (
                        <>
                          <p className={`text-xs md:text-sm truncate mb-1 ${
                            selectedUserId === conversation.userId
                              ? "text-background/90"
                              : "text-muted-foreground"
                          }`}>
                            {conversation.lastMessage.content}
                          </p>
                          <p className={`text-xs ${
                            selectedUserId === conversation.userId
                              ? "text-background/70"
                              : "text-muted-foreground/70"
                          }`}>
                            {new Date(conversation.lastMessage.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              ...(new Date(conversation.lastMessage.createdAt).getTime() > Date.now() - 86400000 ? {
                                hour: "2-digit",
                                minute: "2-digit",
                              } : {}),
                            })}
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                </button>
              ))
            )}
          </CardContent>
        </Card>

        {/* Messages Area */}
        <Card className="md:col-span-2 flex flex-col border-2 border-border bg-card shadow-lg">
          {selectedUserId ? (
            <>
              <CardHeader className="border-b bg-muted/50 pb-3">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 ring-2 ring-border flex-shrink-0">
                    <AvatarImage src={selectedConversation?.userImage || undefined} />
                    <AvatarFallback className="bg-foreground text-background text-sm font-semibold">
                      {selectedConversation?.userName.charAt(0).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-base md:text-xl font-semibold text-foreground truncate">
                      {selectedConversation?.userName || "Unknown"}
                    </CardTitle>
                    <CardDescription className="text-xs md:text-sm text-muted-foreground">
                      {session?.user?.role === "RECRUITER" || session?.user?.role === "ADMIN"
                        ? "Candidate"
                        : "Recruiter"}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col overflow-hidden p-0">
                {/* Messages List */}
                <div
                  ref={messagesContainerRef}
                  className="flex-1 overflow-y-auto space-y-4 py-4 px-4 md:px-6"
                >
                  {messages.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-50 dark:opacity-40" />
                      <p className="text-sm font-medium">No messages yet</p>
                      <p className="text-xs mt-1">Start the conversation!</p>
                    </div>
                  ) : (
                    messages.map((message) => {
                      const isOwn = message.sender.id === session?.user?.id;
                      return (
                        <div
                          key={message.id}
                          className={`flex flex-col ${isOwn ? "items-end" : "items-start"} gap-1.5`}
                        >
                          <div className="flex items-center gap-2 px-2">
                            {!isOwn && (
                              <Avatar className="h-5 w-5 flex-shrink-0">
                                <AvatarImage src={message.sender.image || undefined} />
                                <AvatarFallback className="text-[10px] bg-muted text-foreground">
                                  {message.sender.name?.charAt(0).toUpperCase() || "U"}
                                </AvatarFallback>
                              </Avatar>
                            )}
                            <span className={`text-[11px] font-semibold ${
                              isOwn 
                                ? "text-foreground" 
                                : "text-foreground"
                            }`}>
                              {isOwn ? "You" : (message.sender.name || "Unknown")}
                            </span>
                            {isOwn && (
                              <Avatar className="h-5 w-5 flex-shrink-0">
                                <AvatarImage src={message.sender.image || undefined} />
                                <AvatarFallback className="text-[10px] bg-muted text-foreground">
                                  {message.sender.name?.charAt(0).toUpperCase() || "U"}
                                </AvatarFallback>
                              </Avatar>
                            )}
                          </div>
                          <div
                            className={`max-w-[75%] md:max-w-[70%] rounded-xl p-3 md:p-4 shadow-sm ${
                              message.optimistic ? "opacity-70" : ""
                            } ${
                              isOwn
                                ? "bg-foreground text-background"
                                : "bg-card border border-border text-card-foreground"
                            }`}
                          >
                            <p className={`text-sm md:text-base whitespace-pre-wrap break-words leading-relaxed ${
                              isOwn ? "text-white" : "text-foreground"
                            }`}>
                              {message.content}
                            </p>
                            <div className={`flex items-center justify-end gap-1.5 mt-2 ${
                              isOwn ? "text-background/80" : "text-muted-foreground"
                            }`}>
                              <p className="text-[10px] md:text-xs">
                                {new Date(message.createdAt).toLocaleTimeString("en-US", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                              {isOwn && !message.optimistic && (
                                message.read ? (
                                  <CheckCheck className="h-3 w-3 md:h-3.5 md:w-3.5 text-background/70" />
                                ) : (
                                  <Check className="h-3 w-3 md:h-3.5 md:w-3.5 text-background/70" />
                                )
                              )}
                              {message.optimistic && (
                                <div className="h-3 w-3 md:h-3.5 md:w-3.5 animate-pulse rounded-full bg-background/50" />
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <div className="border-t bg-muted/50 p-4">
                  <div className="flex gap-2 items-end">
                    <Textarea
                      value={messageContent}
                      onChange={(e) => setMessageContent(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
                          e.preventDefault();
                          sendMessage();
                        }
                      }}
                      placeholder={`Type a message to ${selectedConversation?.userName || "..."}...`}
                      rows={2}
                      className="resize-none border-2 border-border focus-visible:ring-2 focus-visible:ring-ring bg-background text-foreground placeholder:text-muted-foreground text-sm md:text-base"
                      disabled={sending}
                    />
                    <Button
                      onClick={sendMessage}
                      disabled={!messageContent.trim() || sending}
                      size="icon"
                      className="h-[84px] w-12 md:w-14 bg-foreground text-background hover:opacity-90 shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                    >
                      {sending ? (
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      ) : (
                        <Send className="h-5 w-5" />
                      )}
                    </Button>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-2 text-center">
                    Press Enter to send • Shift+Enter for new line
                  </p>
                </div>
              </CardContent>
            </>
          ) : (
            <CardContent className="flex-1 flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <MessageCircle className="h-16 w-16 mx-auto mb-4 opacity-50 dark:opacity-40" />
                <p className="text-base font-medium mb-1">Select a conversation</p>
                <p className="text-sm">Choose a conversation from the list to start messaging</p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
};

export default MessagesPage;
