import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import PawIcon from "@/components/branding/PawIcon";
import PetIllustration from "@/components/branding/PetIllustration";
import ReportCard from "@/components/reports/report-card";
import { getCurrentAccount } from "@/lib/auth/access";
import { getCaseReportsByAuthor } from "@/lib/db/models/reports-models";

export const instant = false;

type PageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstValue(value: string | string[] | undefined): string | undefined {
    return Array.isArray(value) ? value[0] : value;
}

export default async function ReportsPage({ searchParams }: PageProps) {
    await connection();
    const account = await getCurrentAccount();
    if (!account) notFound();

    const params = await searchParams;
    const statusParam = firstValue(params.status);
    const status =
        statusParam === "resolved" ? "RESOLVED" : "ACTIVE";
    const reports = await getCaseReportsByAuthor(account.id, status);
    const isResolved = status === "RESOLVED";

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
                        {isResolved ? "Resolved reports" : "Open reports"}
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
                    aria-current={!isResolved ? "page" : undefined}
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
                    aria-current={isResolved ? "page" : undefined}
                    className={`border-b-2 px-4 py-3 text-sm font-semibold ${
                        isResolved
                            ? "border-brand text-brand"
                            : "border-transparent text-muted hover:text-foreground"
                    }`}
                >
                    Resolved
                </Link>
            </nav>

            {reports.length > 0 ? (
                <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-muted">
                            Showing {reports.length}{" "}
                            {reports.length === 1 ? "report" : "reports"}
                        </p>
                    </div>
                    <div className="grid gap-5 md:grid-cols-2">
                        {reports.map((report) => (
                            <ReportCard key={report.id} report={report} />
                        ))}
                    </div>
                </>
            ) : (
                <div className="paw-panel-soft flex flex-col items-center gap-5 p-6 text-center sm:flex-row sm:p-8 sm:text-left">
                    <PetIllustration className="w-36 shrink-0" />
                    <div>
                        <p className="text-lg font-bold text-foreground">
                            {isResolved
                                ? "No resolved reports"
                                : "No open reports"}
                        </p>
                        <p className="mt-1 max-w-md text-sm leading-6 text-muted">
                            {isResolved
                                ? "Resolved missing and in-care reports will appear here."
                                : "Active missing and in-care reports will appear here."}
                        </p>
                    </div>
                </div>
            )}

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
