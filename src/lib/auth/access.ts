import { auth } from "@/lib/auth/auth";
import { getAccountByIdAction } from "@/lib/actions/auth-account-actions";
import { AccountRole } from "@/lib/db/types/accounts-types";
import type { ExistingAccount } from "@/lib/db/interfaces/accounts";
import { getErrorResponse } from "@/lib/utils/helpers";
import { isValidPositiveInteger } from "@/lib/utils/validate";

export async function getCurrentAccount(): Promise<ExistingAccount | null> {
    const session = await auth();
    if (!session?.user?.id) return null;
    if (!isValidPositiveInteger(session.user.id)) return null;
    return getAccountByIdAction(Number(session.user.id));
}

export function canManageAccounts(role: "USER" | "ADMIN"): boolean {
    return role === "ADMIN";
}

export async function adminAccessError() {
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
    return null;
}

export async function requireAccountAdmin() {
    let account;
    try {
        account = await getCurrentAccount();
    } catch (error) {
        console.error("Account lookup failed:", error);
        throw new Error("The account could not be retrieved.");
    }
    if (!account) throw new Error("Authentication is required.");
    if (!canManageAccounts(account.role)) {
        throw new Error("Administrator access is required.");
    }
    return account;
}
