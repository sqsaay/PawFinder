import Link from "next/link";
import PetIllustration from "@/components/branding/PetIllustration";

export default function DashboardProfilePrompt() {
    return (
        <div className="paw-panel-soft flex flex-col items-center gap-5 p-6 text-center sm:flex-row sm:p-8 sm:text-left">
            <PetIllustration className="w-36 shrink-0" />
            <div>
                <h2 className="text-xl font-bold text-foreground">
                    Update your profile
                </h2>
                <p className="mt-2 max-w-lg text-sm leading-6 text-muted">
                    Update your display name and preferred city so new reports
                    and nearby listings use your current location.
                </p>
                <Link
                    href="/profile"
                    className="paw-button-primary mt-5"
                >
                    Update profile
                </Link>
            </div>
        </div>
    );
}
