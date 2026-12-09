import Link from "next/link";
import { PeekingCatSide } from "@/components/branding/BuddyMascots";
import {
    BuddyBrandMark,
    BuddyCornerDock,
    BuddyPillHeading,
    BuddyStepDots,
} from "@/components/branding/CardChrome";

export default function NewReportPage() {
    return (
        <section aria-labelledby="new-report-title" className="space-y-8">
            <header className="space-y-3 pl-4 sm:pl-6">
                <BuddyPillHeading as="h1" tone="alert">
                    <span id="new-report-title">create a report</span>
                </BuddyPillHeading>
                <p className="max-w-2xl text-base leading-7 text-muted">
                    report a missing pet, spotted animal, or one you&apos;re
                    temporarily caring for.
                </p>
            </header>

            <form className="buddy-card mx-auto w-full max-w-3xl pt-7">
                <div className="flex items-center justify-between px-6 sm:px-8">
                    <BuddyBrandMark />
                    <BuddyStepDots total={3} active={1} />
                </div>

                <div className="relative mt-6 space-y-5 px-6 sm:px-8">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-2 top-6 z-10 hidden sm:block"
                    >
                        <PeekingCatSide className="h-24 w-20" />
                    </div>

                    <fieldset className="space-y-3 sm:pr-16">
                        <legend className="text-xs font-semibold tracking-wide text-muted">
                            report type
                        </legend>
                        <div className="grid gap-2.5 sm:grid-cols-3">
                            <label className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-xl border border-amber-300/80 bg-alert-soft px-3.5 py-2.5 transition-colors hover:border-amber-400">
                                <input
                                    type="radio"
                                    name="report-type"
                                    value="missing"
                                    defaultChecked
                                    className="h-4 w-4"
                                />
                                <span className="text-sm font-semibold text-foreground">
                                    Missing pet
                                </span>
                            </label>
                            <label className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-xl border border-foreground/20 bg-white/85 px-3.5 py-2.5 transition-colors hover:border-sky-400 hover:bg-sky-50">
                                <input
                                    type="radio"
                                    name="report-type"
                                    value="spotted"
                                    className="h-4 w-4"
                                />
                                <span className="text-sm font-semibold text-foreground">
                                    Spotted animal
                                </span>
                            </label>
                            <label className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-xl border border-foreground/20 bg-white/85 px-3.5 py-2.5 transition-colors hover:border-emerald-400 hover:bg-emerald-50">
                                <input
                                    type="radio"
                                    name="report-type"
                                    value="temporary-care"
                                    className="h-4 w-4"
                                />
                                <span className="text-sm font-semibold text-foreground">
                                    In temporary care
                                </span>
                            </label>
                        </div>
                    </fieldset>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="pet-species"
                                className="mb-1.5 block text-xs font-semibold tracking-wide text-muted"
                            >
                                animal species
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
                                className="mb-1.5 block text-xs font-semibold tracking-wide text-muted"
                            >
                                pet name or description
                            </label>
                            <input
                                id="pet-name"
                                type="text"
                                disabled
                                className="paw-field disabled:opacity-60"
                                placeholder="e.g., Golden retriever named Max"
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="pet-description"
                            className="mb-1.5 block text-xs font-semibold tracking-wide text-muted"
                        >
                            description and identifying details
                        </label>
                        <textarea
                            id="pet-description"
                            disabled
                            className="paw-field min-h-28 resize-y disabled:opacity-60"
                            placeholder="Include distinguishing marks, collar, microchip info, etc."
                        />
                    </div>

                    <div>
                        <p className="mb-2 text-xs font-semibold tracking-wide text-muted">
                            photos
                        </p>
                        <div className="rounded-2xl border-2 border-dashed border-foreground/20 bg-white/75 p-5 text-center">
                            <p className="text-sm text-muted">
                                Photo upload is not available in this preview.
                            </p>
                        </div>
                    </div>
                </div>

                <BuddyCornerDock
                    label="create report"
                    disabled
                    backHref="/dashboard"
                    backLabel="Cancel and return to dashboard"
                    leftSlot={
                        <Link
                            href="/dashboard"
                            className="text-xs font-semibold text-muted underline-offset-4 hover:text-foreground hover:underline"
                        >
                            cancel
                        </Link>
                    }
                />
            </form>
        </section>
    );
}
