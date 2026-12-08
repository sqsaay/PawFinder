import type { ReportsPageProps } from "@/lib/db/interfaces/reports";
import { firstSearchParam } from "@/lib/utils/helpers";
import { connection } from "next/server";
import { getCurrentAccount } from "@/lib/auth/access";
import { getCaseOwnedReportsAction } from "@/lib/actions/reports-actions";
import OwnedReportsList from "@/components/account/OwnedReportsList";

export const instant = false;

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
    await connection();
    const account = await getCurrentAccount();
    if (!account) return null;
    const params = await searchParams;
    const statusParam = firstSearchParam(params.status);
    let status: "ACTIVE" | "RESOLVED" = "ACTIVE";
    if (statusParam === "resolved") status = "RESOLVED";
    const reports = await getCaseOwnedReportsAction(account.id, status);
    let isResolved = false;
    if (status === "RESOLVED") isResolved = true;
    return <OwnedReportsList reports={reports} isResolved={isResolved} />;
}
