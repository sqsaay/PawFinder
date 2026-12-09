import "swagger-ui-react/swagger-ui.css";
import ApiDocumentation from "@/components/ui/ApiDocumentation";

export default function ApiDocsPage() {
    return (
        <div className="rounded-xl bg-white p-4 text-slate-900 [color-scheme:light] sm:p-6">
            <ApiDocumentation />
        </div>
    );
}
