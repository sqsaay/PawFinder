import { getCurrentAccount } from "@/lib/auth/access";
import { getConversationsAction } from "@/lib/actions/conversations-actions";
import {
    getCaseOwnedReportsAction,
    getOpenOwnedReportsAction,
} from "@/lib/actions/reports-actions";
import DashboardStats from "./DashboardStats";

export default async function DashboardStatsSection() {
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
        <DashboardStats
            reportCount={reportCount}
            inboxCount={inboxCount}
            resolvedReportCount={resolvedReportCount}
        />
    );
}
