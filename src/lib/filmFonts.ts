import { Archivo, IBM_Plex_Mono } from "next/font/google";

/**
 * Homepage-only type. The rest of the site keeps Inter and Lora, so these are
 * applied through CSS variables on the homepage wrapper instead of the root.
 */
export const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

export const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});
