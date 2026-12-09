"use client";

import { useActionState, useState } from "react";
import { updateMyProfileAction } from "@/lib/actions/accounts-actions";
import type { ProfileFormActionState } from "@/lib/db/interfaces/accounts";

export default function ProfileForm({
    initialDisplayName,
    initialPreferredCity,
}: {
    initialDisplayName: string;
    initialPreferredCity: string | null;
}) {
    const [displayName, setDisplayName] = useState(initialDisplayName);
    const [preferredCity, setPreferredCity] = useState(
        initialPreferredCity ?? "",
    );
    const initialState: ProfileFormActionState = {
        message: "",
        displayName: null,
        preferredCity: null,
    };
    async function saveProfile(
        previousState: ProfileFormActionState,
        formData: FormData,
    ): Promise<ProfileFormActionState> {
        const updated = await updateMyProfileAction({
            displayName: String(formData.get("displayName") ?? "").trim(),
            preferredCity:
                String(formData.get("preferredCity") ?? "").trim() || null,
        });
        if (!updated) {
            return {
                ...previousState,
                message: "Could not save your profile.",
                displayName: null,
                preferredCity: null,
            };
        }
        setDisplayName(updated.displayName);
        setPreferredCity(updated.preferredCity ?? "");
        return {
            message: "Your profile was saved.",
            displayName: updated.displayName,
            preferredCity: updated.preferredCity,
        };
    }
    const [state, formAction, pending] = useActionState(
        saveProfile,
        initialState,
    );

    let saveLabel = "Save profile";
    if (pending) saveLabel = "Saving...";

    return (
        <form action={formAction} className="paw-panel max-w-2xl space-y-5 p-6">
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

            <p role="status" aria-live="polite" className="text-sm text-muted">
                {state.message}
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
