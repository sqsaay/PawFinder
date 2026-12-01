import {
    getApiResponse,
    getErrorResponse,
    parseId,
    protectedEndpointUnavailable,
    readJsonBody,
    getValidationErrorResponse,
    runAccountOperation,
} from "@/lib/utils/helpers";
import { validateNewData, isDuplicateError } from "@/lib/utils/validate";
import {
    createAccount as insertAccount,
    deleteAccount as removeAccount,
    getAccountById as findAccountById,
    updateAccount as replaceAccount,
} from "@/lib/db/models/accounts-models";

export const getAccount = protectedEndpointUnavailable;
export const getMe = protectedEndpointUnavailable;
export const register = protectedEndpointUnavailable;
export const login = protectedEndpointUnavailable;
export const updateAccount = protectedEndpointUnavailable;
export const deleteAccount = protectedEndpointUnavailable;

export async function getAccountByAccountId(
    idParam: string,
    accountId: number,
) {
    return runAccountOperation(accountId, async () => {
        const id = parseId(idParam);
        if (id === null) {
            return getErrorResponse(
                "INVALID_ACCOUNT_ID",
                "The account ID is invalid.",
                400,
            );
        }
        const account = await findAccountById(id);
        if (!account) {
            return getErrorResponse(
                "ACCOUNT_NOT_FOUND",
                "No account was found with that ID.",
                404,
            );
        }
        return getApiResponse(200, "Account retrieved successfully.", account);
    });
}

export async function registerAccount(request: Request) {
    const body = await readJsonBody(request);
    if ("response" in body) return body.response;
    const parsed = validateNewData("account", body.data);
    if (!parsed.success) {
        return getValidationErrorResponse("INVALID_ACCOUNT", parsed.error);
    }
    try {
        const account = await insertAccount(parsed.data);
        return getApiResponse(201, "Account created successfully.", account);
    } catch (error) {
        if (isDuplicateError(error, "accounts_email_key")) {
            return getErrorResponse(
                "DUPLICATE_ACCOUNT",
                "An account already exists with that email.",
                409,
            );
        }
        if (isDuplicateError(error, "accounts_username_key")) {
            return getErrorResponse(
                "DUPLICATE_USERNAME",
                "An account already exists with that username.",
                409,
            );
        }
        console.error("Failed to create account:", error);
        return getErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "The account could not be created.",
            500,
        );
    }
}

export async function updateAccountByAccountId(
    request: Request,
    idParam: string,
    accountId: number,
) {
    return runAccountOperation(accountId, async () => {
        const id = parseId(idParam);
        if (id === null) {
            return getErrorResponse(
                "INVALID_ACCOUNT_ID",
                "The account ID is invalid.",
                400,
            );
        }
        const body = await readJsonBody(request);
        if ("response" in body) return body.response;
        const parsed = validateNewData("updateAccount", body.data);
        if (!parsed.success) {
            return getValidationErrorResponse("INVALID_ACCOUNT", parsed.error);
        }
        try {
            const account = await replaceAccount(id, parsed.data);
            if (!account) {
                return getErrorResponse(
                    "ACCOUNT_NOT_FOUND",
                    "No account was found with that ID.",
                    404,
                );
            }
            return getApiResponse(
                200,
                "Account updated successfully.",
                account,
            );
        } catch (error) {
            if (isDuplicateError(error, "accounts_email_key")) {
                return getErrorResponse(
                    "DUPLICATE_ACCOUNT",
                    "That email belongs to another account.",
                    409,
                );
            }
            if (isDuplicateError(error, "accounts_username_key")) {
                return getErrorResponse(
                    "DUPLICATE_USERNAME",
                    "That username belongs to another account.",
                    409,
                );
            }
            throw error;
        }
    });
}

export async function deleteAccountByAccountId(
    idParam: string,
    accountId: number,
) {
    return runAccountOperation(accountId, async () => {
        const id = parseId(idParam);
        if (id === null) {
            return getErrorResponse(
                "INVALID_ACCOUNT_ID",
                "The account ID is invalid.",
                400,
            );
        }
        const deleted = await removeAccount(id);
        if (!deleted) {
            return getErrorResponse(
                "ACCOUNT_NOT_FOUND",
                "No account was found with that ID.",
                404,
            );
        }
        return getApiResponse(200, "Account deleted successfully.", null);
    });
}
