import Link from "next/link";
import { redirect } from "next/navigation";
import {
    getPaginatedReports,
    getReportFilterOptions,
    getReportsCount,
    ITEMS_PER_PAGE,
} from "@/lib/db/models/reports-models";
import { parseReportFilters } from "@/lib/reports/report-filters";
import type { ReportFilters, ReportSection } from "@/types/reports-types";
import PawIcon from "@/components/branding/PawIcon";
import { FriendlyDogBurrow } from "@/components/branding/BuddyMascots";
import {
    BuddyCornerDock,
    BuddyPillHeading,
} from "@/components/branding/CardChrome";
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
        <form action={action} method="get" className="buddy-card pt-6">
            <div className="mb-5 flex items-start gap-3 px-6 sm:px-8">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-brand shadow-sm ring-1 ring-teal-700/10">
                    <PawIcon className="h-6 w-6" />
                </span>
                <div>
                    <h2 className="text-lg font-bold text-foreground">
                        find nearby reports
                    </h2>
                    <p className="mt-1 text-sm text-muted">
                        narrow results by location, pet, status, or date.
                    </p>
                </div>
            </div>
            <div className="grid gap-4 px-6 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
                <div>
                    <label
                        htmlFor={`${section}-city`}
                        className="mb-1.5 block text-xs font-semibold tracking-wide text-muted"
                    >
                        city
                    </label>
                    <input
                        id={`${section}-city`}
                        name="city"
                        type="search"
                        list={`${section}-cities`}
                        defaultValue={filters.city ?? ""}
                        maxLength={120}
                        placeholder="all locations"
                        className="paw-field"
                    />
                    <datalist id={`${section}-cities`}>
                        {cities.map((city) => (
                            <option key={city} value={city} />
                        ))}
                    </datalist>
                    <p className="mt-1 text-xs text-muted">
                        choose a suggestion or leave blank for all locations.
                    </p>
                </div>
                <div>
                    <label
                        htmlFor={`${section}-species`}
                        className="mb-1.5 block text-xs font-semibold tracking-wide text-muted"
                    >
                        species
                    </label>
                    <select
                        id={`${section}-species`}
                        name="species"
                        defaultValue={filters.species ?? ""}
                        className="paw-field"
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
                        className="mb-1.5 block text-xs font-semibold tracking-wide text-muted"
                    >
                        case status
                    </label>
                    <select
                        id={`${section}-status`}
                        name="caseStatus"
                        defaultValue={filters.caseStatus ?? ""}
                        className="paw-field"
                    >
                        <option value="">All statuses</option>
                        <option value="ACTIVE">Active</option>
                        <option value="RESOLVED">Resolved</option>
                    </select>
                </div>
                <div>
                    <label
                        htmlFor={`${section}-date-from`}
                        className="mb-1.5 block text-xs font-semibold tracking-wide text-muted"
                    >
                        date from
                    </label>
                    <input
                        id={`${section}-date-from`}
                        name="dateFrom"
                        type="date"
                        max={filters.dateTo}
                        defaultValue={filters.dateFrom ?? ""}
                        className="paw-field"
                    />
                </div>
                <div>
                    <label
                        htmlFor={`${section}-date-to`}
                        className="mb-1.5 block text-xs font-semibold tracking-wide text-muted"
                    >
                        date to
                    </label>
                    <input
                        id={`${section}-date-to`}
                        name="dateTo"
                        type="date"
                        min={filters.dateFrom}
                        defaultValue={filters.dateTo ?? ""}
                        className="paw-field"
                    />
                </div>
            </div>
            <BuddyCornerDock
                type="submit"
                label="apply filters"
                leftSlot={
                    <Link
                        href={action}
                        className="text-xs font-semibold text-muted underline-offset-4 hover:text-foreground hover:underline"
                    >
                        clear filters
                    </Link>
                }
            />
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
    const pagePath = section === "missing" ? "/missing" : "/spotted";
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
        section === "missing" ? "missing pets" : "spotted & in care";

    return (
        <section className="space-y-8">
            <header className="max-w-3xl space-y-3 pl-4 sm:pl-6">
                <BuddyPillHeading
                    as="h1"
                    tone={section === "missing" ? "alert" : "brand"}
                >
                    {title}
                </BuddyPillHeading>
                <p className="max-w-2xl text-base leading-7 text-muted">
                    {section === "missing"
                        ? "browse active and resolved reports for pets who have gone missing."
                        : "browse animals who have been spotted or are currently in temporary care."}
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
                    className="rounded-2xl border border-amber-300 bg-alert-soft p-4 text-sm text-amber-950"
                >
                    {parsedFilters.message} Clear the filters and try again.
                </p>
            )}

            {parsedFilters.success && (
                <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-xl font-bold tracking-tight text-foreground">
                            recent reports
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
                        <div className="buddy-card-warm pt-7 text-center sm:text-left">
                            <div className="flex flex-col items-center gap-6 px-6 sm:flex-row sm:px-8">
                                <FriendlyDogBurrow className="h-36 w-36 shrink-0" />
                                <div>
                                    <h2 className="text-2xl font-bold text-foreground">
                                        no matching reports.
                                    </h2>
                                    <p className="mt-2 max-w-md text-sm leading-6 text-muted">
                                        try changing your filters, or take a
                                        look across all locations. your next
                                        clue could be just around the corner.
                                    </p>
                                </div>
                            </div>
                            <BuddyCornerDock
                                href={pagePath}
                                label="clear filters"
                            />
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
