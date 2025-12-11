"use client";

import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";
import { useRouter } from "next/navigation";

interface MessageRecruiterButtonProps {
  recruiterId: string;
  recruiterName?: string | null;
  jobId?: string;
  jobTitle?: string;
}

const MessageRecruiterButton = ({
  recruiterId,
  recruiterName,
}: MessageRecruiterButtonProps) => {
  const { data: session, status } = useSession();
  const router = useRouter();

  const handleClick = () => {
    if (status !== "authenticated") {
      router.push("/auth/signin");
      return;
    }

    // Navigate to messages page with this recruiter selected
    router.push(`/messages?userId=${recruiterId}`);
  };

  if (status !== "authenticated" || session?.user?.role === "RECRUITER") {
    return null;
  }

  return (
    <Button 
      variant="outline" 
      onClick={handleClick}
      className="w-full bg-foreground text-background hover:opacity-90"
    >
      <Mail className="mr-2 h-4 w-4" />
      Message {recruiterName || "Recruiter"}
    </Button>
  );
};

export default MessageRecruiterButton;

