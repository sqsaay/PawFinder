import Link from "next/link";

export default function Home() {
    return (
        <section className="space-y-10">
            <header className="max-w-3xl space-y-4">
                <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand">
                    PawFinder community
                </p>
                <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                    Help a pet find its way home.
                </h1>
                <p className="text-lg leading-8 text-muted">
                    Browse local missing-pet reports, share a sighting, and help
                    neighbors reconnect with the animals they love.
                </p>
            </header>
            <div className="grid gap-5 md:grid-cols-2">
                <Link
                    href="/missing"
                    className="group rounded-2xl border border-amber-200 bg-amber-50 p-6 transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:p-8"
                >
                    <p className="text-sm font-bold uppercase tracking-wide text-amber-800">
                        Missing pets
                    </p>
                    <h2 className="mt-3 text-2xl font-bold text-foreground">
                        Help bring a missing pet home
                    </h2>
                    <p className="mt-3 leading-7 text-muted">
                        Browse reports from people looking for their pets.
                    </p>
                    <span className="mt-5 inline-block font-semibold text-brand group-hover:underline">
                        Browse missing reports
                    </span>
                </Link>
                <Link
                    href="/spotted"
                    className="group rounded-2xl border border-sky-200 bg-sky-50 p-6 transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:p-8"
                >
                    <p className="text-sm font-bold uppercase tracking-wide text-sky-800">
                        Spotted &amp; in care
                    </p>
                    <h2 className="mt-3 text-2xl font-bold text-foreground">
                        Share a pet you found
                    </h2>
                    <p className="mt-3 leading-7 text-muted">
                        See recent sightings and animals being cared for by
                        neighbors.
                    </p>
                    <span className="mt-5 inline-block font-semibold text-brand group-hover:underline">
                        Browse spotted reports
                    </span>
                </Link>
            </div>
        </section>
    );
}
