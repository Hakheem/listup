"use server";

import { prisma } from "@/lib/prisma";
import type {
  ActivityItem,
  BillingRecord,
  Business,
  BusinessDayHour,
  BusinessEnquiry,
  BusinessServiceItem,
  BusinessSocialLinks,
  CustomerReview,
  NotificationItem,
  WorkspaceSettings,
} from "@/lib/data/types";
import {
  formatRelativeTimestamp,
  logWorkspaceActivity,
  requireSessionUser,
} from "./auth-helper";
import { sendSupportTicketEmail } from "@/lib/email";

export interface DashboardInitialData {
  businesses: Business[];
  businessEnquiries: BusinessEnquiry[];
  reviews: CustomerReview[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
  settings: WorkspaceSettings;
  billingRecords: BillingRecord[];
}

export async function getDashboardData(): Promise<DashboardInitialData> {
  const user = await requireSessionUser();

  const nameParts = (user.name || "Business Owner").trim().split(/\s+/);
  const defaultFirst = nameParts[0] || "Owner";
  const defaultLast = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "";

  const settingsRow = await prisma.workspaceSettings.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      ownerFirstName: defaultFirst,
      ownerLastName: defaultLast,
      studioName: user.name || `${defaultFirst}'s Workspace`,
      email: user.email,
      avatarUrl: user.image ?? undefined,
      plan: "Free trial",
    },
  });

  const [
    businessRows,
    activityRows,
    notificationRows,
    billingRows,
  ] = await Promise.all([
    prisma.business.findMany({
      where: { ownerId: user.id },
      include: {
        services: { orderBy: { sortOrder: "asc" } },
        tasks: { orderBy: { sortOrder: "asc" } },
        enquiries: { orderBy: { createdAt: "desc" } },
        reviews: { orderBy: { createdAt: "desc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.workspaceActivity.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.billingRecord.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  const businesses: Business[] = businessRows.map((b) => ({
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
    enquiries: b.enquiriesCount || b.enquiries.length,
    footerNote: b.footerNote ?? undefined,
    phone: b.phone,
    whatsapp: b.whatsapp ?? undefined,
    email: b.email,
    website: b.website,
    social: (b.social as BusinessSocialLinks | null) ?? undefined,
    description: b.description,
    hours: b.hours,
    hoursSchedule: (b.hoursSchedule as unknown as BusinessDayHour[] | null) ?? undefined,
    services: b.services.map(
      (s): BusinessServiceItem => ({
        id: s.id,
        name: s.name,
        description: s.description,
        pricingMethod: s.pricingMethod,
        price: s.price,
        maxPrice: s.maxPrice,
      })
    ),
    gallery: (b.gallery as (string | null)[] | null) ?? undefined,
    tasks: b.tasks.map((t) => ({
      id: t.id,
      label: t.label,
      weight: t.weight,
      completed: t.completed,
    })),
  }));

  const businessEnquiries: BusinessEnquiry[] = businessRows.flatMap((b) =>
    b.enquiries.map((e) => ({
      id: e.id,
      businessId: e.businessId,
      referenceNumber: e.referenceNumber,
      senderName: e.senderName,
      initials: e.initials,
      senderEmail: e.senderEmail,
      senderPhone: e.senderPhone,
      subject: e.subject,
      preview: e.preview || e.message.slice(0, 90),
      message: e.message,
      category: e.category || b.category,
      companyName: e.companyName || b.name,
      status: e.status,
      timestamp: formatRelativeTimestamp(e.createdAt),
      receivedMeta: e.createdAt.toLocaleDateString("en-KE", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      source: e.source,
    }))
  );

  const reviews: CustomerReview[] = businessRows.flatMap((b) =>
    b.reviews.map((r) => ({
      id: r.id,
      businessId: r.businessId,
      authorName: r.authorName,
      initials: r.initials,
      avatarColor: r.avatarColor,
      rating: r.rating,
      dateLabel: formatRelativeTimestamp(r.createdAt),
      comment: r.comment,
      status: r.status,
      reply: r.reply ?? undefined,
    }))
  );

  const activities: ActivityItem[] = activityRows.map((a) => ({
    id: a.id,
    title: a.title,
    timestamp: formatRelativeTimestamp(a.createdAt),
    tone: a.tone,
    icon: a.icon,
    detail: a.detail ?? undefined,
  }));

  const notifications: NotificationItem[] = notificationRows.map((n) => ({
    id: n.id,
    title: n.title,
    description: n.description,
    time: formatRelativeTimestamp(n.createdAt),
    read: n.read,
  }));

  const billingRecords: BillingRecord[] = billingRows.map((r) => ({
    id: r.id,
    date: r.createdAt.toLocaleDateString("en-KE", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    description: r.description,
    amount: r.amount,
    status:
      r.status === "Active trial" || r.status === "Upcoming"
        ? r.status
        : "Paid",
  }));

  const trialEndsAt = new Date(
    settingsRow.createdAt.getTime() + 14 * 24 * 60 * 60 * 1000
  ).toISOString();

  const settings: WorkspaceSettings = {
    ownerFirstName: settingsRow.ownerFirstName || defaultFirst,
    ownerLastName: settingsRow.ownerLastName ?? defaultLast,
    studioName: settingsRow.studioName || user.name || defaultFirst,
    email: settingsRow.email || user.email,
    phone: settingsRow.phone,
    location: settingsRow.location,
    avatarUrl: settingsRow.avatarUrl ?? user.image ?? undefined,
    emailAlerts: settingsRow.emailAlerts,
    enquiryAlerts: settingsRow.enquiryAlerts,
    weeklyDigest: settingsRow.weeklyDigest,
    plan: settingsRow.plan,
    billingCycle: settingsRow.billingCycle,
    trialEndsAt,
  };

  return {
    businesses,
    businessEnquiries,
    reviews,
    activities,
    notifications,
    settings,
    billingRecords,
  };
}

export async function markAllNotificationsRead(): Promise<void> {
  const user = await requireSessionUser();
  await prisma.notification.updateMany({
    where: { userId: user.id, read: false },
    data: { read: true },
  });
}

export async function submitSupportTicket(input: {
  subject: string;
  message: string;
}): Promise<ActivityItem> {
  const user = await requireSessionUser();
  const subject = input.subject.trim();
  const message = input.message.trim();
  if (!subject || !message) {
    throw new Error("Subject and message are required.");
  }

  await prisma.supportTicket.create({
    data: {
      userId: user.id,
      subject,
      message,
    },
  });

  // Notify admin users in-app and email the admin inbox
  try {
    const admins = await prisma.user.findMany({
      where: { role: "admin" },
      select: { id: true },
    });
    if (admins.length > 0) {
      await prisma.notification.createMany({
        data: admins.map((a) => ({
          userId: a.id,
          title: `New support ticket: ${subject}`,
          description: `From ${user.name || user.email}: ${message.slice(0, 100)}`,
        })),
      });
    }
    await sendSupportTicketEmail({
      userName: user.name || "Business Owner",
      userEmail: user.email,
      subject,
      message,
    });
  } catch (err) {
    console.warn("[Support Ticket Email/Notify Warning]", err);
  }

  return logWorkspaceActivity({
    userId: user.id,
    title: `Support ticket sent: ${subject}`,
    tone: "cyan",
    icon: "message",
  });
}

export async function submitServiceRequest(input: {
  services: string[];
  notes?: string;
}): Promise<ActivityItem> {
  const user = await requireSessionUser();
  if (!input.services.length) {
    throw new Error("Select at least one service.");
  }

  await prisma.serviceRequest.create({
    data: {
      userId: user.id,
      services: input.services,
      notes: input.notes?.trim() || undefined,
    },
  });

  return logWorkspaceActivity({
    userId: user.id,
    title: `Requested ${input.services.length} growth ${
      input.services.length === 1 ? "service" : "services"
    }`,
    tone: "green",
    icon: "check",
    detail: "Our workspace advisor will follow up within 1 business day.",
  });
}
