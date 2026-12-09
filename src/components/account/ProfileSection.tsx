import { notFound } from "next/navigation";
import { getCurrentAccount } from "@/lib/auth/access";
import ProfileForm from "@/components/forms/ProfileForm";

export default async function ProfileSection() {
    const account = await getCurrentAccount();
    if (!account) notFound();

    return (
        <>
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
        </>
    );
}
