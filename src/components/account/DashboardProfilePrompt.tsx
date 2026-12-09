import Link from "next/link";
import {
    FriendlyDogBurrow,
    GrumpyCatPeeking,
} from "@/components/branding/BuddyMascots";
import { BuddyCornerDock } from "@/components/branding/CardChrome";

export default function DashboardProfilePrompt() {
    return (
        <div className="relative mt-14 pt-12">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 left-6 z-10"
            >
                <GrumpyCatPeeking className="h-28 w-36 drop-shadow-sm" />
            </div>
            <div className="buddy-card pt-14">
                <div className="flex flex-col items-center gap-6 px-6 sm:flex-row sm:px-8">
                    <FriendlyDogBurrow className="h-36 w-36 shrink-0" />
                    <div>
                        <h2 className="text-2xl font-bold text-foreground">
                            hi human, ready to get started?
                        </h2>
                        <p className="mt-2 max-w-lg text-sm leading-6 text-muted">
                            Update your display name and preferred city so new
                            reports and nearby listings use your current
                            location.
                        </p>
                        <Link
                            href="/profile"
                            className="mt-4 inline-flex font-semibold text-brand underline-offset-4 hover:underline"
                        >
                            Update profile
                        </Link>
                    </div>
                </div>
                <BuddyCornerDock href="/profile" label="update profile" />
            </div>
        </div>
    );
}
