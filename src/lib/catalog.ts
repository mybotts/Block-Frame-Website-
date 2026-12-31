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
  {
    id: "limelight",
    kind: "skill",
    title: "Limelight",
    description:
      "Edits talking-head shorts with speech-timed camera zooms, heavy lime typography, original illustrated props and restrained red corrections. Built in code on your own machine, one vertical master per take.",
    category: "Short-form video",
    image: "/limelight/before-after.jpg",
    gradient: "from-lime-400/20 via-slate-900/40 to-stone-700/30",
    badge: "New",
    cta: "Get the skill",
    href: "https://blockframe-labs.kit.com/e2b2ee0ad9/",
    price: "Free",
    highlights: [
      "Camera zooms timed to the speech, landing on the stressed word and holding for a readable beat.",
      "Heavy lime anchors with smaller warm white fragments; red only for a real correction.",
      "Draws an original prop from the speaker's subject and keeps eyes and gestures clear.",
      "Delivers one 1080 x 1920, 30 fps master with the original voice untouched.",
    ],
  },
];
