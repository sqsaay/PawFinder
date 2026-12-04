// Create our own types for report categories and statuses.
// These types are used to ensure that report types and statuses are limited to the defined values.
export type ReportType = "MISSING" | "SPOTTED" | "TEMPORARY_CARE";
export type ReportStatus = "ACTIVE" | "RESOLVED";
export type ReportSection = "missing" | "spotted";

export interface ReportFilters {
    section?: ReportSection;
    city?: string;
    species?: string;
    dateFrom?: string;
    dateTo?: string;
    caseStatus?: ReportStatus;
}

export interface ReportFilterOptions {
    cities: string[];
    species: string[];
}

// This interface defines the input required to create a report.
// This interface is to be used for representing the input data needed to create a report.
// Example use would be in a function that creates a report record from user-provided data.
export interface NewReportInput {
    type: ReportType;
    caseStatus: ReportStatus;
    species: string;
    petName: string | null;
    description: string;
    identifyingCharacteristics: string | null;
    occurredAt: string;
    latitude: number;
    longitude: number;
    city: string;
}

// This interface defines a report with its ID, author ID, and creation and update timestamps.
// This interface is to be used for representing a complete report record, including its ID, author ID, and timestamps.
// Example use would be in a function that retrieves a complete report record from the database.
export interface ExistingReport extends NewReportInput {
    id: number;
    authorId: number;
    createdAt: string;
    updatedAt: string;
}
