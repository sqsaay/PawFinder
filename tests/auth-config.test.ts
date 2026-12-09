import { describe, expect, it } from "vitest";
import { authConfig } from "../src/lib/auth/auth.config";

function authorize(
    pathname: string,
    isLoggedIn: boolean,
    role: "USER" | "ADMIN" = "USER",
) {
    const request = {
        nextUrl: new URL(`http://localhost${pathname}`),
    };
    const auth = isLoggedIn
        ? { user: { role } }
        : null;
    return authConfig.callbacks.authorized({
        auth,
        request,
    } as never);
}

describe("Authentication route authorization", () => {
    it("allows public routes for signed-out users", () => {
        expect(authorize("/missing", false)).toBe(true);
        expect(authorize("/spotted", false)).toBe(true);
        expect(authorize("/reports/42", false)).toBe(true);
        expect(authorize("/login", false)).toBe(true);
    });

    it("requires sign-in for protected account routes", () => {
        expect(authorize("/profile", false)).toBe(false);
        expect(authorize("/reports", false)).toBe(false);
        expect(authorize("/reports/new", false)).toBe(false);
        expect(authorize("/reports/42/edit", false)).toBe(false);
        expect(authorize("/dashboard", false)).toBe(false);
        expect(authorize("/inbox", false)).toBe(false);
    });

    it("allows signed-in users into protected account routes", () => {
        expect(authorize("/profile", true)).toBe(true);
        expect(authorize("/reports", true)).toBe(true);
        expect(authorize("/reports/new", true)).toBe(true);
        expect(authorize("/reports/42/edit", true)).toBe(true);
        expect(authorize("/dashboard", true)).toBe(true);
        expect(authorize("/inbox", true)).toBe(true);
    });

    it("redirects non-admin users away from admin routes", () => {
        const userResponse = authorize("/admin", true, "USER");
        expect(userResponse).toBeInstanceOf(Response);
        expect((userResponse as Response).headers.get("location")).toBe(
            "http://localhost/dashboard",
        );

        const signedOutResponse = authorize("/admin", false);
        expect(signedOutResponse).toBeInstanceOf(Response);
    });

    it("allows administrators into admin routes", () => {
        expect(authorize("/admin", true, "ADMIN")).toBe(true);
        expect(authorize("/admin?section=reports", true, "ADMIN")).toBe(true);
    });

    it("redirects signed-in users away from auth pages", () => {
        const loginResponse = authorize("/login", true);
        expect(loginResponse).toBeInstanceOf(Response);
        expect((loginResponse as Response).headers.get("location")).toBe(
            "http://localhost/dashboard",
        );
    });
});
