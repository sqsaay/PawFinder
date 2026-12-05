import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/lib/auth/auth";

export const instant = false;

export default function AccountLayout({ children }: { children: ReactNode }) {
    return (
        <Suspense fallback={null}>
            <AccountContent>{children}</AccountContent>
        </Suspense>
    );
}

async function AccountContent({
    children,
}: {
    children: ReactNode;
}) {
    await connection();
    const session = await auth();
    if (!session) {
        redirect("/login");
    }
    return children;
}
