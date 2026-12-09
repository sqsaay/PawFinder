import { Suspense } from "react";
import ReportDetailsSection from "@/components/reports/ReportDetailsSection";
import SectionLoading from "@/components/ui/SectionLoading";
import type { ReportDetailsPageProps } from "@/lib/db/interfaces/reports";

export const instant = false;

export default function ReportDetailsPage({ params }: ReportDetailsPageProps) {
    return (
        <Suspense fallback={<SectionLoading label="Loading report details..." />}>
            <ReportDetailsSection params={params} />
        </Suspense>
    );
}
