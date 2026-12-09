import type { ReportsPageProps } from "@/lib/db/interfaces/reports";
import { firstSearchParam } from "@/lib/utils/helpers";
import { getCurrentAccount } from "@/lib/auth/access";
import { getCaseOwnedReportsAction } from "@/lib/actions/reports-actions";
import OwnedReportsList from "./OwnedReportsList";

export default async function OwnedReportsSection({
    searchParams,
}: ReportsPageProps) {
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
