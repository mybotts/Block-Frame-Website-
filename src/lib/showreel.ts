export type Showreel = {
  src: string;
  poster: string;
  duration: string;
  label: string;
  /**
   * "preview" marks an assembled cut that still awaits the approved final edit
   * and music clearance. Swap src to the final master and set "final" once it lands.
   */
  status: "preview" | "final";
};

/**
 * The homepage showreel. The current file is a preview cut assembled from the
 * cleared 16:9 films already on the site (Kiln, Loonen, Token Pocket and the
 * tock logo animation), each of which already carries the BlockFrame Labs mark.
 */
export const showreel: Showreel = {
  src: "/work/showreel/showreel-preview.mp4",
  poster: "/work/showreel/showreel-poster.jpg",
  duration: "0:37",
  label: "Showreel 2026",
  status: "preview",
};
