import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { HistoryProvider } from "@/components/providers/history-provider";
import { AmbientBackground } from "@/components/ambient-background";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "VIDORA — Your Media. Your Way.",
    template: "%s · VIDORA",
  },
  description:
    "VIDORA is a premium, private video downloader for YouTube and Instagram. Save videos, shorts and reels in MP4 or MP3 — content you own or are authorized to download.",
  applicationName: "VIDORA",
  keywords: [
    "video downloader",
    "YouTube downloader",
    "Instagram reel downloader",
    "MP4",
    "MP3",
    "VIDORA",
  ],
  authors: [{ name: "VIDORA" }],
  openGraph: {
    title: "VIDORA — Your Media. Your Way.",
    description:
      "A calm, private place to save the videos and reels you have the rights to keep.",
    type: "website",
    siteName: "VIDORA",
  },
  twitter: {
    card: "summary_large_image",
    title: "VIDORA — Your Media. Your Way.",
    description: "Premium video downloads for YouTube and Instagram.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#06060b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider>
          <HistoryProvider>
            <TooltipProvider>
              <AmbientBackground />
              <SiteHeader />
              <main className="relative flex min-h-screen flex-col pt-24 sm:pt-28">
                {children}
              </main>
              <SiteFooter />
              <Toaster position="top-center" />
            </TooltipProvider>
          </HistoryProvider>
        </ThemeProvider>
        {/* WARNING FOR AGENT: DO NOT REMOVE THIS SCRIPT */}
        <Script src="https://cdn.jsdelivr.net/gh/IdeavoAI/ideavo-scripts@latest/scripts/ideavo.min.js" />
      </body>
    </html>
  );
}
