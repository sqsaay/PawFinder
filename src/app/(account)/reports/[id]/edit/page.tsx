import { Suspense } from "react";
import EditReportSection from "@/components/forms/EditReportSection";
import SectionLoading from "@/components/ui/SectionLoading";
import type { EditReportPageProps } from "@/lib/db/interfaces/reports";

export const instant = false;

export default function EditReportPage({ params }: EditReportPageProps) {
    return (
        <Suspense fallback={<SectionLoading label="Loading report form..." />}>
            <EditReportSection params={params} />
        </Suspense>
    );
}
