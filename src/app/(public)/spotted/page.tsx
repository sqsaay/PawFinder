import type { Metadata } from "next";
import { Suspense } from "react";
import PublicReportListing from "@/components/reports/PublicReportListing";
import SectionLoading from "@/components/ui/SectionLoading";
import { BuddyPillHeading } from "@/components/branding/CardChrome";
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
            <header className="max-w-3xl space-y-3 pl-4 sm:pl-6">
                <BuddyPillHeading as="h1">
                    <span>spotted &amp; in care</span>
                </BuddyPillHeading>
                <p className="max-w-2xl text-base leading-7 text-muted">
                    browse animals who have been spotted or are currently in
                    temporary care.
                </p>
            </header>
            <Suspense
                fallback={
                    <SectionLoading label="Loading spotted pet reports..." />
                }
            >
                <PublicReportListing
                    section="spotted"
                    searchParams={searchParams}
                />
            </Suspense>
        </section>
    );
}
