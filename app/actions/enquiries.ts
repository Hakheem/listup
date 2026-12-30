"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import type { BusinessEnquiryStatus } from "@/lib/data/types";
import { requireSessionUser } from "./auth-helper";

export async function updateEnquiryStatusAction(
  enquiryId: string,
  status: BusinessEnquiryStatus
): Promise<void> {
  const user = await requireSessionUser();

  const enquiry = await prisma.businessEnquiry.findFirst({
    where: {
      id: enquiryId,
      business: { ownerId: user.id },
    },
  });
  if (!enquiry) {
    throw new Error("Enquiry not found.");
  }

  await prisma.businessEnquiry.update({
    where: { id: enquiryId },
    data: { status },
  });

  revalidatePath("/business", "layout");
}

export async function deleteEnquiryAction(enquiryId: string): Promise<void> {
  const user = await requireSessionUser();

  const enquiry = await prisma.businessEnquiry.findFirst({
    where: {
      id: enquiryId,
      business: { ownerId: user.id },
    },
  });
  if (!enquiry) {
    throw new Error("Enquiry not found.");
  }

  await prisma.businessEnquiry.delete({
    where: { id: enquiryId },
  });

  revalidatePath("/business", "layout");
}
