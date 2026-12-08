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
 * Skills live here. Add an entry when a skill is published; the Skills section
 * shows an empty state while the list is empty.
 */
export const marketplaceSkills: CatalogItem[] = [
  {
    id: "iris",
    kind: "skill",
    title: "Iris",
    description:
      "Turns one raw talking take into a finished 9:16 short: cuts, captions, motion graphics and sound design, all built in code on your own machine. $0 per video, no API keys, nothing uploaded.",
    category: "Short-form video",
    image: "/iris/elicitation-hook.jpg",
    gradient: "from-amber-500/20 via-slate-900/40 to-stone-700/30",
    badge: "New",
    cta: "Get the skill",
    href: "/iris",
    price: "Free",
    highlights: [
      "Cuts the take, tightens every pause, and captions two words at a time under the chin.",
      "Builds full-screen scenes, split screens and sound design around your words.",
      "Runs in MiniMax Code, Claude Code, Codex, Cursor and Gemini CLI.",
      "Verified on Windows 11 only.",
    ],
  },
];
