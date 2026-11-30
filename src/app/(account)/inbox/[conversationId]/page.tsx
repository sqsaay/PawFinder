import Link from "next/link";

export default function ConversationPage() {
    return (
        <section
            aria-labelledby="conversation-title"
            className="flex max-h-[75vh] flex-col space-y-6"
        >
            <header className="space-y-2">
                <Link
                    href="/inbox"
                    className="inline-flex min-h-11 items-center rounded-lg text-sm font-semibold text-brand underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                    ← Back to inbox
                </Link>
                <h1 id="conversation-title" className="text-2xl font-bold">
                    Conversation
                </h1>
                <p className="text-sm text-muted">
                    Messages with report author
                </p>
            </header>

            <div className="flex-1 overflow-y-auto rounded-xl border border-border bg-background p-4">
                <div className="space-y-4 text-center text-sm text-muted">
                    <p>No messages in this conversation yet.</p>
                </div>
            </div>

            <form className="space-y-3">
                <textarea
                    disabled
                    className="min-h-24 w-full rounded-lg border border-border bg-surface px-3 py-2 text-foreground placeholder:text-muted disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    placeholder="Type a message..."
                />
                <button
                    type="button"
                    disabled
                    className="min-h-11 w-full cursor-not-allowed rounded-lg bg-brand px-4 py-2.5 font-semibold text-white opacity-60"
                >
                    Send message
                </button>
            </form>
        </section>
    );
}
