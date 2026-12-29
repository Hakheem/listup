'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  MapPin,
  ExternalLink,
  ArrowRight,
  Store,
} from 'lucide-react';
import { Business } from '@/lib/data/types';
import { computeReadiness, getReadinessMeta } from '@/lib/data/data';

interface BusinessCardProps {
  business: Business;
  onView: (business: Business) => void;
}

const STATUS_CONFIG = {
  published: {
    label: 'Published',
    dotClass: 'bg-[#22c55e]',
    bgClass: 'bg-white/95 text-[#14532d]',
  },
  pending: {
    label: 'Pending approval',
    dotClass: 'bg-[#f59e0b]',
    bgClass: 'bg-[#fffbeb]/95 text-[#92400e]',
  },
  inactive: {
    label: 'Inactive',
    dotClass: 'bg-[#64748b]',
    bgClass: 'bg-white/95 text-[#334155]',
  },
};

export default function BusinessCard({ business, onView }: BusinessCardProps) {
  const [imgError, setImgError] = useState(false);
  const readiness = computeReadiness(business);
  const meta = getReadinessMeta(readiness);
  const status = STATUS_CONFIG[business.status];

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#e6ecf2] bg-white transition-colors hover:border-[#cbd5e1]">
      {/* Cover Image */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onView(business)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onView(business);
          }
        }}
        className="relative h-[148px] w-full shrink-0 overflow-hidden bg-slate-100 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#00449e]"
      >
        {!imgError ? (
          <Image
            src={business.image}
            alt={business.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500">
            <Store className="h-7 w-7 mb-1 opacity-70" />
            <span className="text-xs font-medium">{business.category}</span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-black/15" />

        {/* Status Pill matching reference PDF */}
        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-xs ${status.bgClass}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
          {status.label}
        </span>
      </div>

      {/* Body */}
      <div className="relative flex flex-1 flex-col px-4 pt-7 pb-4">
        {/* Overlapping Monogram / Logo Tile */}
        <div className="absolute -top-6 left-4 flex h-11 w-11 items-center justify-center rounded-lg border border-[#ebe7dd] bg-[#f8f5ee] shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
          {business.monogramStyle === 'serif' && business.monogram ? (
            <span className="font-serif text-[20px] font-bold leading-none text-[#1e293b]">
              {business.monogram}
            </span>
          ) : business.monogramStyle === 'bold' && business.monogram ? (
            <span className="text-[16px] font-bold tracking-tight leading-none text-[#1e293b]">
              {business.monogram}
            </span>
          ) : (
            <Store className="h-[18px] w-[18px] text-[#475569]" />
          )}
        </div>

        {/* Title Row */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[15px] font-semibold leading-snug text-[#0f172a] truncate">
            {business.name}
          </h3>
          <button
            type="button"
            onClick={() => onView(business)}
            aria-label={`Open ${business.name} details`}
            className="shrink-0 rounded-md p-1 text-[#084b9a] hover:bg-[#ebf4ff] transition-colors cursor-pointer"
          >
            <ExternalLink className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-1 text-[12.5px] text-[#64748b] truncate">
          {business.category}
        </p>

        <div className="mt-2 flex items-center gap-1.5 text-[12px] text-[#475569]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#64748b]" />
          <span className="truncate">{business.location}</span>
        </div>

        {/* Digital Readiness Bar */}
        <div className="mt-4">
          <div className="flex items-baseline justify-between gap-2 text-[11.5px]">
            <span className="text-[#475569]">Digital readiness</span>
            <span className="flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="font-bold text-[#0f172a] tabular-nums">
                {readiness}%
              </span>
              <span style={{ color: meta.textColor }} className="font-medium">
                {meta.label}
              </span>
            </span>
          </div>
          <div
            className="mt-1.5 h-[5px] w-full overflow-hidden rounded-full"
            style={{ backgroundColor: meta.trackColor }}
          >
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${readiness}%`,
                backgroundColor: meta.barColor,
              }}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#f1f5f9] pt-3">
          <span className="text-[11.5px] text-[#64748b] tabular-nums truncate">
            {business.status === 'published' && business.views > 0
              ? `${business.views.toLocaleString()} views`
              : business.footerNote || 'Ready to publish'}
          </span>
          <button
            type="button"
            onClick={() => onView(business)}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#084b9a] hover:text-[#00357c] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>View business</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

