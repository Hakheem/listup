'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, MapPin, Plus, ArrowRight, Sparkles } from 'lucide-react';
import {
  ALL_BUSINESS_CATEGORIES,
  HEALTHCARE_CATEGORY,
  POPULAR_BUSINESSES,
} from '@/lib/data/public-data';
import {
  OwnBusinessBanner,
  PublicFooter,
  PublicNavbar,
} from './public/PublicLayoutChrome';

export default function CategoriesDirectoryView() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');

  const allCategories = useMemo(() => ALL_BUSINESS_CATEGORIES, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allCategories;
    const matched = allCategories.filter(
      (cat) =>
        cat.label.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q) ||
        cat.subCategories.some((s) => s.name.toLowerCase().includes(q))
    );
    if (
      HEALTHCARE_CATEGORY.label.toLowerCase().includes(q) ||
      HEALTHCARE_CATEGORY.subCategories.some((s) => s.name.toLowerCase().includes(q))
    ) {
      return [HEALTHCARE_CATEGORY, ...matched];
    }
    return matched;
  }, [allCategories, query]);

  const firstBatch = filtered.slice(0, 8);
  const restBatch = filtered.slice(8);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    const loc = location.trim();
    if (!q && !loc) return;
    if (q.toLowerCase().includes('health') || q.toLowerCase().includes('clinic') || q.toLowerCase().includes('doctor') || q.toLowerCase().includes('eye')) {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (loc) params.set('county', loc);
      router.push(`/categories/healthcare?${params.toString()}`);
      return;
    }
    if (filtered.length === 1) {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (loc) params.set('county', loc);
      router.push(`/categories/${filtered[0].slug}?${params.toString()}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#f9fbfe] text-[#0f172a]">
      <PublicNavbar active="businesses" />

      {/* Header & Search */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#eaf4ff] via-[#f4f9ff] to-[#f9fbfe] pt-14 pb-12">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#d6e4f2] bg-white px-4 py-1 text-[11.5px] font-medium text-[#334155] shadow-xs">
            <span className="font-bold text-[#0f172a]">24 categories</span>
            <span>·</span>
            <span className="font-bold text-[#0070cc]">125k+</span>
            <span>businesses listed</span>
          </span>

          <h1 className="mt-4 text-[34px] sm:text-[46px] font-bold leading-[1.1] tracking-[-0.03em] text-[#0f172a]">
            Find Business <span className="text-[#00aeef]">by Category</span>
          </h1>
          <p className="mx-auto mt-3 max-w-[440px] text-[14.5px] leading-relaxed text-[#475569]">
            Explore every industry in Kenya — from restaurants and hospitals to tech firms
            and law offices.
          </p>

          <form
            onSubmit={handleSearch}
            className="mx-auto mt-7 flex max-w-[700px] flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-0 rounded-2xl sm:rounded-full border border-[#dce6f2] bg-white p-2 shadow-sm"
          >
            <label className="flex flex-1 items-center gap-2.5 px-3 py-1.5 min-w-0">
              <Search className="h-4.5 w-4.5 shrink-0 text-[#00a6e6]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search businesses, service, skill..."
                className="w-full bg-transparent text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none"
              />
            </label>

            <span className="hidden sm:block h-7 w-px bg-[#e2e8f0]" />

            <label className="flex sm:w-[210px] items-center gap-2 px-3 py-1.5 min-w-0">
              <MapPin className="h-4.5 w-4.5 shrink-0 text-[#00a6e6]" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location (optional)"
                className="w-full bg-transparent text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none"
              />
            </label>

            <button
              type="submit"
              className="rounded-xl sm:rounded-full bg-[#00449e] px-6 py-2.5 text-[13px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer whitespace-nowrap"
            >
              Search Now
            </button>
          </form>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pb-16 space-y-6">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#e6ecf2] bg-white py-16 text-center space-y-3">
            <p className="text-[16px] font-semibold text-[#0f172a]">
              No categories matched &ldquo;{query}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded-lg bg-[#00449e] px-5 py-2 text-[13px] font-semibold text-white cursor-pointer"
            >
              Show all categories
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {firstBatch.map((cat) => (
                <CategoryCard key={cat.slug} category={cat} location={location} />
              ))}
            </div>

            {restBatch.length > 0 && (
              <>
                <OwnBusinessBanner />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {restBatch.map((cat) => (
                    <CategoryCard key={cat.slug} category={cat} location={location} />
                  ))}
                </div>
              </>
            )}
          </>
        )}

        {/* Featured Healthcare Quick Access Link */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce6f2] bg-white px-5 py-3.5 text-[13px]">
          <p className="text-[#475569]">
            Looking for clinics, pharmacies, eye care, or wellness centres?
          </p>
          <Link
            href="/categories/healthcare"
            className="inline-flex items-center gap-1.5 font-semibold text-[#00449e] hover:underline whitespace-nowrap"
          >
            <span>Browse Healthcare (14.2k businesses)</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Get Listed CTA Banner */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl bg-gradient-to-r from-[#ebf5ff] via-[#f2f8ff] to-[#d9f1ff] p-8 sm:p-12 border border-[#dbeafe]">
            <div className="lg:col-span-6 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11.5px] font-semibold text-[#0070cc] border border-[#cde6fc]">
                <Sparkles className="h-3.5 w-3.5" />
                Free listing available
              </span>
              <h2 className="text-[30px] sm:text-[36px] font-bold leading-[1.12] tracking-[-0.025em] text-[#0f172a]">
                Own a Business in Kenya?{' '}
                <span className="text-[#00449e]">Get it Listed Today</span>
              </h2>
              <p className="text-[14px] leading-relaxed text-[#475569] max-w-[430px]">
                Join 124,000+ businesses reaching new customers every day across all 47
                counties of Kenya.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/dashboard?intent=list"
                  className="inline-flex items-center gap-2 rounded-full bg-[#0070cc] px-5 py-3 text-[13.5px] font-semibold text-white hover:bg-[#005aa8] transition-colors"
                >
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                  <span>List Your Business — It&rsquo;s Free</span>
                </Link>
                <Link
                  href="/#how-it-works"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#cbd5e1] bg-white px-5 py-3 text-[13.5px] font-semibold text-[#0f172a] hover:bg-slate-50 transition-colors"
                >
                  <span>Learn More</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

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
                Listed Business Get Visibility
              </p>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}

function CategoryCard({
  category,
  location,
}: {
  category: (typeof ALL_BUSINESS_CATEGORIES)[number];
  location: string;
}) {
  const href = location.trim()
    ? `/categories/${category.slug}?county=${encodeURIComponent(location.trim())}`
    : `/categories/${category.slug}`;

  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#e6ecf2] bg-white p-2.5 shadow-xs hover:border-[#00aeef] hover:shadow-md transition-all"
    >
      <div className="relative h-[138px] w-full overflow-hidden rounded-xl bg-slate-100">
        <Image
          src={category.image}
          alt={category.label}
          fill
          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 280px"
          referrerPolicy="no-referrer"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="px-1.5 pt-3 pb-1.5 space-y-1">
        <h2 className="text-[14px] font-bold text-[#0f172a] group-hover:text-[#00449e] transition-colors truncate">
          {category.label}
        </h2>
        <p className="text-[11.5px] leading-snug text-[#64748b] line-clamp-1">
          {category.description}
        </p>
        <p className={`pt-0.5 text-[11px] font-semibold tabular-nums ${category.accentColor}`}>
          {category.countLabel}
        </p>
      </div>
    </Link>
  );
}
