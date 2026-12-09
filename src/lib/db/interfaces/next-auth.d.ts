import "next-auth";
import "@auth/core/jwt";

declare module "next-auth" {
    // This interface extends the NextAuth session with PawFinder account fields.
    // It differs from the JWT interface because it describes client-session state.
    // Example use is when reading account ID, username, role, and preferred city.
    interface Session {
        user: {
            id: string;
            name?: string | null;
            email?: string | null;
            image?: string | null;
            username: string;
            role: "USER" | "ADMIN";
            preferredCity: string | null;
        };
    }

    // This interface extends NextAuth user data with PawFinder account fields.
    // It differs from Session because it describes authentication provider output.
    // Example use is when handling credentials authorization callbacks.
    interface User {
        id: string;
        username: string;
        role: "USER" | "ADMIN";
        preferredCity: string | null;
    }
}

declare module "@auth/core/jwt" {
    // This interface extends NextAuth JWT data with PawFinder account fields.
    // It differs from Session because it describes token storage state.
    // Example use is when passing account fields from jwt callbacks into sessions.
    interface JWT {
        id: string;
        username: string;
        role: "USER" | "ADMIN";
        preferredCity: string | null;
    }
}
