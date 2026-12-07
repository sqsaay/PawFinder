import { notFound } from "next/navigation";
import { connection } from "next/server";
import ReportForm from "@/components/reports/ReportForm";
import { getCurrentAccount } from "@/lib/auth/access";
import { getReportById } from "@/lib/db/models/reports-models";

export const instant = false;

type PageProps = {
    params: Promise<{ id: string }>;
};

export default async function EditReportPage({ params }: PageProps) {
    await connection();
    const account = await getCurrentAccount();
    if (!account) notFound();

    const { id: idParam } = await params;
    if (!/^[1-9]\d*$/.test(idParam)) notFound();

    const id = Number(idParam);
    if (!Number.isSafeInteger(id)) notFound();

    const report = await getReportById(id);
    if (
        !report ||
        report.authorId !== account.id ||
        (report.type !== "SPOTTED" &&
            report.caseStatus === "RESOLVED")
    ) {
        notFound();
    }

    return <ReportForm initialReport={report} />;
}
