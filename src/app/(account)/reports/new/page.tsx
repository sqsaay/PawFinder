import Link from "next/link";
import PawIcon from "@/components/branding/PawIcon";

export default function NewReportPage() {
    return (
        <section aria-labelledby="new-report-title" className="space-y-8">
            <header className="space-y-2">
                <p className="paw-eyebrow">
                    <PawIcon className="h-4 w-4" />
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

            <form className="paw-panel mx-auto w-full max-w-3xl space-y-6 p-5 sm:p-8">
                <fieldset className="space-y-3">
                    <legend className="font-semibold text-foreground">
                        Report type
                    </legend>
                    <div className="space-y-2">
                        <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-amber-200 bg-alert-soft px-4 py-3 transition-colors hover:border-amber-400">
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
                        <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-border bg-white px-4 py-3 transition-colors hover:border-sky-300 hover:bg-sky-50">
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
                        <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-border bg-white px-4 py-3 transition-colors hover:border-emerald-300 hover:bg-emerald-50">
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
                        className="paw-field disabled:opacity-60"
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
                        className="paw-field disabled:opacity-60"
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
                        className="paw-field min-h-32 resize-y disabled:opacity-60"
                        placeholder="Include distinguishing marks, collar, microchip info, etc."
                    />
                </div>

                <div>
                    <p className="mb-3 font-semibold text-foreground">Photos</p>
                    <div className="rounded-2xl border-2 border-dashed border-teal-200 bg-brand-soft p-6 text-center">
                        <p className="text-sm text-muted">
                            Photo upload is not available in this preview.
                        </p>
                    </div>
                </div>

                <div className="flex gap-3">
                    <button
                        type="button"
                        disabled
                        className="paw-button-primary flex-1"
                    >
                        Create report
                    </button>
                    <Link
                        href="/dashboard"
                        className="paw-button-secondary focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    >
                        Cancel
                    </Link>
                </div>
            </form>
        </section>
    );
}
