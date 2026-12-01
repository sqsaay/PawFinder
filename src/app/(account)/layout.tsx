import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";

export const instant = false;

export default async function AccountLayout({
    children,
}: {
    children: ReactNode;
}) {
    const session = await auth();
    if (!session) {
        redirect("/login");
    }
    return children;
}
