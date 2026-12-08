import type { NextAuthConfig } from "next-auth";

// Configure the NextAuth pages, callbacks, and providers.
// This configures the sign-in page, protects dashboard, inbox, and new report routes, and redirects signed-in users away from the login and registration pages.
// Example use is to redirect unauthenticated users to /login when they access a protected route.
export const authConfig = {
    pages: {
        signIn: "/login",
    },
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = Boolean(auth?.user);
            const pathname = nextUrl.pathname;
            const isProtected =
                pathname.startsWith("/dashboard") ||
                pathname.startsWith("/inbox") ||
                pathname === "/profile" ||
                pathname === "/reports" ||
                pathname.startsWith("/reports/new") ||
                /^\/reports\/[^/]+\/edit$/.test(pathname);

            if (isProtected) {
                if (isLoggedIn) return true;
                return false;
            }

            if (pathname.startsWith("/admin")) {
                if (isLoggedIn && auth?.user.role === "ADMIN") return true;
                return Response.redirect(new URL("/dashboard", nextUrl));
            }

            if (
                isLoggedIn &&
                (pathname === "/login" || pathname === "/register")
            ) {
                return Response.redirect(new URL("/dashboard", nextUrl));
            }

            return true;
        },
    },
    providers: [],
} satisfies NextAuthConfig;
