'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Store,
  Globe,
  MessageSquare,
  TrendingUp,
  ArrowRight,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Info,
} from 'lucide-react';
import type { DashboardInitialData } from '@/app/actions/dashboard';
import {
  ActivityItem,
  BusinessStatus,
  TimeRange,
} from '@/lib/data/types';
import { computeReadiness } from '@/lib/data/data';
import { useBusinessWorkspace } from './BusinessShell';
import BusinessCard from './BusinessCard';
import PerformanceChart from './PerformanceChart';

export default function BusinessOverviewClient({
  initialData,
}: {
  initialData: DashboardInitialData;
}) {
  const router = useRouter();
  const { openReadinessDrawer, openActivityDrawer } = useBusinessWorkspace();

  const { businesses, activities, settings } = initialData;

  const [statusFilter, setStatusFilter] = useState<'all' | BusinessStatus>('all');
  const [businessQuery, setBusinessQuery] = useState('');
  const [chartRange, setChartRange] = useState<TimeRange>('30d');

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
    <div className="space-y-6">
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
            <Link
              href="/business/billing"
              className="font-medium text-[#0096e6] hover:underline cursor-pointer"
            >
              {settings.plan}
            </Link>
          </div>

          <Link
            href="/business/businesses/new"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#00449e] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>List Your Business</span>
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards — horizontal scroll with ~1/3 next-card peek on phones */}
      <section
        aria-label="Workspace metrics"
        className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 xl:grid-cols-4 sm:gap-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {/* Card 1 */}
        <button
          type="button"
          onClick={() => router.push('/business/businesses')}
          className="shrink-0 snap-start w-[72%] sm:w-auto text-left rounded-xl border border-[#e6ecf2] bg-white p-5 transition-colors hover:border-[#cbd5e1] cursor-pointer"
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
        <div className="shrink-0 snap-start w-[72%] sm:w-auto rounded-xl border border-[#e6ecf2] bg-white p-5">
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
          onClick={() => router.push('/business/enquiries')}
          className="shrink-0 snap-start w-[72%] sm:w-auto text-left rounded-xl border border-[#e6ecf2] bg-white p-5 transition-colors hover:border-[#cbd5e1] cursor-pointer"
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
          onClick={openReadinessDrawer}
          className="shrink-0 snap-start w-[72%] sm:w-auto text-left rounded-xl border border-[#e6ecf2] bg-white p-5 transition-colors hover:border-[#cbd5e1] cursor-pointer"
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
          onClick={openReadinessDrawer}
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

          <Link
            href="/business/businesses"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#084b9a] hover:text-[#00357c] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>View all businesses</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Filter Tabs + Search Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex w-full md:w-auto max-w-full overflow-x-auto flex-nowrap items-center gap-1 rounded-full border border-[#6cc4ec] bg-white p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
                className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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
                onView={(b) => router.push(`/business/businesses/${b.id}`)}
              />
            ))}
          </div>
        )}

        {/* Add another business horizontal strip */}
        <Link
          href="/business/businesses/new"
          className="flex w-full flex-wrap items-center justify-center gap-2 rounded-xl border border-[#e6ecf2] bg-white px-4 py-3.5 text-[13.5px] hover:border-[#084b9a]/40 hover:bg-[#f8fbff] transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4 text-[#084b9a] stroke-[2.5]" />
          <span className="font-semibold text-[#084b9a]">
            Add another business
          </span>
          <span className="text-[#64748b]">
            One account. Endless possibilities.
          </span>
        </Link>
      </section>

      {/* Bottom Split Section: Performance Chart + Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 min-w-0">
          <PerformanceChart
            range={chartRange}
            onRangeChange={setChartRange}
            totalViews={totalViews}
            totalEnquiries={totalEnquiries}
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
              onClick={openActivityDrawer}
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
                onClick={openActivityDrawer}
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
    </div>
  );
}
