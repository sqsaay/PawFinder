import { getDatabase } from "@/lib/db/client";
import {
    credentialAccountSchema,
    existingAccountSchema,
    newAccountSchema,
    profileUpdateSchema,
    updateAccountSchema,
} from "@/lib/db/models/schemas/accounts-schemas";
import type {
    AccountCredentials,
    ExistingAccount,
    NewAccount,
    AccountProfileUpdate,
    AccountUpdate,
} from "@/lib/db/interfaces/accounts";
import bcrypt from "bcryptjs";

// GET account BY ID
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

// GET account BY EMAIL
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

// GET ALL accounts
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

// GET paginated accounts for the administrator dashboard.
// Example use is in the admin users table with search and role filters.
export async function getPaginatedAccounts(
    query = "",
    role: "ALL" | "USER" | "ADMIN" = "ALL",
    page = 1,
    limit = 10,
): Promise<ExistingAccount[]> {
    const sql = getDatabase();
    const normalizedQuery = query.trim();
    const roleFilter = role === "ALL" ? null : role;
    const offset = (page - 1) * limit;
    const rows = await sql`
        SELECT a.id, a.email, a.username, a.displayname AS "displayName",
            a.preferredcity AS "preferredCity", a.role,
            a.createdat AS "createdAt"
        FROM "Account" a
        WHERE position(lower(${normalizedQuery}) in lower(concat_ws(' ', a.email, a.username, a.displayname, a.role::text))) > 0
            AND (${roleFilter}::text IS NULL OR a.role = ${roleFilter})
        ORDER BY a.createdat DESC, a.id DESC
        LIMIT ${limit} OFFSET ${offset}
    `;
    return existingAccountSchema.array().parse(rows);
}

// GET the account total for the administrator dashboard.
// Example use is when calculating account table pagination.
export async function getAccountsCount(
    query = "",
    role: "ALL" | "USER" | "ADMIN" = "ALL",
): Promise<number> {
    const sql = getDatabase();
    const normalizedQuery = query.trim();
    const roleFilter = role === "ALL" ? null : role;
    const rows = await sql`
        SELECT count(*)::integer AS count
        FROM "Account" a
        WHERE position(lower(${normalizedQuery}) in lower(concat_ws(' ', a.email, a.username, a.displayname, a.role::text))) > 0
            AND (${roleFilter}::text IS NULL OR a.role = ${roleFilter})
    `;
    return Number(rows[0].count);
}

// CREATE account
export async function createAccount(
    account: NewAccount,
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

// UPDATE account BY ID
export async function updateAccount(
    id: number,
    account: AccountUpdate,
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

// UPDATE account PROFILE BY ID
export async function updateAccountProfile(
    id: number,
    profile: AccountProfileUpdate,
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

// DELETE account BY ID
export async function deleteAccount(id: number): Promise<boolean> {
    const sql = getDatabase();
    const rows = await sql`
        DELETE FROM "Account" WHERE id = ${id} RETURNING id
    `;
    return rows.length > 0;
}

// GET account BY IDENTIFIER
export async function getAccountByIdentifier(
    identifier: string,
): Promise<AccountCredentials | null> {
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
