import SettingsPageClient from '@/components/dashboard/SettingsPageClient';
import { getDashboardData } from '@/app/actions/dashboard';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const data = await getDashboardData();
  return <SettingsPageClient initialSettings={data.settings} />;
}
