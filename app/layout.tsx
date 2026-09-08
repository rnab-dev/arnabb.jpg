import type { Metadata } from "next";
import "./globals.css";
import SmoothScroll from "../components/motion/SmoothScroll";

import Navigation from "../components/navigation/Navigation";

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
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@300;400&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Navigation />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
