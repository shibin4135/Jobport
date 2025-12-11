"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { ApplicationStatus } from "@/types";

interface UpdateApplicationStatusProps {
  applicationId: string;
  currentStatus: string;
}

const UpdateApplicationStatus = ({
  applicationId,
  currentStatus,
}: UpdateApplicationStatusProps) => {
  const router = useRouter();
  const [status, setStatus] = useState<string>(currentStatus);
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    if (status === currentStatus) {
      toast.info("Status is already set to this value");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/applications/${applicationId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success("Application status updated successfully");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to update status");
      }
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <Select value={status} onValueChange={setStatus} disabled={loading}>
        <SelectTrigger className="w-full border-border bg-background text-foreground">
          <SelectValue placeholder="Select status" />
        </SelectTrigger>
        <SelectContent className="bg-card border-border">
          {Object.values(ApplicationStatus).map((statusValue) => (
            <SelectItem 
              key={statusValue} 
              value={statusValue}
              className="text-foreground focus:bg-muted"
            >
              {statusValue.replace(/_/g, " ")}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        onClick={handleUpdate}
        disabled={loading || status === currentStatus}
        className="w-full bg-foreground text-background hover:opacity-90 disabled:opacity-50"
      >
        {loading ? (
          <>
            <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            Updating...
          </>
        ) : (
          "Update Status"
        )}
      </Button>
    </div>
  );
};

export default UpdateApplicationStatus;

