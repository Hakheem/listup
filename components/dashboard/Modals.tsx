'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  X,
  Check,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  Globe,
  Clock,
  Store,
  Trash2,
  Sparkles,
  MessageSquare,
  Info,
  ArrowRight,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ActivityItem,
  Business,
  BusinessStatus,
} from '@/lib/data/types';
import {
  BUSINESS_CATEGORIES,
  COVER_OPTIONS,
  computeReadiness,
  getReadinessMeta,
} from '@/lib/data/data';

/* ---------------- Shared Backdrop ---------------- */
function ModalBackdrop({
  onClose,
  children,
  align = 'center',
}: {
  onClose: () => void;
  children: React.ReactNode;
  align?: 'center' | 'right';
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className={`fixed inset-0 z-50 flex bg-slate-900/40 backdrop-blur-[1px] ${
        align === 'right'
          ? 'justify-end'
          : 'items-center justify-center p-4'
      }`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {children}
    </motion.div>
  );
}

/* ---------------- 1. Add Business Modal ---------------- */
export function AddBusinessModal({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (payload: {
    name: string;
    category: string;
    location: string;
    phone: string;
    email: string;
    description: string;
    image: string;
    status: BusinessStatus;
  }) => void;
}) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState(BUSINESS_CATEGORIES[0]);
  const [location, setLocation] = useState('');
  const [phone, setPhone] = useState('+254 7');
  const [email, setEmail] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(COVER_OPTIONS[0].path);
  const [status, setStatus] = useState<BusinessStatus>('pending');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !location.trim()) {
      setError('Please enter both a business name and location.');
      return;
    }
    onAdd({
      name: name.trim(),
      category,
      location: location.trim(),
      phone: phone.trim() || '+254 700 000 000',
      email: email.trim() || 'hello@business.co.ke',
      description:
        description.trim() ||
        'Local business listed on BiznaMtaani workspace.',
      image,
      status,
    });
    setName('');
    setLocation('');
    setPhone('+254 7');
    setEmail('');
    setDescription('');
    setError('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <ModalBackdrop onClose={onClose}>
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[540px] max-h-[90vh] overflow-y-auto rounded-2xl border border-[#e6ecf2] bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#e6ecf2] px-6 py-4">
              <div>
                <h2 className="text-[17px] font-semibold text-[#0f172a]">
                  List your business
                </h2>
                <p className="text-[12.5px] text-[#64748b]">
                  Add a new profile to your BiznaMtaani workspace.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12.5px] text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
                  Business name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Savannah Roasters Cafe"
                  className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13.5px] focus:border-[#00449e] focus:outline-none focus:ring-2 focus:ring-[#00449e]/10"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#d6dfe8] bg-white px-3 text-[13.5px] focus:border-[#00449e] focus:outline-none"
                  >
                    {BUSINESS_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
                    Location *
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Lavington, Nairobi"
                    className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13.5px] focus:border-[#00449e] focus:outline-none focus:ring-2 focus:ring-[#00449e]/10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
                    Phone number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13.5px] focus:border-[#00449e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
                    Contact email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="info@yourbusiness.co.ke"
                    className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13.5px] focus:border-[#00449e] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
                  Short description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your services, products, or specialties..."
                  className="w-full rounded-lg border border-[#d6dfe8] px-3 py-2 text-[13.5px] focus:border-[#00449e] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[12.5px] font-medium text-[#334155]">
                  Choose cover style
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {COVER_OPTIONS.map((opt) => (
                    <button
                      key={opt.path}
                      type="button"
                      onClick={() => setImage(opt.path)}
                      className={`relative overflow-hidden rounded-lg border text-left transition-all cursor-pointer ${
                        image === opt.path
                          ? 'border-[#00449e] ring-2 ring-[#00449e]/20'
                          : 'border-[#e2e8f0] hover:border-[#cbd5e1]'
                      }`}
                    >
                      <div className="relative h-14 w-full">
                        <Image
                          src={opt.path}
                          alt={opt.label}
                          fill
                          sizes="160px"
                          referrerPolicy="no-referrer"
                          className="object-cover"
                        />
                      </div>
                      <p className="px-2 py-1 text-[11px] font-medium text-[#334155] truncate">
                        {opt.label}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[12.5px] font-medium text-[#334155]">
                  Initial status
                </label>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ['pending', 'Submit for approval'],
                      ['published', 'Publish immediately'],
                      ['inactive', 'Save as draft'],
                    ] as [BusinessStatus, string][]
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setStatus(val)}
                      className={`rounded-lg border px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                        status === val
                          ? 'border-[#084b9a] bg-[#ebf4ff] text-[#084b9a]'
                          : 'border-[#e2e8f0] bg-white text-[#475569] hover:bg-[#f8fafc]'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-[#f1f5f9] pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-[#d6dfe8] bg-white px-4 py-2 text-[13px] font-medium text-[#334155] hover:bg-[#f8fafc] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#00449e] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer"
                >
                  Add business
                </button>
              </div>
            </form>
          </motion.div>
        </ModalBackdrop>
      )}
    </AnimatePresence>
  );
}

/* ---------------- Edit Business Details Modal ---------------- */
function EditBusinessForm({
  business,
  onClose,
  onSave,
  onToggleTask,
  onDelete,
}: {
  business: Business;
  onClose: () => void;
  onSave: (businessId: string, updates: Partial<Business>) => void;
  onToggleTask: (businessId: string, taskId: string) => void;
  onDelete: (businessId: string) => void;
}) {
  const [name, setName] = useState(business.name);
  const [category, setCategory] = useState(business.category);
  const [location, setLocation] = useState(business.location);
  const [phone, setPhone] = useState(business.phone);
  const [email, setEmail] = useState(business.email);
  const [website, setWebsite] = useState(business.website);
  const [hours, setHours] = useState(business.hours);
  const [description, setDescription] = useState(business.description);

  const readiness = computeReadiness(business);
  const meta = getReadinessMeta(readiness);

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="flex h-full w-full max-w-[480px] flex-col bg-white shadow-2xl"
    >
            <div className="flex items-center justify-between border-b border-[#e6ecf2] px-6 py-4">
              <div>
                <h2 className="text-[16.5px] font-semibold text-[#0f172a]">
                  Edit business details
                </h2>
                <p className="text-[12px] text-[#64748b]">
                  Changes update your profile and workspace instantly.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-[#64748b] hover:bg-[#f1f5f9] cursor-pointer"
                aria-label="Close edit drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!name.trim()) return;
                onSave(business.id, {
                  name: name.trim(),
                  category,
                  location: location.trim(),
                  phone: phone.trim(),
                  email: email.trim(),
                  website: website.trim(),
                  hours: hours.trim(),
                  description: description.trim(),
                });
                onClose();
              }}
              className="flex flex-1 flex-col overflow-hidden"
            >
              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                <div>
                  <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
                    Business name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13.5px] focus:border-[#084b9a] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[#d6dfe8] bg-white px-3 text-[13.5px] focus:border-[#084b9a] focus:outline-none"
                    >
                      {BUSINESS_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
                      Location
                    </label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13.5px] focus:border-[#084b9a] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13.5px] focus:border-[#084b9a] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
                      Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13.5px] focus:border-[#084b9a] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
                      Website
                    </label>
                    <input
                      type="text"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13.5px] focus:border-[#084b9a] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
                      Operating hours
                    </label>
                    <input
                      type="text"
                      value={hours}
                      onChange={(e) => setHours(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13.5px] focus:border-[#084b9a] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-lg border border-[#d6dfe8] px-3 py-2 text-[13.5px] focus:border-[#084b9a] focus:outline-none"
                  />
                </div>

                {/* Readiness Checklist */}
                <div className="border-t border-[#f1f5f9] pt-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[12.5px] font-semibold text-[#0f172a]">
                      Digital readiness checklist
                    </p>
                    <span
                      className="text-[12px] font-semibold tabular-nums"
                      style={{ color: meta.textColor }}
                    >
                      {readiness}% · {meta.label}
                    </span>
                  </div>
                  <div
                    className="mb-3 h-1.5 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: meta.trackColor }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${readiness}%`,
                        backgroundColor: meta.barColor,
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    {business.tasks.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => onToggleTask(business.id, task.id)}
                        className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-[12.5px] transition-colors cursor-pointer ${
                          task.completed
                            ? 'border-[#d7ebd9] bg-[#f4faf4] text-[#334155]'
                            : 'border-[#e6ecf2] bg-white text-[#0f172a] hover:bg-[#f8fafc]'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                              task.completed
                                ? 'border-[#3d8c40] bg-[#3d8c40] text-white'
                                : 'border-[#cbd5e1] bg-white'
                            }`}
                          >
                            {task.completed && <Check className="h-3 w-3" />}
                          </span>
                          <span
                            className={
                              task.completed ? 'line-through text-[#64748b]' : ''
                            }
                          >
                            {task.label}
                          </span>
                        </span>
                        <span className="text-[11px] font-medium text-[#64748b] tabular-nums shrink-0">
                          +{task.weight}%
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#e6ecf2] bg-[#f8fafc] px-6 py-3.5">
                <button
                  type="button"
                  onClick={() => {
                    onDelete(business.id);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[12.5px] font-medium text-[#dc2626] hover:bg-[#fef2f2] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                  Remove
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg border border-[#d6dfe8] bg-white px-4 py-2 text-[13px] font-medium text-[#334155] hover:bg-[#f8fafc] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#00449e] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#00357c] cursor-pointer"
                  >
                    Save changes
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
  );
}

export function EditBusinessModal({
  business,
  open,
  onClose,
  onSave,
  onToggleTask,
  onDelete,
}: {
  business: Business | null;
  open: boolean;
  onClose: () => void;
  onSave: (businessId: string, updates: Partial<Business>) => void;
  onToggleTask: (businessId: string, taskId: string) => void;
  onDelete: (businessId: string) => void;
}) {
  return (
    <AnimatePresence>
      {open && business && (
        <ModalBackdrop onClose={onClose} align="right">
          <EditBusinessForm
            key={business.id}
            business={business}
            onClose={onClose}
            onSave={onSave}
            onToggleTask={onToggleTask}
            onDelete={onDelete}
          />
        </ModalBackdrop>
      )}
    </AnimatePresence>
  );
}

/* ---------------- 2. Business Detail Drawer ---------------- */
export function BusinessDetailDrawer({
  business,
  onClose,
  onToggleTask,
  onStatusChange,
  onDelete,
}: {
  business: Business | null;
  onClose: () => void;
  onToggleTask: (businessId: string, taskId: string) => void;
  onStatusChange: (businessId: string, status: BusinessStatus) => void;
  onDelete: (businessId: string) => void;
}) {
  const readiness = business ? computeReadiness(business) : 0;
  const meta = getReadinessMeta(readiness);

  return (
    <AnimatePresence>
      {business && (
        <ModalBackdrop onClose={onClose} align="right">
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-full w-full max-w-[460px] flex-col bg-white shadow-2xl"
          >
            {/* Cover */}
            <div className="relative h-48 shrink-0 bg-slate-100">
              <Image
                src={business.image}
                alt={business.name}
                fill
                sizes="460px"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close details"
                className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#0f172a] hover:bg-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="absolute bottom-4 left-5 right-5 text-white">
                <p className="text-[12px] text-white/85">{business.category}</p>
                <h2 className="mt-0.5 text-[20px] font-bold leading-tight">
                  {business.name}
                </h2>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-3 border-b border-[#f1f5f9] pb-5">
                <div>
                  <p className="text-[11.5px] text-[#64748b]">Profile views</p>
                  <p className="mt-1 text-[20px] font-bold text-[#0f172a] tabular-nums">
                    {business.views.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[11.5px] text-[#64748b]">Enquiries</p>
                  <p className="mt-1 text-[20px] font-bold text-[#0f172a] tabular-nums">
                    {business.enquiries}
                  </p>
                </div>
                <div>
                  <p className="text-[11.5px] text-[#64748b]">Readiness</p>
                  <p
                    className="mt-1 text-[20px] font-bold tabular-nums"
                    style={{ color: meta.textColor }}
                  >
                    {readiness}%
                  </p>
                </div>
              </div>

              {/* Status Control */}
              <div>
                <p className="mb-2 text-[12.5px] font-semibold text-[#0f172a]">
                  Listing status
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ['published', 'Published'],
                      ['pending', 'Pending'],
                      ['inactive', 'Inactive'],
                    ] as [BusinessStatus, string][]
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => onStatusChange(business.id, val)}
                      className={`rounded-lg border px-2.5 py-2 text-[12.5px] font-medium transition-colors cursor-pointer ${
                        business.status === val
                          ? 'border-[#084b9a] bg-[#084b9a] text-white'
                          : 'border-[#e2e8f0] bg-white text-[#475569] hover:bg-[#f8fafc]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description & Contact */}
              <div>
                <p className="text-[12.5px] font-semibold text-[#0f172a]">
                  About
                </p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#475569]">
                  {business.description}
                </p>
                <div className="mt-4 space-y-2.5 text-[13px] text-[#334155]">
                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 text-[#64748b] shrink-0" />
                    <span>{business.location}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-[#64748b] shrink-0" />
                    <span className="tabular-nums">{business.phone}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 text-[#64748b] shrink-0" />
                    <span className="truncate">{business.email}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Globe className="h-4 w-4 text-[#64748b] shrink-0" />
                    <span className="text-[#084b9a]">{business.website}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 text-[#64748b] shrink-0" />
                    <span>{business.hours}</span>
                  </div>
                </div>
              </div>

              {/* Interactive Readiness Checklist */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[12.5px] font-semibold text-[#0f172a]">
                    Digital readiness checklist
                  </p>
                  <span
                    className="text-[12px] font-semibold tabular-nums"
                    style={{ color: meta.textColor }}
                  >
                    {readiness}% · {meta.label}
                  </span>
                </div>
                <div
                  className="mb-3 h-2 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: meta.trackColor }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${readiness}%`,
                      backgroundColor: meta.barColor,
                    }}
                  />
                </div>
                <div className="space-y-2">
                  {business.tasks.map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => onToggleTask(business.id, task.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left text-[13px] transition-colors cursor-pointer ${
                        task.completed
                          ? 'border-[#d7ebd9] bg-[#f4faf4] text-[#334155]'
                          : 'border-[#e6ecf2] bg-white text-[#0f172a] hover:bg-[#f8fafc]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                            task.completed
                              ? 'border-[#3d8c40] bg-[#3d8c40] text-white'
                              : 'border-[#cbd5e1] bg-white'
                          }`}
                        >
                          {task.completed && <Check className="h-3 w-3" />}
                        </span>
                        <span
                          className={
                            task.completed ? 'line-through text-[#64748b]' : ''
                          }
                        >
                          {task.label}
                        </span>
                      </span>
                      <span className="text-[11px] font-medium text-[#64748b] tabular-nums shrink-0">
                        +{task.weight}%
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-[#e6ecf2] px-5 py-3.5 bg-[#f8fafc]">
              <button
                type="button"
                onClick={() => {
                  onDelete(business.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[12.5px] font-medium text-[#dc2626] hover:bg-[#fef2f2] cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                Remove
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-[#00449e] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#00357c] cursor-pointer"
              >
                Done
              </button>
            </div>
          </motion.div>
        </ModalBackdrop>
      )}
    </AnimatePresence>
  );
}

/* ---------------- 3. Improve Readiness Drawer ---------------- */
export function ReadinessDrawer({
  open,
  businesses,
  avgReadiness,
  onClose,
  onToggleTask,
}: {
  open: boolean;
  businesses: Business[];
  avgReadiness: number;
  onClose: () => void;
  onToggleTask: (businessId: string, taskId: string) => void;
}) {
  const sorted = [...businesses].sort(
    (a, b) => computeReadiness(a) - computeReadiness(b)
  );

  return (
    <AnimatePresence>
      {open && (
        <ModalBackdrop onClose={onClose} align="right">
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-full w-full max-w-[460px] flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#e6ecf2] px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#00aeef] text-white">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-[16px] font-semibold text-[#0f172a]">
                    Improve digital readiness
                  </h2>
                  <p className="text-[12px] text-[#64748b] tabular-nums">
                    Workspace average: <strong className="text-[#084b9a]">{avgReadiness}%</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-[#64748b] hover:bg-[#f1f5f9] cursor-pointer"
                aria-label="Close readiness drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {sorted.map((biz) => {
                const score = computeReadiness(biz);
                const meta = getReadinessMeta(score);
                const pending = biz.tasks.filter((t) => !t.completed);
                return (
                  <div key={biz.id} className="border-b border-[#f1f5f9] pb-5 last:border-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[14px] font-semibold text-[#0f172a]">
                        {biz.name}
                      </h3>
                      <span
                        className="text-[12px] font-bold tabular-nums"
                        style={{ color: meta.textColor }}
                      >
                        {score}% {meta.label}
                      </span>
                    </div>
                    <div
                      className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full"
                      style={{ backgroundColor: meta.trackColor }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${score}%`, backgroundColor: meta.barColor }}
                      />
                    </div>

                    {pending.length === 0 ? (
                      <p className="mt-3 flex items-center gap-1.5 text-[12.5px] font-medium text-[#3d8c40]">
                        <CheckCircle2 className="h-4 w-4" />
                        All readiness actions completed!
                      </p>
                    ) : (
                      <div className="mt-3 space-y-2">
                        {pending.map((task) => (
                          <button
                            key={task.id}
                            type="button"
                            onClick={() => onToggleTask(biz.id, task.id)}
                            className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#e6ecf2] bg-white px-3 py-2 text-left text-[12.5px] text-[#0f172a] hover:border-[#084b9a] hover:bg-[#f4f9ff] transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-2.5">
                              <span className="h-4 w-4 shrink-0 rounded border border-[#cbd5e1]" />
                              {task.label}
                            </span>
                            <span className="text-[11px] font-semibold text-[#084b9a] tabular-nums shrink-0">
                              +{task.weight}%
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="border-t border-[#e6ecf2] bg-[#f8fafc] px-6 py-4 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#00449e] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#00357c] cursor-pointer"
              >
                Save progress
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        </ModalBackdrop>
      )}
    </AnimatePresence>
  );
}

/* ---------------- 4. Request Services Modal ---------------- */
const SERVICE_OPTIONS = [
  {
    id: 'seo',
    title: 'Local search visibility boost',
    desc: 'Keyword tuning and Nairobi directory placement.',
  },
  {
    id: 'photo',
    title: 'On-site photography package',
    desc: 'Interior, product, and storefront shoot.',
  },
  {
    id: 'copy',
    title: 'Profile & catalog copywriting',
    desc: 'Conversion-focused service descriptions and pricing layout.',
  },
  {
    id: 'ads',
    title: 'Sponsored listing campaign',
    desc: 'Featured placement in your category for 30 days.',
  },
];

export function RequestServicesModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (services: string[], notes: string) => void;
}) {
  const [selected, setSelected] = useState<string[]>(['seo']);
  const [notes, setNotes] = useState('');

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <AnimatePresence>
      {open && (
        <ModalBackdrop onClose={onClose}>
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18 }}
            className="w-full max-w-[480px] rounded-2xl border border-[#e6ecf2] bg-white shadow-xl overflow-hidden"
          >
            <div className="flex items-center justify-between bg-[#eaf5eb] px-6 py-4 border-b border-[#d7ebd9]">
              <div>
                <h2 className="text-[16.5px] font-semibold text-[#1e293b]">
                  Request growth services
                </h2>
                <p className="text-[12.5px] text-[#4f6253]">
                  Select the support you need to grow your businesses faster.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-[#4f6253] hover:bg-white/60 cursor-pointer"
                aria-label="Close services modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!selected.length) return;
                onSubmit(selected, notes);
                setNotes('');
                onClose();
              }}
              className="space-y-4 px-6 py-5"
            >
              <div className="space-y-2">
                {SERVICE_OPTIONS.map((opt) => {
                  const active = selected.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggle(opt.id)}
                      className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#3d8c40] bg-[#f4faf4]'
                          : 'border-[#e6ecf2] hover:bg-[#f8fafc]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          active
                            ? 'border-[#3d8c40] bg-[#3d8c40] text-white'
                            : 'border-[#cbd5e1]'
                        }`}
                      >
                        {active && <Check className="h-3 w-3" />}
                      </span>
                      <div>
                        <p className="text-[13px] font-semibold text-[#0f172a]">
                          {opt.title}
                        </p>
                        <p className="text-[12px] text-[#64748b]">{opt.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
                  Project notes (optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share goals, preferred timeline, or which business needs help..."
                  className="w-full rounded-lg border border-[#d6dfe8] px-3 py-2 text-[13px] focus:border-[#3d8c40] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-[#d6dfe8] px-4 py-2 text-[13px] font-medium text-[#334155] hover:bg-[#f8fafc] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!selected.length}
                  className="rounded-lg bg-[#00449e] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#00357c] disabled:opacity-50 cursor-pointer"
                >
                  Submit request
                </button>
              </div>
            </form>
          </motion.div>
        </ModalBackdrop>
      )}
    </AnimatePresence>
  );
}

/* ---------------- 5. Activity Log Drawer ---------------- */
export function ActivityDrawer({
  open,
  activities,
  onClose,
}: {
  open: boolean;
  activities: ActivityItem[];
  onClose: () => void;
}) {
  const renderIcon = (item: ActivityItem) => {
    const toneClass = {
      green: 'bg-[#e8f5e9] text-[#2e7d32]',
      blue: 'bg-[#ebf4ff] text-[#084b9a]',
      cyan: 'bg-[#e0f2fe] text-[#0284c7]',
      amber: 'bg-[#fef3c7] text-[#b45309]',
    }[item.tone];
    const Icon = {
      check: CheckCircle2,
      store: Store,
      message: MessageSquare,
      clock: Clock,
      info: Info,
    }[item.icon];
    return (
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${toneClass}`}>
        <Icon className="h-4 w-4" />
      </span>
    );
  };

  return (
    <AnimatePresence>
      {open && (
        <ModalBackdrop onClose={onClose} align="right">
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-full w-full max-w-[420px] flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#e6ecf2] px-6 py-4">
              <h2 className="text-[16px] font-semibold text-[#0f172a]">
                Workspace activity
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-[#64748b] hover:bg-[#f1f5f9] cursor-pointer"
                aria-label="Close activity log"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-[#f1f5f9] px-6 py-2">
              {activities.map((item) => (
                <div key={item.id} className="flex items-start gap-3 py-4">
                  {renderIcon(item)}
                  <div className="min-w-0 flex-1">
                    <p className="text-[13.5px] font-semibold text-[#0f172a]">
                      {item.title}
                    </p>
                    {item.detail && (
                      <p className="mt-0.5 text-[12.5px] text-[#64748b] leading-snug">
                        {item.detail}
                      </p>
                    )}
                    <p className="mt-1 text-[11.5px] text-[#94a3b8] tabular-nums">
                      {item.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </ModalBackdrop>
      )}
    </AnimatePresence>
  );
}

/* ---------------- 6. Logout Confirmation Modal ---------------- */
export function LogoutModal({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <ModalBackdrop onClose={onClose}>
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="w-full max-w-[380px] rounded-2xl border border-[#e6ecf2] bg-white p-6 shadow-xl"
          >
            <h2 className="text-[17px] font-semibold text-[#0f172a]">
              Sign out of BiznaMtaani?
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#64748b]">
              Your workspace edits and business profiles are safely saved to your account.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#d6dfe8] px-4 py-2 text-[13px] font-medium text-[#334155] hover:bg-[#f8fafc] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className="rounded-lg bg-[#dc2626] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#b91c1c] cursor-pointer"
              >
                Sign out
              </button>
            </div>
          </motion.div>
        </ModalBackdrop>
      )}
    </AnimatePresence>
  );
}
