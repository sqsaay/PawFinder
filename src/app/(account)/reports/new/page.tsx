import Link from "next/link";

export default function NewReportPage() {
    return (
        <section aria-labelledby="new-report-title" className="space-y-8">
            <header className="space-y-2">
                <p className="text-sm font-semibold text-brand">
                    Help find pets
                </p>
                <h1
                    id="new-report-title"
                    className="text-3xl font-bold tracking-tight sm:text-4xl"
                >
                    Create a report
                </h1>
                <p className="max-w-2xl leading-7 text-muted">
                    Report a missing pet, spotted animal, or one you're
                    temporarily caring for.
                </p>
            </header>

            <form className="space-y-6">
                <fieldset className="space-y-3">
                    <legend className="font-semibold text-foreground">
                        Report type
                    </legend>
                    <div className="space-y-2">
                        <label className="flex min-h-11 items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2 cursor-pointer hover:bg-background">
                            <input
                                type="radio"
                                name="report-type"
                                value="missing"
                                defaultChecked
                                className="h-4 w-4"
                            />
                            <span className="font-medium text-foreground">
                                Missing pet
                            </span>
                        </label>
                        <label className="flex min-h-11 items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2 cursor-pointer hover:bg-background">
                            <input
                                type="radio"
                                name="report-type"
                                value="spotted"
                                className="h-4 w-4"
                            />
                            <span className="font-medium text-foreground">
                                Spotted animal
                            </span>
                        </label>
                        <label className="flex min-h-11 items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2 cursor-pointer hover:bg-background">
                            <input
                                type="radio"
                                name="report-type"
                                value="temporary-care"
                                className="h-4 w-4"
                            />
                            <span className="font-medium text-foreground">
                                In temporary care
                            </span>
                        </label>
                    </div>
                </fieldset>

                <div>
                    <label
                        htmlFor="pet-species"
                        className="mb-1.5 block font-semibold text-foreground"
                    >
                        Animal species
                    </label>
                    <select
                        id="pet-species"
                        disabled
                        className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-foreground disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    >
                        <option>Select a species...</option>
                    </select>
                </div>

                <div>
                    <label
                        htmlFor="pet-name"
                        className="mb-1.5 block font-semibold text-foreground"
                    >
                        Pet name or description
                    </label>
                    <input
                        id="pet-name"
                        type="text"
                        disabled
                        className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-foreground placeholder:text-muted disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                        placeholder="e.g., Golden retriever named Max"
                    />
                </div>

                <div>
                    <label
                        htmlFor="pet-description"
                        className="mb-1.5 block font-semibold text-foreground"
                    >
                        Description and identifying details
                    </label>
                    <textarea
                        id="pet-description"
                        disabled
                        className="min-h-24 w-full rounded-lg border border-border bg-surface px-3 py-2 text-foreground placeholder:text-muted disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                        placeholder="Include distinguishing marks, collar, microchip info, etc."
                    />
                </div>

                <div>
                    <p className="mb-3 font-semibold text-foreground">Photos</p>
                    <div className="rounded-lg border-2 border-dashed border-border bg-background p-6 text-center">
                        <p className="text-sm text-muted">
                            Photo upload is not available in this preview.
                        </p>
                    </div>
                </div>

                <div className="flex gap-3">
                    <button
                        type="button"
                        disabled
                        className="min-h-11 flex-1 cursor-not-allowed rounded-lg bg-brand px-4 py-2.5 font-semibold text-white opacity-60"
                    >
                        Create report
                    </button>
                    <Link
                        href="/dashboard"
                        className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border px-4 py-2.5 font-semibold text-foreground transition-colors hover:border-brand hover:bg-background focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    >
                        Cancel
                    </Link>
                </div>
            </form>
        </section>
    );
}
