import { Suspense } from "react";
import PublicReportListing from "@/components/reports/PublicReportListing";
import type { SpottedPageProps } from "@/lib/db/interfaces/reports";

export const instant = false;

export default function SpottedPetsPage({ searchParams }: SpottedPageProps) {
    return (
        <Suspense
            fallback={
                <p role="status" className="py-12 text-center text-muted">
                    Loading spotted pet reports...
                </p>
            }
        >
            <PublicReportListing
                section="spotted"
                searchParams={searchParams}
            />
        </Suspense>
    );
}
