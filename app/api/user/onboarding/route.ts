import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { roleHome } from "@/proxy";

// Active roles during business-listings-only phase (other roles remain in schema)
const ACTIVE_ONBOARDING_ROLES = ["business_owner", "user"] as const;

const ALLOWED_ROLES = [
  "customer",
  "business_owner",
  "professional",
  "employer",
  "job_seeker",
  "user",
] as const;

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { role, answers } = body;

    if (!role || !ALLOWED_ROLES.includes(role)) {
      return NextResponse.json(
        { error: "Invalid role selected." },
        { status: 400 }
      );
    }

    if (!ACTIVE_ONBOARDING_ROLES.includes(role)) {
      return NextResponse.json(
        { error: "This role is coming soon. Choose Business Owner or Community Member." },
        { status: 400 }
      );
    }

    // Update user role and mark onboarding completed
    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        role,
        onboardingDone: true,
      },
    });

    if (role === "business_owner") {
      const nameParts = (updatedUser.name || "Owner").trim().split(/\s+/);
      await prisma.workspaceSettings.upsert({
        where: { userId: updatedUser.id },
        update: {
          ...(answers?.detail1 ? { studioName: String(answers.detail1).trim() } : {}),
          ...(answers?.detail2 ? { location: String(answers.detail2).trim() } : {}),
        },
        create: {
          userId: updatedUser.id,
          ownerFirstName: nameParts[0] || "Owner",
          ownerLastName: nameParts.length > 1 ? nameParts.slice(1).join(" ") : "",
          studioName: answers?.detail1
            ? String(answers.detail1).trim()
            : updatedUser.name || "My Business",
          email: updatedUser.email,
          location: answers?.detail2
            ? String(answers.detail2).trim()
            : "Nairobi, Kenya",
        },
      });
    }

    const redirectUrl = roleHome(updatedUser.role);

    return NextResponse.json({
      success: true,
      role: updatedUser.role,
      redirectUrl,
    });
  } catch (error) {
    console.error("Onboarding error:", error);
    return NextResponse.json(
      { error: "Failed to complete onboarding. Please try again." },
      { status: 500 }
    );
  }
}
