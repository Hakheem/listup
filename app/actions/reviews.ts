"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import type { ReviewStatus } from "@/lib/data/types";
import { requireSessionUser } from "./auth-helper";

export async function replyToReviewAction(
  reviewId: string,
  replyText: string
): Promise<void> {
  const user = await requireSessionUser();
  const trimmed = replyText.trim();
  if (!trimmed) {
    throw new Error("Reply cannot be empty.");
  }

  const review = await prisma.customerReview.findFirst({
    where: {
      id: reviewId,
      business: { ownerId: user.id },
    },
  });
  if (!review) {
    throw new Error("Review not found.");
  }

  await prisma.customerReview.update({
    where: { id: reviewId },
    data: {
      reply: trimmed,
      status: "published",
    },
  });

  revalidatePath("/business", "layout");
}

export async function toggleFlagReviewAction(
  reviewId: string
): Promise<ReviewStatus> {
  const user = await requireSessionUser();

  const review = await prisma.customerReview.findFirst({
    where: {
      id: reviewId,
      business: { ownerId: user.id },
    },
  });
  if (!review) {
    throw new Error("Review not found.");
  }

  const nextStatus: ReviewStatus =
    review.status === "flagged"
      ? review.reply
        ? "published"
        : "awaiting_reply"
      : "flagged";

  await prisma.customerReview.update({
    where: { id: reviewId },
    data: { status: nextStatus },
  });

  revalidatePath("/business", "layout");
  return nextStatus;
}
