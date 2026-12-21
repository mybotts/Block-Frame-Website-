export const showreel = {
  sources: {
    "480p": "/work/showreel/studio-854.mp4",
    "720p": "/work/showreel/studio-1280.mp4",
    "1080p": "/work/showreel/studio-1920.mp4",
  },
  poster: "/work/showreel/studio-cover.webp",
  duration: "0:32",
  label: "Showreel 2026",
};

export type Showreel = typeof showreel;
export type Quality = keyof Showreel["sources"];
type Connection = { saveData?: boolean; effectiveType?: string; downlink?: number };

export function initialQuality(width: number, network?: Connection): Quality {
  if (width < 700 || network?.saveData || /2g|3g/.test(network?.effectiveType ?? "")
      || (network?.downlink ?? Infinity) < 2.5) return "480p";
  return width >= 1280 && (network?.downlink ?? 0) >= 6 ? "1080p" : "720p";
}
