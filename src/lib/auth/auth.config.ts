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
                pathname.startsWith("/reports/new");

            if (isProtected) {
                if (isLoggedIn) return true;
                return false;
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
