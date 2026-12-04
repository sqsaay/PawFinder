import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/lib/auth/auth";
import PetIllustration from "@/components/branding/PetIllustration";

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
        <div className="mx-auto grid w-full max-w-5xl gap-5 py-4 lg:grid-cols-[.92fr_1.08fr] lg:items-stretch">
            <aside className="relative flex min-h-64 flex-col items-center justify-center overflow-hidden rounded-[2rem] border border-teal-100 bg-brand-soft p-5 text-center sm:p-8 lg:min-h-[620px]">
                <div
                    aria-hidden="true"
                    className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-amber-100"
                />
                <PetIllustration className="relative z-10 w-48 drop-shadow-[0_12px_12px_rgba(15,23,42,0.12)] sm:w-56 lg:w-full lg:max-w-sm" />
                <div className="relative z-10 max-w-sm">
                    <p className="mt-1 text-sm font-bold uppercase tracking-[0.14em] text-brand">
                        A little help goes a long way
                    </p>
                    <h2 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">
                        Good neighbors make happy reunions.
                    </h2>
                    <p className="mt-3 text-sm leading-6 text-muted">
                        Keep your reports and conversations together while your
                        community helps pets find their way home.
                    </p>
                    <div
                        className="mt-5 flex justify-center gap-1.5"
                        aria-hidden="true"
                    >
                        <span className="h-1.5 w-7 rounded-full bg-brand" />
                        <span className="h-1.5 w-1.5 rounded-full bg-teal-200" />
                        <span className="h-1.5 w-1.5 rounded-full bg-teal-200" />
                    </div>
                </div>
            </aside>
            <div className="flex min-h-[65vh] items-center">{children}</div>
        </div>
    );
}
