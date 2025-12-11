"use client";

import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";
import { useRouter } from "next/navigation";

interface MessageCandidateButtonProps {
  candidateId: string;
  candidateName?: string | null;
  jobId?: string;
  jobTitle?: string;
}

const MessageCandidateButton = ({
  candidateId,
  candidateName,
}: MessageCandidateButtonProps) => {
  const { data: session, status } = useSession();
  const router = useRouter();

  const handleClick = () => {
    if (status !== "authenticated") {
      router.push("/auth/signin");
      return;
    }

    // Navigate to messages page with this candidate selected
    router.push(`/messages?userId=${candidateId}`);
  };

  if (status !== "authenticated" || (session?.user?.role !== "RECRUITER" && session?.user?.role !== "ADMIN")) {
    return null;
  }

  return (
    <Button 
      variant="outline" 
      onClick={handleClick}
      className="w-full bg-foreground text-background hover:opacity-90 border-border"
    >
      <Mail className="mr-2 h-4 w-4" />
      Message {candidateName || "Candidate"}
    </Button>
  );
};

export default MessageCandidateButton;

