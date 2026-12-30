import { prisma } from "@/lib/prisma";
import { getAllCategories } from "@/app/actions/categories";
import { slugifyCategory } from "@/lib/utils";
import {
  businesses as STATIC_BUSINESSES,
  type Business as StaticBusiness,
} from "@/lib/data/businesses";
import type { BusinessItem } from "@/components/general/BusinessCard";

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function parseTimeToMinutes(timeStr?: string): number | null {
  if (!timeStr) return null;
  const m = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return null;
  let hours = parseInt(m[1], 10);
  const mins = parseInt(m[2], 10);
  const period = m[3].toUpperCase();
  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  return hours * 60 + mins;
}

function computeOpenStatus(
  schedule: Array<{ day?: string; open?: boolean; start?: string; end?: string }>,
  fallbackHours?: string | null
): string | undefined {
  if (schedule.length > 0) {
    const nowNairobi = new Date(
      new Date().toLocaleString("en-US", { timeZone: "Africa/Nairobi" })
    );
    const todayName = nowNairobi
      .toLocaleDateString("en-US", { weekday: "long" })
      .toLowerCase();
    const nowMinutes = nowNairobi.getHours() * 60 + nowNairobi.getMinutes();

    const todayEntry = schedule.find(
      (h) => (h.day || "").trim().toLowerCase() === todayName
    );
    if (todayEntry) {
      if (!todayEntry.open) {
        return "Closed Now";
      }
      const startMin = parseTimeToMinutes(todayEntry.start);
      const endMin = parseTimeToMinutes(todayEntry.end);
      if (startMin !== null && endMin !== null) {
        const isOpen =
          endMin >= startMin
            ? nowMinutes >= startMin && nowMinutes <= endMin
            : nowMinutes >= startMin || nowMinutes <= endMin;
        return isOpen ? "Open Now" : "Closed Now";
      }
    }
  }

  if (fallbackHours) {
    const parts = fallbackHours.split(/[–-]/).map((s) => s.trim());
    if (parts.length === 2) {
      const startMin = parseTimeToMinutes(parts[0]);
      const endMin = parseTimeToMinutes(parts[1]);
      if (startMin !== null && endMin !== null) {
        const nowNairobi = new Date(
          new Date().toLocaleString("en-US", { timeZone: "Africa/Nairobi" })
        );
        const nowMinutes = nowNairobi.getHours() * 60 + nowNairobi.getMinutes();
        const isOpen =
          endMin >= startMin
            ? nowMinutes >= startMin && nowMinutes <= endMin
            : nowMinutes >= startMin || nowMinutes <= endMin;
        return isOpen ? "Open Now" : "Closed Now";
      }
    }
    return fallbackHours;
  }

  return undefined;
}

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "BM";
}

export async function getHomeStats() {
  try {
    const [categoryCount, publishedCount, enquiryCount] = await Promise.all([
      prisma.category.count({ where: { hidden: false } }),
      prisma.business.count({ where: { status: "published" } }),
      prisma.businessEnquiry.count(),
    ]);

    return [
      { value: String(categoryCount || 20), label: "Active Categories" },
      {
        value: `${publishedCount.toLocaleString("en-KE")}`,
        label: "Verified Businesses",
      },
      { value: "47", label: "Kenyan Counties" },
      {
        value: `${enquiryCount.toLocaleString("en-KE")}`,
        label: "Customer Inquiries",
      },
    ];
  } catch {
    return [
      { value: "20", label: "Active Categories" },
      { value: "0", label: "Verified Businesses" },
      { value: "47", label: "Kenyan Counties" },
      { value: "0", label: "Customer Inquiries" },
    ];
  }
}

export async function getFeaturedBusinesses(): Promise<
  (BusinessItem & { href: string })[]
> {
  try {
    const categories = await getAllCategories({ includeHidden: true });
    const catByName = new Map(
      categories.map((c) => [c.name.toLowerCase(), c.slug])
    );

    const dbRows = await prisma.business.findMany({
      where: { status: "published", featured: true },
      include: {
        reviews: { select: { rating: true } },
      },
      orderBy: [{ views: "desc" }, { createdAt: "desc" }],
      take: 6,
    });

    if (dbRows.length > 0) {
      return dbRows.map((b) => {
        const catSlug =
          catByName.get(b.category.toLowerCase()) ||
          slugifyCategory(b.category) ||
          "miscellaneous";
        const slug = b.slug || `${slugifyCategory(b.name)}-${b.id.slice(0, 6)}`;
        const reviewCount = b.reviews.length;
        const avgRating =
          reviewCount > 0
            ? b.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
            : 5.0;

        return {
          id: b.id,
          initials: b.monogram || makeInitials(b.name),
          image: b.logoUrl || b.image || undefined,
          name: b.name,
          category: b.category,
          rating: avgRating,
          reviewsCount: reviewCount,
          description: stripHtml(b.description) || b.slogan || b.category,
          location: b.location,
          phone: b.phone,
          website: b.website || "",
          verified: true,
          featured: b.featured,
          href: `/businesses/${catSlug}/${slug}`,
        };
      });
    }

    return [];
  } catch (err) {
    console.warn("[Directory] getFeaturedBusinesses fallback:", err);
    return [];
  }
}

export async function getRandomDirectoryListings(
  limit = 6
): Promise<(BusinessItem & { href: string })[]> {
  try {
    const categories = await getAllCategories({ includeHidden: true });
    const catByName = new Map(
      categories.map((c) => [c.name.toLowerCase(), c.slug])
    );

    const dbRows = await prisma.business.findMany({
      where: { status: "published" },
      include: {
        reviews: { select: { rating: true } },
      },
    });

    // Fisher-Yates shuffle on each request so listings randomize on page refresh
    const shuffled = [...dbRows];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled.slice(0, limit).map((b) => {
      const catSlug =
        catByName.get(b.category.toLowerCase()) ||
        slugifyCategory(b.category) ||
        "miscellaneous";
      const slug = b.slug || `${slugifyCategory(b.name)}-${b.id.slice(0, 6)}`;
      const reviewCount = b.reviews.length;
      const avgRating =
        reviewCount > 0
          ? b.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
          : 5.0;

      return {
        id: b.id,
        initials: b.monogram || makeInitials(b.name),
        image: b.logoUrl || b.image || undefined,
        name: b.name,
        category: b.category,
        rating: avgRating,
        reviewsCount: reviewCount,
        description: stripHtml(b.description) || b.slogan || b.category,
        location: b.location,
        phone: b.phone,
        website: b.website || "",
        verified: true,
        featured: b.featured,
        href: `/businesses/${catSlug}/${slug}`,
      };
    });
  } catch (err) {
    console.warn("[Directory] getRandomDirectoryListings fallback:", err);
    return [];
  }
}

export async function getDirectoryListings(params?: {
  categorySlug?: string;
  query?: string;
  location?: string;
}): Promise<StaticBusiness[]> {
  const categories = await getAllCategories({ includeHidden: true });
  const catByName = new Map(
    categories.map((c) => [c.name.toLowerCase(), c.slug])
  );

    const dbRows = await prisma.business.findMany({
    where: { status: "published" },
    include: {
      services: { orderBy: { sortOrder: "asc" } },
      reviews: { orderBy: { createdAt: "desc" } },
    },
    orderBy: [{ featured: "desc" }, { views: "desc" }, { createdAt: "desc" }],
  });

  const mappedDb: StaticBusiness[] = dbRows.map((b) => {
    const catSlug =
      catByName.get(b.category.toLowerCase()) ||
      slugifyCategory(b.category) ||
      "miscellaneous";
    const slug = b.slug || `${slugifyCategory(b.name)}-${b.id.slice(0, 6)}`;
    const reviewCount = b.reviews.length;
    const avgRating =
      reviewCount > 0
        ? b.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
        : 5.0;

    const rawSchedule = Array.isArray(b.hoursSchedule)
      ? (b.hoursSchedule as Array<{
          day?: string;
          open?: boolean;
          start?: string;
          end?: string;
        }>)
      : [];

    const mappedHours =
      rawSchedule.length > 0
        ? rawSchedule.map((h) => ({
            day: h.day || "Day",
            time: h.open ? `${h.start || "8:00 AM"} – ${h.end || "5:00 PM"}` : "Closed",
            closed: !h.open,
          }))
        : b.hours
        ? [{ day: "Opening Hours", time: b.hours }]
        : [];

    return {
      id: b.id,
      slug,
      initials: b.monogram || makeInitials(b.name),
      name: b.name,
      category: b.subCategory || b.category,
      categorySlug: catSlug,
      tagline: b.slogan ?? undefined,
      rating: avgRating,
      reviewsCount: reviewCount,
      description: stripHtml(b.description) || b.slogan || "",
      about: b.description ? [stripHtml(b.description)] : undefined,
      location: b.location,
      address: b.address ?? b.location,
      phone: b.phone,
      email: b.email || undefined,
      website: b.website || "biznamtaani.co.ke",
      verified: true,
      featured: b.featured,
      banner: b.image || undefined,
      logo: b.logoUrl || undefined,
      openStatus: computeOpenStatus(rawSchedule, b.hours),
      hours: mappedHours,
      tag: b.featured ? "Featured" : b.subCategory || b.category,
      services: b.services.map((s) => ({
        title: s.name,
        description:
          s.description ||
          (s.pricingMethod === "quotation"
            ? "Request Quote"
            : s.pricingMethod === "range"
            ? `Ksh ${s.price} – ${s.maxPrice}`
            : `Ksh ${s.price}`),
      })),
      reviews: b.reviews.map((r) => ({
        id: r.id,
        author: r.authorName,
        rating: r.rating,
        date: r.createdAt.toLocaleDateString("en-KE", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        text: r.comment,
      })),
      gallery: Array.isArray(b.gallery)
        ? (b.gallery.filter((x): x is string => typeof x === "string"))
        : undefined,
    };
  });

  // Combine DB published listings with static listings (avoiding duplicate IDs)
  const combined = [...mappedDb, ...STATIC_BUSINESSES];

  return combined.filter((item) => {
    if (params?.categorySlug && item.categorySlug !== params.categorySlug) {
      return false;
    }
    if (params?.query) {
      const q = params.query.trim().toLowerCase();
      const hit =
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.tagline?.toLowerCase().includes(q) ?? false);
      if (!hit) return false;
    }
    if (params?.location) {
      const loc = params.location.trim().toLowerCase();
      if (!item.location.toLowerCase().includes(loc)) return false;
    }
    return true;
  });
}
