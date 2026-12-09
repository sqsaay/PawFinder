import {
    getApiResponse,
    getErrorResponse,
    parseId,
    readJsonBody,
    getValidationErrorResponse,
    validateAccountId,
} from "@/lib/utils/helpers";
import { getCurrentAccount } from "@/lib/auth/access";
import { connection } from "next/server";
import { revalidatePath } from "next/cache";
import {
    isValidPositiveInteger,
    validateNewData,
} from "@/lib/utils/validate";
import {
    getReportById as findReportById,
    getReportsCount as findReportsCount,
    getPaginatedReports as findPaginatedReports,
    getReportsByAuthor as findReportsByAuthor,
    createReport as insertReport,
    updateReportById as replaceReport,
    resolveOriginReport as resolveOrigin,
    deleteReportById as removeReport,
} from "@/lib/db/models/reports-models";
import { parseReportFilterInput } from "@/lib/utils/reports-validation";

const API_DEFAULT_LIMIT = 10;
const API_MAX_LIMIT = 100;

// Get all reports with optional search, filters, and pagination.
export async function getAllReports(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const parsedFilters = parseReportFilterInput(
            Object.fromEntries(searchParams.entries()),
        );
        if (!parsedFilters.success) {
            return getErrorResponse(
                "INVALID_FILTERS",
                parsedFilters.message ?? "Invalid filters.",
                400,
            );
        }
        const pageParam = searchParams.get("page");
        const limitParam = searchParams.get("limit");
        let page = 1;
        let limit = API_DEFAULT_LIMIT;
        if (pageParam !== null) {
            if (!isValidPositiveInteger(pageParam) || Number(pageParam) < 1) {
                return getErrorResponse(
                    "INVALID_PAGE",
                    "Page must be a positive whole number.",
                    400,
                );
            }
            page = Number(pageParam);
        }
        if (limitParam !== null) {
            if (
                !isValidPositiveInteger(limitParam) ||
                Number(limitParam) < 1 ||
                Number(limitParam) > API_MAX_LIMIT
            ) {
                return getErrorResponse(
                    "INVALID_LIMIT",
                    `Limit must be a whole number between 1 and ${API_MAX_LIMIT}.`,
                    400,
                );
            }
            limit = Number(limitParam);
        }
        const offset = (page - 1) * limit;
        if (!Number.isSafeInteger(offset)) {
            return getErrorResponse(
                "INVALID_PAGE",
                "Page number is too large.",
                400,
            );
        }
        const query = searchParams.get("query") || "";
        const [reports, totalItems] = await Promise.all([
            findPaginatedReports(query, page, limit, parsedFilters.filters),
            findReportsCount(query, parsedFilters.filters),
        ]);
        const totalPages = Math.ceil(totalItems / limit);
        let startItem = 0;
        let endItem = 0;
        if (reports.length > 0) {
            startItem = offset + 1;
            endItem = offset + reports.length;
        }
        let message = "No reports found for the requested page and search.";
        if (reports.length > 0) {
            message = "Reports retrieved successfully.";
        }
        let queryFilter: { query?: string } = {};
        if (query) {
            queryFilter = { query };
        }
        return getApiResponse(200, message, {
            reports,
            query: queryFilter,
            filters: parsedFilters.filters,
            sort: { field: "date", order: "desc" },
            pagination: {
                page,
                limit,
                totalItems,
                startItem,
                endItem,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1,
                totalReports: totalItems,
            },
        });
    } catch (error) {
        console.error("Failed to retrieve reports:", error);
        return getErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "Reports could not be retrieved.",
            500,
        );
    }
}

// Get a report by ID.
export async function getReportById(
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const id = parseId((await params).id);
        if (id === null) {
            return getErrorResponse(
                "INVALID_REPORT_ID",
                "The report ID is invalid.",
                400,
            );
        }
        const report = await findReportById(id);
        if (!report) {
            return getErrorResponse(
                "REPORT_NOT_FOUND",
                "No report was found with that ID.",
                404,
            );
        }
        return getApiResponse(200, "Report retrieved successfully.", report);
    } catch (error) {
        console.error("Failed to retrieve report:", error);
        return getErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "The report could not be retrieved.",
            500,
        );
    }
}
// Get all reports for the current authenticated account.
export async function getMyReports() {
    await connection();
    let account;
    try {
        account = await getCurrentAccount();
    } catch (error) {
        console.error("Account lookup failed:", error);
        return getErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "The account could not be retrieved.",
            500,
        );
    }
    if (!account) {
        return getErrorResponse(
            "UNAUTHORIZED",
            "Authentication is required.",
            401,
        );
    }
    const accountId = account.id;
    return validateAccountId(accountId, async () => {
        const reports = await findReportsByAuthor(accountId);
        return getApiResponse(200, "Reports retrieved successfully.", reports);
    });
}

// Create a report for the current authenticated account.
export async function createReport(request: Request) {
    await connection();
    let account;
    try {
        account = await getCurrentAccount();
    } catch (error) {
        console.error("Account lookup failed:", error);
        return getErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "The account could not be retrieved.",
            500,
        );
    }
    if (!account) {
        return getErrorResponse(
            "UNAUTHORIZED",
            "Authentication is required.",
            401,
        );
    }
    const accountId = account.id;
    return validateAccountId(accountId, async () => {
        const body = await readJsonBody(request);
        if ("response" in body) return body.response;
        let payload: unknown = body.data;
        let originId: number | undefined;
        if (payload && typeof payload === "object") {
            const data = payload as Record<string, unknown>;
            if (typeof data.originId === "number") {
                originId = data.originId;
            }
            payload = { ...data };
            delete (payload as Record<string, unknown>).originId;
            (payload as Record<string, unknown>).originReportId =
                originId ?? null;
        }
        const parsed = validateNewData("report", payload);
        if (!parsed.success)
            return getValidationErrorResponse("INVALID_REPORT", parsed.error);
        if (originId !== undefined) {
            if (!parseId(String(originId))) {
                return getErrorResponse(
                    "INVALID_REPORT_ID",
                    "The origin report ID is invalid.",
                    400,
                );
            }
            const origin = await findReportById(originId);
            if (
                !origin ||
                origin.type !== "MISSING" ||
                origin.caseStatus !== "ACTIVE"
            ) {
                return getErrorResponse(
                    "ORIGIN_REPORT_UNAVAILABLE",
                    "Updates can only be added to active missing reports.",
                    404,
                );
            }
            if (
                parsed.data.type !== "SPOTTED" &&
                parsed.data.type !== "TEMPORARY_CARE"
            ) {
                return getErrorResponse(
                    "INVALID_UPDATE_REPORT",
                    "Updates must be spotted or temporary-care reports.",
                    400,
                );
            }
        }
        const report = await insertReport(accountId, parsed.data);
        revalidatePath("/dashboard");
        revalidatePath("/reports");
        revalidatePath("/missing");
        revalidatePath("/spotted");
        return getApiResponse(201, "Report created successfully.", report);
    });
}

// Update a report belonging to the current authenticated account.
export async function updateReport(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    await connection();
    let account;
    try {
        account = await getCurrentAccount();
    } catch (error) {
        console.error("Account lookup failed:", error);
        return getErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "The account could not be retrieved.",
            500,
        );
    }
    if (!account) {
        return getErrorResponse(
            "UNAUTHORIZED",
            "Authentication is required.",
            401,
        );
    }
    const idParam = (await params).id;
    const accountId = account.id;
    return validateAccountId(accountId, async () => {
        const id = parseId(idParam);
        if (id === null)
            return getErrorResponse(
                "INVALID_REPORT_ID",
                "The report ID is invalid.",
                400,
            );
        const body = await readJsonBody(request);
        if ("response" in body) return body.response;
        const parsed = validateNewData("report", body.data);
        if (!parsed.success)
            return getValidationErrorResponse("INVALID_REPORT", parsed.error);
        const existing = await findReportById(id);
        if (existing && existing.authorId !== accountId) {
            return getErrorResponse(
                "REPORT_NOT_FOUND",
                "No owned report was found with that ID.",
                404,
            );
        }
        if (!existing)
            return getErrorResponse(
                "REPORT_NOT_FOUND",
                "No owned report was found with that ID.",
                404,
            );
        if (existing.authorId !== accountId) {
            return getErrorResponse(
                "REPORT_NOT_FOUND",
                "No owned report was found with that ID.",
                404,
            );
        }
        if (existing.type !== "SPOTTED" && existing.caseStatus === "RESOLVED") {
            return getErrorResponse(
                "REPORT_RESOLVED",
                "Resolved reports cannot be edited or deleted.",
                409,
            );
        }
        if (existing.type !== "MISSING" && parsed.data.type === "MISSING") {
            return getErrorResponse(
                "INVALID_UPDATE_REPORT",
                "Sighting and temporary-care reports cannot become missing reports.",
                400,
            );
        }
        if (
            existing.type === "MISSING" &&
            parsed.data.type !== "MISSING" &&
            parsed.data.caseStatus !== "RESOLVED"
        ) {
            return getErrorResponse(
                "INVALID_REPORT_TYPE",
                "A missing origin report cannot be changed into an update report.",
                400,
            );
        }
        let report;
        if (parsed.data.caseStatus === "RESOLVED") {
            if (existing.type === "MISSING") {
                report = await resolveOrigin(id, accountId);
            } else {
                report = await replaceReport(id, accountId, parsed.data);
            }
        } else {
            report = await replaceReport(id, accountId, parsed.data);
        }
        if (!report)
            return getErrorResponse(
                "REPORT_NOT_FOUND",
                "No owned report was found with that ID.",
                404,
            );
        revalidatePath(`/reports/${id}`);
        revalidatePath("/dashboard");
        revalidatePath("/reports");
        revalidatePath("/missing");
        revalidatePath("/spotted");
        return getApiResponse(200, "Report updated successfully.", report);
    });
}

// Delete a report belonging to the current authenticated account.
export async function deleteReport(
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    await connection();
    let account;
    try {
        account = await getCurrentAccount();
    } catch (error) {
        console.error("Account lookup failed:", error);
        return getErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "The account could not be retrieved.",
            500,
        );
    }
    if (!account) {
        return getErrorResponse(
            "UNAUTHORIZED",
            "Authentication is required.",
            401,
        );
    }
    const idParam = (await params).id;
    const accountId = account.id;
    return validateAccountId(accountId, async () => {
        const id = parseId(idParam);
        if (id === null)
            return getErrorResponse(
                "INVALID_REPORT_ID",
                "The report ID is invalid.",
                400,
            );
        const existing = await findReportById(id);
        if (existing && existing.authorId !== accountId) {
            return getErrorResponse(
                "REPORT_NOT_FOUND",
                "No owned report was found with that ID.",
                404,
            );
        }
        if (
            existing &&
            existing.type !== "SPOTTED" &&
            existing.caseStatus === "RESOLVED"
        ) {
            return getErrorResponse(
                "REPORT_RESOLVED",
                "Resolved reports cannot be deleted.",
                409,
            );
        }
        const deleted = await removeReport(id, accountId);
        if (!deleted)
            return getErrorResponse(
                "REPORT_NOT_FOUND",
                "No owned report was found with that ID.",
                404,
            );
        revalidatePath("/dashboard");
        revalidatePath("/reports");
        revalidatePath("/missing");
        revalidatePath("/spotted");
        revalidatePath(`/reports/${id}`);
        return getApiResponse(200, "Report deleted successfully.", null);
    });
}
