import Link from "next/link";
import {
    BuddyBrandMark,
    BuddyCornerDock,
} from "@/components/branding/CardChrome";

export default function ConversationPage() {
    return (
        <section
            aria-labelledby="conversation-title"
            className="buddy-card mx-auto flex max-h-[75vh] w-full max-w-3xl flex-col pt-6"
        >
            <header className="space-y-2 px-6 sm:px-8">
                <div className="flex items-center justify-between">
                    <Link
                        href="/inbox"
                        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-foreground ring-1 ring-border transition-colors hover:border-brand hover:text-brand focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    >
                        <span aria-hidden="true">&lsaquo;</span>
                        back to inbox
                    </Link>
                    <BuddyBrandMark />
                </div>
                <h1
                    id="conversation-title"
                    className="pt-2 text-2xl font-bold text-foreground"
                >
                    conversation
                </h1>
                <p className="text-sm text-muted">
                    messages with report author
                </p>
            </header>

            <div className="mx-6 mt-5 flex-1 overflow-y-auto rounded-2xl border border-teal-200/70 bg-white/80 p-5 sm:mx-8">
                <div className="space-y-4 text-center text-sm text-muted">
                    <p>No messages in this conversation yet.</p>
                </div>
            </div>

            <form className="mt-5 flex flex-col">
                <div className="px-6 sm:px-8">
                    <textarea
                        disabled
                        className="paw-field min-h-24 resize-y disabled:opacity-60"
                        placeholder="Type a message..."
                    />
                </div>
                <BuddyCornerDock label="send message" disabled />
            </form>
        </section>
    );
}
