"use client";

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@radix-ui/react-label';
import Link from 'next/link';
import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { FileText, CheckCircle2, AlertCircle } from 'lucide-react';

interface Props {
  jobId: string;
}

const Application = ({ jobId }: Props) => {
  const { data: session, status } = useSession();
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [coverLetter, setCoverLetter] = useState<string>('');

  if (status === 'loading') {
    return (
      <div className="text-center py-4">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground text-center">
          Sign in to apply for this job
        </p>
        <Button asChild className="w-full">
          <Link href="/auth/signin">Sign In to Apply</Link>
        </Button>
      </div>
    );
  }

  if (session?.user?.role !== 'JOB_SEEKER') {
    return (
      <div className="text-center py-4">
        <p className="text-sm text-muted-foreground">
          Only job seekers can apply for jobs
        </p>
      </div>
    );
  }

  const handleApply = async () => {
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobId,
          coverLetter: coverLetter || undefined,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setSuccess(true);
        toast.success('Application submitted successfully!');
      } else {
        setError(result.error || 'Something went wrong');
        toast.error(result.error || 'Failed to submit application');
      }
    } catch (error) {
      console.error('Error applying:', error);
      setError('Failed to apply. Please try again.');
      toast.error('Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="space-y-4 text-center">
        <div className="flex justify-center">
          <CheckCircle2 className="h-12 w-12 text-green-600" />
        </div>
        <div>
          <h3 className="font-semibold text-lg mb-2">Application Submitted!</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Your application has been successfully submitted. The recruiter will review it soon.
          </p>
          <Button asChild variant="outline" className="w-full">
            <Link href="/dashboard">View My Applications</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="coverLetter" className="text-sm font-medium">
          Cover Letter (Optional)
        </Label>
        <Textarea
          id="coverLetter"
          placeholder="Tell the recruiter why you're a great fit for this position..."
          value={coverLetter}
          onChange={(e) => setCoverLetter(e.target.value)}
          rows={6}
          className="resize-none"
        />
        <p className="text-xs text-muted-foreground">
          A well-written cover letter can increase your chances of getting noticed.
        </p>
      </div>

      <Button
        className="w-full"
        onClick={handleApply}
        disabled={loading}
      >
        {loading ? (
          <>
            <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            Applying...
          </>
        ) : (
          <>
            <FileText className="mr-2 h-4 w-4" />
            Apply Now
          </>
        )}
      </Button>

      {error && (
        <div className="flex items-center gap-2 p-3 rounded-md bg-destructive/10 text-destructive text-sm">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default Application;
