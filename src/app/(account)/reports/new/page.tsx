import ReportForm from "@/components/reports/ReportForm";
import { getCurrentAccount } from "@/lib/auth/access";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getReportById } from "@/lib/db/models/reports-models";

export const instant = false;

type PageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstValue(value: string | string[] | undefined): string | undefined {
    return Array.isArray(value) ? value[0] : value;
}

export default async function NewReportPage({ searchParams }: PageProps) {
    await connection();
    const account = await getCurrentAccount();
    if (!account) notFound();

    const params = await searchParams;
    const originIdValue = firstValue(params.originId);
    let originReport = null;
    if (originIdValue) {
        if (!/^[1-9]\d*$/.test(originIdValue)) notFound();
        const originId = Number(originIdValue);
        if (!Number.isSafeInteger(originId)) notFound();
        originReport = await getReportById(originId);
        if (
            !originReport ||
            originReport.type !== "MISSING" ||
            originReport.caseStatus !== "ACTIVE"
        ) {
            notFound();
        }
    }

    const typeValue = firstValue(params.type);
    const initialType =
        typeValue === "SPOTTED" || typeValue === "TEMPORARY_CARE"
            ? typeValue
            : "MISSING";

    return (
        <ReportForm
            initialCity={firstValue(params.city) || account.preferredCity}
            initialType={initialType}
            initialSpecies={firstValue(params.species)}
            initialPetName={firstValue(params.petName)}
            updatesOnly={Boolean(originReport)}
            originId={originReport?.id}
        />
    );
}
