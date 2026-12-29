'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ChevronRight,
  ChevronLeft,
  Share2,
  Bookmark,
  CheckCircle2,
  Star,
  MapPin,
  Navigation,
  MessageCircle,
  Globe,
  Mail,
  Phone,
  Clock,
  Calendar,
  ExternalLink,
  Award,
  ThumbsUp,
  Flag,
  MessageSquarePlus,
  Stethoscope,
  Briefcase,
  X,
  Send,
} from 'lucide-react';
import {
  FacebookIcon as Facebook,
  InstagramIcon as Instagram,
  LinkedinIcon as Linkedin,
} from '@/components/icons/SocialIcons';

import { AnimatePresence, motion } from 'motion/react';
import {
  getBusinessBySlug,
  getSimilarBusinesses,
  PublicBusinessReview,
} from '@/lib/data/public-data';
import {
  FeaturedBusinessCard,
  PublicFooter,
  PublicNavbar,
} from './public/PublicLayoutChrome';
import BusinessInquiryModal, {
  InquiryRequestType,
} from './public/BusinessInquiryModal';

type ProfileTab = 'about' | 'services' | 'reviews' | 'gallery';

const WEEKDAY_NAMES = [
  'SUNDAY',
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
];

function renderStars(rating: number, sizeClass = 'h-3.5 w-3.5') {
  const full = Math.round(rating);
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${sizeClass} ${
            i <= full
              ? 'fill-[#f59e0b] text-[#f59e0b]'
              : 'fill-transparent text-[#f59e0b]/55'
          }`}
        />
      ))}
    </span>
  );
}

export default function PublicBusinessDetailView({ slug }: { slug: string }) {
  const biz = useMemo(() => getBusinessBySlug(slug), [slug]);
  const similarBusinesses = useMemo(() => getSimilarBusinesses(biz), [biz]);

  const [activeTab, setActiveTab] = useState<ProfileTab>('about');
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Inquiry modal state
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryType, setInquiryType] = useState<InquiryRequestType>('General Inquiry');
  const [inquiryService, setInquiryService] = useState('');

  // Reviews state
  const [reviews, setReviews] = useState<PublicBusinessReview[]>(biz.reviews);
  const [helpfulVotes, setHelpfulVotes] = useState<Record<string, boolean>>({});
  const [reportedIds, setReportedIds] = useState<Record<string, boolean>>({});
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [newRevName, setNewRevName] = useState('');
  const [newRevRating, setNewRevRating] = useState(5);
  const [newRevComment, setNewRevComment] = useState('');

  // Gallery lightbox state
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const todayName = WEEKDAY_NAMES[new Date().getDay()] || 'MONDAY';
  const todaySchedule =
    biz.hoursSchedule.find((h) => h.day === todayName) || biz.hoursSchedule[0];

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    showToast('Listing link copied to clipboard.');
  };

  const openInquiry = (type: InquiryRequestType, serviceName = '') => {
    setInquiryType(type);
    setInquiryService(serviceName);
    setInquiryOpen(true);
  };

  const totalBreakdown = useMemo(() => {
    const base = { ...biz.ratingBreakdown };
    // Adjust slightly if user submitted extra reviews
    const extraCount = reviews.length - biz.reviews.length;
    if (extraCount > 0) {
      for (const r of reviews.slice(0, extraCount)) {
        const star = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
        base[star] = (base[star] || 0) + 1;
      }
    }
    return base;
  }, [biz.ratingBreakdown, biz.reviews.length, reviews]);

  const totalReviewCount = biz.reviewCount + (reviews.length - biz.reviews.length);
  const maxBar = Math.max(1, ...Object.values(totalBreakdown));

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRevName.trim() || !newRevComment.trim()) return;
    const initials = newRevName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');
    const created: PublicBusinessReview = {
      id: `rev-local-${Date.now()}`,
      authorName: newRevName.trim(),
      initials: initials || 'BM',
      avatarColor: 'bg-[#e0f2fe] text-[#0369a1]',
      rating: newRevRating,
      dateLabel: 'Just now',
      comment: newRevComment.trim(),
      helpfulCount: 0,
    };
    setReviews((prev) => [created, ...prev]);
    setNewRevName('');
    setNewRevRating(5);
    setNewRevComment('');
    setReviewModalOpen(false);
    showToast('Thank you! Your review has been posted.');
  };

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${biz.name} ${biz.address}`
  )}`;

  const ServiceFallbackIcon = biz.categorySlug === 'healthcare' ? Stethoscope : Briefcase;

  return (
    <div className="min-h-screen bg-[#f9fbfe] text-[#0f172a]">
      <PublicNavbar active="businesses" />

      {/* Cover Hero */}
      <section className="relative h-[200px] sm:h-[250px] w-full overflow-hidden bg-[#0f172a]">
        <Image
          src={biz.coverImage}
          alt={biz.name}
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/25 to-black/40"
        />

        <div className="relative mx-auto flex h-full max-w-[1280px] items-start justify-between gap-3 px-4 sm:px-6 lg:px-8 pt-5">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-[12px] text-white/90"
          >
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-white/70" />
            <Link href="/categories" className="hover:text-white">
              Categories
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-white/70" />
            <Link href={`/categories/${biz.categorySlug}`} className="hover:text-white">
              {biz.category}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-white/70" />
            <span className="font-semibold text-white truncate max-w-[200px] sm:max-w-none">
              {biz.name}
            </span>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/25 px-3.5 py-1.5 text-[12px] font-medium text-white backdrop-blur-sm hover:bg-white/35 transition-colors cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Share</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSaved((v) => !v);
                showToast(!saved ? 'Saved to your bookmarks.' : 'Removed from bookmarks.');
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium backdrop-blur-sm transition-colors cursor-pointer ${
                saved
                  ? 'bg-[#00449e] text-white'
                  : 'bg-white/25 text-white hover:bg-white/35'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
              <span className="hidden sm:inline">{saved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Profile Identity Strip */}
      <section className="bg-white border-b border-[#e6ecf2]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 pb-5">
            <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5">
              {/* Overlapping Logo Monogram */}
              <div
                className={`-mt-10 sm:-mt-12 relative z-10 flex h-24 w-24 sm:h-[104px] sm:w-[104px] shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br ${biz.logoBg} shadow-md`}
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#d4af37]/60 text-[24px] font-serif font-bold tracking-wider text-[#f3d27a]">
                  {biz.logoInitials}
                </span>
              </div>

              <div className="pt-1 sm:pt-3 space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-[24px] sm:text-[30px] font-bold leading-tight tracking-[-0.02em] text-[#0f172a]">
                    {biz.name}
                  </h1>
                  {biz.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#86efac] bg-[#f0fdf4] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#15803d]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Verified
                    </span>
                  )}
                </div>

                <p className="max-w-[600px] text-[13.5px] leading-relaxed text-[#475569]">
                  {biz.tagline}. {biz.description}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-0.5 text-[12.5px] text-[#475569]">
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    {renderStars(biz.rating)}
                    <span className="font-bold text-[#0f172a]">{biz.rating.toFixed(1)}</span>
                    <span className="text-[#64748b]">({totalReviewCount} reviews)</span>
                  </span>

                  <span className="hidden sm:inline text-[#cbd5e1]">|</span>

                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#16a34a]" />
                    {biz.location}
                  </span>

                  <span className="hidden sm:inline text-[#cbd5e1]">|</span>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${
                      biz.openNow
                        ? 'bg-[#dcfce7] text-[#15803d]'
                        : 'bg-[#fee2e2] text-[#b91c1c]'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        biz.openNow ? 'bg-[#16a34a]' : 'bg-[#dc2626]'
                      }`}
                    />
                    {biz.openNow
                      ? `Open Now · Closes ${biz.closeTime}`
                      : `Closed Now · Opens 8:30 AM`}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Action Pills */}
            <div className="flex flex-wrap items-center gap-2 lg:pt-3 shrink-0">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d6dfe8] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#0f172a] hover:border-[#00449e] hover:bg-[#f4f9ff] transition-colors"
              >
                <Navigation className="h-3.5 w-3.5 text-[#16a34a]" />
                Directions
              </a>
              <a
                href={`https://wa.me/${biz.whatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d6dfe8] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#0f172a] hover:border-[#16a34a] hover:bg-[#f0fdf4] transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#0070cc]" />
                Whatsapp
              </a>
              <a
                href={`https://${biz.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d6dfe8] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#0f172a] hover:border-[#00aeef] hover:bg-[#f0f9ff] transition-colors"
              >
                <Globe className="h-3.5 w-3.5 text-[#00a6e6]" />
                Website
              </a>
            </div>
          </div>

          {/* Sub-Tabs */}
          <div className="flex items-center gap-7 overflow-x-auto">
            {(
              [
                ['about', 'About'],
                ['services', 'Services'],
                ['reviews', 'Reviews'],
                ['gallery', 'Gallery'],
              ] as const
            ).map(([id, label]) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`relative whitespace-nowrap py-3 text-[13.5px] font-semibold transition-colors cursor-pointer ${
                    active ? 'text-[#00a6e6]' : 'text-[#64748b] hover:text-[#0f172a]'
                  }`}
                >
                  {label}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-[#00a6e6]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main 2-Column Content */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-8 space-y-6">
            {activeTab === 'about' && (
              <>
                {/* About Card */}
                <div className="rounded-2xl border border-[#e6ecf2] bg-white p-6 space-y-4">
                  <h2 className="flex items-center gap-2.5 text-[16px] font-bold text-[#003170]">
                    <span className="h-4.5 w-1 rounded-full bg-[#00a6e6]" />
                    <span>About {biz.name}</span>
                  </h2>
                  <div className="space-y-3.5 text-[13.5px] leading-relaxed text-[#475569]">
                    {biz.aboutParagraphs.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                </div>

                {/* Opening Hours Card */}
                <div className="rounded-2xl border border-[#e6ecf2] bg-white p-6 space-y-4">
                  <h2 className="flex items-center gap-2.5 text-[16px] font-bold text-[#003170]">
                    <span className="h-4.5 w-1 rounded-full bg-[#00a6e6]" />
                    <span>Opening Hours</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {biz.hoursSchedule.map((item) => {
                      const isToday = item.day === todayName;
                      return (
                        <div
                          key={item.day}
                          className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 ${
                            isToday
                              ? 'bg-[#eff8ff] border border-[#cde6fc]'
                              : 'bg-[#f8fafc] border border-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#64748b] border border-[#e6ecf2]">
                              <Calendar className="h-3.5 w-3.5" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[11px] font-bold tracking-[0.04em] text-[#334155]">
                                {item.day}
                              </p>
                              <p
                                className={`text-[12px] tabular-nums ${
                                  item.closed
                                    ? 'font-semibold text-[#dc2626]'
                                    : 'text-[#475569]'
                                }`}
                              >
                                {item.hours}
                              </p>
                            </div>
                          </div>
                          {isToday && (
                            <span className="rounded-full bg-[#dcfce7] px-2.5 py-0.5 text-[10.5px] font-bold text-[#15803d] shrink-0">
                              Today
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <MapLocationCard biz={biz} mapsUrl={mapsUrl} />
              </>
            )}

            {activeTab === 'services' && (
              <>
                <div className="rounded-2xl border border-[#e6ecf2] bg-white p-6 space-y-5">
                  <div>
                    <h2 className="flex items-center gap-2.5 text-[16px] font-bold text-[#003170]">
                      <span className="h-4.5 w-1 rounded-full bg-[#00a6e6]" />
                      <span>Services Offered</span>
                    </h2>
                    <p className="mt-0.5 pl-3.5 text-[12px] text-[#64748b]">
                      {biz.serviceItems.length} services available at this business
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {biz.serviceItems.map((srv, idx) => {
                      const showNumber = idx < 5;
                      return (
                        <div
                          key={srv.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[#e6ecf2] bg-white p-4 hover:border-[#cde6fc] transition-colors"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f0f7ff] text-[12px] font-bold text-[#00449e]">
                              {showNumber ? (
                                srv.number || String(idx + 1).padStart(2, '0')
                              ) : (
                                <ServiceFallbackIcon className="h-4 w-4" />
                              )}
                            </span>
                            <div className="min-w-0 space-y-0.5">
                              <h3 className="text-[13px] font-bold text-[#0f172a] truncate">
                                {srv.name}
                              </h3>
                              <p className="text-[11.5px] leading-snug text-[#64748b] line-clamp-2">
                                {srv.description}
                              </p>
                              {srv.priceLabel && (
                                <p className="pt-0.5 text-[11px] font-medium text-[#334155]">
                                  {srv.priceLabel}
                                </p>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => openInquiry('Book service', srv.name)}
                            className="shrink-0 rounded-full border border-[#d6dfe8] bg-white px-3.5 py-1.5 text-[11.5px] font-semibold text-[#00449e] hover:border-[#00449e] hover:bg-[#f4f8ff] transition-colors cursor-pointer"
                          >
                            Request
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <MapLocationCard biz={biz} mapsUrl={mapsUrl} />
              </>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-4">
                {/* Summary Card */}
                <div className="rounded-2xl border border-[#e6ecf2] bg-white p-6 space-y-5">
                  <h2 className="text-[16px] font-bold text-[#0f172a]">
                    Customer Reviews
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                    <div className="sm:col-span-3 text-center sm:text-left space-y-1">
                      <p className="text-[44px] font-bold leading-none tracking-[-0.03em] text-[#0b5d3b] tabular-nums">
                        {biz.rating.toFixed(1)}
                      </p>
                      <div>{renderStars(biz.rating, 'h-4 w-4')}</div>
                      <p className="text-[12px] text-[#64748b] tabular-nums">
                        {totalReviewCount} reviews
                      </p>
                    </div>

                    <div className="sm:col-span-9 space-y-2">
                      {([5, 4, 3, 2, 1] as const).map((star) => {
                        const count = totalBreakdown[star] || 0;
                        const pct = Math.max(2, (count / maxBar) * 100);
                        return (
                          <div key={star} className="flex items-center gap-3 text-[12px]">
                            <span className="flex w-7 items-center gap-0.5 font-medium text-[#475569] tabular-nums">
                              {star}
                              <Star className="h-3 w-3 fill-[#f59e0b] text-[#f59e0b]" />
                            </span>
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#e8eef5]">
                              <div
                                className={`h-full rounded-full ${
                                  star >= 3 ? 'bg-[#f59e0b]' : 'bg-[#ef4444]'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="w-7 text-right text-[11.5px] font-medium text-[#64748b] tabular-nums">
                              {count}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Write a Review Strip */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#b7e4c7] bg-[#e9fbf3] px-5 py-3.5">
                  <div>
                    <p className="text-[13.5px] font-bold text-[#0f172a]">
                      Share your experience
                    </p>
                    <p className="text-[12px] text-[#475569]">
                      Help others by leaving a review for this business
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReviewModalOpen(true)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#00449e] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <MessageSquarePlus className="h-4 w-4" />
                    Write a Review
                  </button>
                </div>

                {/* Review Cards */}
                <div className="space-y-3.5">
                  {reviews.map((rev) => {
                    const voted = Boolean(helpfulVotes[rev.id]);
                    const reported = Boolean(reportedIds[rev.id]);
                    return (
                      <article
                        key={rev.id}
                        className="rounded-2xl border border-[#e6ecf2] bg-white p-5 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${rev.avatarColor}`}
                            >
                              {rev.initials}
                            </span>
                            <div>
                              <h3 className="text-[13.5px] font-bold text-[#0f172a]">
                                {rev.authorName}
                              </h3>
                              <div>{renderStars(rev.rating, 'h-3 w-3')}</div>
                            </div>
                          </div>
                          <span className="text-[11.5px] text-[#64748b] whitespace-nowrap">
                            {rev.dateLabel}
                          </span>
                        </div>

                        <p className="text-[13px] leading-relaxed text-[#475569]">
                          {rev.comment}
                        </p>

                        <div className="flex items-center gap-4 border-t border-[#f1f5f9] pt-3 text-[11.5px]">
                          <button
                            type="button"
                            onClick={() =>
                              setHelpfulVotes((prev) => ({
                                ...prev,
                                [rev.id]: !prev[rev.id],
                              }))
                            }
                            className={`inline-flex items-center gap-1.5 font-medium transition-colors cursor-pointer ${
                              voted
                                ? 'text-[#00449e]'
                                : 'text-[#64748b] hover:text-[#0f172a]'
                            }`}
                          >
                            <ThumbsUp className="h-3.5 w-3.5" />
                            <span>
                              Helpful ({rev.helpfulCount + (voted ? 1 : 0)})
                            </span>
                          </button>

                          <button
                            type="button"
                            disabled={reported}
                            onClick={() => {
                              setReportedIds((prev) => ({ ...prev, [rev.id]: true }));
                              showToast('Review flagged for moderation.');
                            }}
                            className="inline-flex items-center gap-1 font-medium text-[#dc2626] hover:text-[#b91c1c] disabled:opacity-50 cursor-pointer disabled:cursor-default"
                          >
                            <Flag className="h-3.5 w-3.5" />
                            <span>{reported ? 'Reported' : 'Report'}</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'gallery' && (
              <div className="rounded-2xl border border-[#e6ecf2] bg-white p-6 space-y-4">
                <div>
                  <h2 className="flex items-center gap-2.5 text-[16px] font-bold text-[#003170]">
                    <span className="h-4.5 w-1 rounded-full bg-[#00a6e6]" />
                    <span>Photo Gallery</span>
                  </h2>
                  <p className="mt-0.5 pl-3.5 text-[12px] text-[#64748b]">
                    {biz.gallery.length} photos
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                  {biz.gallery.map((photo, idx) => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setLightboxIdx(idx)}
                      className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-100 cursor-pointer"
                    >
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 240px"
                        referrerPolicy="no-referrer"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT STICKY SIDEBAR */}
          <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
            {/* Dark Rating Header + Actions Card */}
            <div className="overflow-hidden rounded-2xl border border-[#e6ecf2] bg-white shadow-xs">
              <div className="bg-[#002855] p-5 text-white">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[30px] font-bold leading-none tabular-nums">
                      {biz.rating.toFixed(1)}
                    </p>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      {renderStars(biz.rating, 'h-3.5 w-3.5')}
                      <span className="text-[11.5px] text-white/75 tabular-nums">
                        ({totalReviewCount})
                      </span>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      biz.openNow
                        ? 'border-[#16a34a]/60 bg-[#16a34a]/20 text-[#4ade80]'
                        : 'border-[#ef4444]/60 bg-[#ef4444]/20 text-[#fca5a5]'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        biz.openNow ? 'bg-[#4ade80]' : 'bg-[#fca5a5]'
                      }`}
                    />
                    {biz.openNow ? 'Open Now' : 'Closed'}
                  </span>
                </div>
                <p className="mt-2.5 text-[11.5px] text-white/80">{biz.subCategory}</p>
              </div>

              <div className="p-5 space-y-3">
                <button
                  type="button"
                  onClick={() => openInquiry('General Inquiry')}
                  className="h-10.5 w-full rounded-lg bg-[#00449e] text-[13px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer"
                >
                  Contact Business
                </button>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#d6dfe8] bg-white text-[12.5px] font-semibold text-[#0f172a] hover:bg-[#f4f9ff] transition-colors"
                >
                  <Send className="h-3.5 w-3.5 text-[#00a6e6]" />
                  Get Directions
                </a>
                <a
                  href={`https://${biz.website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#d6dfe8] bg-white text-[12.5px] font-semibold text-[#0f172a] hover:bg-[#f4f9ff] transition-colors"
                >
                  <Globe className="h-3.5 w-3.5 text-[#00a6e6]" />
                  Visit Website
                </a>

                <div className="space-y-2.5 border-t border-[#f1f5f9] pt-4 text-[12.5px] text-[#475569]">
                  <p className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#64748b]" />
                    <span>{biz.address}</span>
                  </p>
                  <p className="flex items-center gap-2.5 truncate">
                    <Mail className="h-4 w-4 shrink-0 text-[#64748b]" />
                    <a href={`mailto:${biz.email}`} className="truncate hover:text-[#00449e]">
                      {biz.email}
                    </a>
                  </p>
                  <p className="flex items-center gap-2.5 tabular-nums">
                    <Phone className="h-4 w-4 shrink-0 text-[#64748b]" />
                    <a
                      href={`tel:${biz.phone.replace(/\s+/g, '')}`}
                      className="hover:text-[#00449e]"
                    >
                      {biz.phone}
                    </a>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 shrink-0 text-[#64748b]" />
                    <span>
                      Today:{' '}
                      <strong className="font-semibold text-[#0f172a]">
                        {todaySchedule.hours}
                      </strong>
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Follow Us Card */}
            <div className="rounded-2xl border border-[#e6ecf2] bg-white p-5 space-y-3">
              <p className="text-[11px] font-bold tracking-[0.06em] text-[#64748b] uppercase">
                Follow Us
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                {[
                  { label: 'LinkedIn', bg: 'bg-[#0a66c2]', Icon: Linkedin },
                  { label: 'Website', bg: 'bg-[#0f172a]', Icon: Globe },
                  { label: 'Facebook', bg: 'bg-[#1877f2]', Icon: Facebook },
                  { label: 'Instagram', bg: 'bg-[#e1306c]', Icon: Instagram },
                  { label: 'WhatsApp', bg: 'bg-[#25d366]', Icon: MessageCircle },
                  { label: 'Email', bg: 'bg-[#5865f2]', Icon: Mail },
                ].map(({ label, bg, Icon }) => (
                  <a
                    key={label}
                    href={`https://${biz.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-white ${bg} hover:opacity-90 transition-opacity`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            </div>

            {/* Need Quick Advice Card */}
            <div className="rounded-2xl border border-[#e6ecf2] bg-white p-5 space-y-3">
              <h3 className="text-[15px] font-bold text-[#003170]">
                Need Quick Advice?
              </h3>
              <p className="text-[12.5px] leading-relaxed text-[#475569]">
                Connect directly with {biz.name}&rsquo;s desk to secure priority bookings
                or address quick enquiries.
              </p>
              <a
                href={`tel:${biz.phone.replace(/\s+/g, '')}`}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#d6dfe8] bg-white text-[12.5px] font-semibold text-[#0f172a] hover:bg-[#f4f9ff] transition-colors tabular-nums"
              >
                <Phone className="h-3.5 w-3.5 text-[#0f172a]" />
                Call {biz.phone}
              </a>
              <button
                type="button"
                onClick={() => openInquiry('General Inquiry')}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#d6dfe8] bg-white text-[12.5px] font-semibold text-[#0f172a] hover:bg-[#f4f9ff] transition-colors cursor-pointer"
              >
                <Mail className="h-3.5 w-3.5 text-[#0f172a]" />
                Email Business
              </button>
            </div>

            {/* Claim Listing Dashed Card */}
            <div className="rounded-2xl border border-dashed border-[#cbd5e1] bg-white p-5 text-center space-y-1.5">
              <Award className="mx-auto h-5 w-5 text-[#94a3b8]" />
              <p className="text-[12.5px] font-semibold text-[#0f172a]">
                Is this your business?
              </p>
              <p className="text-[11.5px] text-[#64748b]">
                Claim this listing to manage your profile
              </p>
              <Link
                href="/dashboard?intent=list"
                className="inline-flex items-center gap-1 pt-1 text-[12px] font-semibold text-[#0070cc] hover:underline"
              >
                <span>Claim Listing</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* Similar Businesses */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pb-16 pt-6 border-t border-[#e6ecf2]">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="text-[20px] sm:text-[22px] font-bold text-[#0f172a]">
            Similar Businesses
          </h2>
          <Link
            href={`/categories/${biz.categorySlug}`}
            className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#00a6e6] hover:underline"
          >
            <span>View all</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {similarBusinesses.map((sim) => (
            <FeaturedBusinessCard key={sim.id} biz={sim} />
          ))}
        </div>
      </section>

      <PublicFooter />

      {/* Business Inquiry Modal */}
      <BusinessInquiryModal
        open={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        businessName={biz.name}
        initialRequestType={inquiryType}
        initialServiceName={inquiryService}
      />

      {/* Write a Review Modal */}
      <AnimatePresence>
        {reviewModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
            onClick={() => setReviewModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[460px] rounded-2xl bg-white p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-[19px] font-bold text-[#0f172a]">
                    Write a Review
                  </h2>
                  <p className="text-[12.5px] text-[#64748b]">
                    Share your experience with {biz.name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  aria-label="Close"
                  className="rounded-lg p-1 text-[#94a3b8] hover:bg-[#f1f5f9] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-medium text-[#334155]">
                    Your Rating
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewRevRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-1 cursor-pointer"
                      >
                        <Star
                          className={`h-6 w-6 ${
                            star <= newRevRating
                              ? 'fill-[#f59e0b] text-[#f59e0b]'
                              : 'text-[#cbd5e1]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[12.5px] font-medium text-[#334155]">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newRevName}
                    onChange={(e) => setNewRevName(e.target.value)}
                    placeholder="e.g. Samuel Njoroge"
                    className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13.5px] focus:border-[#00449e] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[12.5px] font-medium text-[#334155]">
                    Your Review
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={newRevComment}
                    onChange={(e) => setNewRevComment(e.target.value)}
                    placeholder="Tell others what stood out about this business..."
                    className="w-full rounded-lg border border-[#d6dfe8] px-3 py-2.5 text-[13.5px] focus:border-[#00449e] focus:outline-none resize-none"
                  />
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setReviewModalOpen(false)}
                    className="rounded-full border border-[#cbd5e1] px-6 py-2.5 text-[13px] font-medium text-[#334155] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-full bg-[#00449e] py-2.5 text-[13px] font-semibold text-white hover:bg-[#00357c] cursor-pointer"
                  >
                    Post Review
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Gallery Lightbox Modal */}
      <AnimatePresence>
        {lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
            onClick={() => setLightboxIdx(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[820px] space-y-3"
            >
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close gallery viewer"
                className="absolute -top-11 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-black">
                <Image
                  src={biz.gallery[lightboxIdx].src}
                  alt={biz.gallery[lightboxIdx].alt}
                  fill
                  sizes="820px"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() =>
                    setLightboxIdx(
                      (lightboxIdx - 1 + biz.gallery.length) % biz.gallery.length
                    )
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75 cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx + 1) % biz.gallery.length)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75 cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
              <p className="text-center text-[13px] text-white/85">
                {biz.gallery[lightboxIdx].caption} ({lightboxIdx + 1} /{' '}
                {biz.gallery.length})
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightweight Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#0f172a] px-5 py-2.5 text-[12.5px] font-medium text-white shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MapLocationCard({
  biz,
  mapsUrl,
}: {
  biz: { name: string; address: string };
  mapsUrl: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#d6eee2] bg-[#e9f2ee] px-6 py-16 text-center space-y-2.5">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#065f46] text-white shadow-sm">
        <MapPin className="h-5 w-5" />
      </span>
      <p className="text-[14px] font-bold text-[#0f172a]">{biz.name}</p>
      <p className="text-[12px] text-[#64748b]">{biz.address}</p>
      <a
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-[#065f46] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#064e3b] transition-colors"
      >
        <ExternalLink className="h-3.5 w-3.5" />
        Open in Google Maps
      </a>
    </div>
  );
}
