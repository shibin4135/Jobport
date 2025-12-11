import { prisma } from "../../lib/prisma";
import { auth } from "@/auth";
import { Building2, MapPin, Briefcase, DollarSign, Clock, Globe, FileText } from "lucide-react";
import Application from "@/app/components/Application";
import SaveJobButton from "@/app/components/SaveJobButton";
import MessageRecruiterButton from "@/app/components/MessageRecruiterButton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { notFound } from "next/navigation";

const JobDetail = async ({ params }: { params: Promise<{ id: string }> }) => {
  const id = (await params).id;
  const session = await auth();
  const isRecruiter = session?.user?.role === "RECRUITER" || session?.user?.role === "ADMIN";
  
  const job = await prisma.job.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
        },
      },
      company: true,
    },
  });

  if (!job) {
    notFound();
  }

  const formatSalary = (min?: number | null, max?: number | null, currency: string = "USD") => {
    if (!min && !max) return "Not specified";
    const symbol = currency === "USD" ? "$" : currency;
    if (min && max) return `${symbol}${min.toLocaleString()} - ${symbol}${max.toLocaleString()}`;
    if (min) return `${symbol}${min.toLocaleString()}+`;
    return `Up to ${symbol}${max?.toLocaleString()}`;
  };

  return (
    <div className="container mx-auto py-8 md:py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Button 
            variant="ghost" 
            asChild 
            className="mb-4 border-border hover:bg-foreground hover:text-background"
          >
            <Link href="/jobs">← Back to Jobs</Link>
          </Button>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="inline-block p-4 rounded-2xl bg-foreground">
                <h1 className="text-4xl font-bold mb-2 text-background">{job.title}</h1>
              </div>
              <div className="flex flex-wrap items-center gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-foreground" />
                  <span className="text-lg font-semibold text-foreground">
                    {job.company?.name || job.user?.name || "Company"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-foreground" />
                  <span className="text-foreground">{job.location}</span>
                </div>
                {job.remote && (
                  <Badge variant="secondary">Remote</Badge>
                )}
              </div>
              {/* Posted by Recruiter */}
              {job.user && (
                <div className="mb-4 p-3 rounded-lg bg-muted">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">Posted by:</span>
                    <span className="text-base font-semibold text-foreground">{job.user.name || "Recruiter"}</span>
                  </div>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="border-border text-foreground">{job.jobType.replace("_", " ")}</Badge>
                <Badge variant="outline" className="border-border text-foreground">{job.experienceLevel}</Badge>
                <Badge variant="outline" className="border-border text-foreground">{job.category}</Badge>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            {/* Job Description */}
            <Card className="border-2 border-border bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <FileText className="h-5 w-5 text-foreground" />
                  Job Description
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <p className="whitespace-pre-line text-foreground leading-relaxed">
                    {job.description}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Requirements */}
            {job.requirements && (
              <Card className="border-2 border-border bg-card">
                <CardHeader>
                  <CardTitle className="text-foreground">Requirements</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none dark:prose-invert">
                    <p className="whitespace-pre-line text-foreground leading-relaxed">
                      {job.requirements}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Benefits */}
            {job.benefits && (
              <Card className="border-2 border-border bg-card">
                <CardHeader>
                  <CardTitle className="text-foreground">Benefits</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none dark:prose-invert">
                    <p className="whitespace-pre-line text-foreground leading-relaxed">
                      {job.benefits}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Apply Card - Only for Candidates */}
            {!isRecruiter && (
              <Card className="border-2 border-border bg-card">
                <CardHeader>
                  <CardTitle className="text-foreground">Apply for this Job</CardTitle>
                  <CardDescription className="text-muted-foreground">
                    Submit your application to be considered for this position
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <SaveJobButton jobId={id} />
                  <MessageRecruiterButton
                    recruiterId={job.userId}
                    recruiterName={job.user?.name}
                    jobId={job.id}
                    jobTitle={job.title}
                  />
                  <Application jobId={id} />
                </CardContent>
              </Card>
            )}

            {/* Job Owner Actions - Only for Recruiters viewing their own job */}
            {isRecruiter && job.userId === session?.user?.id && (
              <Card className="border-2 border-border bg-card">
                <CardHeader>
                  <CardTitle className="text-foreground">Manage Job</CardTitle>
                  <CardDescription className="text-muted-foreground">
                    Manage applications and view analytics for this job posting
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    asChild 
                    className="w-full bg-foreground text-background"
                  >
                    <Link href={`/recruiter/applications?jobId=${job.id}`}>
                      View Applications ({job._count?.applications || 0})
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Job Details */}
            <Card className="border-2 border-border bg-card">
              <CardHeader>
                <CardTitle className="text-foreground">Job Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    Salary
                  </span>
                  <span className="font-semibold">
                    {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Job Type
                  </span>
                  <span className="font-semibold">{job.jobType.replace("_", " ")}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground flex items-center gap-2">
                    <Briefcase className="h-4 w-4" />
                    Experience
                  </span>
                  <span className="font-semibold">{job.experienceLevel}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Location
                  </span>
                  <span className="font-semibold">{job.location}</span>
                </div>
                {job.company?.website && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      Website
                    </span>
                    <a
                      href={job.company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-primary hover:underline"
                    >
                      Visit
                    </a>
                  </div>
                )}
                <div className="pt-4 border-t">
                  <div className="text-sm text-muted-foreground">
                    Posted {new Date(job.postedAt).toLocaleDateString()}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Company Info */}
            {job.company && (
              <Card className="border-2 border-border bg-card">
                <CardHeader>
                  <CardTitle className="text-foreground">About the Company</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    {job.company.description || "No description available."}
                  </p>
                  {job.company.industry && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Industry: </span>
                      <span className="font-medium">{job.company.industry}</span>
                    </div>
                  )}
                  {job.company.size && (
                    <div className="text-sm mt-2">
                      <span className="text-muted-foreground">Company Size: </span>
                      <span className="font-medium">{job.company.size}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetail;
