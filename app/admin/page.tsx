import AdminDashboardClient from "@/components/admin/AdminDashboardClient";
import { getAdminDashboardData } from "@/app/actions/admin";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const initialData = await getAdminDashboardData();
  return <AdminDashboardClient initialData={initialData} />;
}
