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
        <Suspense fallback={<SectionLoading label="Loading your reports..." />}>
            <OwnedReportsSection searchParams={searchParams} />
        </Suspense>
    );
}
