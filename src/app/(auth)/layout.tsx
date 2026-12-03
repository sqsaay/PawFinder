import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/lib/auth/auth";

export const instant = false;

export default function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <Suspense fallback={null}>
            <AuthContent>{children}</AuthContent>
        </Suspense>
    );
}

async function AuthContent({
    children,
}: {
    children: ReactNode;
}) {
    await connection();
    const session = await auth();
    if (session) {
        redirect("/dashboard");
    }
    return (
        <div className="mx-auto flex min-h-[65vh] w-full max-w-md items-center py-8">
            {children}
        </div>
    );
}
