import type {
    ApiResponse,
    PaginatedReportsData,
} from "@/lib/db/interfaces/api-responses";
import type { ExistingReport } from "@/lib/db/interfaces/reports";

// This type represents an API response containing no successful data.
// It differs from ApiResponse in usage and documents the never-data shape, which prevents successful data from being returned.
// Example use of this type is in API error response typing, which prevents successful data from being returned.
export type ApiErrorResponse = ApiResponse<never>;

// This type represents an API response containing paginated report data.
// It differs from ReportResponse because it carries a report collection and pagination, which describe a paginated listing rather than a single report.
// Example use of this type is in paginated public report listings, which return a report collection with pagination.
export type PaginatedReportsResponse = ApiResponse<PaginatedReportsData>;

// This type represents an API response containing one existing report.
// It differs from PaginatedReportsResponse because it contains a single record, which represents one report rather than a paginated listing.
// Example use of this type is in report create, update, and detail API responses, which return one existing report.
export type ReportResponse = ApiResponse<ExistingReport>;
