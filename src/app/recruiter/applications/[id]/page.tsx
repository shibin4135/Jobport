import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/app/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building2, Mail, FileText, Calendar, MapPin, Phone, Link as LinkIcon } from "lucide-react";
import Link from "next/link";
import { APPLICATION_STATUS_COLORS } from "@/lib/constants";
import UpdateApplicationStatus from "@/app/components/UpdateApplicationStatus";
import MessageCandidateButton from "@/app/components/MessageCandidateButton";

interface ApplicationDetailPageProps {
  params: Promise<{ id: string }>;
}

const ApplicationDetailPage = async ({ params }: ApplicationDetailPageProps) => {
  const session = await auth();
  const { id } = await params;

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  if (session.user.role !== "RECRUITER" && session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  // Fetch application
  const application = await prisma.application.findFirst({
    where: {
      id,
      job: {
        userId: session.user.id,
      },
    },
    include: {
      job: {
        select: {
          id: true,
          title: true,
          location: true,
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
          bio: true,
        },
      },
    },
  });

  if (!application) {
    notFound();
  }

  return (
    <div className="container mx-auto py-6 md:py-8 px-4">
      <div className="mb-6">
        <Button variant="ghost" asChild className="mb-4">
          <Link href="/recruiter/applications">← Back to Applications</Link>
        </Button>
        <h1 className="text-3xl md:text-4xl font-bold mb-2 text-foreground">Application Details</h1>
        <p className="text-muted-foreground text-base md:text-lg">
          Review application and update status
        </p>
      </div>

      <div className="grid gap-4 md:gap-6 md:grid-cols-3">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-4 md:space-y-6">
          {/* Applicant Information */}
          <Card className="border-border bg-card">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Building2 className="h-5 w-5 text-foreground" />
                Applicant Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                  <Building2 className="h-8 w-8 text-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg md:text-xl font-semibold mb-1 text-foreground">
                    {application.user.name || "Anonymous"}
                  </h3>
                  <p className="text-muted-foreground text-sm md:text-base">{application.user.email}</p>
                  {application.user.phone && (
                    <p className="text-sm text-muted-foreground flex items-center gap-2 mt-2">
                      <Phone className="h-4 w-4 flex-shrink-0" />
                      <span className="truncate">{application.user.phone}</span>
                    </p>
                  )}
                  {application.user.location && (
                    <p className="text-sm text-muted-foreground flex items-center gap-2 mt-2">
                      <MapPin className="h-4 w-4 flex-shrink-0" />
                      <span className="truncate">{application.user.location}</span>
                    </p>
                  )}
                </div>
                <Badge
                  variant="outline"
                  className={`flex-shrink-0 ${
                    APPLICATION_STATUS_COLORS[
                      application.status as keyof typeof APPLICATION_STATUS_COLORS
                    ] || "border-border text-foreground"
                  }`}
                >
                  {application.status}
                </Badge>
              </div>

              {application.user.bio && (
                <div className="pt-4 border-t border-border">
                  <h4 className="font-medium mb-2 text-foreground">About</h4>
                  <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                    {application.user.bio}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Cover Letter */}
          {application.coverLetter && (
            <Card className="border-border bg-card">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <FileText className="h-5 w-5 text-foreground" />
                  Cover Letter
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <p className="whitespace-pre-line text-foreground leading-relaxed">
                    {application.coverLetter}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Resume */}
          {application.resumeUrl && (
            <Card className="border-border bg-card">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <FileText className="h-5 w-5 text-foreground" />
                  Resume
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Button asChild className="bg-foreground text-background hover:opacity-90">
                  <a
                    href={application.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2"
                  >
                    <LinkIcon className="h-4 w-4" />
                    View Resume
                  </a>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4 md:space-y-6">
          {/* Application Details */}
          <Card className="border-border bg-card">
            <CardHeader className="pb-4">
              <CardTitle className="text-foreground">Application Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs md:text-sm text-muted-foreground mb-2">Job Position</p>
                <Link
                  href={`/jobs/${application.job.id}`}
                  className="font-medium text-foreground hover:underline text-sm md:text-base"
                >
                  {application.job.title}
                </Link>
              </div>
              <div>
                <p className="text-xs md:text-sm text-muted-foreground mb-2 flex items-center gap-2">
                  <Calendar className="h-4 w-4 flex-shrink-0" />
                  Applied On
                </p>
                <p className="font-medium text-foreground text-sm md:text-base">
                  {new Date(application.appliedAt).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-xs md:text-sm text-muted-foreground mb-2">Status</p>
                <Badge
                  variant="outline"
                  className={`${
                    APPLICATION_STATUS_COLORS[
                      application.status as keyof typeof APPLICATION_STATUS_COLORS
                    ] || "border-border text-foreground"
                  }`}
                >
                  {application.status}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Update Status */}
          <Card className="border-border bg-card">
            <CardHeader className="pb-4">
              <CardTitle className="text-foreground">Update Status</CardTitle>
              <CardDescription className="text-muted-foreground">Change the application status</CardDescription>
            </CardHeader>
            <CardContent>
              <UpdateApplicationStatus
                applicationId={application.id}
                currentStatus={application.status}
              />
            </CardContent>
          </Card>

          {/* Actions */}
          <Card className="border-2 border-border bg-card">
            <CardHeader>
              <CardTitle className="text-foreground">Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <MessageCandidateButton
                candidateId={application.user.id}
                candidateName={application.user.name}
                jobId={application.job.id}
                jobTitle={application.job.title}
              />
              <Button 
                variant="outline" 
                className="w-full border-border hover:bg-foreground hover:text-background" 
                asChild
              >
                <Link href={`/messages?userId=${application.user.id}`}>
                  <Mail className="mr-2 h-4 w-4" />
                  View Conversation
                </Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href={`/profile/${application.user.id}`}>
                  <Building2 className="mr-2 h-4 w-4" />
                  View Profile
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ApplicationDetailPage;

