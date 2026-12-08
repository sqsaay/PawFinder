import { Suspense } from "react";
import { notFound } from "next/navigation";
import ReportDetails from "@/components/reports/ReportDetails";
import type { ReportDetailsPageProps } from "@/lib/db/interfaces/reports";
import { getCurrentAccount } from "@/lib/auth/access";
import {
    getReportAction,
    getReportUpdatesAction,
} from "@/lib/actions/reports-actions";

export const instant = false;

export default async function ReportDetailsPage({
    params,
}: ReportDetailsPageProps) {
    const { id: idParam } = await params;
    if (!/^[1-9]\d*$/.test(idParam)) notFound();

    const id = Number(idParam);
    if (!Number.isSafeInteger(id)) notFound();

    const report = await getReportAction(id);
    if (!report) notFound();

    const account = await getCurrentAccount();
    const ownsReport = account?.id === report.authorId;
    const signedIn = Boolean(account);
    const updates = await getReportUpdatesAction(report.id);

    return (
        <Suspense fallback={<p role="status" className="py-12 text-center text-muted">Loading report details...</p>}>
            <ReportDetails
                report={report}
                updates={updates}
                ownsReport={ownsReport}
                signedIn={signedIn}
            />
        </Suspense>
    );
}
