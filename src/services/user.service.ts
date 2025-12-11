import { prisma } from "@/app/lib/prisma";
import { UserProfile, UserSkill } from "@/types";
import { UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

/**
 * Get user profile
 */
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      company: true,
      skills: true,
      resume: true,
    },
  });

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    role: user.role,
    bio: user.bio,
    phone: user.phone,
    location: user.location,
    company: user.company || undefined,
    skills: user.skills as UserSkill[],
    resume: user.resume || undefined,
  };
}

/**
 * Update user profile
 */
export async function updateUserProfile(
  userId: string,
  data: {
    name?: string;
    bio?: string;
    phone?: string;
    location?: string;
    image?: string;
  }
): Promise<UserProfile> {
  const user = await prisma.user.update({
    where: { id: userId },
    data,
    include: {
      company: true,
      skills: true,
      resume: true,
    },
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    role: user.role,
    bio: user.bio,
    phone: user.phone,
    location: user.location,
    company: user.company || undefined,
    skills: user.skills as UserSkill[],
    resume: user.resume || undefined,
  };
}

/**
 * Update user role
 */
export async function updateUserRole(
  userId: string,
  role: UserRole,
  adminId: string
): Promise<UserProfile> {
  // Verify admin
  const admin = await prisma.user.findUnique({
    where: { id: adminId },
  });

  if (!admin || admin.role !== UserRole.ADMIN) {
    throw new Error("Unauthorized: Only admins can update user roles");
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: { role },
    include: {
      company: true,
      skills: true,
      resume: true,
    },
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    role: user.role,
    bio: user.bio,
    phone: user.phone,
    location: user.location,
    company: user.company || undefined,
    skills: user.skills as UserSkill[],
    resume: user.resume || undefined,
  };
}

/**
 * Add user skill
 */
export async function addUserSkill(
  userId: string,
  skill: { name: string; level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT" }
): Promise<UserSkill> {
  const userSkill = await prisma.userSkill.upsert({
    where: {
      userId_name: {
        userId,
        name: skill.name,
      },
    },
    update: {
      level: skill.level as any,
    },
    create: {
      userId,
      name: skill.name,
      level: skill.level as any,
    },
  });

  return userSkill as UserSkill;
}

/**
 * Remove user skill
 */
export async function removeUserSkill(userId: string, skillId: string): Promise<void> {
  const skill = await prisma.userSkill.findUnique({
    where: { id: skillId },
  });

  if (!skill || skill.userId !== userId) {
    throw new Error("Skill not found or unauthorized");
  }

  await prisma.userSkill.delete({
    where: { id: skillId },
  });
}

/**
 * Create user with password (for credentials auth)
 */
export async function createUserWithPassword(
  data: {
    email: string;
    password: string;
    name?: string;
    role?: UserRole;
  }
): Promise<UserProfile> {
  const hashedPassword = await bcrypt.hash(data.password, 10);

  const user = await prisma.user.create({
    data: {
      email: data.email,
      password: hashedPassword,
      name: data.name,
      role: data.role || UserRole.JOB_SEEKER,
    },
    include: {
      company: true,
      skills: true,
      resume: true,
    },
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    role: user.role,
    bio: user.bio,
    phone: user.phone,
    location: user.location,
    company: user.company || undefined,
    skills: user.skills as UserSkill[],
    resume: user.resume || undefined,
  };
}

