import { notFound } from "next/navigation";
import { connection } from "next/server";
import { requireAccountAdmin } from "@/lib/auth/access";
import { getAdminAccountsAction } from "@/lib/actions/accounts-actions";
import { getAdminReportsAction } from "@/lib/actions/reports-actions";
import AdminDataSearchFilter from "@/components/admin/AdminDataSearchFilter";
import AdminAccountsTable from "@/components/admin/AdminAccountsTable";
import AdminReportsTable from "@/components/admin/AdminReportsTable";
import AdminDataPagination from "@/components/admin/AdminDataPagination";
import type { AdminPageProps } from "@/lib/db/interfaces/admin";
import type { AccountRole } from "@/lib/db/types/accounts-types";
import type { ReportType, ReportStatus } from "@/lib/db/types/reports-types";

export const instant = false;

export default async function AdminPage({
    searchParams,
}: AdminPageProps) {
    await connection();
    try {
        await requireAccountAdmin();
    } catch {
        notFound();
    }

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
        if (Number.isSafeInteger(parsedLimit) &&
            parsedLimit >= 1 &&
            parsedLimit <= 50) {
            limit = parsedLimit;
        }
    }

    let usersData = null;
    let reportsData = null;
    if (section === "users") {
        usersData = await getAdminAccountsAction({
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
    } else {
        reportsData = await getAdminReportsAction({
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
    }

    return (
        <section aria-labelledby="admin-title" className="space-y-6">
            <header className="space-y-2">
                <p className="paw-eyebrow">Administration</p>
                <h1
                    id="admin-title"
                    className="text-3xl font-bold tracking-tight sm:text-4xl"
                >
                    Admin dashboard
                </h1>
                <p className="text-muted">
                    Search and review registered users and report records.
                </p>
            </header>
            <nav
                aria-label="Admin data sections"
                className="flex gap-2 border-b border-border"
            >
                <a
                    href="/admin?section=users"
                    aria-current={section === "users" ? "page" : undefined}
                    className={section === "users"
                        ? "border-b-2 border-brand px-4 py-3 text-sm font-semibold text-brand"
                        : "border-b-2 border-transparent px-4 py-3 text-sm font-semibold text-muted"}
                >
                    Users
                </a>
                <a
                    href="/admin?section=reports"
                    aria-current={section === "reports" ? "page" : undefined}
                    className={section === "reports"
                        ? "border-b-2 border-brand px-4 py-3 text-sm font-semibold text-brand"
                        : "border-b-2 border-transparent px-4 py-3 text-sm font-semibold text-muted"}
                >
                    Reports
                </a>
            </nav>
            <AdminDataSearchFilter
                section={section}
                query={query}
                role={role}
                reportType={reportType}
                caseStatus={caseStatus}
            />
            {usersData && (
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
            )}
            {reportsData && (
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
            )}
        </section>
    );
}
