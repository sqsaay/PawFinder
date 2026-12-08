import { notFound } from "next/navigation";
import { connection } from "next/server";
import ReportForm from "@/components/reports/ReportForm";
import { getCurrentAccount } from "@/lib/auth/access";
import { getReportAction } from "@/lib/actions/reports-actions";
import type { EditReportPageProps } from "@/lib/db/interfaces/pages";

export const instant = false;

export default async function EditReportPage({ params }: EditReportPageProps) {
    await connection();
    const account = await getCurrentAccount();
    if (!account) notFound();

    const { id: idParam } = await params;
    if (!/^[1-9]\d*$/.test(idParam)) notFound();

    const id = Number(idParam);
    if (!Number.isSafeInteger(id)) notFound();

    const report = await getReportAction(id);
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
