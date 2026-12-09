import Link from "next/link";

export default function AdminNotFound() {
    return (
        <section className="paw-panel-soft mx-auto max-w-2xl space-y-4 p-6 sm:p-10">
            <p className="paw-eyebrow">Administration unavailable</p>
            <h1 className="text-3xl font-bold tracking-tight">
                We couldn&apos;t open the admin dashboard
            </h1>
            <p className="leading-7 text-muted">
                The page may be unavailable or your account may not have access.
            </p>
            <Link href="/" className="paw-button-primary">
                Back to home
            </Link>
        </section>
    );
}
