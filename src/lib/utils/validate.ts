/* Shared validation utilities for all validation modules. */
import { newReportSchema } from "@/lib/db/models/schemas/reports-schemas";
import { newPhotoSchema } from "@/lib/db/models/schemas/photos-schemas";
import { newConversationSchema } from "@/lib/db/models/schemas/conversations-schemas";
import { newMessageSchema } from "@/lib/db/models/schemas/messages-schemas";
import {
    loginAccountSchema,
    newAccountSchema,
    profileUpdateSchema,
    updateAccountSchema,
} from "@/lib/db/models/schemas/accounts-schemas";
import bcrypt from "bcryptjs";

// Map each data type to its schema for validation.
// Example use is to select the appropriate schema when validating new data.
const newSchemas = {
    report: newReportSchema,
    photo: newPhotoSchema,
    conversation: newConversationSchema,
    message: newMessageSchema,
    account: newAccountSchema,
    loginAccount: loginAccountSchema,
    updateAccount: updateAccountSchema,
    profileUpdate: profileUpdateSchema,
};

// Validate new data using the schema for the specified data type.
// Example use is to validate a new report before saving it to the database.
export function validateNewData<T extends keyof typeof newSchemas>(
    type: T,
    data: unknown,
): ReturnType<(typeof newSchemas)[T]["safeParse"]> {
    return newSchemas[type].safeParse(data) as ReturnType<
        (typeof newSchemas)[T]["safeParse"]
    >;
}

// Verify a password against its bcrypt hash.
// Example use is to check a login password against the stored account password hash.
export async function verifyPassword(
    password: string,
    passwordHash: string,
): Promise<boolean> {
    return bcrypt.compare(password, passwordHash);
}

// Check whether a string represents a positive integer within the 32-bit signed integer range.
// Example use is to validate an account ID before querying the database.
export function isValidPositiveInteger(value: string): boolean {
    if (!/^\d+$/.test(value)) {
        return false;
    }

    const number = Number(value);
    if (!Number.isSafeInteger(number) || number > 2147483647) {
        return false;
    }
    return true;
}

// Check whether a database error indicates a duplicate key violation, optionally matching a specific constraint.
// Example use is to detect duplicate email or username errors when creating an account.
export function isDuplicateError(error: unknown, constraint?: string): boolean {
    if (typeof error !== "object" || error === null || !("code" in error)) {
        return false;
    }
    if (error.code !== "23505") {
        return false;
    }
    if (constraint) {
        return "constraint" in error && error.constraint === constraint;
    }
    return true;
}

// Check whether a string is a valid ISO date in YYYY-MM-DD format.
// Example use is to validate a date before saving it to the database.
export function isValidISODate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    if (Number.isNaN(date.getTime())) {
        return false;
    }

    if (date.toISOString().slice(0, 10) !== value) {
        return false;
    }

    return true;
}
