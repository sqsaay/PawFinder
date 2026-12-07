import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import {
    getPaginatedReports,
    getReportFilterOptions,
    getReportsCount,
    ITEMS_PER_PAGE,
} from "@/lib/db/models/reports-models";
import { getCurrentAccount } from "@/lib/auth/access";
import { parseReportFilters } from "@/lib/reports/report-filters";
import type { ReportFilters, ReportSection } from "@/types/reports-types";
import PawIcon from "@/components/branding/PawIcon";
import PetIllustration from "@/components/branding/PetIllustration";
import ReportCard from "./report-card";
import ReportFiltersForm from "./report-filters-form";

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string | undefined {
    return Array.isArray(value) ? value[0] : value;
}

function getPageNumber(value: string | string[] | undefined): number {
    const page = firstValue(value);
    if (!page || !/^[1-9]\d*$/.test(page)) return 1;
    const parsed = Number(page);
    return Number.isSafeInteger(parsed) ? parsed : 1;
}

function pageHref(path: string, filters: ReportFilters, page: number): string {
    const params = new URLSearchParams();
    if (filters.city) params.set("city", filters.city);
    if (filters.species) params.set("species", filters.species);
    if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
    if (filters.dateTo) params.set("dateTo", filters.dateTo);
    if (filters.caseStatus) params.set("caseStatus", filters.caseStatus);
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    return query ? `${path}?${query}` : path;
}


export default async function PublicReportListing({
    section,
    searchParams,
}: {
    section: ReportSection;
    searchParams: Promise<SearchParams>;
}) {
    await connection();
    const params = await searchParams;
    const parsedFilters = parseReportFilters(params, section);
    let filters = parsedFilters.success ? parsedFilters.filters : { section };
    const account = await getCurrentAccount();
    const cityParam = firstValue(params.city)?.trim();
    if (
        parsedFilters.success &&
        !cityParam &&
        account?.preferredCity &&
        !filters.city
    ) {
        filters = { ...filters, city: account.preferredCity };
    }
    const page = getPageNumber(params.page);
    const pagePath = section === "missing" ? "/missing" : "/spotted";
    const caseStatusParam = firstValue(params.caseStatus);
    const [filterOptions, totalItems] = await Promise.all([
        getReportFilterOptions(section),
        parsedFilters.success
            ? getReportsCount("", filters)
            : Promise.resolve(0),
    ]);
    const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));

    if (parsedFilters.success && page > totalPages) {
        redirect(pageHref(pagePath, filters, totalPages));
    }

    const reports = parsedFilters.success
        ? await getPaginatedReports("", page, ITEMS_PER_PAGE, filters)
        : [];
    const title =
        section === "missing" ? "Missing pets" : "Spotted & in temporary care";

    return (
        <section className="space-y-8">
            <header className="max-w-3xl space-y-3">
                <p className="paw-eyebrow">
                    <PawIcon className="h-4 w-4" />
                    Community reports
                </p>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                    {title}
                </h1>
                <p className="max-w-2xl text-base leading-7 text-muted">
                    {section === "missing"
                        ? "Browse active and resolved reports for pets who have gone missing."
                        : "Browse animals who have been spotted or are currently in temporary care."}
                </p>
            </header>

            <ReportFiltersForm
                section={section}
                filters={filters}
                cities={filterOptions.cities}
                species={filterOptions.species}
                initialCaseStatus={caseStatusParam}
            />

            {!parsedFilters.success && (
                <p
                    role="alert"
                    className="rounded-2xl border border-amber-300 bg-alert-soft p-4 text-sm text-amber-950"
                >
                    {parsedFilters.message} Clear the filters and try again.
                </p>
            )}

            {parsedFilters.success && (
                <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-xl font-bold tracking-tight">
                            Recent reports
                        </h2>
                        <p
                            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-muted shadow-sm ring-1 ring-border"
                            role="status"
                        >
                            {totalItems === 0
                                ? "No reports match the selected filters."
                                : `Showing ${(page - 1) * ITEMS_PER_PAGE + 1}–${Math.min(
                                      page * ITEMS_PER_PAGE,
                                      totalItems,
                                  )} of ${totalItems} reports`}
                        </p>
                    </div>
                    {reports.length > 0 ? (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {reports.map((report) => (
                                <ReportCard key={report.id} report={report} />
                            ))}
                        </div>
                    ) : (
                        <div className="paw-panel-soft flex flex-col items-center gap-5 p-6 text-center sm:flex-row sm:p-8 sm:text-left">
                            <PetIllustration className="w-36 shrink-0" />
                            <div>
                                <h2 className="text-xl font-bold">
                                    No matching reports
                                </h2>
                                <p className="mt-2 max-w-md text-sm leading-6 text-muted">
                                    Try changing your filters, or take a look
                                    across all locations. Your next clue could
                                    be just around the corner.
                                </p>
                                <Link
                                    href={pagePath}
                                    className="paw-button-primary mt-4 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                                >
                                    Clear filters
                                </Link>
                            </div>
                        </div>
                    )}
                    {totalPages > 1 && (
                        <nav
                            aria-label="Report pages"
                            className="flex items-center justify-between gap-4"
                        >
                            {page > 1 ? (
                                <Link
                                    href={pageHref(pagePath, filters, page - 1)}
                                    className="paw-button-secondary focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                                >
                                    Previous
                                </Link>
                            ) : (
                                <span />
                            )}
                            <span className="text-sm text-muted">
                                Page {page} of {totalPages}
                            </span>
                            {page < totalPages ? (
                                <Link
                                    href={pageHref(pagePath, filters, page + 1)}
                                    className="paw-button-secondary focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                                >
                                    Next
                                </Link>
                            ) : (
                                <span />
                            )}
                        </nav>
                    )}
                </>
            )}
        </section>
    );
}
