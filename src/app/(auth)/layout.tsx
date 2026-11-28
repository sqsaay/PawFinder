import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <div className="mx-auto flex min-h-[65vh] w-full max-w-md items-center py-8">
            {children}
        </div>
    );
}
