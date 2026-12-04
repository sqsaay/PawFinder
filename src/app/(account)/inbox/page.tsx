import Link from "next/link";
import PawIcon from "@/components/branding/PawIcon";
import PetIllustration from "@/components/branding/PetIllustration";

export default function InboxPage() {
    return (
        <section aria-labelledby="inbox-title" className="space-y-6">
            <header className="space-y-2">
                <p className="paw-eyebrow">
                    <PawIcon className="h-4 w-4" />
                    Messages
                </p>
                <h1
                    id="inbox-title"
                    className="text-3xl font-bold tracking-tight sm:text-4xl"
                >
                    Inbox
                </h1>
                <p className="max-w-2xl leading-7 text-muted">
                    Private conversations with report authors and responders.
                </p>
            </header>

            <div className="paw-panel-soft flex flex-col items-center gap-5 p-6 text-center sm:flex-row sm:p-8 sm:text-left">
                <PetIllustration className="w-36 shrink-0" />
                <div>
                    <p className="text-lg font-bold text-foreground">
                        No messages yet
                    </p>
                    <p className="mt-1 max-w-md text-sm leading-6 text-muted">
                        Your conversations with report authors and responders
                        will show up here.
                    </p>
                </div>
            </div>

            <div className="pt-4">
                <Link
                    href="/dashboard"
                    className="paw-button-secondary focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                    Back to dashboard
                </Link>
            </div>
        </section>
    );
}
