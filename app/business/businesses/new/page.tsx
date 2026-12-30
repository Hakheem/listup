import NewBusinessPageClient from '@/components/dashboard/NewBusinessPageClient';
import { getAllCategories } from '@/app/actions/categories';

export const dynamic = 'force-dynamic';

export default async function NewBusinessPage() {
  const categories = await getAllCategories({ includeHidden: false });
  return <NewBusinessPageClient categoryNames={categories.map((c) => c.name)} />;
}
