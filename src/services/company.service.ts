import { prisma } from "@/app/lib/prisma";
import { Company, CompanyFormData } from "@/types";

/**
 * Generate company slug
 */
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Create or update company
 */
export async function createOrUpdateCompany(
  userId: string,
  data: CompanyFormData
): Promise<Company> {
  const slug = generateSlug(data.name);

  const company = await prisma.company.upsert({
    where: { userId },
    update: {
      name: data.name,
      slug,
      description: data.description || null,
      website: data.website || null,
      industry: data.industry || null,
      size: data.size || null,
      location: data.location || null,
      foundedYear: data.foundedYear || null,
    },
    create: {
      userId,
      name: data.name,
      slug,
      description: data.description || null,
      website: data.website || null,
      industry: data.industry || null,
      size: data.size || null,
      location: data.location || null,
      foundedYear: data.foundedYear || null,
    },
  });

  return company as Company;
}

/**
 * Get company by ID
 */
export async function getCompanyById(id: string): Promise<Company | null> {
  const company = await prisma.company.findUnique({
    where: { id },
  });

  return company as Company | null;
}

/**
 * Get company by slug
 */
export async function getCompanyBySlug(slug: string): Promise<Company | null> {
  const company = await prisma.company.findUnique({
    where: { slug },
    include: {
      jobs: {
        where: {
          status: "ACTIVE",
        },
        orderBy: { postedAt: "desc" },
        take: 10,
      },
    },
  });

  return company as Company | null;
}

/**
 * Get company by user ID
 */
export async function getCompanyByUserId(userId: string): Promise<Company | null> {
  const company = await prisma.company.findUnique({
    where: { userId },
    include: {
      jobs: {
        orderBy: { postedAt: "desc" },
      },
    },
  });

  return company as Company | null;
}

/**
 * Update company logo
 */
export async function updateCompanyLogo(
  userId: string,
  logoUrl: string
): Promise<Company> {
  const company = await prisma.company.update({
    where: { userId },
    data: { logo: logoUrl },
  });

  return company as Company;
}

