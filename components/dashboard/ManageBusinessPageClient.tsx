'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  updateBusinessAction,
  updateBusinessStatusAction,
} from '@/app/actions/business';
import type { Business } from '@/lib/data/types';
import { useBusinessWorkspace } from './BusinessShell';
import ManageBusinessView from './ManageBusinessView';

export default function ManageBusinessPageClient({
  initialBusiness,
  categoryNames,
}: {
  initialBusiness: Business;
  categoryNames?: string[];
}) {
  const router = useRouter();
  const { showToast, addActivity, openServicesModal } = useBusinessWorkspace();
  const [business, setBusiness] = useState<Business>(initialBusiness);

  const handleSave = async (
    businessId: string,
    updates: Partial<Business>,
    toastMessage?: string
  ) => {
    setBusiness((prev) => ({ ...prev, ...updates }));
    try {
      const saved = await updateBusinessAction(businessId, updates);
      setBusiness(saved);
      showToast(toastMessage || `${saved.name} updated`);
      router.refresh();
    } catch {
      showToast('Failed to save business changes');
    }
  };

  const handleToggleListingStatus = async (biz: Business) => {
    const nextStatus = biz.status === 'published' ? 'inactive' : 'published';
    setBusiness((prev) => ({ ...prev, status: nextStatus }));
    try {
      const { business: updated, activity } = await updateBusinessStatusAction(
        biz.id,
        nextStatus
      );
      setBusiness(updated);
      addActivity(activity);
      showToast(`${updated.name} status updated`);
      router.refresh();
    } catch {
      setBusiness(biz);
      showToast(`Failed to update ${biz.name} status`);
    }
  };

  return (
    <ManageBusinessView
      key={business.id}
      business={business}
      categoryNames={categoryNames}
      onBackToDetail={() => {
        if (business.status === 'pending' || business.status === 'inactive') {
          router.push('/business/businesses');
        } else {
          router.push(`/business/businesses/${business.id}`);
        }
      }}
      onSave={handleSave}
      onToggleListingStatus={handleToggleListingStatus}
      onRequestServices={openServicesModal}
    />
  );
}
