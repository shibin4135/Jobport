"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";
import { toast } from "sonner";

interface SaveJobButtonProps {
  jobId: string;
}

const SaveJobButton = ({ jobId }: SaveJobButtonProps) => {
  const { status } = useSession();
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const checkIfSaved = async () => {
    try {
      const response = await fetch(`/api/saved-jobs?jobId=${jobId}`);
      const result = await response.json();
      
      if (result.success) {
        setIsSaved(result.data.isSaved || false);
      }
    } catch (error) {
      console.error("Error checking saved status:", error);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      checkIfSaved();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId, status]);

  const toggleSave = async () => {
    if (status !== "authenticated") {
      toast.error("Please sign in to save jobs");
      return;
    }

    try {
      setLoading(true);
      
      if (isSaved) {
        // Unsave
        const response = await fetch(`/api/saved-jobs?jobId=${jobId}`, {
          method: "DELETE",
        });
        
        const result = await response.json();
        if (result.success) {
          setIsSaved(false);
          toast.success("Job unsaved");
        } else {
          toast.error(result.error || "Failed to unsave job");
        }
      } else {
        // Save
        const response = await fetch("/api/saved-jobs", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ jobId }),
        });
        
        const result = await response.json();
        if (result.success) {
          setIsSaved(true);
          toast.success("Job saved");
        } else {
          toast.error(result.error || "Failed to save job");
        }
      }
    } catch (error) {
      console.error("Error toggling save:", error);
      toast.error("Failed to save/unsave job");
    } finally {
      setLoading(false);
    }
  };

  if (status !== "authenticated") {
    return null;
  }

  return (
    <Button
      variant="outline"
      onClick={toggleSave}
      disabled={loading}
      className="w-full"
    >
      <Star
        className={`mr-2 h-4 w-4 ${isSaved ? "fill-yellow-500 text-yellow-500" : ""}`}
      />
      {isSaved ? "Saved" : "Save Job"}
    </Button>
  );
};

export default SaveJobButton;

