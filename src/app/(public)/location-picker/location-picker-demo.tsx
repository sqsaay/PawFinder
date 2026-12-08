"use client";

import { useState } from "react";
import LocationPicker from "@/components/map/location-picker";
import type { MapPoint } from "@/lib/db/interfaces/map";

export default function LocationPickerDemo() {
    const [point, setPoint] = useState<MapPoint | null>(null);

    return (
        <section className="mx-auto max-w-3xl space-y-5">
            <header className="space-y-3">
                <p className="paw-eyebrow">Location details</p>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    Choose a report location
                </h1>
                <p className="max-w-2xl leading-7 text-muted">
                    Choose a public place or map point that helps neighbors
                    identify the area without sharing a private address.
                </p>
            </header>
            <div className="paw-panel p-5 sm:p-7">
                <LocationPicker value={point} onChange={setPoint} />
            </div>
        </section>
    );
}
