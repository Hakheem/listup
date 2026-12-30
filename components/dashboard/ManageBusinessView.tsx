'use client';

import React, { useRef, useState } from 'react';
import RichTextEditor from '@/components/ui/RichTextEditor';
import {
  Share2,
  Globe,
  Trash2,
  Pencil,
  Plus,
  Hourglass,
  X,
  ClipboardList,
  ArrowLeft,
} from 'lucide-react';
import {
  FacebookIcon as Facebook,
  InstagramIcon as Instagram,
  YoutubeIcon,
} from '@/components/icons/SocialIcons';

import { AnimatePresence, motion } from 'motion/react';
import {
  Business,
  BusinessDayHour,
  BusinessServiceItem,
  ManageBusinessTab,
} from '@/lib/data/types';
import { computeReadiness } from '@/lib/data/data';
import {
  CATEGORY_SUBCATEGORIES,
  INITIAL_HOURS,
  KENYA_COUNTIES,
  PricingMethod,
  TIME_OPTIONS,
  formatServicePrice,
} from '@/lib//data/wizard-data';

interface ManageBusinessViewProps {
  business: Business;
  categoryNames?: string[];
  onBackToDetail: () => void;
  onSave: (businessId: string, updates: Partial<Business>, toastMessage?: string) => void;
  onToggleListingStatus: (business: Business) => void;
  onRequestServices: () => void;
}

const DEFAULT_SAMPLE_SERVICES: BusinessServiceItem[] = [
  {
    id: 'def-1',
    name: 'Signature Consultation',
    description: 'Initial and follow-up specialist consultation tailored to your needs.',
    pricingMethod: 'starting_from',
    price: '2500',
    maxPrice: '2500',
  },
  {
    id: 'def-2',
    name: 'Standard Service Package',
    description: 'Complete end-to-end session delivered by our experienced team.',
    pricingMethod: 'fixed',
    price: '2500',
    maxPrice: '2500',
  },
  {
    id: 'def-3',
    name: 'Premium Custom Session',
    description: 'Extended session with personalised recommendations and aftercare.',
    pricingMethod: 'range',
    price: '2500',
    maxPrice: '5000',
  },
  {
    id: 'def-4',
    name: 'Group & Corporate Booking',
    description: 'Tailored packages for teams, events, or multi-visit plans.',
    pricingMethod: 'quotation',
    price: '0',
    maxPrice: '0',
  },
];

const STATUS_BADGE = {
  published: { label: 'Active', cls: 'bg-[#16a34a] text-white' },
  pending: { label: 'Pending Review', cls: 'bg-[#c25010] text-white' },
  inactive: { label: 'Inactive', cls: 'bg-[#c62828] text-white' },
};

export default function ManageBusinessView({
  business,
  categoryNames,
  onBackToDetail,
  onSave,
  onToggleListingStatus,
  onRequestServices,
}: ManageBusinessViewProps) {
  const allCategoryNames = Array.from(
    new Set([
      ...(categoryNames ?? []),
      ...Object.keys(CATEGORY_SUBCATEGORIES),
      ...(business.category ? [business.category] : []),
    ])
  );
  const [activeTab, setActiveTab] = useState<ManageBusinessTab>('basic');

  // Derive initial county / sub-county cleanly from existing business location
  const locationParts = business.location.split(',').map((p) => p.trim());
  const defaultCounty =
    business.county ||
    (locationParts[1] && KENYA_COUNTIES[locationParts[1]] ? locationParts[1] : 'Nairobi');
  const defaultSubCounty =
    business.subCounty ||
    (KENYA_COUNTIES[defaultCounty]?.includes(locationParts[0] || '')
      ? locationParts[0]
      : KENYA_COUNTIES[defaultCounty]?.[0] || '');

  // Tab 1: Basic Information
  const [name, setName] = useState(business.name);
  const [logoUrl, setLogoUrl] = useState(business.logoUrl || '');
  const [coverUrl, setCoverUrl] = useState(business.image);
  const [description, setDescription] = useState(business.description);
  const [category, setCategory] = useState(
    business.category || allCategoryNames[0] || Object.keys(CATEGORY_SUBCATEGORIES)[0]
  );
  const [subCategory, setSubCategory] = useState(
    business.subCategory ||
      CATEGORY_SUBCATEGORIES[business.category]?.[0] ||
      ''
  );
  const [phone, setPhone] = useState(business.phone);
  const [whatsapp, setWhatsapp] = useState(business.whatsapp || business.phone);
  const [email, setEmail] = useState(business.email);
  const [county, setCounty] = useState(defaultCounty);
  const [subCounty, setSubCounty] = useState(defaultSubCounty);
  const [address, setAddress] = useState(business.address || 'Biashara street');
  const [facebook, setFacebook] = useState(business.social?.facebook || '');
  const [tiktok, setTiktok] = useState(business.social?.tiktok || '');
  const [instagram, setInstagram] = useState(business.social?.instagram || '');
  const [twitter, setTwitter] = useState(business.social?.twitter || '');
  const [website, setWebsite] = useState(business.website || '');
  const [youtube, setYoutube] = useState(business.social?.youtube || '');

  // Tab 2: Business Hours
  const [hours, setHours] = useState<BusinessDayHour[]>(
    business.hoursSchedule && business.hoursSchedule.length === 7
      ? business.hoursSchedule
      : INITIAL_HOURS
  );

  // Tab 3: Services Offered
  const [services, setServices] = useState<BusinessServiceItem[]>(
    business.services && business.services.length > 0
      ? business.services
      : DEFAULT_SAMPLE_SERVICES
  );
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [svcName, setSvcName] = useState('');
  const [svcDesc, setSvcDesc] = useState('');
  const [svcMethod, setSvcMethod] = useState<PricingMethod>('starting_from');
  const [svcPrice, setSvcPrice] = useState('');
  const [svcMaxPrice, setSvcMaxPrice] = useState('');

  // Tab 4: Media & Branding (9 slots)
  const initialGallery =
    business.gallery && business.gallery.length === 9
      ? business.gallery
      : [business.image, ...Array(8).fill(null)];
  const [gallery, setGallery] = useState<(string | null)[]>(initialGallery);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const slotInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const readinessScore = computeReadiness(business);
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - readinessScore / 100);
  const statusBadge = STATUS_BADGE[business.status];
  const isPending = business.status === 'pending';
  const isInactive = business.status === 'inactive';

  const availableSubCategories = CATEGORY_SUBCATEGORIES[category] || [];
  const availableSubCounties = KENYA_COUNTIES[county] || [];

  const readImageFile = (file: File, onLoad: (url: string) => void) => {
    if (!file.type.startsWith('image/')) return;
    if (file.size > 5 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onLoad(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveChanges = () => {
    const firstOpen = hours.find((h) => h.open);
    const hoursLabel = firstOpen
      ? `${firstOpen.start} – ${firstOpen.end}`
      : 'Closed';

    onSave(
      business.id,
      {
        name: name.trim() || business.name,
        logoUrl,
        image: coverUrl || business.image,
        description: description.trim(),
        category,
        subCategory,
        phone: phone.trim(),
        whatsapp: whatsapp.trim(),
        email: email.trim(),
        county,
        subCounty,
        address: address.trim(),
        location: `${subCounty || address || 'Westlands'}, ${
          county === 'UasinGishu' ? 'Uasin Gishu' : county
        }`,
        website: website.trim(),
        social: { facebook, instagram, tiktok, twitter, youtube },
        hoursSchedule: hours,
        hours: hoursLabel,
        services,
        gallery,
      },
      'Business changes saved'
    );
  };

  // Service modal handlers
  const openAddService = () => {
    setEditingServiceId(null);
    setSvcName('');
    setSvcDesc('');
    setSvcMethod('starting_from');
    setSvcPrice('');
    setSvcMaxPrice('');
    setServiceModalOpen(true);
  };

  const openEditService = (svc: BusinessServiceItem) => {
    setEditingServiceId(svc.id);
    setSvcName(svc.name);
    setSvcDesc(svc.description);
    setSvcMethod(svc.pricingMethod);
    setSvcPrice(svc.price);
    setSvcMaxPrice(svc.maxPrice);
    setServiceModalOpen(true);
  };

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!svcName.trim()) return;
    const item: BusinessServiceItem = {
      id: editingServiceId || `svc-${Date.now()}`,
      name: svcName.trim(),
      description: svcDesc.trim() || 'Service offered at our premises.',
      pricingMethod: svcMethod,
      price: svcPrice.trim() || '0',
      maxPrice: svcMaxPrice.trim() || svcPrice.trim() || '0',
    };
    const nextServices = editingServiceId
      ? services.map((s) => (s.id === editingServiceId ? item : s))
      : [...services, item];
    setServices(nextServices);
    onSave(
      business.id,
      { services: nextServices },
      editingServiceId ? 'Service updated' : 'Service added'
    );
    setServiceModalOpen(false);
  };

  const handleDeleteService = (id: string) => {
    const nextServices = services.filter((s) => s.id !== id);
    setServices(nextServices);
    onSave(business.id, { services: nextServices }, 'Service deleted');
  };

  const updateGallerySlot = (idx: number, url: string | null) => {
    const next = gallery.map((item, i) => (i === idx ? url : item));
    setGallery(next);
    onSave(
      business.id,
      {
        gallery: next,
        ...(idx === 0 && url ? { image: url } : {}),
      },
      url ? 'Photo uploaded' : 'Photo removed'
    );
  };

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[21px] sm:text-[23px] font-semibold tracking-[-0.02em] text-[#0f172a] truncate">
              {name || business.name}
            </h1>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge.cls}`}
            >
              {statusBadge.label}
            </span>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[13px] text-[#64748b]">
            <span>
              {isPending || isInactive
                ? 'Manage onboarded businesses in BiznaMtaani'
                : 'View and manage business details'}
            </span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onBackToDetail}
              className="inline-flex items-center gap-1 font-medium text-[#084b9a] hover:underline cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {isPending || isInactive ? 'Back to businesses' : 'Back to overview'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isInactive && (
            <button
              type="button"
              onClick={() => onToggleListingStatus(business)}
              className="rounded-full border border-[#bae6fd] bg-white px-4 py-2 text-[13px] font-semibold text-[#0082c8] hover:bg-[#f0f9ff] transition-colors cursor-pointer whitespace-nowrap"
            >
              Activate Listing
            </button>
          )}

          {!isPending && !isInactive && (
            <button
              type="button"
              onClick={() => onToggleListingStatus(business)}
              className="rounded-full border border-[#f7c8cc] bg-white px-4 py-2 text-[13px] font-semibold text-[#dc2626] hover:bg-[#fef2f2] transition-colors cursor-pointer whitespace-nowrap"
            >
              Deactivate Listing
            </button>
          )}

          <button
            type="button"
            onClick={handleSaveChanges}
            className="rounded-full bg-[#0082c8] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#006eab] transition-colors cursor-pointer whitespace-nowrap"
          >
            Save Changes
          </button>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Navy Digital Readiness Score Card */}
        <aside className="lg:col-span-3 rounded-2xl bg-gradient-to-b from-[#074da1] to-[#003170] p-6 text-white">
          <p className="text-[13px] font-semibold">Digital Readiness Score</p>

          <div className="mt-5 flex flex-col items-center text-center">
            <div className="relative h-36 w-36">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 140 140">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="12"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#00aeef"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[32px] font-bold leading-none tabular-nums">
                  {readinessScore}
                </span>
                <span className="mt-1 text-[11px] text-white/80">
                  out of 100
                </span>
              </div>
            </div>

            <p className="mt-4 text-[15px] font-semibold">
              {readinessScore >= 80
                ? 'Digitally Strong'
                : readinessScore >= 50
                ? 'Building Momentum'
                : 'Ready to Grow'}
            </p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-white/80 max-w-[190px]">
              {readinessScore >= 80
                ? 'You have a strong foundation. Keep your information current.'
                : 'Complete a few quick updates to help more customers discover you.'}
            </p>

            <button
              type="button"
              onClick={onRequestServices}
              className="mt-5 text-[12.5px] font-semibold text-[#fbbf24] hover:underline cursor-pointer"
            >
              Request for Service
            </button>
          </div>
        </aside>

        {/* Right Tabs + Panel */}
        <div className="lg:col-span-9 space-y-5">
          {/* Sky-blue Outlined Horizontal Tab Bar */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#6cc4ec] bg-white p-1.5">
            {(
              [
                ['basic', 'Basic Information'],
                ['hours', 'Business Hours'],
                ['services', 'Services Offered'],
                ['media', 'Media & Branding'],
              ] as [ManageBusinessTab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`rounded-lg px-4 py-2 text-[12.5px] transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === id
                    ? 'bg-[#084b9a] font-semibold text-white'
                    : 'font-medium text-[#084b9a] hover:bg-[#ebf4ff]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {/* ============== TAB 1: BASIC INFORMATION ============== */}
            {activeTab === 'basic' && (
              <motion.section
                key="manage-basic"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="rounded-xl border border-[#e6ecf2] bg-white p-6 space-y-5"
              >
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 h-5 w-[3px] rounded-full bg-[#0082c8]" />
                  <div>
                    <h2 className="text-[15.5px] font-semibold text-[#084b9a]">
                      Basic Details
                    </h2>
                    <p className="text-[11.5px] text-[#64748b]">
                      Overview of business information
                    </p>
                  </div>
                </div>

                {/* Business Name */}
                <div>
                  <label className="mb-1.5 block text-[12px] font-semibold text-[#1e293b]">
                    Business Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#e2e8f0] bg-[#f4f7fb] px-3.5 text-[13px] text-[#0f172a] focus:border-[#0082c8] focus:bg-white focus:outline-none"
                  />
                </div>

                {/* Logo & Cover */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-[12px] font-semibold text-[#1e293b]">
                      Logo
                    </label>
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/png,image/jpeg"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) readImageFile(file, setLogoUrl);
                      }}
                    />
                    <div
                      onClick={() => logoInputRef.current?.click()}
                      className="relative flex h-[156px] items-center justify-center rounded-xl border border-[#e2e8f0] bg-[#f8fafc] hover:border-[#0082c8] transition-colors cursor-pointer overflow-hidden"
                    >
                      {logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={logoUrl}
                          alt="Business logo"
                          className="h-full w-full object-contain p-4"
                        />
                      ) : (
                        <span className="text-[12.5px] text-[#64748b]">
                          Click to upload business logo
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[12px] font-semibold text-[#1e293b]">
                      Business Cover Photo
                    </label>
                    <input
                      ref={coverInputRef}
                      type="file"
                      accept="image/png,image/jpeg"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) readImageFile(file, setCoverUrl);
                      }}
                    />
                    <div
                      onClick={() => coverInputRef.current?.click()}
                      className="group relative h-[156px] rounded-xl border border-[#e2e8f0] bg-slate-100 overflow-hidden cursor-pointer"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={coverUrl}
                        alt="Business cover"
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/35 transition-colors">
                        <span className="rounded-full bg-white/95 px-3 py-1 text-[12px] font-semibold text-[#0f172a] opacity-0 group-hover:opacity-100 transition-opacity">
                          Change cover
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="mb-1.5 block text-[12px] font-semibold text-[#1e293b]">
                    Description
                  </label>
                  <RichTextEditor
                    value={description}
                    onChange={setDescription}
                    placeholder="Describe your business..."
                  />
                </div>

                {/* Category & Sub-Category */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-[12px] font-semibold text-[#1e293b]">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => {
                        setCategory(e.target.value);
                        setSubCategory(CATEGORY_SUBCATEGORIES[e.target.value]?.[0] || '');
                      }}
                      className="h-10 w-full rounded-lg border border-[#e2e8f0] bg-[#f4f7fb] px-3 text-[13px] text-[#0f172a] focus:border-[#0082c8] focus:bg-white focus:outline-none"
                    >
                      {allCategoryNames.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12px] font-semibold text-[#1e293b]">
                      Sub-Category
                    </label>
                    <select
                      value={subCategory}
                      onChange={(e) => setSubCategory(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[#e2e8f0] bg-[#f4f7fb] px-3 text-[13px] text-[#0f172a] focus:border-[#0082c8] focus:bg-white focus:outline-none"
                    >
                      {availableSubCategories.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Contact Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="mb-1.5 block text-[12px] font-semibold text-[#1e293b]">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[#e2e8f0] bg-[#f4f7fb] px-3 text-[13px] focus:border-[#0082c8] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12px] font-semibold text-[#1e293b]">
                      WhatsApp Number
                    </label>
                    <input
                      type="tel"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[#e2e8f0] bg-[#f4f7fb] px-3 text-[13px] focus:border-[#0082c8] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12px] font-semibold text-[#1e293b]">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[#e2e8f0] bg-[#f4f7fb] px-3 text-[13px] focus:border-[#0082c8] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Location Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="mb-1.5 block text-[12px] font-semibold text-[#1e293b]">
                      County
                    </label>
                    <select
                      value={county}
                      onChange={(e) => {
                        setCounty(e.target.value);
                        setSubCounty(KENYA_COUNTIES[e.target.value]?.[0] || '');
                      }}
                      className="h-10 w-full rounded-lg border border-[#e2e8f0] bg-[#f4f7fb] px-3 text-[13px] focus:border-[#0082c8] focus:bg-white focus:outline-none"
                    >
                      {Object.keys(KENYA_COUNTIES).map((cty) => (
                        <option key={cty} value={cty}>
                          {cty === 'UasinGishu' ? 'Uasin Gishu' : cty}, Kenya
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12px] font-semibold text-[#1e293b]">
                      Sub-County
                    </label>
                    <select
                      value={subCounty}
                      onChange={(e) => setSubCounty(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[#e2e8f0] bg-[#f4f7fb] px-3 text-[13px] focus:border-[#0082c8] focus:bg-white focus:outline-none"
                    >
                      {availableSubCounties.map((sc) => (
                        <option key={sc} value={sc}>
                          {sc}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12px] font-semibold text-[#1e293b]">
                      Physical Address
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[#e2e8f0] bg-[#f4f7fb] px-3 text-[13px] focus:border-[#0082c8] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Social & Links */}
                <div>
                  <h3 className="text-[13.5px] font-semibold text-[#0f172a] mb-3">
                    Social & Links
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    <div>
                      <label className="mb-1 block text-[11.5px] font-medium text-[#475569]">
                        Facebook
                      </label>
                      <div className="flex h-10 overflow-hidden rounded-lg border border-[#e2e8f0]">
                        <span className="flex w-10 items-center justify-center bg-[#eff6ff] text-[#2563eb] border-r border-[#e2e8f0]">
                          <Facebook className="h-4 w-4" />
                        </span>
                        <input
                          type="text"
                          value={facebook}
                          onChange={(e) => setFacebook(e.target.value)}
                          placeholder="facebook.com/yourbusiness"
                          className="flex-1 min-w-0 px-2.5 text-[12.5px] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11.5px] font-medium text-[#475569]">
                        TikTok
                      </label>
                      <div className="flex h-10 overflow-hidden rounded-lg border border-[#e2e8f0]">
                        <span className="flex w-10 items-center justify-center bg-[#f0f9ff] text-[#0284c7] border-r border-[#e2e8f0]">
                          <Share2 className="h-4 w-4" />
                        </span>
                        <input
                          type="text"
                          value={tiktok}
                          onChange={(e) => setTiktok(e.target.value)}
                          placeholder="tiktok.com/@yourbusiness"
                          className="flex-1 min-w-0 px-2.5 text-[12.5px] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11.5px] font-medium text-[#475569]">
                        Instagram
                      </label>
                      <div className="flex h-10 overflow-hidden rounded-lg border border-[#e2e8f0]">
                        <span className="flex w-10 items-center justify-center bg-[#fdf2f8] text-[#db2777] border-r border-[#e2e8f0]">
                          <Instagram className="h-4 w-4" />
                        </span>
                        <input
                          type="text"
                          value={instagram}
                          onChange={(e) => setInstagram(e.target.value)}
                          placeholder="instagram.com/yourbusiness"
                          className="flex-1 min-w-0 px-2.5 text-[12.5px] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11.5px] font-medium text-[#475569]">
                        X (Twitter)
                      </label>
                      <div className="flex h-10 overflow-hidden rounded-lg border border-[#e2e8f0]">
                        <span className="flex w-10 items-center justify-center bg-[#f1f5f9] text-[#0f172a] border-r border-[#e2e8f0] font-bold text-[12px]">
                          𝕏
                        </span>
                        <input
                          type="text"
                          value={twitter}
                          onChange={(e) => setTwitter(e.target.value)}
                          placeholder="x.com/yourbusiness"
                          className="flex-1 min-w-0 px-2.5 text-[12.5px] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11.5px] font-medium text-[#475569]">
                        Website
                      </label>
                      <div className="flex h-10 overflow-hidden rounded-lg border border-[#e2e8f0]">
                        <span className="flex w-10 items-center justify-center bg-[#eff6ff] text-[#084b9a] border-r border-[#e2e8f0]">
                          <Globe className="h-4 w-4" />
                        </span>
                        <input
                          type="text"
                          value={website}
                          onChange={(e) => setWebsite(e.target.value)}
                          placeholder="yourwebsite.com"
                          className="flex-1 min-w-0 px-2.5 text-[12.5px] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11.5px] font-medium text-[#475569]">
                        YouTube
                      </label>
                      <div className="flex h-10 overflow-hidden rounded-lg border border-[#e2e8f0]">
                        <span className="flex w-10 items-center justify-center bg-[#fef2f2] text-[#dc2626] border-r border-[#e2e8f0]">
                          <YoutubeIcon className="h-4 w-4" />
                        </span>
                        <input
                          type="text"
                          value={youtube}
                          onChange={(e) => setYoutube(e.target.value)}
                          placeholder="youtube.com/@yourbusiness"
                          className="flex-1 min-w-0 px-2.5 text-[12.5px] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.section>
            )}

            {/* ============== TAB 2: BUSINESS HOURS ============== */}
            {activeTab === 'hours' && (
              <motion.section
                key="manage-hours"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="rounded-xl border border-[#e6ecf2] bg-white p-6 space-y-5"
              >
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 h-5 w-[3px] rounded-full bg-[#0082c8]" />
                  <div>
                    <h2 className="text-[15.5px] font-semibold text-[#084b9a]">
                      Business Hours
                    </h2>
                    <p className="text-[11.5px] text-[#64748b]">
                      Operation hours
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {hours.map((row, idx) => (
                    <div
                      key={row.day}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#e6ecf2] bg-[#fbfcfe] px-3.5 py-2.5"
                    >
                      <span className="w-[78px] text-[12.5px] font-semibold text-[#1e293b] shrink-0">
                        {row.day}
                      </span>
                      <div className="flex items-center gap-1.5 flex-1 min-w-0">
                        <select
                          disabled={!row.open}
                          value={row.start}
                          onChange={(e) =>
                            setHours((prev) =>
                              prev.map((d, i) =>
                                i === idx ? { ...d, start: e.target.value } : d
                              )
                            )
                          }
                          className="h-8 flex-1 min-w-0 rounded-md border border-[#e2e8f0] bg-white px-2 text-[11.5px] text-[#334155] disabled:opacity-45 tabular-nums"
                        >
                          {TIME_OPTIONS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                        <span className="text-[11px] text-[#64748b]">to</span>
                        <select
                          disabled={!row.open}
                          value={row.end}
                          onChange={(e) =>
                            setHours((prev) =>
                              prev.map((d, i) =>
                                i === idx ? { ...d, end: e.target.value } : d
                              )
                            )
                          }
                          className="h-8 flex-1 min-w-0 rounded-md border border-[#e2e8f0] bg-white px-2 text-[11.5px] text-[#334155] disabled:opacity-45 tabular-nums"
                        >
                          {TIME_OPTIONS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={row.open}
                        aria-label={`Toggle ${row.day}`}
                        onClick={() =>
                          setHours((prev) =>
                            prev.map((d, i) =>
                              i === idx ? { ...d, open: !d.open } : d
                            )
                          )
                        }
                        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
                          row.open ? 'bg-[#084b9a]' : 'bg-[#cbd5e1]'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                            row.open ? 'left-[22px]' : 'left-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}

            {/* ============== TAB 3: SERVICES OFFERED ============== */}
            {activeTab === 'services' && (
              <motion.section
                key="manage-services"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="rounded-xl border border-[#e6ecf2] bg-white p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 h-5 w-[3px] rounded-full bg-[#0082c8]" />
                    <div>
                      <h2 className="text-[15.5px] font-semibold text-[#084b9a]">
                        Services Offered
                      </h2>
                      <p className="text-[11.5px] text-[#64748b] tabular-nums">
                        {services.length} {services.length === 1 ? 'service' : 'services'} listed
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={openAddService}
                    className="rounded-lg border border-[#084b9a] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#084b9a] hover:bg-[#ebf4ff] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Add service(s)
                  </button>
                </div>

                {services.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#cbd5e1] py-12 text-center text-[13px] text-[#64748b]">
                    No services listed yet. Click <strong>Add service(s)</strong> to get started.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {services.map((svc, idx) => (
                      <div
                        key={svc.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#e6ecf2] bg-white px-4 py-3.5"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eaf2fc] text-[12px] font-bold text-[#084b9a] tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <div className="min-w-0">
                            <p className="text-[13.5px] font-semibold text-[#0f172a]">
                              {svc.name}
                            </p>
                            <p className="mt-0.5 text-[12px] text-[#64748b] line-clamp-1">
                              {svc.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-[12.5px] font-medium text-[#334155] tabular-nums whitespace-nowrap">
                            {formatServicePrice(svc)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteService(svc.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#fef2f2] px-2.5 py-1.5 text-[12px] font-semibold text-[#dc2626] hover:bg-[#fee2e2] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditService(svc)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#ebf4ff] px-2.5 py-1.5 text-[12px] font-semibold text-[#084b9a] hover:bg-[#dbeafe] cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.section>
            )}

            {/* ============== TAB 4: MEDIA & BRANDING ============== */}
            {activeTab === 'media' && (
              <motion.section
                key="manage-media"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="rounded-xl border border-[#e6ecf2] bg-white p-6 space-y-5"
              >
                <div className="flex items-start gap-2.5">
                  <Hourglass className="mt-0.5 h-5 w-5 text-[#00aeef] shrink-0" />
                  <div>
                    <h2 className="text-[15.5px] font-semibold text-[#0f172a]">
                      Media & Branding
                    </h2>
                    <p className="text-[12px] text-[#64748b]">
                      Showcase your work
                    </p>
                  </div>
                </div>

                <div>
                  <p className="mb-3 text-[13px] font-semibold text-[#0f172a]">
                    Uploaded business photos
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {gallery.map((imgSrc, idx) => (
                      <div key={idx} className="relative">
                        <input
                          ref={(el) => {
                            slotInputRefs.current[idx] = el;
                          }}
                          type="file"
                          accept="image/png,image/jpeg"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              readImageFile(file, (url) =>
                                updateGallerySlot(idx, url)
                              );
                            }
                          }}
                        />

                        {imgSrc ? (
                          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#e2e8f0] bg-slate-100">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={imgSrc}
                              alt={`Uploaded photo ${idx + 1}`}
                              className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-x-0 bottom-0 flex items-center justify-end gap-3 bg-gradient-to-t from-black/75 via-black/45 to-transparent px-3 py-2.5">
                              <button
                                type="button"
                                onClick={() => updateGallerySlot(idx, null)}
                                className="text-[12px] font-semibold text-[#fca5a5] hover:text-[#fecaca] cursor-pointer"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => slotInputRefs.current[idx]?.click()}
                                className="text-[12px] font-semibold text-white hover:underline cursor-pointer"
                              >
                                Upload
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => slotInputRefs.current[idx]?.click()}
                            className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-xl border border-dashed border-[#cbd5e1] bg-[#fafbfd] hover:border-[#00aeef] hover:bg-[#f4fbff] transition-colors cursor-pointer"
                          >
                            <Plus className="h-5 w-5 text-[#64748b] mb-1.5" />
                            <span className="text-[12.5px] font-medium text-[#334155]">
                              Add photo
                            </span>
                            <span className="mt-0.5 text-[11px] text-[#94a3b8]">
                              PNG or JPG(Max 5MB)
                            </span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Add / Edit Service Modal */}
      <AnimatePresence>
        {serviceModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setServiceModalOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16 }}
              className="w-full max-w-[520px] rounded-2xl border border-[#e6ecf2] bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <ClipboardList className="mt-0.5 h-5 w-5 text-[#00aeef] shrink-0" />
                  <div>
                    <h3 className="text-[16px] font-semibold text-[#0f172a]">
                      {editingServiceId ? 'Edit Service offered' : 'Add Service offered'}
                    </h3>
                    <p className="text-[12px] text-[#64748b]">
                      Provide your name of the service and its description.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setServiceModalOpen(false)}
                  aria-label="Close service modal"
                  className="rounded-lg p-1 text-[#64748b] hover:bg-[#f1f5f9] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveService} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
                    Service Name
                  </label>
                  <input
                    type="text"
                    value={svcName}
                    onChange={(e) => setSvcName(e.target.value)}
                    placeholder="e.g ENT Consultations"
                    required
                    className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13px] focus:border-[#00aeef] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
                    Service Description
                  </label>
                  <textarea
                    rows={3}
                    value={svcDesc}
                    onChange={(e) => setSvcDesc(e.target.value)}
                    placeholder="e.g Describe what is included, who it is for, and what customers can expect..."
                    className="w-full rounded-lg border border-[#d6dfe8] px-3 py-2 text-[13px] focus:border-[#00aeef] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[12.5px] font-medium text-[#334155]">
                    Pricing method
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(
                      [
                        ['starting_from', 'Starting from'],
                        ['fixed', 'Fixed price'],
                        ['range', 'Price range'],
                        ['quotation', 'Request quotation'],
                      ] as [PricingMethod, string][]
                    ).map(([val, label]) => {
                      const active = svcMethod === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setSvcMethod(val)}
                          className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-left text-[11.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'border-[#084b9a] bg-[#f4f9ff] text-[#084b9a]'
                              : 'border-[#d6dfe8] bg-white text-[#475569] hover:bg-[#f8fafc]'
                          }`}
                        >
                          <span
                            className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
                              active ? 'border-[#084b9a]' : 'border-[#cbd5e1]'
                            }`}
                          >
                            {active && (
                              <span className="h-2 w-2 rounded-full bg-[#084b9a]" />
                            )}
                          </span>
                          <span className="truncate">{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {svcMethod !== 'quotation' && (
                  <div
                    className={`grid gap-3 ${
                      svcMethod === 'range' ? 'grid-cols-2' : 'grid-cols-1'
                    }`}
                  >
                    <div>
                      <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
                        {svcMethod === 'range' ? 'Minimum Price' : 'Price'}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={svcPrice}
                        onChange={(e) => setSvcPrice(e.target.value)}
                        placeholder="Ksh 0"
                        className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13px] tabular-nums focus:border-[#00aeef] focus:outline-none"
                      />
                    </div>
                    {svcMethod === 'range' && (
                      <div>
                        <label className="mb-1 block text-[12.5px] font-medium text-[#334155]">
                          Maximum Price
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={svcMaxPrice}
                          onChange={(e) => setSvcMaxPrice(e.target.value)}
                          placeholder="Ksh 0"
                          className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13px] tabular-nums focus:border-[#00aeef] focus:outline-none"
                        />
                      </div>
                    )}
                  </div>
                )}

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setServiceModalOpen(false)}
                    className="rounded-full border border-[#d6dfe8] bg-white px-5 py-2 text-[13px] font-medium text-[#334155] hover:bg-[#f8fafc] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-full bg-[#00449e] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#00357c] cursor-pointer"
                  >
                    Save service
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
