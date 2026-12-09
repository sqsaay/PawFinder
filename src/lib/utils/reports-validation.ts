import type { ReportFilterInput } from "@/lib/db/interfaces/reports";
import type {
    ReportFilterParseResult,
    ReportSearchParams,
} from "@/lib/db/types/reports-types";

function getValue(params: ReportSearchParams, key: string): string | null {
    if (params instanceof URLSearchParams) return params.get(key);
    const record = params as Record<string, string | string[] | undefined>;
    const value = record[key];
    if (Array.isArray(value)) {
        if (value[0]) return value[0];
        return null;
    }
    if (value) return value;
    return null;
}

export function isValidReportDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return (
        !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === value
    );
}

export function parseReportFilterInput(
    params: ReportSearchParams,
    fixedSection?: NonNullable<ReportFilterInput["section"]>,
): ReportFilterParseResult {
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
    if (dateFrom && !isValidReportDate(dateFrom)) {
        return { success: false, message: "Start date must be a valid date." };
    }
    if (dateTo && !isValidReportDate(dateTo)) {
        return { success: false, message: "End date must be a valid date." };
    }
    if (dateFrom && dateTo && dateFrom > dateTo) {
        return {
            success: false,
            message: "Start date must be on or before the end date.",
        };
    }
    const caseStatusValue = getValue(params, "caseStatus");
    let caseStatus: "ACTIVE" | "RESOLVED" | undefined;
    if (!caseStatusValue) {
        if (fixedSection === "missing") {
            caseStatus = "ACTIVE";
        }
    } else if (caseStatusValue !== "ALL") {
        if (caseStatusValue !== "ACTIVE" && caseStatusValue !== "RESOLVED") {
            return { success: false, message: "Invalid case status." };
        }
        caseStatus = caseStatusValue;
    }
    const filters: ReportFilterInput = {};
    if (section) filters.section = section;
    if (city && city.toLowerCase() !== "all") filters.city = city;
    if (species) filters.species = species;
    if (dateFrom) filters.dateFrom = dateFrom;
    if (dateTo) filters.dateTo = dateTo;
    if (caseStatus) filters.caseStatus = caseStatus;
    return { success: true, filters };
}
