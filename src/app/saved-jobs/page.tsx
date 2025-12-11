"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, MapPin, Clock, Star, DollarSign } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Job {
  id: string;
  title: string;
  location: string;
  remote: boolean;
  jobType: string;
  experienceLevel: string;
  category: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency: string;
  company?: {
    name: string;
    logo?: string;
  };
  user?: {
    name: string;
  };
  postedAt: string;
  savedAt: string;
}

const SavedJobsPage = () => {
  const { status } = useSession();
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "authenticated") {
      fetchSavedJobs();
    } else if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const fetchSavedJobs = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/saved-jobs");
      const result = await response.json();

      if (result.success) {
        setJobs(result.data.data || []);
      } else {
        toast.error(result.error || "Failed to fetch saved jobs");
      }
    } catch (error) {
      console.error("Error fetching saved jobs:", error);
      toast.error("Failed to fetch saved jobs");
    } finally {
      setLoading(false);
    }
  };

  const unsaveJob = async (jobId: string) => {
    try {
      const response = await fetch(`/api/saved-jobs?jobId=${jobId}`, {
        method: "DELETE",
      });

      const result = await response.json();
      if (result.success) {
        toast.success("Job unsaved");
        setJobs(jobs.filter((j) => j.id !== jobId));
      } else {
        toast.error(result.error || "Failed to unsave job");
      }
    } catch (error) {
      console.error("Error unsaving job:", error);
      toast.error("Failed to unsave job");
    }
  };

  const formatSalary = (min?: number, max?: number, currency: string = "USD") => {
    if (!min && !max) return "Not specified";
    const symbol = currency === "USD" ? "$" : currency;
    if (min && max) return `${symbol}${min.toLocaleString()} - ${symbol}${max.toLocaleString()}`;
    if (min) return `${symbol}${min.toLocaleString()}+`;
    return `Up to ${symbol}${max?.toLocaleString()}`;
  };

  if (status === "loading" || loading) {
    return (
      <div className="container mx-auto py-8 md:py-12">
        <div className="mb-8">
          <Skeleton className="h-10 w-64 mb-4" />
          <Skeleton className="h-6 w-96" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  return (
    <div className="container mx-auto py-8 md:py-12">
      <div className="mb-8">
        <div className="inline-block p-4 rounded-2xl bg-foreground">
          <h1 className="text-4xl font-bold mb-2 flex items-center gap-2 text-background">
            <Star className="h-8 w-8" />
            Saved Jobs
          </h1>
        </div>
        <p className="text-muted-foreground text-lg">
          Jobs you&apos;ve bookmarked for later
        </p>
      </div>

      {jobs.length === 0 ? (
        <Card>
          <CardContent className="pt-12 pb-12 text-center">
            <Star className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No saved jobs yet</h3>
            <p className="text-muted-foreground mb-4">
              Start saving jobs you're interested in to view them here.
            </p>
            <Button asChild>
              <Link href="/jobs">Browse Jobs</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <Card key={job.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between mb-2">
                  <CardTitle className="text-lg line-clamp-2">{job.title}</CardTitle>
                  {job.remote && (
                    <Badge variant="secondary" className="ml-2">Remote</Badge>
                  )}
                </div>
                <CardDescription className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  {job.company?.name || job.user?.name || "Company"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mb-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{job.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <DollarSign className="h-4 w-4" />
                    <span>{formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>Saved {new Date(job.savedAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <Badge variant="outline">{job.jobType.replace("_", " ")}</Badge>
                    <Badge variant="outline">{job.experienceLevel}</Badge>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button asChild className="flex-1">
                    <Link href={`/jobs/${job.id}`}>View Job</Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => unsaveJob(job.id)}
                    title="Unsave job"
                  >
                    <Star className="h-4 w-4 fill-foreground text-foreground" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedJobsPage;

