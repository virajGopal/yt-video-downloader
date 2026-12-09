import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { HistoryClient } from "@/components/history/history-client";

export const metadata: Metadata = {
  title: "Download History",
  description:
    "Your VIDORA downloads for this browser session, with format details and one-tap re-download.",
};

export default function HistoryPage() {
  return (
    <div className="flex-1">
      <PageHero
        eyebrow="Session history"
        title={
          <>
            Your downloads, <span className="text-gradient">in one place.</span>
          </>
        }
        description="Everything you've completed this session, kept tidy and ready to save again. History never leaves your browser."
      />
      <HistoryClient />
    </div>
  );
}
