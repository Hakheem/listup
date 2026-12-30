"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/lib/generated/prisma/client";
import type {
  ActivityItem,
  Business,
  BusinessDayHour,
  BusinessServiceItem,
  BusinessSocialLinks,
  BusinessStatus,
} from "@/lib/data/types";
import { logWorkspaceActivity, requireSessionUser } from "./auth-helper";

function mapBusiness(b: {
  id: string;
  name: string;
  slogan: string | null;
  category: string;
  subCategory: string | null;
  location: string;
  county: string | null;
  subCounty: string | null;
  address: string | null;
  status: BusinessStatus;
  image: string;
  logoUrl: string | null;
  monogram: string | null;
  monogramStyle: "serif" | "bold" | "icon" | null;
  views: number;
  clicks: number;
  enquiriesCount: number;
  footerNote: string | null;
  phone: string;
  whatsapp: string | null;
  email: string;
  website: string;
  social: unknown;
  description: string;
  hours: string;
  hoursSchedule: unknown;
  gallery: unknown;
  services: {
    id: string;
    name: string;
    description: string;
    pricingMethod: BusinessServiceItem["pricingMethod"];
    price: string;
    maxPrice: string;
  }[];
  tasks: {
    id: string;
    label: string;
    weight: number;
    completed: boolean;
  }[];
}): Business {
  return {
    id: b.id,
    name: b.name,
    slogan: b.slogan ?? undefined,
    category: b.category,
    subCategory: b.subCategory ?? undefined,
    location: b.location,
    county: b.county ?? undefined,
    subCounty: b.subCounty ?? undefined,
    address: b.address ?? undefined,
    status: b.status,
    image: b.image,
    logoUrl: b.logoUrl ?? undefined,
    monogram: b.monogram ?? undefined,
    monogramStyle: b.monogramStyle ?? undefined,
    views: b.views,
    clicks: b.clicks,
    enquiries: b.enquiriesCount,
    footerNote: b.footerNote ?? undefined,
    phone: b.phone,
    whatsapp: b.whatsapp ?? undefined,
    email: b.email,
    website: b.website,
    social: (b.social as BusinessSocialLinks | null) ?? undefined,
    description: b.description,
    hours: b.hours,
    hoursSchedule: (b.hoursSchedule as BusinessDayHour[] | null) ?? undefined,
    services: b.services.map((s) => ({
      id: s.id,
      name: s.name,
      description: s.description,
      pricingMethod: s.pricingMethod,
      price: s.price,
      maxPrice: s.maxPrice,
    })),
    gallery: (b.gallery as (string | null)[] | null) ?? undefined,
    tasks: b.tasks.map((t) => ({
      id: t.id,
      label: t.label,
      weight: t.weight,
      completed: t.completed,
    })),
  };
}

export async function createBusinessAction(
  payload: Omit<Business, "id" | "views" | "clicks" | "enquiries"> & {
    growthSupport?: boolean;
    gapCount?: number;
  }
): Promise<{ business: Business; activities: ActivityItem[] }> {
  const user = await requireSessionUser();

  const created = await prisma.business.create({
    data: {
      ownerId: user.id,
      name: payload.name,
      slogan: payload.slogan,
      category: payload.category,
      subCategory: payload.subCategory,
      location: payload.location,
      county: payload.county,
      subCounty: payload.subCounty,
      address: payload.address,
      status: payload.status ?? "pending",
      image: payload.image || "/images/glow-beauty.jpg",
      logoUrl: payload.logoUrl,
      monogram: payload.monogram,
      monogramStyle: payload.monogramStyle ?? "bold",
      footerNote: payload.footerNote ?? "We're reviewing your listing",
      phone: payload.phone,
      whatsapp: payload.whatsapp,
      email: payload.email,
      website: payload.website,
      social: (payload.social ?? undefined) as Prisma.InputJsonValue | undefined,
      description: payload.description,
      hours: payload.hours,
      hoursSchedule: (payload.hoursSchedule ?? undefined) as
        | Prisma.InputJsonValue
        | undefined,
      gallery: (payload.gallery ?? undefined) as Prisma.InputJsonValue | undefined,
      services: payload.services?.length
        ? {
            create: payload.services.map((s, idx) => ({
              name: s.name,
              description: s.description,
              pricingMethod: s.pricingMethod,
              price: s.price,
              maxPrice: s.maxPrice,
              sortOrder: idx,
            })),
          }
        : undefined,
      tasks: payload.tasks?.length
        ? {
            create: payload.tasks.map((t, idx) => ({
              label: t.label,
              weight: t.weight,
              completed: t.completed,
              sortOrder: idx,
            })),
          }
        : undefined,
    },
    include: {
      services: { orderBy: { sortOrder: "asc" } },
      tasks: { orderBy: { sortOrder: "asc" } },
    },
  });

  const activities: ActivityItem[] = [];
  activities.push(
    await logWorkspaceActivity({
      userId: user.id,
      businessId: created.id,
      title: `Submitted ${created.name} for review`,
      tone: "amber",
      icon: "clock",
      detail: `Under ${created.category} in ${created.location}.`,
    })
  );

  if (payload.growthSupport && (payload.gapCount ?? 0) > 0) {
    activities.push(
      await logWorkspaceActivity({
        userId: user.id,
        businessId: created.id,
        title: `Growth plan created for ${created.name}`,
        tone: "green",
        icon: "check",
        detail: `${payload.gapCount} digital readiness recommendations saved.`,
      })
    );
  }

  revalidatePath("/business", "layout");
  return { business: mapBusiness(created), activities };
}

export async function updateBusinessAction(
  businessId: string,
  updates: Partial<Business>
): Promise<Business> {
  const user = await requireSessionUser();

  const existing = await prisma.business.findFirst({
    where: { id: businessId, ownerId: user.id },
  });
  if (!existing) {
    throw new Error("Business not found.");
  }

  await prisma.$transaction(async (tx) => {
    if (updates.services) {
      await tx.businessService.deleteMany({ where: { businessId } });
      if (updates.services.length > 0) {
        await tx.businessService.createMany({
          data: updates.services.map((s, idx) => ({
            businessId,
            name: s.name,
            description: s.description,
            pricingMethod: s.pricingMethod,
            price: s.price,
            maxPrice: s.maxPrice,
            sortOrder: idx,
          })),
        });
      }
    }

    await tx.business.update({
      where: { id: businessId },
      data: {
        ...(updates.name !== undefined ? { name: updates.name } : {}),
        ...(updates.slogan !== undefined ? { slogan: updates.slogan } : {}),
        ...(updates.category !== undefined ? { category: updates.category } : {}),
        ...(updates.subCategory !== undefined
          ? { subCategory: updates.subCategory }
          : {}),
        ...(updates.location !== undefined ? { location: updates.location } : {}),
        ...(updates.county !== undefined ? { county: updates.county } : {}),
        ...(updates.subCounty !== undefined
          ? { subCounty: updates.subCounty }
          : {}),
        ...(updates.address !== undefined ? { address: updates.address } : {}),
        ...(updates.status !== undefined ? { status: updates.status } : {}),
        ...(updates.image !== undefined ? { image: updates.image } : {}),
        ...(updates.logoUrl !== undefined ? { logoUrl: updates.logoUrl } : {}),
        ...(updates.monogram !== undefined ? { monogram: updates.monogram } : {}),
        ...(updates.monogramStyle !== undefined
          ? { monogramStyle: updates.monogramStyle }
          : {}),
        ...(updates.footerNote !== undefined
          ? { footerNote: updates.footerNote }
          : {}),
        ...(updates.phone !== undefined ? { phone: updates.phone } : {}),
        ...(updates.whatsapp !== undefined ? { whatsapp: updates.whatsapp } : {}),
        ...(updates.email !== undefined ? { email: updates.email } : {}),
        ...(updates.website !== undefined ? { website: updates.website } : {}),
        ...(updates.social !== undefined
          ? { social: updates.social as Prisma.InputJsonValue }
          : {}),
        ...(updates.description !== undefined
          ? { description: updates.description }
          : {}),
        ...(updates.hours !== undefined ? { hours: updates.hours } : {}),
        ...(updates.hoursSchedule !== undefined
          ? { hoursSchedule: updates.hoursSchedule as unknown as Prisma.InputJsonValue }
          : {}),
        ...(updates.gallery !== undefined
          ? { gallery: updates.gallery as Prisma.InputJsonValue }
          : {}),
      },
    });
  });

  const updated = await prisma.business.findUniqueOrThrow({
    where: { id: businessId },
    include: {
      services: { orderBy: { sortOrder: "asc" } },
      tasks: { orderBy: { sortOrder: "asc" } },
    },
  });

  revalidatePath("/business", "layout");
  return mapBusiness(updated);
}

export async function updateBusinessStatusAction(
  businessId: string,
  nextStatus: BusinessStatus
): Promise<{ business: Business; activity: ActivityItem }> {
  const user = await requireSessionUser();

  const existing = await prisma.business.findFirst({
    where: { id: businessId, ownerId: user.id },
  });
  if (!existing) {
    throw new Error("Business not found.");
  }

  const footerNote =
    nextStatus === "pending"
      ? "We're reviewing your listing"
      : nextStatus === "inactive"
      ? "Paused from search results"
      : null;

  const updated = await prisma.business.update({
    where: { id: businessId },
    data: { status: nextStatus, footerNote },
    include: {
      services: { orderBy: { sortOrder: "asc" } },
      tasks: { orderBy: { sortOrder: "asc" } },
    },
  });

  const activity = await logWorkspaceActivity({
    userId: user.id,
    businessId,
    title: `${updated.name} moved to ${
      nextStatus === "pending" ? "Pending approval" : nextStatus
    }`,
    tone: nextStatus === "published" ? "green" : "amber",
    icon: nextStatus === "published" ? "check" : "clock",
  });

  revalidatePath("/business", "layout");
  return { business: mapBusiness(updated), activity };
}

export async function toggleReadinessTaskAction(
  businessId: string,
  taskId: string
): Promise<boolean> {
  const user = await requireSessionUser();

  const task = await prisma.readinessTask.findFirst({
    where: {
      id: taskId,
      businessId,
      business: { ownerId: user.id },
    },
  });
  if (!task) {
    throw new Error("Task not found.");
  }

  const updated = await prisma.readinessTask.update({
    where: { id: taskId },
    data: { completed: !task.completed },
  });

  revalidatePath("/business", "layout");
  return updated.completed;
}

export async function deleteBusinessAction(businessId: string): Promise<void> {
  const user = await requireSessionUser();

  const existing = await prisma.business.findFirst({
    where: { id: businessId, ownerId: user.id },
  });
  if (!existing) {
    throw new Error("Business not found.");
  }

  await prisma.business.delete({ where: { id: businessId } });

  await logWorkspaceActivity({
    userId: user.id,
    title: `Removed ${existing.name}`,
    tone: "amber",
    icon: "info",
  });

  revalidatePath("/business", "layout");
}
