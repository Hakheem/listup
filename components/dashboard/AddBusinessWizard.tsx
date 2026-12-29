'use client';

import React, { useMemo, useRef, useState } from 'react';
import RichTextEditor from '@/components/ui/RichTextEditor';
import {
  XCircle,
  ShieldCheck,
  Check,
  FileText,
  Hourglass,
  ClipboardList,
  ImagePlus,
  BadgeCheck,
  ArrowLeft,
  ArrowRight,
  Plus,
  Trash2,
  Pencil,
  Globe,
  Mail,
  Map as MapIcon,
  Users,
  TrendingUp,
  Star,
  Sparkles,
  BarChart3,
  SearchX,
  Share2,
  X,
} from 'lucide-react';import {
  FacebookIcon as Facebook,
  InstagramIcon as Instagram,
  YoutubeIcon,
} from '@/components/icons/SocialIcons';

import { AnimatePresence, motion } from 'motion/react';
import {
  CATEGORY_SUBCATEGORIES,
  DayHour,
  INITIAL_HOURS,
  KENYA_COUNTIES,
  PricingMethod,
  READINESS_QUESTIONS,
  TIME_OPTIONS,
  WizardService,
  formatServicePrice,
} from '@/lib/data/wizard-data';
import { Business, ReadinessTask } from '@/lib/data/types';

interface AddBusinessWizardProps {
  onCancel: () => void;
  onComplete: (business: Business, growthSupport: boolean, gapCount: number) => void;
}

const STEPS = [
  { num: '01', id: 1, title: 'Business Information', subtitle: 'Tell us about your business' },
  { num: '02', id: 2, title: 'Services & Hours', subtitle: 'Provide business activities' },
  { num: '03', id: 3, title: 'Media & Branding', subtitle: 'Showcase your work' },
  { num: '04', id: 4, title: 'Digital Readiness', subtitle: 'Check your online presence' },
  { num: '05', id: 5, title: 'Review', subtitle: 'Confirm and Submit' },
];

export default function AddBusinessWizard({
  onCancel,
  onComplete,
}: AddBusinessWizardProps) {
  const [step, setStep] = useState<number>(1);
  const [readinessSubView, setReadinessSubView] = useState<'questions' | 'results'>('questions');

  // Step 1: Business Information
  const [name, setName] = useState('');
  const [slogan, setSlogan] = useState('');
  const [logoUrl, setLogoUrl] = useState<string>('');
  const [coverUrl, setCoverUrl] = useState<string>('');
  const [description, setDescription] = useState('');

  const [category, setCategory] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [county, setCounty] = useState('');
  const [subCounty, setSubCounty] = useState('');
  const [address, setAddress] = useState('');
  const [facebook, setFacebook] = useState('');
  const [instagram, setInstagram] = useState('');
  const [tiktok, setTiktok] = useState('');
  const [twitter, setTwitter] = useState('');
  const [website, setWebsite] = useState('');
  const [youtube, setYoutube] = useState('');
  const [stepError, setStepError] = useState('');

  // Step 2: Hours & Services
  const [hours, setHours] = useState<DayHour[]>(INITIAL_HOURS);
  const [services, setServices] = useState<WizardService[]>([]);
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [svcName, setSvcName] = useState('');
  const [svcDesc, setSvcDesc] = useState('');
  const [svcMethod, setSvcMethod] = useState<PricingMethod>('starting_from');
  const [svcPrice, setSvcPrice] = useState('');
  const [svcMaxPrice, setSvcMaxPrice] = useState('');

  // Step 3: Media & Branding (9 slots)
  const [gallery, setGallery] = useState<(string | null)[]>(Array(9).fill(null));
  const logoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const slotInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Step 4: Digital Readiness
  const [answers, setAnswers] = useState<Record<string, boolean>>({
    logo: true,
    website: false,
    email: false,
    google: false,
    social: false,
    marketing: false,
    reviews: false,
  });
  const [growthSupport, setGrowthSupport] = useState(true);

  // Step 5: Confirmation
  const [authorized, setAuthorized] = useState(true);

  // Derived values
  const availableSubCategories = category ? CATEGORY_SUBCATEGORIES[category] || [] : [];
  const availableSubCounties = county ? KENYA_COUNTIES[county] || [] : [];

  const readinessScore = useMemo(
    () =>
      READINESS_QUESTIONS.reduce(
        (sum, q) => sum + (answers[q.id] ? q.weight : 0),
        0
      ),
    [answers]
  );

  const readinessGaps = useMemo(
    () =>
      READINESS_QUESTIONS.filter((q) => !answers[q.id]).sort(
        (a, b) => a.impactOrder - b.impactOrder
      ),
    [answers]
  );

  // File helper
  const readImageFile = (file: File, onLoad: (dataUrl: string) => void) => {
    if (!file.type.startsWith('image/')) return;
    if (file.size > 5 * 1024 * 1024) {
      setStepError('Image must be PNG or JPG under 5MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onLoad(reader.result);
    };
    reader.readAsDataURL(file);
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

  const openEditService = (svc: WizardService) => {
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
    const payload: WizardService = {
      id: editingServiceId || `svc-${Date.now()}`,
      name: svcName.trim(),
      description: svcDesc.trim() || 'Service offered at our business premises.',
      pricingMethod: svcMethod,
      price: svcPrice.trim() || '0',
      maxPrice: svcMaxPrice.trim() || svcPrice.trim() || '0',
    };
    if (editingServiceId) {
      setServices((prev) => prev.map((s) => (s.id === editingServiceId ? payload : s)));
    } else {
      setServices((prev) => [...prev, payload]);
    }
    setServiceModalOpen(false);
  };

  // Step navigation
  const handleContinue = () => {
    setStepError('');
    if (step === 1) {
      if (!name.trim()) {
        setStepError('Please enter your business name to continue.');
        return;
      }
      if (!category) {
        setStepError('Please select a business category.');
        return;
      }
      if (!phone.trim() && !email.trim()) {
        setStepError('Please provide at least a phone number or email address.');
        return;
      }
      setStep(2);
      return;
    }
    if (step === 2) {
      setStep(3);
      return;
    }
    if (step === 3) {
      setStep(4);
      setReadinessSubView('questions');
      return;
    }
    if (step === 4) {
      if (readinessSubView === 'questions') {
        setReadinessSubView('results');
      } else {
        setStep(5);
      }
      return;
    }
  };

  const handleBack = () => {
    setStepError('');
    if (step === 1) {
      onCancel();
      return;
    }
    if (step === 4 && readinessSubView === 'results') {
      setReadinessSubView('questions');
      return;
    }
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmitFinal = () => {
    if (!authorized) {
      setStepError('Please confirm that you are authorised to represent this business.');
      return;
    }
    const initials = name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toLowerCase() || '')
      .join('');

    const mappedTasks: ReadinessTask[] = READINESS_QUESTIONS.map((q) => ({
      id: `task-${Date.now()}-${q.id}`,
      label: q.recommendationTitle,
      weight: q.weight,
      completed: Boolean(answers[q.id]),
    }));

    const firstOpenDay = hours.find((h) => h.open);
    const hoursLabel = firstOpenDay
      ? `${firstOpenDay.start} – ${firstOpenDay.end}`
      : 'By appointment';

    const newBusiness: Business = {
      id: `biz-${Date.now()}`,
      name: name.trim(),
      slogan: slogan.trim() || undefined,
      category: category || 'Professional Services',
      subCategory: subCategory || undefined,
      location: `${subCounty || address || 'Westlands'}, ${county || 'Nairobi'}`,
      county: county || undefined,
      subCounty: subCounty || undefined,
      address: address.trim() || undefined,
      status: 'pending',
      image: coverUrl || gallery.find(Boolean) || '/images/tech-solutions.jpg',
      logoUrl: logoUrl || undefined,
      monogram: initials || undefined,
      monogramStyle: initials ? 'bold' : 'icon',
      views: 0,
      clicks: 0,
      enquiries: 0,
      footerNote: "We're reviewing your listing",
      phone: phone.trim() || whatsapp.trim() || '+254 700 000 000',
      whatsapp: whatsapp.trim() || undefined,
      email: email.trim() || 'hello@business.co.ke',
      website:
        website.trim() ||
        `${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '')}.co.ke`,
      social: {
        facebook: facebook.trim() || undefined,
        instagram: instagram.trim() || undefined,
        tiktok: tiktok.trim() || undefined,
        twitter: twitter.trim() || undefined,
        youtube: youtube.trim() || undefined,
      },
      description:
        description.trim() ||
        slogan.trim() ||
        `${name.trim()} listed on BiznaMtaani workspace.`,
      hours: hoursLabel,
      hoursSchedule: hours,
      services,
      gallery,
      tasks: mappedTasks,
    };

    onComplete(newBusiness, growthSupport, readinessGaps.length);
  };

  const renderQuestionIcon = (icon: string) => {
    const cls = 'h-4 w-4 text-[#475569]';
    switch (icon) {
      case 'sparkles':
        return <Sparkles className={cls} />;
      case 'globe':
        return <Globe className={cls} />;
      case 'mail':
        return <Mail className={cls} />;
      case 'map':
        return <MapIcon className={cls} />;
      case 'users':
        return <Users className={cls} />;
      case 'trending':
        return <TrendingUp className={cls} />;
      default:
        return <Star className={cls} />;
    }
  };

  // Radial ring math
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - readinessScore / 100);

  return (
    <div className="space-y-5">
      {/* Persistent Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[21px] sm:text-[23px] font-semibold tracking-[-0.02em] text-[#0f172a]">
            Add Business Listings
          </h1>
          <p className="mt-0.5 text-[13px] text-[#475569]">
            Join Kenya&rsquo;s premier business network in just a few steps
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-2 rounded-full border border-[#f5c8cc] bg-white px-4 py-2 text-[13px] font-semibold text-[#dc2626] hover:bg-[#fef2f2] transition-colors cursor-pointer whitespace-nowrap"
          >
            <XCircle className="h-4 w-4" />
            <span>Cancel Listing</span>
          </button>

          {step === 4 && (
            <button
              type="button"
              onClick={() => {
                setGrowthSupport(false);
                setStep(5);
              }}
              className="px-3 py-2 text-[13.5px] font-semibold text-[#334155] hover:text-[#084b9a] transition-colors cursor-pointer"
            >
              Skip
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Progress Rail */}
        <aside className="lg:col-span-3 rounded-xl border border-[#e6ecf2] bg-white p-5 flex flex-col justify-between lg:min-h-[540px]">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.06em] text-[#64748b] uppercase mb-5">
              Your Progress
            </p>

            <ol className="relative space-y-6">
              {STEPS.map((item, idx) => {
                const isCompleted = step > item.id;
                const isActive = step === item.id;
                const isLast = idx === STEPS.length - 1;
                return (
                  <li key={item.id} className="relative flex items-start gap-3">
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className={`absolute left-[15px] top-8 h-[calc(100%-8px)] w-[1.5px] ${
                          isCompleted || isActive ? 'bg-[#00aeef]' : 'bg-[#e2e8f0]'
                        }`}
                      />
                    )}

                    <button
                      type="button"
                      disabled={item.id > step}
                      onClick={() => {
                        if (item.id <= step) {
                          setStep(item.id);
                          if (item.id === 4) setReadinessSubView('questions');
                        }
                      }}
                      className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[12px] font-semibold tabular-nums transition-colors ${
                        isCompleted
                          ? 'border-[#00aeef] bg-[#00aeef] text-white cursor-pointer'
                          : isActive
                          ? 'border-[#00aeef] bg-white text-[#00aeef] ring-4 ring-[#e0f4fd] cursor-pointer'
                          : 'border-[#cbd5e1] bg-white text-[#64748b] cursor-default'
                      }`}
                    >
                      {isCompleted ? <Check className="h-4 w-4 stroke-[2.5]" /> : item.num}
                    </button>

                    <div className="min-w-0 pt-0.5">
                      <p
                        className={`text-[13px] font-semibold leading-snug ${
                          isCompleted || isActive ? 'text-[#0096dc]' : 'text-[#334155]'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[11.5px] leading-snug text-[#64748b]">
                        {item.subtitle}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="mt-8 rounded-xl border border-[#eef2f6] bg-[#fafbfd] p-3.5 flex items-start gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#fef3c7] text-[#b45309]">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[11.5px] font-semibold text-[#1e293b]">
                Your information is protected
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#64748b]">
                We only show contact details you choose to make public.
              </p>
            </div>
          </div>
        </aside>

        {/* Right Active Step Panel */}
        <div className="lg:col-span-9 space-y-5">
          {stepError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-[13px] text-red-700">
              {stepError}
            </div>
          )}

          <AnimatePresence mode="wait">
            {/* =============== STEP 1: BUSINESS INFORMATION =============== */}
            {step === 1 && (
              <motion.section
                key="wiz-step-1"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="rounded-xl border border-[#e6ecf2] bg-white p-6 space-y-5"
              >
                <div className="flex items-start gap-2.5">
                  <FileText className="mt-0.5 h-5 w-5 text-[#00aeef] shrink-0" />
                  <div>
                    <h2 className="text-[15.5px] font-semibold text-[#0f172a]">
                      Basic Information
                    </h2>
                    <p className="text-[12px] text-[#64748b]">
                      Provide your business name, logo
                    </p>
                  </div>
                </div>

                {/* Name & Slogan */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                      Business Name <span className="text-[#ef4444]">*</span>
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter Business Name"
                      className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3.5 text-[13px] focus:border-[#00aeef] focus:outline-none focus:ring-2 focus:ring-[#00aeef]/15"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                      Business Slogan
                    </label>
                    <input
                      type="text"
                      value={slogan}
                      onChange={(e) => setSlogan(e.target.value)}
                      placeholder="Slogan here"
                      className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3.5 text-[13px] focus:border-[#00aeef] focus:outline-none focus:ring-2 focus:ring-[#00aeef]/15"
                    />
                  </div>
                </div>

                {/* Logo & Cover Uploaders */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                      Business Logo <span className="text-[#ef4444]">*</span>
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
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const file = e.dataTransfer.files?.[0];
                        if (file) readImageFile(file, setLogoUrl);
                      }}
                      className="relative flex h-[96px] flex-col items-center justify-center rounded-xl border border-dashed border-[#cbd5e1] bg-[#fafbfd] hover:border-[#00aeef] hover:bg-[#f4fbff] transition-colors cursor-pointer overflow-hidden"
                    >
                      {logoUrl ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={logoUrl}
                            alt="Uploaded business logo"
                            className="h-full w-full object-contain p-2"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setLogoUrl('');
                            }}
                            className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-medium text-[#dc2626] shadow-xs cursor-pointer"
                          >
                            Remove
                          </button>
                        </>
                      ) : (
                        <>
                          <p className="text-[13px] font-medium text-[#1e293b]">
                            Click or drag logo
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#64748b]">
                            PNG or JPG(Max 5MB)
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                      Business Cover Photo <span className="text-[#ef4444]">*</span>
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
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const file = e.dataTransfer.files?.[0];
                        if (file) readImageFile(file, setCoverUrl);
                      }}
                      className="relative flex h-[96px] flex-col items-center justify-center rounded-xl border border-dashed border-[#cbd5e1] bg-[#fafbfd] hover:border-[#00aeef] hover:bg-[#f4fbff] transition-colors cursor-pointer overflow-hidden"
                    >
                      {coverUrl ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={coverUrl}
                            alt="Uploaded cover photo"
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCoverUrl('');
                            }}
                            className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-medium text-[#dc2626] shadow-xs cursor-pointer"
                          >
                            Remove
                          </button>
                        </>
                      ) : (
                        <>
                          <p className="text-[13px] font-medium text-[#1e293b]">
                            Click or drag cover photo
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#64748b]">
                            PNG or JPG(Max 5MB)
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Rich Text Description Editor */}
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                    Business Description <span className="text-[#ef4444]">*</span>
                  </label>
                  <RichTextEditor
                    value={description}
                    onChange={setDescription}
                    placeholder="Describe what makes your business stand out..."
                  />
                </div>

                {/* Category & Sub-Category */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                      Category <span className="text-[#ef4444]">*</span>
                    </label>
                    <select
                      value={category}
                      onChange={(e) => {
                        setCategory(e.target.value);
                        setSubCategory('');
                      }}
                      className="h-10 w-full rounded-lg border border-[#d6dfe8] bg-white px-3 text-[13px] text-[#0f172a] focus:border-[#00aeef] focus:outline-none"
                    >
                      <option value="">Select Category</option>
                      {Object.keys(CATEGORY_SUBCATEGORIES).map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                      Sub-Category <span className="text-[#ef4444]">*</span>
                    </label>
                    <select
                      value={subCategory}
                      onChange={(e) => setSubCategory(e.target.value)}
                      disabled={!category}
                      className="h-10 w-full rounded-lg border border-[#d6dfe8] bg-white px-3 text-[13px] text-[#0f172a] disabled:bg-[#f8fafc] disabled:text-[#94a3b8] focus:border-[#00aeef] focus:outline-none"
                    >
                      <option value="">Select Sub-Category</option>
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
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                      Phone Number <span className="text-[#ef4444]">*</span>
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="07 xxxxxxx"
                      className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13px] focus:border-[#00aeef] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                      WhatsApp Number <span className="text-[#ef4444]">*</span>
                    </label>
                    <input
                      type="tel"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="07 xxxxxxx"
                      className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13px] focus:border-[#00aeef] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                      Email Address <span className="text-[#ef4444]">*</span>
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="business@example.com"
                      className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13px] focus:border-[#00aeef] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Location Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                      County <span className="text-[#ef4444]">*</span>
                    </label>
                    <select
                      value={county}
                      onChange={(e) => {
                        setCounty(e.target.value);
                        setSubCounty('');
                      }}
                      className="h-10 w-full rounded-lg border border-[#d6dfe8] bg-white px-3 text-[13px] focus:border-[#00aeef] focus:outline-none"
                    >
                      <option value="">Select County</option>
                      {Object.keys(KENYA_COUNTIES).map((cty) => (
                        <option key={cty} value={cty}>
                          {cty === 'UasinGishu' ? 'Uasin Gishu' : cty}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                      Sub-county
                    </label>
                    <select
                      value={subCounty}
                      onChange={(e) => setSubCounty(e.target.value)}
                      disabled={!county}
                      className="h-10 w-full rounded-lg border border-[#d6dfe8] bg-white px-3 text-[13px] disabled:bg-[#f8fafc] disabled:text-[#94a3b8] focus:border-[#00aeef] focus:outline-none"
                    >
                      <option value="">Select Sub-County</option>
                      {availableSubCounties.map((sc) => (
                        <option key={sc} value={sc}>
                          {sc}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                      Physical Address <span className="text-[#ef4444]">*</span>
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="e.g Biashara street"
                      className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13px] focus:border-[#00aeef] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Social & Links */}
                <div className="pt-1">
                  <h3 className="text-[13.5px] font-semibold text-[#0f172a] mb-3">
                    Social & Links
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    <div>
                      <label className="mb-1 block text-[11.5px] font-medium text-[#475569]">
                        Facebook
                      </label>
                      <div className="flex h-10 overflow-hidden rounded-lg border border-[#d6dfe8] focus-within:border-[#00aeef]">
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
                        Instagram
                      </label>
                      <div className="flex h-10 overflow-hidden rounded-lg border border-[#d6dfe8] focus-within:border-[#00aeef]">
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
                        TikTok
                      </label>
                      <div className="flex h-10 overflow-hidden rounded-lg border border-[#d6dfe8] focus-within:border-[#00aeef]">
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
                        X (Twitter)
                      </label>
                      <div className="flex h-10 overflow-hidden rounded-lg border border-[#d6dfe8] focus-within:border-[#00aeef]">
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
                      <div className="flex h-10 overflow-hidden rounded-lg border border-[#d6dfe8] focus-within:border-[#00aeef]">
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
                      <div className="flex h-10 overflow-hidden rounded-lg border border-[#d6dfe8] focus-within:border-[#00aeef]">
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

            {/* =============== STEP 2: SERVICES & HOURS =============== */}
            {step === 2 && (
              <motion.div
                key="wiz-step-2"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="space-y-5"
              >
                {/* Business Hours Card */}
                <section className="rounded-xl border border-[#e6ecf2] bg-white p-6 space-y-4">
                  <div className="flex items-start gap-2.5">
                    <Hourglass className="mt-0.5 h-5 w-5 text-[#00aeef] shrink-0" />
                    <div>
                      <h2 className="text-[15.5px] font-semibold text-[#0f172a]">
                        Business Hours
                      </h2>
                      <p className="text-[12px] text-[#64748b]">
                        Provide your business operational hours.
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
                </section>

                {/* Services Card */}
                <section className="rounded-xl border border-[#e6ecf2] bg-white p-6 space-y-4">
                  <div className="flex items-start gap-2.5 pb-3 border-b border-[#f1f5f9]">
                    <ClipboardList className="mt-0.5 h-5 w-5 text-[#00aeef] shrink-0" />
                    <div>
                      <h2 className="text-[15.5px] font-semibold text-[#0f172a]">
                        Services
                      </h2>
                      <p className="text-[12px] text-[#64748b]">
                        Provide services you offer at your business premises.
                      </p>
                    </div>
                  </div>

                  {services.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#f1f5f9] text-[#64748b]">
                        <SearchX className="h-6 w-6" />
                      </span>
                      <p className="text-[13.5px] font-semibold text-[#475569]">
                        No services added!
                      </p>
                      <button
                        type="button"
                        onClick={openAddService}
                        className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#00aeef] hover:text-[#0284c7] cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Add service</span>
                      </button>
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
                              onClick={() =>
                                setServices((prev) =>
                                  prev.filter((s) => s.id !== svc.id)
                                )
                              }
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

                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          onClick={openAddService}
                          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0096dc] hover:text-[#084b9a] cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Add service offered</span>
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              </motion.div>
            )}

            {/* =============== STEP 3: MEDIA & BRANDING =============== */}
            {step === 3 && (
              <motion.section
                key="wiz-step-3"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="rounded-xl border border-[#e6ecf2] bg-white p-6 space-y-5"
              >
                <div className="flex items-start gap-2.5">
                  <ImagePlus className="mt-0.5 h-5 w-5 text-[#00aeef] shrink-0" />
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
                    Upload business photos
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
                              readImageFile(file, (dataUrl) => {
                                setGallery((prev) =>
                                  prev.map((item, i) => (i === idx ? dataUrl : item))
                                );
                              });
                            }
                          }}
                        />

                        {imgSrc ? (
                          <div className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[#e2e8f0] bg-slate-100">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={imgSrc}
                              alt={`Business gallery photo ${idx + 1}`}
                              className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-x-0 bottom-0 flex items-center justify-end gap-3 bg-gradient-to-t from-black/75 via-black/45 to-transparent px-3 py-2.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setGallery((prev) =>
                                    prev.map((item, i) => (i === idx ? null : item))
                                  )
                                }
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

            {/* =============== STEP 4: DIGITAL READINESS =============== */}
            {step === 4 && (
              <motion.section
                key={`wiz-step-4-${readinessSubView}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="rounded-xl border border-[#e6ecf2] bg-white p-6 space-y-5"
              >
                <div className="flex items-start gap-2.5 pb-3 border-b border-[#f1f5f9]">
                  <BadgeCheck className="mt-0.5 h-5 w-5 text-[#00aeef] shrink-0" />
                  <div>
                    <h2 className="text-[15.5px] font-semibold text-[#0f172a]">
                      Digital Readiness
                    </h2>
                    <p className="text-[12px] text-[#64748b]">
                      Check your online presence
                    </p>
                  </div>
                </div>

                {readinessSubView === 'questions' ? (
                  <div className="divide-y divide-[#eef2f6]">
                    {READINESS_QUESTIONS.map((q) => {
                      const val = answers[q.id];
                      return (
                        <div
                          key={q.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f1f5f9]">
                              {renderQuestionIcon(q.icon)}
                            </span>
                            <div className="min-w-0">
                              <p className="text-[10.5px] font-bold tracking-[0.06em] text-[#334155] uppercase">
                                {q.code} · {q.categoryLabel}
                              </p>
                              <p className="mt-0.5 text-[13px] text-[#475569]">
                                {q.question}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setAnswers((prev) => ({ ...prev, [q.id]: true }))
                              }
                              className={`min-w-[54px] rounded-lg border px-3 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer ${
                                val === true
                                  ? 'border-[#084b9a] bg-[#eff6ff] text-[#084b9a]'
                                  : 'border-[#d6dfe8] bg-white text-[#475569] hover:bg-[#f8fafc]'
                              }`}
                            >
                              Yes
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setAnswers((prev) => ({ ...prev, [q.id]: false }))
                              }
                              className={`min-w-[74px] rounded-lg border px-3 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                val === false
                                  ? 'border-[#084b9a] bg-[#eff6ff] text-[#084b9a]'
                                  : 'border-[#d6dfe8] bg-white text-[#475569] hover:bg-[#f8fafc]'
                              }`}
                            >
                              Not Yet
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
                      {/* Navy Score Ring Card */}
                      <div className="md:col-span-4 flex flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-[#074da1] to-[#003170] p-6 text-center text-white">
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
                            ? 'Strong foundation'
                            : readinessScore >= 50
                            ? 'Building momentum'
                            : 'Ready to grow'}
                        </p>
                        <p className="mt-1 text-[12px] leading-snug text-white/80 max-w-[200px]">
                          {readinessGaps.length}{' '}
                          {readinessGaps.length === 1
                            ? 'opportunity'
                            : 'opportunities'}{' '}
                          can improve how customers find and trust you
                        </p>
                        <button
                          type="button"
                          onClick={() => setReadinessSubView('questions')}
                          className="mt-4 text-[12.5px] font-semibold text-[#fbbf24] hover:underline cursor-pointer"
                        >
                          Change my answers
                        </button>
                      </div>

                      {/* Priority Recommendations */}
                      <div className="md:col-span-8 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-[14.5px] font-semibold text-[#0f172a]">
                              Your priority recommendations
                            </h3>
                            <p className="text-[12px] text-[#64748b]">
                              Based on the gaps with the greatest customer impact
                            </p>
                          </div>
                          <span className="rounded-full bg-[#fef3c7] px-2.5 py-1 text-[11px] font-semibold text-[#92400e] whitespace-nowrap tabular-nums">
                            {readinessGaps.length} actions
                          </span>
                        </div>

                        {readinessGaps.length === 0 ? (
                          <div className="rounded-xl border border-[#d7ebd9] bg-[#f4faf4] p-5 text-[13px] text-[#2e7d32]">
                            Every digital readiness check is complete. Your listing is set up for strong local visibility!
                          </div>
                        ) : (
                          readinessGaps.slice(0, 3).map((gap, i) => (
                            <div
                              key={gap.id}
                              className="flex items-start gap-3 rounded-xl border border-[#e6ecf2] bg-white p-4"
                            >
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#fef6e7] text-[12px] font-bold text-[#b45309] tabular-nums">
                                {i + 1}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="text-[13.5px] font-semibold text-[#0f172a]">
                                    {gap.recommendationTitle}
                                  </p>
                                  {i === 0 && (
                                    <span className="rounded bg-[#fef3c7] px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-[#92400e]">
                                      HIGHEST IMPACT
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 text-[12px] text-[#64748b]">
                                  {gap.recommendationDesc}
                                </p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Warm Peach Explanation Banner */}
                    <div className="flex items-start gap-3 rounded-xl border border-[#f2d0b6] bg-[#fef7f2] px-4 py-3.5">
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#c2410c]" />
                      <div>
                        <p className="text-[12.5px] font-semibold text-[#9a3412]">
                          What happens if I continue with recommendations?
                        </p>
                        <p className="mt-0.5 text-[12px] leading-relaxed text-[#9a3412]/85">
                          We&rsquo;ll save this improvement plan and create a support request. A BiznaMtaani advisor can help you prioritise services after your listing is approved. There&rsquo;s no obligation to purchase.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </motion.section>
            )}

            {/* =============== STEP 5: REVIEW & SUBMIT =============== */}
            {step === 5 && (
              <motion.section
                key="wiz-step-5"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="rounded-xl border border-[#e6ecf2] bg-white p-6 space-y-5"
              >
                <div className="flex items-start gap-2.5">
                  <BadgeCheck className="mt-0.5 h-5 w-5 text-[#00aeef] shrink-0" />
                  <div>
                    <h2 className="text-[15.5px] font-semibold text-[#0f172a]">
                      Review your listings
                    </h2>
                    <p className="text-[12px] text-[#64748b]">
                      Check your information before sending it to our verification team
                    </p>
                  </div>
                </div>

                {/* Cover Banner Preview */}
                <div className="relative h-48 w-full overflow-hidden rounded-xl bg-slate-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverUrl || gallery.find(Boolean) || '/images/tech-solutions.jpg'}
                    alt={name || 'Business preview'}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-end gap-3 text-white">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white/95 text-[#0f172a] font-bold shadow-sm">
                      {logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={logoUrl}
                          alt="Logo preview"
                          className="h-full w-full object-contain p-1"
                        />
                      ) : (
                        <span>{(name || 'B').slice(0, 2).toUpperCase()}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[17px] font-bold truncate">
                        {name || 'Business Name'}
                      </h3>
                      <p className="text-[12px] text-white/85 truncate">
                        {slogan ||
                          description.replace(/<[^>]+>/g, ' ').trim() ||
                          'Business Description'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Basic Information Summary */}
                <div className="rounded-xl border border-[#edf2f6] bg-[#f9fbfd] p-4">
                  <p className="mb-3 text-[10.5px] font-bold tracking-[0.06em] text-[#334155] uppercase">
                    Basic Information
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-x-4 gap-y-3 text-[12px]">
                    {[
                      ['Category', category || '—'],
                      ['Sub-Category', subCategory || '—'],
                      ['Phone No.', phone || '—'],
                      ['WhatsApp No.', whatsapp || '—'],
                      ['Email Address', email || '—'],
                      ['County', county || '—'],
                      ['Sub-County', subCounty || '—'],
                      ['Physical Address', address || '—'],
                      ['Website', website || '—'],
                      ['Facebook', facebook || '—'],
                      ['Instagram', instagram || '—'],
                      ['TikTok', tiktok || '—'],
                      ['YouTube', youtube || '—'],
                    ].map(([lbl, val]) => (
                      <div key={lbl} className="min-w-0">
                        <p className="font-semibold text-[#334155]">{lbl}</p>
                        <p className="mt-0.5 text-[#64748b] truncate">{val}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Business Hours Summary */}
                <div className="rounded-xl border border-[#edf2f6] bg-[#f9fbfd] p-4">
                  <p className="mb-3 text-[10.5px] font-bold tracking-[0.06em] text-[#334155] uppercase">
                    Business Hours
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2.5 text-[12px]">
                    {hours.map((row) => (
                      <div key={row.day}>
                        <p className="font-semibold text-[#334155]">{row.day}</p>
                        <p className="mt-0.5 text-[#64748b] tabular-nums">
                          {row.open ? `${row.start} - ${row.end}` : 'Closed'}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Services Summary */}
                <div className="rounded-xl border border-[#edf2f6] bg-[#f9fbfd] p-4">
                  <p className="mb-3 text-[10.5px] font-bold tracking-[0.06em] text-[#334155] uppercase">
                    Services Offered
                  </p>
                  {services.length === 0 ? (
                    <p className="text-[12px] text-[#64748b]">No services added yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-[12px]">
                      {services.map((svc) => (
                        <div key={svc.id}>
                          <p className="font-semibold text-[#1e293b]">{svc.name}</p>
                          <p className="mt-0.5 text-[#64748b] line-clamp-2">
                            {svc.description}
                          </p>
                          <p className="mt-1 font-medium text-[#475569] tabular-nums">
                            {formatServicePrice(svc)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Digital Readiness Strip */}
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#e6ecf2] bg-white px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#e9f5eb] text-[#35883e]">
                      <BarChart3 className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[13px] font-semibold text-[#0f172a] tabular-nums">
                        Digital readiness score: {readinessScore}/100
                      </p>
                      <p className="text-[11.5px] text-[#64748b]">
                        {readinessGaps.length} recommendations added to your growth plan
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(4);
                      setReadinessSubView('questions');
                    }}
                    className="text-[13px] font-semibold text-[#35883e] hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                </div>

                {/* Growth Support Included */}
                {growthSupport && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#d7ebd9] bg-[#f1f8f2] px-4 py-3.5">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#2e7d32]" />
                    <div>
                      <p className="text-[12.5px] font-semibold text-[#1e4620]">
                        Growth support included
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#3f6242]">
                        We&rsquo;ll connect you with support for your highest-impact recommendations after verification.
                      </p>
                    </div>
                  </div>
                )}

                {/* Authorization Checkbox */}
                <label className="flex items-start gap-3 rounded-xl border border-[#e9e4d7] bg-[#f8f6f0] px-4 py-3.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={authorized}
                    onChange={(e) => setAuthorized(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded accent-[#2e7d32] cursor-pointer"
                  />
                  <span className="text-[12px] leading-relaxed text-[#475569]">
                    I confirm that I&rsquo;m authorised to represent this business and that the information provided is accurate. I agree to BiznaMtaani&rsquo;s listing guidelines.
                  </span>
                </label>
              </motion.section>
            )}
          </AnimatePresence>

          {/* Bottom Wizard Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e6ecf2] pt-4">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-2 rounded-full border border-[#d6dfe8] bg-white px-5 py-2.5 text-[13px] font-semibold text-[#334155] hover:bg-[#f8fafc] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              {step === 4 && readinessSubView === 'results' ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setGrowthSupport(false);
                      setStep(5);
                    }}
                    className="rounded-full border border-[#084b9a] bg-white px-5 py-2.5 text-[13px] font-semibold text-[#084b9a] hover:bg-[#ebf4ff] transition-colors cursor-pointer"
                  >
                    Submit listing only
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGrowthSupport(true);
                      setStep(5);
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#00449e] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer"
                  >
                    <span>Continue with recommendation</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </>
              ) : step === 5 ? (
                <button
                  type="button"
                  onClick={handleSubmitFinal}
                  className="inline-flex items-center gap-2 rounded-full bg-[#00449e] px-6 py-2.5 text-[13px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer"
                >
                  <span>Submit for Review</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleContinue}
                  className="inline-flex items-center gap-2 rounded-full bg-[#00449e] px-6 py-2.5 text-[13px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer"
                >
                  <span>Continue</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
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
