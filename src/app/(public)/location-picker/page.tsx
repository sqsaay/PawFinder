import type { Metadata } from "next";
import LocationPickerDemo from "./location-picker-demo";

export const metadata: Metadata = {
    title: "Location picker | PawFinder",
    description: "Find a location or choose a point on the map for a pet report.",
};

export default function LocationPickerPage() {
    return <LocationPickerDemo />;
}
