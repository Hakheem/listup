'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { createBusinessAction } from '@/app/actions/business';
import { useBusinessWorkspace } from './BusinessShell';
import AddBusinessWizard from './AddBusinessWizard';

export default function NewBusinessPageClient({
  categoryNames,
}: {
  categoryNames?: string[];
}) {
  const router = useRouter();
  const { showToast, addActivity } = useBusinessWorkspace();

  return (
    <AddBusinessWizard
      categoryNames={categoryNames}
      onCancel={() => router.push('/business/businesses')}
      onComplete={async (newBiz, withSupport, gapCount) => {
        try {
          const { id: _tempId, views: _v, clicks: _c, enquiries: _e, ...rest } =
            newBiz;
          void _tempId;
          void _v;
          void _c;
          void _e;
          const { business, activities: createdActivities } =
            await createBusinessAction({
              ...rest,
              growthSupport: withSupport,
              gapCount,
            });
          createdActivities.forEach(addActivity);
          showToast(`${business.name} submitted for review`);
          router.push('/business/businesses');
          router.refresh();
        } catch {
          showToast('Failed to submit business listing');
        }
      }}
    />
  );
}
