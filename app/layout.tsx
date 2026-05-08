import type { Metadata } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import "./globals.css";
import "@/styles/global.scss";
import Navbar from "@/layouts/Navbar";
import Cursor from "@/components/Cursor";

// Configure Space Grotesk for headings/titles (Cinematic/Technical feel)
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"], // Added weights for flexibility
});

// Configure Inter for body text (Clean/Readable)
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  // Replace [Name] with the actual video editor's name
  title: {
    template: "%s | Video Editor & Motion Designer",
    default: "Portfolio | Video Editor & Motion Designer",
  },
  description:
    "Professional video editing, motion graphics, and post-production services. Specializing in commercial, documentary, and social content.",
  keywords: [
    "video editor",
    "motion designer",
    "post-production",
    "Premiere Pro",
    "After Effects",
    "DaVinci Resolve",
    "freelance editor",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable}`}>
      <body className="antialiased bg-black text-white">
        <Cursor />
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
