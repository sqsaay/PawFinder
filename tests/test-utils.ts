import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

export function getBaseUrl() {
    return process.env.API_TEST_URL || "http://localhost:3000";
}

export function getDatabaseUrl() {
    const envText = fs.readFileSync(
        path.join(process.cwd(), ".env.local"),
        "utf8",
    );
    const line = envText
        .split(/\r?\n/)
        .find((item) => item.startsWith("DATABASE_URL="));
    if (!line) throw new Error("DATABASE_URL is missing.");
    return line.slice("DATABASE_URL=".length);
}

export async function api(
    method: string,
    route: string,
    body?: unknown,
    cookie?: string,
) {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers["content-type"] = "application/json";
    if (cookie) headers.cookie = cookie;
    const response = await fetch(`${getBaseUrl()}${route}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        redirect: "manual",
    });
    let data: any = null;
    try {
        data = await response.json();
    } catch (error) {
        data = null;
    }
    return { response, data };
}

export function cookieHeader(response: Response) {
    if (typeof response.headers.getSetCookie === "function") {
        return response.headers
            .getSetCookie()
            .map((value) => value.split(";")[0])
            .join("; ");
    }
    const setCookie = response.headers.get("set-cookie");
    if (!setCookie) return "";
    return setCookie.split(";")[0];
}

export async function login(account: { username: string; password: string }) {
    const baseUrl = getBaseUrl();
    const csrfResponse = await fetch(`${baseUrl}/api/auth/csrf`);
    const csrf = await csrfResponse.json();
    const csrfCookie = cookieHeader(csrfResponse);
    const callback = await fetch(`${baseUrl}/api/auth/callback/credentials`, {
        method: "POST",
        redirect: "manual",
        headers: {
            "content-type": "application/x-www-form-urlencoded",
            cookie: csrfCookie,
        },
        body: new URLSearchParams({
            csrfToken: csrf.csrfToken,
            identifier: account.username,
            password: account.password,
            callbackUrl: `${baseUrl}/dashboard`,
            redirect: "false",
        }),
    });
    const callbackCookie = cookieHeader(callback);
    const cookie = [csrfCookie, callbackCookie].filter(Boolean).join("; ");
    const sessionResponse = await fetch(`${baseUrl}/api/auth/session`, {
        headers: { cookie },
    });
    const session = await sessionResponse.json();
    return { cookie, session };
}

export async function register(account: {
    email: string;
    username: string;
    displayName: string;
    preferredCity: string | null;
    role: "USER" | "ADMIN";
    password: string;
}) {
    return api("POST", "/api/auth/register", account);
}

export async function cleanupPawFinderTests() {
    const sql = neon(getDatabaseUrl());
    await sql`delete from "Report" where description like 'API TEST:%'`;
    await sql`delete from "Account" where username like 'api_%'`;
}
