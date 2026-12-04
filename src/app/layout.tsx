// Root Document, metadata, global styles

import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { connection } from "next/server";
import { Suspense } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ScrollToTop from "@/components/ux/ScrollToTop";
import { auth } from "@/lib/auth/auth";
import "./globals.css";

const inter = Inter({
    variable: "--font-inter",
    subsets: ["latin"],
    weight: ["400", "500", "600"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
    variable: "--font-plus-jakarta-sans",
    subsets: ["latin"],
    weight: ["600", "700"],
});

export const metadata: Metadata = {
    title: "PawFinder | Find missing pets",
    description:
        "Browse missing, spotted, and temporarily cared-for pet reports in your community.",
};

async function HeaderWithSession() {
    await connection();
    const session = await auth();
    return <Header session={session} />;
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
    return (
        // antialiased is a class that applies font smoothing to improve the appearance of text on the screen.
        <html
            lang="en"
            className={`${inter.variable} ${plusJakartaSans.variable} h-full antialiased`}
        >
            <body className="min-h-full">
                <a href="#main-content" className="skip-link">
                    Skip to main content
                </a>
                {/* Suspense is used to wrap components that may have asynchronous behavior, providing a fallback UI while they are loading. In this case, it wraps the ScrollToTop component. This ensures that if ScrollToTop has any asynchronous logic, the UI will not break and will show the fallback (null) until it is ready. The fallback can be replaced with any other React node to display a loading indicator if desired. */}
                <Suspense fallback={null}>
                    <ScrollToTop />
                </Suspense>
                <Suspense fallback={<Header session={null} />}>
                    <HeaderWithSession />
                </Suspense>
                <div className="flex min-h-screen flex-col lg:pl-72">
                    <main
                        id="main-content"
                        className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14"
                    >
                        {children}
                    </main>
                    <Footer />
                </div>
            </body>
        </html>
    );
}
