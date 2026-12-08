import { connection } from "next/server";
import { getCurrentAccount } from "@/lib/auth/access";
import { getConversationsAction } from "@/lib/actions/conversations-actions";
import {
    getCaseOwnedReportsAction,
    getOpenOwnedReportsAction,
} from "@/lib/actions/reports-actions";
import DashboardStats from "@/components/account/DashboardStats";
import DashboardProfilePrompt from "@/components/account/DashboardProfilePrompt";
import PawIcon from "@/components/branding/PawIcon";

export const instant = false;

export default async function DashboardPage() {
    await connection();
    const account = await getCurrentAccount();
    if (!account) return null;

    const [openReportsResult, resolvedReportsResult, conversationsResult] =
        await Promise.allSettled([
            getOpenOwnedReportsAction(account.id),
            getCaseOwnedReportsAction(account.id, "RESOLVED"),
            getConversationsAction(),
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
                    Keep track of your pet reports and conversations in one place.
                </p>
            </header>
            <DashboardStats
                reportCount={reportCount}
                inboxCount={inboxCount}
                resolvedReportCount={resolvedReportCount}
            />
            <DashboardProfilePrompt />
        </section>
    );
}
