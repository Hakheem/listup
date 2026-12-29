'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Menu,
  X,
  ShieldCheck,
  MapPin,
  Phone,
  Mail,
  Camera,
  BadgeCheck,
  Star,
  Globe,
  ArrowRight,
  Sparkles,
  Share2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { PublicBusiness } from '@/lib/data/public-data';
import { FacebookIcon, InstagramIcon, LinkedinIcon } from '@/components/icons/SocialIcons';

interface PublicNavbarProps {
  active?: 'home' | 'businesses' | 'data-hub' | 'contact' | 'faq';
}

export function PublicNavbar({ active = 'businesses' }: PublicNavbarProps) {
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'signin' | 'register'>('signin');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');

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

  const navLinks: { id: NonNullable<PublicNavbarProps['active']>; label: string; href: string }[] = [
    { id: 'home', label: 'Home', href: '/' },
    { id: 'businesses', label: 'Businesses', href: '/categories' },
    { id: 'data-hub', label: 'Business Data Hub', href: '/#data-hub' },
    { id: 'contact', label: 'Contact Us', href: '/contact' },
    { id: 'faq', label: 'FAQ', href: '/faq' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur-sm border-b border-[#e6ecf2]">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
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

          <nav className="hidden lg:flex items-center gap-7 text-[13.5px] font-medium text-[#334155]">
            {navLinks.map((link) => (
              <Link
                key={link.id}
                href={link.href}
                className={`transition-colors whitespace-nowrap ${
                  active === link.id
                    ? 'text-[#00a6e6] font-semibold'
                    : 'hover:text-[#00449e]'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            <Link
              href="/signin"
              className="rounded-md border border-[#cbd5e1] bg-white px-4 py-2 text-[13px] font-semibold text-[#00449e] hover:border-[#00449e] hover:bg-[#f4f9ff] transition-colors whitespace-nowrap"
            >
              Sign in/Register
            </Link>
            <Link
              href="/dashboard?intent=list"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#00449e] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#00357c] transition-colors whitespace-nowrap"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>List Your Business</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label="Toggle menu"
            className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#334155] hover:bg-[#f1f5f9] cursor-pointer"
          >
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileNavOpen && (
          <div className="lg:hidden border-b border-[#e6ecf2] bg-white px-4 py-4 space-y-2 shadow-lg">
            {navLinks.map((link) => (
              <Link
                key={link.id}
                href={link.href}
                onClick={() => setMobileNavOpen(false)}
                className={`block w-full rounded-lg px-3 py-2 text-left text-[14px] font-medium ${
                  active === link.id
                    ? 'bg-[#eff8ff] text-[#00a6e6]'
                    : 'text-[#334155] hover:bg-[#f4f7fb]'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 flex flex-col gap-2 border-t border-[#f1f5f9]">
              <Link
                href="/signin"
                onClick={() => setMobileNavOpen(false)}
                className="w-full text-center rounded-md border border-[#cbd5e1] py-2.5 text-[13.5px] font-semibold text-[#00449e]"
              >
                Sign in/Register
              </Link>
              <Link
                href="/dashboard?intent=list"
                onClick={() => setMobileNavOpen(false)}
                className="w-full text-center rounded-md bg-[#00449e] py-2.5 text-[13.5px] font-semibold text-white"
              >
                + List Your Business
              </Link>
            </div>
          </div>
        )}
      </header>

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

                {authError && <p className="text-[12px] text-[#dc2626]">{authError}</p>}

                <button
                  type="submit"
                  className="h-11 w-full rounded-lg bg-[#00449e] text-[13.5px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer"
                >
                  {authTab === 'signin' ? 'Sign in to Dashboard' : 'Create Account'}
                </button>
              </form>

              <div className="pt-3 border-t border-[#f1f5f9] space-y-2.5 text-center">
                <Link
                  href="/dashboard"
                  onClick={() => setAuthModalOpen(false)}
                  className="block w-full rounded-lg border border-[#dce6f2] bg-[#f8fbff] py-2.5 text-[12.5px] font-semibold text-[#084b9a] hover:bg-[#edf5ff] transition-colors"
                >
                  Continue directly to Business Owner Dashboard →
                </Link>
                <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#64748b]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#00a6e6]" />
                  <span>Protected workspace · Super Admin console coming next</span>
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function PublicFooter() {
  return (
    <footer id="footer" className="bg-[#003170] text-white">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-4">
          <span className="text-[22px] font-bold tracking-[-0.02em]">BiznaMtaani</span>
          <p className="text-[12.5px] leading-relaxed text-white/75 max-w-[280px]">
            The smart listing for any need. List your business, professions from one place.
            Compliant by default. Loved by all.
          </p>
          <div className="flex items-center gap-2.5 pt-1">
            {[
              { label: 'Facebook', Icon: FacebookIcon },
              { label: 'Instagram', Icon: InstagramIcon },
              { label: 'Share', Icon: Share2 },
              { label: 'LinkedIn', Icon: LinkedinIcon },
            ].map(({ label, Icon }) => (
              <a
                key={label}
                href="#footer"
                aria-label={label}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-white/25 text-white/85 hover:bg-white/15 transition-colors"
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
              <Link href="/" className="hover:text-white">
                Home
              </Link>
            </li>
            <li>
              <Link href="/#how-it-works" className="hover:text-white">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white">
                Contact Us
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="hover:text-white">
                Owner Dashboard
              </Link>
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
              <Link href="/categories/healthcare" className="hover:text-white">
                Healthcare
              </Link>
            </li>
            <li>
              <Link href="/dashboard?intent=list" className="hover:text-white">
                List Your Business
              </Link>
            </li>
            <li>
              <Link href="/#pricing" className="hover:text-white">
                Pricing
              </Link>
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
  );
}

export function OwnBusinessBanner({
  compact = false,
  title = 'Own a business in this category?',
  subtitle = 'Get listed free and reach thousands of customers daily.',
}: {
  compact?: boolean;
  title?: string;
  subtitle?: string;
}) {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#b7e4c7] bg-[#f4fbf6] ${
        compact ? 'px-4 py-3' : 'px-5 py-3.5'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#053b2c] text-[#4ade80]">
          <Sparkles className="h-4.5 w-4.5" />
        </span>
        <div className="min-w-0">
          <p className="text-[13.5px] font-bold text-[#0f172a] truncate">{title}</p>
          <p className="text-[12px] text-[#475569] truncate">{subtitle}</p>
        </div>
      </div>

      <Link
        href="/dashboard?intent=list"
        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#00449e] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#00357c] transition-colors whitespace-nowrap"
      >
        <span>List Your Business</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

export function FeaturedBusinessCard({
  biz,
  heightClass = 'h-[370px]',
}: {
  biz: PublicBusiness;
  heightClass?: string;
}) {
  return (
    <article
      className={`group relative flex ${heightClass} flex-col justify-between overflow-hidden rounded-2xl bg-[#0f172a] text-white shadow-xs`}
    >
      <Image
        src={biz.image}
        alt={biz.name}
        fill
        sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 300px"
        referrerPolicy="no-referrer"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#061224]/95 via-[#061224]/45 to-black/15"
      />

      {/* Top Badges */}
      <div className="relative flex items-center justify-between p-3.5">
        {biz.featured !== false ? (
          <span className="rounded-md bg-[#00aeef] px-2.5 py-1 text-[10.5px] font-semibold text-white">
            Featured
          </span>
        ) : (
          <span />
        )}
        <span className="inline-flex items-center gap-1 rounded-md bg-black/55 px-2 py-1 text-[11px] font-medium text-white backdrop-blur-xs tabular-nums">
          <Camera className="h-3 w-3" />
          {biz.photoCount}
        </span>
      </div>

      {/* Bottom Content */}
      <div className="relative p-3.5 space-y-2.5">
        <div>
          <div className="flex items-center gap-1.5">
            <h3 className="text-[14px] font-bold truncate">{biz.name}</h3>
            {biz.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-[#00aeef]" />}
          </div>
          <p className="text-[11px] text-white/80 truncate">{biz.tagline}</p>
          <p className="mt-1 flex items-center gap-1 text-[11px] text-white/90 tabular-nums">
            <Star className="h-3.5 w-3.5 fill-[#f59e0b] text-[#f59e0b]" />
            <span className="font-semibold">{biz.rating.toFixed(1)}</span>
            <span className="text-white/75">({biz.reviewCount} Reviews)</span>
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10.5px] text-white/80">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="h-3 w-3 shrink-0 text-[#4ade80]" />
              <span className="truncate">{biz.location}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[#38bdf8] truncate">
              <Globe className="h-3 w-3 shrink-0" />
              <span className="truncate">{biz.website}</span>
            </span>
          </div>
        </div>

        <Link
          href={`/businesses/${biz.slug}`}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#051a36]/90 border border-white/15 py-2 text-[12px] font-semibold text-white hover:bg-[#00449e] transition-colors"
        >
          <span>View Profile</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
