'use client';

import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { ChevronDown } from 'lucide-react';
import { TimeRange } from '@/lib/data/types';
import { RANGE_LABELS } from '@/lib/data/data';

interface PerformanceChartProps {
  range: TimeRange;
  onRangeChange: (range: TimeRange) => void;
  totalViews?: number;
  totalEnquiries?: number;
  totalViewsOffset?: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    payload: { date: string; views: number; enquiries: number };
  }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-[#d9e7f5] bg-white px-3 py-2 shadow-md">
      <p className="text-[11.5px] font-semibold text-[#0f172a]">{item.date}</p>
      <p className="mt-0.5 text-[12px] text-[#0284c7] tabular-nums">
        <span className="font-bold">{item.views.toLocaleString()}</span> profile views
      </p>
      <p className="text-[11px] text-[#64748b] tabular-nums">
        {item.enquiries} customer {item.enquiries === 1 ? 'enquiry' : 'enquiries'}
      </p>
    </div>
  );
}

const RANGE_DAYS: Record<TimeRange, number> = {
  '7d': 7,
  '30d': 14,
  '90d': 12,
};

function distributeTotal(total: number, buckets: number): number[] {
  const result = Array<number>(buckets).fill(0);
  if (total <= 0 || buckets <= 0) return result;
  // Weight recent buckets slightly higher so real activity shows a natural trend
  const weights = Array.from({ length: buckets }, (_, i) => i + 1);
  const weightSum = weights.reduce((a, b) => a + b, 0);
  let remaining = total;
  for (let i = 0; i < buckets - 1; i++) {
    const share = Math.floor((total * weights[i]) / weightSum);
    result[i] = share;
    remaining -= share;
  }
  result[buckets - 1] = Math.max(0, remaining);
  return result;
}

export default function PerformanceChart({
  range,
  onRangeChange,
  totalViews,
  totalEnquiries = 0,
  totalViewsOffset = 0,
}: PerformanceChartProps) {
  const displayTotal =
    typeof totalViews === 'number'
      ? Math.max(0, totalViews)
      : Math.max(0, 1842 + totalViewsOffset);

  const data = useMemo(() => {
    const pointsCount = RANGE_DAYS[range];
    const now = new Date();
    const stepDays = range === '90d' ? 7 : range === '30d' ? 2 : 1;

    const viewsSeries = distributeTotal(displayTotal, pointsCount);
    const enquiriesSeries = distributeTotal(Math.max(0, totalEnquiries), pointsCount);

    return Array.from({ length: pointsCount }, (_, idx) => {
      const d = new Date(now);
      d.setDate(now.getDate() - (pointsCount - 1 - idx) * stepDays);
      const dateLabel = d.toLocaleDateString('en-KE', {
        month: 'short',
        day: 'numeric',
      });
      return {
        date: dateLabel,
        views: viewsSeries[idx],
        enquiries: enquiriesSeries[idx],
      };
    });
  }, [range, displayTotal, totalEnquiries]);

  return (
    <div className="flex h-full flex-col rounded-xl border border-[#e6ecf2] bg-white p-5 sm:p-6">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[15.5px] font-semibold text-[#0f172a]">
          Business performance
        </h2>

        <div className="relative">
          <select
            value={range}
            onChange={(e) => onRangeChange(e.target.value as TimeRange)}
            aria-label="Select performance date range"
            className="appearance-none rounded-lg border border-[#e2e8f0] bg-white py-1.5 pl-3 pr-8 text-[12px] font-medium text-[#334155] hover:border-[#cbd5e1] focus:border-[#00aeef] focus:outline-none cursor-pointer"
          >
            {(['7d', '30d', '90d'] as TimeRange[]).map((key) => (
              <option key={key} value={key}>
                {RANGE_LABELS[key]}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748b]" />
        </div>
      </div>

      {/* Headline Metric + Legend */}
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <span className="text-[28px] font-bold tracking-[-0.02em] text-[#084b9a] tabular-nums">
            {displayTotal.toLocaleString()}
          </span>
          <span className="text-[13px] text-[#475569]">profile views</span>
        </div>

        <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#475569]">
          <span className="h-2.5 w-2.5 rounded-full bg-[#00aeef]" />
          <span>Profile views</span>
        </div>
      </div>

      {/* Area Chart */}
      <div className="mt-5 h-[220px] w-full min-w-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 8, left: 8, bottom: 4 }}
          >
            <defs>
              <linearGradient id="biznaViewsFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00aeef" stopOpacity={0.22} />
                <stop offset="85%" stopColor="#00aeef" stopOpacity={0.04} />
                <stop offset="100%" stopColor="#00aeef" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              stroke="#f1f5f9"
              strokeDasharray="0"
            />
            <XAxis
              dataKey="date"
              axisLine={{ stroke: '#e2e8f0' }}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 11.5 }}
              dy={8}
            />
            <YAxis hide domain={[0, (max: number) => Math.max(4, max + 1)]} />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ stroke: '#00aeef', strokeWidth: 1, strokeDasharray: '4 4' }}
            />
            <Area
              type="monotone"
              dataKey="views"
              stroke="#00aeef"
              strokeWidth={2.5}
              fill="url(#biznaViewsFill)"
              activeDot={{
                r: 5,
                fill: '#00aeef',
                stroke: '#ffffff',
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
