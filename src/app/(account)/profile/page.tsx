import type { Metadata } from "next";
import ProfileSection from "@/components/account/ProfileSection";
import SectionLoading from "@/components/ui/SectionLoading";
import { Suspense } from "react";

export const metadata: Metadata = {
    title: "Profile and preferences | PawFinder",
    description: "Manage your PawFinder profile and preferred city.",
    robots: { index: false, follow: false },
};

export default function ProfilePage() {
    return (
        <section aria-labelledby="profile-title" className="space-y-6">
            <header className="space-y-3">
                <p className="paw-eyebrow">Your account</p>
                <h1
                    id="profile-title"
                    className="text-3xl font-bold tracking-tight sm:text-4xl"
                >
                    Profile and preferences
                </h1>
                <p className="max-w-2xl leading-7 text-muted">
                    Update your display name and the preferred city saved to
                    your account.
                </p>
            </header>
            <Suspense fallback={<SectionLoading label="Loading profile..." />}>
                <ProfileSection />
            </Suspense>
        </section>
    );
}
