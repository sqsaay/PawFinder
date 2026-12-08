"use server";

import { AuthError } from "next-auth";
import { auth, signIn, signOut } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import {
    createAccount,
    deleteAccount,
    getAccountByEmail,
    getAccountById,
    updateAccount,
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
} from "@/lib/db/interfaces/accounts";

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
// Example use is to pass the previous state and form data to authenticate a user and display any returned error message.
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
// Example use is to call signOutAction() from a sign-out button.
export async function signOutAction() {
    await signOut({ redirectTo: "/" });
}

// Require an authenticated account session, throwing an error if the user is not signed in.
// Example use is to call requireAccountSession() before loading data that requires a signed-in user.
export async function requireAccountSession() {
    const session = await auth();
    if (!session?.user) {
        throw new Error("Not authenticated");
    }
    return session;
}

// Retrieve an account by its ID.
// Example use is to call getAccountAction(id) to load an account by ID.
export async function getAccountAction(id: number) {
    return getAccountById(id);
}

// Retrieve an account by its email address.
// Example use is to call getAccountByEmailAction(email) to load an account by email.
export async function getAccountByEmailAction(email: string) {
    return getAccountByEmail(email);
}

// Register a new account with the USER role.
// Example use is to call registerAction(account) to create an account with the USER role.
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
// Example use is to call updateAccountAction(id, account) to update an account by ID.
export async function updateAccountAction(
    id: number,
    account: AccountUpdate,
) {
    return updateAccount(id, account);
}

// Delete an account by its ID.
// Example use is to call deleteAccountAction(id) to delete an account by ID.
export async function deleteAccountAction(id: number) {
    return deleteAccount(id);
}

// Authenticate a user with email or username and password, returning null for invalid credentials.
// Example use is to call loginAction(login) to verify credentials and retrieve account details.
export async function loginAction(login: AccountLogin) {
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
}
