import { Suspense } from "react";
import NewReportSection from "@/components/forms/NewReportSection";
import SectionLoading from "@/components/ui/SectionLoading";
import type { NewReportPageProps } from "@/lib/db/interfaces/reports";

export const instant = false;

export default function NewReportPage({ searchParams }: NewReportPageProps) {
    return (
        <Suspense fallback={<SectionLoading label="Loading report form..." />}>
            <NewReportSection searchParams={searchParams} />
        </Suspense>
    );
}
