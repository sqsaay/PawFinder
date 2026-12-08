import ReportForm from "@/components/forms/ReportForm";
import { connection } from "next/server";
import type { NewReportPageProps } from "@/lib/db/interfaces/reports";
import type { ExistingReport } from "@/lib/db/interfaces/reports";
import { getCurrentAccount } from "@/lib/auth/access";
import { getReportAction } from "@/lib/actions/reports-actions";
import { notFound } from "next/navigation";
import { firstSearchParam } from "@/lib/utils/helpers";

export const instant = false;

export default async function NewReportPage({ searchParams }: NewReportPageProps) {
    await connection();
    const account = await getCurrentAccount();
    if (!account) notFound();

    const params = await searchParams;
    const originIdValue = firstSearchParam(params.originId);
    let originReport: ExistingReport | null = null;
    if (originIdValue) {
        if (!/^[1-9]\d*$/.test(originIdValue)) notFound();
        const originId = Number(originIdValue);
        if (!Number.isSafeInteger(originId)) notFound();
        originReport = await getReportAction(originId);
        if (
            !originReport ||
            originReport.type !== "MISSING" ||
            originReport.caseStatus !== "ACTIVE"
        ) {
            notFound();
        }
    }

    const typeValue = firstSearchParam(params.type);
    let initialType: "MISSING" | "SPOTTED" | "TEMPORARY_CARE" = "MISSING";
    if (typeValue === "SPOTTED") initialType = "SPOTTED";
    if (typeValue === "TEMPORARY_CARE") initialType = "TEMPORARY_CARE";

    return (
        <ReportForm
            initialCity={firstSearchParam(params.city) || account.preferredCity}
            initialType={initialType}
            initialSpecies={firstSearchParam(params.species)}
            initialPetName={firstSearchParam(params.petName)}
            updatesOnly={Boolean(originReport)}
            originId={originReport?.id}
        />
    );
}
