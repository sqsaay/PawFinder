import Link from "next/link";
import {
    getPaginatedReports,
    getReportFilterOptions,
    getReportsCount,
    ITEMS_PER_PAGE,
} from "@/lib/db/models/reports-models";
import { parseReportFilters } from "@/lib/reports/report-filters";
import type { ReportFilters, ReportSection } from "@/types/reports-types";
import ReportCard from "./report-card";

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

function ReportFiltersForm({
    section,
    filters,
    cities,
    species,
}: {
    section: ReportSection;
    filters: ReportFilters;
    cities: string[];
    species: string[];
}) {
    const action = section === "missing" ? "/missing" : "/spotted";

    return (
        <form
            action={action}
            method="get"
            className="rounded-2xl border border-border bg-surface p-5 shadow-sm"
        >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                    <label
                        htmlFor={`${section}-city`}
                        className="mb-1.5 block text-sm font-semibold"
                    >
                        City
                    </label>
                    <input
                        id={`${section}-city`}
                        name="city"
                        type="search"
                        list={`${section}-cities`}
                        defaultValue={filters.city ?? ""}
                        maxLength={120}
                        placeholder="All locations"
                        className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-brand"
                    />
                    <datalist id={`${section}-cities`}>
                        {cities.map((city) => (
                            <option key={city} value={city} />
                        ))}
                    </datalist>
                    <p className="mt-1 text-xs text-muted">
                        Choose a suggestion or leave blank for all locations.
                    </p>
                </div>
                <div>
                    <label
                        htmlFor={`${section}-species`}
                        className="mb-1.5 block text-sm font-semibold"
                    >
                        Species
                    </label>
                    <select
                        id={`${section}-species`}
                        name="species"
                        defaultValue={filters.species ?? ""}
                        className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-brand"
                    >
                        <option value="">All species</option>
                        {species.map((value) => (
                            <option key={value} value={value}>
                                {value}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label
                        htmlFor={`${section}-status`}
                        className="mb-1.5 block text-sm font-semibold"
                    >
                        Case status
                    </label>
                    <select
                        id={`${section}-status`}
                        name="caseStatus"
                        defaultValue={filters.caseStatus ?? ""}
                        className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-brand"
                    >
                        <option value="">All statuses</option>
                        <option value="ACTIVE">Active</option>
                        <option value="RESOLVED">Resolved</option>
                    </select>
                </div>
                <div>
                    <label
                        htmlFor={`${section}-date-from`}
                        className="mb-1.5 block text-sm font-semibold"
                    >
                        Date from
                    </label>
                    <input
                        id={`${section}-date-from`}
                        name="dateFrom"
                        type="date"
                        max={filters.dateTo}
                        defaultValue={filters.dateFrom ?? ""}
                        className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-brand"
                    />
                </div>
                <div>
                    <label
                        htmlFor={`${section}-date-to`}
                        className="mb-1.5 block text-sm font-semibold"
                    >
                        Date to
                    </label>
                    <input
                        id={`${section}-date-to`}
                        name="dateTo"
                        type="date"
                        min={filters.dateFrom}
                        defaultValue={filters.dateTo ?? ""}
                        className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-brand"
                    />
                </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                    type="submit"
                    className="min-h-11 rounded-lg bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                    Apply filters
                </button>
                <Link
                    href={action}
                    className="inline-flex min-h-11 items-center rounded-lg px-4 py-2 text-sm font-semibold text-brand underline underline-offset-4 hover:text-teal-900 focus-visible:ring-2 focus-visible:ring-brand"
                >
                    Clear filters
                </Link>
            </div>
        </form>
    );
}

export default async function PublicReportListing({
    section,
    searchParams,
}: {
    section: ReportSection;
    searchParams: Promise<SearchParams>;
}) {
    const params = await searchParams;
    const parsedFilters = parseReportFilters(params, section);
    const filters = parsedFilters.success ? parsedFilters.filters : { section };
    const page = getPageNumber(params.page);
    const filterOptions = await getReportFilterOptions(section);
    const [reports, totalItems] = parsedFilters.success
        ? await Promise.all([
              getPaginatedReports("", page, ITEMS_PER_PAGE, filters),
              getReportsCount("", filters),
          ])
        : [[], 0];
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
    const pagePath = section === "missing" ? "/missing" : "/spotted";
    const title =
        section === "missing" ? "Missing pets" : "Spotted & in temporary care";

    return (
        <section className="space-y-8">
            <header className="space-y-3">
                <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand">
                    Community reports
                </p>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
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
            />

            {!parsedFilters.success && (
                <p
                    role="alert"
                    className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
                >
                    {parsedFilters.message} Clear the filters and try again.
                </p>
            )}

            {parsedFilters.success && (
                <>
                    <p className="text-sm text-muted" role="status">
                        {totalItems === 0
                            ? "No reports match the selected filters."
                            : `Showing ${(page - 1) * ITEMS_PER_PAGE + 1}–${Math.min(
                                  page * ITEMS_PER_PAGE,
                                  totalItems,
                              )} of ${totalItems} reports`}
                    </p>
                    {reports.length > 0 ? (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {reports.map((report) => (
                                <ReportCard key={report.id} report={report} />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-surface p-8 text-center">
                            <h2 className="text-lg font-bold">
                                No matching reports
                            </h2>
                            <p className="mt-2 text-sm text-muted">
                                Try changing your filters or view all locations.
                            </p>
                            <Link
                                href={pagePath}
                                className="mt-4 inline-flex min-h-11 items-center rounded-lg px-4 py-2 font-semibold text-brand underline underline-offset-4"
                            >
                                Clear filters
                            </Link>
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
                                    className="inline-flex min-h-11 items-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-semibold hover:bg-slate-50"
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
                                    className="inline-flex min-h-11 items-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-semibold hover:bg-slate-50"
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
