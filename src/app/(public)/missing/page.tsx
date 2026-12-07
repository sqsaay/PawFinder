import { Suspense } from "react";
import PublicReportListing from "@/components/reports/public-report-listing";

type PageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const instant = false;

export default function MissingPetsPage({ searchParams }: PageProps) {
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
