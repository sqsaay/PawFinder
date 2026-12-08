import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import PawIcon from "@/components/branding/PawIcon";
import PetIllustration from "@/components/branding/PetIllustration";
import { getCurrentAccount } from "@/lib/auth/access";
import { getConversationsAction } from "@/lib/actions/conversations-actions";
import {
    getCaseOwnedReportsAction,
    getOpenOwnedReportsAction,
} from "@/lib/actions/reports-actions";

export const instant = false;

export default async function DashboardPage() {
    await connection();
    const account = await getCurrentAccount();
    if (!account) notFound();

    const [openReportsResult, resolvedReportsResult, conversationsResult] =
        await Promise.allSettled([
            getOpenOwnedReportsAction(account.id),
            getCaseOwnedReportsAction(account.id, "RESOLVED"),
            getConversationsAction(account.id),
        ]);

    let reportCount: number | null = null;
    if (openReportsResult.status === "fulfilled") {
        reportCount = openReportsResult.value.length;
    }
    let inboxCount: number | null = null;
    if (conversationsResult.status === "fulfilled") {
        inboxCount = conversationsResult.value.length;
    }
    let resolvedReportCount: number | null = null;
    if (resolvedReportsResult.status === "fulfilled") {
        resolvedReportCount = resolvedReportsResult.value.length;
    }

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
