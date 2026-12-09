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
        const desktop = window.matchMedia("(min-width: 48rem)");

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
            className={`sticky top-0 z-30 overflow-visible border-b border-border/80 bg-brand-soft/85 backdrop-blur-md transition-transform duration-300 ease-out motion-reduce:transition-none md:translate-y-0 ${isHidden ? "-translate-y-full" : "translate-y-0"}`}
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-[62%] rounded-r-[4rem] bg-white/95 sm:w-[48%] lg:w-[42%]"
            />
            <div className="relative mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-6 px-5 py-3 sm:px-8">
                <Link
                    href="/"
                    aria-label="PawFinder home"
                    className="flex shrink-0 items-center gap-3 text-lg font-bold tracking-tight text-foreground"
                >
                    <span
                        aria-hidden="true"
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-soft p-1.5 ring-1 ring-teal-700/15"
                    >
                        <PawIcon className="h-8 w-8" />
                    </span>
                    <span className="hidden sm:inline">pawfinder.</span>
                </Link>
                <Suspense fallback={<div className="h-10 w-10 md:hidden" />}>
                    <NavLinks
                        isAuthenticated={Boolean(session)}
                        role={session?.user.role}
                    />
                </Suspense>
            </div>
        </header>
    );
}
