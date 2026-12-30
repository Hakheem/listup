'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  deleteEnquiryAction,
  updateEnquiryStatusAction,
} from '@/app/actions/enquiries';
import type {
  Business,
  BusinessEnquiry,
  BusinessEnquiryStatus,
} from '@/lib/data/types';
import { useBusinessWorkspace } from './BusinessShell';
import EnquiriesModule from './EnquiriesModule';

export default function EnquiriesPageClient({
  initialEnquiries,
  businesses,
}: {
  initialEnquiries: BusinessEnquiry[];
  businesses: Business[];
}) {
  const router = useRouter();
  const { showToast } = useBusinessWorkspace();
  const [enquiries, setEnquiries] = useState<BusinessEnquiry[]>(initialEnquiries);

  const handleUpdateStatus = async (
    id: string,
    status: BusinessEnquiryStatus
  ) => {
    setEnquiries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status } : e))
    );
    try {
      await updateEnquiryStatusAction(id, status);
      showToast('Enquiry status updated');
      router.refresh();
    } catch {
      showToast('Failed to update enquiry status');
    }
  };

  const handleDelete = async (id: string) => {
    setEnquiries((prev) => prev.filter((e) => e.id !== id));
    try {
      await deleteEnquiryAction(id);
      showToast('Enquiry removed');
      router.refresh();
    } catch {
      showToast('Failed to delete enquiry');
    }
  };

  return (
    <EnquiriesModule
      enquiries={enquiries}
      businesses={businesses}
      onUpdateStatus={handleUpdateStatus}
      onDelete={handleDelete}
      onOpenBusiness={(bizId) => router.push(`/business/businesses/${bizId}`)}
    />
  );
}
