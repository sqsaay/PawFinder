"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import PawIcon from "@/components/branding/PawIcon";
import MobileMenu from "./MobileMenu";

const primaryLinks = [
    { href: "/", label: "Home" },
    { href: "/missing", label: "Missing pets" },
    { href: "/spotted", label: "Spotted & care" },
    { href: "/dashboard", label: "Dashboard" },
];

const mobileAllLinks = [
    ...primaryLinks,
    { href: "/login", label: "Sign in" },
    { href: "/register", label: "Create account" },
];

const desktopLinkBase =
    "inline-flex min-h-10 items-center text-xs font-semibold uppercase tracking-[0.15em] transition-colors focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 rounded-full px-3 py-1.5";

const mobileLinkStyles =
    "block min-h-11 rounded-full px-5 py-3 text-sm font-semibold transition-all focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";

export default function NavLinks() {
    const pathname = usePathname();

    function isLinkActive(href: string) {
        return (
            pathname === href ||
            (href !== "/" && pathname.startsWith(`${href}/`))
        );
    }

    const loginActive = isLinkActive("/login") || isLinkActive("/register");

    return (
        <>
            {/* Desktop horizontal navigation matching the clean minimalist bar */}
            <nav
                aria-label="Primary navigation"
                className="hidden flex-1 items-center justify-between gap-6 pl-4 md:flex"
            >
                <ul className="flex items-center gap-2 lg:gap-4">
                    {primaryLinks.map(({ href, label }) => {
                        const isActive = isLinkActive(href);
                        return (
                            <li key={href}>
                                <Link
                                    href={href}
                                    aria-current={isActive ? "page" : undefined}
                                    className={`${desktopLinkBase} ${
                                        isActive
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

                {/* Right-aligned Sign in action */}
                <Link
                    href="/login"
                    aria-current={loginActive ? "page" : undefined}
                    className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em] transition-colors focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${
                        loginActive
                            ? "bg-foreground text-white"
                            : "text-foreground hover:bg-white/80 hover:text-brand"
                    }`}
                >
                    <PawIcon className="h-4 w-4" />
                    <span>Sign in</span>
                </Link>
            </nav>

            {/* Mobile menu trigger & dropdown */}
            <div className="flex items-center gap-2 md:hidden">
                <Link
                    href="/login"
                    aria-current={loginActive ? "page" : undefined}
                    className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors focus-visible:ring-2 focus-visible:ring-brand ${
                        loginActive
                            ? "bg-foreground text-white"
                            : "bg-white/90 text-foreground ring-1 ring-border hover:text-brand"
                    }`}
                >
                    <PawIcon className="h-3.5 w-3.5" />
                    <span>Sign in</span>
                </Link>
                <MobileMenu>
                    <ul className="flex flex-col gap-1.5">
                        {mobileAllLinks.map(({ href, label }) => {
                            const isActive = isLinkActive(href);
                            return (
                                <li key={href}>
                                    <Link
                                        href={href}
                                        aria-current={
                                            isActive ? "page" : undefined
                                        }
                                        className={`${mobileLinkStyles} ${
                                            isActive
                                                ? "bg-foreground text-white shadow-sm"
                                                : "text-muted hover:bg-brand-soft hover:text-foreground"
                                        }`}
                                    >
                                        {label}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </MobileMenu>
            </div>
        </>
    );
}
