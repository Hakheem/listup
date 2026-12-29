"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { logWorkspaceActivity } from "./auth-helper";

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "GU";
}

export async function submitPublicReviewAction(input: {
  businessId: string;
  authorName: string;
  rating: number;
  comment: string;
}) {
  const authorName = input.authorName.trim();
  const comment = input.comment.trim();
  const rating = Math.min(5, Math.max(1, Math.round(input.rating)));

  if (!authorName || !comment) {
    throw new Error("Please enter your name and review comment.");
  }

  const business = await prisma.business.findUnique({
    where: { id: input.businessId },
    select: { id: true, name: true, ownerId: true },
  });

  if (!business) {
    throw new Error("Business listing not found.");
  }

  const colors = ["#084b9a", "#0284c7", "#059669", "#7c3aed", "#d97706"];
  const avatarColor = colors[authorName.length % colors.length];

  const created = await prisma.customerReview.create({
    data: {
      businessId: business.id,
      authorName,
      initials: makeInitials(authorName),
      avatarColor,
      rating,
      comment,
      status: "published",
    },
  });

  await Promise.all([
    prisma.notification.create({
      data: {
        userId: business.ownerId,
        title: `New ${rating}-star review on ${business.name}`,
        description: `${authorName}: "${comment.slice(0, 80)}${
          comment.length > 80 ? "..." : ""
        }"`,
      },
    }),
    logWorkspaceActivity({
      userId: business.ownerId,
      businessId: business.id,
      title: `New ${rating}★ review from ${authorName}`,
      tone: "green",
      icon: "message",
    }),
  ]);

  revalidatePath("/business");
  revalidatePath("/businesses");

  return {
    author: created.authorName,
    initials: created.initials,
    rating: created.rating,
    date: "Just now",
    text: created.comment,
  };
}

export async function submitPublicEnquiryAction(input: {
  businessId: string;
  senderName: string;
  senderEmail: string;
  senderPhone?: string;
  subject: string;
  message: string;
}) {
  const senderName = input.senderName.trim();
  const senderEmail = input.senderEmail.trim();
  const senderPhone = (input.senderPhone ?? "").trim();
  const subject = input.subject.trim() || "General Enquiry";
  const message = input.message.trim();

  if (!senderName || !senderEmail || !message) {
    throw new Error("Name, email, and message are required.");
  }

  const business = await prisma.business.findUnique({
    where: { id: input.businessId },
    select: {
      id: true,
      name: true,
      category: true,
      ownerId: true,
    },
  });

  if (!business) {
    throw new Error("Business listing not found.");
  }

  const referenceNumber = `ENQ-${new Date().getFullYear()}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;

  const [enquiry] = await prisma.$transaction([
    prisma.businessEnquiry.create({
      data: {
        businessId: business.id,
        referenceNumber,
        senderName,
        initials: makeInitials(senderName),
        senderEmail,
        senderPhone,
        subject,
        preview: message.slice(0, 100),
        message,
        category: business.category,
        companyName: business.name,
        status: "new",
        source: "Public Profile",
      },
    }),
    prisma.business.update({
      where: { id: business.id },
      data: { enquiriesCount: { increment: 1 } },
    }),
    prisma.notification.create({
      data: {
        userId: business.ownerId,
        title: `New enquiry for ${business.name}`,
        description: `${senderName}: ${subject}`,
      },
    }),
  ]);

  await logWorkspaceActivity({
    userId: business.ownerId,
    businessId: business.id,
    title: `New enquiry from ${senderName}`,
    tone: "blue",
    icon: "message",
    detail: subject,
  });

  revalidatePath("/business");

  return {
    id: enquiry.id,
    referenceNumber: enquiry.referenceNumber,
  };
}

export async function incrementBusinessViewsAction(businessId: string) {
  try {
    await prisma.business.update({
      where: { id: businessId },
      data: { views: { increment: 1 } },
    });
  } catch {
    // Ignore if static listing ID is not in DB
  }
}
