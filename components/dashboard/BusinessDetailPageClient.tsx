'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  updateBusinessStatusAction,
} from '@/app/actions/business';
import {
  deleteEnquiryAction,
  updateEnquiryStatusAction,
} from '@/app/actions/enquiries';
import {
  replyToReviewAction,
  toggleFlagReviewAction,
} from '@/app/actions/reviews';
import type {
  ActivityItem,
  Business,
  BusinessDetailTab,
  BusinessEnquiry,
  BusinessEnquiryStatus,
  CustomerReview,
} from '@/lib/data/types';
import { useBusinessWorkspace } from './BusinessShell';
import BusinessDetailView from './BusinessDetailView';

export default function BusinessDetailPageClient({
  initialBusiness,
  initialEnquiries,
  initialReviews,
  activities,
}: {
  initialBusiness: Business;
  initialEnquiries: BusinessEnquiry[];
  initialReviews: CustomerReview[];
  activities: ActivityItem[];
}) {
  const router = useRouter();
  const { showToast, openActivityDrawer, addActivity } = useBusinessWorkspace();

  const [business, setBusiness] = useState<Business>(initialBusiness);
  const [enquiries, setEnquiries] = useState<BusinessEnquiry[]>(initialEnquiries);
  const [reviews, setReviews] = useState<CustomerReview[]>(initialReviews);
  const [activeTab, setActiveTab] = useState<BusinessDetailTab>('overview');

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

  const handleUpdateEnquiryStatus = async (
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

  const handleDeleteEnquiry = async (id: string) => {
    setEnquiries((prev) => prev.filter((e) => e.id !== id));
    try {
      await deleteEnquiryAction(id);
      showToast('Enquiry removed');
      router.refresh();
    } catch {
      showToast('Failed to delete enquiry');
    }
  };

  const handlePostReply = async (reviewId: string, replyText: string) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? { ...r, reply: replyText, status: 'published' }
          : r
      )
    );
    try {
      await replyToReviewAction(reviewId, replyText);
      showToast('Reply posted');
      router.refresh();
    } catch {
      showToast('Failed to post reply');
    }
  };

  const handleToggleFlagReview = async (reviewId: string) => {
    try {
      const nextStatus = await toggleFlagReviewAction(reviewId);
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, status: nextStatus } : r))
      );
      showToast(nextStatus === 'flagged' ? 'Review flagged' : 'Review unflagged');
      router.refresh();
    } catch {
      showToast('Failed to update review');
    }
  };

  return (
    <BusinessDetailView
      business={business}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      activities={activities}
      enquiries={enquiries}
      reviews={reviews}
      onToggleListingStatus={handleToggleListingStatus}
      onOpenEdit={() => router.push(`/business/businesses/${business.id}/manage`)}
      onAddBusiness={() => router.push('/business/businesses/new')}
      onOpenActivityDrawer={openActivityDrawer}
      onUpdateEnquiryStatus={handleUpdateEnquiryStatus}
      onDeleteEnquiry={handleDeleteEnquiry}
      onPostReply={handlePostReply}
      onToggleFlagReview={handleToggleFlagReview}
    />
  );
}
