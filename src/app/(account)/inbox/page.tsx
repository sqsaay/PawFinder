import Link from "next/link";
import PawIcon from "@/components/branding/PawIcon";
import ConversationList from "@/components/messaging/ConversationList";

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

            <ConversationList />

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
