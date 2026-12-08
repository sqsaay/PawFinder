import type {
    ReportSection,
    ReportStatus,
    ReportType,
} from "@/lib/db/types/reports-types";

// This interface defines report filters submitted to report list operations.
// It contains optional location, species, status, and date fields.
// It differs from ExistingReport because it represents query input, not stored report data.
// Example use is when filtering reports by location, species, status, or date range.
export interface ReportFilterInput {
    section?: ReportSection;
    city?: string;
    species?: string;
    dateFrom?: string;
    dateTo?: string;
    caseStatus?: ReportStatus;
}

// This interface defines available report filter choices.
// It contains distinct city and species values from the database.
// It differs from ReportFilterInput because it represents selectable options.
// Example use is when populating report filter dropdowns and suggestions.
export interface ReportFilterOptions {
    cities: string[];
    species: string[];
}

// This interface defines report values submitted to create or update a report.
// It contains pending report fields after form values are converted for API use.
// It differs from ExistingReport because it omits the database ID and timestamps.
// Example use is when creating or updating a report from form values.
export interface NewReport {
    type: ReportType;
    caseStatus: ReportStatus;
    // This field links a spotted or temporary-care update to its missing origin report.
    // Missing origin reports use null.
    originReportId: number | null;
    species: string;
    petName: string | null;
    description: string;
    identifyingCharacteristics: string | null;
    occurredAt: string;
    latitude: number;
    longitude: number;
    city: string;
}

// This interface defines a persisted report returned from database or API operations.
// It includes report identity and timestamps in addition to report input fields.
// It differs from NewReport because it represents stored state with an ID.
// Example use is when rendering report cards and report detail pages.
export interface ExistingReport extends NewReport {
    id: number;
    authorId: number;
    createdAt: string;
    updatedAt: string;
}

