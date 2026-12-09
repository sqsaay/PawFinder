import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { api, cleanupPawFinderTests, login, register } from "./test-utils";

const suffix = String(Date.now()).slice(-8);
const accountA = {
    email: `api_account_a_${suffix}@example.com`,
    username: `api_account_a_${suffix}`,
    displayName: "Account Test A",
    preferredCity: null,
    role: "USER" as const,
    password: "TestPassword123!",
};
const accountB = {
    email: `api_account_b_${suffix}@example.com`,
    username: `api_account_b_${suffix}`,
    displayName: "Account Test B",
    preferredCity: null,
    role: "USER" as const,
    password: "TestPassword123!",
};
let loginA: Awaited<ReturnType<typeof login>>;
let loginB: Awaited<ReturnType<typeof login>>;

describe("Account API", () => {
    beforeAll(async () => {
        await cleanupPawFinderTests();
        const registeredA = await register(accountA);
        const registeredB = await register(accountB);
        expect(registeredA.response.status).toBe(201);
        expect(registeredB.response.status).toBe(201);
        loginA = await login(accountA);
        loginB = await login(accountB);
        expect(loginA.session.user).toBeTruthy();
        expect(loginB.session.user).toBeTruthy();
    });

    afterAll(async () => {
        await cleanupPawFinderTests();
    });

    it("returns session and provider endpoints", async () => {
        const session = await api("GET", "/api/auth/session");
        expect(session.response.status).toBe(200);
        const providers = await api("GET", "/api/auth/providers");
        expect(providers.response.status).toBe(200);
        const csrfEndpoint = await api("GET", "/api/auth/csrf");
        expect(csrfEndpoint.response.status).toBe(200);
        expect(csrfEndpoint.data.csrfToken).toBeTruthy();

        const removedReadRoute = await api("PATCH", "/api/messages/1/read");
        expect(removedReadRoute.response.status).toBe(404);

        const baseUrl = process.env.API_TEST_URL || "http://localhost:3000";
        const csrfResponse = await fetch(`${baseUrl}/api/auth/csrf`);
        const csrf = await csrfResponse.json();
        const setCookie = csrfResponse.headers.get("set-cookie");
        const cookie = setCookie ? setCookie.split(";")[0] : "";
        const wrongLogin = await fetch(
            `${baseUrl}/api/auth/callback/credentials`,
            {
                method: "POST",
                redirect: "manual",
                headers: {
                    "content-type": "application/x-www-form-urlencoded",
                    cookie,
                },
                body: new URLSearchParams({
                    csrfToken: csrf.csrfToken,
                    identifier: accountA.username,
                    password: "WrongPassword123!",
                    callbackUrl: `${baseUrl}/dashboard`,
                    redirect: "false",
                }),
            },
        );
        expect(wrongLogin.status).toBe(302);
    });

    it("rejects invalid registration JSON and fields", async () => {
        const invalidMedia = await fetch(
            `${process.env.API_TEST_URL}/api/auth/register`,
            {
                method: "POST",
                headers: { "content-type": "text/plain" },
                body: "{}",
            },
        );
        expect(invalidMedia.status).toBe(415);

        const invalid = await api("POST", "/api/auth/register", {
            email: "invalid",
            username: " ",
            displayName: "",
            preferredCity: null,
            role: "USER",
            password: "short",
        });
        expect(invalid.response.status).toBe(400);
        expect(invalid.data.errors[0].code).toBe("INVALID_ACCOUNT");
    });

    it("rejects duplicate email and username", async () => {
        const duplicateEmail = await api("POST", "/api/auth/register", {
            ...accountB,
            username: `api_unique_${suffix}`,
        });
        expect(duplicateEmail.response.status).toBe(409);
        expect(duplicateEmail.data.errors[0].code).toBe("DUPLICATE_ACCOUNT");

        const duplicateUsername = await api("POST", "/api/auth/register", {
            ...accountB,
            email: `api_unique_${suffix}@example.com`,
        });
        expect(duplicateUsername.response.status).toBe(409);
        expect(duplicateUsername.data.errors[0].code).toBe(
            "DUPLICATE_USERNAME",
        );
    });

    it("requires authentication and enforces ownership", async () => {
        const unauthorized = await api("GET", "/api/me/account");
        expect(unauthorized.response.status).toBe(401);

        const me = await api(
            "GET",
            "/api/me/account",
            undefined,
            loginA.cookie,
        );
        expect(me.response.status).toBe(200);
        expect(me.data.data.username).toBe(accountA.username);

        const ownerId = loginA.session.user.id;
        const visitorId = loginB.session.user.id;
        const own = await api(
            "GET",
            `/api/accounts/${ownerId}`,
            undefined,
            loginA.cookie,
        );
        expect(own.response.status).toBe(200);

        const forbidden = await api(
            "GET",
            `/api/accounts/${visitorId}`,
            undefined,
            loginA.cookie,
        );
        expect(forbidden.response.status).toBe(403);

        const invalidId = await api(
            "GET",
            "/api/accounts/not-an-id",
            undefined,
            loginA.cookie,
        );
        expect(invalidId.response.status).toBe(400);

        const missingForUser = await api(
            "GET",
            "/api/accounts/2147483647",
            undefined,
            loginA.cookie,
        );
        expect(missingForUser.response.status).toBe(403);
    });

    it("validates updates and blocks role elevation", async () => {
        const invalid = await api(
            "PUT",
            "/api/me/account",
            {
                email: "invalid",
                username: " ",
                displayName: "",
                preferredCity: null,
                role: "USER",
            },
            loginA.cookie,
        );
        expect(invalid.response.status).toBe(400);

        const roleChange = await api(
            "PUT",
            "/api/me/account",
            {
                email: accountA.email,
                username: accountA.username,
                displayName: accountA.displayName,
                preferredCity: null,
                role: "ADMIN",
            },
            loginA.cookie,
        );
        expect(roleChange.response.status).toBe(403);

        const update = await api(
            "PUT",
            "/api/me/account",
            {
                email: accountA.email,
                username: accountA.username,
                displayName: "Updated Account A",
                preferredCity: "Provo",
                role: "USER",
            },
            loginA.cookie,
        );
        expect(update.response.status).toBe(200);
        expect(update.data.data.displayName).toBe("Updated Account A");

        const duplicateEmail = await api(
            "PUT",
            "/api/me/account",
            {
                email: accountB.email,
                username: accountA.username,
                displayName: "Updated Account A",
                preferredCity: null,
                role: "USER",
            },
            loginA.cookie,
        );
        expect(duplicateEmail.response.status).toBe(409);

        const duplicateUsername = await api(
            "PUT",
            "/api/me/account",
            {
                email: accountA.email,
                username: accountB.username,
                displayName: "Updated Account A",
                preferredCity: null,
                role: "USER",
            },
            loginA.cookie,
        );
        expect(duplicateUsername.response.status).toBe(409);
    });

    it("updates and reloads only the signed-in user's profile preferences", async () => {
        const unauthorized = await api("PATCH", "/api/me/account", {
            preferredCity: "Orem",
        });
        expect(unauthorized.response.status).toBe(401);

        const unsupportedMedia = await fetch(
            `${process.env.API_TEST_URL}/api/me/account`,
            {
                method: "PATCH",
                headers: {
                    "content-type": "text/plain",
                    cookie: loginA.cookie,
                },
                body: "{}",
            },
        );
        expect(unsupportedMedia.status).toBe(415);

        const before = await api(
            "GET",
            "/api/me/account",
            undefined,
            loginA.cookie,
        );
        expect(before.response.status).toBe(200);

        const attemptedRoleChange = await api(
            "PATCH",
            "/api/me/account",
            { preferredCity: "Orem", role: "ADMIN" },
            loginA.cookie,
        );
        expect(attemptedRoleChange.response.status).toBe(400);

        const update = await api(
            "PATCH",
            "/api/me/account",
            { displayName: "Profile Updated", preferredCity: " Orem " },
            loginA.cookie,
        );
        expect(update.response.status).toBe(200);
        expect(update.data.data).toEqual({
            displayName: "Profile Updated",
            preferredCity: "Orem",
        });

        const reloaded = await api(
            "GET",
            "/api/me/account",
            undefined,
            loginA.cookie,
        );
        expect(reloaded.data.data.displayName).toBe("Profile Updated");
        expect(reloaded.data.data.preferredCity).toBe("Orem");
        expect(reloaded.data.data.email).toBe(before.data.data.email);
        expect(reloaded.data.data.username).toBe(before.data.data.username);

        const clearCity = await api(
            "PATCH",
            "/api/me/account",
            { preferredCity: null },
            loginA.cookie,
        );
        expect(clearCity.response.status).toBe(200);
        expect(clearCity.data.data.preferredCity).toBeNull();
    });

    it("allows USER delete only self and rejects other account delete", async () => {
        const ownerId = loginA.session.user.id;
        const visitorId = loginB.session.user.id;
        const forbidden = await api(
            "DELETE",
            `/api/accounts/${visitorId}`,
            undefined,
            loginA.cookie,
        );
        expect(forbidden.response.status).toBe(403);

        const own = await api(
            "DELETE",
            `/api/accounts/${ownerId}`,
            undefined,
            loginA.cookie,
        );
        expect(own.response.status).toBe(200);
    });
});
