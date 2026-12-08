import Link from "next/link";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import {
    getPublicReportFilterOptionsAction,
    getPublicReportsAction,
    getPublicReportsCountAction,
} from "@/lib/actions/reports-actions";
import { getCurrentAccount } from "@/lib/auth/access";
import { parseReportFilterInput } from "@/lib/utils/reports-validation";
import {
    getReportPageHref,
    getReportPageNumber,
} from "@/lib/utils/reports-helpers";
import { firstSearchParam } from "@/lib/utils/helpers";
import type {
    ExistingReport,
    ReportFilterInput,
} from "@/lib/db/interfaces/reports";
import type { ReportSearchParams } from "@/lib/db/types/reports-types";
import PawIcon from "@/components/branding/PawIcon";
import PetIllustration from "@/components/branding/PetIllustration";
import ReportCard from "./ReportCard";
import ReportFiltersForm from "@/components/search/ReportFiltersForm";

const ITEMS_PER_PAGE = 6;

export default async function PublicReportListing({
    section,
    searchParams,
}: {
    section: "missing" | "spotted";
    searchParams: Promise<ReportSearchParams>;
}) {
    await connection();
    const params = await searchParams;
    const parsedFilters = parseReportFilterInput(params, section);
    let filters: ReportFilterInput = { section };
    if (parsedFilters.success && parsedFilters.filters) {
        filters = parsedFilters.filters;
    }

    const account = await getCurrentAccount();
    const cityParam = firstSearchParam(
        params instanceof URLSearchParams
            ? params.get("city") ?? undefined
            : params.city,
    )?.trim();
    if (
        parsedFilters.success &&
        !cityParam &&
        account?.preferredCity &&
        !filters.city
    ) {
        filters = { ...filters, city: account.preferredCity };
    }

    const page = getReportPageNumber(
        params instanceof URLSearchParams
            ? params.get("page") ?? undefined
            : params.page,
    );
    let pagePath = "/spotted";
    if (section === "missing") pagePath = "/missing";
    const caseStatusParam = firstSearchParam(
        params instanceof URLSearchParams
            ? params.get("caseStatus") ?? undefined
            : params.caseStatus,
    );

    let totalItemsPromise = Promise.resolve(0);
    if (parsedFilters.success) {
        totalItemsPromise = getPublicReportsCountAction(filters);
    }
    const [filterOptions, totalItems] = await Promise.all([
        getPublicReportFilterOptionsAction(section),
        totalItemsPromise,
    ]);
    const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
    if (parsedFilters.success && page > totalPages) {
        redirect(getReportPageHref(pagePath, filters, totalPages));
    }

    let reports: ExistingReport[] = [];
    if (parsedFilters.success) {
        reports = await getPublicReportsAction(
            page,
            ITEMS_PER_PAGE,
            filters,
        );
    }

    let title = "Spotted & in temporary care";
    if (section === "missing") title = "Missing pets";
    let description =
        "Browse animals who have been spotted or are currently in temporary care.";
    if (section === "missing") {
        description =
            "Browse active and resolved reports for pets who have gone missing.";
    }

    let filterError: ReactNode = null;
    if (!parsedFilters.success) {
        filterError = (
            <p
                role="alert"
                className="rounded-2xl border border-amber-300 bg-alert-soft p-4 text-sm text-amber-950"
            >
                {parsedFilters.message ?? "Invalid filters."} Clear the filters and try again.
            </p>
        );
    }

    let countText = "No reports match the selected filters.";
    if (totalItems > 0) {
        const startItem = (page - 1) * ITEMS_PER_PAGE + 1;
        const endItem = Math.min(page * ITEMS_PER_PAGE, totalItems);
        countText = `Showing ${startItem}–${endItem} of ${totalItems} reports`;
    }

    let reportsContent: ReactNode = null;
    if (parsedFilters.success) {
        let cards: ReactNode = (
            <div className="paw-panel-soft flex flex-col items-center gap-5 p-6 text-center sm:flex-row sm:p-8 sm:text-left">
                <PetIllustration className="w-36 shrink-0" />
                <div>
                    <h2 className="text-xl font-bold">No matching reports</h2>
                    <p className="mt-2 max-w-md text-sm leading-6 text-muted">
                        Try changing your filters, or take a look across all locations.
                        Your next clue could be just around the corner.
                    </p>
                    <Link
                        href={pagePath}
                        className="paw-button-primary mt-4 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    >
                        Clear filters
                    </Link>
                </div>
            </div>
        );
        if (reports.length > 0) {
            cards = (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {reports.map((report) => (
                        <ReportCard key={report.id} report={report} />
                    ))}
                </div>
            );
        }

        let previousPage: ReactNode = <span />;
        if (page > 1) {
            previousPage = (
                <Link
                    href={getReportPageHref(pagePath, filters, page - 1)}
                    className="paw-button-secondary focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                    Previous
                </Link>
            );
        }
        let nextPage: ReactNode = <span />;
        if (page < totalPages) {
            nextPage = (
                <Link
                    href={getReportPageHref(pagePath, filters, page + 1)}
                    className="paw-button-secondary focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                    Next
                </Link>
            );
        }

        let pagination: ReactNode = null;
        if (totalPages > 1) {
            pagination = (
                <nav
                    aria-label="Report pages"
                    className="flex items-center justify-between gap-4"
                >
                    {previousPage}
                    <span className="text-sm text-muted">
                        Page {page} of {totalPages}
                    </span>
                    {nextPage}
                </nav>
            );
        }

        reportsContent = (
            <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-bold tracking-tight">
                        Recent reports
                    </h2>
                    <p
                        className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-muted shadow-sm ring-1 ring-border"
                        role="status"
                    >
                        {countText}
                    </p>
                </div>
                {cards}
                {pagination}
            </>
        );
    }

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
                    {description}
                </p>
            </header>
            <ReportFiltersForm
                section={section}
                filters={filters}
                cities={filterOptions.cities}
                species={filterOptions.species}
                initialCaseStatus={caseStatusParam}
            />
            {filterError}
            {reportsContent}
        </section>
    );
}
