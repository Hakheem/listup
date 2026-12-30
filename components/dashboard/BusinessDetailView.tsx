'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Store,
  MousePointerClick,
  Star,
  MessageSquare,
  Plus,
  ArrowRight,
  CheckCircle2,
  Clock,
  Info,
  Search,
  Mail,
  MoreHorizontal,
  Send,
  Flag,
  Award,
  AlertCircle,
  Filter,
  ChevronDown,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ActivityItem,
  Business,
  BusinessDetailTab,
  BusinessEnquiry,
  BusinessEnquiryStatus,
  CustomerReview,
  TimeRange,
} from '@/lib/data/types';
import PerformanceChart from './PerformanceChart';

interface BusinessDetailViewProps {
  business: Business;
  activeTab: BusinessDetailTab;
  onTabChange: (tab: BusinessDetailTab) => void;
  activities: ActivityItem[];
  enquiries: BusinessEnquiry[];
  reviews: CustomerReview[];
  onToggleListingStatus: (business: Business) => void;
  onOpenEdit: () => void;
  onAddBusiness: () => void;
  onOpenActivityDrawer: () => void;
  onUpdateEnquiryStatus: (id: string, status: BusinessEnquiryStatus) => void;
  onDeleteEnquiry: (id: string) => void;
  onPostReply: (reviewId: string, replyText: string) => void;
  onToggleFlagReview: (reviewId: string) => void;
}

const ENQUIRY_STATUS_STYLE: Record<
  BusinessEnquiryStatus,
  { label: string; dot: string; bg: string; text: string }
> = {
  new: {
    label: 'New',
    dot: 'bg-[#2563eb]',
    bg: 'bg-[#eff6ff]',
    text: 'text-[#1d4ed8]',
  },
  in_progress: {
    label: 'In progress',
    dot: 'bg-[#d97706]',
    bg: 'bg-[#fef3c7]',
    text: 'text-[#92400e]',
  },
  resolved: {
    label: 'Resolved',
    dot: 'bg-[#16a34a]',
    bg: 'bg-[#ecfdf3]',
    text: 'text-[#15803d]',
  },
};

const REVIEW_STATUS_STYLE = {
  awaiting_reply: {
    label: 'Awaiting Reply',
    bg: 'bg-[#fef3c7]',
    text: 'text-[#b45309]',
  },
  flagged: {
    label: 'Flagged',
    bg: 'bg-[#fee2e2]',
    text: 'text-[#dc2626]',
  },
  published: {
    label: 'Published',
    bg: 'bg-[#dcfce7]',
    text: 'text-[#15803d]',
  },
};

export default function BusinessDetailView({
  business,
  activeTab,
  onTabChange,
  activities,
  enquiries,
  reviews,
  onToggleListingStatus,
  onOpenEdit,
  onAddBusiness,
  onOpenActivityDrawer,
  onUpdateEnquiryStatus,
  onDeleteEnquiry,
  onPostReply,
  onToggleFlagReview,
}: BusinessDetailViewProps) {
  const [chartRange, setChartRange] = useState<TimeRange>('30d');

  // Enquiries tab local state
  const [enquiryQuery, setEnquiryQuery] = useState('');
  const [enquiryFilter, setEnquiryFilter] = useState<'all' | BusinessEnquiryStatus>('all');
  const [selectedEnquiryId, setSelectedEnquiryId] = useState<string>(
    enquiries[enquiries.length - 1]?.id || enquiries[0]?.id || ''
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Reviews tab local state
  const [reviewFilter, setReviewFilter] = useState<'all' | 'awaiting_reply' | 'published' | 'flagged' | '5star'>('all');
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [reviewPage, setReviewPage] = useState(1);
  const REVIEWS_PER_PAGE = 4;

  // Enquiries pagination
  const [enquiryPage, setEnquiryPage] = useState(1);
  const ENQUIRIES_PER_PAGE = 4;

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Derived metrics for Overview tab
  const clicksCount = business.clicks ?? Math.round(business.views * 0.24);
  const totalReviewsCount = reviews.length;
  const averageRating = useMemo(() => {
    if (!reviews.length) return '0.0';
    const avg = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
    return avg.toFixed(1);
  }, [reviews]);
  const fiveStarCount = useMemo(
    () => reviews.filter((r) => r.rating === 5).length,
    [reviews]
  );
  const pendingReplyCount = useMemo(
    () => reviews.filter((r) => r.status === 'awaiting_reply').length,
    [reviews]
  );

  // Filtered enquiries
  const newEnquiriesCount = useMemo(
    () => enquiries.filter((e) => e.status === 'new').length,
    [enquiries]
  );

  const filteredEnquiries = useMemo(() => {
    const q = enquiryQuery.trim().toLowerCase();
    return enquiries.filter((e) => {
      const matchStatus = enquiryFilter === 'all' || e.status === enquiryFilter;
      const matchQ =
        !q ||
        e.senderName.toLowerCase().includes(q) ||
        e.subject.toLowerCase().includes(q) ||
        e.message.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [enquiries, enquiryFilter, enquiryQuery]);

  const totalEnquiryPages = Math.max(1, Math.ceil(filteredEnquiries.length / ENQUIRIES_PER_PAGE));
  const safeEnquiryPage = Math.min(enquiryPage, totalEnquiryPages);
  const pagedEnquiries = filteredEnquiries.slice(
    (safeEnquiryPage - 1) * ENQUIRIES_PER_PAGE,
    safeEnquiryPage * ENQUIRIES_PER_PAGE
  );

  const activeEnquiry =
    filteredEnquiries.find((e) => e.id === selectedEnquiryId) ||
    pagedEnquiries[0] ||
    filteredEnquiries[0] ||
    null;

  // Filtered reviews
  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      if (reviewFilter === 'all') return true;
      if (reviewFilter === '5star') return r.rating === 5;
      return r.status === reviewFilter;
    });
  }, [reviews, reviewFilter]);

  const totalReviewPages = Math.max(1, Math.ceil(filteredReviews.length / REVIEWS_PER_PAGE));
  const safeReviewPage = Math.min(reviewPage, totalReviewPages);
  const pagedReviews = filteredReviews.slice(
    (safeReviewPage - 1) * REVIEWS_PER_PAGE,
    safeReviewPage * REVIEWS_PER_PAGE
  );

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
    <div className="space-y-5">
      {/* Persistent Business Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[21px] sm:text-[23px] font-semibold tracking-[-0.02em] text-[#0f172a] truncate">
            {business.name}
          </h1>
          <p className="mt-0.5 text-[13px] text-[#64748b]">
            Manage your business profile, enquiries, and customer reviews
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onToggleListingStatus(business)}
            className={`rounded-full border px-4 py-2 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              business.status === 'inactive'
                ? 'border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d] hover:bg-[#dcfce7]'
                : 'border-[#f7c8cc] bg-white text-[#dc2626] hover:bg-[#fef2f2]'
            }`}
          >
            {business.status === 'inactive'
              ? 'Activate Listing'
              : 'Deactivate Listing'}
          </button>

          <button
            type="button"
            onClick={onOpenEdit}
            className="rounded-full border border-[#084b9a] bg-white px-4 py-2 text-[13px] font-semibold text-[#084b9a] hover:bg-[#ebf4ff] transition-colors cursor-pointer whitespace-nowrap"
          >
            Edit business details
          </button>
        </div>
      </div>

      {/* Sky-blue Outlined Segmented Sub-Navigation Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[#6cc4ec] bg-white p-1">
        {(
          [
            ['overview', 'Overview'],
            ['enquiries', 'General Enquiries'],
            ['reviews', 'Customer Reviews'],
          ] as [BusinessDetailTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => onTabChange(id)}
            className={`rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === id
                ? 'bg-[#084b9a] text-white'
                : 'text-[#084b9a] hover:bg-[#ebf4ff]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {/* ================= TAB 1: OVERVIEW ================= */}
        {activeTab === 'overview' && (
          <motion.div
            key="detail-overview"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="space-y-5"
          >
            {/* 4 KPI Stat Cards */}
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="rounded-xl border border-[#e6ecf2] bg-white p-5">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[12.5px] font-medium text-[#475569]">
                    Profile View
                  </span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#edf7ee] text-[#35883e]">
                    <Store className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-2.5 text-[30px] font-bold leading-none tracking-[-0.02em] text-[#0f172a] tabular-nums">
                  {business.views.toLocaleString()}
                </p>
                <p className="mt-3 text-[11.5px] text-[#64748b] truncate">
                  <span className="font-semibold text-[#16a34a]">+18%</span> vs last month (all-time visits)
                </p>
              </div>

              <div className="rounded-xl border border-[#e6ecf2] bg-white p-5">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[12.5px] font-medium text-[#475569]">
                    Profile Clicks
                  </span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e6f5fd] text-[#0284c7]">
                    <MousePointerClick className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-2.5 text-[30px] font-bold leading-none tracking-[-0.02em] text-[#0f172a] tabular-nums">
                  {clicksCount.toLocaleString()}
                </p>
                <p className="mt-3 text-[11.5px] text-[#64748b] truncate">
                  <span className="font-semibold text-[#16a34a]">+18%</span> all-time profile clicks
                </p>
              </div>

              <button
                type="button"
                onClick={() => onTabChange('reviews')}
                className="text-left rounded-xl border border-[#e6ecf2] bg-white p-5 hover:border-[#cbd5e1] transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[12.5px] font-medium text-[#475569]">
                    Total Reviews
                  </span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#fef6e7] text-[#d97706]">
                    <Star className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-2.5 text-[30px] font-bold leading-none tracking-[-0.02em] text-[#0f172a] tabular-nums">
                  {totalReviewsCount}
                </p>
                <p className="mt-3 text-[11.5px] text-[#64748b] truncate">
                  All time business review
                </p>
              </button>

              <button
                type="button"
                onClick={() => onTabChange('enquiries')}
                className="text-left rounded-xl border border-[#e6ecf2] bg-white p-5 hover:border-[#cbd5e1] transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[12.5px] font-medium text-[#475569]">
                    Enquiries
                  </span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ebf7ef] text-[#16a34a]">
                    <MessageSquare className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-2.5 text-[30px] font-bold leading-none tracking-[-0.02em] text-[#0f172a] tabular-nums">
                  {enquiries.length}
                </p>
                <p className="mt-3 text-[11.5px] text-[#64748b] truncate">
                  New Incoming Messages
                </p>
              </button>
            </section>

            {/* Add Another Business Strip */}
            <button
              type="button"
              onClick={onAddBusiness}
              className="flex w-full flex-wrap items-center justify-center gap-2 rounded-xl border border-[#e6ecf2] bg-white px-4 py-4 text-[13.5px] hover:border-[#084b9a]/40 hover:bg-[#f8fbff] transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4 text-[#084b9a] stroke-[2.2]" />
              <span className="font-semibold text-[#084b9a]">
                Add another business
              </span>
              <span className="text-[#475569]">
                One account. Endless possibilities.
              </span>
            </button>

            {/* Bottom Split: Chart + Recent Activity */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-8 min-w-0">
                <PerformanceChart
                  range={chartRange}
                  onRangeChange={setChartRange}
                  totalViews={business.views}
                  totalEnquiries={business.enquiries}
                />
              </div>

              <div className="lg:col-span-4 flex flex-col rounded-xl border border-[#e6ecf2] bg-white p-5">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#f1f5f9]">
                  <h2 className="text-[15.5px] font-semibold text-[#084b9a]">
                    Recent activity
                  </h2>
                  <button
                    type="button"
                    onClick={onOpenActivityDrawer}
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
                      onClick={onOpenActivityDrawer}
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

        {/* ================= TAB 2: GENERAL ENQUIRIES ================= */}
        {activeTab === 'enquiries' && (
          <motion.div
            key="detail-enquiries"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="grid grid-cols-1 lg:grid-cols-12 rounded-xl border border-[#e6ecf2] bg-white overflow-hidden min-h-[600px]"
          >
            {/* Left List Pane */}
            <div className="lg:col-span-5 flex flex-col border-b lg:border-b-0 lg:border-r border-[#e6ecf2]">
              {/* Search */}
              <div className="p-4">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a3b8]" />
                  <input
                    type="text"
                    value={enquiryQuery}
                    onChange={(e) => {
                      setEnquiryQuery(e.target.value);
                      setEnquiryPage(1);
                    }}
                    placeholder="Search enquiries..."
                    className="h-10 w-full rounded-full border border-[#d9e2ec] bg-white pl-10 pr-4 text-[13px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#084b9a] focus:outline-none"
                  />
                </div>
              </div>

              {/* Status Underline Tabs */}
              <div className="grid grid-cols-4 border-b border-[#e6ecf2] text-[12.5px]">
                {(
                  [
                    ['all', 'All'],
                    ['new', 'New'],
                    ['in_progress', 'In progress'],
                    ['resolved', 'Resolved'],
                  ] as ['all' | BusinessEnquiryStatus, string][]
                ).map(([val, label]) => {
                  const isActive = enquiryFilter === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setEnquiryFilter(val);
                        setEnquiryPage(1);
                      }}
                      className={`relative flex items-center justify-center gap-1.5 py-2.5 font-medium transition-colors cursor-pointer whitespace-nowrap px-1 ${
                        isActive
                          ? 'bg-[#edf5ff] text-[#084b9a] font-semibold'
                          : 'text-[#475569] hover:text-[#0f172a]'
                      }`}
                    >
                      <span>{label}</span>
                      {val === 'new' && newEnquiriesCount > 0 && (
                        <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#e2e8f0] px-1 text-[10.5px] font-semibold text-[#334155] tabular-nums">
                          {newEnquiriesCount}
                        </span>
                      )}
                      {isActive && (
                        <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#084b9a]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* List Rows */}
              <div className="flex-1 divide-y divide-[#eef2f6] overflow-y-auto">
                {pagedEnquiries.length === 0 ? (
                  <div className="px-5 py-12 text-center text-[13px] text-[#64748b]">
                    No enquiries match this filter.
                  </div>
                ) : (
                  pagedEnquiries.map((item) => {
                    const isSelected = activeEnquiry?.id === item.id;
                    const badge = ENQUIRY_STATUS_STYLE[item.status];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedEnquiryId(item.id)}
                        className={`flex w-full items-start gap-3 px-4 py-4 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#eef6ff] ring-1 ring-inset ring-[#bfdbfe]'
                            : 'bg-white hover:bg-[#f8fafc]'
                        }`}
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eaf3fe] text-[12px] font-semibold text-[#084b9a]">
                          {item.initials}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[13px] font-semibold text-[#0f172a] truncate">
                              {item.senderName}
                            </span>
                            <span className="text-[11px] text-[#64748b] tabular-nums shrink-0">
                              {item.timestamp}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[12.5px] font-medium text-[#1e293b] truncate">
                            {item.subject}
                          </p>
                          <p className="mt-1 text-[12px] leading-snug text-[#64748b] line-clamp-2">
                            {item.preview}
                          </p>
                          <div className="mt-2.5 flex items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${badge.bg} ${badge.text}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${badge.dot}`}
                              />
                              {badge.label}
                            </span>
                            <span className="text-[11.5px] text-[#64748b] truncate">
                              {item.category}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Footer Pagination */}
              <div className="flex items-center justify-between border-t border-[#e6ecf2] bg-white px-4 py-3 text-[12px] text-[#64748b]">
                <span className="tabular-nums">
                  Showing {pagedEnquiries.length} of {filteredEnquiries.length} enquiries
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safeEnquiryPage <= 1}
                    onClick={() => setEnquiryPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-[#e2e8f0] px-2.5 py-1 text-[12px] font-medium text-[#475569] hover:bg-[#f8fafc] disabled:opacity-45 cursor-pointer disabled:cursor-default"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={safeEnquiryPage >= totalEnquiryPages}
                    onClick={() =>
                      setEnquiryPage((p) => Math.min(totalEnquiryPages, p + 1))
                    }
                    className="rounded-lg border border-[#cbd5e1] px-2.5 py-1 text-[12px] font-medium text-[#0f172a] hover:bg-[#f8fafc] disabled:opacity-45 cursor-pointer disabled:cursor-default"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>

            {/* Right Detail Pane */}
            <div className="lg:col-span-7 flex flex-col bg-white p-6">
              {activeEnquiry ? (
                <>
                  {/* Top Bar */}
                  <div className="flex items-center justify-between gap-3">
                    {(() => {
                      const badge = ENQUIRY_STATUS_STYLE[activeEnquiry.status];
                      return (
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${badge.bg} ${badge.text}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${badge.dot}`}
                          />
                          {badge.label}
                        </span>
                      );
                    })()}

                    <div ref={menuRef} className="relative">
                      <button
                        type="button"
                        onClick={() => setMenuOpen((o) => !o)}
                        aria-label="Enquiry actions"
                        className="rounded-lg p-1.5 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a] cursor-pointer"
                      >
                        <MoreHorizontal className="h-5 w-5" />
                      </button>

                      {menuOpen && (
                        <div className="absolute right-0 top-9 z-20 w-[180px] rounded-xl border border-[#e6ecf2] bg-white p-1.5 shadow-lg text-[12.5px]">
                          {(
                            [
                              ['new', 'Mark as New'],
                              ['in_progress', 'Mark as In progress'],
                              ['resolved', 'Mark as Resolved'],
                            ] as [BusinessEnquiryStatus, string][]
                          ).map(([st, lbl]) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => {
                                onUpdateEnquiryStatus(activeEnquiry.id, st);
                                setMenuOpen(false);
                              }}
                              className="flex w-full rounded-lg px-3 py-2 text-left text-[#334155] hover:bg-[#f1f5f9] cursor-pointer"
                            >
                              {lbl}
                            </button>
                          ))}
                          <div className="my-1 border-t border-[#f1f5f9]" />
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteEnquiry(activeEnquiry.id);
                              setMenuOpen(false);
                            }}
                            className="flex w-full rounded-lg px-3 py-2 text-left text-[#dc2626] hover:bg-[#fef2f2] cursor-pointer"
                          >
                            Delete enquiry
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Subject & Reference */}
                  <div className="mt-4 pb-5 border-b border-[#f1f5f9]">
                    <h2 className="text-[20px] font-bold tracking-[-0.015em] text-[#0f172a]">
                      {activeEnquiry.subject}
                    </h2>
                    <p className="mt-1 text-[12px] text-[#64748b] tabular-nums">
                      Enquiry {activeEnquiry.referenceNumber} · {activeEnquiry.receivedMeta}
                    </p>
                  </div>

                  {/* Sender Info */}
                  <div className="flex flex-wrap items-center justify-between gap-3 py-4 border-b border-[#f1f5f9]">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eaf3fe] text-[13px] font-semibold text-[#084b9a]">
                        {activeEnquiry.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold text-[#0f172a] truncate">
                          {activeEnquiry.senderName}
                        </p>
                        <p className="text-[12px] text-[#64748b] truncate tabular-nums">
                          {activeEnquiry.senderEmail} - {activeEnquiry.senderPhone}
                        </p>
                      </div>
                    </div>

                    <a
                      href={`mailto:${activeEnquiry.senderEmail}?subject=${encodeURIComponent(
                        `Re: ${activeEnquiry.subject}`
                      )}`}
                      className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#084b9a] hover:underline whitespace-nowrap"
                    >
                      <Mail className="h-4 w-4" />
                      <span>Email customer</span>
                    </a>
                  </div>

                  {/* Enquiry Type */}
                  <div className="py-4 border-b border-[#f1f5f9]">
                    <p className="text-[11px] font-semibold tracking-[0.05em] text-[#64748b] uppercase">
                      Enquiry type
                    </p>
                    <p className="mt-1.5 text-[13.5px] font-medium text-[#1e293b]">
                      {activeEnquiry.companyName} · {activeEnquiry.category}
                    </p>
                  </div>

                  {/* Message */}
                  <div className="flex-1 py-4">
                    <p className="text-[11px] font-semibold tracking-[0.05em] text-[#64748b] uppercase">
                      Message
                    </p>
                    <p className="mt-2 text-[14px] leading-relaxed text-[#334155]">
                      {activeEnquiry.message}
                    </p>
                  </div>

                  {/* Bottom Actions + Timeline */}
                  <div className="border-t border-[#f1f5f9] pt-5 space-y-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {activeEnquiry.status !== 'resolved' ? (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateEnquiryStatus(activeEnquiry.id, 'resolved')
                          }
                          className="inline-flex items-center gap-2 rounded-lg bg-[#084b9a] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer"
                        >
                          <MessageSquare className="h-4 w-4" />
                          <span>Mark as resolved</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateEnquiryStatus(activeEnquiry.id, 'in_progress')
                          }
                          className="inline-flex items-center gap-2 rounded-lg bg-[#084b9a] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer"
                        >
                          <MessageSquare className="h-4 w-4" />
                          <span>Reopen enquiry</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-3 rounded-xl border border-[#eef2f6] bg-[#f8fafc] px-4 py-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e6f6ea] text-[#16a34a]">
                        <CheckCircle2 className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-[12.5px] font-semibold text-[#1e293b]">
                          Enquiry received
                        </p>
                        <p className="text-[11.5px] text-[#64748b] tabular-nums">
                          {activeEnquiry.receivedMeta} via {activeEnquiry.source}
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-1 items-center justify-center text-[13.5px] text-[#64748b]">
                  Select an enquiry from the list to inspect its details.
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* ================= TAB 3: CUSTOMER REVIEWS ================= */}
        {activeTab === 'reviews' && (
          <motion.div
            key="detail-reviews"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="space-y-5"
          >
            {/* 4 Review KPI Cards */}
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="flex items-center gap-3.5 rounded-xl border border-[#e6ecf2] bg-white px-5 py-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#fef6e7] text-[#d97706]">
                  <Star className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[22px] font-bold leading-tight text-[#0f172a] tabular-nums">
                    {averageRating}
                  </p>
                  <p className="text-[12px] text-[#64748b]">Average Rating</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-xl border border-[#e6ecf2] bg-white px-5 py-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eaf3fe] text-[#084b9a]">
                  <MessageSquare className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[22px] font-bold leading-tight text-[#0f172a] tabular-nums">
                    {totalReviewsCount}
                  </p>
                  <p className="text-[12px] text-[#64748b]">Total Reviews</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-xl border border-[#e6ecf2] bg-white px-5 py-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e8f7ee] text-[#16a34a]">
                  <Award className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[22px] font-bold leading-tight text-[#0f172a] tabular-nums">
                    {fiveStarCount}
                  </p>
                  <p className="text-[12px] text-[#64748b]">5-Star Reviews</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-xl border border-[#e6ecf2] bg-white px-5 py-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#feecef] text-[#e11d48]">
                  <AlertCircle className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[22px] font-bold leading-tight text-[#0f172a] tabular-nums">
                    {pendingReplyCount}
                  </p>
                  <p className="text-[12px] text-[#64748b]">Pending Reply</p>
                </div>
              </div>
            </section>

            {/* Reviews Container */}
            <section className="rounded-xl border border-[#e6ecf2] bg-white p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[18px] font-semibold text-[#0f172a]">
                  Customer Reviews
                </h2>

                <div className="relative">
                  <Filter className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748b]" />
                  <select
                    value={reviewFilter}
                    onChange={(e) => {
                      setReviewFilter(
                        e.target.value as
                          | 'all'
                          | 'awaiting_reply'
                          | 'published'
                          | 'flagged'
                          | '5star'
                      );
                      setReviewPage(1);
                    }}
                    aria-label="Filter customer reviews"
                    className="appearance-none rounded-lg border border-[#e2e8f0] bg-white py-1.5 pl-8 pr-8 text-[12.5px] font-medium text-[#334155] hover:border-[#cbd5e1] focus:border-[#084b9a] focus:outline-none cursor-pointer"
                  >
                    <option value="all">All Reviews</option>
                    <option value="awaiting_reply">Awaiting Reply</option>
                    <option value="published">Published</option>
                    <option value="flagged">Flagged</option>
                    <option value="5star">5-Star Only</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748b]" />
                </div>
              </div>

              {pagedReviews.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#cbd5e1] py-12 text-center text-[13.5px] text-[#64748b]">
                  No reviews match this filter.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {pagedReviews.map((review) => {
                    const badge = REVIEW_STATUS_STYLE[review.status];
                    const isReplying = replyingId === review.id;
                    return (
                      <article
                        key={review.id}
                        className="rounded-xl border border-[#e6ecf2] bg-white p-5 space-y-3"
                      >
                        {/* Header */}
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold text-white"
                              style={{ backgroundColor: review.avatarColor }}
                            >
                              {review.initials}
                            </span>
                            <div>
                              <p className="text-[13.5px] font-semibold text-[#0f172a]">
                                {review.authorName}
                              </p>
                              <div className="mt-0.5 flex items-center gap-2">
                                <span
                                  className="inline-flex items-center gap-0.5"
                                  aria-label={`${review.rating} out of 5 stars`}
                                >
                                  {[1, 2, 3, 4, 5].map((n) => (
                                    <Star
                                      key={n}
                                      className={`h-3.5 w-3.5 ${
                                        n <= review.rating
                                          ? 'fill-[#f59e0b] text-[#f59e0b]'
                                          : 'text-[#e2e8f0]'
                                      }`}
                                    />
                                  ))}
                                </span>
                                <span className="text-[11.5px] text-[#64748b]">
                                  {review.dateLabel}
                                </span>
                              </div>
                            </div>
                          </div>

                          <span
                            className={`rounded-md px-2.5 py-1 text-[11.5px] font-semibold ${badge.bg} ${badge.text}`}
                          >
                            {badge.label}
                          </span>
                        </div>

                        {/* Comment */}
                        <p className="text-[13.5px] leading-relaxed text-[#1e293b]">
                          {review.comment}
                        </p>

                        {/* Existing Reply */}
                        {review.reply && (
                          <div className="rounded-lg border border-[#e3edf7] bg-[#f5f9fe] px-4 py-3">
                            <p className="text-[12px] font-semibold text-[#084b9a]">
                              Your Reply
                            </p>
                            <p className="mt-1 text-[13px] leading-relaxed text-[#475569]">
                              {review.reply}
                            </p>
                          </div>
                        )}

                        {/* Inline Reply Composer */}
                        {isReplying && (
                          <div className="space-y-2.5 pt-1">
                            <textarea
                              rows={3}
                              value={replyDraft}
                              onChange={(e) => setReplyDraft(e.target.value)}
                              placeholder="Write a professional reply..."
                              autoFocus
                              className="w-full rounded-lg border border-[#cbd5e1] px-3.5 py-2.5 text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#0088cc] focus:outline-none focus:ring-2 focus:ring-[#0088cc]/15"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  if (!replyDraft.trim()) return;
                                  onPostReply(review.id, replyDraft.trim());
                                  setReplyDraft('');
                                  setReplyingId(null);
                                }}
                                className="rounded-lg bg-[#0082c8] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#006eab] transition-colors cursor-pointer"
                              >
                                Post Reply
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setReplyDraft('');
                                  setReplyingId(null);
                                }}
                                className="rounded-lg border border-[#e2e8f0] bg-white px-4 py-2 text-[12.5px] font-medium text-[#334155] hover:bg-[#f8fafc] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Footer Buttons */}
                        {!isReplying && (
                          <div className="flex items-center gap-3 pt-1">
                            {!review.reply && (
                              <button
                                type="button"
                                onClick={() => {
                                  setReplyingId(review.id);
                                  setReplyDraft('');
                                }}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#f0f7ff] px-3 py-1.5 text-[12px] font-semibold text-[#084b9a] hover:bg-[#e1efff] transition-colors cursor-pointer"
                              >
                                <Send className="h-3.5 w-3.5" />
                                <span>Reply</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onToggleFlagReview(review.id)}
                              className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                                review.status === 'flagged'
                                  ? 'text-[#dc2626] hover:bg-[#fef2f2]'
                                  : 'text-[#64748b] hover:bg-[#f8fafc] hover:text-[#0f172a]'
                              }`}
                            >
                              <Flag className="h-3.5 w-3.5" />
                              <span>
                                {review.status === 'flagged' ? 'Unflag' : 'Report'}
                              </span>
                            </button>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Bottom Pagination */}
              <div className="flex items-center justify-between pt-3 border-t border-[#f1f5f9] text-[12.5px] text-[#64748b]">
                <span className="tabular-nums">
                  Showing {pagedReviews.length} of {filteredReviews.length} reviews
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safeReviewPage <= 1}
                    onClick={() => setReviewPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#475569] hover:bg-[#f8fafc] disabled:opacity-45 cursor-pointer disabled:cursor-default"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={safeReviewPage >= totalReviewPages}
                    onClick={() =>
                      setReviewPage((p) => Math.min(totalReviewPages, p + 1))
                    }
                    className="rounded-lg bg-[#084b9a] px-4 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#00357c] disabled:opacity-45 cursor-pointer disabled:cursor-default"
                  >
                    Next
                  </button>
                </div>
              </div>
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
