import type { Metadata } from "next";
import AdminDataSection from "@/components/admin/AdminDataSection";
import SectionLoading from "@/components/ui/SectionLoading";
import { Suspense } from "react";
import type { AdminPageProps } from "@/lib/db/interfaces/admin";
import { BuddyPillHeading } from "@/components/branding/CardChrome";

export const metadata: Metadata = {
    title: "Admin dashboard | PawFinder",
    description: "Review and manage PawFinder users and reports.",
    robots: { index: false, follow: false },
};

export const instant = false;

export default function AdminPage({ searchParams }: AdminPageProps) {
    return (
        <section aria-labelledby="admin-title" className="space-y-8">
            <header className="space-y-3 pl-4 sm:pl-6">
                <BuddyPillHeading as="h1">
                    <span id="admin-title">admin dashboard</span>
                </BuddyPillHeading>
                <p className="max-w-2xl text-base leading-7 text-muted">
                    search and review PawFinder users and report records.
                </p>
            </header>
            <Suspense
                fallback={<SectionLoading label="Loading admin data..." />}
            >
                <AdminDataSection searchParams={searchParams} />
            </Suspense>
        </section>
    );
}
