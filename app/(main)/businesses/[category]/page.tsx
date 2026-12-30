import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { getAllCategories } from "@/app/actions/categories";
import { getDirectoryListings } from "@/lib/data/directory";
import { slugifyCategory } from "@/lib/utils";
import { CATEGORY_SUBCATEGORIES } from "@/lib/data/wizard-data";
import { CategoryDirectoryClient } from "@/components/general/CategoryDirectoryClient";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: slug } = await params;

  const [allCategories, items] = await Promise.all([
    getAllCategories({ includeHidden: true }),
    getDirectoryListings({ categorySlug: slug }),
  ]);

  const knownWizardCat = Object.keys(CATEGORY_SUBCATEGORIES).find(
    (name) => slugifyCategory(name) === slug
  );

  const category =
    allCategories.find(
      (c) => c.slug === slug || slugifyCategory(c.name) === slug
    ) ??
    (items.length > 0 || knownWizardCat
      ? {
          id: slug,
          slug,
          name:
            knownWizardCat ||
            items[0]?.category ||
            slug.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
          description: "",
          image: "/images/categories/miscellaneous.png",
          hidden: false,
          sortOrder: 999,
          businessCount: items.length,
        }
      : null);

  if (!category) notFound();

  const related = allCategories
    .filter((c) => !c.hidden && c.slug !== slug)
    .slice(0, 9);

  return (
    <section className="py-8">
      <Container>
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1 text-xs text-muted-foreground"
        >
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <ChevronRight className="size-3" />
          <Link href="/businesses" className="hover:text-foreground">
            Categories
          </Link>
          <ChevronRight className="size-3" />
          <span className="text-foreground">{category.name}</span>
        </nav>

        <div className="mt-6 text-center">
          <h1 className="text-3xl font-bold sm:text-4xl">
            {category.name} in Kenya
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {items.length} {items.length === 1 ? "business" : "businesses"} listed across Kenya
          </p>
        </div>

        <CategoryDirectoryClient categorySlug={slug} items={items} />

        <div className="mt-10">
          <h2 className="text-sm font-semibold">Related Categories</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {related.map((c) => (
              <Link
                key={c.slug}
                href={`/businesses/${c.slug}`}
                className="rounded-md border px-3 py-1 text-xs hover:border-secondary hover:text-secondary"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
