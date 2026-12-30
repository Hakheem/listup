"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { categories as DEFAULT_CATEGORIES } from "@/lib/data/categories";
import { slugifyCategory } from "@/lib/utils";
import { requireSessionUser } from "./auth-helper";

export interface CategoryRecord {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  hidden: boolean;
  sortOrder: number;
  businessCount: number;
}

async function requireAdmin() {
  const user = await requireSessionUser();
  if ((user as { role?: string }).role !== "admin") {
    throw new Error("Forbidden: Admin access required.");
  }
  return user;
}

/**
 * Ensures the initial categories from lib/data/categories.ts are seeded into PostgreSQL
 * if the Category table is currently empty.
 */
export async function ensureCategoriesSeeded(): Promise<void> {
  try {
    const count = await prisma.category.count();
    if (count > 0) return;

    await prisma.category.createMany({
      data: DEFAULT_CATEGORIES.map((c, idx) => ({
        slug: c.slug,
        name: c.name,
        description: c.description,
        image: c.image,
        hidden: Boolean(c.hidden),
        sortOrder: idx,
      })),
      skipDuplicates: true,
    });
  } catch (err) {
    console.warn("[Categories] ensureCategoriesSeeded warning:", err);
  }
}

export async function getAllCategories(options?: {
  includeHidden?: boolean;
}): Promise<CategoryRecord[]> {
  try {
    await ensureCategoriesSeeded();

    const [rows, publishedBusinesses] = await Promise.all([
      prisma.category.findMany({
        where: options?.includeHidden ? undefined : { hidden: false },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      }),
      prisma.business.findMany({
        where: { status: "published" },
        select: { category: true },
      }),
    ]);

    const counts = new Map<string, number>();
    for (const b of publishedBusinesses) {
      const key = b.category.toLowerCase();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }

    return rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      description: r.description,
      image: r.image,
      hidden: r.hidden,
      sortOrder: r.sortOrder,
      businessCount:
        counts.get(r.name.toLowerCase()) ?? counts.get(r.slug.toLowerCase()) ?? 0,
    }));
  } catch (err) {
    console.warn("[Categories] Falling back to default categories:", err);
    return DEFAULT_CATEGORIES.filter((c) =>
      options?.includeHidden ? true : !c.hidden
    ).map((c, idx) => ({
      id: c.slug,
      slug: c.slug,
      name: c.name,
      description: c.description,
      image: c.image,
      hidden: Boolean(c.hidden),
      sortOrder: idx,
      businessCount: 0,
    }));
  }
}

export async function adminCreateCategory(input: {
  name: string;
  slug?: string;
  description: string;
  image: string;
  hidden?: boolean;
}): Promise<CategoryRecord> {
  await requireAdmin();

  const name = input.name.trim();
  const slug = slugifyCategory(input.slug?.trim() || name);
  if (!name || !slug) {
    throw new Error("Category name and valid slug are required.");
  }

  const maxSort = await prisma.category.aggregate({
    _max: { sortOrder: true },
  });

  const created = await prisma.category.create({
    data: {
      name,
      slug,
      description: input.description.trim(),
      image: input.image.trim() || "/images/categories/miscellaneous.png",
      hidden: Boolean(input.hidden),
      sortOrder: (maxSort._max.sortOrder ?? 0) + 1,
    },
  });

  revalidatePath("/");
  revalidatePath("/businesses");
  revalidatePath("/businesses/[category]", "page");
  revalidatePath("/admin");

  return {
    id: created.id,
    slug: created.slug,
    name: created.name,
    description: created.description,
    image: created.image,
    hidden: created.hidden,
    sortOrder: created.sortOrder,
    businessCount: 0,
  };
}

export async function adminUpdateCategory(
  id: string,
  input: {
    name?: string;
    slug?: string;
    description?: string;
    image?: string;
    hidden?: boolean;
  }
): Promise<CategoryRecord> {
  await requireAdmin();

  const updated = await prisma.category.update({
    where: { id },
    data: {
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.slug !== undefined
        ? { slug: slugifyCategory(input.slug) }
        : {}),
      ...(input.description !== undefined
        ? { description: input.description.trim() }
        : {}),
      ...(input.image !== undefined ? { image: input.image.trim() } : {}),
      ...(input.hidden !== undefined ? { hidden: input.hidden } : {}),
    },
  });

  revalidatePath("/");
  revalidatePath("/businesses");
  revalidatePath(`/businesses/${updated.slug}`);
  revalidatePath("/admin");

  return {
    id: updated.id,
    slug: updated.slug,
    name: updated.name,
    description: updated.description,
    image: updated.image,
    hidden: updated.hidden,
    sortOrder: updated.sortOrder,
    businessCount: 0,
  };
}

export async function adminDeleteCategory(id: string): Promise<void> {
  await requireAdmin();
  await prisma.category.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/businesses");
  revalidatePath("/businesses/[category]", "page");
  revalidatePath("/admin");
}
