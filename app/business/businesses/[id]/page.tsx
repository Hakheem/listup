import { notFound, redirect } from 'next/navigation';
import BusinessDetailPageClient from '@/components/dashboard/BusinessDetailPageClient';
import { getDashboardData } from '@/app/actions/dashboard';

export const dynamic = 'force-dynamic';

export default async function BusinessDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getDashboardData();
  const business = data.businesses.find((b) => b.id === id);

  if (!business) {
    notFound();
  }

  if (business.status === 'pending' || business.status === 'inactive') {
    redirect(`/business/businesses/${id}/manage`);
  }

  return (
    <BusinessDetailPageClient
      initialBusiness={business}
      initialEnquiries={data.businessEnquiries.filter((e) => e.businessId === id)}
      initialReviews={data.reviews.filter((r) => r.businessId === id)}
      activities={data.activities}
    />
  );
}
