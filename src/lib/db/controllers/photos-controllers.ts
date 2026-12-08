import {
    getApiResponse,
    getErrorResponse,
    parseId,
    readJsonBody,
    getValidationErrorResponse,
    validateAccountId,
} from "@/lib/utils/helpers";
import { getCurrentAccount } from "@/lib/auth/access";
import { getReportById } from "@/lib/db/models/reports-models";
import { validateNewData } from "@/lib/utils/validate";
import { connection } from "next/server";
import { revalidatePath } from "next/cache";
import {
    getPhotosByReportId,
    createPhoto as insertPhoto,
    deletePhotoById as removePhotoById,
} from "@/lib/db/models/photos-models";

// Get all photos for a report.
export async function getAllPhotos(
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
        const report = await getReportById(id);
        if (!report) {
            return getErrorResponse(
                "REPORT_NOT_FOUND",
                "No report was found with that ID.",
                404,
            );
        }
        const photos = await getPhotosByReportId(id);
        return getApiResponse(200, "Photos retrieved successfully.", photos);
    } catch (error) {
        console.error("Failed to retrieve photos:", error);
        return getErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "Photos could not be retrieved.",
            500,
        );
    }
}

// Create a photo for a report belonging to the current authenticated account.
export async function createPhoto(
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
        const parsed = validateNewData("photo", body.data);
        if (!parsed.success)
            return getValidationErrorResponse("INVALID_PHOTO", parsed.error);
        const photo = await insertPhoto(id, accountId, parsed.data);
        if (!photo)
            return getErrorResponse(
                "REPORT_NOT_FOUND",
                "No owned report was found with that ID.",
                404,
            );
        revalidatePath(`/reports/${id}`);
        return getApiResponse(
            201,
            "Photo metadata created successfully.",
            photo,
        );
    });
}

// Delete a photo from a report belonging to the current authenticated account.
export async function deletePhoto(
    _request: Request,
    { params }: { params: Promise<{ id: string; photoId: string }> },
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
    const { id: idParam, photoId: photoIdParam } = await params;
    const accountId = account.id;
    return validateAccountId(accountId, async () => {
        const id = parseId(idParam);
        const photoId = parseId(photoIdParam);
        if (id === null || photoId === null)
            return getErrorResponse(
                "INVALID_ID",
                "The report or photo ID is invalid.",
                400,
            );
        const deleted = await removePhotoById(photoId, id, accountId);
        if (!deleted)
            return getErrorResponse(
                "PHOTO_NOT_FOUND",
                "No photo was found on an owned report.",
                404,
            );
        revalidatePath(`/reports/${id}`);
        return getApiResponse(
            200,
            "Photo metadata deleted successfully.",
            null,
        );
    });
}
