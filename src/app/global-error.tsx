"use client";

import { useEffect } from "react";
import "./globals.css";

export default function GlobalError({
    error,
    retry,
}: {
    error: Error;
    retry: () => void;
}) {
    useEffect(() => {
        console.error("Application error:", error);
    }, [error]);

    return (
        <html lang="en">
            <head>
                <title>Something went wrong | PawFinder</title>
            </head>
            <body className="p-6 sm:p-10">
                <main
                    role="alert"
                    className="paw-panel-soft mx-auto max-w-2xl space-y-4 p-6 sm:p-10"
                >
                    <p className="paw-eyebrow">Something went wrong</p>
                    <h1 className="text-3xl font-bold tracking-tight">
                        We couldn&apos;t open PawFinder
                    </h1>
                    <p className="leading-7 text-muted">
                        Please try again or return home.
                    </p>
                    <div className="flex flex-wrap gap-3">
                        <button
                            type="button"
                            onClick={retry}
                            className="paw-button-primary"
                        >
                            Try again
                        </button>
                        <a href="/" className="paw-button-secondary">
                            Back to home
                        </a>
                    </div>
                </main>
            </body>
        </html>
    );
}
