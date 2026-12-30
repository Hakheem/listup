import { notFound } from 'next/navigation';
import ManageBusinessPageClient from '@/components/dashboard/ManageBusinessPageClient';
import { getDashboardData } from '@/app/actions/dashboard';
import { getAllCategories } from '@/app/actions/categories';

export const dynamic = 'force-dynamic';

export default async function ManageBusinessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [data, categories] = await Promise.all([
    getDashboardData(),
    getAllCategories({ includeHidden: false }),
  ]);
  const business = data.businesses.find((b) => b.id === id);

  if (!business) {
    notFound();
  }

  return (
    <ManageBusinessPageClient
      initialBusiness={business}
      categoryNames={categories.map((c) => c.name)}
    />
  );
}
