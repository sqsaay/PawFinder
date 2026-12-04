import Link from "next/link";

export default function Footer() {
    return (
        <footer className="border-t border-teal-100 bg-brand-soft/70 px-5 py-7 text-sm text-muted sm:px-8">
            <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p>
                    <span className="font-semibold text-foreground">
                        PawFinder
                    </span>{" "}
                    — helping communities find their way back to their pets.
                </p>
                <nav aria-label="Footer navigation">
                    <ul className="flex flex-wrap gap-2">
                        <li>
                            <Link
                                href="/missing"
                                className="inline-flex min-h-11 items-center rounded-full bg-white/80 px-4 py-2 font-semibold text-brand transition-colors hover:bg-white"
                            >
                                Missing pets
                            </Link>
                        </li>
                        <li>
                            <Link
                                href="/spotted"
                                className="inline-flex min-h-11 items-center rounded-full bg-white/80 px-4 py-2 font-semibold text-brand transition-colors hover:bg-white"
                            >
                                Spotted & in care
                            </Link>
                        </li>
                    </ul>
                </nav>
                <p>&copy; PawFinder</p>
            </div>
        </footer>
    );
}
