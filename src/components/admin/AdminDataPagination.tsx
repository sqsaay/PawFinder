import Link from "next/link";
import type { AdminDataPaginationProps } from "@/lib/db/interfaces/reports";

export default function AdminDataPagination({
    section,
    page,
    limit,
    totalItems,
    totalPages,
    query,
    role,
    reportType,
    caseStatus,
}: AdminDataPaginationProps) {
    const params = new URLSearchParams();
    params.set("section", section);
    if (query) params.set("query", query);
    if (role !== "ALL") params.set("role", role);
    if (reportType !== "ALL") params.set("reportType", reportType);
    if (caseStatus !== "ALL") params.set("caseStatus", caseStatus);
    params.set("limit", String(limit));

    const startItem = totalItems === 0 ? 0 : (page - 1) * limit + 1;
    const endItem = Math.min(page * limit, totalItems);

    function pageHref(targetPage: number) {
        const targetParams = new URLSearchParams(params);
        targetParams.set("page", String(targetPage));
        return `/admin?${targetParams.toString()}`;
    }

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <p className="text-muted">
                Showing {startItem}-{endItem} of {totalItems}
            </p>
            <nav aria-label="Admin table pagination" className="flex gap-2">
                {page > 1 && (
                    <Link
                        href={pageHref(page - 1)}
                        className="paw-button-secondary"
                        rel="prev"
                    >
                        Previous
                    </Link>
                )}
                <span className="grid min-h-11 place-items-center rounded-full border border-border bg-white px-4">
                    {page} / {totalPages}
                </span>
                {page < totalPages && (
                    <Link
                        href={pageHref(page + 1)}
                        className="paw-button-secondary"
                        rel="next"
                    >
                        Next
                    </Link>
                )}
            </nav>
        </div>
    );
}
