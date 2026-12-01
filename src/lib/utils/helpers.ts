import type {
    ApiFieldError,
    ApiResponse,
    ApiResponseError,
} from "@/types/api-responses-types";
import { isValidPositiveInteger } from "@/lib/utils/validate";
import { auth } from "@/lib/auth/auth";

// Extract a string value from FormData.
// Example use is to retrieve a text field from a form, returning an empty string if it is missing or not a string.
export function getFormString(formData: FormData, name: string): string {
    const value = formData.get(name);
    if (typeof value !== "string") {
        return "";
    }
    return value;
}

// Format a date string for display.
// Example use is to display a date in a human-readable format in the UI.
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
// Example use is to return a consistent JSON response with a status code, message, data, and optional errors.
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
// Example use is to return a consistent JSON response for an error, with optional field validation errors.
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
// Example use is to parse a request body before validating it against a schema.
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
// Example use is to convert a route parameter into a number before querying the database.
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
// Example use is to return field-specific errors when request data fails schema validation.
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

// Return a standardized error response indicating that the endpoint is unavailable until authentication is configured.
// Example use is to return a 503 response when authentication is not configured.
export function protectedEndpointUnavailable() {
    return getErrorResponse(
        "AUTHENTICATION_UNAVAILABLE",
        "This endpoint is unavailable until authentication is configured.",
        503,
    );
}

// Validate the account ID, run the operation, and return a standardized error response if it fails.
// Example use is to validate an account ID before running an operation and return a 500 response if it fails.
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

// Get the authenticated session account, returning null if no user is signed in or the account ID is invalid.
// Example use is to retrieve the current user's account details before running an account operation.
export async function getSessionAccount() {
    const session = await auth();
    if (!session?.user) return null;
    const id = parseId(String(session.user.id));
    if (id === null) return null;
    return {
        ...session.user,
        id,
    };
}
