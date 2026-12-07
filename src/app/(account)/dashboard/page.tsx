import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import PawIcon from "@/components/branding/PawIcon";
import PetIllustration from "@/components/branding/PetIllustration";
import { getCurrentAccount } from "@/lib/auth/access";
import { getAllConversations } from "@/lib/db/models/conversations-models";
import {
    getCaseReportsByAuthor,
    getOpenReportsByAuthor,
} from "@/lib/db/models/reports-models";

export const instant = false;

export default async function DashboardPage() {
    await connection();
    const account = await getCurrentAccount();
    if (!account) notFound();

    const [openReportsResult, resolvedReportsResult, conversationsResult] =
        await Promise.allSettled([
            getOpenReportsByAuthor(account.id),
            getCaseReportsByAuthor(account.id, "RESOLVED"),
            getAllConversations(account.id),
        ]);

    const reportCount =
        openReportsResult.status === "fulfilled"
            ? openReportsResult.value.length
            : null;
    const inboxCount =
        conversationsResult.status === "fulfilled"
            ? conversationsResult.value.length
            : null;
    const resolvedReportCount =
        resolvedReportsResult.status === "fulfilled"
            ? resolvedReportsResult.value.length
            : null;

    const reportSummary =
        reportCount === null
            ? "Reports unavailable"
            : reportCount === 0
              ? "No open reports"
              : `${reportCount} open ${reportCount === 1 ? "report" : "reports"}`;
    const inboxSummary =
        inboxCount === null
            ? "Inbox unavailable"
            : inboxCount === 0
              ? "No conversations"
              : `${inboxCount} ${inboxCount === 1 ? "conversation" : "conversations"}`;
    let resolvedReportSummary = "Reports unavailable";
    if (resolvedReportCount !== null) {
        if (resolvedReportCount === 0) {
            resolvedReportSummary = "No resolved reports";
        } else {
            resolvedReportSummary = `${resolvedReportCount} ${
                resolvedReportCount === 1 ? "case resolved" : "cases resolved"
            }`;
        }
    }

    return (
        <section aria-labelledby="dashboard-title" className="space-y-8">
            <header className="space-y-3">
                <p className="paw-eyebrow">
                    <PawIcon className="h-4 w-4" />
                    Your PawFinder
                </p>
                <h1
                    id="dashboard-title"
                    className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl"
                >
                    Dashboard
                </h1>
                <p className="max-w-2xl leading-7 text-muted">
                    Keep track of your pet reports and conversations in one
                    place.
                </p>
            </header>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <article className="paw-panel p-5">
                    <p className="text-sm font-medium text-muted">
                        Open reports
                    </p>
                    <p className="mt-3 text-3xl font-bold text-foreground">
                        {reportCount ?? "—"}
                    </p>
                    <p className="mt-1 text-sm text-muted">
                        {reportSummary}
                    </p>
                    <div className="mt-3 flex gap-2">
                        <Link
                            href="/reports?status=open"
                            className="paw-button-secondary flex-1 text-sm focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                        >
                            View all
                        </Link>
                        <Link
                            href="/reports/new"
                            className="paw-button-primary flex-1 text-sm focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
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
                    <p className="mt-1 text-sm text-muted">
                        {inboxSummary}
                    </p>
                    <Link
                        href="/inbox"
                        className="paw-button-secondary mt-3 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    >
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
                        className="paw-button-secondary mt-3 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    >
                        View reports
                    </Link>
                </article>
            </div>

            <div className="paw-panel-soft flex flex-col items-center gap-5 p-6 text-center sm:flex-row sm:p-8 sm:text-left">
                <PetIllustration className="w-36 shrink-0" />
                <div>
                    <h2 className="text-xl font-bold text-foreground">
                        Update your profile
                    </h2>
                    <p className="mt-2 max-w-lg text-sm leading-6 text-muted">
                        Update your display name and preferred city so new
                        reports and nearby listings use your current location.
                    </p>
                    <Link
                        href="/profile"
                        className="paw-button-primary mt-5 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    >
                        Update profile
                    </Link>
                </div>
            </div>
        </section>
    );
}
