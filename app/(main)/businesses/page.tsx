import React from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, Search, Plus, ArrowRight, RotateCcw } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { OwnBusinessStrip } from "@/components/general/OwnBusinessStrip";
import { BusinessListingCard } from "@/components/general/BusinessListingCard";
import { getAllCategories, type CategoryRecord } from "@/app/actions/categories";
import { getDirectoryListings } from "@/lib/data/directory";

export const dynamic = "force-dynamic";

function CategoryGrid({ items }: { items: CategoryRecord[] }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((cat) => (
        <Link key={cat.slug} href={`/businesses/${cat.slug}`} className="group">
          <div className="relative h-[170px] overflow-hidden rounded-xl border border-border/50 bg-muted">
            <Image
              src={cat.image || "/images/categories/miscellaneous.png"}
              alt={cat.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
          <h3 className="mt-3 font-semibold group-hover:text-primary transition-colors">
            {cat.name}
          </h3>
          <p className="mt-1 line-clamp-2 min-h-10 text-sm text-muted-foreground">
            {cat.description}
          </p>
          <p className="mt-1 text-xs text-secondary">
            {cat.businessCount} {cat.businessCount === 1 ? "business" : "businesses"}
          </p>
        </Link>
      ))}
    </div>
  );
}

const bannerCards = [
  {
    src: "/images/banner/banner-1.png",
    name: "A&B Consultant Agency",
    style: "left-0 top-0 z-30 w-[190px] sm:w-[173px]",
  },
  {
    src: "/images/banner/banner-2.png",
    name: "B Consultant Agency",
    style: "left-[135px] top-5 z-20 w-[160px] sm:left-[165px] sm:w-[153px]",
  },
  {
    src: "/images/banner/banner-3.png",
    name: "Consultant Agency",
    style: "left-[245px] top-10 z-10 w-[140px] sm:left-[310px] sm:w-[165px]",
  },
];

function ListedTodayBanner() {
  return (
    <div className="mt-16 overflow-hidden rounded-3xl bg-linear-to-r from-accent to-sky-50 p-6 sm:p-10">
      <div className="grid items-center gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <span className="inline-block rounded-md bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            Free listing available
          </span>
          <h2 className="text-2xl font-extrabold text-primary sm:text-3xl">
            Own a Business in Kenya? <br />
            <span className="text-secondary">Get it Listed Today</span>
          </h2>
          <p className="max-w-md text-sm text-muted-foreground">
            Join thousands of businesses reaching new customers across all 47 counties.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/signup">
              <Button className="rounded-md bg-primary/90 text-primary-foreground font-semibold shadow-xs">
                <Plus className="w-4 h-4 mr-1" />
                {"List Your Business - It's Free"}
              </Button>
            </Link>
            <Link href="/about">
              <Button variant="outline" className="rounded-md">
                Learn More
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="min-w-0">
          <div className="relative mx-auto h-[260px] w-full max-w-[500px]">
            {bannerCards.map((card) => (
              <div
                key={card.src}
                className={`absolute overflow-hidden rounded-xl bg-white shadow-lg ring-1 ring-black/5 ${card.style}`}
              >
                <div className="relative h-[135px]">
                  <Image
                    src={card.src}
                    alt={card.name}
                    fill
                    sizes="(max-width: 640px) 65vw, 225px"
                    className="object-cover"
                  />
                </div>
                <p className="truncate p-2 text-xs font-semibold">{card.name}</p>
                <div className="space-y-1 px-2 pb-3">
                  <div className="h-1.5 rounded-md bg-gray-200" />
                  <div className="h-1.5 w-4/5 rounded-md bg-gray-200" />
                  <div className="h-1.5 w-3/5 rounded-md bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-1 text-center text-sm font-medium text-primary sm:text-base">
            Listed Business Get Visibility
          </p>
        </div>
      </div>
    </div>
  );
}

export default async function BusinessesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; location?: string }>;
}) {
  const sp = await searchParams;
  const query = (sp.q ?? "").trim();
  const location = (sp.location ?? "").trim();
  const hasSearch = Boolean(query || location);

  const [visibleCategories, searchResults] = await Promise.all([
    getAllCategories({ includeHidden: false }),
    hasSearch
      ? getDirectoryListings({ query, location })
      : Promise.resolve([]),
  ]);

  return (
    <section className="py-16">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-bold sm:text-4xl">
            Find Business <span className="text-secondary">by Category</span>
          </h1>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            Explore every industry in Kenya, from restaurants and hospitals to tech firms and law offices.
          </p>
        </div>

        {/* Flattened, consistent Global Search Bar */}
        <form
          action="/businesses"
          method="GET"
          className="mx-auto mt-8 flex max-w-3xl flex-col gap-2 rounded-md border border-border bg-white p-1.5 focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/20 sm:flex-row sm:items-center"
        >
          <div className="flex flex-1 items-center gap-2 px-3">
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <Input
              name="q"
              defaultValue={query}
              placeholder="Search businesses, services or keywords..."
              className="h-9 border-0 bg-transparent dark:bg-transparent shadow-none focus-visible:ring-0 px-0"
            />
          </div>
          <div className="flex flex-1 items-center gap-2 border-t border-border px-3 pt-2 sm:border-l sm:border-t-0 sm:pt-0">
            <MapPin className="size-4 shrink-0 text-muted-foreground" />
            <Input
              name="location"
              defaultValue={location}
              placeholder="Location (optional)"
              className="h-9 border-0 bg-transparent dark:bg-transparent shadow-none focus-visible:ring-0 px-0"
            />
          </div>
          <Button type="submit" className="h-9 rounded-md px-5">
            Search Now
          </Button>
        </form>

        {/* Global Search Results */}
        {hasSearch && (
          <div className="mt-10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                Showing{" "}
                <span className="font-semibold text-foreground">
                  {searchResults.length}
                </span>{" "}
                {searchResults.length === 1 ? "result" : "results"}
                {query ? ` for "${query}"` : ""}
                {location ? ` in "${location}"` : ""}
              </p>
              <Link href="/businesses">
                <Button variant="outline" size="sm" className="rounded-md gap-1.5">
                  <RotateCcw className="size-3.5" />
                  Clear Search
                </Button>
              </Link>
            </div>

            {searchResults.length === 0 ? (
              <div className="rounded-md border border-dashed bg-card p-10 text-center space-y-3">
                <p className="text-base font-semibold">
                  No businesses found matching your search
                </p>
                <p className="text-sm text-muted-foreground">
                  Try another keyword or clear your search to browse all categories.
                </p>
                <Link href="/businesses">
                  <Button variant="outline" className="rounded-md">
                    Reset Search
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {searchResults.slice(0, 12).map((biz) => (
                  <BusinessListingCard
                    key={biz.id}
                    business={biz}
                    href={`/businesses/${biz.categorySlug}/${biz.slug}`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-12">
          <CategoryGrid items={visibleCategories.slice(0, 8)} />
          <div className="my-10">
            <OwnBusinessStrip />
          </div>
          {visibleCategories.length > 8 && (
            <CategoryGrid items={visibleCategories.slice(8)} />
          )}
          <ListedTodayBanner />
        </div>
      </Container>
    </section>
  );
}
