import type { Metadata } from "next";
import type { ReportsPageProps } from "@/lib/db/interfaces/reports";
import OwnedReportsSection from "@/components/account/OwnedReportsSection";
import SectionLoading from "@/components/ui/SectionLoading";
import { Suspense } from "react";

export const metadata: Metadata = {
    title: "Your reports | PawFinder",
    description: "Manage your open and resolved pet reports.",
    robots: { index: false, follow: false },
};

export const instant = false;

export default function ReportsPage({ searchParams }: ReportsPageProps) {
    return (
        <section aria-labelledby="reports-page-title" className="space-y-6">
            <header className="space-y-2">
                <p className="paw-eyebrow">Your activity</p>
                <h1 id="reports-page-title" className="text-3xl font-bold tracking-tight sm:text-4xl">
                    Your reports
                </h1>
            </header>
            <Suspense fallback={<SectionLoading label="Loading your reports..." />}>
                <OwnedReportsSection searchParams={searchParams} />
            </Suspense>
        </section>
    );
}
