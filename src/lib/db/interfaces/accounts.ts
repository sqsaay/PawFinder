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


// This interface defines paginated account data used by administrative account tables.
// It contains account records plus page, limit, and total metadata.
// It differs from ExistingAccount because it groups multiple records with pagination.
// Example use is when admins browse or search registered users.
export interface PaginatedAccountsData {
    accounts: ExistingAccount[];
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
}

// This interface defines the search and filter values for the administrative account table.
// It contains a text query, role filter, page, and page-size limit.
// It differs from PaginatedAccountsData because it represents incoming table controls.
// Example use is when an administrator searches accounts or filters by role.
export interface AdminAccountFilterInput {
    query: string;
    role: "ALL" | AccountRole;
    page: number;
    limit: number;
}

// This interface defines props for the administrative accounts data table.
// It contains paginated account records for desktop rows and mobile cards.
// It differs from PaginatedAccountsData because it describes component presentation input.
// Example use is when rendering the users tab of the administrator dashboard.
export interface AdminAccountsTableProps {
    accounts: ExistingAccount[];
}

// This interface defines props for account admin row actions.
// It receives the account record displayed in view, edit, and delete dialogs.
// It differs from ExistingAccount because it describes modal action behavior.
// Example use is when an administrator manages a user from the admin table.
export interface AdminAccountActionsProps {
    account: ExistingAccount;
}

// This interface defines state returned by administrator account mutations.
// It reports success and a user-facing message.
// It differs from ExistingAccount because it represents mutation feedback.
// Example use is when useActionState handles admin account edit or delete forms.
export interface AdminAccountActionState {
    success: boolean;
    message: string;
}

// This interface defines state returned by the sign-out action.
// It contains a user-facing status message for the sign-out transition.
// It differs from ProfileFormActionState because it describes authentication exit feedback.
// Example use is when useActionState displays a logging-out indicator.
export interface SignOutActionState {
    message: string;
}

// This interface defines props for administrative search controls.
// It contains the active section and the current search/filter values.
// It differs from AdminAccountFilterInput because it also identifies table section and query text.
// Example use is when switching search fields between users and reports.
export interface AdminDataSearchFilterProps {
    section: "users" | "reports";
    query: string;
    role: "ALL" | AccountRole;
    reportType: "ALL" | "MISSING" | "SPOTTED" | "TEMPORARY_CARE";
    caseStatus: "ALL" | "ACTIVE" | "RESOLVED";
}

