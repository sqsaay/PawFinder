import type { AccountRole } from "@/lib/db/types/accounts-types";

// This interface defines the account fields submitted to create a new account.
// It contains validated registration values instead of persisted account metadata.
// It differs from ExistingAccount because it includes the password used to create the account.
// Example use is when validating account registration before an account is inserted.
export interface NewAccount {
    email: string;
    username: string;
    displayName: string;
    preferredCity: string | null;
    role: AccountRole;
    password: string;
}

// This interface defines an account record returned from the database or public API.
// It contains persisted identity, profile, role, and creation fields.
// It differs from NewAccount because it omits the password and includes the account ID.
// Example use is when displaying account information or checking account permissions.
export interface ExistingAccount {
    id: number;
    email: string;
    username: string;
    displayName: string;
    preferredCity: string | null;
    role: AccountRole;
    createdAt: string;
}

// This interface defines a credential account record used for authentication.
// It extends ExistingAccount with the hashed password needed to verify a login.
// It differs from ExistingAccount because passwordHash is secret credential data.
// Example use is when matching an identifier and password during sign-in.
export interface AccountCredentials extends ExistingAccount {
    passwordHash: string;
}

// This interface defines fields that may be supplied when updating an account.
// It allows optional password replacement while requiring persisted profile fields.
// It differs from AccountProfileUpdate because it also supports administrative account fields.
// Example use is when an administrator updates an account record.
export interface AccountUpdate {
    email: string;
    username: string;
    displayName: string;
    preferredCity: string | null;
    role: AccountRole;
    password?: string;
}

// This interface defines only the account profile fields that a user may update.
// It contains optional display name and preferred city values.
// It differs from AccountUpdate because it excludes identity, role, and password fields.
// Example use is when saving profile preferences from the profile page.
export interface AccountProfileUpdate {
    displayName?: string;
    preferredCity?: string | null;
}

// This interface defines the credentials submitted to sign in.
// It accepts an email or username identifier and the user's password.
// It differs from AccountCredentials because it contains pending form values, not a database record.
// Example use is when validating login input in the authentication provider.
export interface AccountLogin {
    identifier: string;
    password: string;
}

// This interface defines account data returned after a successful profile update.
// It contains the display name and preferred city shown in profile workflows.
// It differs from ExistingAccount because it is a profile-focused response.
// Example use is when refreshing profile form state after saving.
export interface AccountProfileData {
    displayName: string;
    preferredCity: string | null;
}

// This interface defines dashboard count values used by the dashboard stats component.
// It contains nullable totals so unavailable data can be shown separately from zero.
// It differs from report list props by describing summary metrics instead of records.
// Example use is when displaying open reports, resolved reports, and inbox totals.
export interface DashboardStatsProps {
    reportCount: number | null;
    inboxCount: number | null;
    resolvedReportCount: number | null;
}

// This interface defines the state returned by the profile form action.
// It contains a user-facing status or error message and the updated profile values.
// It differs from AccountProfileUpdate by representing the action result shown after submission.
// Example use is when useActionState renders profile save feedback.
export interface ProfileFormActionState {
    message: string;
    displayName: string | null;
    preferredCity: string | null;
}
