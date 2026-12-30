'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  Search,
  Bell,
  ChevronDown,
  Menu,
  Store,
  MessageSquare,
  Settings,
  CreditCard,
  LogOut,
  Check,
} from 'lucide-react';
import {
  Business,
  Enquiry,
  NavSection,
  NotificationItem,
  WorkspaceSettings,
} from '@/lib/data/types';

interface TopBarProps {
  activeSection: NavSection;
  globalQuery: string;
  onGlobalQueryChange: (q: string) => void;
  businesses: Business[];
  enquiries: Enquiry[];
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onSelectBusiness: (id: string) => void;
  onSelectSection: (section: NavSection) => void;
  onLogout: () => void;
  onOpenMobileMenu: () => void;
  settings: WorkspaceSettings;
  activeBusinessName?: string | null;
  onBackToBusinesses?: () => void;
  breadcrumbSubLabel?: string | null;
  onBackFromSubLabel?: () => void;
}

const SECTION_LABELS: Record<NavSection, string> = {
  overview: 'Overview',
  businesses: 'My Businesses',
  enquiries: 'Enquiries',
  billing: 'Subscription & Billing',
  help: 'Help & Support',
  settings: 'Profile & Settings',
};

export default function TopBar({
  activeSection,
  globalQuery,
  onGlobalQueryChange,
  businesses,
  enquiries,
  notifications,
  onMarkAllRead,
  onSelectBusiness,
  onSelectSection,
  onLogout,
  onOpenMobileMenu,
  settings,
  activeBusinessName,
  onBackToBusinesses,
  breadcrumbSubLabel,
  onBackFromSubLabel,
}: TopBarProps) {
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const trimmed = globalQuery.trim().toLowerCase();
  const matchedBusinesses = trimmed
    ? businesses.filter(
        (b) =>
          b.name.toLowerCase().includes(trimmed) ||
          b.category.toLowerCase().includes(trimmed) ||
          b.location.toLowerCase().includes(trimmed)
      )
    : [];
  const matchedEnquiries = trimmed
    ? enquiries.filter(
        (e) =>
          e.customerName.toLowerCase().includes(trimmed) ||
          e.subject.toLowerCase().includes(trimmed) ||
          e.businessName.toLowerCase().includes(trimmed)
      )
    : [];

  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between gap-4 bg-white px-4 sm:px-6 lg:px-8 border-b border-[#e6ecf2]">
      {/* Zone 1: Mobile menu button + Breadcrumb */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] whitespace-nowrap min-w-0">
          <button
            type="button"
            onClick={() => onSelectSection('overview')}
            className=" hidden md:flex text-[#64748b] hover:text-[#0f172a] transition-colors cursor-pointer"
          >
            Workspace
          </button>
          <span className=" hidden md:flex text-[#cbd5e1]" aria-hidden="true">
            /
          </span>
          {activeBusinessName ? (
            <>
              <button
                type="button"
                onClick={onBackToBusinesses}
                className="text-[#64748b] hidden md:flex hover:text-[#0f172a] transition-colors cursor-pointer"
              >
                My Businesses
              </button>
              <span className="text-[#cbd5e1] hidden md:flex" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[#00aeef] truncate max-w-[160px] sm:max-w-[260px]">
                {activeBusinessName}
              </span>
            </>
          ) : breadcrumbSubLabel ? (
            <>
              <button
                type="button"
                onClick={onBackFromSubLabel}
                className="text-[#64748b] hover:text-[#0f172a] transition-colors cursor-pointer"
              >
                {SECTION_LABELS[activeSection]}
              </button>
              <span className="text-[#cbd5e1]" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[#00aeef]">
                {breadcrumbSubLabel}
              </span>
            </>
          ) : (
            <span className="font-semibold text-[#00aeef]">
              {SECTION_LABELS[activeSection]}
            </span>
          )}
        </nav>
      </div>

      {/* Zone 2: Global Search Bar (hidden on Businesses, Enquiries, Billing, Settings and sub-pages) */}
      {activeSection !== 'businesses' &&
        activeSection !== 'enquiries' &&
        activeSection !== 'billing' &&
        activeSection !== 'settings' &&
        !activeBusinessName &&
        !breadcrumbSubLabel && (
        <div
          ref={searchRef}
          className="relative hidden md:block w-full max-w-[380px] lg:max-w-[420px]"
        >
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#00aeef]" />
          <input
            type="text"
            value={globalQuery}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => onGlobalQueryChange(e.target.value)}
            placeholder="Search"
            aria-label="Search workspace"
            className="h-10 w-full rounded-full border border-[#d6e4f2] bg-[#f8fbff] pl-10 pr-4 text-[13.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#00aeef] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00aeef]/15 transition-colors"
          />
        </div>

        {searchFocused && trimmed.length > 0 && (
          <div className="absolute left-0 right-0 top-12 z-40 rounded-xl border border-[#e6ecf2] bg-white p-2 shadow-lg">
            {matchedBusinesses.length === 0 && matchedEnquiries.length === 0 ? (
              <p className="px-3 py-4 text-center text-[13px] text-[#64748b]">
                No matches for &ldquo;{globalQuery}&rdquo;
              </p>
            ) : (
              <div className="space-y-2">
                {matchedBusinesses.length > 0 && (
                  <div>
                    <p className="px-2.5 py-1 text-[11px] font-semibold text-[#64748b]">
                      Businesses
                    </p>
                    {matchedBusinesses.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          onSelectBusiness(b.id);
                          setSearchFocused(false);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] hover:bg-[#f1f5f9] transition-colors cursor-pointer"
                      >
                        <Store className="h-4 w-4 shrink-0 text-[#084b9a]" />
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-[#0f172a] truncate">
                            {b.name}
                          </p>
                          <p className="text-[11.5px] text-[#64748b] truncate">
                            {b.category} · {b.location}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {matchedEnquiries.length > 0 && (
                  <div>
                    <p className="px-2.5 py-1 text-[11px] font-semibold text-[#64748b]">
                      Enquiries
                    </p>
                    {matchedEnquiries.map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        onClick={() => {
                          onSelectSection('enquiries');
                          setSearchFocused(false);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] hover:bg-[#f1f5f9] transition-colors cursor-pointer"
                      >
                        <MessageSquare className="h-4 w-4 shrink-0 text-[#00aeef]" />
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-[#0f172a] truncate">
                            {e.customerName}
                          </p>
                          <p className="text-[11.5px] text-[#64748b] truncate">
                            {e.subject}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      )}

      {/* Zone 3: Notifications + User Profile */}
      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-[#334155] hover:bg-[#f1f5f9] transition-colors cursor-pointer"
          >
            <Bell className="h-[19px] w-[19px]" />
            {unreadNotifs > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#ef4444] ring-2 ring-white" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-11 z-40 w-[310px] rounded-xl border border-[#e6ecf2] bg-white shadow-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#e6ecf2]">
                <span className="text-[13.5px] font-semibold text-[#0f172a]">
                  Notifications
                </span>
                {unreadNotifs > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#084b9a] hover:underline cursor-pointer"
                  >
                    <Check className="h-3 w-3" />
                    Mark all read
                  </button>
                )}
              </div>
              <div className="divide-y divide-[#f1f5f9] max-h-[300px] overflow-y-auto">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`px-4 py-3 ${n.read ? 'bg-white' : 'bg-[#f4f9ff]'}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[13px] font-semibold text-[#0f172a]">
                        {n.title}
                      </p>
                      <span className="text-[11px] text-[#64748b] shrink-0 tabular-nums">
                        {n.time}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] leading-snug text-[#64748b]">
                      {n.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile Menu */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 hover:bg-[#f1f5f9] transition-colors cursor-pointer"
          >
            <div className="relative h-8 w-8 overflow-hidden rounded-full bg-slate-200 ring-1 ring-[#e6ecf2]">
              {settings.avatarUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={settings.avatarUrl}
                  alt={settings.studioName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Image
                  src="/images/avatar-user.jpg"
                  alt={settings.studioName}
                  fill
                  sizes="32px"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              )}
            </div>
            <span className="hidden sm:inline text-[13.5px] font-medium text-[#1e293b] whitespace-nowrap">
              {settings.studioName}
            </span>
            <ChevronDown className="hidden sm:block h-4 w-4 text-[#64748b]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-11 z-40 w-[220px] rounded-xl border border-[#e6ecf2] bg-white p-1.5 shadow-lg">
              <div className="px-3 py-2 border-b border-[#f1f5f9] mb-1">
                <p className="text-[13px] font-semibold text-[#0f172a]">
                  {settings.ownerFirstName} · {settings.studioName}
                </p>
                <p className="text-[11.5px] text-[#64748b] truncate">
                  {settings.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectSection('settings');
                  setProfileOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-[#334155] hover:bg-[#f1f5f9] transition-colors cursor-pointer"
              >
                <Settings className="h-4 w-4 text-[#64748b]" />
                Profile &amp; Settings
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectSection('billing');
                  setProfileOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-[#334155] hover:bg-[#f1f5f9] transition-colors cursor-pointer"
              >
                <CreditCard className="h-4 w-4 text-[#64748b]" />
                Subscription & Billing
              </button>
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  setProfileOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-[#dc2626] hover:bg-[#fef2f2] transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
