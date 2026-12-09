import Link from "next/link";
import type { DashboardStatsProps } from "@/lib/db/interfaces/accounts";
import {
    BuddyCornerDock,
    BuddyStepDots,
} from "@/components/branding/CardChrome";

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
            <article className="buddy-card pt-6">
                <div className="px-6">
                    <p className="text-xs font-semibold tracking-wide text-muted">
                        your reports
                    </p>
                    <p className="mt-3 text-4xl font-bold text-foreground">
                        {reportCount ?? "—"}
                    </p>
                    <p className="mt-1 text-sm text-muted">{reportSummary}</p>
                </div>
                <BuddyCornerDock
                    href="/reports/new"
                    label="create report"
                    leftSlot={
                        <Link
                            href="/reports?status=open"
                            className="text-xs font-semibold text-brand underline-offset-4 hover:underline"
                        >
                            view all
                        </Link>
                    }
                />
            </article>
            <article className="buddy-card-warm pt-6">
                <div className="px-6">
                    <p className="text-xs font-semibold tracking-wide text-muted">
                        inbox
                    </p>
                    <p className="mt-3 text-4xl font-bold text-foreground">
                        {inboxCount ?? "—"}
                    </p>
                    <p className="mt-1 text-sm text-muted">{inboxSummary}</p>
                </div>
                <BuddyCornerDock href="/inbox" label="open inbox" />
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
                <BuddyStepDots
                    total={3}
                    active={2}
                    className="mt-5 self-start"
                />
            </article>
        </div>
    );
}
