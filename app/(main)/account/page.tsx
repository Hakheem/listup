import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import AccountPageClient from "@/components/general/AccountPageClient";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login?callbackUrl=/account");
  }

  const u = session.user as {
    id: string;
    name?: string;
    email: string;
    role?: string;
    image?: string | null;
    createdAt?: Date | string;
  };

  const joined = u.createdAt
    ? new Date(u.createdAt).toLocaleDateString("en-KE", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Recently";

  return (
    <AccountPageClient
      user={{
        id: u.id,
        name: u.name || u.email.split("@")[0],
        email: u.email,
        role: u.role || "user",
        image: u.image ?? null,
        createdAt: joined,
      }}
    />
  );
}
