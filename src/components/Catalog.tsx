"use client";

import { useEffect, useId, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { marketplaceSkills, type CatalogItem } from "@/lib/catalog";

type ApiProduct = {
  id: string;
  title: string;
  description: string;
  category: string;
  image?: string;
  gradient?: string;
  badge?: string;
  cta?: string;
  highlights?: string[];
  tiers?: { name: string; description: string }[];
  price?: string;
};

type FilterId = "all" | "free" | "free-trial" | "new" | "paid";

const filters: { id: FilterId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "free", label: "Free" },
  { id: "free-trial", label: "Free trial" },
  { id: "new", label: "New" },
  { id: "paid", label: "Paid" },
];

function hasFreeTier(item: CatalogItem): boolean {
  const price = (item.price ?? "").toLowerCase();
  if (price.includes("free") && !price.includes("trial")) return true;
  return (item.tiers ?? []).some((tier) => {
    const name = tier.name.toLowerCase();
    return name.includes("free") && !name.includes("trial");
  });
}

function hasFreeTrial(item: CatalogItem): boolean {
  if ((item.price ?? "").toLowerCase().includes("trial")) return true;
  return (item.tiers ?? []).some((tier) => tier.name.toLowerCase().includes("trial"));
}

function isNew(item: CatalogItem): boolean {
  return (item.badge ?? "").toLowerCase() === "new";
}

function matches(item: CatalogItem, filter: FilterId): boolean {
  if (filter === "all") return true;
  if (filter === "free") return hasFreeTier(item);
  if (filter === "free-trial") return hasFreeTrial(item);
  if (filter === "new") return isNew(item);
  return !hasFreeTier(item);
}

/**
 * One line per item. The title, category and price stay visible; the image,
 * description, highlights, tiers and call to action open on click.
 */
function CatalogRow({ item }: { item: CatalogItem }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const href =
    item.href ?? (item.kind === "product" ? "/marketplace/products/" + item.id : undefined);
  const gradient = item.gradient ?? "from-amber-500/20 via-slate-900/40 to-stone-700/30";

  return (
    <article className="vf-card overflow-hidden">
      <h3 className="m-0">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls={panelId}
          className="group flex w-full items-center gap-3 px-5 py-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-light"
        >
          <span className="min-w-0 flex-1 truncate text-base font-bold text-text-primary transition-colors group-hover:text-primary-light">
            {item.title}
          </span>
          <span className="vf-chip hidden shrink-0 sm:inline-flex">{item.category}</span>
          {item.badge ? (
            <span className="vf-chip hidden shrink-0 md:inline-flex">{item.badge}</span>
          ) : null}
          {hasFreeTrial(item) ? (
            <span className="vf-chip hidden shrink-0 md:inline-flex" data-kind="spec">
              Free trial
            </span>
          ) : null}
          {item.price ? (
            <span className="hidden shrink-0 text-xs uppercase tracking-[0.14em] text-text-muted lg:inline">
              {item.price}
            </span>
          ) : null}
          <span
            aria-hidden="true"
            className={
              "shrink-0 text-xl leading-none text-primary-light transition-transform " +
              (open ? "rotate-45" : "")
            }
          >
            +
          </span>
        </button>
      </h3>

      <div id={panelId} hidden={!open} className="border-t border-border px-5 pb-6 pt-5">
        <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
          <div
            className={
              "relative h-40 overflow-hidden rounded-lg bg-gradient-to-br lg:h-full lg:min-h-[160px] " +
              gradient
            }
          >
            {open && item.image ? (
              <Image
                src={item.image}
                alt={item.title}
                fill
                loading="eager"
                className="object-cover"
                sizes="(min-width: 1024px) 220px, 100vw"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-4 text-center text-xs font-medium uppercase tracking-[0.12em] text-text-secondary">
                {item.title}
              </div>
            )}
          </div>

          <div className="min-w-0">
            {/* The header row already carries these from the small breakpoint up. */}
            <div className="flex flex-wrap items-center gap-2 sm:hidden">
              <span className="vf-chip">{item.category}</span>
              {item.badge ? <span className="vf-chip">{item.badge}</span> : null}
              {hasFreeTrial(item) ? (
                <span className="vf-chip" data-kind="spec">
                  Free trial
                </span>
              ) : null}
              {hasFreeTier(item) ? (
                <span className="vf-chip" data-kind="spec">
                  Free
                </span>
              ) : null}
            </div>

            <p className="mt-3 text-sm leading-6 text-text-secondary">{item.description}</p>

            {item.highlights && item.highlights.length > 0 ? (
              <ul className="mt-4 grid gap-2">
                {item.highlights.map((highlight) => (
                  <li key={highlight} className="flex gap-2 text-xs leading-5 text-text-secondary">
                    <span aria-hidden="true" className="mt-1 text-primary-light">
                      &#10003;
                    </span>
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            {item.tiers && item.tiers.length > 0 ? (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {item.tiers.map((tier) => (
                  <div key={tier.name} className="rounded-lg bg-surface-light p-3">
                    <div className="text-xs font-semibold uppercase tracking-[0.08em] text-text-secondary">
                      {tier.name}
                    </div>
                    <p className="mt-1 text-xs leading-5 text-text-secondary">{tier.description}</p>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="mt-6 flex flex-wrap items-center gap-4">
              {item.price ? (
                <p className="text-xs uppercase tracking-[0.14em] text-text-muted">{item.price}</p>
              ) : null}
              {href ? (
                <Link href={href} className="vf-btn">
                  {item.cta ?? "See details"}
                </Link>
              ) : (
                <span className="text-sm text-text-muted">Details coming soon.</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function Section({
  id,
  title,
  lead,
  items,
  filter,
  emptyText,
}: {
  id: string;
  title: string;
  lead: string;
  items: CatalogItem[];
  filter: FilterId;
  emptyText: string;
}) {
  const visible = items.filter((item) => matches(item, filter));

  return (
    <section id={id} className="mt-20 scroll-mt-28 border-t border-border pt-12">
      <div className="max-w-2xl">
        <h2 className="text-3xl font-bold tracking-tight text-text-primary">{title}</h2>
        <p className="mt-3 text-base leading-7 text-text-secondary">{lead}</p>
      </div>

      {visible.length > 0 ? (
        <div className="mt-8 grid gap-3">
          {visible.map((item, index) => (
            <Reveal key={item.id} delay={index * 70}>
              <CatalogRow item={item} />
            </Reveal>
          ))}
        </div>
      ) : (
        <p className="mt-8 text-sm text-text-muted">{emptyText}</p>
      )}
    </section>
  );
}

export default function Catalog() {
  const [products, setProducts] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterId>("all");

  useEffect(() => {
    let cancelled = false;
    async function fetchProducts() {
      try {
        const res = await fetch("/api/products");
        if (res.ok) {
          const data = (await res.json()) as { products?: ApiProduct[] };
          if (!cancelled && Array.isArray(data.products)) {
            setProducts(
              data.products.map((product) => ({ ...product, kind: "product" as const }))
            );
          }
        }
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  const counts = useMemo(() => {
    const all = products.concat(marketplaceSkills);
    const map: Record<FilterId, number> = {
      all: all.length,
      free: 0,
      "free-trial": 0,
      new: 0,
      paid: 0,
    };
    for (const item of all) {
      if (hasFreeTier(item)) map.free += 1;
      if (hasFreeTrial(item)) map["free-trial"] += 1;
      if (isNew(item)) map.new += 1;
      if (!hasFreeTier(item)) map.paid += 1;
    }
    return map;
  }, [products]);

  return (
    <div>
      <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Filter products and skills">
        {filters.map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              aria-pressed={active}
              className={"vf-chip transition-colors " + (active ? " border-primary text-primary-light" : "")}
            >
              {item.label} ({counts[item.id]})
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="mt-20 grid gap-3">
          {[1, 2, 3].map((index) => (
            <div key={index} className="vf-card h-14 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <Section
            id="products"
            title="Products"
            lead="Systems we build, install, and run with you."
            items={products}
            filter={filter}
            emptyText="No products match this filter yet."
          />
          <Section
            id="skills"
            title="Skills"
            lead="Reusable skills you can drop into your own stack."
            items={marketplaceSkills}
            filter={filter}
            emptyText="No skills published yet."
          />
        </>
      )}
    </div>
  );
}
