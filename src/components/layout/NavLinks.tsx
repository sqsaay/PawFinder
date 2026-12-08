import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useRef } from "react";
import MobileMenu from "./MobileMenu";
import { signOutAction } from "@/lib/actions/accounts-actions";

// Styles for navigation links
// It is easier to read when separated from the component logic and easier to maintain
const linkStyles =
    "block min-h-11 rounded-xl px-4 py-3 text-sm font-semibold transition-all focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";
const activeLinkStyles =
    "bg-brand-soft text-brand shadow-sm ring-1 ring-inset ring-teal-700/15";
const inactiveLinkStyles =
    "text-muted hover:translate-x-0.5 hover:bg-slate-50 hover:text-foreground";

export default function NavLinks({
    isAuthenticated,
}: {
    isAuthenticated: boolean;
}) {
    const pathname = usePathname();
    const signOutDialog = useRef<HTMLDialogElement>(null);
    const cancelSignOut = useRef<HTMLButtonElement>(null);
    const dialogTitle = useId();
    const dialogDescription = useId();
    const links = [
        { href: "/", label: "Home" },
        { href: "/missing", label: "Missing pets" },
        { href: "/spotted", label: "Spotted & in care" },
    ];
    if (isAuthenticated) {
        links.push({ href: "/dashboard", label: "Dashboard" });
    } else {
        links.push({ href: "/login", label: "Sign in" });
        links.push({ href: "/register", label: "Create account" });
    }

    return (
        <MobileMenu>
            <ul className="flex flex-col gap-1.5">
                {links.map(({ href, label }) => {
                    // if the current pathname matches the link href, mark it as active. Or if the link is not the root, check if the pathname starts with the link href.
                    const isActive =
                        pathname === href ||
                        (href !== "/" && pathname.startsWith(`${href}/`));

                    return (
                        // key is a unique identifier for each link, using the href as it is unique
                        <li key={href}>
                            {/* for the aria-current attribute, set it to "page" if the link is active, otherwise undefined. This helps assistive technologies understand which page is currently active. */}
                            {/* for the className attribute, check if the link is active and apply the appropriate styles */}
                            <Link
                                href={href}
                                aria-current={(() => {
                                    if (isActive) return "page";
                                    return undefined;
                                })()}
                                className={`${linkStyles} ${isActive ? activeLinkStyles : inactiveLinkStyles}`}
                            >
                                {label}
                            </Link>
                        </li>
                    );
                })}
                {isAuthenticated && (
                    <li>
                        <button
                            type="button"
                            aria-haspopup="dialog"
                            onClick={() => {
                                signOutDialog.current?.showModal();
                                cancelSignOut.current?.focus();
                            }}
                            className={`${linkStyles} w-full text-left ${inactiveLinkStyles}`}
                        >
                            Sign out
                        </button>
                        <dialog
                            ref={signOutDialog}
                            aria-labelledby={dialogTitle}
                            aria-describedby={dialogDescription}
                            className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-border bg-surface p-6 text-foreground shadow-xl backdrop:bg-slate-950/45"
                        >
                            <h2 id={dialogTitle} className="text-xl font-bold">
                                Sign out?
                            </h2>
                            <p id={dialogDescription} className="mt-2 text-sm text-muted">
                                Are you sure you want to sign out of PawFinder?
                            </p>
                            <form action={signOutAction} className="mt-6 flex flex-wrap justify-end gap-3">
                                <button
                                    ref={cancelSignOut}
                                    type="button"
                                    onClick={() => signOutDialog.current?.close()}
                                    className={`${linkStyles} border border-border ${inactiveLinkStyles}`}
                                >
                                    Cancel
                                </button>
                                <button type="submit" className={`${linkStyles} bg-brand text-white`}>
                                    Sign out
                                </button>
                            </form>
                        </dialog>
                    </li>
                )}
            </ul>
        </MobileMenu>
    );
}
