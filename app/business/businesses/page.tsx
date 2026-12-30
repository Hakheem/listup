import BusinessesPageClient from '@/components/dashboard/BusinessesPageClient';
import { getDashboardData } from '@/app/actions/dashboard';

export const dynamic = 'force-dynamic';

export default async function BusinessesPage() {
  const data = await getDashboardData();
  return <BusinessesPageClient businesses={data.businesses} />;
}
