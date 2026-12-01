import {
    getApiResponse,
    getErrorResponse,
    parseId,
    readJsonBody,
    getValidationErrorResponse,
    runAccountOperation,
    getSessionAccount,
} from "@/lib/utils/helpers";
import { getReportById } from "@/lib/db/models/reports-models";
import { validateNewData } from "@/lib/utils/validate";
import {
    getPhotosByReportId,
    createPhoto as insertPhoto,
    deletePhotoById as removePhotoById,
} from "@/lib/db/models/photos-models";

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

export async function createPhoto(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const account = await getSessionAccount();
    if (!account) {
        return getErrorResponse(
            "UNAUTHORIZED",
            "Authentication is required.",
            401,
        );
    }
    return createPhotoForAccount(request, (await params).id, account.id);
}

export async function deletePhoto(
    _request: Request,
    { params }: { params: Promise<{ id: string; photoId: string }> },
) {
    const account = await getSessionAccount();
    if (!account) {
        return getErrorResponse(
            "UNAUTHORIZED",
            "Authentication is required.",
            401,
        );
    }
    const routeParams = await params;
    return deletePhotoForAccount(
        routeParams.id,
        routeParams.photoId,
        account.id,
    );
}

export async function createPhotoForAccount(
    request: Request,
    idParam: string,
    accountId: number,
) {
    return runAccountOperation(accountId, async () => {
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
        return getApiResponse(
            201,
            "Photo metadata created successfully.",
            photo,
        );
    });
}

export async function deletePhotoForAccount(
    idParam: string,
    photoIdParam: string,
    accountId: number,
) {
    return runAccountOperation(accountId, async () => {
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
        return getApiResponse(
            200,
            "Photo metadata deleted successfully.",
            null,
        );
    });
}

export const getPhotos = getAllPhotos;
