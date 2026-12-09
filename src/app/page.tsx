import type { Metadata } from "next";
import Link from "next/link";
import PawIcon from "@/components/branding/PawIcon";
import PetIllustration from "@/components/branding/PetIllustration";

export const metadata: Metadata = {
    title: "PawFinder | Find missing pets",
    description:
        "Browse missing, spotted, and temporarily cared-for pet reports in your community.",
};

export default function Home() {
    return (
        <section className="space-y-12">
            <header className="paw-panel-soft relative grid overflow-hidden p-6 sm:p-10 lg:grid-cols-[1.08fr_.92fr] lg:items-center lg:gap-4 lg:p-12">
                <div className="relative z-10 max-w-2xl">
                    <p className="paw-eyebrow">
                        <PawIcon className="h-4 w-4" />
                        Neighbors helping pets get home
                    </p>
                    <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                        Lost, found, or{" "}
                        <span className="text-brand">looking for home.</span>
                    </h1>
                    <p className="mt-5 max-w-xl text-lg leading-8 text-muted">
                        Every little clue can make a big difference. Browse
                        nearby reports or share what you have seen.
                    </p>
                    <div className="mt-7 flex flex-wrap gap-3">
                        <Link
                            href="/missing"
                            className="paw-button-primary focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                        >
                            Find a missing pet
                            <span aria-hidden="true">→</span>
                        </Link>
                        <Link
                            href="/spotted"
                            className="paw-button-secondary focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                        >
                            Search sightings
                        </Link>
                    </div>
                </div>
                <div className="relative mx-auto mt-8 w-full max-w-sm lg:mt-0 lg:max-w-md">
                    <div
                        aria-hidden="true"
                        className="absolute inset-x-7 bottom-4 top-4 rounded-[45%] bg-amber-100"
                    />
                    <PetIllustration
                        loading="eager"
                        className="relative z-10 w-full drop-shadow-[0_16px_16px_rgba(15,23,42,0.12)]"
                    />
                    <p className="absolute bottom-1 left-1 z-20 rounded-full border border-amber-200 bg-white px-4 py-2 text-sm font-bold text-foreground shadow-sm sm:left-0">
                        Good things happen when we look out for each other.
                    </p>
                </div>
            </header>

            <section
                aria-labelledby="browse-reports-title"
                className="space-y-5"
            >
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <p className="paw-eyebrow">
                            <PawIcon className="h-4 w-4" />
                            Start with a neighborhood
                        </p>
                        <h2
                            id="browse-reports-title"
                            className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl"
                        >
                            How can we help?
                        </h2>
                    </div>
                    <p className="max-w-md text-sm leading-6 text-muted">
                        Small details, shared quickly, can bring pets and
                        families back together.
                    </p>
                </div>
                <div className="grid gap-5 md:grid-cols-2">
                    <Link
                        href="/missing"
                        className="group relative flex min-h-64 flex-col overflow-hidden rounded-[1.75rem] border border-amber-200 bg-alert-soft p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:p-8"
                    >
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-alert shadow-sm">
                            <PawIcon className="h-6 w-6" />
                        </span>
                        <p className="mt-6 text-sm font-bold uppercase tracking-[0.14em] text-amber-800">
                            Looking for a pet
                        </p>
                        <h3 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
                            Help bring a missing pet home
                        </h3>
                        <span className="mt-auto inline-flex items-center gap-2 pt-5 font-bold text-brand group-hover:gap-3">
                            Browse missing reports
                            <span aria-hidden="true">→</span>
                        </span>
                    </Link>
                    <Link
                        href="/spotted"
                        className="group relative flex min-h-64 flex-col overflow-hidden rounded-[1.75rem] border border-teal-200 bg-brand-soft p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:p-8"
                    >
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand shadow-sm">
                            <PawIcon className="h-6 w-6" />
                        </span>
                        <p className="mt-6 text-sm font-bold uppercase tracking-[0.14em] text-brand">
                            Seen a pet around?
                        </p>
                        <h3 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
                            Share a sighting or offer care
                        </h3>
                        <span className="mt-auto inline-flex items-center gap-2 pt-5 font-bold text-brand group-hover:gap-3">
                            Browse spotted reports
                            <span aria-hidden="true">→</span>
                        </span>
                    </Link>
                </div>
            </section>
        </section>
    );
}
