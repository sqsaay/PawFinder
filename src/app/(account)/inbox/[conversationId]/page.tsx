import Link from "next/link";

export default function ConversationPage() {
    return (
        <section
            aria-labelledby="conversation-title"
            className="paw-panel mx-auto flex max-h-[75vh] w-full max-w-3xl flex-col space-y-6 p-5 sm:p-8"
        >
            <header className="space-y-2">
                <Link
                    href="/inbox"
                    className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold text-brand underline-offset-2 hover:bg-brand-soft hover:underline focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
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

            <div className="flex-1 overflow-y-auto rounded-2xl border border-teal-100 bg-brand-soft p-4">
                <div className="space-y-4 text-center text-sm text-muted">
                    <p>No messages in this conversation yet.</p>
                </div>
            </div>

            <form className="space-y-3">
                <textarea
                    disabled
                    className="paw-field min-h-24 resize-y disabled:opacity-60"
                    placeholder="Type a message..."
                />
                <button
                    type="button"
                    disabled
                    className="paw-button-primary w-full"
                >
                    Send message
                </button>
            </form>
        </section>
    );
}
