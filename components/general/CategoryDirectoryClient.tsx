"use client";

import React, { useMemo, useState } from "react";
import { RotateCcw, SearchX } from "lucide-react";
import type { Business } from "@/lib/data/businesses";
import { OwnBusinessStrip } from "@/components/general/OwnBusinessStrip";
import { BusinessListingCard } from "@/components/general/BusinessListingCard";
import { Button } from "@/components/ui/button";
import {
  FilterSidebar,
  type DirectoryFilterState,
  type FilterItem,
} from "@/components/general/FilterSidebar";

const PER_PAGE = 8;

const INITIAL_FILTERS: DirectoryFilterState = {
  query: "",
  subCategories: [],
  locations: [],
  rating: "All Ratings",
  status: "All Status",
};

export function CategoryDirectoryClient({
  categorySlug,
  items,
}: {
  categorySlug: string;
  items: Business[];
}) {
  const [filters, setFilters] = useState<DirectoryFilterState>(INITIAL_FILTERS);
  const [page, setPage] = useState(1);

  const subCategoryOptions = useMemo<FilterItem[]>(() => {
    const map = new Map<string, number>();
    for (const b of items) {
      const label = b.tag || b.category;
      if (label) map.set(label, (map.get(label) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([label, count]) => ({
      label,
      count,
    }));
  }, [items]);

  const locationOptions = useMemo<FilterItem[]>(() => {
    const map = new Map<string, number>();
    for (const b of items) {
      const city = b.location.split(",")[0]?.trim() || b.location;
      if (city) map.set(city, (map.get(city) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([label, count]) => ({
      label,
      count,
    }));
  }, [items]);

  const filtered = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return items.filter((b) => {
      if (q) {
        const hit =
          b.name.toLowerCase().includes(q) ||
          b.description.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q) ||
          b.location.toLowerCase().includes(q);
        if (!hit) return false;
      }

      if (filters.subCategories.length > 0) {
        const tag = b.tag || b.category;
        if (!filters.subCategories.includes(tag)) return false;
      }

      if (filters.locations.length > 0) {
        const city = b.location.split(",")[0]?.trim() || b.location;
        if (
          !filters.locations.some(
            (loc) =>
              city.toLowerCase() === loc.toLowerCase() ||
              b.location.toLowerCase().includes(loc.toLowerCase())
          )
        ) {
          return false;
        }
      }

      if (filters.rating === "5 Stars" && b.rating < 4.9) return false;
      if (filters.rating === "4+ Stars" && b.rating < 4.0) return false;
      if (filters.rating === "3+ Stars" && b.rating < 3.0) return false;

      if (
        filters.status === "Open Now Only" &&
        !b.openStatus?.toLowerCase().includes("open")
      ) {
        return false;
      }
      if (filters.status === "Verified Only" && !b.verified) {
        return false;
      }

      return true;
    });
  }, [items, filters]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PER_PAGE,
    safePage * PER_PAGE
  );

  const handleFilterChange = (next: DirectoryFilterState) => {
    setFilters(next);
    setPage(1);
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  };

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <FilterSidebar
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleReset}
        subCategoryOptions={subCategoryOptions}
        locationOptions={locationOptions}
      />

      <div>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">
            Showing{" "}
            <span className="font-semibold text-foreground">
              {paginated.length}
            </span>{" "}
            of {filtered.length} results
          </p>

          <div className="my-4">
            <OwnBusinessStrip />
          </div>
        </div>

        {paginated.length === 0 ? (
          <div className="rounded-md border border-dashed bg-card p-10 text-center space-y-3">
            <div className="mx-auto flex size-12 items-center justify-center rounded-md bg-muted text-muted-foreground">
              <SearchX className="size-6" />
            </div>
            <h3 className="text-base font-semibold text-foreground">
              No matching businesses found
            </h3>
            <p className="mx-auto max-w-md text-sm text-muted-foreground">
              Try adjusting your search keywords or clearing your active filters to see more listings.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              className="rounded-md gap-1.5"
            >
              <RotateCcw className="size-3.5" />
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {paginated.map((biz) => (
              <BusinessListingCard
                key={biz.id}
                business={biz}
                href={`/businesses/${categorySlug}/${biz.slug}`}
              />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav
            aria-label="Pagination"
            className="mt-8 flex flex-wrap items-center justify-center gap-2"
          >
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-md"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <Button
                key={n}
                type="button"
                size="sm"
                className="rounded-md"
                variant={n === safePage ? "default" : "outline"}
                onClick={() => setPage(n)}
              >
                {n}
              </Button>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-md"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </nav>
        )}
      </div>
    </div>
  );
}
