import { auth } from "@/lib/auth/auth";
import { getAccountById } from "@/lib/db/models/accounts-models";
import type { AccountRole, ExistingAccount } from "@/types/accounts-types";
import { getErrorResponse } from "@/lib/utils/helpers";
import { isValidPositiveInteger } from "@/lib/utils/validate";

export async function getCurrentAccount(): Promise<ExistingAccount | null> {
    const session = await auth();
    if (!session?.user?.id) return null;
    if (!isValidPositiveInteger(session.user.id)) return null;
    return getAccountById(Number(session.user.id));
}

export function canManageAccounts(role: AccountRole): boolean {
    return role === "ADMIN";
}

export async function adminAccessError() {
    const account = await getCurrentAccount();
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
    const account = await getCurrentAccount();
    if (!account) throw new Error("Authentication is required.");
    if (!canManageAccounts(account.role)) {
        throw new Error("Administrator access is required.");
    }
    return account;
}
