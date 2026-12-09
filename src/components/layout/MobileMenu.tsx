"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

const menuStyles =
    "absolute top-[calc(100%+0.5rem)] right-5 w-[min(18rem,calc(100%-2.5rem))] rounded-3xl border border-border bg-surface p-2.5 shadow-2xl shadow-black/15 transition-[opacity,translate,visibility] duration-200 ease-out motion-reduce:transition-none sm:right-8 md:hidden";
const openMenuStyles = "visible translate-y-0 opacity-100";
const closedMenuStyles =
    "invisible pointer-events-none -translate-y-2 opacity-0";

export default function MobileMenu({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const navRef = useRef<HTMLElement>(null);

    useEffect(() => {
        if (!isOpen) return;

        function hideMenuIfOutside(target: EventTarget | null) {
            return (
                target instanceof Node &&
                !buttonRef.current?.contains(target) &&
                !navRef.current?.contains(target)
            );
        }

        function hideMenuOnPointerDown(event: PointerEvent) {
            if (hideMenuIfOutside(event.target)) setIsOpen(false);
        }

        function hideMenuOnKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setIsOpen(false);
                buttonRef.current?.focus();
            }
        }

        function hideMenuOnFocusIn(event: FocusEvent) {
            if (hideMenuIfOutside(event.target)) setIsOpen(false);
        }

        function hideMenuOnScroll() {
            setIsOpen(false);
        }

        const desktop = window.matchMedia("(min-width: 48rem)");
        function handleBreakpointChange(event: MediaQueryListEvent) {
            if (event.matches) setIsOpen(false);
        }

        document.addEventListener("pointerdown", hideMenuOnPointerDown);
        document.addEventListener("keydown", hideMenuOnKeyDown);
        document.addEventListener("focusin", hideMenuOnFocusIn);
        window.addEventListener("scroll", hideMenuOnScroll, { passive: true });
        desktop.addEventListener("change", handleBreakpointChange);
        return () => {
            document.removeEventListener("pointerdown", hideMenuOnPointerDown);
            document.removeEventListener("keydown", hideMenuOnKeyDown);
            document.removeEventListener("focusin", hideMenuOnFocusIn);
            window.removeEventListener("scroll", hideMenuOnScroll);
            desktop.removeEventListener("change", handleBreakpointChange);
        };
    }, [isOpen]);

    return (
        <>
            <button
                ref={buttonRef}
                type="button"
                aria-expanded={isOpen}
                aria-controls="mobile-navigation"
                aria-label={
                    isOpen ? "Close navigation menu" : "Open navigation menu"
                }
                onClick={() => setIsOpen((open) => !open)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white text-foreground transition-colors hover:bg-brand-soft focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 md:hidden"
            >
                <span aria-hidden="true" className="relative block h-5 w-5">
                    <span
                        className={`absolute top-1 left-0 h-0.5 w-full rounded-full bg-current transition-transform duration-200 motion-reduce:transition-none ${isOpen ? "translate-y-1.5 rotate-45" : ""}`}
                    />
                    <span
                        className={`absolute top-2.5 left-0 h-0.5 w-full rounded-full bg-current transition-opacity duration-200 motion-reduce:transition-none ${isOpen ? "opacity-0" : "opacity-100"}`}
                    />
                    <span
                        className={`absolute top-4 left-0 h-0.5 w-full rounded-full bg-current transition-transform duration-200 motion-reduce:transition-none ${isOpen ? "-translate-y-1.5 -rotate-45" : ""}`}
                    />
                </span>
            </button>
            <nav
                ref={navRef}
                id="mobile-navigation"
                aria-label="Mobile navigation"
                onClick={(event) => {
                    if (
                        event.target instanceof Element &&
                        event.target.closest("a")
                    ) {
                        setIsOpen(false);
                    }
                }}
                className={`${menuStyles} ${isOpen ? openMenuStyles : closedMenuStyles}`}
            >
                {children}
            </nav>
        </>
    );
}
