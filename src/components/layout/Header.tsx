"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import PawIcon from "@/components/branding/PawIcon";
import NavLinks from "./NavLinks";
import type { Session } from "next-auth";

export default function Header({ session }: { session: Session | null }) {
    const [isHidden, setIsHidden] = useState(false);

    useEffect(() => {
        let lastY = window.scrollY;
        let directionStart = lastY;
        let direction = 0;
        const desktop = window.matchMedia("(min-width: 64rem)");

        function handleScroll() {
            const maxY = Math.max(
                0,
                document.documentElement.scrollHeight - window.innerHeight,
            );
            const currentY = Math.max(0, Math.min(window.scrollY, maxY));
            const nextDirection = Math.sign(currentY - lastY);

            if (nextDirection && nextDirection !== direction) {
                direction = nextDirection;
                directionStart = lastY;
            }

            if (desktop.matches || currentY <= 12) {
                setIsHidden(false);
            } else if (Math.abs(currentY - directionStart) >= 8) {
                setIsHidden(direction > 0);
            }
            lastY = currentY;
        }

        function handleBreakpointChange() {
            lastY = window.scrollY;
            directionStart = lastY;
            direction = 0;
            setIsHidden(false);
        }

        window.addEventListener("scroll", handleScroll, { passive: true });
        desktop.addEventListener("change", handleBreakpointChange);
        return () => {
            window.removeEventListener("scroll", handleScroll);
            desktop.removeEventListener("change", handleBreakpointChange);
        };
    }, []);

    return (
        <header
            onFocusCapture={() => setIsHidden(false)}
            className={`sticky top-0 z-10 border-b border-border bg-white/95 shadow-sm backdrop-blur-xl transition-transform duration-300 ease-out motion-reduce:transition-none lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-72 lg:translate-y-0 lg:flex-col lg:overflow-y-auto lg:border-r lg:border-b-0 lg:shadow-none lg:transition-none ${isHidden ? "-translate-y-full" : "translate-y-0"}`}
        >
            <div className="flex items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:block lg:px-7 lg:py-9">
                <div className="min-w-0">
                    <Link
                        href="/"
                        aria-label="PawFinder home"
                        className="flex items-center gap-3 text-lg font-bold tracking-tight text-foreground"
                    >
                        <span
                            aria-hidden="true"
                            className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand shadow-inner"
                        >
                            <PawIcon className="h-7 w-7" />
                        </span>
                        <span className="min-w-0">
                            <span className="block">PawFinder</span>
                            <span className="mt-0.5 hidden text-xs font-medium tracking-normal text-muted lg:block">
                                Neighbors helping pets get home
                            </span>
                        </span>
                    </Link>
                </div>
                <Suspense fallback={<div className="h-10 w-10 lg:hidden" />}>
                    <NavLinks
                        isAuthenticated={Boolean(session)}
                        role={session?.user.role}
                    />
                </Suspense>
            </div>
        </header>
    );
}
