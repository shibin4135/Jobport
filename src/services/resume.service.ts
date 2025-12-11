import { prisma } from "@/app/lib/prisma";
import { ParsedResumeData } from "@/types";
import pdfParse from "pdf-parse";
import fs from "fs/promises";

/**
 * Parse PDF resume and extract information
 */
export async function parseResume(fileBuffer: Buffer): Promise<ParsedResumeData> {
  try {
    const data = await pdfParse(fileBuffer);
    const text = data.text; 

    // Extract skills (simple keyword matching)
    const commonSkills = [
      "javascript",
      "typescript",
      "python",
      "java",
      "react",
      "node",
      "sql",
      "mongodb",
      "postgresql",
      "aws",
      "docker",
      "kubernetes",
      "git",
      "agile",
      "scrum",
      "leadership",
      "communication",
      "problem solving",
    ];

    const extractedSkills: string[] = [];
    const lowerText = text.toLowerCase();

    commonSkills.forEach((skill) => {
      if (lowerText.includes(skill)) {
        extractedSkills.push(skill);
      }
    });

    // Extract experience (simple pattern matching)
    const experience: ParsedResumeData["experience"] = [];
    const experiencePattern = /(?:work|experience|employment)[\s\S]*?(\d{4}|\w+\s+\d{4})[\s\S]*?(\d{4}|\w+\s+\d{4}|present|current)/gi;
    const experienceMatches = text.match(experiencePattern);
    
    if (experienceMatches) {
      experienceMatches.slice(0, 5).forEach((match) => {
        // Simple extraction - in production, use more sophisticated NLP
        const lines = match.split("\n").filter((l) => l.trim());
        if (lines.length >= 2) {
          experience.push({
            title: lines[0] || "Unknown",
            company: lines[1] || "Unknown",
            duration: match.match(/(\d{4}[\s-]+(?:\d{4}|present|current))/i)?.[0] || "Unknown",
          });
        }
      });
    }

    // Extract education
    const education: ParsedResumeData["education"] = [];
    const educationPattern = /(?:education|degree|university|college)[\s\S]*?(\d{4})/gi;
    const educationMatches = text.match(educationPattern);
    
    if (educationMatches) {
      educationMatches.slice(0, 3).forEach((match) => {
        const lines = match.split("\n").filter((l) => l.trim());
        if (lines.length >= 1) {
          const yearMatch = match.match(/(\d{4})/);
          education.push({
            degree: lines[0] || "Unknown",
            institution: lines[1] || "Unknown",
            year: yearMatch?.[0],
          });
        }
      });
    }

    // Extract summary (first paragraph)
    const summary = text.split("\n\n")[0]?.substring(0, 500) || null;

    return {
      skills: extractedSkills,
      experience,
      education,
      summary,
    };
  } catch (error) {
    console.error("Error parsing resume:", error);
    return {
      skills: [],
      experience: [],
      education: [],
    };
  }
}

/**
 * Upload and parse resume
 */
export async function uploadResume(
  userId: string,
  fileBuffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<{ id: string; parsedData: ParsedResumeData }> {
  // In production, upload to S3 or similar storage
  // For now, we'll store the file reference
  const fileSize = fileBuffer.length;

  // Parse resume
  const parsedData = await parseResume(fileBuffer);

  // Save file URL (in production, this would be the S3 URL)
  const fileUrl = `/uploads/resumes/${userId}/${Date.now()}-${fileName}`;

  // Create or update resume record
  const resume = await prisma.resume.upsert({
    where: { userId },
    update: {
      fileName,
      fileUrl,
      fileSize,
      mimeType,
      parsedData: parsedData as any,
    },
    create: {
      userId,
      fileName,
      fileUrl,
      fileSize,
      mimeType,
      parsedData: parsedData as any,
    },
  });

  // Update user skills from parsed resume
  if (parsedData.skills.length > 0) {
    await Promise.all(
      parsedData.skills.map((skill) =>
        prisma.userSkill.upsert({
          where: {
            userId_name: {
              userId,
              name: skill,
            },
          },
          update: {},
          create: {
            userId,
            name: skill,
            level: "INTERMEDIATE",
          },
        })
      )
    );
  }

  return {
    id: resume.id,
    parsedData,
  };
}

/**
 * Get resume for user
 */
export async function getUserResume(userId: string) {
  return prisma.resume.findUnique({
    where: { userId },
  });
}

