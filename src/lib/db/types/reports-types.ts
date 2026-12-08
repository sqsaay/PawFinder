import type { ReportFilterInput } from "@/lib/db/interfaces/reports";

// This union restricts report types to missing, spotted, and temporary-care reports.
// It differs from ExistingReport because it defines allowed category values.
// Example use of this type is in the report form and database schema validation, which restrict report categories to these values.
export type ReportType = "MISSING" | "SPOTTED" | "TEMPORARY_CARE";

// This union restricts report status values to active or resolved.
// It differs from ReportType because it describes lifecycle state which can change independently of the report category.
// Example use of this type is in report forms and database schema validation, which restrict report statuses to these values.
export type ReportStatus = "ACTIVE" | "RESOLVED";

// This union restricts report listing sections.
// It differs from ReportStatus because it selects public page sections which group reports by category rather than lifecycle state.
// Example use of this type is in public report listing pages, which select missing or spotted reports.
export type ReportSection = "missing" | "spotted";

// This union represents report search parameters from a URL or server record.
// It differs from ReportFilterInput because it is raw page-query input, which may contain unvalidated values.
// Example use of this type is in report listing pages, which read raw URL values before validating them as filters.
export type ReportSearchParams =
    URLSearchParams | Record<string, string | string[] | undefined>;

// This union represents report-filter parsing success or failure.
// It differs from ReportFilterInput because it includes validation outcome, which indicates whether parsing succeeded or failed.
// Example use of this type is in report listing pages, which display filter errors or apply validated filters.
export type ReportFilterParseResult =
    | { success: true; filters: ReportFilterInput }
    | { success: false; message: string };
