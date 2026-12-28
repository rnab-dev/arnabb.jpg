import type { Metadata } from "next";
import { Playfair_Display, JetBrains_Mono } from "next/font/google";
import { spaceGrotesk, instrumentSerif } from "../lib/public-fonts";
import "./globals.css";
import "../styles/public.css";

import Navigation from "../components/navigation/Navigation";

const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "TRAILS OF LIGHT",
  description: "An editorial photography platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${jetbrainsMono.variable} ${spaceGrotesk.variable} ${instrumentSerif.variable}`}>
      <body>
        <span id="top" aria-hidden="true" />
        <Navigation />
        {children}
      </body>
    </html>
  );
}
