"use client";
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react';
import { logout } from '../lib/auth';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { Briefcase, User, LogOut, Mail, FileText, Building2, ClipboardList, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

const NavBar = () => {
  const { status, data: session } = useSession();
  const pathname = usePathname();
  const isRecruiter = session?.user?.role === "RECRUITER" || session?.user?.role === "ADMIN";
  const isCandidate = session?.user?.role === "JOB_SEEKER";

  if (status === "loading") {
    return (
      <nav className="sticky top-0 z-50 w-full border-b bg-background backdrop-blur-md supports-[backdrop-filter]:bg-background/80 shadow-sm">
        <div className="container mx-auto flex h-16 w-full items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Briefcase className="h-6 w-6" />
            <span className="text-xl font-bold">JobPort</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-20 animate-pulse rounded bg-muted" />
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background backdrop-blur-md supports-[backdrop-filter]:bg-background/80 shadow-sm transition-colors">
      <div className="container mx-auto flex h-16 w-full items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity group">
          <div className="p-1.5 rounded-lg transition-all group-hover:scale-110 shadow-md bg-foreground">
            <Briefcase className="h-5 w-5 text-background" />
          </div>
          <span className="text-xl font-bold text-foreground">
            JobPort
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {status === "authenticated" ? (
            <>
              {/* Recruiter Navigation */}
              {isRecruiter ? (
                <>
                  <Link href="/recruiter/dashboard">
                    <Button 
                      variant={pathname === "/recruiter/dashboard" ? "default" : "ghost"} 
                      size="sm" 
                      className={cn(
                        "hidden sm:flex transition-all",
                        pathname === "/recruiter/dashboard" && "bg-foreground text-background hover:opacity-90 shadow-md hover:shadow-lg"
                      )}
                    >
                      <Building2 className="mr-2 h-4 w-4" />
                      Dashboard
                    </Button>
                  </Link>
                  <Link href="/post-job">
                    <Button 
                      variant={pathname === "/post-job" ? "default" : "ghost"} 
                      size="sm" 
                      className={cn(
                        "hidden sm:flex transition-all",
                        pathname === "/post-job" && "bg-foreground text-background hover:opacity-90 shadow-md hover:shadow-lg"
                      )}
                    >
                      <Briefcase className="mr-2 h-4 w-4" />
                      Post Job
                    </Button>
                  </Link>
                  <Link href="/recruiter/applications">
                    <Button 
                      variant={pathname?.startsWith("/recruiter/applications") ? "default" : "ghost"} 
                      size="sm" 
                      className={cn(
                        "hidden sm:flex transition-all",
                        pathname?.startsWith("/recruiter/applications") && "bg-foreground text-background hover:opacity-90 shadow-md hover:shadow-lg"
                      )}
                    >
                      <ClipboardList className="mr-2 h-4 w-4" />
                      Applications
                    </Button>
                  </Link>
                  <Link href="/messages">
                    <Button 
                      variant={pathname === "/messages" ? "default" : "ghost"} 
                      size="sm" 
                      className={cn(
                        "hidden sm:flex transition-all",
                        isRecruiter && pathname === "/messages" && "bg-foreground text-background hover:opacity-90 shadow-md hover:shadow-lg"
                      )}
                    >
                      <Mail className="mr-2 h-4 w-4" />
                      Messages
                    </Button>
                  </Link>
                </>
              ) : (
                /* Candidate Navigation */
                <>
                  <Link href="/jobs">
                    <Button 
                      variant={pathname === "/jobs" ? "default" : "ghost"} 
                      size="sm" 
                      className={cn(
                        "hidden sm:flex transition-all",
                        pathname === "/jobs" && "bg-foreground text-background hover:opacity-90 shadow-md hover:shadow-lg"
                      )}
                    >
                      <Search className="mr-2 h-4 w-4" />
                      Browse Jobs
                    </Button>
                  </Link>
                  <Link href="/dashboard">
                    <Button 
                      variant={pathname === "/dashboard" ? "default" : "ghost"} 
                      size="sm" 
                      className={cn(
                        "hidden sm:flex transition-all",
                        pathname === "/dashboard" && "bg-foreground text-background hover:opacity-90 shadow-md hover:shadow-lg"
                      )}
                    >
                      <User className="mr-2 h-4 w-4" />
                      My Dashboard
                    </Button>
                  </Link>
                  <Link href="/saved-jobs">
                    <Button 
                      variant={pathname === "/saved-jobs" ? "default" : "ghost"} 
                      size="sm" 
                      className={cn(
                        "hidden sm:flex transition-all",
                        pathname === "/saved-jobs" && "bg-foreground text-background hover:opacity-90 shadow-md hover:shadow-lg"
                      )}
                    >
                      <FileText className="mr-2 h-4 w-4" />
                      Saved Jobs
                    </Button>
                  </Link>
                  <Link href="/messages">
                    <Button 
                      variant={pathname === "/messages" ? "default" : "ghost"} 
                      size="sm" 
                      className={cn(
                        "hidden sm:flex transition-all relative",
                        pathname === "/messages" && "bg-foreground text-background hover:opacity-90 shadow-md"
                      )}
                    >
                      <Mail className="mr-2 h-4 w-4" />
                      Messages
                    </Button>
                  </Link>
                </>
              )}

              {/* Profile - available for both */}
              <Link href="/profile">
                <Button 
                  variant={pathname === "/profile" ? "default" : "ghost"} 
                  size="sm" 
                  className={cn(
                    "hidden sm:flex transition-all",
                    pathname === "/profile" && isRecruiter && "bg-foreground text-background hover:opacity-90 shadow-md hover:shadow-lg",
                    pathname === "/profile" && isCandidate && "bg-foreground text-background hover:opacity-90 shadow-md hover:shadow-lg"
                  )}
                >
                  <FileText className="mr-2 h-4 w-4" />
                  Profile
                </Button>
              </Link>

              <div className="flex items-center gap-2 ml-2 pl-2 border-l">
                <ThemeToggle />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={async () => await logout()}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span className="hidden sm:inline">Sign Out</span>
                </Button>
              </div>
            </>
          ) : (
            <>
              <Link href="/jobs">
                <Button variant="ghost" size="sm">
                  Browse Jobs
                </Button>
              </Link>
              <Link href="/auth/signin">
                <Button size="sm" className="bg-foreground text-background hover:opacity-90 shadow-md hover:shadow-lg transition-all">
                  Sign In
                </Button>
              </Link>
              <ThemeToggle />
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
