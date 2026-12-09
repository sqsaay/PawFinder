import type { Metadata } from "next";
import AdminDataSection from "@/components/admin/AdminDataSection";
import SectionLoading from "@/components/ui/SectionLoading";
import { Suspense } from "react";
import type { AdminPageProps } from "@/lib/db/interfaces/admin";

export const metadata: Metadata = {
    title: "Admin dashboard | PawFinder",
    description: "Review and manage PawFinder users and reports.",
    robots: { index: false, follow: false },
};

export const instant = false;

export default function AdminPage({ searchParams }: AdminPageProps) {
    return (
        <section aria-labelledby="admin-title" className="space-y-6">
            <header className="space-y-2">
                <p className="paw-eyebrow">Administration</p>
                <h1
                    id="admin-title"
                    className="text-3xl font-bold tracking-tight sm:text-4xl"
                >
                    Admin dashboard
                </h1>
                <p className="text-muted">
                    Search and review registered users and report records.
                </p>
            </header>
            <Suspense fallback={<SectionLoading label="Loading admin data..." />}>
                <AdminDataSection searchParams={searchParams} />
            </Suspense>
        </section>
    );
}
