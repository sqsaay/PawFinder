import Link from "next/link";

export default function ConversationNotFound() {
    return (
        <section className="paw-panel-soft mx-auto max-w-2xl space-y-4 p-6 sm:p-10">
            <p className="paw-eyebrow">Conversation unavailable</p>
            <h1 className="text-3xl font-bold tracking-tight">
                We couldn&apos;t find that conversation
            </h1>
            <p className="leading-7 text-muted">
                Check the conversation link or return to your inbox.
            </p>
            <Link href="/inbox" className="paw-button-primary">
                Back to inbox
            </Link>
        </section>
    );
}
