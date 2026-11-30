import type {
    ApiFieldError,
    ApiResponse,
    ApiResponseError,
} from "@/types/api-responses-types";
import { isValidPositiveInteger } from "@/lib/utils/validate";

// Extract a string value from FormData.
export function getFormString(formData: FormData, name: string): string {
    const value = formData.get(name);
    if (typeof value !== "string") {
        return "";
    }
    return value;
}

// Format a date string for display.
export function formatDate(date: string): string {
    return new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00Z`));
}

// Build a standardized API response.
export function getApiResponse<T>(
    statusCode: number,
    message: string,
    data: T | null,
    errors: ApiResponseError[] | null = null,
) {
    const body: ApiResponse<T> = { statusCode, message, data, errors };
    return Response.json(body, { status: statusCode });
}

// Build a standardized API error response.
export function getErrorResponse(
    code: string,
    message: string,
    statusCode: number,
    fieldErrors: ApiFieldError[] = [],
) {
    const error: ApiResponseError = { code, message };
    if (fieldErrors.length > 0) {
        error.fieldErrors = fieldErrors;
    }
    return getApiResponse(statusCode, message, null, [error]);
}

// Read a JSON request body and return a standardized error response if invalid.
export async function readJsonBody(
    request: Request,
): Promise<{ data: unknown } | { response: Response }> {
    const contentType = request.headers
        .get("content-type")
        ?.split(";")[0]
        .trim()
        .toLowerCase();
    if (contentType !== "application/json") {
        return {
            response: getErrorResponse(
                "UNSUPPORTED_MEDIA_TYPE",
                "Expected application/json.",
                415,
            ),
        };
    }
    try {
        return { data: await request.json() };
    } catch (error) {
        if (!(error instanceof SyntaxError)) {
            throw error;
        }
        return {
            response: getErrorResponse("INVALID_JSON", "Invalid JSON.", 400),
        };
    }
}

// Parse a positive integer ID, returning null if invalid.
export function parseId(id: string): number | null {
    if (!isValidPositiveInteger(id)) {
        return null;
    }
    const parsedId = Number(id);
    if (!Number.isSafeInteger(parsedId) || parsedId < 1) {
        return null;
    }
    return parsedId;
}

// Build a standardized API error response from field validation errors.
export function getValidationErrorResponse(
    code: string,
    error: { issues: readonly { path: PropertyKey[]; message: string }[] },
) {
    return getErrorResponse(
        code,
        "The request data is invalid.",
        400,
        error.issues.map((issue) => ({
            field: issue.path.map(String).join("."),
            message: issue.message,
        })),
    );
}

export function protectedEndpointUnavailable() {
    return getErrorResponse(
        "AUTHENTICATION_UNAVAILABLE",
        "This endpoint is unavailable until authentication is configured.",
        503,
    );
}

export async function runAccountOperation(
    accountId: number,
    operation: () => Promise<Response>,
) {
    if (parseId(String(accountId)) === null) {
        return getErrorResponse(
            "INVALID_ACCOUNT",
            "A valid account is required.",
            400,
        );
    }
    try {
        return await operation();
    } catch (error) {
        console.error("Account operation failed:", error);
        return getErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "The operation could not be completed.",
            500,
        );
    }
}
