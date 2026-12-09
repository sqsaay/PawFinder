import type { ReportFilterInput } from "@/lib/db/interfaces/reports";

export function getReportPageNumber(
    value: string | string[] | undefined,
): number {
    if (!value) return 1;
    let pageValue = "";
    if (Array.isArray(value)) {
        if (value[0]) pageValue = value[0];
    } else {
        pageValue = value;
    }
    if (!/^[1-9]\d*$/.test(pageValue)) return 1;
    const parsed = Number(pageValue);
    if (Number.isSafeInteger(parsed)) return parsed;
    return 1;
}

export function getReportPageHref(
    path: string,
    filters: ReportFilterInput,
    page: number,
): string {
    const params = new URLSearchParams();
    if (filters.city) params.set("city", filters.city);
    if (filters.species) params.set("species", filters.species);
    if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
    if (filters.dateTo) params.set("dateTo", filters.dateTo);
    if (filters.caseStatus) params.set("caseStatus", filters.caseStatus);
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    if (query) return `${path}?${query}`;
    return path;
}
