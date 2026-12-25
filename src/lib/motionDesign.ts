import { workItems, type WorkItem } from "@/lib/work";

export type MotionCategory = {
  id: string;
  name: string;
  text: string;
  ctaLabel: string;
  /** Work item ids from src/lib/work.ts. Every category shown must have real items. */
  itemIds: string[];
};

/**
 * The motion design categories with public samples behind them. Product
 * launches, brand films, kinetic type and 3D each have real work to show;
 * SaaS demos have no public sample yet and are handled as a private request
 * in the page copy rather than an empty category.
 */
export const motionCategories: MotionCategory[] = [
  {
    id: "product-launches",
    name: "Product launches",
    text: "Launch films that put the product on screen in the first two seconds: the hero shot, the benefit, the call to action, sized for the site, the launch page and the feed.",
    ctaLabel: "Quote a product launch",
    itemIds: ["motion-tally", "motion-ostium", "motion-rift", "motion-agentbus", "motion-vela", "motion-tokenpocket"],
  },
  {
    id: "brand-films",
    name: "Brand films",
    text: "A brand story in motion, built from your assets, type and palette. Calm, deliberate and finished to the same standard as the product films.",
    ctaLabel: "Quote a brand film",
    itemIds: ["motion-plink", "motion-loonen", "motion-kiln"],
  },
  {
    id: "kinetic-type",
    name: "Kinetic type and logo animation",
    text: "Type that moves with the edit: logo lockups, title cards, end frames and countdown beats that give a cut its rhythm.",
    ctaLabel: "Quote kinetic type",
    itemIds: ["motion-logo-animation"],
  },
  {
    id: "3d",
    name: "3D and product renders",
    text: "Product renders, 3D lockups and lit environments, animated in the same pipeline as the cut so the film stays consistent from first frame to last.",
    ctaLabel: "Quote a 3D piece",
    itemIds: ["motion-tokenpocket", "motion-logo-animation"],
  },
];

/** Resolve a category's item ids against the work list; unknown ids are dropped. */
export function motionItems(category: MotionCategory): WorkItem[] {
  return category.itemIds
    .map((id) => workItems.find((item) => item.id === id))
    .filter((item): item is WorkItem => item !== undefined);
}

/** Every work item shown on /motion-design, once, for structured data. */
export const motionShowcase: WorkItem[] = workItems.filter((item) =>
  motionCategories.some((category) => category.itemIds.includes(item.id))
);
