"use client";

import React from "react";
import Link from "next/link";
import {
  HardHat,
  ShoppingBag,
  Scale,
  Server,
  GraduationCap,
  Truck,
  MoreHorizontal,
  Briefcase,
  Utensils,
  HeartPulse,
  Home,
  Car,
  Sparkles,
  Tag,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CategoryBarItem {
  slug: string;
  name: string;
}

const ICON_BY_KEYWORD: Array<[RegExp, React.ElementType]> = [
  [/legal|law/i, Scale],
  [/construct|build/i, HardHat],
  [/edu|school|college/i, GraduationCap],
  [/shop|retail|fashion/i, ShoppingBag],
  [/transport|logistic/i, Truck],
  [/tech|it|data|software/i, Server],
  [/food|restaur|hospital/i, Utensils],
  [/health|well|medical|fit/i, HeartPulse],
  [/home|clean|plumb/i, Home],
  [/auto|car/i, Car],
  [/beauty|spa|salon/i, Sparkles],
  [/consult|business|market/i, Briefcase],
];

function pickIcon(slugOrName: string): React.ElementType {
  for (const [pattern, Icon] of ICON_BY_KEYWORD) {
    if (pattern.test(slugOrName)) return Icon;
  }
  return Tag;
}

export function CategoryBar({
  categories: dynamicCategories,
}: {
  categories?: CategoryBarItem[];
}) {
  const items = (dynamicCategories && dynamicCategories.length > 0
    ? dynamicCategories.slice(0, 8)
    : [
        { slug: "legal", name: "Legal" },
        { slug: "construction", name: "Construction" },
        { slug: "education", name: "Education" },
        { slug: "shopping", name: "Shopping" },
        { slug: "transport", name: "Transport" },
        { slug: "business-services", name: "Business Services" },
        { slug: "home-services", name: "Home Services" },
        { slug: "consulting", name: "Consulting" },
      ]
  ).map((c) => ({
    ...c,
    icon: pickIcon(`${c.slug} ${c.name}`),
  }));

  return (
    <div className="w-full space-y-3">
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-200 text-left">
        Business Categories
      </div>
      {/* Full width responsive grid spanning 100% of container */}
      <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-9 gap-2 sm:gap-2.5 w-full">
        {items.map((cat) => {
          const Icon = cat.icon;
          return (
            <Link
              key={cat.slug}
              href={`/businesses/${cat.slug}`}
              className={cn(
                "flex flex-col items-center justify-center w-full py-3 px-2 rounded-lg transition-all border text-xs font-medium gap-2 backdrop-blur-xs",
                "bg-white/10 border-white/20 text-white/90 hover:bg-white/20 hover:border-white/40",
              )}
            >
              <div className="p-1.5 text-white">
                <Icon className="w-5 h-5" />
              </div>
              <span className="truncate w-full text-center text-[11px] sm:text-xs">
                {cat.name}
              </span>
            </Link>
          );
        })}
        <Link
          href="/businesses"
          className="flex flex-col items-center justify-center w-full py-3 px-2 rounded-lg transition-all border text-xs font-medium gap-2 backdrop-blur-xs bg-white/10 border-white/20 text-white/90 hover:bg-white/20 hover:border-white/40"
        >
          <div className="p-1.5 text-white">
            <MoreHorizontal className="w-5 h-5" />
          </div>
          <span className="truncate w-full text-center text-[11px] sm:text-xs">
            See All
          </span>
        </Link>
      </div>
    </div>
  );
}

export default CategoryBar;
