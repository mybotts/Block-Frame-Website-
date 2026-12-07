export type CatalogItem = {
  id: string;
  kind: "product" | "skill";
  title: string;
  description: string;
  category: string;
  image?: string;
  gradient?: string;
  badge?: string;
  cta?: string;
  href?: string;
  price?: string;
  highlights?: string[];
  tiers?: { name: string; description: string }[];
};

/**
 * Skills live here. The list is empty until real skills are published, so the
 * Skills section shows an empty state rather than placeholder entries.
 */
export const marketplaceSkills: CatalogItem[] = [];
