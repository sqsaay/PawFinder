import type {
    ReportFilters,
    ReportSection,
    ReportStatus,
} from "@/types/reports-types";

type SearchParams =
    URLSearchParams | Record<string, string | string[] | undefined>;

type ParseResult =
    | { success: true; filters: ReportFilters }
    | { success: false; message: string };

function getValue(params: SearchParams, key: string): string | null {
    if (params instanceof URLSearchParams) return params.get(key);
    const value = params[key];
    return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}

function isDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return (
        !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === value
    );
}

export function parseReportFilters(
    params: SearchParams,
    fixedSection?: ReportSection,
): ParseResult {
    const sectionValue = getValue(params, "section");
    let section = fixedSection;
    if (!fixedSection && sectionValue) {
        if (sectionValue !== "missing" && sectionValue !== "spotted") {
            return { success: false, message: "Invalid report section." };
        }
        section = sectionValue;
    }

    const city = getValue(params, "city")?.trim() ?? "";
    if (city.length > 120) {
        return {
            success: false,
            message: "City must be 120 characters or fewer.",
        };
    }

    const species = getValue(params, "species")?.trim() ?? "";
    if (species.length > 80) {
        return {
            success: false,
            message: "Species must be 80 characters or fewer.",
        };
    }

    const dateFrom = getValue(params, "dateFrom") ?? "";
    const dateTo = getValue(params, "dateTo") ?? "";
    if (dateFrom && !isDate(dateFrom)) {
        return { success: false, message: "Start date must be a valid date." };
    }
    if (dateTo && !isDate(dateTo)) {
        return { success: false, message: "End date must be a valid date." };
    }
    if (dateFrom && dateTo && dateFrom > dateTo) {
        return {
            success: false,
            message: "Start date must be on or before the end date.",
        };
    }

    const caseStatusValue = getValue(params, "caseStatus");
    let caseStatus: ReportStatus | undefined;
    if (!caseStatusValue) {
        caseStatus = "ACTIVE";
    } else if (caseStatusValue !== "ALL") {
        if (caseStatusValue !== "ACTIVE" && caseStatusValue !== "RESOLVED") {
            return { success: false, message: "Invalid case status." };
        }
        caseStatus = caseStatusValue;
    }

    const filters: ReportFilters = {};
    if (section) filters.section = section;
    if (city && city.toLowerCase() !== "all") filters.city = city;
    if (species) filters.species = species;
    if (dateFrom) filters.dateFrom = dateFrom;
    if (dateTo) filters.dateTo = dateTo;
    if (caseStatus) filters.caseStatus = caseStatus;

    return { success: true, filters };
}
