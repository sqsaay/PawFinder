import { Suspense } from "react";
import PublicReportListing from "@/components/reports/public-report-listing";

type PageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const instant = false;

export default function SpottedPetsPage({ searchParams }: PageProps) {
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
