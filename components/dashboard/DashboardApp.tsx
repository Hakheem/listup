'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Store,
  Globe,
  MessageSquare,
  TrendingUp,
  Sparkles,
  ArrowRight,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Info,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { signOut } from '@/lib/auth-client';
import type { DashboardInitialData } from '@/app/actions/dashboard';
import {
  markAllNotificationsRead,
  submitServiceRequest,
  submitSupportTicket,
} from '@/app/actions/dashboard';
import {
  createBusinessAction,
  toggleReadinessTaskAction,
  updateBusinessAction,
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
import {
  changePasswordAction,
  recordPlanSelectionAction,
  updateWorkspaceSettingsAction,
} from '@/app/actions/settings';
import {
  ActivityItem,
  BillingRecord,
  Business,
  BusinessDetailTab,
  BusinessEnquiry,
  BusinessEnquiryStatus,
  BusinessStatus,
  CustomerReview,
  Enquiry,
  NavSection,
  NotificationItem,
  TimeRange,
  WorkspaceSettings,
} from '@/lib/data/types';
import { computeReadiness } from '@/lib/data/data';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import BusinessCard from './BusinessCard';
import BusinessDetailView from './BusinessDetailView';
import ManageBusinessView from './ManageBusinessView';
import AddBusinessWizard from './AddBusinessWizard';
import EnquiriesModule from './EnquiriesModule';
import BillingModule from './BillingModule';
import ProfileSettingsModule from './ProfileSettingsModule';
import PerformanceChart from './PerformanceChart';
import {
  ActivityDrawer,
  LogoutModal,
  ReadinessDrawer,
  RequestServicesModal,
} from './Modals';
import {
  BusinessesView,
  HelpView,
} from './SecondaryViews';

let localIdSeq = 0;
const makeUniqueId = (prefix: string) =>
  `${prefix}-${Date.now()}-${++localIdSeq}`;

export default function DashboardApp({
  initialData,
}: {
  initialData: DashboardInitialData;
}) {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [businesses, setBusinesses] = useState<Business[]>(initialData.businesses);
  const [activities, setActivities] = useState<ActivityItem[]>(initialData.activities);
  const [enquiries] = useState<Enquiry[]>([]);
  const [businessEnquiries, setBusinessEnquiries] = useState<BusinessEnquiry[]>(
    initialData.businessEnquiries
  );
  const [reviews, setReviews] = useState<CustomerReview[]>(initialData.reviews);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    initialData.notifications
  );
  const [settings, setSettings] = useState<WorkspaceSettings>(initialData.settings);
  const [billingRecords, setBillingRecords] = useState<BillingRecord[]>(
    initialData.billingRecords
  );

  // Overview local controls
  const [statusFilter, setStatusFilter] = useState<'all' | BusinessStatus>('all');
  const [businessQuery, setBusinessQuery] = useState('');
  const [globalQuery, setGlobalQuery] = useState('');
  const [chartRange, setChartRange] = useState<TimeRange>('30d');

  // Active business detail, manage & wizard state
  const [activeBusinessId, setActiveBusinessId] = useState<string | null>(null);
  const [activeBusinessTab, setActiveBusinessTab] = useState<BusinessDetailTab>('overview');
  const [isManagingBusiness, setIsManagingBusiness] = useState(false);
  const [isAddingListing, setIsAddingListing] = useState(false);
  const [isBillingCheckout, setIsBillingCheckout] = useState(false);

  // Modals & Drawers
  const [readinessOpen, setReadinessOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [activityDrawerOpen, setActivityDrawerOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  // Toast
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // Read URL query params (intent=list or section=...)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const intent = params.get('intent');
      const sectionParam = params.get('section');
      if (intent === 'list') {
        setActiveSection('businesses');
        setActiveBusinessId(null);
        setIsAddingListing(true);
      } else if (
        sectionParam === 'billing' ||
        sectionParam === 'enquiries' ||
        sectionParam === 'businesses' ||
        sectionParam === 'help' ||
        sectionParam === 'settings'
      ) {
        setActiveSection(sectionParam);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Computed KPI metrics
  const publishedCount = useMemo(
    () => businesses.filter((b) => b.status === 'published').length,
    [businesses]
  );

  const totalViews = useMemo(
    () => businesses.reduce((sum, b) => sum + b.views, 0),
    [businesses]
  );

  const totalViewsOffset = totalViews - 1842;

  const totalEnquiries = useMemo(
    () => businesses.reduce((sum, b) => sum + b.enquiries, 0),
    [businesses]
  );

  const unreadEnquiriesCount = useMemo(
    () => businessEnquiries.filter((e) => e.status === 'new').length,
    [businessEnquiries]
  );

  const avgReadiness = useMemo(() => {
    if (!businesses.length) return 0;
    const sum = businesses.reduce((acc, b) => acc + computeReadiness(b), 0);
    return Math.round(sum / businesses.length);
  }, [businesses]);

  const filteredBusinesses = useMemo(() => {
    const q = businessQuery.trim().toLowerCase();
    return businesses.filter((b) => {
      const matchesTab = statusFilter === 'all' || b.status === statusFilter;
      const matchesQuery =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [businesses, statusFilter, businessQuery]);

  const activeBusiness = useMemo(
    () => businesses.find((b) => b.id === activeBusinessId) || null,
    [businesses, activeBusinessId]
  );

  const openBusinessDetail = (id: string) => {
    const target = businesses.find((b) => b.id === id);
    setIsAddingListing(false);
    setIsBillingCheckout(false);
    setIsManagingBusiness(
      target?.status === 'pending' || target?.status === 'inactive'
    );
    setActiveBusinessId(id);
    setActiveBusinessTab('overview');
    setActiveSection('businesses');
  };

  const openAddListingWizard = () => {
    setIsManagingBusiness(false);
    setIsBillingCheckout(false);
    setActiveBusinessId(null);
    setIsAddingListing(true);
    setActiveSection('businesses');
  };

  const handleSelectSection = (section: NavSection) => {
    setIsAddingListing(false);
    setIsManagingBusiness(false);
    setIsBillingCheckout(false);
    setActiveBusinessId(null);
    setActiveSection(section);
  };

  // Handlers
  const handleToggleTask = async (businessId: string, taskId: string) => {
    setBusinesses((prev) =>
      prev.map((biz) => {
        if (biz.id !== businessId) return biz;
        return {
          ...biz,
          tasks: biz.tasks.map((t) =>
            t.id === taskId ? { ...t, completed: !t.completed } : t
          ),
        };
      })
    );
    try {
      await toggleReadinessTaskAction(businessId, taskId);
    } catch {
      showToast('Failed to update task');
    }
  };

  const handleStatusChange = async (businessId: string, nextStatus: BusinessStatus) => {
    const target = businesses.find((b) => b.id === businessId);
    setBusinesses((prev) =>
      prev.map((biz) =>
        biz.id === businessId
          ? {
              ...biz,
              status: nextStatus,
              footerNote:
                nextStatus === 'pending'
                  ? "We're reviewing your listing"
                  : nextStatus === 'inactive'
                  ? 'Paused from search results'
                  : undefined,
            }
          : biz
      )
    );
    try {
      const { business, activity } = await updateBusinessStatusAction(
        businessId,
        nextStatus
      );
      setBusinesses((prev) =>
        prev.map((b) => (b.id === businessId ? business : b))
      );
      setActivities((prev) => [activity, ...prev]);
      showToast(`${business.name} status updated`);
    } catch {
      if (target) showToast(`Failed to update ${target.name} status`);
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await markAllNotificationsRead();
    } catch {
      // Ignore transient error
    }
  };

  const handleRequestServices = async (services: string[]) => {
    try {
      const activity = await submitServiceRequest({ services });
      setActivities((prev) => [activity, ...prev]);
      showToast('Service request received — we will be in touch shortly');
    } catch {
      showToast('Failed to submit service request');
    }
  };

  const handleEditBusiness = async (
    businessId: string,
    updates: Partial<Business>,
    toastMessage?: string
  ) => {
    setBusinesses((prev) =>
      prev.map((b) => (b.id === businessId ? { ...b, ...updates } : b))
    );
    try {
      const updated = await updateBusinessAction(businessId, updates);
      setBusinesses((prev) =>
        prev.map((b) => (b.id === businessId ? updated : b))
      );
      showToast(toastMessage || 'Business details updated');
    } catch {
      showToast('Failed to save business changes');
    }
  };

  const handleToggleListingStatus = (biz: Business) => {
    const nextStatus: BusinessStatus =
      biz.status === 'inactive' ? 'published' : 'inactive';
    void handleStatusChange(biz.id, nextStatus);
  };

  const handleUpdateBusinessEnquiryStatus = async (
    id: string,
    status: BusinessEnquiryStatus
  ) => {
    setBusinessEnquiries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
    try {
      await updateEnquiryStatusAction(id, status);
      showToast(
        `Enquiry marked as ${status === 'in_progress' ? 'In progress' : status}`
      );
    } catch {
      showToast('Failed to update enquiry status');
    }
  };

  const handleDeleteBusinessEnquiry = async (id: string) => {
    setBusinessEnquiries((prev) => prev.filter((item) => item.id !== id));
    try {
      await deleteEnquiryAction(id);
      showToast('Enquiry deleted');
    } catch {
      showToast('Failed to delete enquiry');
    }
  };

  const handlePostReviewReply = async (reviewId: string, replyText: string) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? { ...r, reply: replyText, status: 'published' }
          : r
      )
    );
    try {
      await replyToReviewAction(reviewId, replyText);
      showToast('Reply published');
    } catch {
      showToast('Failed to publish reply');
    }
  };

  const handleToggleFlagReview = async (reviewId: string) => {
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id !== reviewId) return r;
        const nextStatus =
          r.status === 'flagged'
            ? r.reply
              ? 'published'
              : 'awaiting_reply'
            : 'flagged';
        return { ...r, status: nextStatus };
      })
    );
    try {
      await toggleFlagReviewAction(reviewId);
      showToast('Review status updated');
    } catch {
      showToast('Failed to update review status');
    }
  };

  const renderActivityIcon = (item: ActivityItem) => {
    const toneClass = {
      green: 'bg-[#e9f7ec] text-[#359648]',
      blue: 'bg-[#eaf2fc] text-[#1d5fa7]',
      cyan: 'bg-[#e5f5fd] text-[#0ea5e9]',
      amber: 'bg-[#fef4e5] text-[#d97706]',
    }[item.tone];
    const Icon = {
      check: CheckCircle2,
      store: Store,
      message: MessageSquare,
      clock: Clock,
      info: Info,
    }[item.icon];
    return (
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${toneClass}`}
      >
        <Icon className="h-[17px] w-[17px]" />
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#f7f9fc] text-[#0f172a]">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        businessCount={businesses.length}
        unreadEnquiriesCount={unreadEnquiriesCount}
        onRequestServices={() => setServicesOpen(true)}
        onLogout={() => setLogoutModalOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-[248px]">
        <TopBar
          activeSection={activeSection}
          globalQuery={globalQuery}
          onGlobalQueryChange={setGlobalQuery}
          businesses={businesses}
          enquiries={enquiries}
          notifications={notifications}
          onMarkAllRead={handleMarkAllNotificationsRead}
          onSelectBusiness={(id) => openBusinessDetail(id)}
          onSelectSection={handleSelectSection}
          onLogout={() => setLogoutModalOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          settings={settings}
          activeBusinessName={
            isAddingListing
              ? 'Add New Listing'
              : activeBusiness?.name || null
          }
          onBackToBusinesses={() => {
            setIsAddingListing(false);
            setIsManagingBusiness(false);
            setActiveBusinessId(null);
          }}
          breadcrumbSubLabel={
            !isAddingListing &&
            !activeBusiness &&
            activeSection === 'billing' &&
            isBillingCheckout
              ? 'Checkout'
              : null
          }
          onBackFromSubLabel={() => setIsBillingCheckout(false)}
        />

        <main className="mx-auto w-full max-w-[1260px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            {isAddingListing ? (
              <motion.div
                key="add-listing-wizard"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <AddBusinessWizard
                  onCancel={() => {
                    setIsAddingListing(false);
                    setActiveSection('businesses');
                  }}
                  onComplete={async (newBiz, withSupport, gapCount) => {
                    try {
                      const { id: _tempId, views: _v, clicks: _c, enquiries: _e, ...rest } = newBiz;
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
                      setBusinesses((prev) => [business, ...prev]);
                      setActivities((prev) => [...createdActivities, ...prev]);
                      setIsAddingListing(false);
                      setActiveBusinessId(null);
                      setActiveSection('businesses');
                      showToast(`${business.name} submitted for review`);
                    } catch {
                      showToast('Failed to submit business listing');
                    }
                  }}
                />
              </motion.div>
            ) : null}

            {!isAddingListing && activeBusiness && isManagingBusiness ? (
              <motion.div
                key={`manage-${activeBusiness.id}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <ManageBusinessView
                  key={activeBusiness.id}
                  business={activeBusiness}
                  onBackToDetail={() => {
                    setIsManagingBusiness(false);
                    if (
                      activeBusiness.status === 'pending' ||
                      activeBusiness.status === 'inactive'
                    ) {
                      setActiveBusinessId(null);
                    }
                  }}
                  onSave={handleEditBusiness}
                  onToggleListingStatus={handleToggleListingStatus}
                  onRequestServices={() => setServicesOpen(true)}
                />
              </motion.div>
            ) : null}

            {!isAddingListing && activeBusiness && !isManagingBusiness ? (
              <motion.div
                key={`detail-${activeBusiness.id}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <BusinessDetailView
                  business={activeBusiness}
                  activeTab={activeBusinessTab}
                  onTabChange={setActiveBusinessTab}
                  activities={activities}
                  enquiries={businessEnquiries.filter(
                    (e) => e.businessId === activeBusiness.id
                  )}
                  reviews={reviews.filter(
                    (r) => r.businessId === activeBusiness.id
                  )}
                  onToggleListingStatus={handleToggleListingStatus}
                  onOpenEdit={() => setIsManagingBusiness(true)}
                  onAddBusiness={openAddListingWizard}
                  onOpenActivityDrawer={() => setActivityDrawerOpen(true)}
                  onUpdateEnquiryStatus={handleUpdateBusinessEnquiryStatus}
                  onDeleteEnquiry={handleDeleteBusinessEnquiry}
                  onPostReply={handlePostReviewReply}
                  onToggleFlagReview={handleToggleFlagReview}
                />
              </motion.div>
            ) : null}

            {!isAddingListing && !activeBusiness && activeSection === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                {/* Welcome Header Row */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h1 className="text-[22px] sm:text-[24px] font-semibold tracking-[-0.02em] text-[#0f172a]">
                      Welcome, {settings.ownerFirstName}
                    </h1>
                    <p className="mt-0.5 text-[13.5px] text-[#64748b]">
                      Manage your businesses and grow your presence.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                    <div className="text-[13.5px] text-[#475569] whitespace-nowrap">
                      Your Subscription Plan :{' '}
                      <button
                        type="button"
                        onClick={() => setActiveSection('billing')}
                        className="font-medium text-[#0096e6] hover:underline cursor-pointer"
                      >
                        {settings.plan}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={openAddListingWizard}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#00449e] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Plus className="h-4 w-4 stroke-[2.5]" />
                      <span>List Your Business</span>
                    </button>
                  </div>
                </div>

                {/* 4 KPI Cards */}
                <section
                  aria-label="Workspace metrics"
                  className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
                >
                  {/* Card 1 */}
                  <button
                    type="button"
                    onClick={() => setActiveSection('businesses')}
                    className="text-left rounded-xl border border-[#e6ecf2] bg-white p-5 transition-colors hover:border-[#cbd5e1] cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[12.5px] font-medium text-[#475569]">
                        My businesses
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f3f6fa] text-[#475569]">
                        <Store className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="mt-2.5 text-[32px] font-bold leading-none tracking-[-0.03em] text-[#0f172a] tabular-nums">
                      {businesses.length}
                    </p>
                    <p className="mt-3 text-[12px] text-[#64748b] truncate">
                      <span className="font-semibold text-[#084b9a]">
                        {publishedCount} published
                      </span>{' '}
                      across your workspace
                    </p>
                  </button>

                  {/* Card 2 */}
                  <div className="rounded-xl border border-[#e6ecf2] bg-white p-5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[12.5px] font-medium text-[#475569]">
                        Total profile views
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eef6fd] text-[#0284c7]">
                        <Globe className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="mt-2.5 text-[32px] font-bold leading-none tracking-[-0.03em] text-[#0f172a] tabular-nums">
                      {totalViews.toLocaleString()}
                    </p>
                    <p className="mt-3 text-[12px] text-[#64748b] truncate">
                      <span className="font-semibold text-[#084b9a]">
                        Published listings
                      </span>{' '}
                      all-time profile visits
                    </p>
                  </div>

                  {/* Card 3 */}
                  <button
                    type="button"
                    onClick={() => setActiveSection('enquiries')}
                    className="text-left rounded-xl border border-[#e6ecf2] bg-white p-5 transition-colors hover:border-[#cbd5e1] cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[12.5px] font-medium text-[#475569]">
                        Customer enquiries
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eef3fb] text-[#2563eb]">
                        <MessageSquare className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="mt-2.5 text-[32px] font-bold leading-none tracking-[-0.03em] text-[#0f172a] tabular-nums">
                      {totalEnquiries}
                    </p>
                    <p className="mt-3 text-[12px] text-[#64748b] truncate">
                      <span className="font-semibold text-[#084b9a]">
                        New connections
                      </span>{' '}
                      from your customers
                    </p>
                  </button>

                  {/* Card 4 */}
                  <button
                    type="button"
                    onClick={() => setReadinessOpen(true)}
                    className="text-left rounded-xl border border-[#e6ecf2] bg-white p-5 transition-colors hover:border-[#cbd5e1] cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[12.5px] font-medium text-[#475569]">
                        Digital readiness
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f3effa] text-[#6d28d9]">
                        <TrendingUp className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="mt-2.5 text-[32px] font-bold leading-none tracking-[-0.03em] text-[#0f172a] tabular-nums">
                      {avgReadiness}%
                    </p>
                    <p className="mt-3 text-[12px] text-[#64748b] truncate">
                      <span className="font-semibold text-[#084b9a]">
                        Room to grow
                      </span>{' '}
                      average across businesses
                    </p>
                  </button>
                </section>

                {/* Digital Readiness Callout Banner */}
                <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#d4e5f7] bg-gradient-to-r from-[#ecf6ff] via-[#f4faff] to-[#f8fbff] px-5 py-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#00aeef] text-white shadow-xs">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-[15px] font-semibold text-[#084b9a]">
                        Small steps today. More customers tomorrow.
                      </h2>
                      <p className="mt-0.5 text-[12.5px] text-[#475569]">
                        Your businesses are {avgReadiness}% digitally ready.
                        Let&rsquo;s take them to the next level.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReadinessOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#00449e] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Improve my readiness</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </section>

                {/* My Businesses Section */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[#0f172a]">
                        My businesses
                      </h2>
                      <span className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-md bg-[#eef2f6] px-1.5 text-[12px] font-semibold text-[#475569] tabular-nums">
                        {businesses.length}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveSection('businesses')}
                      className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#084b9a] hover:text-[#00357c] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>View all businesses</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Filter Tabs + Search Row */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[#6cc4ec] bg-white p-1">
                      {(
                        [
                          ['all', 'All businesses'],
                          ['published', 'Published'],
                          ['pending', 'Pending approval'],
                          ['inactive', 'Inactive'],
                        ] as ['all' | BusinessStatus, string][]
                      ).map(([val, label]) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setStatusFilter(val)}
                          className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            statusFilter === val
                              ? 'bg-[#084b9a] text-white'
                              : 'text-[#084b9a] hover:bg-[#ebf4ff]'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    <div className="relative w-full md:w-[270px]">
                      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a3b8]" />
                      <input
                        type="text"
                        value={businessQuery}
                        onChange={(e) => setBusinessQuery(e.target.value)}
                        placeholder="Search businesses..."
                        aria-label="Search businesses"
                        className="h-9 w-full rounded-full border border-[#e2e8f0] bg-white pl-9 pr-4 text-[13px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00aeef] focus:outline-none focus:ring-2 focus:ring-[#00aeef]/15"
                      />
                    </div>
                  </div>

                  {/* 3-Column Business Card Grid */}
                  {filteredBusinesses.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#cbd5e1] bg-white py-12 px-6 text-center">
                      <p className="text-[14.5px] font-semibold text-[#0f172a]">
                        No businesses match this filter
                      </p>
                      <p className="mt-1 text-[13px] text-[#64748b]">
                        Clear your search or switch status tabs to see all listings.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setStatusFilter('all');
                          setBusinessQuery('');
                        }}
                        className="mt-3 text-[13px] font-semibold text-[#084b9a] hover:underline cursor-pointer"
                      >
                        Show all businesses
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {filteredBusinesses.map((biz) => (
                        <BusinessCard
                          key={biz.id}
                          business={biz}
                          onView={(b) => openBusinessDetail(b.id)}
                        />
                      ))}
                    </div>
                  )}

                  {/* Add another business horizontal strip */}
                  <button
                    type="button"
                    onClick={openAddListingWizard}
                    className="flex w-full flex-wrap items-center justify-center gap-2 rounded-xl border border-[#e6ecf2] bg-white px-4 py-3.5 text-[13.5px] hover:border-[#084b9a]/40 hover:bg-[#f8fbff] transition-colors cursor-pointer"
                  >
                    <Plus className="h-4 w-4 text-[#084b9a] stroke-[2.5]" />
                    <span className="font-semibold text-[#084b9a]">
                      Add another business
                    </span>
                    <span className="text-[#64748b]">
                      One account. Endless possibilities.
                    </span>
                  </button>
                </section>

                {/* Bottom Split Section: Performance Chart + Recent Activity */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                  <div className="lg:col-span-8 min-w-0">
                    <PerformanceChart
                      range={chartRange}
                      onRangeChange={setChartRange}
                      totalViewsOffset={totalViewsOffset}
                    />
                  </div>

                  <div className="lg:col-span-4 flex flex-col rounded-xl border border-[#e6ecf2] bg-white p-5">
                    <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#f1f5f9]">
                      <h2 className="text-[15.5px] font-semibold text-[#0f172a]">
                        Recent activity
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActivityDrawerOpen(true)}
                        className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#084b9a] hover:text-[#00357c] cursor-pointer whitespace-nowrap"
                      >
                        <span>View all</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex-1 divide-y divide-[#f1f5f9]">
                      {activities.slice(0, 5).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActivityDrawerOpen(true)}
                          className="flex w-full items-start gap-3 py-3.5 text-left hover:bg-[#f9fbfd] -mx-2 px-2 rounded-lg transition-colors cursor-pointer"
                        >
                          {renderActivityIcon(item)}
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-medium leading-snug text-[#1e293b]">
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-[11.5px] text-[#64748b] tabular-nums">
                              {item.timestamp}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </section>
              </motion.div>
            )}

            {!isAddingListing && !activeBusiness && activeSection === 'businesses' && (
              <motion.div
                key="businesses"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <BusinessesView
                  businesses={businesses}
                  onAddBusiness={openAddListingWizard}
                  onSelectBusiness={(b) => openBusinessDetail(b.id)}
                />
              </motion.div>
            )}

            {!isAddingListing && !activeBusiness && activeSection === 'enquiries' && (
              <motion.div
                key="enquiries"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <EnquiriesModule
                  enquiries={businessEnquiries}
                  businesses={businesses}
                  onUpdateStatus={handleUpdateBusinessEnquiryStatus}
                  onDelete={handleDeleteBusinessEnquiry}
                  onOpenBusiness={(bizId) => openBusinessDetail(bizId)}
                />
              </motion.div>
            )}

            {!isAddingListing && !activeBusiness && activeSection === 'billing' && (
              <motion.div
                key="billing"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <BillingModule
                  currentPlan={settings.plan}
                  settings={settings}
                  billingHistory={billingRecords}
                  isCheckout={isBillingCheckout}
                  onCheckoutChange={setIsBillingCheckout}
                  onSelectPlan={async (plan, cycle, amountPaid) => {
                    setSettings((prev) => ({ ...prev, plan }));
                    try {
                      const { record, activity } = await recordPlanSelectionAction({
                        plan,
                        cycle,
                        amountPaid,
                      });
                      setBillingRecords((prev) => [record, ...prev]);
                      setActivities((prev) => [activity, ...prev]);
                      showToast(`Payment confirmed — you're now on the ${plan} plan`);
                    } catch {
                      showToast('Failed to record plan selection');
                    }
                  }}
                />
              </motion.div>
            )}

            {!isAddingListing && !activeBusiness && activeSection === 'help' && (
              <motion.div
                key="help"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <HelpView
                  onSubmitTicket={async (subject, message) => {
                    try {
                      const activity = await submitSupportTicket({ subject, message });
                      setActivities((prev) => [activity, ...prev]);
                      showToast('Support request submitted');
                    } catch {
                      showToast('Failed to submit support request');
                    }
                  }}
                />
              </motion.div>
            )}

            {!isAddingListing && !activeBusiness && activeSection === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <ProfileSettingsModule
                  settings={settings}
                  onSave={async (next, toastMessage) => {
                    setSettings(next);
                    try {
                      const saved = await updateWorkspaceSettingsAction(next);
                      setSettings(saved);
                      showToast(toastMessage || 'Profile & settings saved');
                    } catch {
                      showToast('Failed to save profile settings');
                    }
                  }}
                  onPasswordChanged={async (input) => {
                    const res = await changePasswordAction(input);
                    if (res.success && res.activity) {
                      setActivities((prev) => [res.activity!, ...prev]);
                      showToast('Password updated successfully');
                    }
                    return { success: res.success, error: res.error };
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Drawers & Modals */}
      <ReadinessDrawer
        open={readinessOpen}
        businesses={businesses}
        avgReadiness={avgReadiness}
        onClose={() => setReadinessOpen(false)}
        onToggleTask={handleToggleTask}
      />
      <RequestServicesModal
        open={servicesOpen}
        onClose={() => setServicesOpen(false)}
        onSubmit={handleRequestServices}
      />
      <ActivityDrawer
        open={activityDrawerOpen}
        activities={activities}
        onClose={() => setActivityDrawerOpen(false)}
      />
      <LogoutModal
        open={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        onConfirm={async () => {
          setLogoutModalOpen(false);
          await signOut();
          router.push('/login');
          router.refresh();
        }}
      />

      {/* Toast Feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.18 }}
            role="status"
            className="fixed bottom-5 right-5 z-[60] flex items-center gap-2 rounded-xl border border-[#d6e4f2] bg-[#0f172a] px-4 py-2.5 text-[13px] font-medium text-white shadow-lg"
          >
            <CheckCircle2 className="h-4 w-4 text-[#4ade80] shrink-0" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

