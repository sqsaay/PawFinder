import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";

export const instant = false;

export default async function AuthLayout({
    children,
}: {
    children: ReactNode;
}) {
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
