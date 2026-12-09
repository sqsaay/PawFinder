import Link from "next/link";
import type { ReactNode } from "react";
import { SamoyedMascot } from "@/components/branding/BuddyMascots";
import {
    BuddyCornerDock,
    BuddyPillHeading,
} from "@/components/branding/CardChrome";
import ReportCard from "@/components/reports/ReportCard";
import type { OwnedReportsListProps } from "@/lib/db/interfaces/reports";

export default function OwnedReportsList({
    reports,
    isResolved,
}: OwnedReportsListProps) {
    let pageTitle = "Open reports";
    if (isResolved) pageTitle = "Resolved reports";
    let emptyTitle = "No open reports";
    let emptyDescription =
        "Active missing and in-care reports will appear here.";
    if (isResolved) {
        emptyTitle = "No resolved reports";
        emptyDescription =
            "Resolved missing and in-care reports will appear here.";
    }
    let reportNoun = "reports";
    if (reports.length === 1) reportNoun = "report";

    let reportsContent: ReactNode = (
        <div className="buddy-card pt-8 text-center sm:text-left">
            <div className="flex flex-col items-center gap-6 px-6 sm:flex-row sm:px-8">
                <SamoyedMascot className="h-36 w-36 shrink-0" />
                <div>
                    <p className="text-lg font-bold text-foreground">
                        {emptyTitle}
                    </p>
                    <p className="mt-1 max-w-md text-sm leading-6 text-muted">
                        {emptyDescription}
                    </p>
                </div>
            </div>
            <BuddyCornerDock
                href="/reports/new"
                label="create report"
                backHref="/dashboard"
                backLabel="Back to dashboard"
            />
        </div>
    );
    if (reports.length > 0) {
        reportsContent = (
            <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-muted">
                        Showing {reports.length} {reportNoun}
                    </p>
                </div>
                <div className="grid gap-5 md:grid-cols-2">
                    {reports.map((report) => (
                        <ReportCard key={report.id} report={report} />
                    ))}
                </div>
            </>
        );
    }

    let openAriaCurrent: "page" | undefined = "page";
    let resolvedAriaCurrent: "page" | undefined = undefined;
    if (isResolved) {
        openAriaCurrent = undefined;
        resolvedAriaCurrent = "page";
    }

    return (
        <section aria-labelledby="reports-title" className="space-y-6">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex-1 space-y-3 pl-4 sm:pl-6">
                    <BuddyPillHeading as="h1">
                        <span id="reports-title">
                            {pageTitle.toLowerCase()}
                        </span>
                    </BuddyPillHeading>
                    <p className="mt-2 max-w-2xl leading-7 text-muted">
                        manage and track all your pet reports in one place.
                    </p>
                </div>
                <Link
                    href="/reports/new"
                    className="paw-button-primary whitespace-nowrap"
                >
                    Create report
                </Link>
            </header>

            <nav
                aria-label="Report status"
                className="flex w-fit gap-2 rounded-full border border-border bg-white/80 p-1"
            >
                <Link
                    href="/reports?status=open"
                    aria-current={openAriaCurrent}
                    className={`rounded-full px-4 py-2 text-sm font-semibold ${isResolved ? "text-muted hover:text-foreground" : "bg-foreground text-white"}`}
                >
                    open
                </Link>
                <Link
                    href="/reports?status=resolved"
                    aria-current={resolvedAriaCurrent}
                    className={`rounded-full px-4 py-2 text-sm font-semibold ${isResolved ? "bg-foreground text-white" : "text-muted hover:text-foreground"}`}
                >
                    resolved
                </Link>
            </nav>
            {reportsContent}
            <div className="pt-2">
                <Link
                    href="/dashboard"
                    className="text-sm font-semibold text-brand underline-offset-4 hover:underline"
                >
                    back to dashboard
                </Link>
            </div>
        </section>
    );
}
