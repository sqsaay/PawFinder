import Link from "next/link";
import type { DashboardStatsProps } from "@/lib/db/interfaces/accounts";

export default function DashboardStats({
    reportCount,
    inboxCount,
    resolvedReportCount,
}: DashboardStatsProps) {
    let reportSummary = "Reports unavailable";
    if (reportCount !== null) {
        if (reportCount === 0) {
            reportSummary = "No open reports";
        } else {
            let reportNoun = "reports";
            if (reportCount === 1) reportNoun = "report";
            reportSummary = `${reportCount} open ${reportNoun}`;
        }
    }

    let inboxSummary = "Inbox unavailable";
    if (inboxCount !== null) {
        if (inboxCount === 0) {
            inboxSummary = "No conversations";
        } else {
            let conversationNoun = "conversations";
            if (inboxCount === 1) conversationNoun = "conversation";
            inboxSummary = `${inboxCount} ${conversationNoun}`;
        }
    }

    let resolvedReportSummary = "Reports unavailable";
    if (resolvedReportCount !== null) {
        if (resolvedReportCount === 0) {
            resolvedReportSummary = "No resolved reports";
        } else {
            let resolvedNoun = "cases resolved";
            if (resolvedReportCount === 1) resolvedNoun = "case resolved";
            resolvedReportSummary = `${resolvedReportCount} ${resolvedNoun}`;
        }
    }

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <article className="paw-panel p-5">
                <p className="text-sm font-medium text-muted">Open reports</p>
                <p className="mt-3 text-3xl font-bold text-foreground">
                    {reportCount ?? "—"}
                </p>
                <p className="mt-1 text-sm text-muted">{reportSummary}</p>
                <div className="mt-3 flex gap-2">
                    <Link
                        href="/reports?status=open"
                        className="paw-button-secondary flex-1 text-sm"
                    >
                        View all
                    </Link>
                    <Link
                        href="/reports/new"
                        className="paw-button-primary flex-1 text-sm"
                    >
                        Create report
                    </Link>
                </div>
            </article>
            <article className="paw-panel p-5">
                <p className="text-sm font-medium text-muted">Inbox</p>
                <p className="mt-3 text-3xl font-bold text-foreground">
                    {inboxCount ?? "—"}
                </p>
                <p className="mt-1 text-sm text-muted">{inboxSummary}</p>
                <Link href="/inbox" className="paw-button-secondary mt-3">
                    Open inbox
                </Link>
            </article>
            <article className="paw-panel p-5 sm:col-span-2 lg:col-span-1">
                <p className="text-sm font-medium text-muted">
                    Resolved reports
                </p>
                <p className="mt-3 text-3xl font-bold text-foreground">
                    {resolvedReportCount ?? "—"}
                </p>
                <p className="mt-1 text-sm text-muted">
                    {resolvedReportSummary}
                </p>
                <Link
                    href="/reports?status=resolved"
                    className="paw-button-secondary mt-3"
                >
                    View reports
                </Link>
            </article>
        </div>
    );
}
