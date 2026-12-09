import { getAdminAccountsAction } from "@/lib/actions/accounts-actions";
import { getAdminReportsAction } from "@/lib/actions/reports-actions";
import { canManageAccounts, getCurrentAccount } from "@/lib/auth/access";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import type { AdminPageProps } from "@/lib/db/interfaces/admin";
import type { AccountRole } from "@/lib/db/types/accounts-types";
import type { ReportStatus, ReportType } from "@/lib/db/types/reports-types";
import AdminAccountsTable from "./AdminAccountsTable";
import AdminReportsTable from "./AdminReportsTable";
import AdminDataPagination from "./AdminDataPagination";
import AdminDataSearchFilter from "./AdminDataSearchFilter";
import SectionLoading from "@/components/ui/SectionLoading";
import Link from "next/link";

async function AdminRecords({
    section,
    query,
    role,
    reportType,
    caseStatus,
    page,
    limit,
}: {
    section: "users" | "reports";
    query: string;
    role: "ALL" | AccountRole;
    reportType: "ALL" | ReportType;
    caseStatus: "ALL" | ReportStatus;
    page: number;
    limit: number;
}) {
    if (section === "users") {
        let usersData = await getAdminAccountsAction({
            query,
            role,
            page,
            limit,
        });
        if (page > usersData.totalPages) {
            page = usersData.totalPages;
            usersData = await getAdminAccountsAction({
                query,
                role,
                page,
                limit,
            });
        }
        return (
            <>
                <AdminAccountsTable accounts={usersData.accounts} />
                <AdminDataPagination
                    section="users"
                    page={usersData.page}
                    limit={usersData.limit}
                    totalItems={usersData.totalItems}
                    totalPages={usersData.totalPages}
                    query={query}
                    role={role}
                    reportType={reportType}
                    caseStatus={caseStatus}
                />
            </>
        );
    }

    let reportsData = await getAdminReportsAction({
        query,
        type: reportType,
        caseStatus,
        page,
        limit,
    });
    if (page > reportsData.totalPages) {
        page = reportsData.totalPages;
        reportsData = await getAdminReportsAction({
            query,
            type: reportType,
            caseStatus,
            page,
            limit,
        });
    }
    return (
        <>
            <AdminReportsTable reports={reportsData.reports} />
            <AdminDataPagination
                section="reports"
                page={reportsData.page}
                limit={reportsData.limit}
                totalItems={reportsData.totalItems}
                totalPages={reportsData.totalPages}
                query={query}
                role={role}
                reportType={reportType}
                caseStatus={caseStatus}
            />
        </>
    );
}

export default async function AdminDataSection({
    searchParams,
}: AdminPageProps) {
    await connection();
    const account = await getCurrentAccount();
    if (!account || !canManageAccounts(account.role)) notFound();

    const params = await searchParams;
    const getValue = (key: string) => {
        const value = params[key];
        if (Array.isArray(value)) return value[0];
        return value;
    };

    let section: "users" | "reports" = "users";
    if (getValue("section") === "reports") section = "reports";

    const query = getValue("query")?.trim() ?? "";
    let role: "ALL" | AccountRole = "ALL";
    if (getValue("role") === "USER") role = "USER";
    if (getValue("role") === "ADMIN") role = "ADMIN";

    let reportType: "ALL" | ReportType = "ALL";
    if (getValue("reportType") === "MISSING") reportType = "MISSING";
    if (getValue("reportType") === "SPOTTED") reportType = "SPOTTED";
    if (getValue("reportType") === "TEMPORARY_CARE") {
        reportType = "TEMPORARY_CARE";
    }

    let caseStatus: "ALL" | ReportStatus = "ALL";
    if (getValue("caseStatus") === "ACTIVE") caseStatus = "ACTIVE";
    if (getValue("caseStatus") === "RESOLVED") caseStatus = "RESOLVED";

    let page = 1;
    const pageValue = getValue("page");
    if (pageValue && /^[1-9]\d*$/.test(pageValue)) {
        const parsedPage = Number(pageValue);
        if (Number.isSafeInteger(parsedPage)) page = parsedPage;
    }

    let limit = 10;
    const limitValue = getValue("limit");
    if (limitValue && /^[1-9]\d*$/.test(limitValue)) {
        const parsedLimit = Number(limitValue);
        if (
            Number.isSafeInteger(parsedLimit) &&
            parsedLimit >= 1 &&
            parsedLimit <= 50
        ) {
            limit = parsedLimit;
        }
    }

    return (
        <>
            <nav
                aria-label="Admin data sections"
                className="flex w-fit gap-2 rounded-full border border-border bg-white/80 p-1"
            >
                <Link
                    href="/admin?section=users"
                    aria-current={section === "users" ? "page" : undefined}
                    className={
                        section === "users"
                            ? "rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-white"
                            : "rounded-full px-4 py-2 text-sm font-semibold text-muted hover:text-foreground"
                    }
                >
                    users
                </Link>
                <Link
                    href="/admin?section=reports"
                    aria-current={section === "reports" ? "page" : undefined}
                    className={
                        section === "reports"
                            ? "rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-white"
                            : "rounded-full px-4 py-2 text-sm font-semibold text-muted hover:text-foreground"
                    }
                >
                    reports
                </Link>
            </nav>
            <AdminDataSearchFilter
                section={section}
                query={query}
                role={role}
                reportType={reportType}
                caseStatus={caseStatus}
            />
            <Suspense
                fallback={<SectionLoading label="Loading admin data..." />}
            >
                <AdminRecords
                    section={section}
                    query={query}
                    role={role}
                    reportType={reportType}
                    caseStatus={caseStatus}
                    page={page}
                    limit={limit}
                />
            </Suspense>
        </>
    );
}
