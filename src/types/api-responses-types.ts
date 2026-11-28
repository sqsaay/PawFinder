// This interface defines a field-level validation error with the field name and error message.
// This interface is to be used for representing a validation error associated with a specific field.
// Example use would be in an API response that reports validation errors for individual fields.
export interface ApiFieldError {
    field: string;
    message: string;
}

// This interface defines an API response error with a code, message, and optional field-level validation errors.
// This interface is to be used for representing an error returned by an API endpoint.
// Example use would be in an API response that reports an error with optional field-level validation details.
export interface ApiResponseError {
    code: string;
    message: string;
    fieldErrors?: ApiFieldError[];
}

// This interface defines a generic API response with a status code, message, data, and optional errors.
// This interface is to be used for representing the consistent response structure returned by API endpoints.
// Example use would be in a function that returns a typed API response containing data or errors.
export interface ApiResponse<TData> {
    statusCode: number;
    message: string;
    data: TData | null;
    errors: ApiResponseError[] | null;
}

// This interface defines paginated report data with query, sort, and pagination details.
// This interface is to be used for representing the data returned by a paginated reports API endpoint.
// Example use would be in a function that returns a typed API response containing paginated reports.
export interface PaginatedReportsData {
    reports: ExistingReport[];
    query: { query?: string };
    sort: { field: "date"; order: "desc" };
    pagination: {
        page: number;
        limit: number;
        totalItems: number;
        startItem: number;
        endItem: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
        totalReports: number;
    };
}

// This type defines an API error response with no data.
// This type is to be used for representing an API response that contains errors and no data.
// Example use would be in a function that returns a typed API error response.
export type ApiErrorResponse = ApiResponse<never>;
// This type defines an API response containing paginated report data.
// This type is to be used for representing the response from a paginated reports API endpoint.
// Example use would be in a function that returns a typed API response containing paginated reports.
export type PaginatedReportsResponse = ApiResponse<PaginatedReportsData>;
// This type defines an API response containing a report.
// This type is to be used for representing the response from a report API endpoint.
// Example use would be in a function that returns a typed API response containing a report.
export type ReportResponse = ApiResponse<ExistingReport>;
import type { ExistingReport } from "@/types/reports-types";
