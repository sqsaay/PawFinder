"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { ApiResponse } from "@/lib/db/interfaces/api-responses";
import type { AccountProfileData } from "@/lib/db/interfaces/accounts";

export default function ProfileForm({
    initialDisplayName,
    initialPreferredCity,
}: {
    initialDisplayName: string;
    initialPreferredCity: string | null;
}) {
    const router = useRouter();
    const [displayName, setDisplayName] = useState(initialDisplayName);
    const [preferredCity, setPreferredCity] = useState(
        initialPreferredCity ?? "",
    );
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");
    const [status, setStatus] = useState("");

    async function saveProfile(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setPending(true);
        setError("");
        setStatus("");

        try {
            const response = await fetch("/api/me/account", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    displayName,
                    preferredCity: preferredCity.trim() || null,
                }),
            });
            const result: ApiResponse<AccountProfileData> = await response.json();

            if (!response.ok || !result.data) {
                const fieldErrors =
                    result.errors
                        ?.flatMap((item) => item.fieldErrors ?? [])
                        .map((item) => item.message)
                        .join(" ") ?? "";
                let saveError =
                    fieldErrors ||
                    result.errors?.[0]?.message ||
                    "Could not save your profile.";
                if (response.status === 401) {
                    saveError =
                        "Your session ended. Sign in again to update your profile.";
                }
                setError(saveError);
                return;
            }

            setDisplayName(result.data.displayName);
            setPreferredCity(result.data.preferredCity ?? "");
            setStatus("Your profile was saved.");
            router.refresh();
        } catch {
            setError("Could not save your profile. Try again.");
        } finally {
            setPending(false);
        }
    }

    let saveLabel = "Save profile";
    if (pending) saveLabel = "Saving...";

    return (
        <form onSubmit={saveProfile} className="paw-panel max-w-2xl space-y-5 p-6">
            <fieldset disabled={pending} className="space-y-5">
                <label className="block">
                    <span className="mb-1 block text-sm font-semibold">
                        Display name
                    </span>
                    <input
                        name="displayName"
                        autoComplete="name"
                        required
                        maxLength={255}
                        value={displayName}
                        onChange={(event) => setDisplayName(event.target.value)}
                        className="paw-field"
                    />
                </label>

                <label className="block">
                    <span className="mb-1 block text-sm font-semibold">
                        Preferred city
                    </span>
                    <input
                        name="preferredCity"
                        autoComplete="address-level2"
                        maxLength={255}
                        value={preferredCity}
                        onChange={(event) =>
                            setPreferredCity(event.target.value)
                        }
                        aria-describedby="preferred-city-hint"
                        placeholder="For example, Provo"
                        className="paw-field"
                    />
                    <span
                        id="preferred-city-hint"
                        className="mt-1 block text-sm text-muted"
                    >
                        This prefills new reports and filters Missing and Spotted
                        listings to your city until you change or clear a
                        filter. Leave blank to clear the preference.
                    </span>
                </label>
            </fieldset>

            {error && (
                <p role="alert" className="text-sm font-medium text-red-700">
                    {error}
                </p>
            )}
            <p role="status" aria-live="polite" className="text-sm text-muted">
                {status}
            </p>

            <button
                type="submit"
                disabled={pending}
                className="paw-button-primary focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
                {saveLabel}
            </button>
        </form>
    );
}
