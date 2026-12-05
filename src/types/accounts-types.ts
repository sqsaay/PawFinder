// This type defines the roles an account can have.
// Accounts can have either the USER or ADMIN role.
// Example use is to restrict access to certain features based on an account's role.
export type AccountRole = "USER" | "ADMIN";

// This type defines the data required to create a new account.
// It includes the account's email, username, display name, preferred city, role, and password.
// Example use is to validate the data submitted when creating an account.
export interface NewAccountInput {
    email: string;
    username: string;
    displayName: string;
    preferredCity: string | null;
    role: AccountRole;
    password: string;
}

// This type defines the data for an existing account.
// It includes the account's ID, email, username, display name, preferred city, role, and creation date.
// Example use is to represent account data returned from the database.
export interface ExistingAccount {
    id: number;
    email: string;
    username: string;
    displayName: string;
    preferredCity: string | null;
    role: AccountRole;
    createdAt: string;
}

// This type defines an existing account with its password hash.
// It includes all existing account data plus the hashed password.
// Example use is to verify login credentials without exposing the password hash in API responses.
export interface CredentialAccount extends ExistingAccount {
    passwordHash: string;
}

// This type defines the data required to update an existing account.
// It includes the account's email, username, display name, preferred city, role, and an optional password.
// Example use is to validate the data submitted when updating an account.
export interface UpdateAccountInput {
    email: string;
    username: string;
    displayName: string;
    preferredCity: string | null;
    role: AccountRole;
    password?: string;
}

export interface ProfileUpdateInput {
    displayName?: string;
    preferredCity?: string | null;
}

// This type defines the data required to log in to an account.
// It includes an identifier, which can be an email or username, and a password.
// Example use is to validate the credentials submitted when logging in.
export interface LoginAccountInput {
    identifier: string;
    password: string;
}
