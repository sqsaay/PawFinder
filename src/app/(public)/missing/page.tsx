import type { Metadata } from "next";
import { Suspense } from "react";
import PublicReportListing from "@/components/reports/PublicReportListing";
import SectionLoading from "@/components/ui/SectionLoading";
import { BuddyPillHeading } from "@/components/branding/CardChrome";
import type { MissingPageProps } from "@/lib/db/interfaces/reports";

export const metadata: Metadata = {
    title: "Missing pets | PawFinder",
    description:
        "Browse missing pet reports and help reunite pets with their families.",
};

export const instant = false;

export default function MissingPetsPage({ searchParams }: MissingPageProps) {
    return (
        <section className="space-y-8">
            <header className="max-w-3xl space-y-3 pl-4 sm:pl-6">
                <BuddyPillHeading as="h1" tone="alert">
                    <span>missing pets</span>
                </BuddyPillHeading>
                <p className="max-w-2xl text-base leading-7 text-muted">
                    browse active and resolved reports for pets who have gone
                    missing.
                </p>
            </header>
            <Suspense
                fallback={
                    <SectionLoading label="Loading missing pet reports..." />
                }
            >
                <PublicReportListing
                    section="missing"
                    searchParams={searchParams}
                />
            </Suspense>
        </section>
    );
}
