// ============================================
// BlockFrame Labs - Work samples and offer lanes
// Single source for the homepage proof grid and /work.
// ============================================

export type WorkLane = "long-form" | "short-form" | "ads" | "motion-graphics";
export type WorkKind = "client" | "spec";

export interface WorkItem {
  id: string;
  title: string;
  lane: WorkLane;
  kind: WorkKind;
  src: string;
  poster?: string;
  /** "16:9" for horizontal masters, "9:16" for vertical cuts */
  aspect: "16:9" | "9:16";
  duration: string;
  /** Short disclosure shown under the title, only when it is needed */
  note?: string;
}

export interface Lane {
  id: WorkLane;
  name: string;
  /** Who the lane is for and what it covers */
  for: string;
  /** What the client receives */
  get: string;
}

export const lanes: Lane[] = [
  {
    id: "long-form",
    name: "Long-form",
    for: "YouTube episodes, podcasts, webinars, and product walkthroughs.",
    get: "A chaptered cut with b-roll, graphics, captions, and a clean master for your channel.",
  },
  {
    id: "short-form",
    name: "Short-form",
    for: "Shorts, Reels, and TikTok, cut from your long-form or shot for the feed.",
    get: "A hook in the first second, captions that read on mute, and pacing that survives the swipe.",
  },
  {
    id: "ads",
    name: "Ads",
    for: "DTC ads and product launch films built to be tested.",
    get: "One idea per cut, with hook and length variations so you can test without reshooting.",
  },
  {
    id: "motion-graphics",
    name: "Motion graphics",
    for: "Logo animation, title sequences, and motion design for brands and products.",
    get: "Animated graphics built to your brand, delivered as masters sized for where they run.",
  },
];

export const laneName = (id: WorkLane): string =>
  lanes.find((lane) => lane.id === id)?.name ?? id;

export const workItems: WorkItem[] = [
  {
    id: "clip-narcissist",
    title: "Am I a Narcissist?",
    lane: "short-form",
    kind: "client",
    src: "/work/clips/am-i-a-narcissist.mp4",
    poster: "/work/posters/am-i-a-narcissist.jpg",
    aspect: "9:16",
    duration: "0:28",
  },
  {
    id: "clip-organizing",
    title: "Organizing Is Not Decluttering",
    lane: "short-form",
    kind: "client",
    src: "/work/clips/organizing-is-not-decluttering.mp4",
    poster: "/work/posters/organizing-is-not-decluttering.jpg",
    aspect: "9:16",
    duration: "0:45",
  },
  {
    id: "clip-know-how-to-lose",
    title: "Know How to Lose",
    lane: "short-form",
    kind: "client",
    src: "/work/clips/know-how-to-lose.mp4",
    poster: "/work/posters/know-how-to-lose.jpg",
    aspect: "9:16",
    duration: "0:28",
  },
  {
    id: "clip-elicitation",
    title: "Elicitation",
    lane: "short-form",
    kind: "client",
    src: "/work/clips/elicitation.mp4",
    poster: "/work/posters/elicitation.jpg",
    aspect: "9:16",
    duration: "0:44",
  },
  {
    id: "clip-not-here-to-scare-you",
    title: "Not Here to Scare You",
    lane: "short-form",
    kind: "client",
    src: "/work/clips/not-here-to-scare-you.mp4",
    poster: "/work/posters/not-here-to-scare-you.jpg",
    aspect: "9:16",
    duration: "0:31",
  },
  {
    id: "clip-not-wrong-on-you",
    title: "Not Wrong on You",
    lane: "short-form",
    kind: "client",
    src: "/work/clips/not-wrong-on-you.mp4",
    poster: "/work/posters/not-wrong-on-you.jpg",
    aspect: "9:16",
    duration: "0:28",
  },
  {
    id: "ad-sola-mirror",
    title: "Skincare ad, hook A: Mirror",
    lane: "ads",
    kind: "spec",
    src: "/work/ads/sola-hook-a-mirror.mp4",
    poster: "/work/posters/sola-hook-a-mirror.jpg",
    aspect: "9:16",
    duration: "0:28",
    note: "AI-generated visuals",
  },
  {
    id: "ad-sola-sunbeam",
    title: "Skincare ad, hook C: Bottle sunbeam",
    lane: "ads",
    kind: "spec",
    src: "/work/ads/sola-hook-c-bottle-sunbeam.mp4",
    poster: "/work/posters/sola-hook-c-bottle-sunbeam.jpg",
    aspect: "9:16",
    duration: "0:28",
    note: "AI-generated visuals",
  },
  {
    id: "motion-logo-animation",
    title: "Logo animation",
    lane: "motion-graphics",
    kind: "client",
    src: "/work/motion/tock-film.mp4",
    poster: "/work/posters/tock-film.jpg",
    aspect: "16:9",
    duration: "0:15",
  },
  {
    id: "motion-kiln",
    title: "Kiln, product film",
    lane: "motion-graphics",
    kind: "spec",
    src: "/work/motion/kiln-film.mp4",
    poster: "/work/posters/kiln-film.jpg",
    aspect: "16:9",
    duration: "0:20",
  },
  {
    id: "motion-loonen",
    title: "Loonen, brand film",
    lane: "motion-graphics",
    kind: "spec",
    src: "/work/motion/loonen-film.mp4",
    poster: "/work/posters/loonen-film.jpg",
    aspect: "16:9",
    duration: "0:20",
  },
  {
    id: "motion-tokenpocket",
    title: "Token Pocket, product commercial",
    lane: "motion-graphics",
    kind: "spec",
    src: "/work/motion/tokenpocket-commercial.mp4",
    poster: "/work/posters/tokenpocket-commercial.jpg",
    aspect: "16:9",
    duration: "0:18",
  },
];

/** At most six samples per lane, everywhere they are listed. */
export const MAX_PER_LANE = 6;

export const itemsByLane = (lane: WorkLane, limit: number = MAX_PER_LANE): WorkItem[] =>
  workItems.filter((item) => item.lane === lane).slice(0, limit);

/** One entry per lane, capped, for the homepage proof grid. */
export const homeItems: WorkItem[] = lanes.flatMap((lane) => itemsByLane(lane.id));

/**
 * Up to three items for the 3D hero stage: one from each lane that has a
 * public sample, with a horizontal master in the middle so the arc stays
 * balanced. Long-form has no public sample, so it never appears here.
 */
export const stageItems: WorkItem[] = (() => {
  const picks = lanes
    .map((lane) => itemsByLane(lane.id)[0])
    .filter((item): item is WorkItem => item !== undefined)
    .slice(0, 3);
  const wide = picks.filter((item) => item.aspect === "16:9");
  const tall = picks.filter((item) => item.aspect === "9:16");
  return wide.length === 1 && tall.length === 2 ? [tall[0], wide[0], tall[1]] : picks;
})();
