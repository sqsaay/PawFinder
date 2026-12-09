import { ScarfDogPrompt } from "@/components/branding/BuddyMascots";
import {
    BuddyCornerDock,
    BuddyPillHeading,
} from "@/components/branding/CardChrome";

export default function InboxPage() {
    return (
        <section aria-labelledby="inbox-title" className="space-y-8">
            <header className="space-y-3 pl-4 sm:pl-6">
                <BuddyPillHeading as="h1">
                    <span id="inbox-title">inbox</span>
                </BuddyPillHeading>
                <p className="max-w-2xl text-base leading-7 text-muted">
                    private conversations with report authors and responders.
                </p>
            </header>

            <div className="buddy-card-warm pt-8 text-center sm:text-left">
                <div className="flex flex-col items-center gap-6 px-6 sm:flex-row sm:px-8">
                    <ScarfDogPrompt className="h-32 w-32 shrink-0" />
                    <div>
                        <p className="text-2xl font-bold text-foreground">
                            no messages yet.
                        </p>
                        <p className="mt-2 max-w-md text-sm leading-6 text-muted">
                            your conversations with report authors and
                            responders will show up here.
                        </p>
                    </div>
                </div>
                <BuddyCornerDock
                    href="/dashboard"
                    label="back to dashboard"
                />
            </div>
        </section>
    );
}
