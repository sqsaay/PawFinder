import { notFound } from "next/navigation";
import ProfileForm from "@/components/accounts/ProfileForm";
import { getCurrentAccount } from "@/lib/auth/access";

export default async function ProfilePage() {
    const account = await getCurrentAccount();
    if (!account) notFound();

    return (
        <section aria-labelledby="profile-title" className="space-y-6">
            <header className="space-y-3">
                <p className="paw-eyebrow">Your account</p>
                <h1
                    id="profile-title"
                    className="text-3xl font-bold tracking-tight sm:text-4xl"
                >
                    Profile and preferences
                </h1>
                <p className="max-w-2xl leading-7 text-muted">
                    Update your display name and the preferred city saved to
                    your account.
                </p>
            </header>

            <div className="paw-panel max-w-2xl space-y-3 p-6">
                <dl className="space-y-3">
                    <div>
                        <dt className="text-sm font-semibold text-muted">
                            Username
                        </dt>
                        <dd className="mt-1">{account.username}</dd>
                    </div>
                    <div>
                        <dt className="text-sm font-semibold text-muted">
                            Email
                        </dt>
                        <dd className="mt-1">{account.email}</dd>
                    </div>
                </dl>
                <p className="text-sm text-muted">
                    Login details are shown for reference and cannot be changed
                    here.
                </p>
            </div>

            <ProfileForm
                initialDisplayName={account.displayName}
                initialPreferredCity={account.preferredCity}
            />
        </section>
    );
}
