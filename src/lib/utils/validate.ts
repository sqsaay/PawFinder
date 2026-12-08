/* Shared non-Zod validation utilities. */
import bcrypt from "bcryptjs";
import {
    newAccountSchema,
    loginAccountSchema,
    profileUpdateSchema,
    updateAccountSchema,
} from "@/lib/db/models/schemas/accounts-schemas";
import { newConversationSchema } from "@/lib/db/models/schemas/conversations-schemas";
import { newMessageSchema } from "@/lib/db/models/schemas/messages-schemas";
import { newPhotoSchema } from "@/lib/db/models/schemas/photos-schemas";
import { newReportSchema } from "@/lib/db/models/schemas/reports-schemas";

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

export function validateNewData<T extends keyof typeof newSchemas>(
    type: T,
    data: unknown,
): ReturnType<(typeof newSchemas)[T]["safeParse"]> {
    return newSchemas[type].safeParse(data) as ReturnType<
        (typeof newSchemas)[T]["safeParse"]
    >;
}

export async function verifyPassword(
    password: string,
    passwordHash: string,
): Promise<boolean> {
    return bcrypt.compare(password, passwordHash);
}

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
