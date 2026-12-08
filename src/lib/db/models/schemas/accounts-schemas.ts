import { z } from "zod";

// This schema validates the data required to create a new account.
// Example use is to validate account data before inserting it into the database.
export const newAccountSchema = z.strictObject({
    email: z.string().trim().email(),
    username: z
        .string()
        .trim()
        .min(3)
        .max(30)
        .regex(
            /^[a-zA-Z0-9_]+$/,
            "Username may contain only letters, numbers, and underscores.",
        ),
    displayName: z.string().trim().min(1),
    preferredCity: z.string().trim().min(1).nullable(),
    role: z.enum(["USER", "ADMIN"]),
    password: z.string().min(8).max(128),
});

// This schema validates the data for an existing account.
// Example use is to validate account data retrieved from the database before returning it from an API.
export const existingAccountSchema = z.strictObject({
    id: z.number().int().positive(),
    email: z.string().trim().email(),
    username: z
        .string()
        .trim()
        .min(3)
        .max(30)
        .regex(/^[a-zA-Z0-9_]+$/),
    displayName: z.string().trim().min(1),
    preferredCity: z.string().trim().min(1).nullable(),
    role: z.enum(["USER", "ADMIN"]),
    createdAt: z.coerce.date().transform((date) => date.toISOString()),
});

// This schema validates the data for updating an existing account.
// Example use is to validate account data before saving changes to the database.
export const updateAccountSchema = z.strictObject({
    email: z.string().trim().email(),
    username: z
        .string()
        .trim()
        .min(3)
        .max(30)
        .regex(/^[a-zA-Z0-9_]+$/),
    displayName: z.string().trim().min(1),
    preferredCity: z.string().trim().min(1).nullable(),
    role: z.enum(["USER", "ADMIN"]),
    password: z.string().min(8).max(128).optional(),
});

// This schema validates the profile fields that can be updated for an existing account.
// Example use is to validate profile data before saving changes to the database.
export const profileUpdateSchema = z
    .strictObject({
        displayName: z.string().trim().min(1).max(255).optional(),
        preferredCity: z
            .string()
            .trim()
            .min(1)
            .max(255)
            .nullable()
            .optional(),
    })
    .refine(
        (profile) =>
            profile.displayName !== undefined ||
            profile.preferredCity !== undefined,
        "Provide at least one profile field to update.",
    );

// This schema validates the credentials required to log in to an account.
// Example use is to validate login data before checking the account's password.
export const loginAccountSchema = z.strictObject({
    identifier: z.string().trim().min(1),
    password: z.string().min(1).max(128),
});

// This schema validates an existing account together with its password hash.
// Example use is to validate account data retrieved from the database before verifying a password.
export const credentialAccountSchema = existingAccountSchema.extend({
    passwordHash: z.string().trim().min(1),
});
