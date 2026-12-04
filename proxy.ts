// This file configures the NextAuth proxy to protect routes and redirect unauthenticated users to the login page.

import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth/auth.config";

// Export the NextAuth middleware to protect routes and redirect unauthenticated users to the login page.
export default NextAuth(authConfig).auth;

// Configure the routes that the NextAuth proxy should match. This means the proxy will run on all routes except API routes, Next.js static and image assets, and common image files.
export const config = {
    matcher: [
        "/((?!api|_next/static|_next/image|.*\\.png$|.*\\.jpg$|.*\\.jpeg$|.*\\.svg$|.*\\.ico$).*)",
    ],
};
