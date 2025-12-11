import React from "react";
import { prisma } from "../lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Briefcase, MapPin, Building2, Clock, FileText, Mail, Star, User } from "lucide-react";
import Link from "next/link";
import { APPLICATION_STATUS_COLORS } from "@/lib/constants";

interface Application {
  id: string;
  status: string;
  appliedAt: string;
  job: {
    id: string;
    title: string;
    company?: {
      name: string;
    };
    location: string;
    _count: {
      applications: number;
    };
  };
}

const Dashboard = async () => {
  const session = await auth();

  if (!session?.user?.id) {
    return (
      <div className="container flex items-center justify-center min-h-screen">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="text-destructive">Access Denied</CardTitle>
            <CardDescription>
              You must be signed in to view this page.
            </CardDescription>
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

  // Redirect recruiters to their dashboard
  if (session.user.role === "RECRUITER" || session.user.role === "ADMIN") {
    redirect("/recruiter/dashboard");
  }

  const applications: Application[] = await prisma.application.findMany({
    where: {
      userId: session.user.id,
    },
    include: {
      job: {
        select: {
          id: true,
          title: true,
          location: true,
          company: {
            select: {
              name: true,
            },
          },
          _count: {
            select: {
              applications: true,
            },
          },
        },
      },
    },
    orderBy: {
      appliedAt: "desc",
    },
  });

  const statusCounts = {
    PENDING: applications.filter((a) => a.status === "PENDING").length,
    SHORTLISTED: applications.filter((a) => a.status === "SHORTLISTED").length,
    INTERVIEWING: applications.filter((a) => a.status === "INTERVIEWING").length,
    REJECTED: applications.filter((a) => a.status === "REJECTED").length,
  };

  return (
    <div className="container mx-auto py-8 md:py-12">
      <div className="mb-8">
        <div className="inline-block p-4 rounded-2xl bg-foreground mb-4 shadow-lg">
          <h1 className="text-4xl font-bold mb-2 text-background">Candidate Dashboard</h1>
        </div>
        <p className="text-muted-foreground text-lg mb-4">
          Track your job applications and manage your career journey
        </p>
        <div className="flex flex-wrap gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            asChild
            className="border-border hover:bg-foreground hover:text-background hover:border-foreground transition-all"
          >
            <Link href="/messages">
              <Mail className="mr-2 h-4 w-4" />
              Messages
            </Link>
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            asChild
            className="border-border hover:bg-foreground hover:text-background hover:border-foreground transition-all"
          >
            <Link href="/profile">
              <User className="mr-2 h-4 w-4" />
              Profile & Resume
            </Link>
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            asChild
            className="border-border hover:bg-foreground hover:text-background hover:border-foreground transition-all"
          >
            <Link href="/saved-jobs">
              <Star className="mr-2 h-4 w-4" />
              Saved Jobs
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{applications.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{statusCounts.PENDING}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Shortlisted</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{statusCounts.SHORTLISTED}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Interviewing</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{statusCounts.INTERVIEWING}</div>
          </CardContent>
        </Card>
      </div>

      {/* Applications List */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">My Applications</h2>
        {applications.length === 0 ? (
          <Card>
            <CardContent className="pt-12 pb-12 text-center">
              <Briefcase className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">No applications yet</h3>
              <p className="text-muted-foreground mb-4">
                Start applying to jobs to see them here.
              </p>
              <Button asChild>
                <Link href="/jobs">Browse Jobs</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {applications.map((app) => (
              <Card key={app.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <CardTitle className="text-lg line-clamp-2">{app.job.title}</CardTitle>
                    <Badge
                      className={
                        APPLICATION_STATUS_COLORS[
                          app.status as keyof typeof APPLICATION_STATUS_COLORS
                        ] || "bg-gray-100 text-gray-800"
                      }
                    >
                      {app.status}
                    </Badge>
                  </div>
                  <CardDescription className="flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    {app.job.company?.name || "Company"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{app.job.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>
                        Applied {new Date(app.appliedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {app.job._count.applications}{" "}
                      {app.job._count.applications === 1 ? "applicant" : "applicants"}
                    </div>
                  </div>
                  <Button asChild className="w-full">
                    <Link href={`/jobs/${app.job.id}`}>View Job</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
