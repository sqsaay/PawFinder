import Link from "next/link";
import type { ReactNode } from "react";
import PawIcon from "./PawIcon";

/**
 * Centered mini brand mark placed at the top of feature & auth cards, matching the reference card header.
 */
export function BuddyBrandMark({ className = "" }: { className?: string }) {
    return (
        <div
            className={`inline-flex items-center justify-center gap-2 text-base font-bold tracking-tight text-foreground ${className}`}
        >
            <span className="grid h-7 w-7 place-items-center rounded-xl bg-white/90 text-brand shadow-sm ring-1 ring-teal-700/10">
                <PawIcon className="h-4 w-4" />
            </span>
            <span>pawfinder.</span>
        </div>
    );
}

/**
 * Section heading with the signature rounded soft capsule pill behind the left side of the title.
 */
export function BuddyPillHeading({
    children,
    as: Tag = "h1",
    tone = "brand",
    className = "",
}: {
    children: ReactNode;
    as?: "h1" | "h2" | "p";
    tone?: "brand" | "alert";
    className?: string;
}) {
    const pillBg =
        tone === "alert"
            ? "bg-amber-100/90 border border-amber-200/70"
            : "bg-teal-100/80 border border-teal-200/70";

    return (
        <div className={`relative inline-flex items-center ${className}`}>
            <span
                aria-hidden="true"
                className={`absolute -left-5 h-9 w-[72%] rounded-full sm:h-11 ${pillBg}`}
            />
            <Tag className="relative z-10 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                {children}
            </Tag>
        </div>
    );
}

/**
 * Minimal step progress indicator (elongated active bar + soft dots).
 */
export function BuddyStepDots({
    total = 3,
    active = 0,
    className = "",
}: {
    total?: number;
    active?: number;
    className?: string;
}) {
    return (
        <div
            aria-hidden="true"
            className={`inline-flex items-center justify-center gap-1.5 ${className}`}
        >
            {Array.from({ length: total }).map((_, index) => (
                <span
                    key={index}
                    className={
                        index === active
                            ? "h-1 w-6 rounded-full bg-foreground"
                            : "h-1.5 w-1.5 rounded-full bg-foreground/25"
                    }
                />
            ))}
        </div>
    );
}

/**
 * Signature bottom bar with optional left back link / helper slot and bottom-right corner-docked action button.
 */
export function BuddyCornerDock({
    href,
    label,
    backHref,
    backLabel = "Back",
    leftSlot,
    disabled = false,
    type = "button",
}: {
    href?: string;
    label: string;
    backHref?: string;
    backLabel?: string;
    leftSlot?: ReactNode;
    disabled?: boolean;
    type?: "button" | "submit";
}) {
    const dockClass =
        "inline-flex min-h-12 items-center justify-center gap-2 rounded-tl-[1.35rem] bg-foreground px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-brand focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55";

    return (
        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
            <div className="flex items-center gap-2 pl-6 sm:pl-8">
                {leftSlot}
                {backHref && (
                    <Link
                        href={backHref}
                        aria-label={backLabel}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-muted transition-colors hover:bg-white/80 hover:text-foreground focus-visible:ring-2 focus-visible:ring-brand"
                    >
                        &lsaquo;
                    </Link>
                )}
            </div>
            {href ? (
                <Link href={href} className={dockClass}>
                    <span>{label}</span>
                    <span aria-hidden="true">&rsaquo;</span>
                </Link>
            ) : (
                <button type={type} disabled={disabled} className={dockClass}>
                    <span>{label}</span>
                    <span aria-hidden="true">&rsaquo;</span>
                </button>
            )}
        </div>
    );
}
