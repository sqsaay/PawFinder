"use client";

import Script from "next/script";
import type { LocationSearchResult } from "@/types/location-search";
import LocationSearch from "./location-search";
import { useEffect, useEffectEvent, useId, useRef, useState } from "react";

export type MapPoint = { latitude: number; longitude: number };

type Coordinates = [number, number];

type Marker = {
    addTo: (map: MapView) => Marker;
    setLatLng: (point: Coordinates) => void;
    remove: () => void;
};

type MapView = {
    setView: (point: Coordinates, zoom: number) => MapView;
    on: (
        event: "click",
        callback: (event: { latlng: { lat: number; lng: number } }) => void,
    ) => void;
    getBounds: () => { contains: (point: Coordinates) => boolean };
    panTo: (point: Coordinates) => void;
    fitBounds: (
        bounds: [Coordinates, Coordinates],
        options: { maxZoom: number; padding: Coordinates },
    ) => void;
    remove: () => void;
};

type Leaflet = {
    map: (element: HTMLDivElement) => MapView;
    tileLayer: (
        url: string,
        options: { attribution: string; maxZoom: number },
    ) => {
        addTo: (map: MapView) => void;
    };
    icon: (options: {
        iconUrl: string;
        iconRetinaUrl: string;
        iconSize: Coordinates;
        iconAnchor: Coordinates;
    }) => object;
    marker: (
        point: Coordinates,
        options: { icon: object; interactive: boolean; keyboard: boolean },
    ) => Marker;
};

const leafletAssets = "https://unpkg.com/leaflet@1.9.4/dist";
const defaultCenter: MapPoint = { latitude: 20, longitude: 0 };

type Props = {
    value: MapPoint | null;
    onChange: (point: MapPoint) => void;
    initialCenter?: MapPoint;
};

export default function LocationPicker({
    value,
    onChange,
    initialCenter = defaultCenter,
}: Props) {
    const mapElement = useRef<HTMLDivElement>(null);
    const map = useRef<MapView | null>(null);
    const marker = useRef<Marker | null>(null);
    const leaflet = useRef<Leaflet | null>(null);
    const [mapStatus, setMapStatus] = useState<
        "loading" | "ready" | "unavailable"
    >("loading");
    const [place, setPlace] = useState<LocationSearchResult | null>(null);
    const instructionsId = useId();

    const selectPoint = useEffectEvent(
        ({ lat, lng }: { lat: number; lng: number }) => {
            const longitude = ((((lng + 180) % 360) + 360) % 360) - 180;
            onChange({
                latitude: Number(lat.toFixed(6)),
                longitude: Number(longitude.toFixed(6)),
            });
        },
    );

    const getStartLocation = useEffectEvent(() => ({
        point: value ?? initialCenter,
        zoom: value ? 13 : 2,
    }));

    useEffect(() => {
        const library = leaflet.current;
        const element = mapElement.current;
        if (mapStatus !== "ready" || !library || !element) return;

        const { point, zoom } = getStartLocation();
        const instance = library
            .map(element)
            .setView([point.latitude, point.longitude], zoom);
        map.current = instance;
        library
            .tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
                maxZoom: 19,
            })
            .addTo(instance);
        instance.on("click", ({ latlng }) => selectPoint(latlng));

        return () => {
            instance.remove();
            map.current = null;
            marker.current = null;
        };
    }, [mapStatus]);

    useEffect(() => {
        const instance = map.current;
        const library = leaflet.current;
        if (!instance || !library) return;

        if (!value) {
            marker.current?.remove();
            marker.current = null;
            return;
        }

        const point: Coordinates = [value.latitude, value.longitude];
        if (marker.current) {
            marker.current.setLatLng(point);
        } else {
            const icon = library.icon({
                iconUrl: `${leafletAssets}/images/marker-icon.png`,
                iconRetinaUrl: `${leafletAssets}/images/marker-icon-2x.png`,
                iconSize: [25, 41],
                iconAnchor: [12, 41],
            });
            marker.current = library
                .marker(point, { icon, interactive: false, keyboard: false })
                .addTo(instance);
        }

        if (!instance.getBounds().contains(point)) instance.panTo(point);
    }, [mapStatus, value]);

    useEffect(() => {
        const instance = map.current;
        if (!instance || !place) return;

        if (place.bounds) {
            const [south, west, north, east] = place.bounds;
            instance.fitBounds(
                [
                    [south, west],
                    [north, east],
                ],
                { maxZoom: 17, padding: [20, 20] },
            );
        } else {
            instance.setView([place.latitude, place.longitude], 14);
        }
    }, [mapStatus, place]);

    function loadMap() {
        leaflet.current = (window as Window & { L?: Leaflet }).L ?? null;
        setMapStatus(leaflet.current ? "ready" : "unavailable");
    }

    return (
        <section aria-label="Report location" className="space-y-5">
            <link
                rel="stylesheet"
                href={`${leafletAssets}/leaflet.css`}
                integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
                crossOrigin="anonymous"
                precedence="leaflet"
            />
            <Script
                src={`${leafletAssets}/leaflet.js`}
                integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo="
                crossOrigin="anonymous"
                onReady={loadMap}
                onError={() => setMapStatus("unavailable")}
            />
            <LocationSearch onSelect={(result) => setPlace({ ...result })} />
            <p
                id={instructionsId}
                className="rounded-xl border border-teal-100 bg-brand-soft p-4 text-sm leading-6 text-muted"
            >
                Click the last-seen or found location on the map or use search
                to choose a public point. Choose a point you are comfortable
                sharing publicly.
            </p>
            <div
                ref={mapElement}
                role="region"
                aria-label="Location map"
                aria-describedby={instructionsId}
                className="h-80 w-full overflow-hidden rounded-2xl border border-teal-100 bg-slate-100 shadow-inner"
            />
            {mapStatus !== "ready" && (
                <p role="status" className="text-sm text-muted">
                    {mapStatus === "loading"
                        ? "Loading the map…"
                        : "The map is unavailable. Use the search field to choose a location."}
                </p>
            )}
            <p
                aria-live="polite"
                className="rounded-xl border border-border bg-slate-50 px-4 py-3 text-sm text-muted"
            >
                {value
                    ? `Selected point: ${value.latitude}, ${value.longitude}`
                    : "No location selected."}
            </p>
        </section>
    );
}
