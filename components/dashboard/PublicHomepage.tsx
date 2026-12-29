'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  UtensilsCrossed,
  Stethoscope,
  ShoppingCart,
  Scale,
  Home as HomeIcon,
  HardHat,
  Car,
  GraduationCap,
  MoreHorizontal,
  Plus,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  BadgeCheck,
  Star,
  MapPin,
  Globe,
  MessageCircle,
  Camera,
  ArrowRight,
  Cpu,
  SlidersHorizontal,
  FileCheck2,
  TrendingUp,
  Sparkles,
  Database,
  HelpCircle,
  CheckCircle2,
  Phone,
  Mail,
  X,
  Menu,
  Clock,
  ShieldCheck,
  Share2,
} from 'lucide-react';
import {
  FacebookIcon as Facebook,
  InstagramIcon as Instagram,
  LinkedinIcon as Linkedin,
} from '@/components/icons/SocialIcons';

import { AnimatePresence, motion } from 'motion/react';
import {
  countyToSlug,
  FEATURED_BUSINESSES,
  HOME_FAQS,
  HOME_PRICING_PLANS,
  KENYA_COUNTY_STATS,
  POPULAR_BUSINESSES,
  PUBLIC_CATEGORIES,
  PublicBusiness,
} from '@/lib/data/public-data';

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Restaurant: UtensilsCrossed,
  Doctors: Stethoscope,
  Shopping: ShoppingCart,
  Legal: Scale,
  'Real Estate': HomeIcon,
  Contractor: HardHat,
  Automotive: Car,
  Schools: GraduationCap,
};

const formatKES = (n: number) => n.toLocaleString('en-KE');

export default function PublicHomepage() {
  const router = useRouter();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedCounty, setSelectedCounty] = useState<string>('all');
  const [popularOffset, setPopularOffset] = useState(0);
  const [showAllCounties, setShowAllCounties] = useState(false);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  // Modals
  const [previewBusiness, setPreviewBusiness] = useState<PublicBusiness | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'signin' | 'register'>('signin');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Filtered popular businesses
  const filteredPopular = useMemo(() => {
    const matches = POPULAR_BUSINESSES.filter((biz) => {
      const catOk = selectedCategory === 'all' || biz.category === selectedCategory;
      const countyOk = selectedCounty === 'all' || biz.county === selectedCounty;
      return catOk && countyOk;
    });
    return matches.length > 0 ? matches : POPULAR_BUSINESSES;
  }, [selectedCategory, selectedCounty]);

  const maxOffset = Math.max(0, filteredPopular.length - 3);
  const safeOffset = Math.min(popularOffset, maxOffset);
  const visiblePopular = filteredPopular.slice(safeOffset, safeOffset + 3);

  const visibleCounties = showAllCounties
    ? KENYA_COUNTY_STATS
    : KENYA_COUNTY_STATS.slice(0, 16);

  const scrollToSection = (id: string) => {
    setMobileNavOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCategoryClick = (catId: string) => {
    setSelectedCategory((prev) => (prev === catId ? 'all' : catId));
    setSelectedCounty('all');
    setPopularOffset(0);
    scrollToSection('businesses');
  };

  const handleCountyClick = (county: string) => {
    setSelectedCounty((prev) => (prev === county ? 'all' : county));
    setSelectedCategory('all');
    setPopularOffset(0);
    scrollToSection('businesses');
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!authEmail.trim() || !authEmail.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (authPassword.trim().length < 4) {
      setAuthError('Please enter your password (at least 4 characters).');
      return;
    }
    setAuthModalOpen(false);
    router.push('/dashboard');
  };

  const goToDashboard = (query = '') => {
    router.push(query ? `/dashboard?${query}` : '/dashboard');
  };

  const getPricing = (monthlyPrice: number) => {
    const fullYearly = monthlyPrice * 12;
    const savings = monthlyPrice * 2;
    const annualBilled = monthlyPrice * 10;
    if (billingCycle === 'annual') {
      return {
        savingsLabel: `SAVE KES ${formatKES(savings)} PER YEAR`,
        billedLabel: `KES ${formatKES(annualBilled)} billed yearly`,
      };
    }
    return {
      savingsLabel: 'SAVE KES 0 PER YEAR',
      billedLabel: `KES ${formatKES(fullYearly)} billed yearly`,
    };
  };

  return (
    <div className="min-h-screen bg-[#f9fbfe] text-[#0f172a]">
      {/* ================= TOP NAVBAR ================= */}
      <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur-sm border-b border-[#e6ecf2]">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="relative h-7 w-10">
              <Image
                src="/images/biznamtaani-mark.png"
                alt="BiznaMtaani logo"
                fill
                sizes="40px"
                referrerPolicy="no-referrer"
                className="object-contain"
                priority
              />
            </div>
            <span className="text-[20px] font-bold tracking-[-0.02em] text-[#00449e] whitespace-nowrap">
              BiznaMtaani
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-7 text-[13.5px] font-medium text-[#334155]">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-[#00a6e6] font-semibold cursor-pointer"
            >
              Home
            </button>
            <Link
              href="/categories"
              className="hover:text-[#00449e] transition-colors"
            >
              Businesses
            </Link>
            <button
              type="button"
              onClick={() => scrollToSection('data-hub')}
              className="hover:text-[#00449e] transition-colors cursor-pointer"
            >
              Business Data Hub
            </button>
            <Link
              href="/contact"
              className="hover:text-[#00449e] transition-colors"
            >
              Contact Us
            </Link>
            <Link
              href="/faq"
              className="hover:text-[#00449e] transition-colors"
            >
              FAQ
            </Link>
          </nav>

          {/* Right CTAs */}
          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            <Link
              href="/signin"
              className="rounded-md border border-[#cbd5e1] bg-white px-4 py-2 text-[13px] font-semibold text-[#00449e] hover:border-[#00449e] hover:bg-[#f4f9ff] transition-colors whitespace-nowrap"
            >
              Sign in/Register
            </Link>
            <button
              type="button"
              onClick={() => goToDashboard('intent=list')}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#00449e] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>List Your Business</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label="Toggle menu"
            className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#334155] hover:bg-[#f1f5f9]"
          >
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="lg:hidden border-b border-[#e6ecf2] bg-white px-4 py-4 space-y-2 shadow-lg">
            <Link
              href="/categories"
              onClick={() => setMobileNavOpen(false)}
              className="block w-full rounded-lg px-3 py-2 text-left text-[14px] font-medium text-[#334155] hover:bg-[#f4f7fb]"
            >
              Businesses
            </Link>
            {[
              ['Business Data Hub', 'data-hub'],
              ['Pricing', 'pricing'],
            ].map(([label, target]) => (
              <button
                key={target}
                type="button"
                onClick={() => scrollToSection(target)}
                className="block w-full rounded-lg px-3 py-2 text-left text-[14px] font-medium text-[#334155] hover:bg-[#f4f7fb]"
              >
                {label}
              </button>
            ))}
            <Link
              href="/faq"
              onClick={() => setMobileNavOpen(false)}
              className="block w-full rounded-lg px-3 py-2 text-left text-[14px] font-medium text-[#334155] hover:bg-[#f4f7fb]"
            >
              FAQ
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileNavOpen(false)}
              className="block w-full rounded-lg px-3 py-2 text-left text-[14px] font-medium text-[#334155] hover:bg-[#f4f7fb]"
            >
              Contact Us
            </Link>
            <div className="pt-2 flex flex-col gap-2 border-t border-[#f1f5f9]">
              <Link
                href="/signin"
                onClick={() => setMobileNavOpen(false)}
                className="w-full text-center rounded-md border border-[#cbd5e1] py-2.5 text-[13.5px] font-semibold text-[#00449e]"
              >
                Sign in/Register
              </Link>
              <button
                type="button"
                onClick={() => goToDashboard('intent=list')}
                className="w-full rounded-md bg-[#00449e] py-2.5 text-[13.5px] font-semibold text-white"
              >
                + List Your Business
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ================= HERO SECTION ================= */}
      <section className="relative overflow-hidden bg-[#0b192c] text-white">
        <Image
          src="/images/tech-solutions.jpg"
          alt="Kenyan business owners collaborating in a modern workspace"
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover object-center opacity-45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#071526]/92 via-[#091f38]/75 to-[#081a30]/45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#061830] via-transparent to-transparent"
        />

        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 pb-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-[560px]"
          >
            <h1 className="text-[40px] sm:text-[54px] font-bold leading-[1.08] tracking-[-0.03em] text-white">
              Turn Your Presence{' '}
              <span className="text-[#00aeef]">Into Opportunity</span> with Us.
            </h1>
            <p className="mt-4 text-[15px] sm:text-[16px] leading-relaxed text-white/85 max-w-[460px]">
              Showcase what you do, get discovered by the right people, and turn
              visibility into meaningful connections, clients, and growth.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('how-it-works')}
                className="rounded-md bg-white px-5 py-2.5 text-[13.5px] font-semibold text-[#0f172a] hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Learn More
              </button>
              <button
                type="button"
                onClick={() => goToDashboard()}
                className="rounded-md bg-[#0070cc] px-5 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#005aa8] transition-colors cursor-pointer"
              >
                Get Started Now
              </button>
            </div>
          </motion.div>

          {/* Bottom Frosted Category Tiles */}
          <div className="mt-16 sm:mt-20">
            <p className="mb-3 text-[12.5px] font-medium text-white/80">
              Business Categories:
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5">
              {PUBLIC_CATEGORIES.map((cat) => {
                const Icon = CATEGORY_ICONS[cat.id] || ShoppingCart;
                return (
                  <Link
                    key={cat.id}
                    href={`/categories/${cat.slug}`}
                    className="flex flex-col items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-4 text-center text-white/95 backdrop-blur-md transition-all hover:bg-white/20 hover:border-white/40"
                  >
                    <Icon className="h-6 w-6 stroke-[1.6]" />
                    <span className="text-[12px] font-medium leading-tight whitespace-nowrap">
                      {cat.label}
                    </span>
                  </Link>
                );
              })}

              <Link
                href="/categories"
                className="flex flex-col items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-4 text-center text-white/95 backdrop-blur-md hover:bg-white/20 hover:border-white/40 transition-all"
              >
                <MoreHorizontal className="h-6 w-6 stroke-[1.8]" />
                <span className="text-[12px] font-medium leading-tight whitespace-nowrap">
                  See All
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= NAVY STATS STRIP ================= */}
      <section className="bg-[#003170] text-white">
        <div className="mx-auto grid max-w-[1280px] grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10 px-4 sm:px-6 lg:px-8">
          {[
            { num: '24', label: 'Business Categories' },
            { num: '124,262+', label: 'Listed Businesses' },
            { num: '47', label: 'Kenya Counties' },
            { num: '3,255+', label: 'Verified Reviews' },
          ].map((stat) => (
            <div key={stat.label} className="py-7 sm:py-9 text-center px-3">
              <p className="text-[28px] sm:text-[36px] font-bold leading-none tracking-[-0.02em] tabular-nums">
                {stat.num}
              </p>
              <p className="mt-2 text-[10.5px] sm:text-[11px] font-semibold tracking-[0.09em] text-white/80 uppercase">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section id="how-it-works" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-[26px] sm:text-[30px] font-bold tracking-[-0.02em] text-[#0f172a]">
                How it works
              </h2>
              <p className="mt-1 text-[14px] text-[#475569] max-w-[440px]">
                Find out how our platform helps showcase your business and make
                it easy for customers to reach you.
              </p>
            </div>
            <button
              type="button"
              onClick={() => goToDashboard('intent=list')}
              className="self-start sm:self-auto rounded-md bg-[#00449e] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer whitespace-nowrap"
            >
              List Your Business Now
            </button>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            {[
              {
                step: 'Step 1',
                title: 'Create Account',
                desc: 'Sign up using your email and basic info in order to get access to your dashboard.',
                Icon: Cpu,
              },
              {
                step: 'Step 2',
                title: 'List your Business',
                desc: 'Enter basic information, social media handles, services, and products you offer.',
                Icon: SlidersHorizontal,
              },
              {
                step: 'Step 3',
                title: 'Submit for Review',
                desc: 'Submit your business listing. Our team verifies your details for quality and approval.',
                Icon: FileCheck2,
              },
              {
                step: 'Step 4',
                title: 'Get Discovered',
                desc: 'Your business goes live and becomes discoverable by customers across Kenya.',
                Icon: TrendingUp,
              },
            ].map((item, idx) => (
              <div
                key={item.step}
                className="relative flex flex-col items-center text-center px-3"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f0f7ff] text-[#00449e] border border-[#dceafa]">
                  <item.Icon className="h-7 w-7 stroke-[1.7]" />
                </span>
                {idx < 3 && (
                  <ArrowRight
                    aria-hidden="true"
                    className="hidden lg:block absolute -right-4 top-6 h-5 w-5 text-[#00aeef]/70"
                  />
                )}
                <p className="mt-4 text-[13.5px] font-bold text-[#0f172a]">
                  {item.step}
                </p>
                <h3 className="mt-1 text-[14.5px] font-semibold text-[#084b9a]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#64748b] max-w-[230px]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= POPULAR BUSINESS ================= */}
      <section id="businesses" className="bg-[#f4f7fb] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[26px] sm:text-[30px] font-bold tracking-[-0.02em] text-[#0f172a]">
                Popular Business
              </h2>
              <p className="mt-1 text-[14px] text-[#475569]">
                View most viewed and searched businesses
                {selectedCategory !== 'all' && ` in ${selectedCategory}`}
                {selectedCounty !== 'all' && ` in ${selectedCounty}`}.
              </p>
              {(selectedCategory !== 'all' || selectedCounty !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all');
                    setSelectedCounty('all');
                    setPopularOffset(0);
                  }}
                  className="mt-2 text-[12.5px] font-semibold text-[#0070cc] hover:underline cursor-pointer"
                >
                  Clear filter
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safeOffset <= 0}
                onClick={() => setPopularOffset((o) => Math.max(0, o - 1))}
                aria-label="Previous popular businesses"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#cbd5e1] bg-white text-[#475569] hover:border-[#00449e] hover:text-[#00449e] disabled:opacity-40 cursor-pointer disabled:cursor-default"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={safeOffset >= maxOffset}
                onClick={() => setPopularOffset((o) => Math.min(maxOffset, o + 1))}
                aria-label="Next popular businesses"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#00aeef] bg-white text-[#0070cc] hover:bg-[#edf7ff] disabled:opacity-40 cursor-pointer disabled:cursor-default"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visiblePopular.map((biz) => (
              <article
                key={biz.id}
                className="grid grid-cols-12 overflow-hidden rounded-2xl border border-[#e6ecf2] bg-white shadow-xs hover:shadow-md transition-shadow"
              >
                <div className="relative col-span-5 min-h-[210px] bg-slate-100">
                  <Image
                    src={biz.image}
                    alt={biz.name}
                    fill
                    sizes="(max-width: 768px) 45vw, 180px"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                </div>

                <div className="col-span-7 flex flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center gap-1">
                      <h3 className="text-[13.5px] font-bold text-[#0f172a] truncate">
                        {biz.name}
                      </h3>
                      {biz.verified && (
                        <BadgeCheck className="h-4 w-4 shrink-0 text-[#00aeef]" />
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] font-medium text-[#475569] truncate">
                      {biz.tagline}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-[#64748b] tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-[#f59e0b] text-[#f59e0b]" />
                      <span className="font-semibold text-[#0f172a]">
                        {biz.rating.toFixed(1)}
                      </span>
                      <span>({biz.reviewCount} Reviews)</span>
                    </p>
                    <p className="mt-2 text-[11.5px] leading-snug text-[#475569] line-clamp-3">
                      {biz.description}
                    </p>

                    <div className="mt-2.5 space-y-1 text-[11px]">
                      <p className="flex items-center gap-1 text-[#475569] truncate">
                        <MapPin className="h-3 w-3 shrink-0 text-[#16a34a]" />
                        <span className="truncate">{biz.location}</span>
                      </p>
                      <p className="flex items-center gap-1 text-[#0070cc] truncate">
                        <Globe className="h-3 w-3 shrink-0" />
                        <span className="truncate">{biz.website}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-3.5 flex items-center gap-2">
                    <Link
                      href={`/businesses/${biz.slug}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#00449e] px-3 py-2 text-[11.5px] font-semibold text-white hover:bg-[#00357c] transition-colors whitespace-nowrap"
                    >
                      <span>View Profile</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <a
                      href={`tel:${biz.phone.replace(/\s+/g, '')}`}
                      aria-label={`Contact ${biz.name}`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#dcfce7] text-[#15803d] hover:bg-[#bbf7d0] transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Subtle Carousel Progress Bar */}
          <div className="mt-7 flex justify-center">
            <div className="h-1.5 w-44 overflow-hidden rounded-full bg-[#e2e8f0]">
              <div
                className="h-full rounded-full bg-[#00449e] transition-all duration-300"
                style={{
                  width: `${((safeOffset + 3) / Math.max(3, filteredPopular.length)) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ================= FEATURED BUSINESS ================= */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[26px] sm:text-[30px] font-bold tracking-[-0.02em] text-[#0f172a]">
                Featured Business
              </h2>
              <p className="mt-1 text-[14px] text-[#475569] max-w-[440px]">
                Get listed. Increase your visibility, attract new customers, and
                build a strong online reputation through reviews.
              </p>
            </div>

            <Link
              href="/categories"
              className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#00a6e6] hover:underline"
            >
              <span>See All</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURED_BUSINESSES.map((biz) => (
              <article
                key={biz.id}
                className="group relative flex h-[380px] flex-col justify-between overflow-hidden rounded-2xl bg-[#0f172a] text-white shadow-xs"
              >
                <Image
                  src={biz.image}
                  alt={biz.name}
                  fill
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 280px"
                  referrerPolicy="no-referrer"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#061224]/95 via-[#061224]/45 to-black/20"
                />

                {/* Top Badges */}
                <div className="relative flex items-center justify-between p-4">
                  <span className="rounded-md bg-[#00aeef] px-2.5 py-1 text-[10.5px] font-semibold text-white">
                    Featured
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-black/55 px-2 py-1 text-[11px] font-medium text-white backdrop-blur-xs tabular-nums">
                    <Camera className="h-3 w-3" />
                    {biz.photoCount}
                  </span>
                </div>

                {/* Bottom Overlay Content */}
                <div className="relative p-4 space-y-2.5">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-[14.5px] font-bold truncate">
                        {biz.name}
                      </h3>
                      <BadgeCheck className="h-4 w-4 shrink-0 text-[#00aeef]" />
                    </div>
                    <p className="text-[11.5px] text-white/80 truncate">
                      {biz.tagline}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[11.5px] text-white/90 tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-[#f59e0b] text-[#f59e0b]" />
                      <span className="font-semibold">{biz.rating.toFixed(1)}</span>
                      <span className="text-white/75">({biz.reviewCount} Reviews)</span>
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-white/80">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#4ade80]" />
                        {biz.county}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#38bdf8]">
                        <Globe className="h-3 w-3" />
                        {biz.website}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/businesses/${biz.slug}`}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#051a36]/90 border border-white/15 py-2.5 text-[12px] font-semibold text-white hover:bg-[#00449e] transition-colors"
                  >
                    <span>View Profile</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FIND BUSINESS BY LOCATION ================= */}
      <section id="locations" className="bg-[#f4f7fb] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[26px] sm:text-[30px] font-bold tracking-[-0.02em] text-[#0f172a]">
                Find Business by Location
              </h2>
              <p className="mt-1 text-[14px] text-[#475569]">
                Quickly access business listings in any of the 47 counties
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAllCounties((v) => !v)}
              className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#00a6e6] hover:underline cursor-pointer"
            >
              <span>{showAllCounties ? 'Show fewer counties' : 'View all counties'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {visibleCounties.map((cty) => (
              <Link
                key={cty.name}
                href={`/locations/${countyToSlug(cty.name)}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#e6ecf2] bg-white px-4 py-3.5 text-left transition-all hover:border-[#00aeef]"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f0f7ff] text-[#00449e]">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <span className="text-[13.5px] font-semibold text-[#0f172a] truncate">
                    {cty.name}
                  </span>
                </span>

                <span className="flex items-center gap-1 text-[12.5px] font-semibold text-[#00449e] tabular-nums shrink-0">
                  <span>{cty.count}</span>
                  <ChevronRight className="h-4 w-4 text-[#00aeef]" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CTA BANNER: GET LISTED TODAY ================= */}
      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl bg-gradient-to-r from-[#ebf5ff] via-[#f2f8ff] to-[#e9f4ff] p-8 sm:p-12 border border-[#dbeafe]">
            <div className="lg:col-span-6 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11.5px] font-semibold text-[#0070cc] border border-[#cde6fc]">
                <Sparkles className="h-3.5 w-3.5" />
                Free listing available
              </span>
              <h2 className="text-[30px] sm:text-[36px] font-bold leading-[1.12] tracking-[-0.025em] text-[#0f172a]">
                Own a Business in Kenya?{' '}
                <span className="text-[#0070cc]">Get it Listed Today</span>
              </h2>
              <p className="text-[14px] leading-relaxed text-[#475569] max-w-[430px]">
                Join 124,000+ businesses reaching new customers every day across
                all 47 counties of Kenya.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => goToDashboard('intent=list')}
                  className="inline-flex items-center gap-2 rounded-md bg-[#0070cc] px-5 py-3 text-[13.5px] font-semibold text-white hover:bg-[#005aa8] transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                  <span>List Your Business — It&rsquo;s Free</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('how-it-works')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#cbd5e1] bg-white px-5 py-3 text-[13.5px] font-semibold text-[#0f172a] hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span>Learn More</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Right Stacked Mini Cards Preview */}
            <div className="lg:col-span-6 flex flex-col items-center">
              <div className="grid grid-cols-3 gap-3 w-full max-w-[470px]">
                {POPULAR_BUSINESSES.slice(0, 3).map((b, i) => (
                  <div
                    key={b.id}
                    className={`overflow-hidden rounded-xl border border-[#dceafa] bg-white shadow-md ${
                      i === 1 ? '-translate-y-2 shadow-lg' : 'opacity-95'
                    }`}
                  >
                    <div className="relative h-24 w-full bg-slate-100">
                      <Image
                        src={b.image}
                        alt={b.name}
                        fill
                        sizes="150px"
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                    </div>
                    <div className="p-2.5">
                      <p className="text-[11px] font-bold text-[#0f172a] truncate">
                        {b.name}
                      </p>
                      <p className="text-[9.5px] text-[#64748b] truncate">
                        {b.location}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[13.5px] font-bold text-[#0f172a]">
                Listed Businesses Get Visibility
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= PRICING SECTION ================= */}
      <section id="pricing" className="bg-[#f9fbfe] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-[26px] sm:text-[30px] font-bold tracking-[-0.02em] text-[#0f172a]">
                Connect to our network. Expand your reach.
              </h2>
              <p className="mt-1 text-[14px] text-[#475569] max-w-[440px]">
                Get listed. Increase your visibility, attract new customers, and
                grow your business with verified reviews and insights.
              </p>
            </div>

            <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
              <div className="inline-flex items-center rounded-full border border-[#dce6f2] bg-white p-1">
                {(['monthly', 'annual'] as const).map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setBillingCycle(val)}
                    className={`rounded-full px-5 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer capitalize ${
                      billingCycle === val
                        ? 'bg-[#003c8f] text-white'
                        : 'text-[#475569] hover:text-[#0f172a]'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
              <p className="text-[11px] font-medium text-[#00a6e6]">
                Two months on us when you pay yearly.
              </p>
            </div>
          </div>

          <div className="mt-9 grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
            {HOME_PRICING_PLANS.map((plan) => {
              const p = getPricing(plan.monthlyPrice);
              return (
                <div
                  key={plan.id}
                  className={`flex flex-col rounded-2xl bg-white p-6 ${
                    plan.featured
                      ? 'border-[1.5px] border-[#0b4ea2] shadow-sm'
                      : 'border border-[#e2e8f0]'
                  }`}
                >
                  <h3 className="text-[24px] font-bold text-[#0f172a]">
                    {plan.id}
                  </h3>
                  <p className="mt-1 text-[12.5px] text-[#475569] min-h-[22px]">
                    {plan.tagline}
                  </p>

                  <div className="mt-4 flex items-baseline gap-1.5">
                    <span className="text-[11.5px] font-semibold text-[#475569]">
                      KES
                    </span>
                    <span className="text-[38px] font-medium leading-none tracking-[-0.03em] text-[#0f172a] tabular-nums">
                      {formatKES(plan.monthlyPrice)}
                    </span>
                    <span className="text-[10.5px] font-semibold tracking-[0.06em] text-[#64748b] uppercase">
                      / Month
                    </span>
                  </div>

                  <div className="mt-3">
                    <span className="inline-flex rounded-full bg-[#e3f4fd] px-3 py-1 text-[10px] font-semibold tracking-[0.04em] text-[#00a6e6] uppercase tabular-nums">
                      {p.savingsLabel}
                    </span>
                  </div>

                  <div className="mt-6 text-center space-y-2">
                    <p className="text-[11px] font-medium text-[#334155] tabular-nums">
                      {p.billedLabel}
                    </p>
                    <button
                      type="button"
                      onClick={() => goToDashboard('section=billing')}
                      className={`flex h-11 w-full items-center justify-center gap-2 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${
                        plan.featured
                          ? 'bg-[#003c8f] text-white hover:bg-[#002f70]'
                          : 'border border-[#4fc3f7] bg-white text-[#00a6e6] hover:bg-[#f0f9ff]'
                      }`}
                    >
                      <span>Choose {plan.id}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-6 space-y-3 flex-1">
                    <p className="text-[10.5px] font-semibold tracking-[0.08em] text-[#64748b] uppercase">
                      What You Get
                    </p>
                    <ul className="space-y-2.5">
                      {plan.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 text-[12.5px] text-[#334155]"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00a6e6]" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= BUSINESS DATA HUB BANNER ================= */}
      <section id="data-hub" className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl bg-gradient-to-r from-[#f0f7ff] via-[#f6faff] to-[#eef5fc] p-8 sm:p-12 border border-[#dbeafe]">
            <div className="lg:col-span-6 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11.5px] font-semibold text-[#0070cc] border border-[#cde6fc]">
                <Database className="h-3.5 w-3.5" />
                Business Data Hub
              </span>
              <h2 className="text-[30px] sm:text-[36px] font-bold leading-[1.12] tracking-[-0.025em] text-[#0f172a]">
                Access Kenya&rsquo;s Most Complete{' '}
                <span className="text-[#0070cc]">Business Database</span>
              </h2>
              <p className="text-[14px] leading-relaxed text-[#475569] max-w-[440px]">
                Access 246,678 Kenya business contacts in a clean, table-based
                interface. Quickly find suppliers, distributors, and service
                companies using advanced search and filtering — without ads,
                noise, or distractions.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => scrollToSection('pricing')}
                  className="inline-flex items-center gap-2 rounded-md bg-[#0070cc] px-5 py-3 text-[13.5px] font-semibold text-white hover:bg-[#005aa8] transition-colors cursor-pointer"
                >
                  <span>Plan &amp; Pricing</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col items-center">
              <div className="grid grid-cols-3 gap-3 w-full max-w-[470px]">
                {POPULAR_BUSINESSES.slice(3, 6).map((b, i) => (
                  <div
                    key={b.id}
                    className={`overflow-hidden rounded-xl border border-[#dceafa] bg-white shadow-md ${
                      i === 1 ? '-translate-y-2 shadow-lg' : 'opacity-95'
                    }`}
                  >
                    <div className="relative h-24 w-full bg-slate-100">
                      <Image
                        src={b.image}
                        alt={b.name}
                        fill
                        sizes="150px"
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                    </div>
                    <div className="p-2.5">
                      <p className="text-[11px] font-bold text-[#0f172a] truncate">
                        {b.name}
                      </p>
                      <p className="text-[9.5px] text-[#64748b] truncate">
                        {b.county}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[13.5px] font-bold text-[#0f172a]">
                Verified Businesses At Your Fingertips
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FAQ SECTION ================= */}
      <section id="faq" className="bg-[#f9fbfe] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ebf5ff] px-3 py-1 text-[11.5px] font-semibold text-[#0070cc]">
              <HelpCircle className="h-3.5 w-3.5" />
              FAQ&rsquo;s
            </span>
            <h2 className="text-[32px] sm:text-[36px] font-bold leading-[1.1] tracking-[-0.025em] text-[#0f172a]">
              Frequently Asked Questions
            </h2>
            <p className="text-[13.5px] leading-relaxed text-[#475569]">
              Everything you need to know about listing your business, reaching
              more customers, and choosing a subscription plan. Still have more
              questions?
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-md bg-[#0070cc] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#005aa8] transition-colors"
            >
              <span>Contact us</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#e2e8f0] border-t border-b border-[#e2e8f0] bg-white rounded-2xl px-6">
            {HOME_FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 py-4.5 text-left text-[14px] font-semibold text-[#0f172a] hover:text-[#00449e] transition-colors cursor-pointer"
                  >
                    <span>{item.q}</span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-[#0070cc]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#64748b]" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="pb-4.5 pr-8 text-[13px] leading-relaxed text-[#475569]">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer id="footer" className="bg-[#003170] text-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-4">
            <span className="text-[22px] font-bold tracking-[-0.02em]">
              BiznaMtaani
            </span>
            <p className="text-[12.5px] leading-relaxed text-white/75 max-w-[280px]">
              The smart listing for any need. List your business, reach more
              customers, and grow with verified reviews and insights across
              Kenya.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {[
                { label: 'Facebook', Icon: Facebook },
                { label: 'Instagram', Icon: Instagram },
                { label: 'Share', Icon: Share2 },
                { label: 'LinkedIn', Icon: Linkedin },
              ].map(({ label, Icon }) => (
                <a
                  key={label}
                  href="#footer"
                  aria-label={label}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 text-white/85 hover:bg-white/15 transition-colors"
                >
                  <Icon className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[13px] font-semibold">About</h3>
            <ul className="space-y-2 text-[12.5px] text-white/75">
              <li>
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="hover:text-white cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('how-it-works')}
                  className="hover:text-white cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">
                  Contact Us
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goToDashboard()}
                  className="hover:text-white cursor-pointer"
                >
                  Owner Dashboard
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[13px] font-semibold">Quick Links</h3>
            <ul className="space-y-2 text-[12.5px] text-white/75">
              <li>
                <Link href="/categories" className="hover:text-white">
                  Categories
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setShowAllCounties(true)}
                  className="hover:text-white cursor-pointer"
                >
                  Counties
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goToDashboard('intent=list')}
                  className="hover:text-white cursor-pointer"
                >
                  List Your Business
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('pricing')}
                  className="hover:text-white cursor-pointer"
                >
                  Pricing
                </button>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white">
                  FAQs
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[13px] font-semibold">Legal</h3>
            <ul className="space-y-2 text-[12.5px] text-white/75">
              <li>Terms of Use</li>
              <li>Terms of Service</li>
              <li>Data Hub Terms</li>
              <li>Cookie Policy</li>
              <li>User Data Policy</li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[13px] font-semibold">Contact Details</h3>
            <ul className="space-y-2.5 text-[12.5px] text-white/80">
              <li className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#00aeef]" />
                <span>Nairobi, Kenya</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#00aeef]" />
                <span className="tabular-nums">+254 719 991 326</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#00aeef]" />
                <span className="truncate">support@biznamtaani.co.ke</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 py-4 text-center text-[11.5px] text-white/65 px-4">
          Copyright © 2026 BiznaMtaani | Powered by System Craft Studio
        </div>
      </footer>

      {/* ================= PUBLIC BUSINESS PROFILE PREVIEW MODAL ================= */}
      <AnimatePresence>
        {previewBusiness && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
            onClick={() => setPreviewBusiness(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[580px] overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
              <div className="relative h-52 w-full bg-slate-100">
                <Image
                  src={previewBusiness.image}
                  alt={previewBusiness.name}
                  fill
                  sizes="580px"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => setPreviewBusiness(null)}
                  aria-label="Close preview"
                  className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#0f172a] hover:bg-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-[20px] font-bold text-[#0f172a]">
                      {previewBusiness.name}
                    </h3>
                    {previewBusiness.verified && (
                      <BadgeCheck className="h-5 w-5 text-[#00aeef]" />
                    )}
                  </div>
                  <p className="text-[13px] font-medium text-[#0070cc]">
                    {previewBusiness.tagline}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-[#475569] tabular-nums">
                    <Star className="h-4 w-4 fill-[#f59e0b] text-[#f59e0b]" />
                    <span className="font-semibold text-[#0f172a]">
                      {previewBusiness.rating.toFixed(1)}
                    </span>
                    <span>({previewBusiness.reviewCount} verified reviews)</span>
                  </p>
                </div>

                <p className="text-[13.5px] leading-relaxed text-[#475569]">
                  {previewBusiness.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[12.5px] text-[#334155]">
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#16a34a]" />
                    {previewBusiness.location}
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-[#0070cc]" />
                    {previewBusiness.hours}
                  </p>
                  <p className="flex items-center gap-2 tabular-nums">
                    <Phone className="h-4 w-4 text-[#0070cc]" />
                    {previewBusiness.phone}
                  </p>
                  <p className="flex items-center gap-2 truncate">
                    <Globe className="h-4 w-4 text-[#0070cc]" />
                    {previewBusiness.website}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold tracking-[0.06em] text-[#64748b] uppercase mb-2">
                    Popular Services
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {previewBusiness.services.map((svc) => (
                      <span
                        key={svc}
                        className="rounded-full bg-[#f0f7ff] border border-[#dceafa] px-3 py-1 text-[12px] font-medium text-[#084b9a]"
                      >
                        {svc}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#f1f5f9]">
                  <a
                    href={`mailto:${previewBusiness.email}?subject=${encodeURIComponent(
                      `Enquiry via BiznaMtaani — ${previewBusiness.name}`
                    )}`}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#00449e] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#00357c] transition-colors"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Send Enquiry</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => goToDashboard()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#d6dfe8] px-4 py-2.5 text-[13px] font-semibold text-[#0f172a] hover:bg-[#f8fafc] cursor-pointer"
                  >
                    <span>Own this business?</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= SIGN IN / REGISTER MODAL ================= */}
      <AnimatePresence>
        {authModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
            onClick={() => setAuthModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-[20px] font-bold text-[#0f172a]">
                    {authTab === 'signin' ? 'Welcome back' : 'Create your account'}
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-[#64748b]">
                    {authTab === 'signin'
                      ? 'Sign in to manage your BiznaMtaani business dashboard.'
                      : 'Register to list your business across all 47 counties.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(false)}
                  aria-label="Close"
                  className="rounded-lg p-1 text-[#94a3b8] hover:bg-[#f1f5f9] hover:text-[#334155] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 rounded-lg bg-[#f1f5f9] p-1 text-[13px] font-semibold">
                {(
                  [
                    ['signin', 'Sign in'],
                    ['register', 'Register'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setAuthTab(id);
                      setAuthError('');
                    }}
                    className={`rounded-md py-2 transition-colors cursor-pointer ${
                      authTab === id
                        ? 'bg-white text-[#00449e] shadow-xs'
                        : 'text-[#64748b] hover:text-[#0f172a]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                {authTab === 'register' && (
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold text-[#334155]">
                      Full name
                    </label>
                    <input
                      type="text"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="e.g. Jane Wanjiku"
                      className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13.5px] focus:border-[#00449e] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[#334155]">
                    Email address
                  </label>
                  <input
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="you@business.co.ke"
                    className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13.5px] focus:border-[#00449e] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[#334155]">
                    Password
                  </label>
                  <input
                    type="password"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13.5px] focus:border-[#00449e] focus:outline-none"
                  />
                </div>

                {authError && (
                  <p className="text-[12px] text-[#dc2626]">{authError}</p>
                )}

                <button
                  type="submit"
                  className="h-11 w-full rounded-lg bg-[#00449e] text-[13.5px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer"
                >
                  {authTab === 'signin' ? 'Sign in to Dashboard' : 'Create Account'}
                </button>
              </form>

              <div className="pt-3 border-t border-[#f1f5f9] space-y-2.5 text-center">
                <button
                  type="button"
                  onClick={() => goToDashboard()}
                  className="w-full rounded-lg border border-[#dce6f2] bg-[#f8fbff] py-2.5 text-[12.5px] font-semibold text-[#084b9a] hover:bg-[#edf5ff] transition-colors cursor-pointer"
                >
                  Continue directly to Business Owner Dashboard →
                </button>
                <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#64748b]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#00a6e6]" />
                  <span>Protected workspace · Super Admin console coming next</span>
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
