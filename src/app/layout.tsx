import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import NavBar from "./components/NavBar";
import { SessionProviderComp } from "./components/SessionProvider";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner";
import { auth } from "@/auth";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "JobPort - Find Your Dream Job",
    template: "%s | JobPort",
  },
  description: "Discover thousands of job opportunities. Connect with top employers and advance your career.",
  keywords: ["jobs", "careers", "employment", "job search", "hiring", "recruitment"],
  authors: [{ name: "JobPort Team" }],
  creator: "JobPort",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://jobport.com",
    title: "JobPort - Find Your Dream Job",
    description: "Discover thousands of job opportunities. Connect with top employers and advance your career.",
  },
  twitter: {
    card: "summary_large_image",
    title: "JobPort - Find Your Dream Job",
    description: "Discover thousands of job opportunities. Connect with top employers and advance your career.",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SessionProviderComp session={session!}>
            <div className="flex min-h-screen flex-col">
              <NavBar />
              <main className="flex-1 w-full">{children}</main>
              <Toaster position="top-right" richColors />
            </div>
          </SessionProviderComp>
        </ThemeProvider>
      </body>
    </html>
  );
}
