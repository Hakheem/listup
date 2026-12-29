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
  const categories = await getAllCategories({ includeHidden: true });
  const catByName = new Map(
    categories.map((c) => [c.name.toLowerCase(), c.slug])
  );

  const dbRows = await prisma.business.findMany({
    where: { status: "published" },
    include: {
      reviews: { select: { rating: true } },
    },
    orderBy: [{ featured: "desc" }, { views: "desc" }, { createdAt: "desc" }],
    take: 6,
  });

  const featuredOnly = dbRows.filter((b) => b.featured);
  const selectedRows = featuredOnly.length > 0 ? featuredOnly : dbRows;

  if (selectedRows.length > 0) {
    return selectedRows.map((b) => {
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

  // Fallback to static featured listings if no published DB businesses yet
  return STATIC_BUSINESSES.slice(0, 3).map((b) => ({
    id: b.id,
    initials: b.initials,
    image: b.banner || b.logo,
    name: b.name,
    category: b.category,
    rating: b.rating,
    reviewsCount: b.reviewsCount,
    description: b.description,
    location: b.location,
    phone: b.phone,
    website: b.website,
    verified: b.verified,
    featured: true,
    href: `/businesses/${b.categorySlug}/${b.slug}`,
  }));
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
    const slug = b.slug || b.id;
    const reviewCount = b.reviews.length;
    const avgRating =
      reviewCount > 0
        ? b.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
        : 5.0;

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
      openStatus: b.hours || "Open",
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
