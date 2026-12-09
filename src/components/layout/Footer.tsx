import Link from "next/link";

export default function Footer() {
    return (
        <footer className="border-t border-teal-100 bg-brand-soft/80 px-5 py-7 text-sm text-muted sm:px-8">
            <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p>
                    <span className="font-bold text-foreground">
                        pawfinder.
                    </span>{" "}
                    — helping communities find their way back to their pets.
                </p>
                <nav aria-label="Footer navigation">
                    <ul className="flex flex-wrap gap-2">
                        <li>
                            <Link
                                href="/missing"
                                className="inline-flex min-h-11 items-center rounded-full bg-white px-4 py-2 font-semibold text-foreground ring-1 ring-border transition-colors hover:border-brand hover:bg-white hover:text-brand"
                            >
                                missing pets
                            </Link>
                        </li>
                        <li>
                            <Link
                                href="/spotted"
                                className="inline-flex min-h-11 items-center rounded-full bg-white px-4 py-2 font-semibold text-foreground ring-1 ring-border transition-colors hover:border-brand hover:bg-white hover:text-brand"
                            >
                                spotted &amp; in care
                            </Link>
                        </li>
                    </ul>
                </nav>
                <p>&copy; pawfinder.</p>
            </div>
        </footer>
    );
}
