"use server";

import {
    getAccountById,
    getAccountByIdentifier,
} from "@/lib/db/models/accounts-models";

// Retrieve an account by ID.
// This action is used during authentication to look up an account by its ID.
// Example use is to retrieve the account associated with an authenticated session.
export async function getAccountByIdAction(id: number) {
    try {
        return await getAccountById(id);
    } catch (error) {
        console.error("Failed to retrieve account by ID action:", error);
        throw error;
    }
}

// Retrieve an account by identifier.
// This action is used during authentication to look up an account by its identifier.
// Example use is to retrieve the account associated with a login identifier.
export async function getAccountByIdentifierAction(identifier: string) {
    try {
        return await getAccountByIdentifier(identifier);
    } catch (error) {
        console.error("Failed to retrieve account by identifier action:", error);
        throw error;
    }
}
