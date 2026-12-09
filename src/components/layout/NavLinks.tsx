"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActionState, useId, useRef } from "react";
import Modal from "@/components/ui/Modal";
import { signOutAction } from "@/lib/actions/accounts-actions";
import type { SignOutActionState } from "@/lib/db/interfaces/accounts";
import MobileMenu from "./MobileMenu";

const primaryLinks = [
    { href: "/", label: "Home" },
    { href: "/missing", label: "Missing pets" },
    { href: "/spotted", label: "Spotted & care" },
];

const desktopLinkBase =
    "inline-flex min-h-10 items-center rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.15em] transition-colors focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";
const mobileLinkBase =
    "inline-flex min-h-11 w-full items-center rounded-full px-5 py-3 text-sm font-semibold transition-all focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";

function SignInIcon({ className }: { className: string }) {
    return (
        <svg
            aria-hidden="true"
            className={className}
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            viewBox="0 0 24 24"
        >
            <path d="M14 8l4 4-4 4M18 12H8" />
            <path d="M12 4h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6" />
        </svg>
    );
}

function SignOutIcon({ className }: { className: string }) {
    return (
        <svg
            aria-hidden="true"
            className={className}
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            viewBox="0 0 24 24"
        >
            <path d="M10 8l-4 4 4 4M6 12h10" />
            <path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6" />
        </svg>
    );
}

function MobileLinkIcon({ href }: { href: string }) {
    const className = "mr-3 h-5 w-5 shrink-0";
    const iconProps = {
        "aria-hidden": true as const,
        className,
        fill: "none",
        stroke: "currentColor",
        strokeLinecap: "round" as const,
        strokeLinejoin: "round" as const,
        strokeWidth: 1.8,
        viewBox: "0 0 24 24",
    };

    if (href === "/login") {
        return <SignInIcon className={className} />;
    }

    if (href === "/") {
        return (
            <svg {...iconProps}>
                <path d="m3 10 9-7 9 7" />
                <path d="M5 9v12h14V9M9 21v-7h6v7" />
            </svg>
        );
    }

    if (href === "/missing") {
        return (
            <svg {...iconProps}>
                <circle cx="7" cy="8" r="1.5" />
                <circle cx="12" cy="6" r="1.5" />
                <circle cx="17" cy="8" r="1.5" />
                <circle cx="19" cy="13" r="1.5" />
                <path d="M5.5 16c0-2.6 2.9-4.5 6.5-4.5s6.5 1.9 6.5 4.5-2.1 3.5-4 2.5c-1.6-.8-3.4-.8-5 0-1.9 1-4-.2-4-2.5Z" />
            </svg>
        );
    }

    if (href === "/spotted") {
        return (
            <svg {...iconProps}>
                <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
            </svg>
        );
    }

    if (href === "/dashboard") {
        return (
            <svg {...iconProps}>
                <rect x="4" y="4" width="6" height="6" rx="1" />
                <rect x="14" y="4" width="6" height="6" rx="1" />
                <rect x="4" y="14" width="6" height="6" rx="1" />
                <rect x="14" y="14" width="6" height="6" rx="1" />
            </svg>
        );
    }

    if (href === "/admin") {
        return (
            <svg {...iconProps}>
                <path d="M12 3 20 6v5c0 5-3.4 8.3-8 10-4.6-1.7-8-5-8-10V6l8-3Z" />
                <path d="m9 12 2 2 4-4" />
            </svg>
        );
    }

    if (href === "/api-doc") {
        return (
            <svg {...iconProps}>
                <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z" />
                <path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8M8 10h8" />
            </svg>
        );
    }

    if (href === "/register") {
        return (
            <svg {...iconProps}>
                <circle cx="9" cy="8" r="3" />
                <path d="M3 20v-1a6 6 0 0 1 12 0v1M19 8v6m-3-3h6" />
            </svg>
        );
    }

    return null;
}

export default function NavLinks({
    isAuthenticated,
    role,
}: {
    isAuthenticated: boolean;
    role?: "USER" | "ADMIN";
}) {
    const pathname = usePathname();
    const signOutDialog = useRef<HTMLDialogElement>(null);
    const cancelSignOut = useRef<HTMLButtonElement>(null);
    const dialogTitle = useId();
    const dialogDescription = useId();
    const initialSignOutState: SignOutActionState = { message: "" };
    const [signOutState, signOutFormAction, signingOut] = useActionState(
        signOutAction,
        initialSignOutState,
    );
    const links = [...primaryLinks];
    if (isAuthenticated) {
        links.push({ href: "/dashboard", label: "Dashboard" });
        if (role === "ADMIN") {
            links.push({ href: "/admin", label: "Admin" });
            links.push({ href: "/api-doc", label: "API docs" });
        }
    }

    function isActive(href: string) {
        return (
            pathname === href ||
            (href !== "/" && pathname.startsWith(`${href}/`))
        );
    }

    function openSignOutDialog() {
        signOutDialog.current?.showModal();
        cancelSignOut.current?.focus();
    }

    const mobileLinks = [...links];
    if (!isAuthenticated) {
        mobileLinks.push(
            { href: "/login", label: "Sign in" },
            { href: "/register", label: "Create account" },
        );
    }

    return (
        <>
            <nav
                aria-label="Primary navigation"
                className="hidden flex-1 items-center justify-between gap-6 pl-4 md:flex"
            >
                <ul className="flex items-center gap-1 lg:gap-4">
                    {links.map(({ href, label }) => {
                        const active = isActive(href);
                        return (
                            <li key={href}>
                                <Link
                                    href={href}
                                    aria-current={active ? "page" : undefined}
                                    className={`${desktopLinkBase} ${
                                        active
                                            ? "bg-foreground text-white"
                                            : "text-foreground/80 hover:text-brand"
                                    }`}
                                >
                                    {label}
                                </Link>
                            </li>
                        );
                    })}
                </ul>

                {isAuthenticated ? (
                    <button
                        type="button"
                        onClick={openSignOutDialog}
                        className={`${desktopLinkBase} gap-2 text-foreground hover:bg-white/80 hover:text-brand`}
                    >
                        <SignOutIcon className="h-4 w-4" />
                        <span>Sign out</span>
                    </button>
                ) : (
                    <Link
                        href="/login"
                        aria-current={
                            isActive("/login") || isActive("/register")
                                ? "page"
                                : undefined
                        }
                        className={`${desktopLinkBase} gap-2 ${
                            isActive("/login") || isActive("/register")
                                ? "bg-foreground text-white"
                                : "text-foreground hover:bg-white/80 hover:text-brand"
                        }`}
                    >
                        <SignInIcon className="h-4 w-4" />
                        <span>Sign in</span>
                    </Link>
                )}
            </nav>

            <div className="flex items-center gap-2 md:hidden">
                {!isAuthenticated && (
                    <Link
                        href="/login"
                        aria-current={
                            isActive("/login") || isActive("/register")
                                ? "page"
                                : undefined
                        }
                        className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors focus-visible:ring-2 focus-visible:ring-brand ${
                            isActive("/login") || isActive("/register")
                                ? "bg-foreground text-white"
                                : "bg-white/90 text-foreground ring-1 ring-border hover:text-brand"
                        }`}
                    >
                        <SignInIcon className="h-3.5 w-3.5" />
                        <span>Sign in</span>
                    </Link>
                )}
                <MobileMenu>
                    <ul className="flex flex-col gap-1.5">
                        {mobileLinks.map(({ href, label }) => {
                            const active = isActive(href);
                            return (
                                <li key={href}>
                                    <Link
                                        href={href}
                                        aria-current={
                                            active ? "page" : undefined
                                        }
                                        className={`${mobileLinkBase} ${
                                            active
                                                ? "bg-foreground text-white shadow-sm"
                                                : "text-muted hover:bg-brand-soft hover:text-foreground"
                                        }`}
                                    >
                                        <MobileLinkIcon href={href} />
                                        {label}
                                    </Link>
                                </li>
                            );
                        })}
                        {isAuthenticated && (
                            <li>
                                <button
                                    type="button"
                                    onClick={openSignOutDialog}
                                    className={`${mobileLinkBase} w-full text-left text-muted hover:bg-brand-soft hover:text-foreground`}
                                >
                                    <SignOutIcon className="mr-3 h-5 w-5 shrink-0" />
                                    Sign out
                                </button>
                            </li>
                        )}
                    </ul>
                </MobileMenu>
            </div>

            <Modal
                ref={signOutDialog}
                onClick={(event) => {
                    if (signingOut) event.preventDefault();
                }}
                aria-labelledby={dialogTitle}
                aria-describedby={dialogDescription}
                className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl border border-border bg-surface p-6 text-foreground shadow-xl backdrop:bg-slate-950/45"
            >
                <h2 id={dialogTitle} className="text-xl font-bold">
                    Sign out?
                </h2>
                <p id={dialogDescription} className="mt-2 text-sm text-muted">
                    Are you sure you want to sign out of PawFinder?
                </p>
                <form action={signOutFormAction} className="mt-6 space-y-4">
                    {signingOut && (
                        <p
                            role="status"
                            aria-live="polite"
                            className="flex items-center gap-2 text-sm font-semibold text-brand"
                        >
                            <span
                                aria-hidden="true"
                                className="h-4 w-4 animate-spin rounded-full border-2 border-brand border-r-transparent"
                            />
                            Logging out...
                        </p>
                    )}
                    {signOutState.message && (
                        <p role="alert" className="text-sm text-alert">
                            {signOutState.message}
                        </p>
                    )}
                    <div className="flex flex-wrap justify-end gap-3">
                        <button
                            ref={cancelSignOut}
                            type="button"
                            disabled={signingOut}
                            onClick={() => signOutDialog.current?.close()}
                            className="paw-button-secondary disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={signingOut}
                            className="paw-button-primary min-w-28 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            <SignOutIcon className="h-4 w-4" />
                            {signingOut ? "Logging out..." : "Sign out"}
                        </button>
                    </div>
                </form>
            </Modal>
        </>
    );
}
