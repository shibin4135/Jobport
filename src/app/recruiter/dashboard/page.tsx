import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/app/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Briefcase, Plus, Users, FileText, MessageSquare, Building2 } from "lucide-react";
import Link from "next/link";
import { JobStatus } from "@/types";

const RecruiterDashboard = async () => {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  if (session.user.role !== "RECRUITER" && session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  // Fetch recruiter's jobs and stats
  const [jobs, applications, stats] = await Promise.all([
    prisma.job.findMany({
      where: { userId: session.user.id },
      include: {
        _count: {
          select: { applications: true },
        },
      },
      orderBy: { postedAt: "desc" },
      take: 10,
    }),
    prisma.application.findMany({
      where: {
        job: {
          userId: session.user.id,
        },
      },
      include: {
        job: {
          select: {
            id: true,
            title: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
      orderBy: { appliedAt: "desc" },
      take: 10,
    }),
    Promise.all([
      prisma.job.count({
        where: { userId: session.user.id, status: JobStatus.ACTIVE },
      }),
      prisma.job.count({
        where: { userId: session.user.id },
      }),
      prisma.application.count({
        where: {
          job: {
            userId: session.user.id,
          },
        },
      }),
      prisma.application.count({
        where: {
          job: {
            userId: session.user.id,
          },
          status: "PENDING",
        },
      }),
    ]),
  ]);

  const [activeJobs, totalJobs, totalApplications, pendingApplications] = stats;

  return (
    <div className="container mx-auto py-8 md:py-12">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
          <div>
            <div className="inline-block p-4 rounded-2xl bg-foreground mb-4 shadow-lg">
              <h1 className="text-4xl font-bold mb-2 text-background">Recruiter Dashboard</h1>
            </div>
            <p className="text-muted-foreground text-lg">
              Manage your job postings and applications
            </p>
          </div>
          <Button 
            asChild 
            size="lg"
            className="bg-foreground text-background hover:opacity-90 shadow-md hover:shadow-lg transition-all"
          >
            <Link href="/post-job">
              <Plus className="mr-2 h-4 w-4" />
              Post New Job
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card className="border-2 border-border bg-card hover:shadow-lg transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">Active Jobs</CardTitle>
            <Briefcase className="h-4 w-4 text-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{activeJobs}</div>
            <p className="text-xs text-muted-foreground">Currently open positions</p>
          </CardContent>
        </Card>

        <Card className="border-2 border-border bg-card hover:shadow-lg transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">Total Jobs</CardTitle>
            <FileText className="h-4 w-4 text-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{totalJobs}</div>
            <p className="text-xs text-muted-foreground">All time job postings</p>
          </CardContent>
        </Card>

        <Card className="border-2 border-border bg-card hover:shadow-lg transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">Applications</CardTitle>
            <Users className="h-4 w-4 text-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{totalApplications}</div>
            <p className="text-xs text-muted-foreground">Total received</p>
          </CardContent>
        </Card>

        <Card className="border-2 border-border bg-card hover:shadow-lg transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-yellow-900 dark:text-yellow-100">Pending Reviews</CardTitle>
            <MessageSquare className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{pendingApplications}</div>
            <p className="text-xs text-muted-foreground">Awaiting review</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Jobs */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Job Postings</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/recruiter/jobs">View All</Link>
              </Button>
            </div>
            <CardDescription>Your latest job postings</CardDescription>
          </CardHeader>
          <CardContent>
            {jobs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No jobs posted yet</p>
                <Button asChild className="mt-4">
                  <Link href="/post-job">Post Your First Job</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1">
                      <Link
                        href={`/jobs/${job.id}`}
                        className="font-medium hover:text-primary"
                      >
                        {job.title}
                      </Link>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge
                          variant={
                            job.status === JobStatus.ACTIVE ? "default" : "secondary"
                          }
                        >
                          {job.status}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {job._count.applications} applications
                        </span>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/recruiter/applications?jobId=${job.id}`}>
                        View
                      </Link>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Applications */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Applications</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/recruiter/applications">View All</Link>
              </Button>
            </div>
            <CardDescription>Latest applications for your jobs</CardDescription>
          </CardHeader>
          <CardContent>
            {applications.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No applications yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {applications.map((application) => (
                  <div
                    key={application.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Building2 className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">
                          {application.user.name || application.user.email}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {application.job.title}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          application.status === "PENDING"
                            ? "secondary"
                            : application.status === "SHORTLISTED"
                            ? "default"
                            : "outline"
                        }
                      >
                        {application.status}
                      </Badge>
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/recruiter/applications/${application.id}`}>
                          Review
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RecruiterDashboard;

