"use server";

import { AuthError } from "next-auth";
import { auth, signIn, signOut } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
    getCurrentAccount,
    requireAccountAdmin,
} from "@/lib/auth/access";
import {
    createAccount,
    deleteAccount,
    getAccountByEmail,
    getAccountById,
    getAccountsCount,
    getPaginatedAccounts,
    updateAccount,
    updateAccountProfile,
    getAccountByIdentifier,
} from "@/lib/db/models/accounts-models";
import {
    isDuplicateError,
    validateNewData,
    verifyPassword,
} from "@/lib/utils/validate";
import type {
    AccountLogin,
    NewAccount,
    AccountUpdate,
    AccountProfileUpdate,
    AdminAccountFilterInput,
    PaginatedAccountsData,
    SignOutActionState,
} from "@/lib/db/interfaces/accounts";

// Register a new account from form data and redirect to the login page on success.
// Example use is in a registration form to create a new account and redirect to the login page on success.
export async function registerFormAction(
    previousState: string | undefined,
    formData: FormData,
): Promise<string | undefined> {
    const account: NewAccount = {
        email: String(formData.get("email") || "").trim(),
        username: String(formData.get("username") || "").trim(),
        displayName: String(formData.get("name") || "").trim(),
        preferredCity: null,
        role: "USER",
        password: String(formData.get("password") || ""),
    };
    const errorMessage = await registerAction(account);
    if (errorMessage) return errorMessage;
    redirect("/login");
    return undefined;
}

// Authenticate a user with email or username and password, returning an error message for invalid credentials or other authentication errors.
// Example use is in a login form to authenticate a user and display any returned error message.
export async function authenticate(
    previousState: string | undefined,
    formData: FormData,
) {
    try {
        await signIn("credentials", {
            identifier: String(formData.get("identifier") || ""),
            password: String(formData.get("password") || ""),
            redirectTo: "/dashboard",
        });
    } catch (error) {
        if (error instanceof AuthError) {
            if (error.type === "CredentialsSignin") {
                return "Invalid email, username, or password.";
            }
            return "Something went wrong.";
        }
        throw error;
    }
    return previousState;
}

// Sign out the current user and redirect to the home page.
// Example use is in a sign-out button to sign out the current user and redirect to the home page.
export async function signOutAction(
    previousState: SignOutActionState,
    _formData: FormData,
): Promise<SignOutActionState> {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    revalidatePath("/", "layout");
    await signOut({ redirectTo: "/" });
    return previousState;
}

// Require an authenticated account session, throwing an error if the user is not signed in.
// Example use is in a protected server component to require a signed-in user before loading data.
export async function requireAccountSession() {
    try {
        const session = await auth();
        if (!session?.user) {
            throw new Error("Not authenticated");
        }
        return session;
    } catch (error) {
        console.error("Failed to require account session:", error);
        throw new Error("Not authenticated");
    }
}

// Retrieve an account by its ID.
// Example use is in a server component to load an account by ID.
export async function getAccountAction(id: number) {
    try {
        const current = await getCurrentAccount();
        if (!current) return null;
        if (current.id !== id && current.role !== "ADMIN") return null;
        return await getAccountById(id);
    } catch (error) {
        console.error("Failed to retrieve account action:", error);
        return null;
    }
}

// Retrieve an account by its email address.
// Example use is in a server component to load an account by email.
export async function getAccountByEmailAction(email: string) {
    try {
        await requireAccountAdmin();
        return await getAccountByEmail(email);
    } catch (error) {
        console.error("Failed to retrieve account by email action:", error);
        return null;
    }
}

// Register a new account with the USER role.
// Example use is in a registration form to create a new account with the USER role.
export async function registerAction(account: NewAccount) {
    const parsed = validateNewData("account", account);
    if (!parsed.success) {
        const passwordIsInvalid = parsed.error.issues.some(
            (issue: { path: PropertyKey[] }) => issue.path.includes("password"),
        );
        if (passwordIsInvalid) {
            return "Password must be between 8 and 128 characters.";
        }
        return "Please check your details and try again.";
    }

    try {
        await createAccount({
            ...parsed.data,
            role: "USER",
        });
        return undefined;
    } catch (error) {
        if (isDuplicateError(error)) {
            if (
                typeof error === "object" &&
                error !== null &&
                "constraint" in error &&
                String(error.constraint).toLowerCase().includes("username")
            ) {
                return "That username is already in use.";
            }
            return "An account with that email already exists.";
        }
        console.error("Failed to register account:", error);
        return "We could not create your account right now. Please try again.";
    }
}

// Update an account by its ID.
// Example use is in an account settings form to update an account by ID.
export async function updateAccountAction(
    id: number,
    account: AccountUpdate,
) {
    try {
        const current = await getCurrentAccount();
        if (!current) return null;
        if (current.id !== id && current.role !== "ADMIN") return null;
        const parsed = validateNewData("updateAccount", account);
        if (!parsed.success) return null;
        const updated = await updateAccount(id, parsed.data);
        if (updated) {
            revalidatePath("/dashboard");
            revalidatePath("/profile");
            revalidatePath("/admin");
        }
        return updated;
    } catch (error) {
        if (isDuplicateError(error)) {
            return null;
        }
        console.error("Failed to update account action:", error);
        return null;
    }
}

// Delete an account by its ID.
// Example use is in an account settings form to delete an account by ID.
export async function deleteAccountAction(id: number) {
    try {
        const current = await getCurrentAccount();
        if (!current) return false;
        if (current.id !== id && current.role !== "ADMIN") return false;
        const deleted = await deleteAccount(id);
        if (deleted) {
            revalidatePath("/");
            revalidatePath("/admin");
        }
        return deleted;
    } catch (error) {
        console.error("Failed to delete account action:", error);
        return false;
    }
}

// Authenticate a user with email or username and password, returning null for invalid credentials.
// Example use is in a login form to verify credentials and retrieve account details.
export async function loginAction(login: AccountLogin) {
    try {
        const parsed = validateNewData("loginAccount", login);
        if (!parsed.success) return null;
        const account = await getAccountByIdentifier(parsed.data.identifier);
        if (!account) return null;
        const passwordMatches = await verifyPassword(
            parsed.data.password,
            account.passwordHash,
        );
        if (!passwordMatches) return null;
        return {
            id: account.id,
            email: account.email,
            username: account.username,
            displayName: account.displayName,
            preferredCity: account.preferredCity,
            role: account.role,
            createdAt: account.createdAt,
        };
    } catch (error) {
        console.error("Failed to login action:", error);
        return null;
    }
}

// Update the profile for the current authenticated account.
// Example use is in a profile form to update the current account's profile.
export async function updateMyProfileAction(
    profile: AccountProfileUpdate,
) {
    try {
        const current = await getCurrentAccount();
        if (!current) return null;
        const parsed = validateNewData("profileUpdate", profile);
        if (!parsed.success) return null;
        const updated = await updateAccountProfile(
            current.id,
            parsed.data,
        );
        if (updated) {
            revalidatePath("/dashboard");
            revalidatePath("/profile");
        }
        return updated;
    } catch (error) {
        console.error("Failed to update profile action:", error);
        return null;
    }
}

// Retrieve paginated account data for the administrator dashboard.
// Example use is in the admin users table with search and role filters.
export async function getAdminAccountsAction(
    filters: AdminAccountFilterInput,
): Promise<PaginatedAccountsData> {
    try {
        await requireAccountAdmin();
        const page = Math.max(1, filters.page);
        const limit = Math.min(50, Math.max(1, filters.limit));
        const [accounts, totalItems] = await Promise.all([
            getPaginatedAccounts(filters.query, filters.role, page, limit),
            getAccountsCount(filters.query, filters.role),
        ]);
        return {
            accounts,
            page,
            limit,
            totalItems,
            totalPages: Math.max(1, Math.ceil(totalItems / limit)),
        };
    } catch (error) {
        console.error("Failed to retrieve admin accounts action:", error);
        return {
            accounts: [],
            page: 1,
            limit: 10,
            totalItems: 0,
            totalPages: 1,
        };
    }
}
