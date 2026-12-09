import type { Metadata } from "next";
import { Inter, Manrope, Playfair_Display, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { AnimatedAuroraBackground } from "@/components/aurora-background";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], weight: ["400", "500", "600"], display: "swap" });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], weight: ["600", "700", "800"], display: "swap" });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], weight: ["600", "700", "800"], style: ["normal", "italic"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "EventHub — Create, publish and manage events", template: "%s · EventHub" },
  description: "Build event landing pages, collect registrations and manage attendees in one place.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${manrope.variable} ${playfair.variable} ${geistMono.variable} h-full antialiased`}>
      <head><script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('eh-theme')==='light')document.documentElement.classList.add('light')}catch(e){}" }} /></head>
      <body className="min-h-full flex flex-col"><AnimatedAuroraBackground /><Providers>{children}</Providers></body>
    </html>
  );
}
