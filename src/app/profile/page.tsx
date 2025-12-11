"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Upload, FileText, CheckCircle2, Mail, Phone, MapPin, User, Building2, Briefcase, Calendar, Edit2, Save } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Resume {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  uploadedAt: string;
  parsedData?: {
    skills?: string[];
    experience?: any[];
    education?: any[];
    summary?: string;
  } | null;
}

const ProfilePage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [resume, setResume] = useState<Resume | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: "",
    bio: "",
    phone: "",
    location: "",
  });

  const isRecruiter = session?.user?.role === "RECRUITER" || session?.user?.role === "ADMIN";

  useEffect(() => {
    if (status === "authenticated") {
      fetchProfile();
    }
  }, [status]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      // Fetch user profile and resume (only for candidates)
      const [profileRes, resumeRes] = await Promise.all([
        fetch("/api/users/profile").catch(() => null),
        !isRecruiter ? fetch("/api/users/resume").catch(() => null) : Promise.resolve(null),
      ]);

      if (profileRes?.ok) {
        const profileData = await profileRes.json();
        if (profileData.success) {
          setProfile({
            name: profileData.data.name || "",
            bio: profileData.data.bio || "",
            phone: profileData.data.phone || "",
            location: profileData.data.location || "",
          });
        }
      }

      if (resumeRes?.ok && !isRecruiter) {
        const resumeData = await resumeRes.json();
        if (resumeData.success && resumeData.data) {
          setResume(resumeData.data);
        }
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    if (!file.type.includes("pdf") && !file.type.includes("word")) {
      toast.error("Only PDF and Word documents are allowed");
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload/resume", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        toast.success("Resume uploaded and parsed successfully!");
        setResume({
          id: result.data.id,
          fileName: file.name,
          fileUrl: result.data.fileUrl || "#",
          fileSize: file.size,
          uploadedAt: new Date().toISOString(),
          parsedData: result.data.parsedData,
        });
      } else {
        toast.error(result.error || "Failed to upload resume");
      }
    } catch (error) {
      console.error("Error uploading resume:", error);
      toast.error("Failed to upload resume");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/users/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profile),
      });

      const result = await response.json();
      if (result.success) {
        toast.success("Profile updated successfully!");
        setEditing(false);
        await fetchProfile();
      } else {
        toast.error(result.error || "Failed to update profile");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="container mx-auto py-8 md:py-12">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4" />
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    router.push("/auth/signin");
    return null;
  }

  const userInitials = session?.user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "U";

  return (
    <div className="container mx-auto py-8 md:py-12">
      <div className="mb-8">
        <div className={cn(
          "inline-block p-4 rounded-2xl mb-4 shadow-lg",
          isRecruiter
            ? "bg-foreground"
            : "bg-foreground"
        )}>
          <h1 className="text-4xl font-bold mb-2 text-background">My Profile</h1>
        </div>
        <p className="text-muted-foreground text-lg">
          Manage your profile and personal information
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="md:col-span-1">
          <Card className="overflow-hidden">
            <div className="h-24 bg-muted">
              <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
                <Avatar className="h-24 w-24 border-4 border-card shadow-lg">
                  <AvatarImage src={session?.user?.image || undefined} />
                  <AvatarFallback className="text-2xl font-bold bg-primary text-primary-foreground">
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>
            <CardContent className="pt-16 pb-6">
              <div className="text-center space-y-2 mb-6">
                <h2 className="text-2xl font-bold">{session?.user?.name || "User"}</h2>
                <Badge variant={isRecruiter ? "default" : "secondary"} className="text-sm">
                  {isRecruiter ? (
                    <>
                      <Building2 className="h-3 w-3 mr-1" />
                      Recruiter
                    </>
                  ) : (
                    <>
                      <User className="h-3 w-3 mr-1" />
                      Candidate
                    </>
                  )}
                </Badge>
                {session?.user?.email && (
                  <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <span>{session.user.email}</span>
                  </div>
                )}
              </div>

              <div className="space-y-3 pt-4 border-t">
                {profile.phone && (
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">{profile.phone}</span>
                  </div>
                )}
                {profile.location && (
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">{profile.location}</span>
                  </div>
                )}
                {!isRecruiter && resume && (
                  <div className="flex items-center gap-3 text-sm">
                    <FileText className="h-4 w-4 text-foreground" />
                    <span className="text-muted-foreground">Resume uploaded</span>
                  </div>
                )}
              </div>

              {profile.bio && (
                <div className="mt-6 pt-6 border-t">
                  <p className="text-sm text-muted-foreground leading-relaxed">{profile.bio}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Stats (for candidates) */}
          {!isRecruiter && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="text-lg">Quick Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Applications</span>
                    <Button variant="ghost" size="sm" asChild>
                      <a href="/dashboard">View</a>
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Saved Jobs</span>
                    <Button variant="ghost" size="sm" asChild>
                      <a href="/saved-jobs">View</a>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          {/* Profile Information */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Update your personal information</CardDescription>
              </div>
              <Button
                variant={editing ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  if (editing) {
                    handleUpdateProfile(new Event("submit") as any);
                  } else {
                    setEditing(true);
                  }
                }}
              >
                {editing ? (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Changes
                  </>
                ) : (
                  <>
                    <Edit2 className="mr-2 h-4 w-4" />
                    Edit Profile
                  </>
                )}
              </Button>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    placeholder="Your full name"
                    disabled={!editing}
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={profile.bio}
                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                    placeholder="Tell us about yourself..."
                    rows={4}
                    disabled={!editing}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={profile.phone}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      placeholder="Your phone number"
                      disabled={!editing}
                      className="h-11"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={profile.location}
                      onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                      placeholder="Your location"
                      disabled={!editing}
                      className="h-11"
                    />
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Resume Upload (Only for Candidates) */}
          {!isRecruiter && (
            <Card>
              <CardHeader>
                <CardTitle>Resume</CardTitle>
                <CardDescription>Upload and manage your resume</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {resume ? (
                  <>
                    <div className="flex items-center gap-4 p-4 border rounded-lg bg-muted/50">
                      <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <FileText className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{resume.fileName}</p>
                        <p className="text-sm text-muted-foreground">
                          {(resume.fileSize / 1024).toFixed(2)} KB • Uploaded{" "}
                          {new Date(resume.uploadedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <CheckCircle2 className="h-5 w-5 text-foreground" />
                    </div>

                    {resume.parsedData?.skills && resume.parsedData.skills.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="font-medium">Extracted Skills:</h4>
                        <div className="flex flex-wrap gap-2">
                          {resume.parsedData.skills.map((skill, i) => (
                            <Badge key={i} variant="secondary">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <input
                        type="file"
                        id="resume-upload"
                        accept=".pdf,.doc,.docx"
                        onChange={handleFileUpload}
                        className="hidden"
                        disabled={uploading}
                      />
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => {
                          document.getElementById("resume-upload")?.click();
                        }}
                        disabled={uploading}
                      >
                        <Upload className="mr-2 h-4 w-4" />
                        Replace Resume
                      </Button>
                      {resume.fileUrl && (
                        <Button variant="outline" asChild>
                          <a
                            href={resume.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block"
                          >
                            View
                          </a>
                        </Button>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="border-2 border-dashed rounded-lg p-12 text-center hover:border-primary/50 transition-colors">
                    <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground mb-4 font-medium">
                      Upload your resume to get started
                    </p>
                    <input
                      type="file"
                      id="resume-upload"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileUpload}
                      className="hidden"
                      disabled={uploading}
                    />
                    <Button
                      asChild
                      disabled={uploading}
                    >
                      <label htmlFor="resume-upload" className="cursor-pointer">
                        {uploading ? (
                          <>
                            <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                            Uploading...
                          </>
                        ) : (
                          <>
                            <Upload className="mr-2 h-4 w-4" />
                            Upload Resume
                          </>
                        )}
                      </label>
                    </Button>
                    <p className="text-xs text-muted-foreground mt-3">
                      PDF or Word document (max 5MB)
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Recruiter Quick Actions */}
          {isRecruiter && (
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <Button variant="outline" asChild className="h-auto py-4 flex-col">
                    <a href="/post-job">
                      <Briefcase className="h-6 w-6 mb-2" />
                      <span className="font-medium">Post a Job</span>
                    </a>
                  </Button>
                  <Button variant="outline" asChild className="h-auto py-4 flex-col">
                    <a href="/recruiter/applications">
                      <FileText className="h-6 w-6 mb-2" />
                      <span className="font-medium">View Applications</span>
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
