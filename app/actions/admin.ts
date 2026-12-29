"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import type { BusinessStatus } from "@/lib/data/types";
import type { UserRole } from "@/lib/generated/prisma/client";
import { logWorkspaceActivity, requireSessionUser } from "./auth-helper";
import { getAllCategories, type CategoryRecord } from "./categories";

async function requireAdminUser() {
  const user = await requireSessionUser();
  if ((user as { role?: string }).role !== "admin") {
    throw new Error("Forbidden: Admin access required.");
  }
  return user;
}

export interface AdminBusinessItem {
  id: string;
  name: string;
  category: string;
  location: string;
  status: BusinessStatus;
  featured: boolean;
  views: number;
  enquiriesCount: number;
  ownerName: string;
  ownerEmail: string;
  createdAt: string;
}

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  otpVerified: boolean;
  onboardingDone: boolean;
  businessCount: number;
  createdAt: string;
}

export interface AdminTicketItem {
  id: string;
  subject: string;
  message: string;
  status: string;
  userName: string;
  userEmail: string;
  createdAt: string;
}

export interface AdminServiceRequestItem {
  id: string;
  services: string[];
  notes: string | null;
  status: string;
  userName: string;
  userEmail: string;
  createdAt: string;
}

export interface AdminDashboardData {
  adminName: string;
  adminEmail: string;
  businesses: AdminBusinessItem[];
  categories: CategoryRecord[];
  users: AdminUserItem[];
  tickets: AdminTicketItem[];
  serviceRequests: AdminServiceRequestItem[];
  stats: {
    totalBusinesses: number;
    publishedBusinesses: number;
    pendingBusinesses: number;
    inactiveBusinesses: number;
    totalUsers: number;
    totalEnquiries: number;
    openTickets: number;
  };
}

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const admin = await requireAdminUser();

  const [businesses, categories, users, tickets, serviceRequests, totalEnquiries] =
    await Promise.all([
      prisma.business.findMany({
        include: {
          owner: { select: { name: true, email: true } },
          _count: { select: { enquiries: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      getAllCategories({ includeHidden: true }),
      prisma.user.findMany({
        include: {
          _count: { select: { businesses: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.supportTicket.findMany({
        include: {
          user: { select: { name: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.serviceRequest.findMany({
        include: {
          user: { select: { name: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.businessEnquiry.count(),
    ]);

  const fmtDate = (d: Date) =>
    d.toLocaleDateString("en-KE", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  return {
    adminName: admin.name || "Administrator",
    adminEmail: admin.email,
    businesses: businesses.map((b) => ({
      id: b.id,
      name: b.name,
      category: b.category,
      location: b.location,
      status: b.status,
      featured: b.featured,
      views: b.views,
      enquiriesCount: b.enquiriesCount || b._count.enquiries,
      ownerName: b.owner.name,
      ownerEmail: b.owner.email,
      createdAt: fmtDate(b.createdAt),
    })),
    categories,
    users: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      otpVerified: u.otpVerified,
      onboardingDone: u.onboardingDone,
      businessCount: u._count.businesses,
      createdAt: fmtDate(u.createdAt),
    })),
    tickets: tickets.map((t) => ({
      id: t.id,
      subject: t.subject,
      message: t.message,
      status: t.status,
      userName: t.user.name,
      userEmail: t.user.email,
      createdAt: fmtDate(t.createdAt),
    })),
    serviceRequests: serviceRequests.map((s) => ({
      id: s.id,
      services: s.services,
      notes: s.notes,
      status: s.status,
      userName: s.user.name,
      userEmail: s.user.email,
      createdAt: fmtDate(s.createdAt),
    })),
    stats: {
      totalBusinesses: businesses.length,
      publishedBusinesses: businesses.filter((b) => b.status === "published")
        .length,
      pendingBusinesses: businesses.filter((b) => b.status === "pending").length,
      inactiveBusinesses: businesses.filter((b) => b.status === "inactive")
        .length,
      totalUsers: users.length,
      totalEnquiries,
      openTickets: tickets.filter((t) => t.status !== "resolved").length,
    },
  };
}

export async function adminUpdateBusinessStatus(
  businessId: string,
  status: BusinessStatus
): Promise<void> {
  await requireAdminUser();

  const footerNote =
    status === "pending"
      ? "We're reviewing your listing"
      : status === "inactive"
      ? "Paused from search results"
      : null;

  const updated = await prisma.business.update({
    where: { id: businessId },
    data: { status, footerNote },
  });

  await logWorkspaceActivity({
    userId: updated.ownerId,
    businessId: updated.id,
    title: `${updated.name} ${
      status === "published"
        ? "approved & published"
        : status === "inactive"
        ? "paused by admin"
        : "moved to pending review"
    }`,
    tone: status === "published" ? "green" : "amber",
    icon: status === "published" ? "check" : "clock",
  });

  revalidatePath("/admin");
  revalidatePath("/business");
}

export async function adminToggleBusinessFeatured(
  businessId: string,
  featured: boolean
): Promise<void> {
  await requireAdminUser();
  await prisma.business.update({
    where: { id: businessId },
    data: { featured },
  });
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/businesses");
}

export async function adminDeleteBusiness(businessId: string): Promise<void> {
  await requireAdminUser();
  await prisma.business.delete({ where: { id: businessId } });
  revalidatePath("/admin");
  revalidatePath("/business");
}

export async function adminUpdateUserRole(
  userId: string,
  role: UserRole
): Promise<void> {
  const admin = await requireAdminUser();
  if (admin.id === userId && role !== "admin") {
    throw new Error("You cannot remove your own admin role.");
  }

  await prisma.user.update({
    where: { id: userId },
    data: { role },
  });

  revalidatePath("/admin");
}

export async function adminUpdateTicketStatus(
  ticketId: string,
  status: "open" | "in_progress" | "resolved"
): Promise<void> {
  await requireAdminUser();
  await prisma.supportTicket.update({
    where: { id: ticketId },
    data: { status },
  });
  revalidatePath("/admin");
}

export async function adminUpdateServiceRequestStatus(
  requestId: string,
  status: "pending" | "in_progress" | "completed"
): Promise<void> {
  await requireAdminUser();
  await prisma.serviceRequest.update({
    where: { id: requestId },
    data: { status },
  });
  revalidatePath("/admin");
}
