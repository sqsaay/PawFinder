import ReportForm from "@/components/reports/ReportForm";
import { getCurrentAccount } from "@/lib/auth/access";
import { notFound } from "next/navigation";
import { connection } from "next/server";

export const instant = false;

export default async function NewReportPage() {
    await connection();
    const account = await getCurrentAccount();
    if (!account) notFound();

    return <ReportForm initialCity={account.preferredCity} />;
}
