import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import PawIcon from "@/components/branding/PawIcon";
import PetIllustration from "@/components/branding/PetIllustration";
import ReportCard from "@/components/reports/report-card";
import { getCurrentAccount } from "@/lib/auth/access";
import { getReportsByAuthor } from "@/lib/db/models/reports-models";

export const instant = false;

export default async function ReportsPage() {
    await connection();
    const account = await getCurrentAccount();
    if (!account) notFound();

    const reports = await getReportsByAuthor(account.id);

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
                        Your reports
                    </h1>
                    <p className="mt-2 max-w-2xl leading-7 text-muted">
                        Manage and track all your pet reports in one place.
                    </p>
                </div>
                <Link
                    href="/reports/new"
                    className="paw-button-primary whitespace-nowrap focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                    Create report
                </Link>
            </header>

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
                            No reports yet
                        </p>
                        <p className="mt-1 max-w-md text-sm leading-6 text-muted">
                            Your reports will appear here once you create one.
                            Add the first details and let your neighbors help.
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
