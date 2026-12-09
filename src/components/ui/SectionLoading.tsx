export default function SectionLoading({
    label = "Loading...",
}: {
    label?: string;
}) {
    return (
        <section
            role="status"
            aria-label={label}
            className="paw-panel-soft space-y-4 p-6"
        >
            <p className="text-sm font-semibold text-muted">{label}</p>
            <div className="flex items-center gap-3" aria-hidden="true">
                <span className="h-10 w-10 animate-pulse rounded-full bg-border" />
                <div className="flex-1 space-y-2">
                    <span className="block h-3 w-3/4 animate-pulse rounded-full bg-border" />
                    <span className="block h-3 w-1/2 animate-pulse rounded-full bg-border" />
                </div>
            </div>
        </section>
    );
}
