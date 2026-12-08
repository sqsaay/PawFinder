import Link from "next/link";
import type { ReactNode } from "react";
import type { ReportsPageProps } from "@/lib/db/interfaces/pages";
import { firstSearchParam } from "@/lib/utils/helpers";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import PawIcon from "@/components/branding/PawIcon";
import PetIllustration from "@/components/branding/PetIllustration";
import ReportCard from "@/components/reports/report-card";
import { getCurrentAccount } from "@/lib/auth/access";
import { getCaseOwnedReportsAction } from "@/lib/actions/reports-actions";

export const instant = false;

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
    await connection();
    const account = await getCurrentAccount();
    if (!account) notFound();

    const params = await searchParams;
    const statusParam = firstSearchParam(params.status);
    let status: "ACTIVE" | "RESOLVED" = "ACTIVE";
    if (statusParam === "resolved") status = "RESOLVED";
    const reports = await getCaseOwnedReportsAction(account.id, status);
    let isResolved = false;
    if (status === "RESOLVED") isResolved = true;
    let pageTitle = "Open reports";
    if (isResolved) pageTitle = "Resolved reports";
    let emptyTitle = "No open reports";
    let emptyDescription = "Active missing and in-care reports will appear here.";
    if (isResolved) {
        emptyTitle = "No resolved reports";
        emptyDescription = "Resolved missing and in-care reports will appear here.";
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
                    className="paw-button-primary whitespace-nowrap focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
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
                    aria-current={(() => {
                        if (!isResolved) return "page";
                        return undefined;
                    })()}
                    className={`border-b-2 px-4 py-3 text-sm font-semibold ${
                        !isResolved
                            ? "border-brand text-brand"
                            : "border-transparent text-muted hover:text-foreground"
                    }`}
                >
                    Open
                </Link>
                <Link
                    href="/reports?status=resolved"
                    aria-current={(() => {
                        if (isResolved) return "page";
                        return undefined;
                    })()}
                    className={`border-b-2 px-4 py-3 text-sm font-semibold ${
                        isResolved
                            ? "border-brand text-brand"
                            : "border-transparent text-muted hover:text-foreground"
                    }`}
                >
                    Resolved
                </Link>
            </nav>

            {reportsContent}

            <div className="pt-4">
                <Link
                    href="/dashboard"
                    className="paw-button-secondary focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                    Back to dashboard
                </Link>
            </div>
        </section>
    );
}
