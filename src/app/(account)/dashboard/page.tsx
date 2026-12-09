import type { Metadata } from "next";
import DashboardStatsSection from "@/components/account/DashboardStatsSection";
import DashboardProfilePrompt from "@/components/account/DashboardProfilePrompt";
import { BuddyPillHeading } from "@/components/branding/CardChrome";
import SectionLoading from "@/components/ui/SectionLoading";
import { Suspense } from "react";

export const metadata: Metadata = {
    title: "Dashboard | PawFinder",
    description: "Keep track of your pet reports and conversations.",
    robots: { index: false, follow: false },
};

export const instant = false;

export default function DashboardPage() {
    return (
        <section aria-labelledby="dashboard-title" className="space-y-8">
            <header className="space-y-3 pl-4 sm:pl-6">
                <BuddyPillHeading as="h1">
                    <span id="dashboard-title">dashboard</span>
                </BuddyPillHeading>
                <p className="max-w-2xl leading-7 text-muted">
                    keep track of your pet reports and neighborhood
                    conversations in one place.
                </p>
            </header>
            <Suspense
                fallback={<SectionLoading label="Loading dashboard data..." />}
            >
                <DashboardStatsSection />
            </Suspense>
            <DashboardProfilePrompt />
        </section>
    );
}
