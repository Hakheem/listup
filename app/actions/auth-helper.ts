import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ActivityItem } from "@/lib/data/types";

export async function requireSessionUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user) {
    throw new Error("Unauthorized");
  }
  return session.user;
}

export function formatRelativeTimestamp(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-KE", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export async function logWorkspaceActivity(params: {
  userId: string;
  businessId?: string;
  title: string;
  tone: ActivityItem["tone"];
  icon: ActivityItem["icon"];
  detail?: string;
}): Promise<ActivityItem> {
  const row = await prisma.workspaceActivity.create({
    data: {
      userId: params.userId,
      businessId: params.businessId,
      title: params.title,
      tone: params.tone,
      icon: params.icon,
      detail: params.detail,
    },
  });

  return {
    id: row.id,
    title: row.title,
    timestamp: formatRelativeTimestamp(row.createdAt),
    tone: row.tone,
    icon: row.icon,
    detail: row.detail ?? undefined,
  };
}
