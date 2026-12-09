import {
    getApiResponse,
    getErrorResponse,
    parseId,
    readJsonBody,
    getValidationErrorResponse,
    validateAccountId,
} from "@/lib/utils/helpers";
import { canManageAccounts, getCurrentAccount } from "@/lib/auth/access";
import { validateNewData, isDuplicateError } from "@/lib/utils/validate";
import {
    createAccount as insertAccount,
    deleteAccount as removeAccount,
    getAccountById as findAccountById,
    getAccounts as findAccounts,
    updateAccountProfile as saveProfile,
    updateAccount as replaceAccount,
} from "@/lib/db/models/accounts-models";
import { connection } from "next/server";
import { revalidatePath } from "next/cache";

// Get all accounts for administrators.
export async function getAccount() {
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
    if (!canManageAccounts(account.role)) {
        return getErrorResponse(
            "FORBIDDEN",
            "Administrator access is required.",
            403,
        );
    }
    try {
        const accounts = await findAccounts();
        return getApiResponse(200, "Accounts retrieved successfully.", accounts);
    } catch (error) {
        console.error("Failed to retrieve accounts:", error);
        return getErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "Accounts could not be retrieved.",
            500,
        );
    }
}

// Get the current authenticated account.
export async function getMe() {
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
    return getAccountByAccountId(String(account.id), account.id);
}

// Get an account by ID for administrators or the account owner.
export async function getAccountByIdRoute(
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
    const id = parseId(idParam);
    if (id === null) {
        return getErrorResponse(
            "INVALID_ACCOUNT_ID",
            "The account ID is invalid.",
            400,
        );
    }
    if (!canManageAccounts(account.role) && account.id !== id) {
        return getErrorResponse(
            "FORBIDDEN",
            "You may view only your own account.",
            403,
        );
    }
    return getAccountByAccountId(idParam, account.id);
}

// Update an account by ID for administrators or the account owner.
export async function updateAccount(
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
    const id = parseId(idParam);
    if (id === null) {
        return getErrorResponse(
            "INVALID_ACCOUNT_ID",
            "The account ID is invalid.",
            400,
        );
    }
    if (!canManageAccounts(account.role) && account.id !== id) {
        return getErrorResponse(
            "FORBIDDEN",
            "You may update only your own account.",
            403,
        );
    }
    return updateAccountByAccountId(request, idParam, account.id, account.role);
}

// Delete an account by ID for administrators or the account owner.
export async function deleteAccount(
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
    const id = parseId(idParam);
    if (id === null) {
        return getErrorResponse(
            "INVALID_ACCOUNT_ID",
            "The account ID is invalid.",
            400,
        );
    }
    if (!canManageAccounts(account.role) && account.id !== id) {
        return getErrorResponse(
            "FORBIDDEN",
            "You may delete only your own account.",
            403,
        );
    }
    return deleteAccountByAccountId(idParam, account.id);
}

// Update the current authenticated account.
export async function updateMe(request: Request) {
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
    return updateAccountByAccountId(
        request,
        String(account.id),
        account.id,
        account.role,
    );
}

// Update the profile of the current authenticated account.
export async function updateMyProfile(request: Request) {
    try {
        const account = await getCurrentAccount();
        if (!account) {
            return getErrorResponse(
                "UNAUTHORIZED",
                "Authentication is required.",
                401,
            );
        }

        const body = await readJsonBody(request);
        if ("response" in body) return body.response;
        const parsed = validateNewData("profileUpdate", body.data);
        if (!parsed.success) {
            return getValidationErrorResponse("INVALID_PROFILE", parsed.error);
        }

        return validateAccountId(account.id, async () => {
            const profile = await saveProfile(account.id, parsed.data);
            if (!profile) {
                return getErrorResponse(
                    "ACCOUNT_NOT_FOUND",
                    "No account was found with that ID.",
                    404,
                );
            }
            revalidatePath("/dashboard");
            revalidatePath("/profile");
            return getApiResponse(200, "Profile updated successfully.", {
                displayName: profile.displayName,
                preferredCity: profile.preferredCity,
            });
        });
    } catch (error) {
        console.error("Failed to update profile:", error);
        return getErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "The profile could not be updated.",
            500,
        );
    }
}

// Delete the current authenticated account.
export async function deleteMe(_request: Request) {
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
    return deleteAccountByAccountId(String(account.id), account.id);
}

// Get an account by ID after validating the requesting account's permissions.
export async function getAccountByAccountId(idParam: string, accountId: number) {
    return validateAccountId(accountId, async () => {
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
        revalidatePath("/dashboard");
        revalidatePath("/profile");
        return getApiResponse(200, "Account retrieved successfully.", account);
    });
}

// Register a new account with the default USER role.
export async function registerAccount(request: Request) {
    const body = await readJsonBody(request);
    if ("response" in body) return body.response;
    const parsed = validateNewData("account", body.data);
    if (!parsed.success) {
        return getValidationErrorResponse("INVALID_ACCOUNT", parsed.error);
    }
    try {
        const account = await insertAccount({
            ...parsed.data,
            role: "USER",
        });
        revalidatePath("/login");
        revalidatePath("/dashboard");
        return getApiResponse(201, "Account registered successfully.", account);
    } catch (error) {
        if (isDuplicateError(error)) {
            if (
                typeof error === "object" &&
                error !== null &&
                "constraint" in error &&
                String(error.constraint).toLowerCase().includes("username")
            ) {
                return getErrorResponse(
                    "DUPLICATE_USERNAME",
                    "An account already exists with that username.",
                    409,
                );
            }
            return getErrorResponse(
                "DUPLICATE_ACCOUNT",
                "An account already exists with that email.",
                409,
            );
        }
        console.error("Failed to register account:", error);
        return getErrorResponse(
            "INTERNAL_SERVER_ERROR",
            "The account could not be created.",
            500,
        );
    }
}

// Update an account by ID after validating the requesting account's permissions.
export async function updateAccountByAccountId(
    request: Request,
    idParam: string,
    accountId: number,
    accountRole: "USER" | "ADMIN",
) {
    return validateAccountId(accountId, async () => {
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
        const existing = await findAccountById(id);
        if (!existing) {
            return getErrorResponse(
                "ACCOUNT_NOT_FOUND",
                "No account was found with that ID.",
                404,
            );
        }
        if (
            !canManageAccounts(accountRole) &&
            parsed.data.role !== existing.role
        ) {
            return getErrorResponse(
                "ROLE_CHANGE_FORBIDDEN",
                "You may not change account roles.",
                403,
            );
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
            if (isDuplicateError(error)) {
                if (
                    typeof error === "object" &&
                    error !== null &&
                    "constraint" in error &&
                    String(error.constraint).toLowerCase().includes("username")
                ) {
                    return getErrorResponse(
                        "DUPLICATE_USERNAME",
                        "That username belongs to another account.",
                        409,
                    );
                }
                return getErrorResponse(
                    "DUPLICATE_ACCOUNT",
                    "That email belongs to another account.",
                    409,
                );
            }
            throw error;
        }
    });
}

// Delete an account by ID after validating the requesting account's permissions.
export async function deleteAccountByAccountId(idParam: string, accountId: number) {
    return validateAccountId(accountId, async () => {
        const id = parseId(idParam);
        if (id === null) {
            return getErrorResponse(
                "INVALID_ACCOUNT_ID",
                "The account ID is invalid.",
                400,
            );
        }
        try {
            const deleted = await removeAccount(id);
            if (!deleted) {
                return getErrorResponse(
                    "ACCOUNT_NOT_FOUND",
                    "No account was found with that ID.",
                    404,
                );
            }
            revalidatePath("/");
            revalidatePath("/dashboard");
            revalidatePath("/profile");
            return getApiResponse(200, "Account deleted successfully.", null);
        } catch (error) {
            console.error("Failed to delete account:", error);
            return getErrorResponse(
                "INTERNAL_SERVER_ERROR",
                "The account could not be deleted.",
                500,
            );
        }
    });
}
