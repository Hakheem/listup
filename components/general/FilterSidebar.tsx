"use client";

import type { ReactNode } from "react";
import { ChevronDown, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export interface FilterItem {
  label: string;
  count?: number;
}

export interface DirectoryFilterState {
  query: string;
  subCategories: string[];
  locations: string[];
  rating: string;
  status: string;
}

interface FilterSidebarProps {
  filters: DirectoryFilterState;
  onChange: (next: DirectoryFilterState) => void;
  onReset: () => void;
  subCategoryOptions: FilterItem[];
  locationOptions: FilterItem[];
}

const RATINGS = ["All Ratings", "5 Stars", "4+ Stars", "3+ Stars"];
const STATUSES = ["All Status", "Open Now Only", "Verified Only"];

function FilterGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <details open className="group border-t pt-4">
      <summary className="mb-3 flex cursor-pointer list-none items-center justify-between text-sm font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="size-4 text-muted-foreground transition-transform -rotate-90 group-open:rotate-0" />
      </summary>
      {children}
    </details>
  );
}

export function FilterSidebar({
  filters,
  onChange,
  onReset,
  subCategoryOptions,
  locationOptions,
}: FilterSidebarProps) {
  const toggleItem = (
    key: "subCategories" | "locations",
    label: string
  ) => {
    const current = filters[key];
    const next = current.includes(label)
      ? current.filter((v) => v !== label)
      : [...current, label];
    onChange({ ...filters, [key]: next });
  };

  const hasActive =
    filters.query.trim() !== "" ||
    filters.subCategories.length > 0 ||
    filters.locations.length > 0 ||
    filters.rating !== "All Ratings" ||
    filters.status !== "All Status";

  return (
    <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
      <div className="rounded-md border p-4 bg-card">
        <p className="text-sm font-semibold">Filters Applied</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge
            variant="outline"
            className={
              filters.subCategories.length > 0
                ? "rounded-md border-secondary bg-secondary/10 text-secondary"
                : "rounded-md text-muted-foreground"
            }
          >
            {filters.subCategories.length > 0
              ? `${filters.subCategories.length} Categories`
              : "All Categories"}
          </Badge>
          <Badge
            variant="outline"
            className={
              filters.locations.length > 0
                ? "rounded-md border-secondary bg-secondary/10 text-secondary"
                : "rounded-md text-muted-foreground"
            }
          >
            {filters.locations.length > 0
              ? `${filters.locations.length} Locations`
              : "Location"}
          </Badge>
          <Badge
            variant="outline"
            className={
              filters.rating !== "All Ratings"
                ? "rounded-md border-secondary bg-secondary/10 text-secondary"
                : "rounded-md text-muted-foreground"
            }
          >
            {filters.rating !== "All Ratings" ? filters.rating : "Ratings"}
          </Badge>
          <Badge
            variant="outline"
            className={
              filters.status !== "All Status"
                ? "rounded-md border-secondary bg-secondary/10 text-secondary"
                : "rounded-md text-muted-foreground"
            }
          >
            {filters.status !== "All Status" ? filters.status : "Status"}
          </Badge>
        </div>
      </div>

      <div className="space-y-4 rounded-md border p-4 bg-card">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={filters.query}
            onChange={(e) => onChange({ ...filters, query: e.target.value })}
            placeholder="Search in category..."
            className="pl-9 bg-transparent rounded-md"
          />
        </div>

        {subCategoryOptions.length > 0 && (
          <FilterGroup title="Sub Categories">
            <ul className="space-y-2">
              {subCategoryOptions.map((item, i) => {
                const checked = filters.subCategories.includes(item.label);
                return (
                  <li
                    key={item.label}
                    className="flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id={`sub-${i}`}
                        checked={checked}
                        onCheckedChange={() =>
                          toggleItem("subCategories", item.label)
                        }
                      />
                      <Label
                        htmlFor={`sub-${i}`}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {item.label}
                      </Label>
                    </div>
                    {item.count !== undefined && (
                      <span className="text-xs text-muted-foreground">
                        {item.count}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </FilterGroup>
        )}

        {locationOptions.length > 0 && (
          <FilterGroup title="Location">
            <ul className="space-y-2">
              {locationOptions.map((item, i) => {
                const checked = filters.locations.includes(item.label);
                return (
                  <li
                    key={item.label}
                    className="flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id={`loc-${i}`}
                        checked={checked}
                        onCheckedChange={() =>
                          toggleItem("locations", item.label)
                        }
                      />
                      <Label
                        htmlFor={`loc-${i}`}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {item.label}
                      </Label>
                    </div>
                    {item.count !== undefined && (
                      <span className="text-xs text-muted-foreground">
                        {item.count}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </FilterGroup>
        )}

        <FilterGroup title="Ratings">
          <RadioGroup
            value={filters.rating}
            onValueChange={(val) => onChange({ ...filters, rating: val })}
            className="space-y-2"
          >
            {RATINGS.map((item, i) => (
              <div key={item} className="flex items-center gap-2">
                <RadioGroupItem value={item} id={`rating-${i}`} />
                <Label
                  htmlFor={`rating-${i}`}
                  className="text-sm font-normal cursor-pointer"
                >
                  {item}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </FilterGroup>

        <FilterGroup title="Status">
          <RadioGroup
            value={filters.status}
            onValueChange={(val) => onChange({ ...filters, status: val })}
            className="space-y-2"
          >
            {STATUSES.map((item, i) => (
              <div key={item} className="flex items-center gap-2">
                <RadioGroupItem value={item} id={`status-${i}`} />
                <Label
                  htmlFor={`status-${i}`}
                  className="text-sm font-normal cursor-pointer"
                >
                  {item}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </FilterGroup>

        <Button
          type="button"
          variant="outline"
          onClick={onReset}
          disabled={!hasActive}
          className="w-full rounded-md"
        >
          Reset Filter
        </Button>
      </div>
    </aside>
  );
}
