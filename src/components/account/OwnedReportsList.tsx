import Link from "next/link";
import type { ReactNode } from "react";
import PawIcon from "@/components/branding/PawIcon";
import PetIllustration from "@/components/branding/PetIllustration";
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
        <div className="paw-panel-soft flex flex-col items-center gap-5 p-6 text-center sm:flex-row sm:p-8 sm:text-left">
            <PetIllustration className="w-36 shrink-0" />
            <div>
                <p className="text-lg font-bold text-foreground">{emptyTitle}</p>
                <p className="mt-1 max-w-md text-sm leading-6 text-muted">
                    {emptyDescription}
                </p>
            </div>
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
    let openBorder = "border-brand text-brand";
    let resolvedBorder =
        "border-transparent text-muted hover:text-foreground";
    if (isResolved) {
        openAriaCurrent = undefined;
        resolvedAriaCurrent = "page";
        openBorder = "border-transparent text-muted hover:text-foreground";
        resolvedBorder = "border-brand text-brand";
    }

    return (
        <section aria-labelledby="reports-title" className="space-y-6">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex-1">
                    <p className="paw-eyebrow">
                        <PawIcon className="h-4 w-4" />
                        Your activity
                    </p>
                    <h1
                        id="reports-title"
                        className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl"
                    >
                        {pageTitle}
                    </h1>
                    <p className="mt-2 max-w-2xl leading-7 text-muted">
                        Manage your active and resolved missing and in-care reports.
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
                className="flex gap-2 border-b border-border"
            >
                <Link
                    href="/reports?status=open"
                    aria-current={openAriaCurrent}
                    className={`border-b-2 px-4 py-3 text-sm font-semibold ${openBorder}`}
                >
                    Open
                </Link>
                <Link
                    href="/reports?status=resolved"
                    aria-current={resolvedAriaCurrent}
                    className={`border-b-2 px-4 py-3 text-sm font-semibold ${resolvedBorder}`}
                >
                    Resolved
                </Link>
            </nav>
            {reportsContent}
            <div className="pt-4">
                <Link href="/dashboard" className="paw-button-secondary">
                    Back to dashboard
                </Link>
            </div>
        </section>
    );
}
