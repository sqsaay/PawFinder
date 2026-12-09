import type { Metadata } from "next";
import { Suspense } from "react";
import NewReportSection from "@/components/forms/NewReportSection";
import SectionLoading from "@/components/ui/SectionLoading";
import type { NewReportPageProps } from "@/lib/db/interfaces/reports";

export const metadata: Metadata = {
    title: "Create a report | PawFinder",
    description: "Create a report for a missing or spotted pet.",
    robots: { index: false, follow: false },
};

export const instant = false;

export default function NewReportPage({ searchParams }: NewReportPageProps) {
    return (
        <Suspense fallback={<SectionLoading label="Loading report form..." />}>
            <NewReportSection searchParams={searchParams} />
        </Suspense>
    );
}
