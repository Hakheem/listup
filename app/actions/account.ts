"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireSessionUser } from "./auth-helper";

export async function updateAccountProfileAction(input: {
  name: string;
}): Promise<{ success: boolean; name: string }> {
  const user = await requireSessionUser();
  const name = input.name.trim();
  if (name.length < 2) {
    throw new Error("Name must be at least 2 characters.");
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { name },
  });

  revalidatePath("/account");
  revalidatePath("/");
  return { success: true, name };
}

export async function upgradeToBusinessOwnerAction(): Promise<{
  success: boolean;
  redirectUrl: string;
}> {
  const user = await requireSessionUser();
  const currentRole = (user as { role?: string }).role;
  if (currentRole === "admin") {
    return { success: true, redirectUrl: "/admin" };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { role: "business_owner", onboardingDone: true },
  });

  const nameParts = (user.name || "Owner").trim().split(/\s+/);
  await prisma.workspaceSettings.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      ownerFirstName: nameParts[0] || "Owner",
      ownerLastName: nameParts.length > 1 ? nameParts.slice(1).join(" ") : "",
      studioName: user.name || "My Business",
      email: user.email,
      location: "Nairobi, Kenya",
    },
  });

  revalidatePath("/account");
  revalidatePath("/business");
  return { success: true, redirectUrl: "/business" };
}

export async function changeAccountPasswordAction(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ success: boolean; error?: string }> {
  await requireSessionUser();
  try {
    await auth.api.changePassword({
      body: {
        currentPassword: input.currentPassword,
        newPassword: input.newPassword,
        revokeOtherSessions: false,
      },
      headers: await headers(),
    });
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update password.",
    };
  }
}
