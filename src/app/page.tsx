"use client";

import { useSession } from "next-auth/react";
import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, Search, TrendingUp, Users, Zap, Shield, ArrowRight } from "lucide-react";
import Link from "next/link";

const Home = () => {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b bg-background py-20 md:py-32">
        <div className="container mx-auto relative z-10">
          <div className="flex max-w-[980px] mx-auto flex-col items-center gap-6 text-center">
            <div className="flex items-center gap-2 rounded-full border bg-background/80 px-4 py-2 text-sm shadow-sm backdrop-blur-sm">
              <Zap className="h-4 w-4 text-primary" />
              <span className="text-muted-foreground">AI-Powered Job Matching</span>
            </div>
            <h1 className="text-4xl font-bold leading-tight tracking-tighter md:text-6xl lg:leading-[1.1]">
              Find Your Dream Job
              <br />
              <span className="text-foreground">
                Start Your Career Journey
              </span>
            </h1>
            <p className="max-w-[750px] text-lg text-muted-foreground sm:text-xl">
              Discover thousands of opportunities from top companies. 
              Connect with recruiters and take the next step in your career.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row">
              {session ? (
                <>
                  <Button size="lg" asChild className="group">
                    <Link href="/jobs">
                      <Search className="mr-2 h-5 w-5" />
                      Browse Jobs
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link href="/dashboard">
                      <Briefcase className="mr-2 h-5 w-5" />
                      My Dashboard
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button size="lg" asChild className="group">
                    <Link href="/auth/signin">
                      Get Started
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link href="/jobs">
                      <Search className="mr-2 h-5 w-5" />
                      Browse Jobs
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto py-16 md:py-24">
        <div className="mx-auto flex max-w-[58rem] flex-col items-center justify-center gap-4 text-center mb-12">
          <h2 className="text-3xl font-bold leading-[1.1] sm:text-3xl md:text-4xl">
            Why Choose JobPort?
          </h2>
          <p className="max-w-[85%] leading-normal text-muted-foreground sm:text-lg sm:leading-7">
            Everything you need to find your next opportunity
          </p>
        </div>
        <div className="mx-auto grid justify-center gap-6 sm:grid-cols-2 md:max-w-[64rem] md:grid-cols-3">
          <Card className="group hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                <Search className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Advanced Search</CardTitle>
              <CardDescription>
                Find jobs by category, location, salary, and more with our powerful search filters.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card className="group hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>AI Recommendations</CardTitle>
              <CardDescription>
                Get personalized job recommendations based on your skills and experience.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card className="group hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Direct Messaging</CardTitle>
              <CardDescription>
                Connect directly with recruiters and get instant updates on your applications.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card className="group hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Quick Apply</CardTitle>
              <CardDescription>
                Apply to multiple jobs with one click. Save time and increase your chances.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card className="group hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Secure Platform</CardTitle>
              <CardDescription>
                Your data is protected with enterprise-grade security and privacy controls.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card className="group hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                <Briefcase className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Career Growth</CardTitle>
              <CardDescription>
                Track your applications, save favorite jobs, and build your professional profile.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      {session ? (
        <section className="container mx-auto py-16 md:py-24">
          <Card className="border-border bg-card">
            <CardHeader className="text-center space-y-2">
              <CardTitle className="text-2xl md:text-3xl">
                Welcome back, {session.user?.name || "User"}!
              </CardTitle>
              <CardDescription className="text-base">
                Ready to explore new opportunities?
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col sm:flex-row justify-center gap-4">
              <Button size="lg" asChild className="group">
                <Link href="/jobs">
                  <Search className="mr-2 h-5 w-5" />
                  Browse Jobs
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/dashboard">
                  View Dashboard
                </Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      ) : (
        <section className="container mx-auto py-16 md:py-24">
          <Card className="border-border bg-card">
            <CardHeader className="text-center space-y-2">
              <CardTitle className="text-2xl md:text-3xl">
                Ready to Get Started?
              </CardTitle>
              <CardDescription className="text-base">
                Join thousands of job seekers finding their dream careers
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col sm:flex-row justify-center gap-4">
              <Button size="lg" asChild className="group">
                <Link href="/auth/signin">
                  Sign In Now
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/jobs">
                  Browse Jobs First
                </Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      )}

      {/* Stats Section */}
      <section className="border-t bg-muted/50 py-16">
        <div className="container mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="space-y-2">
              <div className="text-4xl font-bold text-primary">1000+</div>
              <div className="text-sm text-muted-foreground">Active Jobs</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl font-bold text-primary">500+</div>
              <div className="text-sm text-muted-foreground">Companies</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl font-bold text-primary">10K+</div>
              <div className="text-sm text-muted-foreground">Job Seekers</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl font-bold text-primary">95%</div>
              <div className="text-sm text-muted-foreground">Success Rate</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
