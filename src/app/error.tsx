"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export default function ErrorPage({
    error,
    retry,
}: {
    error: Error;
    retry: () => void;
}) {
    const pathname = usePathname();

    useEffect(() => {
        console.error("Page error:", error);
    }, [error]);

    let title = "We couldn't load this page";
    let message =
        "Something went wrong while opening this page. Please try again.";
    let href = "/";
    let linkLabel = "Back to home";

    if (pathname === "/missing") {
        title = "We couldn't load missing pet reports";
        message = "Please try again to browse missing pets.";
    } else if (pathname === "/spotted") {
        title = "We couldn't load sightings";
        message =
            "Please try again to browse spotted pets and pets in temporary care.";
    } else if (pathname === "/reports/new") {
        title = "We couldn't open the report form";
        message = "Please try again to create your report or update.";
        href = "/reports";
        linkLabel = "View your reports";
    } else if (/^\/reports\/[^/]+\/edit$/.test(pathname)) {
        title = "We couldn't open this report for editing";
        message = "Please try again to update your report.";
        href = "/reports";
        linkLabel = "View your reports";
    } else if (pathname === "/reports") {
        title = "We couldn't load your reports";
        message = "Please try again to view your open and resolved reports.";
        href = "/dashboard";
        linkLabel = "Back to dashboard";
    } else if (/^\/reports\/[^/]+$/.test(pathname)) {
        title = "We couldn't load this pet report";
        message = "Please try again to view the report and its updates.";
        href = "/missing";
        linkLabel = "Browse missing pets";
    } else if (pathname === "/inbox") {
        title = "We couldn't load your inbox";
        message = "Please try again to view your conversations.";
        href = "/dashboard";
        linkLabel = "Back to dashboard";
    } else if (pathname.startsWith("/inbox/")) {
        title = "We couldn't load this conversation";
        message = "Please try again to view your messages.";
        href = "/inbox";
        linkLabel = "Back to inbox";
    } else if (pathname === "/dashboard") {
        title = "We couldn't load your dashboard";
        message = "Please try again to view your reports and conversations.";
    } else if (pathname === "/profile") {
        title = "We couldn't load your profile";
        message = "Please try again to view your account and preferences.";
        href = "/dashboard";
        linkLabel = "Back to dashboard";
    } else if (pathname === "/admin" || pathname.startsWith("/admin/")) {
        title = "We couldn't load the admin dashboard";
        message = "Please try again to review users and reports.";
    } else if (pathname === "/login") {
        title = "We couldn't open the sign-in page";
        message = "Please try again to sign in.";
    } else if (pathname === "/register") {
        title = "We couldn't open the registration page";
        message = "Please try again to create an account.";
    } else if (pathname === "/api-doc") {
        title = "We couldn't load the API documentation";
        message = "Please try again to explore the API.";
        href = "/admin";
        linkLabel = "Back to admin";
    } else if (pathname === "/location-picker") {
        title = "We couldn't load the location picker";
        message = "Please try again to choose a location.";
    }

    return (
        <section
            role="alert"
            className="paw-panel-soft mx-auto max-w-2xl space-y-4 p-6 sm:p-10"
        >
            <p className="paw-eyebrow">Something went wrong</p>
            <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
            <p className="leading-7 text-muted">{message}</p>
            <div className="flex flex-wrap gap-3">
                <button
                    type="button"
                    onClick={retry}
                    className="paw-button-primary"
                >
                    Try again
                </button>
                <Link href={href} className="paw-button-secondary">
                    {linkLabel}
                </Link>
            </div>
        </section>
    );
}
