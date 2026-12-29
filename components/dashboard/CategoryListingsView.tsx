'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Search,
  ArrowLeft,
  ArrowRight,
  X,
} from 'lucide-react';
import {
  ALL_BUSINESS_CATEGORIES,
  getBusinessesByCategory,
  getCategoryBySlug,
  HEALTHCARE_CATEGORY,
} from '@/lib//data/public-data';
import {
  FeaturedBusinessCard,
  OwnBusinessBanner,
  PublicFooter,
} from './public/PublicLayoutChrome';
import { PublicNavbar } from './public/PublicLayoutChrome';

const LOCATION_OPTIONS = [
  { name: 'All Cities', count: 235 },
  { name: 'Nairobi', count: 1208 },
  { name: 'Mombasa', count: 36 },
  { name: 'Kisumu', count: 11 },
  { name: 'Nakuru', count: 26 },
  { name: 'Eldoret', count: 42 },
  { name: 'Kericho', count: 42 },
];

const RATING_OPTIONS = [
  { label: '4.5+ Stars', value: 4.5 },
  { label: '4+ Stars', value: 4 },
  { label: '3+ Stars', value: 3 },
];

const ITEMS_PER_PAGE = 9;

export default function CategoryListingsView({ slug }: { slug: string }) {
  const category = useMemo(() => getCategoryBySlug(slug), [slug]);
  const baseListings = useMemo(() => getBusinessesByCategory(slug), [slug]);

  const [searchText, setSearchText] = useState('');
  const [selectedSubCat, setSelectedSubCat] = useState('All Categories');
  const [selectedLocation, setSelectedLocation] = useState('All Cities');
  const [minRating, setMinRating] = useState<number>(0);
  const [openNowOnly, setOpenNowOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const [openSections, setOpenSections] = useState({
    subCategories: true,
    location: true,
    ratings: true,
    status: true,
  });

  // Read optional ?county= or ?q= query params client-side without blocking static build
  useEffect(() => {
    const id = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('q');
      const county = params.get('county');
      if (q) setSearchText(q);
      if (county) {
        const match = LOCATION_OPTIONS.find(
          (l) => l.name.toLowerCase() === county.toLowerCase()
        );
        if (match) setSelectedLocation(match.name);
        else setSearchText((prev) => prev || county);
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const resetFilters = () => {
    setSearchText('');
    setSelectedSubCat('All Categories');
    setSelectedLocation('All Cities');
    setMinRating(0);
    setOpenNowOnly(false);
    setVerifiedOnly(false);
    setCurrentPage(1);
  };

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return baseListings.filter((biz) => {
      const subOk =
        selectedSubCat === 'All Categories' || biz.subCategory === selectedSubCat;
      const locOk =
        selectedLocation === 'All Cities' ||
        biz.county.toLowerCase() === selectedLocation.toLowerCase() ||
        biz.location.toLowerCase().includes(selectedLocation.toLowerCase());
      const ratingOk = minRating === 0 || biz.rating >= minRating;
      const openOk = !openNowOnly || biz.openNow;
      const verOk = !verifiedOnly || biz.verified;
      const qOk =
        !q ||
        biz.name.toLowerCase().includes(q) ||
        biz.tagline.toLowerCase().includes(q) ||
        biz.location.toLowerCase().includes(q) ||
        biz.subCategory.toLowerCase().includes(q);
      return subOk && locOk && ratingOk && openOk && verOk && qOk;
    });
  }, [baseListings, searchText, selectedSubCat, selectedLocation, minRating, openNowOnly, verifiedOnly]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const appliedChips: { label: string; onClear?: () => void }[] = [
    {
      label: selectedSubCat,
      onClear:
        selectedSubCat !== 'All Categories'
          ? () => setSelectedSubCat('All Categories')
          : undefined,
    },
    ...(selectedLocation !== 'All Cities'
      ? [{ label: selectedLocation, onClear: () => setSelectedLocation('All Cities') }]
      : [{ label: 'Location' }]),
    ...(minRating > 0
      ? [{ label: `${minRating}+ Stars`, onClear: () => setMinRating(0) }]
      : [{ label: 'Ratings' }]),
    ...(openNowOnly
      ? [{ label: 'Open Now', onClear: () => setOpenNowOnly(false) }]
      : []),
    ...(verifiedOnly
      ? [{ label: 'Verified', onClear: () => setVerifiedOnly(false) }]
      : []),
    ...(!openNowOnly && !verifiedOnly ? [{ label: 'Status' }] : []),
  ];

  const relatedCategories = useMemo(() => {
    const pool = [HEALTHCARE_CATEGORY, ...ALL_BUSINESS_CATEGORIES];
    const items = category.relatedSlugs
      .map((rs) => pool.find((c) => c.slug === rs))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
    return items.length >= 6 ? items : pool.filter((c) => c.slug !== category.slug).slice(0, 8);
  }, [category]);

  return (
    <div className="min-h-screen bg-[#f9fbfe] text-[#0f172a]">
      <PublicNavbar active="businesses" />

      {/* Top Breadcrumb + Centered Header */}
      <section className="bg-gradient-to-b from-[#eaf4ff] to-[#f9fbfe] pt-5 pb-10 border-b border-[#e8eef5]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[12px] text-[#64748b]"
          >
            <Link href="/" className="hover:text-[#00449e]">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#94a3b8]" />
            <Link href="/categories" className="hover:text-[#00449e]">
              Categories
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#94a3b8]" />
            <span className="font-medium text-[#0f172a]">{category.label}</span>
          </nav>

          <div className="mt-6 text-center">
            <h1 className="text-[32px] sm:text-[42px] font-bold tracking-[-0.03em] text-[#0f172a]">
              {category.label} in Kenya
            </h1>
            <p className="mt-2 text-[13.5px] text-[#475569] tabular-nums">
              <span className="font-semibold text-[#0f172a]">{filtered.length}</span>{' '}
              businesses listed ·{' '}
              <span className="font-semibold text-[#0f172a]">
                {category.totalCount.toLocaleString('en-KE')}
              </span>{' '}
              across all counties
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-9">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Filter Sidebar */}
          <aside className="lg:col-span-3 space-y-4">
            {/* Filters Applied Card */}
            <div className="rounded-xl border border-[#e6ecf2] bg-white p-4 space-y-3">
              <h2 className="text-[13px] font-bold text-[#0f172a]">Filters Applied</h2>
              <div className="flex flex-wrap gap-2">
                {appliedChips.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={chip.onClear}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11.5px] font-medium ${
                      chip.onClear
                        ? 'bg-[#e3f4fd] text-[#00449e] hover:bg-[#cdeafc] cursor-pointer'
                        : 'bg-[#f1f7fd] text-[#0070cc] cursor-default'
                    }`}
                  >
                    <span>{chip.label}</span>
                    {chip.onClear && <X className="h-3 w-3" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter Controls Card */}
            <div className="rounded-xl border border-[#e6ecf2] bg-white p-4 space-y-5">
              {/* Search Box */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1 min-w-0">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#00a6e6]" />
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => {
                      setSearchText(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Search"
                    className="h-9 w-full rounded-lg border border-[#d6dfe8] pl-8 pr-2.5 text-[12.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00449e] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentPage(1)}
                  aria-label="Run search"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#d6dfe8] bg-[#f4f8ff] text-[#0070cc] hover:bg-[#e5f1ff] cursor-pointer"
                >
                  <Search className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Sub Categories */}
              <div className="border-t border-[#f1f5f9] pt-4">
                <button
                  type="button"
                  onClick={() => toggleSection('subCategories')}
                  className="flex w-full items-center justify-between text-[12px] font-semibold text-[#0f172a] cursor-pointer"
                >
                  <span>Sub Categories</span>
                  {openSections.subCategories ? (
                    <ChevronUp className="h-4 w-4 text-[#64748b]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[#64748b]" />
                  )}
                </button>
                {openSections.subCategories && (
                  <div className="mt-3 space-y-2.5">
                    <FilterRadioRow
                      label="All Categories"
                      count={category.subCategories.reduce((sum, s) => sum + s.count, 0)}
                      checked={selectedSubCat === 'All Categories'}
                      onClick={() => {
                        setSelectedSubCat('All Categories');
                        setCurrentPage(1);
                      }}
                    />
                    {category.subCategories.map((sub) => (
                      <FilterRadioRow
                        key={sub.name}
                        label={sub.name}
                        count={sub.count}
                        checked={selectedSubCat === sub.name}
                        onClick={() => {
                          setSelectedSubCat(sub.name);
                          setCurrentPage(1);
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Location */}
              <div className="border-t border-[#f1f5f9] pt-4">
                <button
                  type="button"
                  onClick={() => toggleSection('location')}
                  className="flex w-full items-center justify-between text-[12px] font-semibold text-[#0f172a] cursor-pointer"
                >
                  <span>Location</span>
                  {openSections.location ? (
                    <ChevronUp className="h-4 w-4 text-[#64748b]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[#64748b]" />
                  )}
                </button>
                {openSections.location && (
                  <div className="mt-3 space-y-2.5">
                    {LOCATION_OPTIONS.map((loc) => (
                      <FilterRadioRow
                        key={loc.name}
                        label={loc.name}
                        count={loc.count}
                        checked={selectedLocation === loc.name}
                        onClick={() => {
                          setSelectedLocation(loc.name);
                          setCurrentPage(1);
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Ratings */}
              <div className="border-t border-[#f1f5f9] pt-4">
                <button
                  type="button"
                  onClick={() => toggleSection('ratings')}
                  className="flex w-full items-center justify-between text-[12px] font-semibold text-[#0f172a] cursor-pointer"
                >
                  <span>Ratings</span>
                  {openSections.ratings ? (
                    <ChevronUp className="h-4 w-4 text-[#64748b]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[#64748b]" />
                  )}
                </button>
                {openSections.ratings && (
                  <div className="mt-3 space-y-2.5">
                    {RATING_OPTIONS.map((opt) => (
                      <FilterRadioRow
                        key={opt.value}
                        label={opt.label}
                        checked={minRating === opt.value}
                        onClick={() => {
                          setMinRating((prev) => (prev === opt.value ? 0 : opt.value));
                          setCurrentPage(1);
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Status */}
              <div className="border-t border-[#f1f5f9] pt-4">
                <button
                  type="button"
                  onClick={() => toggleSection('status')}
                  className="flex w-full items-center justify-between text-[12px] font-semibold text-[#0f172a] cursor-pointer"
                >
                  <span>Status</span>
                  {openSections.status ? (
                    <ChevronUp className="h-4 w-4 text-[#64748b]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[#64748b]" />
                  )}
                </button>
                {openSections.status && (
                  <div className="mt-3 space-y-2.5">
                    <FilterRadioRow
                      label="Open Now Only"
                      checked={openNowOnly}
                      onClick={() => {
                        setOpenNowOnly((v) => !v);
                        setCurrentPage(1);
                      }}
                    />
                    <FilterRadioRow
                      label="Verified Only"
                      checked={verifiedOnly}
                      onClick={() => {
                        setVerifiedOnly((v) => !v);
                        setCurrentPage(1);
                      }}
                    />
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={resetFilters}
                className="w-full rounded-lg border border-[#38bdf8] bg-white py-2 text-[12.5px] font-semibold text-[#00a6e6] hover:bg-[#f0f9ff] transition-colors cursor-pointer"
              >
                Reset Filter
              </button>
            </div>
          </aside>

          {/* Right Column Listings */}
          <div className="lg:col-span-9 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#475569]">
              <p className="tabular-nums">
                Showing{' '}
                <span className="font-bold text-[#0f172a]">{paginated.length}</span> out of{' '}
                <span className="font-bold text-[#0f172a]">{filtered.length}</span> results
              </p>
              <Link
                href="/categories"
                className="text-[12.5px] font-semibold text-[#0070cc] hover:underline"
              >
                ← All Categories
              </Link>
            </div>

            <OwnBusinessBanner compact />

            {paginated.length === 0 ? (
              <div className="rounded-2xl border border-[#e6ecf2] bg-white py-16 text-center space-y-3">
                <p className="text-[16px] font-semibold text-[#0f172a]">
                  No businesses match those filters
                </p>
                <p className="text-[13px] text-[#64748b]">
                  Try clearing one or more filters to browse more listings in{' '}
                  {category.label}.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-lg bg-[#00449e] px-5 py-2 text-[13px] font-semibold text-white cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {paginated.map((biz) => (
                  <FeaturedBusinessCard key={biz.id} biz={biz} />
                ))}
              </div>
            )}

            {/* Pagination */}
            <div className="flex items-center justify-center gap-2 pt-3">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#e2e8f0] bg-white px-3 py-1.5 text-[12px] font-medium text-[#475569] hover:border-[#00449e] disabled:opacity-40 cursor-pointer disabled:cursor-default"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  className={`h-8 w-8 rounded-lg text-[12.5px] font-semibold tabular-nums transition-colors cursor-pointer ${
                    pageNum === safePage
                      ? 'bg-[#00a6e6] text-white'
                      : 'border border-[#e2e8f0] bg-white text-[#475569] hover:border-[#00aeef]'
                  }`}
                >
                  {pageNum}
                </button>
              ))}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#e2e8f0] bg-white px-3 py-1.5 text-[12px] font-medium text-[#0f172a] hover:border-[#00449e] disabled:opacity-40 cursor-pointer disabled:cursor-default"
              >
                <span>Next</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Related Categories */}
            <div className="border-t border-[#e6ecf2] pt-6 space-y-3">
              <h2 className="text-[13px] font-bold text-[#0f172a]">Related Categories</h2>
              <div className="flex flex-wrap gap-2">
                {relatedCategories.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/categories/${rel.slug}`}
                    className="rounded-lg border border-[#dce6f2] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#475569] hover:border-[#00aeef] hover:text-[#00449e] transition-colors"
                  >
                    {rel.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}

function FilterRadioRow({
  label,
  count,
  checked,
  onClick,
}: {
  label: string;
  count?: number;
  checked: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-2 text-left text-[12px] text-[#475569] hover:text-[#0f172a] cursor-pointer"
    >
      <span className="flex items-center gap-2 min-w-0">
        <span
          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
            checked ? 'border-[#00a6e6] bg-[#e3f4fd]' : 'border-[#cbd5e1] bg-white'
          }`}
        >
          {checked && <span className="h-2 w-2 rounded-full bg-[#00a6e6]" />}
        </span>
        <span className={`truncate ${checked ? 'font-semibold text-[#0f172a]' : ''}`}>
          {label}
        </span>
      </span>
      {typeof count === 'number' && (
        <span className="text-[10.5px] font-semibold text-[#64748b] tabular-nums shrink-0">
          {count}
        </span>
      )}
    </button>
  );
}
