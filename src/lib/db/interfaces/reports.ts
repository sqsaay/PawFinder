import type {
    ReportSection,
    ReportStatus,
    ReportType,
} from "@/lib/db/types/reports-types";
import type { ApiFieldError } from "@/lib/db/interfaces/api-responses";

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

// This interface defines props for the owned report list component.
// It receives report records and whether the view represents resolved reports.
// It differs from DashboardStatsProps by describing report records rather than summary counts.
// Example use is when rendering open or resolved report cards on the account page.
export interface OwnedReportsListProps {
    reports: ExistingReport[];
    isResolved: boolean;
}

// This interface defines props for the report detail component.
// It receives the resolved report, updates, and signed-in ownership state.
// It differs from OwnedReportsListProps by representing one report detail view.
// Example use is when rendering the detail page for a missing report.
export interface ReportDetailsProps {
    report: ExistingReport;
    updates: ExistingReport[];
    ownsReport: boolean;
    signedIn: boolean;
}

// This interface defines the state returned by the report form action.
// It contains an overall error and field-level validation feedback.
// It differs from ProfileFormActionState because it validates and returns report mutation errors.
// Example use is when useActionState renders report create or edit feedback.
export interface ReportFormActionState {
    message: string;
    fieldErrors: ApiFieldError[];
}

// This interface defines the state returned by the report filter form action.
// It contains no persisted data because filters navigate to a query string.
// It differs from ReportFilterInput by representing submission feedback instead of filter values.
// Example use is when useActionState handles report filter navigation.
export interface ReportFilterActionState {
    message: string;
}


// This interface defines paginated report data used by administrative report tables.
// It contains report records plus page, limit, and total metadata.
// It differs from ExistingReport because it groups records with pagination.
// Example use is when admins browse or search report submissions.
export interface PaginatedReportsData {
    reports: ExistingReport[];
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
}

// This interface defines search and filter values for the administrative report table.
// It contains a text query, report type, status, page, and page-size limit.
// It differs from PaginatedReportsData because it represents incoming table controls.
// Example use is when an administrator searches reports or filters by type and status.
export interface AdminReportFilterInput {
    query: string;
    type: "ALL" | ReportType;
    caseStatus: "ALL" | ReportStatus;
    page: number;
    limit: number;
}

// This interface defines props for the administrative reports data table.
// It contains paginated report records for desktop rows and mobile cards.
// It differs from PaginatedReportsData because it describes component presentation input.
// Example use is when rendering the reports tab of the administrator dashboard.
export interface AdminReportsTableProps {
    reports: ExistingReport[];
}

// This interface defines props for administrative pagination controls.
// It contains the current section, page, limit, and total item counts.
// It differs from PaginatedAccountsData and PaginatedReportsData because it controls navigation.
// Example use is when admins move between pages in users or reports tables.
export interface AdminDataPaginationProps {
    section: "users" | "reports";
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    query: string;
    role: "ALL" | "USER" | "ADMIN";
    reportType: "ALL" | ReportType;
    caseStatus: "ALL" | ReportStatus;
}

// This interface defines props for the missing-pet listing page.
// It accepts the Next.js search parameter promise.
// It differs from SpottedPageProps only by page routing context.
// Example use is when rendering the missing report filter page.
export interface MissingPageProps {
    searchParams: Promise<
        Record<string, string | string[] | undefined>
    >;
}

// This interface defines props for the spotted-and-care listing page.
// It accepts the Next.js search parameter promise.
// It differs from MissingPageProps by targeting the spotted report section.
// Example use is when rendering the spotted report filter page.
export interface SpottedPageProps {
    searchParams: Promise<
        Record<string, string | string[] | undefined>
    >;
}

// This interface defines props for the account report status page.
// It accepts open or resolved status search parameters.
// It differs from listing page props because it represents an account activity view.
// Example use is when rendering your open or resolved reports.
export interface ReportsPageProps {
    searchParams: Promise<
        Record<string, string | string[] | undefined>
    >;
}

// This interface defines props for the new report page.
// It accepts optional report and update-prefill search parameters.
// It differs from EditReportPageProps because it creates rather than edits.
// Example use is when opening a missing report or sighting update form.
export interface NewReportPageProps {
    searchParams: Promise<
        Record<string, string | string[] | undefined>
    >;
}

// This interface defines props for the report edit page.
// It contains the report ID route parameter.
// It differs from ReportDetailsPageProps because it targets editing.
// Example use is when loading an owned report into the edit form.
export interface EditReportPageProps {
    params: Promise<{ id: string }>;
}

// This interface defines props for a public report detail page.
// It contains the report ID route parameter.
// It differs from EditReportPageProps because it provides read-only public details.
// Example use is when loading report 87 or one of its updates.
export interface ReportDetailsPageProps {
    params: Promise<{ id: string }>;
}

// This interface defines props for report admin row actions.
// It receives the report record displayed in view, edit, and delete dialogs.
// It differs from ExistingReport because it describes modal action behavior.
// Example use is when an administrator manages a report from the admin table.
export interface AdminReportActionsProps {
    report: ExistingReport;
}

// This interface defines state returned by administrator report mutations.
// It reports success and a user-facing message.
// It differs from ExistingReport because it represents mutation feedback.
// Example use is when useActionState handles admin report edit or delete forms.
export interface AdminReportActionState {
    success: boolean;
    message: string;
}

