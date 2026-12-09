import Link from "next/link";

export default function ProfileNotFound() {
    return (
        <section className="paw-panel-soft mx-auto max-w-2xl space-y-4 p-6 sm:p-10">
            <p className="paw-eyebrow">Profile unavailable</p>
            <h1 className="text-3xl font-bold tracking-tight">
                We couldn&apos;t find your profile
            </h1>
            <p className="leading-7 text-muted">
                Your account may no longer be available. Try signing out and
                signing in again.
            </p>
            <Link href="/" className="paw-button-primary">
                Back to home
            </Link>
        </section>
    );
}
