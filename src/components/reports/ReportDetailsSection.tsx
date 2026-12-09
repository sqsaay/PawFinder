import { notFound } from "next/navigation";
import type { ReportDetailsPageProps } from "@/lib/db/interfaces/reports";
import { getCurrentAccount } from "@/lib/auth/access";
import {
    getReportAction,
    getReportUpdatesAction,
} from "@/lib/actions/reports-actions";
import ReportDetails from "./ReportDetails";

export default async function ReportDetailsSection({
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
        <ReportDetails
            report={report}
            updates={updates}
            ownsReport={ownsReport}
            signedIn={signedIn}
        />
    );
}