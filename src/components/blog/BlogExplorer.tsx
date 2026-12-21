"use client";

// ============================================
// BlogExplorer — client island for the /blogs index.
// Owns search, category filter, tag filter, sort,
// grid/list toggle, and numbered pagination.
//
// Design: the URL query string is the SINGLE source
// of truth for category/q/tag/sort. This island READS
// them via useSearchParams and WRITES them via
// router.replace on user interaction. No mirrored
// state, so sidebar- and explorer-driven changes can
// never drift or loop. First page of cards renders
// inside this island on the server for SEO.
// ============================================

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import PostCard from "@/components/PostCard";
import { BlogPost } from "@/lib/types";

export type SortKey = "newest" | "oldest" | "longest";
export type ViewMode = "grid" | "list";

export interface ExplorerCategory {
  slug: string;
  name: string;
  count: number;
}

export interface ExplorerTag {
  tag: string;
  count: number;
}

interface Props {
  /** Visible posts (videos excluded), newest first, server-fetched. */
  posts: BlogPost[];
  coverCount: number;
  pageSize: number;
  requestedPage: number;
  categories: ExplorerCategory[];
  tags: ExplorerTag[];
}

function wordCountOf(post: BlogPost): number {
  return (
    post.blocks
      ?.filter((b) => b.type === "text" || b.type === "markdown")
      .reduce((n, b) => n + b.content.split(/\s+/).filter(Boolean).length, 0) || 0
  );
}

function sortPosts(posts: BlogPost[], sort: SortKey): BlogPost[] {
  const copy = [...posts];
  if (sort === "oldest") {
    copy.sort((a, b) => {
      const d = new Date(a.date).getTime() - new Date(b.date).getTime();
      if (d !== 0) return d;
      const ca = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const cb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return ca - cb;
    });
  } else if (sort === "longest") {
    copy.sort(
      (a, b) =>
        wordCountOf(b) - wordCountOf(a) ||
        new Date(b.date).getTime() - new Date(a.date).getTime() ||
        (b.createdAt ? new Date(b.createdAt).getTime() : 0) - (a.createdAt ? new Date(a.createdAt).getTime() : 0)
    );
  } else {
    // "newest"
    copy.sort((a, b) => {
      const d = new Date(b.date).getTime() - new Date(a.date).getTime();
      if (d !== 0) return d;
      const ca = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const cb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      if (cb !== ca) return cb - ca;
      const au = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
      const bu = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
      return bu - au;
    });
  }
  return copy;
}

function matchesQuery(post: BlogPost, q: string): boolean {
  const needle = q.toLowerCase();
  return (
    post.title.toLowerCase().includes(needle) ||
    (post.excerpt || "").toLowerCase().includes(needle) ||
    post.category.toLowerCase().includes(needle)
  );
}

/** Client copy of getPostTags() from blogData (pure function, no server deps). */
function getPostTagsClient(post: BlogPost, limit = 3): string[] {
  const text = `${post.title} ${post.excerpt}`.toLowerCase();
  const words = text.match(/[a-z][a-z0-9-]{2,}/g) || [];
  const STOP = new Set([
    "the", "and", "for", "with", "how", "why", "what", "when", "that", "this", "you",
    "your", "are", "not", "can", "into", "from", "instead", "than", "them", "they",
    "its", "it's", "his", "her", "who", "who's", "new", "part", "parts", "complete",
    "guide", "simple", "explained", "explainer", "everything", "nobody", "demos",
    "using", "use", "get", "out", "about", "more", "most", "best", "top", "vs",
    "will", "just", "like", "real", "our", "their", "has", "have", "was", "were",
  ]);
  const freq = new Map<string, number>();
  for (const w of words) {
    if (STOP.has(w)) continue;
    freq.set(w, (freq.get(w) || 0) + 1);
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, limit)
    .map(([w]) => w);
}

function normalizeSort(v: string | null): SortKey {
  return v === "oldest" || v === "longest" ? v : "newest";
}

function InlineNewsletterCard() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setStatus("done");
        setMsg(data.message || "You're on the list. Watch your inbox.");
      } else {
        setStatus("error");
        setMsg(data.error || "Something went wrong. Try again.");
      }
    } catch {
      setStatus("error");
      setMsg("Network error. Try again.");
    }
  }

  return (
    <div className="lg:hidden md:col-span-2 rounded-xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card-bg to-card-bg p-5 sm:p-7 relative overflow-hidden my-2">
      <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-primary/15 blur-2xl pointer-events-none" />
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6">
        <div className="max-w-xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-block w-2 h-2 rounded-full bg-primary-light" />
            <span className="text-xs uppercase tracking-wider text-primary-light font-bold">
              BlockFrame Intelligence
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight mb-2">
            Get Daily AI Trends in Your Inbox
          </h3>
          <p className="text-sm text-text-secondary leading-relaxed font-light">
            Zero sponsored noise. Technical breakdowns of autonomous agents, automation workflows, and live benchmarks straight from our labs.
          </p>
        </div>

        <div className="w-full md:w-auto shrink-0 md:min-w-[320px]">
          {status === "done" ? (
            <div className="rounded-lg border border-primary/40 bg-primary/10 p-3.5 text-sm text-primary-light">
              ✓ {msg}
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                required
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="blog-search-input flex-1 px-3.5 py-2.5 text-sm rounded-lg"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="button-primary px-5 py-2.5 text-sm font-semibold shrink-0"
              >
                {status === "loading" ? "Subscribing…" : "Subscribe"}
              </button>
            </form>
          )}
          {status === "error" && (
            <p className="text-xs text-red-400 mt-2">{msg}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BlogExplorer({ posts, categories, coverCount, pageSize, requestedPage }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const category = searchParams.get("category") || "";
  const query = searchParams.get("q") || "";
  const tag = searchParams.get("tag") || "";
  const sort = normalizeSort(searchParams.get("sort"));

  const [view, setView] = useState<ViewMode>("grid");
  const [queryDraft, setQueryDraft] = useState(query);

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Keep the search box in sync when q changes from elsewhere (sidebar, chips).
  useEffect(() => {
    setQueryDraft(query);
  }, [query]);

  // "/" focuses search (ignored while typing in an input).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      if (e.key === "/" && target.tagName !== "INPUT" && target.tagName !== "TEXTAREA") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  /** Single param writer used by every control in this island. */
  const setParam = useCallback(
    (key: "category" | "q" | "sort" | "tag", value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set(key, value);
      else params.delete(key);
      params.delete("page");
      const qs = params.toString();
      router.replace(qs ? `/blogs?${qs}` : "/blogs", { scroll: false });
    },
    [router, searchParams]
  );

  const filtered = useMemo(() => {
    let list = posts;
    if (category) list = list.filter((p) => p.categorySlug === category);
    if (tag) {
      const needle = tag.toLowerCase();
      list = list.filter(
        (p) => p.title.toLowerCase().includes(needle) || getPostTagsClient(p).includes(tag)
      );
    }
    if (query.trim()) list = list.filter((p) => matchesQuery(p, query.trim()));
    return sort === "newest" ? list : sortPosts(list, sort);
  }, [posts, category, tag, query, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(pages, requestedPage);
  const start = (page - 1) * pageSize;
  const end = Math.min(start + pageSize, filtered.length);
  const visible = filtered.slice(start + coverCount, end);

  function pageHref(number: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (number === 1) params.delete("page");
    else params.set("page", String(number));
    return params.size ? `/blogs?${params}#articles` : "/blogs#articles";
  }

  const activeFilters = (category ? 1 : 0) + (query.trim() ? 1 : 0) + (tag ? 1 : 0);

  return (
    <div className="blog-explorer">
      {/* Toolbar: visible on mobile/tablet where the sidebar is hidden */}
      <div className="blog-toolbar lg:hidden" role="search">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setParam("q", queryDraft.trim() || null);
          }}
        >
          <input
            ref={searchInputRef}
            type="search"
            className="blog-search-input"
            placeholder="Search articles…"
            aria-label="Search articles"
            value={queryDraft}
            onChange={(e) => setQueryDraft(e.target.value)}
          />
        </form>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 -mx-2 px-2 sm:mx-0 sm:px-0 sm:flex-wrap" aria-label="Filter by category">
          <button
            type="button"
            className={`blog-pill shrink-0 ${category === "" ? "is-active" : ""}`}
            onClick={() => setParam("category", null)}
          >
            All <span className="blog-pill-count">{posts.length}</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              className={`blog-pill shrink-0 ${category === cat.slug ? "is-active" : ""}`}
              onClick={() => setParam("category", category === cat.slug ? null : cat.slug)}
            >
              {cat.name} <span className="blog-pill-count">{cat.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Results header */}
      <div className="blog-results-header">
        <p className="text-sm text-text-secondary" aria-live="polite">
          Showing {end ? `${start + 1}–${end}` : 0} of {filtered.length} article{filtered.length === 1 ? "" : "s"}
          {category ? ` in ${categories.find((c) => c.slug === category)?.name ?? category}` : ""}
          {tag ? ` tagged “${tag}”` : ""}
          {query.trim() ? ` matching “${query.trim()}”` : ""}
        </p>
        <div className="flex items-center gap-3">
          <label className="text-xs uppercase tracking-wider text-text-muted" htmlFor="explorer-sort">
            Sort
          </label>
          <select
            id="explorer-sort"
            className="blog-select"
            value={sort}
            onChange={(e) => setParam("sort", e.target.value === "newest" ? null : e.target.value)}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="longest">Longest read</option>
          </select>
          <div className="blog-view-toggle" role="group" aria-label="Layout">
            <button
              type="button"
              className={view === "grid" ? "is-active" : ""}
              onClick={() => setView("grid")}
              aria-pressed={view === "grid"}
              title="Grid view"
            >
              ▦
            </button>
            <button
              type="button"
              className={view === "list" ? "is-active" : ""}
              onClick={() => setView("list")}
              aria-pressed={view === "list"}
              title="List view"
            >
              ☰
            </button>
          </div>
        </div>
      </div>

      {/* Active filter chips */}
      {activeFilters > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {category && (
            <button
              type="button"
              className="blog-chip"
              onClick={() => setParam("category", null)}
              aria-label={`Clear category filter ${category}`}
            >
              {categories.find((c) => c.slug === category)?.name ?? category} ✕
            </button>
          )}
          {tag && (
            <button type="button" className="blog-chip" onClick={() => setParam("tag", null)}>
              #{tag} ✕
            </button>
          )}
          {query.trim() && (
            <button type="button" className="blog-chip" onClick={() => setParam("q", null)}>
              “{query.trim()}” ✕
            </button>
          )}
        </div>
      )}

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="glass-card p-12 text-center" data-testid="empty-state">
          <h2 className="text-lg font-semibold text-text-primary mb-2">Nothing matches that yet</h2>
          <p className="text-text-secondary mb-6">
            No articles match your filters. Clear them or browse everything.
          </p>
          <button
            type="button"
            className="button-primary px-5 py-2.5"
            onClick={() => router.replace("/blogs", { scroll: false })}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          <div
            className={
              view === "grid"
                ? "grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2"
                : "blog-list"
            }
          >
            {visible.map((post, idx) => (
              <Fragment key={post.id}>
                <PostCard post={post} variant={view === "list" ? "compact" : "default"} />
                {idx === 3 && view === "grid" && <InlineNewsletterCard />}
              </Fragment>
            ))}
          </div>

          {pages > 1 && (
            <nav aria-label="Blog pages" className="mt-10 flex flex-wrap items-center justify-center gap-2">
              {page > 1 && <Link className="blog-pill min-h-11" href={pageHref(page - 1)} rel="prev">Previous</Link>}
              {Array.from({ length: pages }, (_, i) => i + 1).map(number => (
                <Link
                  key={number}
                  href={pageHref(number)}
                  prefetch={false}
                  aria-label={`Page ${number}`}
                  aria-current={number === page ? "page" : undefined}
                  className={`blog-pill min-h-11 min-w-11 justify-center ${number === page ? "is-active" : ""}`}
                >
                  {number}
                </Link>
              ))}
              {page < pages && <Link className="blog-pill min-h-11" href={pageHref(page + 1)} rel="next">Next</Link>}
            </nav>
          )}
        </>
      )}

      {/* SEO/crawlable fallback links when filters hide posts */}
      <noscript>
        <div className="mt-10 flex flex-wrap gap-3">
          {categories.map((cat) => (
            <Link key={cat.slug} href={`/blogs/category/${cat.slug}`} className="blog-pill">
              {cat.name} ({cat.count})
            </Link>
          ))}
        </div>
      </noscript>
    </div>
  );
}
