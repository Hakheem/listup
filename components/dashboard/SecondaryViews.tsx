'use client';

import React, { useState } from 'react';
import {
  Plus,
  Search,
  Send,
  Check,
  ChevronDown,
  CreditCard,
  Mail,
} from 'lucide-react';
import {
  Business,
  BusinessStatus,
  Enquiry,
  WorkspaceSettings,
} from '@/lib/data/types';
import {
  BILLING_HISTORY,
  SUPPORT_FAQS,
} from '@/lib/data/data';
import BusinessCard from './BusinessCard';

/* ---------------- My Businesses Directory ---------------- */
export function BusinessesView({
  businesses,
  onAddBusiness,
  onSelectBusiness,
}: {
  businesses: Business[];
  onAddBusiness: () => void;
  onSelectBusiness: (b: Business) => void;
}) {
  const [filter, setFilter] = useState<'all' | BusinessStatus>('all');
  const [query, setQuery] = useState('');

  const filtered = businesses.filter((b) => {
    const matchStatus = filter === 'all' || b.status === filter;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      b.name.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q) ||
      b.location.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-[20px] font-semibold tracking-[-0.015em] text-[#0f172a]">
              My businesses
            </h1>
            <span className="inline-flex h-6 min-w-[26px] items-center justify-center rounded-md bg-[#edf2f7] px-1.5 text-[12px] font-semibold text-[#475569] tabular-nums">
              {businesses.length}
            </span>
          </div>
          <p className="mt-0.5 text-[13px] text-[#475569]">
            Manage your businesses
          </p>
        </div>

        <button
          type="button"
          onClick={onAddBusiness}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#00449e] px-5 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4 stroke-[2.4]" />
          <span>List Your Business</span>
        </button>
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
              onClick={() => setFilter(val)}
              className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filter === val
                  ? 'bg-[#084b9a] text-white'
                  : 'text-[#084b9a] hover:bg-[#ebf4ff]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-[270px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for your business..."
            aria-label="Search for your business"
            className="h-10 w-full rounded-full border border-[#e2e8f0] bg-white pl-10 pr-4 text-[13px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00aeef] focus:outline-none focus:ring-2 focus:ring-[#00aeef]/15"
          />
        </div>
      </div>

      {/* Business Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#cbd5e1] bg-white p-12 text-center">
          <p className="text-[15px] font-semibold text-[#0f172a]">
            No matching businesses found
          </p>
          <p className="mt-1 text-[13px] text-[#64748b]">
            Try changing your filter or add a new listing to your workspace.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setQuery('');
            }}
            className="mt-4 rounded-lg border border-[#d6dfe8] px-4 py-2 text-[13px] font-medium text-[#084b9a] hover:bg-[#f4f9ff] cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((biz) => (
            <BusinessCard
              key={biz.id}
              business={biz}
              onView={onSelectBusiness}
            />
          ))}
        </div>
      )}

      {/* Full-Width Add Another Business Strip */}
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
    </div>
  );
}

/* ---------------- Customer Enquiries Inbox ---------------- */
export function EnquiriesView({
  enquiries,
  onSelectEnquiry,
  onReply,
}: {
  enquiries: Enquiry[];
  onSelectEnquiry: (id: string) => void;
  onReply: (id: string, text: string) => void;
}) {
  const [selectedId, setSelectedId] = useState(enquiries[0]?.id || '');
  const [draft, setDraft] = useState('');

  const active =
    enquiries.find((e) => e.id === selectedId) || enquiries[0] || null;

  const handleOpen = (id: string) => {
    setSelectedId(id);
    onSelectEnquiry(id);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !draft.trim()) return;
    onReply(active.id, draft.trim());
    setDraft('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-[#0f172a]">
          Customer enquiries
        </h1>
        <p className="mt-1 text-[13.5px] text-[#64748b]">
          Respond quickly to booking requests and questions across all your listings.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-xl border border-[#e6ecf2] bg-white overflow-hidden min-h-[520px]">
        {/* Thread list */}
        <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[#e6ecf2] divide-y divide-[#f1f5f9] overflow-y-auto max-h-[560px]">
          {enquiries.map((item) => {
            const isSelected = active?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleOpen(item.id)}
                className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#ebf4ff]'
                    : item.unread
                    ? 'bg-[#f8fbff] hover:bg-[#f1f6fc]'
                    : 'bg-white hover:bg-[#f8fafc]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 min-w-0">
                    {item.unread && (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[#00aeef]" />
                    )}
                    <span className="font-semibold text-[13.5px] text-[#0f172a] truncate">
                      {item.customerName}
                    </span>
                  </span>
                  <span className="text-[11.5px] text-[#64748b] tabular-nums shrink-0">
                    {item.time}
                  </span>
                </div>
                <p className="mt-0.5 text-[12px] font-medium text-[#084b9a] truncate">
                  {item.businessName} · {item.subject}
                </p>
                <p className="mt-1 text-[12.5px] text-[#64748b] line-clamp-1">
                  {item.preview}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active conversation */}
        <div className="lg:col-span-7 flex flex-col">
          {active ? (
            <>
              <div className="border-b border-[#e6ecf2] px-6 py-4">
                <p className="text-[15px] font-semibold text-[#0f172a]">
                  {active.subject}
                </p>
                <p className="mt-0.5 text-[12.5px] text-[#64748b]">
                  {active.customerName} · {active.customerEmail} ·{' '}
                  <span className="text-[#084b9a] font-medium">
                    {active.businessName}
                  </span>
                </p>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 bg-[#f9fbfd]">
                {active.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.sender === 'owner' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[82%] rounded-xl px-4 py-2.5 text-[13.5px] leading-relaxed ${
                        msg.sender === 'owner'
                          ? 'bg-[#084b9a] text-white'
                          : 'border border-[#e6ecf2] bg-white text-[#1e293b]'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="mt-1 text-[11px] text-[#94a3b8] tabular-nums">
                      {msg.time}
                    </span>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSend}
                className="flex items-center gap-2 border-t border-[#e6ecf2] bg-white px-5 py-3.5"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Reply to ${active.customerName}...`}
                  className="h-10 flex-1 rounded-lg border border-[#d6dfe8] px-3.5 text-[13.5px] focus:border-[#084b9a] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#00449e] px-4 text-[13px] font-semibold text-white hover:bg-[#00357c] cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-10 text-center text-[#64748b]">
              Select an enquiry to view the conversation.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Subscription & Billing ---------------- */
export function BillingView({
  currentPlan,
  onSelectPlan,
}: {
  currentPlan: string;
  onSelectPlan: (planName: string) => void;
}) {
  const plans = [
    {
      name: 'Free trial',
      audience: 'For getting started',
      price: 'KES 0',
      cadence: '14 days remaining',
      features: [
        'Up to 3 business listings',
        'Basic profile views chart',
        'Customer enquiry inbox',
      ],
    },
    {
      name: 'Growth',
      audience: 'For growing local brands',
      price: 'KES 2,400',
      cadence: 'per month',
      recommended: true,
      features: [
        'Up to 10 business listings',
        'Priority approval & search placement',
        '90-day performance analytics',
        'Direct WhatsApp & booking links',
      ],
    },
    {
      name: 'Scale',
      audience: 'For multi-branch teams',
      price: 'KES 6,500',
      cadence: 'per month',
      features: [
        'Unlimited business listings',
        'Team member access & roles',
        'Dedicated onboarding support',
        'Quarterly visibility audits',
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-[#0f172a]">
            Subscription & billing
          </h1>
          <p className="mt-1 text-[13.5px] text-[#64748b]">
            Current plan:{' '}
            <strong className="text-[#084b9a]">{currentPlan}</strong>
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-lg border border-[#d6e7f8] bg-[#f4f9ff] px-3.5 py-2 text-[12.5px] text-[#084b9a]">
          <CreditCard className="h-4 w-4" />
          <span>No card charged during Free trial</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {plans.map((plan) => {
          const isActive = currentPlan === plan.name;
          return (
            <div
              key={plan.name}
              className={`flex flex-col justify-between rounded-xl border bg-white p-6 ${
                plan.recommended
                  ? 'border-[#084b9a] ring-1 ring-[#084b9a]/15'
                  : 'border-[#e6ecf2]'
              }`}
            >
              <div>
                <p className="text-[12px] font-medium text-[#64748b]">
                  {plan.audience}
                </p>
                <h2 className="mt-1 text-[18px] font-semibold text-[#0f172a]">
                  {plan.name}
                </h2>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-[28px] font-bold text-[#0f172a] tabular-nums">
                    {plan.price}
                  </span>
                  <span className="text-[12.5px] text-[#64748b]">
                    {plan.cadence}
                  </span>
                </div>
                <ul className="mt-5 space-y-2.5 text-[13px] text-[#334155]">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#3d8c40]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                disabled={isActive}
                onClick={() => onSelectPlan(plan.name)}
                className={`mt-6 w-full rounded-lg py-2.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#ebf4ff] text-[#084b9a] cursor-default'
                    : plan.recommended
                    ? 'bg-[#00449e] text-white hover:bg-[#00357c]'
                    : 'border border-[#d6dfe8] bg-white text-[#0f172a] hover:bg-[#f8fafc]'
                }`}
              >
                {isActive ? 'Current plan' : `Switch to ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>

      {/* Billing history table */}
      <div className="overflow-x-auto rounded-xl border border-[#e6ecf2] bg-white">
        <div className="border-b border-[#e6ecf2] px-5 py-4">
          <h3 className="text-[15px] font-semibold text-[#0f172a]">
            Billing history
          </h3>
        </div>
        <table className="w-full min-w-[560px] text-left text-[13px]">
          <thead className="bg-[#f8fafc] text-[12px] font-semibold text-[#64748b]">
            <tr>
              <th className="px-5 py-3">Invoice</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Description</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f1f5f9]">
            {BILLING_HISTORY.map((row) => (
              <tr key={row.id}>
                <td className="px-5 py-3 font-medium text-[#0f172a] tabular-nums">
                  {row.id}
                </td>
                <td className="px-5 py-3 text-[#475569] tabular-nums">
                  {row.date}
                </td>
                <td className="px-5 py-3 text-[#334155]">{row.description}</td>
                <td className="px-5 py-3 text-[#475569]">{row.status}</td>
                <td className="px-5 py-3 text-right font-semibold text-[#0f172a] tabular-nums">
                  {row.amount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- Help & Support ---------------- */
export function HelpView({
  onSubmitTicket,
}: {
  onSubmitTicket: (subject: string, message: string) => void;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [faqQuery, setFaqQuery] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const filteredFaqs = SUPPORT_FAQS.filter(
    (f) =>
      f.q.toLowerCase().includes(faqQuery.toLowerCase()) ||
      f.a.toLowerCase().includes(faqQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-[#0f172a]">
          Help & support
        </h1>
        <p className="mt-1 text-[13.5px] text-[#64748b]">
          Find quick answers or message our Nairobi workspace team.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* FAQ */}
        <div className="lg:col-span-7 rounded-xl border border-[#e6ecf2] bg-white p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-[16px] font-semibold text-[#0f172a]">
              Frequently asked questions
            </h2>
            <div className="relative sm:w-[220px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a3b8]" />
              <input
                type="text"
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
                placeholder="Filter questions..."
                className="h-9 w-full rounded-lg border border-[#e2e8f0] pl-9 pr-3 text-[13px] focus:border-[#084b9a] focus:outline-none"
              />
            </div>
          </div>

          <div className="divide-y divide-[#f1f5f9]">
            {filteredFaqs.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.q} className="py-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-3 text-left text-[13.5px] font-semibold text-[#0f172a] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#64748b] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-[13px] leading-relaxed text-[#64748b]">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Contact Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!subject.trim() || !message.trim()) return;
            onSubmitTicket(subject.trim(), message.trim());
            setSubject('');
            setMessage('');
          }}
          className="lg:col-span-5 rounded-xl border border-[#e6ecf2] bg-white p-6 space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <Mail className="h-4 w-4 text-[#084b9a]" />
            <h2 className="text-[16px] font-semibold text-[#0f172a]">
              Contact support
            </h2>
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
              Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Verification question for Taste Hub"
              className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13.5px] focus:border-[#084b9a] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
              Message
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us how we can help..."
              className="w-full rounded-lg border border-[#d6dfe8] px-3 py-2 text-[13.5px] focus:border-[#084b9a] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-[#00449e] py-2.5 text-[13px] font-semibold text-white hover:bg-[#00357c] cursor-pointer"
          >
            Send support request
          </button>
        </form>
      </div>
    </div>
  );
}

/* ---------------- Workspace Settings ---------------- */
export function SettingsView({
  settings,
  onSave,
}: {
  settings: WorkspaceSettings;
  onSave: (next: WorkspaceSettings) => void;
}) {
  const [form, setForm] = useState<WorkspaceSettings>(settings);

  return (
    <div className="space-y-6 max-w-[760px]">
      <div>
        <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-[#0f172a]">
          Workspace settings
        </h1>
        <p className="mt-1 text-[13.5px] text-[#64748b]">
          Update your profile details and notification preferences.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(form);
        }}
        className="rounded-xl border border-[#e6ecf2] bg-white p-6 space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
              First name
            </label>
            <input
              type="text"
              value={form.ownerFirstName}
              onChange={(e) =>
                setForm({ ...form, ownerFirstName: e.target.value })
              }
              className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13.5px] focus:border-[#084b9a] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
              Workspace name
            </label>
            <input
              type="text"
              value={form.studioName}
              onChange={(e) => setForm({ ...form, studioName: e.target.value })}
              className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13.5px] focus:border-[#084b9a] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
              Email address
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13.5px] focus:border-[#084b9a] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
              Phone number
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13.5px] focus:border-[#084b9a] focus:outline-none"
            />
          </div>
        </div>

        <div className="border-t border-[#f1f5f9] pt-5 space-y-3">
          <h2 className="text-[14px] font-semibold text-[#0f172a]">
            Notifications
          </h2>
          {(
            [
              ['emailAlerts', 'Listing approval & status emails'],
              ['enquiryAlerts', 'Instant customer enquiry alerts'],
              ['weeklyDigest', 'Weekly profile views digest'],
            ] as ['emailAlerts' | 'enquiryAlerts' | 'weeklyDigest', string][]
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex items-center justify-between rounded-lg border border-[#e6ecf2] px-4 py-3 cursor-pointer hover:bg-[#f8fafc]"
            >
              <span className="text-[13px] font-medium text-[#334155]">
                {label}
              </span>
              <input
                type="checkbox"
                checked={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                className="h-4 w-4 accent-[#084b9a] cursor-pointer"
              />
            </label>
          ))}
        </div>

        <div className="flex justify-end border-t border-[#f1f5f9] pt-4">
          <button
            type="submit"
            className="rounded-lg bg-[#00449e] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#00357c] cursor-pointer"
          >
            Save changes
          </button>
        </div>
      </form>
    </div>
  );
}
