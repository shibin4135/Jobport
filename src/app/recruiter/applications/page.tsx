import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/app/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, Search, FileText, Mail } from "lucide-react";
import Link from "next/link";
import { APPLICATION_STATUS_COLORS } from "@/lib/constants";
import { ApplicationStatus } from "@/types";

interface ApplicationsPageProps {
  searchParams: Promise<{
    jobId?: string;
    status?: string;
    search?: string;
  }>;
}

const ApplicationsPage = async ({ searchParams }: ApplicationsPageProps) => {
  const session = await auth();
  const params = await searchParams;

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  if (session.user.role !== "RECRUITER" && session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  // Build where clause
  const where: any = {
    job: {
      userId: session.user.id,
    },
  };

  if (params.jobId) {
    where.jobId = params.jobId;
  }

  if (params.status) {
    where.status = params.status;
  }

  if (params.search) {
    where.OR = [
      { user: { name: { contains: params.search, mode: "insensitive" } } },
      { user: { email: { contains: params.search, mode: "insensitive" } } },
      { job: { title: { contains: params.search, mode: "insensitive" } } },
    ];
  }

  // Fetch applications
  const [applications, jobs] = await Promise.all([
    prisma.application.findMany({
      where,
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
            phone: true,
            location: true,
          },
        },
      },
      orderBy: { appliedAt: "desc" },
    }),
    prisma.job.findMany({
      where: { userId: session.user.id },
      select: {
        id: true,
        title: true,
      },
      orderBy: { postedAt: "desc" },
    }),
  ]);

  return (
    <div className="container mx-auto py-8 md:py-12">
      <div className="mb-8">
        <div className="inline-block p-4 rounded-2xl bg-foreground">
          <h1 className="text-4xl font-bold mb-2 text-background">Applications</h1>
        </div>
        <p className="text-muted-foreground text-lg">
          Review and manage job applications
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-6 border-2 border-border bg-card">
        <CardHeader>
          <CardTitle className="text-foreground">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <form method="get" className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Search</label>
              <Input
                name="search"
                placeholder="Search by name, email, or job title..."
                defaultValue={params.search}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Job</label>
              <Select name="jobId" defaultValue={params.jobId || "all"}>
                <SelectTrigger>
                  <SelectValue placeholder="All Jobs" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Jobs</SelectItem>
                  {jobs.map((job) => (
                    <SelectItem key={job.id} value={job.id}>
                      {job.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select name="status" defaultValue={params.status || "all"}>
                <SelectTrigger>
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {Object.keys(ApplicationStatus).map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-3 flex gap-2">
              <Button type="submit">
                <Search className="mr-2 h-4 w-4" />
                Apply Filters
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/recruiter/applications">Clear</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Applications List */}
      {applications.length === 0 ? (
        <Card>
          <CardContent className="pt-12 pb-12 text-center">
            <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No applications found</h3>
            <p className="text-muted-foreground mb-4">
              {params.jobId || params.status || params.search
                ? "Try adjusting your filters"
                : "Applications will appear here when candidates apply to your jobs"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {applications.map((application) => (
            <Card key={application.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <Building2 className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-lg">
                          {application.user.name || "Anonymous"}
                        </h3>
                        <Badge
                          className={
                            APPLICATION_STATUS_COLORS[
                              application.status as keyof typeof APPLICATION_STATUS_COLORS
                            ] || "bg-gray-100 text-gray-800"
                          }
                        >
                          {application.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {application.user.email}
                      </p>
                      <p className="font-medium text-sm mb-1">
                        Applied for:{" "}
                        <Link
                          href={`/jobs/${application.job.id}`}
                          className="text-primary hover:underline"
                        >
                          {application.job.title}
                        </Link>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Applied on {new Date(application.appliedAt).toLocaleDateString()}
                      </p>
                      {application.user.location && (
                        <p className="text-sm text-muted-foreground">
                          Location: {application.user.location}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/recruiter/applications/${application.id}`}>
                        <FileText className="mr-2 h-4 w-4" />
                        View Details
                      </Link>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/messages?userId=${application.user.id}`}>
                        <Mail className="mr-2 h-4 w-4" />
                        Message
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ApplicationsPage;

