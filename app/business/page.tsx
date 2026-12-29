import DashboardApp from "@/components/dashboard/DashboardApp";
import { getDashboardData } from "@/app/actions/dashboard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const initialData = await getDashboardData();
  return <DashboardApp initialData={initialData} />;
}
