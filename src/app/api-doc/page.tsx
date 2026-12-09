import type { Metadata } from "next";
import "swagger-ui-react/swagger-ui.css";
import ApiDocumentation from "@/components/ui/ApiDocumentation";

export const metadata: Metadata = {
    title: "API documentation | PawFinder",
    description: "Explore and test the PawFinder API.",
    robots: { index: false, follow: false },
};

export default function ApiDocsPage() {
    return (
        <div className="rounded-xl bg-white p-4 text-slate-900 [color-scheme:light] sm:p-6">
            <ApiDocumentation />
        </div>
    );
}
