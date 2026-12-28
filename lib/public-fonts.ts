import localFont from "next/font/local";

export const spaceGrotesk = localFont({
  src: "../assets/fonts/SpaceGrotesk.ttf",
  variable: "--font-space-grotesk",
  display: "swap",
  weight: "300 700",
});

export const instrumentSerif = localFont({
  src: "../assets/fonts/InstrumentSerif-Italic.ttf",
  variable: "--font-instrument-serif",
  display: "swap",
  style: "italic",
});
