import Link from "next/link";

export default function NotFound() {
    return (
        <section className="paw-panel-soft mx-auto max-w-2xl space-y-4 p-6 sm:p-10">
            <p className="paw-eyebrow">Page not found</p>
            <h1 className="text-3xl font-bold tracking-tight">
                We couldn&apos;t find that page
            </h1>
            <p className="leading-7 text-muted">
                Check the address or return home to continue looking for pets.
            </p>
            <Link href="/" className="paw-button-primary">
                Back to home
            </Link>
        </section>
    );
}
