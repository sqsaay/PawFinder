"use server";

import {
    getAccountById,
    getAccountByIdentifier,
} from "@/lib/db/models/accounts-models";

export async function getAccountByIdAction(id: number) {
    return getAccountById(id);
}

export async function getAccountByIdentifierAction(identifier: string) {
    return getAccountByIdentifier(identifier);
}
