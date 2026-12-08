import { Suspense } from "react";
import PublicReportListing from "@/components/reports/PublicReportListing";
import type { MissingPageProps } from "@/lib/db/interfaces/reports";

export const instant = false;

export default function MissingPetsPage({ searchParams }: MissingPageProps) {
    return (
        <Suspense
            fallback={
                <p role="status" className="py-12 text-center text-muted">
                    Loading missing pet reports...
                </p>
            }
        >
            <PublicReportListing
                section="missing"
                searchParams={searchParams}
            />
        </Suspense>
    );
}
