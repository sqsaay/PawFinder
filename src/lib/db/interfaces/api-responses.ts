import type { ExistingReport } from "@/lib/db/interfaces/reports";

// This interface defines a field-level API validation error.
// It identifies a field and the validation message for that field.
// It differs from ApiResponseError because it is attached to a specific field.
// Example use is when returning Zod field issues to a form.
export interface ApiFieldError {
    field: string;
    message: string;
}

// This interface defines a single application API error.
// It contains an application code, user-facing message, and optional field errors.
// It differs from ApiFieldError because it represents the overall error entry.
// Example use is when returning an unauthorized or validation response.
export interface ApiResponseError {
    code: string;
    message: string;
    fieldErrors?: ApiFieldError[];
}

// This interface defines the common API response envelope.
// It contains status, message, data, and optional errors.
// It differs from domain interfaces because it wraps every API payload.
// Example use is when returning all report, account, message, and conversation API responses.
export interface ApiResponse<TData> {
    statusCode: number;
    message: string;
    data: TData | null;
    errors: ApiResponseError[] | null;
}

// This interface defines paginated report API response data.
// It contains reports, query context, sorting, and pagination metadata.
// It differs from ApiResponse because it is the data payload inside the envelope.
// Example use is when returning public missing-pet and spotted-pet listings.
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
