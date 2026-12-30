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

export interface AdminBillingItem {
  id: string;
  userName: string;
  userEmail: string;
  description: string;
  amount: string;
  amountNum: number;
  status: string;
  plan: string;
  cycle: string;
  reference: string | null;
  createdAt: string;
}

export interface AdminFinanceData {
  totalRevenueKes: number;
  paidTransactions: number;
  activePaidSubscriptions: number;
  freeTrialAccounts: number;
  monthlyRevenue: { month: string; revenue: number; count: number }[];
  planBreakdown: { plan: string; count: number; revenue: number }[];
  transactions: AdminBillingItem[];
}

export interface AdminDashboardData {
  adminName: string;
  adminEmail: string;
  businesses: AdminBusinessItem[];
  categories: CategoryRecord[];
  users: AdminUserItem[];
  tickets: AdminTicketItem[];
  serviceRequests: AdminServiceRequestItem[];
  finance: AdminFinanceData;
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

  const [
    businesses,
    categories,
    users,
    tickets,
    serviceRequests,
    totalEnquiries,
    billingRecords,
    workspaceSettings,
  ] = await Promise.all([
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
    prisma.billingRecord.findMany({
      include: {
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.workspaceSettings.findMany({
      select: { plan: true },
    }),
  ]);

  const parseAmountKes = (raw: string): number => {
    const digits = raw.replace(/[^\d.]/g, "");
    const n = Number(digits);
    return Number.isFinite(n) ? n : 0;
  };

  const transactions: AdminBillingItem[] = billingRecords.map((r) => ({
    id: r.id,
    userName: r.user.name,
    userEmail: r.user.email,
    description: r.description,
    amount: r.amount,
    amountNum: parseAmountKes(r.amount),
    status: r.status,
    plan: r.plan || "Starter",
    cycle: r.cycle || "monthly",
    reference: r.reference ?? null,
    createdAt: r.createdAt.toLocaleDateString("en-KE", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  }));

  const paidTx = transactions.filter((t) => t.status === "Paid");
  const totalRevenueKes = paidTx.reduce((sum, t) => sum + t.amountNum, 0);

  const monthMap = new Map<string, { revenue: number; count: number; order: number }>();
  for (const r of billingRecords) {
    if (r.status !== "Paid") continue;
    const label = r.createdAt.toLocaleDateString("en-KE", {
      month: "short",
      year: "2-digit",
    });
    const order = r.createdAt.getFullYear() * 12 + r.createdAt.getMonth();
    const cur = monthMap.get(label) ?? { revenue: 0, count: 0, order };
    cur.revenue += parseAmountKes(r.amount);
    cur.count += 1;
    monthMap.set(label, cur);
  }
  const monthlyRevenue = Array.from(monthMap.entries())
    .sort((a, b) => a[1].order - b[1].order)
    .map(([month, v]) => ({ month, revenue: v.revenue, count: v.count }));

  const planMap = new Map<string, { count: number; revenue: number }>();
  for (const t of paidTx) {
    const cur = planMap.get(t.plan) ?? { count: 0, revenue: 0 };
    cur.count += 1;
    cur.revenue += t.amountNum;
    planMap.set(t.plan, cur);
  }
  const planBreakdown = Array.from(planMap.entries()).map(([plan, v]) => ({
    plan,
    count: v.count,
    revenue: v.revenue,
  }));

  const activePaidSubscriptions = workspaceSettings.filter(
    (w) => w.plan !== "Free trial"
  ).length;
  const freeTrialAccounts = workspaceSettings.filter(
    (w) => w.plan === "Free trial"
  ).length;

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
    finance: {
      totalRevenueKes,
      paidTransactions: paidTx.length,
      activePaidSubscriptions,
      freeTrialAccounts,
      monthlyRevenue,
      planBreakdown,
      transactions,
    },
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
