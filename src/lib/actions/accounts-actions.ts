"use server";

import {
    createAccount,
    deleteAccount,
    getAccountByEmail,
    getAccountById,
    updateAccount,
    getAccountByIdentifier,
} from "@/lib/db/models/accounts-models";
import { validateNewData, verifyPassword } from "@/lib/utils/validate";
import type {
    LoginAccountInput,
    NewAccountInput,
    UpdateAccountInput,
} from "@/types/accounts-types";

export async function getAccountAction(id: number) {
    return getAccountById(id);
}

export async function getAccountByEmailAction(email: string) {
    return getAccountByEmail(email);
}

export async function createAccountAction(account: NewAccountInput) {
    return createAccount(account);
}

export async function updateAccountAction(
    id: number,
    account: UpdateAccountInput,
) {
    return updateAccount(id, account);
}

export async function deleteAccountAction(id: number) {
    return deleteAccount(id);
}

export async function verifyAccountCredentialsAction(login: LoginAccountInput) {
    const parsed = validateNewData("loginAccount", login);
    if (!parsed.success) return null;
    const account = await getAccountByIdentifier(parsed.data.identifier);
    if (!account) return null;
    const passwordMatches = await verifyPassword(
        parsed.data.password,
        account.passwordHash,
    );
    if (!passwordMatches) return null;
    return {
        id: account.id,
        email: account.email,
        username: account.username,
        displayName: account.displayName,
        preferredCity: account.preferredCity,
        role: account.role,
        createdAt: account.createdAt,
    };
}
