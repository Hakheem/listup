'use client';

import React from 'react';
import Image from 'next/image';
import {
  Home,
  Store,
  MessageSquareText,
  CreditCard,
  HelpCircle,
  Settings,
  LogOut,
  Sparkles,
  ArrowRight,
  X,
} from 'lucide-react';
import { NavSection } from '@/lib/data/types';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  businessCount: number;
  unreadEnquiriesCount: number;
  onRequestServices: () => void;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function Sidebar({
  activeSection,
  onSelectSection,
  businessCount,
  unreadEnquiriesCount,
  onRequestServices,
  onLogout,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const workspaceItems: {
    id: NavSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[] = [
    { id: 'overview', label: 'Overview', icon: Home },
    {
      id: 'businesses',
      label: 'My Businesses',
      icon: Store,
      count: businessCount,
    },
    {
      id: 'enquiries',
      label: 'Enquiries',
      icon: MessageSquareText,
      count: unreadEnquiriesCount,
    },
    { id: 'billing', label: 'Subscription & Billing', icon: CreditCard },
    { id: 'help', label: 'Help & Support', icon: HelpCircle },
  ];

  const handleNav = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-[#e6ecf2]">
      {/* Brand Lockup */}
      <div className="flex h-16 shrink-0 items-center justify-between px-5 border-b border-[#e6ecf2]">
        <button
          type="button"
          onClick={() => handleNav('overview')}
          className="flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00449e] rounded-md"
        >
          <div className="relative h-7 w-10 shrink-0">
            <Image
              src="/images/biznamtaani-mark.png"
              alt="BiznaMtaani handshake logo"
              fill
              sizes="40px"
              referrerPolicy="no-referrer"
              className="object-contain"
              priority
            />
          </div>
          <span className="text-[19px] font-bold tracking-[-0.02em] text-[#00449e] whitespace-nowrap">
            BiznaMtaani.
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Groups */}
      <div className="flex flex-1 flex-col justify-between overflow-y-auto px-3 py-5">
        <div className="space-y-6">
          {/* WORKSPACE */}
          <div>
            <p className="px-3 mb-2 text-[11px] font-semibold tracking-[0.06em] text-[#64748b]">
              WORKSPACE
            </p>
            <nav className="space-y-0.5" aria-label="Workspace navigation">
              {workspaceItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-[13.5px] transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-[#ebf4ff] font-semibold text-[#084b9a]'
                        : 'font-medium text-[#475569] hover:bg-[#f4f7fb] hover:text-[#0f172a]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`h-[17px] w-[17px] shrink-0 ${
                          isActive ? 'text-[#084b9a]' : 'text-[#64748b]'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.count === 'number' && (
                      <span
                        className={`inline-flex h-5 min-w-[22px] items-center justify-center rounded-md px-1.5 text-[11.5px] tabular-nums shrink-0 ${
                          isActive
                            ? 'bg-white text-[#084b9a] font-semibold border border-[#d9e7f5]'
                            : item.count > 0
                            ? 'bg-[#f4f6f9] text-[#64748b] font-medium'
                            : 'text-[#94a3b8]'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* ACCOUNT */}
          <div className="border-t border-[#f1f5f9] pt-5">
            <p className="px-3 mb-2 text-[11px] font-semibold tracking-[0.06em] text-[#64748b]">
              ACCOUNT
            </p>
            <nav className="space-y-0.5" aria-label="Account navigation">
              <button
                type="button"
                onClick={() => handleNav('settings')}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13.5px] transition-colors cursor-pointer whitespace-nowrap ${
                  activeSection === 'settings'
                    ? 'bg-[#ebf4ff] font-semibold text-[#084b9a]'
                    : 'font-medium text-[#475569] hover:bg-[#f4f7fb] hover:text-[#0f172a]'
                }`}
              >
                <Settings
                  className={`h-[17px] w-[17px] shrink-0 ${
                    activeSection === 'settings'
                      ? 'text-[#084b9a]'
                      : 'text-[#64748b]'
                  }`}
                />
                <span>Profile &amp; Settings</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onCloseMobile();
                  onLogout();
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13.5px] font-medium text-[#475569] hover:bg-[#fef2f2] hover:text-[#dc2626] transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="h-[17px] w-[17px] shrink-0 text-[#64748b]" />
                <span>Logout</span>
              </button>
            </nav>
          </div>
        </div>

        {/* Bottom Green Promo Card */}
        <div className="mt-6 rounded-2xl bg-[#eaf5eb] border border-[#d7ebd9] p-4">
          <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white border border-[#dcebdd] text-[#4b6b50]">
            <Sparkles className="h-4 w-4" />
          </div>
          <h3 className="text-[14px] font-semibold leading-snug text-[#1e293b]">
            A little boost. A big impact.
          </h3>
          <p className="mt-1.5 text-[12px] leading-relaxed text-[#4f6253]">
            Get the advantage to grow your business online.
          </p>
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onRequestServices();
            }}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white border border-[#d7e5d9] px-3.5 py-2 text-[12.5px] font-semibold text-[#1e293b] hover:bg-[#f8fcf8] hover:border-[#b7d3ba] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Request services</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-[248px]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close overlay"
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-[264px] max-w-[85vw]">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
