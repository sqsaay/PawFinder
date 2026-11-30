import Link from "next/link";

export default function Footer() {
    return (
        <footer className="border-t border-border bg-surface px-5 py-6 text-sm text-muted sm:px-8">
            <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p>
                    <span className="font-semibold text-foreground">
                        PawFinder
                    </span>{" "}
                    — helping communities find their way back to their pets.
                </p>
                <nav aria-label="Footer navigation">
                    <ul className="flex flex-wrap gap-x-5 gap-y-2">
                        <li>
                            <Link
                                href="/missing"
                                className="underline underline-offset-4 hover:text-foreground"
                            >
                                Missing pets
                            </Link>
                        </li>
                        <li>
                            <Link
                                href="/spotted"
                                className="underline underline-offset-4 hover:text-foreground"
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
