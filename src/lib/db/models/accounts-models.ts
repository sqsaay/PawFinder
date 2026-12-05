import { getDatabase } from "@/lib/db/client";
import {
    credentialAccountSchema,
    existingAccountSchema,
    newAccountSchema,
    profileUpdateSchema,
    updateAccountSchema,
} from "@/lib/db/models/schemas/accounts-schemas";
import type {
    CredentialAccount,
    ExistingAccount,
    NewAccountInput,
    ProfileUpdateInput,
    UpdateAccountInput,
} from "@/types/accounts-types";
import bcrypt from "bcryptjs";

// Retrieve an account by its ID, returning null if no account is found.
// Example use is to fetch an account by ID before returning it from an API.
export async function getAccountById(
    id: number,
): Promise<ExistingAccount | null> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT a.id, a.email, a.username, a.displayname AS "displayName",
            a.preferredcity AS "preferredCity", a.role,
            a.createdat AS "createdAt"
        FROM "Account" a
        WHERE a.id = ${id}
    `;
    if (rows.length === 0) return null;
    return existingAccountSchema.parse(rows[0]);
}

// Retrieve an account by its email, returning null if no account is found.
// Example use is to fetch an account by email before checking its password.
export async function getAccountByEmail(
    email: string,
): Promise<ExistingAccount | null> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT a.id, a.email, a.username, a.displayname AS "displayName",
            a.preferredcity AS "preferredCity", a.role,
            a.createdat AS "createdAt"
        FROM "Account" a
        WHERE lower(a.email) = lower(${email})
    `;
    if (rows.length === 0) return null;
    return existingAccountSchema.parse(rows[0]);
}

export async function getAccounts(): Promise<ExistingAccount[]> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT a.id, a.email, a.username, a.displayname AS "displayName",
            a.preferredcity AS "preferredCity", a.role,
            a.createdat AS "createdAt"
        FROM "Account" a
        ORDER BY a.createdat DESC, a.id DESC
    `;
    return existingAccountSchema.array().parse(rows);
}

// Create a new account, hashing its password before inserting it into the database.
// Example use is to create an account from validated registration data.
export async function createAccount(
    account: NewAccountInput,
): Promise<ExistingAccount> {
    const parsed = newAccountSchema.parse(account);
    const passwordHash = await bcrypt.hash(parsed.password, 12);
    const sql = getDatabase();
    const rows = await sql`
        INSERT INTO "Account" (email, username, displayname, preferredcity, role, passwordhash)
        VALUES (${parsed.email}, ${parsed.username}, ${parsed.displayName}, ${parsed.preferredCity}, ${parsed.role}, ${passwordHash})
        RETURNING id
    `;
    const created = await getAccountById(Number(rows[0].id));
    if (!created) {
        throw new Error("The created account could not be retrieved.");
    }
    return created;
}

// Update an existing account, hashing a new password if one is provided.
// Example use is to update account data from a validated profile form.
export async function updateAccount(
    id: number,
    account: UpdateAccountInput,
): Promise<ExistingAccount | null> {
    const parsed = updateAccountSchema.parse(account);
    const sql = getDatabase();
    let passwordHash: string | null = null;
    if (parsed.password) {
        passwordHash = await bcrypt.hash(parsed.password, 12);
    }
    if (passwordHash === null) {
        const rows = await sql`
            UPDATE "Account"
            SET email = ${parsed.email},
                username = ${parsed.username},
                displayname = ${parsed.displayName},
                preferredcity = ${parsed.preferredCity},
                role = ${parsed.role}
            WHERE id = ${id}
            RETURNING id
        `;
        if (rows.length === 0) return null;
        return getAccountById(id);
    }
    const rows = await sql`
        UPDATE "Account"
        SET email = ${parsed.email},
            username = ${parsed.username},
            displayname = ${parsed.displayName},
            preferredcity = ${parsed.preferredCity},
            role = ${parsed.role},
            passwordhash = ${passwordHash}
        WHERE id = ${id}
        RETURNING id
    `;
    if (rows.length === 0) return null;
    return getAccountById(id);
}

export async function updateAccountProfile(
    id: number,
    profile: ProfileUpdateInput,
): Promise<ExistingAccount | null> {
    const parsed = profileUpdateSchema.parse(profile);
    const sql = getDatabase();
    const rows = await sql`
        UPDATE "Account"
        SET displayname = CASE
                WHEN ${parsed.displayName !== undefined}
                THEN ${parsed.displayName ?? null}::varchar(255)
                ELSE displayname
            END,
            preferredcity = CASE
                WHEN ${parsed.preferredCity !== undefined}
                THEN ${parsed.preferredCity ?? null}::varchar(255)
                ELSE preferredcity
            END
        WHERE id = ${id}
        RETURNING id
    `;
    if (rows.length === 0) return null;
    return getAccountById(id);
}

// Delete an account by its ID, returning true if an account was deleted.
// Example use is to delete an account after confirming the user is authorized to do so.
export async function deleteAccount(id: number): Promise<boolean> {
    const sql = getDatabase();
    const rows = await sql`
        DELETE FROM "Account" WHERE id = ${id} RETURNING id
    `;
    return rows.length > 0;
}

// Retrieve an account by its email or username, including its password hash.
// Example use is to fetch an account by email or username before verifying its password.
export async function getAccountByIdentifier(
    identifier: string,
): Promise<CredentialAccount | null> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT a.id, a.email, a.username, a.displayname AS "displayName",
            a.preferredcity AS "preferredCity", a.role,
            a.createdat AS "createdAt",
            a.passwordhash AS "passwordHash"
        FROM "Account" a
        WHERE lower(a.email) = lower(${identifier})
            OR lower(a.username) = lower(${identifier})
    `;
    if (rows.length === 0) return null;
    return credentialAccountSchema.parse(rows[0]);
}
