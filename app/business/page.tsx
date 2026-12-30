import { redirect } from 'next/navigation';
import BusinessOverviewClient from '@/components/dashboard/BusinessOverviewClient';
import { getDashboardData } from '@/app/actions/dashboard';

export const dynamic = 'force-dynamic';

export default async function BusinessOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ intent?: string; section?: string }>;
}) {
  const params = await searchParams;
  if (params.intent === 'list') {
    redirect('/business/businesses/new');
  }
  if (
    params.section === 'businesses' ||
    params.section === 'enquiries' ||
    params.section === 'billing' ||
    params.section === 'help' ||
    params.section === 'settings'
  ) {
    redirect(`/business/${params.section}`);
  }

  const initialData = await getDashboardData();
  return <BusinessOverviewClient initialData={initialData} />;
}
