import type { Metadata } from "next";
import DashboardStatsSection from "@/components/account/DashboardStatsSection";
import DashboardProfilePrompt from "@/components/account/DashboardProfilePrompt";
import PawIcon from "@/components/branding/PawIcon";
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
            <header className="space-y-3">
                <p className="paw-eyebrow">
                    <PawIcon className="h-4 w-4" />
                    Your PawFinder
                </p>
                <h1
                    id="dashboard-title"
                    className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl"
                >
                    Dashboard
                </h1>
                <p className="max-w-2xl leading-7 text-muted">
                    Keep track of your pet reports and conversations in one place.
                </p>
            </header>
            <Suspense fallback={<SectionLoading label="Loading dashboard data..." />}>
                <DashboardStatsSection />
            </Suspense>
            <DashboardProfilePrompt />
        </section>
    );
}
