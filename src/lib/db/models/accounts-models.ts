import { getDatabase } from "@/lib/db/client";
import {
    credentialAccountSchema,
    existingAccountSchema,
    newAccountSchema,
    updateAccountSchema,
} from "@/lib/db/models/schemas/accounts-schemas";
import type {
    CredentialAccount,
    ExistingAccount,
    NewAccountInput,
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
        SELECT a.id, a.email, a.username, a.display_name AS "displayName",
            a.preferred_city AS "preferredCity", r.name AS "role",
            a.created_at AS "createdAt"
        FROM accounts a
        JOIN roles r ON r.id = a.role_id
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
        SELECT a.id, a.email, a.username, a.display_name AS "displayName",
            a.preferred_city AS "preferredCity", r.name AS "role",
            a.created_at AS "createdAt"
        FROM accounts a
        JOIN roles r ON r.id = a.role_id
        WHERE lower(a.email) = lower(${email})
    `;
    if (rows.length === 0) return null;
    return existingAccountSchema.parse(rows[0]);
}

// Create a new account, hashing its password before inserting it into the database.
// Example use is to create an account from validated registration data.
export async function createAccount(
    account: NewAccountInput,
): Promise<ExistingAccount> {
    const parsed = newAccountSchema.parse(account);
    const passwordHash = await bcrypt.hash(parsed.password, 12);
    const sql = getDatabase();
    const roleRows = await sql`
        SELECT id FROM roles WHERE name = ${parsed.role}
    `;
    if (roleRows.length === 0) {
        throw new Error("The account role does not exist.");
    }
    const roleId = Number(roleRows[0].id);
    const rows = await sql`
        INSERT INTO accounts (email, username, display_name, preferred_city, role_id, password_hash)
        VALUES (${parsed.email}, ${parsed.username}, ${parsed.displayName}, ${parsed.preferredCity}, ${roleId}, ${passwordHash})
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
    const roleRows = await sql`
        SELECT id FROM roles WHERE name = ${parsed.role}
    `;
    if (roleRows.length === 0) {
        throw new Error("The account role does not exist.");
    }
    const roleId = Number(roleRows[0].id);
    let passwordHash: string | null = null;
    if (parsed.password) {
        passwordHash = await bcrypt.hash(parsed.password, 12);
    }
    if (passwordHash === null) {
        const rows = await sql`
            UPDATE accounts
            SET email = ${parsed.email},
                username = ${parsed.username},
                display_name = ${parsed.displayName},
                preferred_city = ${parsed.preferredCity},
                role_id = ${roleId}
            WHERE id = ${id}
            RETURNING id
        `;
        if (rows.length === 0) return null;
        return getAccountById(id);
    }
    const rows = await sql`
        UPDATE accounts
        SET email = ${parsed.email},
            username = ${parsed.username},
            display_name = ${parsed.displayName},
            preferred_city = ${parsed.preferredCity},
            role_id = ${roleId},
            password_hash = ${passwordHash}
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
        DELETE FROM accounts WHERE id = ${id} RETURNING id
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
        SELECT a.id, a.email, a.username, a.display_name AS "displayName",
            a.preferred_city AS "preferredCity", r.name AS "role",
            a.created_at AS "createdAt",
            a.password_hash AS "passwordHash"
        FROM accounts a
        JOIN roles r ON r.id = a.role_id
        WHERE lower(a.email) = lower(${identifier})
            OR lower(a.username) = lower(${identifier})
    `;
    if (rows.length === 0) return null;
    return credentialAccountSchema.parse(rows[0]);
}
