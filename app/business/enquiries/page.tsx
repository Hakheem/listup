import EnquiriesPageClient from '@/components/dashboard/EnquiriesPageClient';
import { getDashboardData } from '@/app/actions/dashboard';

export const dynamic = 'force-dynamic';

export default async function EnquiriesPage() {
  const data = await getDashboardData();
  return (
    <EnquiriesPageClient
      initialEnquiries={data.businessEnquiries}
      businesses={data.businesses}
    />
  );
}
