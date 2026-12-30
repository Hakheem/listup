"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type {
  ActivityItem,
  BillingRecord,
  WorkspaceSettings,
} from "@/lib/data/types";
import { logWorkspaceActivity, requireSessionUser } from "./auth-helper";

export async function updateWorkspaceSettingsAction(
  next: WorkspaceSettings
): Promise<WorkspaceSettings> {
  const user = await requireSessionUser();

  const updated = await prisma.workspaceSettings.upsert({
    where: { userId: user.id },
    update: {
      ownerFirstName: next.ownerFirstName,
      ownerLastName: next.ownerLastName ?? null,
      studioName: next.studioName,
      email: next.email,
      phone: next.phone,
      location: next.location,
      avatarUrl: next.avatarUrl ?? null,
      emailAlerts: next.emailAlerts,
      enquiryAlerts: next.enquiryAlerts,
      weeklyDigest: next.weeklyDigest,
      plan: next.plan,
    },
    create: {
      userId: user.id,
      ownerFirstName: next.ownerFirstName,
      ownerLastName: next.ownerLastName ?? null,
      studioName: next.studioName,
      email: next.email || user.email,
      phone: next.phone,
      location: next.location,
      avatarUrl: next.avatarUrl ?? null,
      emailAlerts: next.emailAlerts,
      enquiryAlerts: next.enquiryAlerts,
      weeklyDigest: next.weeklyDigest,
      plan: next.plan,
    },
  });

  const fullName = [next.ownerFirstName, next.ownerLastName]
    .filter(Boolean)
    .join(" ")
    .trim();
  if (fullName) {
    await prisma.user.update({
      where: { id: user.id },
      data: { name: fullName },
    });
  }

  revalidatePath("/business", "layout");

  return {
    ownerFirstName: updated.ownerFirstName,
    ownerLastName: updated.ownerLastName ?? undefined,
    studioName: updated.studioName,
    email: updated.email,
    phone: updated.phone,
    location: updated.location,
    avatarUrl: updated.avatarUrl ?? undefined,
    emailAlerts: updated.emailAlerts,
    enquiryAlerts: updated.enquiryAlerts,
    weeklyDigest: updated.weeklyDigest,
    plan: updated.plan,
  };
}

export async function changePasswordAction(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ success: boolean; error?: string; activity?: ActivityItem }> {
  const user = await requireSessionUser();

  try {
    await auth.api.changePassword({
      body: {
        currentPassword: input.currentPassword,
        newPassword: input.newPassword,
        revokeOtherSessions: false,
      },
      headers: await headers(),
    });

    const activity = await logWorkspaceActivity({
      userId: user.id,
      title: "Account password updated",
      tone: "blue",
      icon: "info",
      detail: "Your workspace password was changed.",
    });

    return { success: true, activity };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to update password.";
    return { success: false, error: message };
  }
}

export async function recordPlanSelectionAction(input: {
  plan: string;
  cycle: "monthly" | "annual";
  amountPaid: number;
  reference?: string;
}): Promise<{ record: BillingRecord; activity: ActivityItem }> {
  const user = await requireSessionUser();

  await prisma.workspaceSettings.upsert({
    where: { userId: user.id },
    update: {
      plan: input.plan,
      billingCycle: input.cycle,
    },
    create: {
      userId: user.id,
      email: user.email,
      plan: input.plan,
      billingCycle: input.cycle,
    },
  });

  const recordRow = await prisma.billingRecord.create({
    data: {
      userId: user.id,
      description: `${input.plan} Plan (${input.cycle})`,
      amount: `KES ${input.amountPaid.toLocaleString("en-KE")}`,
      status: "Paid",
      plan: input.plan,
      cycle: input.cycle,
      reference: input.reference,
    },
  });

  const activity = await logWorkspaceActivity({
    userId: user.id,
    title: `Subscribed to ${input.plan} (${input.cycle})`,
    tone: "green",
    icon: "check",
    detail: `Payment of KES ${input.amountPaid.toLocaleString("en-KE")} confirmed via Paystack.`,
  });

  revalidatePath("/business", "layout");

  return {
    record: {
      id: recordRow.id,
      date: recordRow.createdAt.toLocaleDateString("en-KE", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      description: recordRow.description,
      amount: recordRow.amount,
      status: "Paid",
    },
    activity,
  };
}
