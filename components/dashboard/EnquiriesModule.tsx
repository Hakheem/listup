'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Mail,
  MoreHorizontal,
  MessageSquare,
  CheckCircle2,
  Store,
  ArrowUpRight,
  ChevronDown,
} from 'lucide-react';
import {
  Business,
  BusinessEnquiry,
  BusinessEnquiryStatus,
} from '@/lib/data/types';

interface EnquiriesModuleProps {
  enquiries: BusinessEnquiry[];
  businesses: Business[];
  onUpdateStatus: (id: string, status: BusinessEnquiryStatus) => void;
  onDelete: (id: string) => void;
  onOpenBusiness: (businessId: string) => void;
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

const BUSINESS_TAG_PALETTES = [
  'bg-[#ecfdf5] text-[#047857] border-[#a7f3d0]',
  'bg-[#fff7ed] text-[#c2410c] border-[#fed7aa]',
  'bg-[#eef2ff] text-[#4338ca] border-[#c7d2fe]',
  'bg-[#f0f9ff] text-[#0369a1] border-[#bae6fd]',
  'bg-[#fdf2f8] text-[#be185d] border-[#fbcfe8]',
];

export default function EnquiriesModule({
  enquiries,
  businesses,
  onUpdateStatus,
  onDelete,
  onOpenBusiness,
}: EnquiriesModuleProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BusinessEnquiryStatus>('all');
  const [businessFilter, setBusinessFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string>(enquiries[0]?.id || '');
  const [page, setPage] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const PER_PAGE = 4;

  const businessMap = useMemo(() => {
    const map = new Map<string, { business: Business; badgeClass: string }>();
    businesses.forEach((biz, idx) => {
      map.set(biz.id, {
        business: biz,
        badgeClass: BUSINESS_TAG_PALETTES[idx % BUSINESS_TAG_PALETTES.length],
      });
    });
    return map;
  }, [businesses]);

  const getBusinessMeta = (businessId: string, fallbackName: string) => {
    const found = businessMap.get(businessId);
    if (found) {
      return {
        name: found.business.name,
        badgeClass: found.badgeClass,
        exists: true,
      };
    }
    return {
      name: fallbackName,
      badgeClass: 'bg-[#f1f5f9] text-[#475569] border-[#cbd5e1]',
      exists: false,
    };
  };

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const scopedEnquiries = useMemo(() => {
    if (businessFilter === 'all') return enquiries;
    return enquiries.filter((e) => e.businessId === businessFilter);
  }, [enquiries, businessFilter]);

  const newCount = useMemo(
    () => scopedEnquiries.filter((e) => e.status === 'new').length,
    [scopedEnquiries]
  );

  const filteredEnquiries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scopedEnquiries.filter((item) => {
      const matchStatus = statusFilter === 'all' || item.status === statusFilter;
      const bizName = getBusinessMeta(item.businessId, item.companyName).name;
      const matchQuery =
        !q ||
        item.senderName.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        bizName.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopedEnquiries, statusFilter, query, businessMap]);

  const totalPages = Math.max(1, Math.ceil(filteredEnquiries.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pagedEnquiries = filteredEnquiries.slice(
    (safePage - 1) * PER_PAGE,
    safePage * PER_PAGE
  );

  const activeEnquiry =
    filteredEnquiries.find((e) => e.id === selectedId) ||
    pagedEnquiries[0] ||
    filteredEnquiries[0] ||
    null;

  const activeBusinessMeta = activeEnquiry
    ? getBusinessMeta(activeEnquiry.businessId, activeEnquiry.companyName)
    : null;

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[21px] sm:text-[23px] font-semibold tracking-[-0.02em] text-[#0f172a]">
            Enquiries
          </h1>
          <p className="mt-0.5 text-[13px] text-[#475569]">
            View requests from customers across all your listed businesses
          </p>
        </div>

        {/* Business Filter Dropdown */}
        <div className="relative w-full sm:w-auto sm:min-w-[230px]">
          <Store className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#084b9a]" />
          <select
            value={businessFilter}
            onChange={(e) => {
              setBusinessFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter enquiries by business"
            className="h-10 w-full appearance-none rounded-full border border-[#cbd5e1] bg-white pl-10 pr-9 text-[13px] font-medium text-[#0f172a] focus:border-[#084b9a] focus:outline-none cursor-pointer"
          >
            <option value="all">
              All businesses ({enquiries.length})
            </option>
            {businesses.map((biz) => {
              const count = enquiries.filter((e) => e.businessId === biz.id).length;
              return (
                <option key={biz.id} value={biz.id}>
                  {biz.name} ({count})
                </option>
              );
            })}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
        </div>
      </div>

      {/* Split Master-Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-xl border border-[#e6ecf2] bg-white overflow-hidden min-h-[600px]">
        {/* Left List Pane */}
        <div className="lg:col-span-5 flex flex-col border-b lg:border-b-0 lg:border-r border-[#e6ecf2]">
          {/* Search Input */}
          <div className="p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a3b8]" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search enquiries or businesses..."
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
              const isActive = statusFilter === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setStatusFilter(val);
                    setPage(1);
                  }}
                  className={`relative flex items-center justify-center gap-1.5 py-2.5 font-medium transition-colors cursor-pointer whitespace-nowrap px-1 ${
                    isActive
                      ? 'bg-[#edf5ff] text-[#084b9a] font-semibold'
                      : 'text-[#475569] hover:text-[#0f172a]'
                  }`}
                >
                  <span>{label}</span>
                  {val === 'new' && newCount > 0 && (
                    <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#e2e8f0] px-1 text-[10.5px] font-semibold text-[#334155] tabular-nums">
                      {newCount}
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
                const bizMeta = getBusinessMeta(item.businessId, item.companyName);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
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

                      {/* Highlighted source business tag */}
                      <div className="mt-1">
                        <span
                          className={`inline-flex max-w-full items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10.5px] font-semibold ${bizMeta.badgeClass}`}
                        >
                          <Store className="h-3 w-3 shrink-0" />
                          <span className="truncate">{bizMeta.name}</span>
                        </span>
                      </div>

                      <p className="mt-1.5 text-[12.5px] font-medium text-[#1e293b] truncate">
                        {item.subject}
                      </p>
                      <p className="mt-0.5 text-[12px] leading-snug text-[#64748b] line-clamp-2">
                        {item.preview}
                      </p>

                      <div className="mt-2.5 flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${badge.bg} ${badge.text}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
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
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-[#e2e8f0] px-2.5 py-1 text-[12px] font-medium text-[#475569] hover:bg-[#f8fafc] disabled:opacity-45 cursor-pointer disabled:cursor-default"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-lg border border-[#cbd5e1] px-2.5 py-1 text-[12px] font-medium text-[#0f172a] hover:bg-[#f8fafc] disabled:opacity-45 cursor-pointer disabled:cursor-default"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {/* Right Detail Pane */}
        <div className="lg:col-span-7 flex flex-col bg-white p-6">
          {activeEnquiry && activeBusinessMeta ? (
            <>
              {/* Top Status + Source Business + Actions Menu */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {(() => {
                    const badge = ENQUIRY_STATUS_STYLE[activeEnquiry.status];
                    return (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${badge.bg} ${badge.text}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                        {badge.label}
                      </span>
                    );
                  })()}

                  <button
                    type="button"
                    disabled={!activeBusinessMeta.exists}
                    onClick={() => {
                      if (activeBusinessMeta.exists) {
                        onOpenBusiness(activeEnquiry.businessId);
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11.5px] font-semibold transition-opacity ${activeBusinessMeta.badgeClass} ${
                      activeBusinessMeta.exists ? 'hover:opacity-85 cursor-pointer' : ''
                    }`}
                  >
                    <Store className="h-3.5 w-3.5 shrink-0" />
                    <span>{activeBusinessMeta.name}</span>
                    {activeBusinessMeta.exists && (
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-75" />
                    )}
                  </button>
                </div>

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
                            onUpdateStatus(activeEnquiry.id, st);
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
                          onDelete(activeEnquiry.id);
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

              {/* Business & Enquiry Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-b border-[#f1f5f9]">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.05em] text-[#64748b] uppercase">
                    Business listing
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="text-[13.5px] font-semibold text-[#0f172a]">
                      {activeBusinessMeta.name}
                    </span>
                    {activeBusinessMeta.exists && (
                      <button
                        type="button"
                        onClick={() => onOpenBusiness(activeEnquiry.businessId)}
                        className="inline-flex items-center gap-0.5 text-[12px] font-medium text-[#084b9a] hover:underline cursor-pointer"
                      >
                        <span>View</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-semibold tracking-[0.05em] text-[#64748b] uppercase">
                    Enquiry type
                  </p>
                  <p className="mt-1.5 text-[13.5px] font-medium text-[#1e293b]">
                    {activeEnquiry.companyName} · {activeEnquiry.category}
                  </p>
                </div>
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
                      onClick={() => onUpdateStatus(activeEnquiry.id, 'resolved')}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#084b9a] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer"
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span>Mark as resolved</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateStatus(activeEnquiry.id, 'in_progress')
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
                  <div className="min-w-0">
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
            <div className="flex flex-1 items-center justify-center p-10 text-center text-[13.5px] text-[#64748b]">
              Select an enquiry to view its details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
