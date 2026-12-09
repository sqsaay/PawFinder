import type { Metadata } from "next";
import { Suspense } from "react";
import PublicReportListing from "@/components/reports/PublicReportListing";
import SectionLoading from "@/components/ui/SectionLoading";
import PawIcon from "@/components/branding/PawIcon";
import type { SpottedPageProps } from "@/lib/db/interfaces/reports";

export const metadata: Metadata = {
    title: "Spotted pets | PawFinder",
    description:
        "Browse reports of pets spotted or in temporary care in your community.",
};

export const instant = false;

export default function SpottedPetsPage({ searchParams }: SpottedPageProps) {
    return (
        <section className="space-y-8">
            <header className="max-w-3xl space-y-3">
                <p className="paw-eyebrow">
                    <PawIcon className="h-4 w-4" />
                    Community reports
                </p>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                    Spotted &amp; in temporary care
                </h1>
                <p className="max-w-2xl text-base leading-7 text-muted">
                    Browse animals who have been spotted or are currently in temporary care.
                </p>
            </header>
            <Suspense
                fallback={<SectionLoading label="Loading spotted pet reports..." />}
            >
                <PublicReportListing
                    section="spotted"
                    searchParams={searchParams}
                />
            </Suspense>
        </section>
    );
}
