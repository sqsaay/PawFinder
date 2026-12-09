import type {
    LocationSearchResult,
    LocationSearchProviderResult,
} from "@/lib/db/interfaces/location-search";

export function toLocation(
    result: LocationSearchProviderResult,
): LocationSearchResult | null {
    if (!result?.display_name || !Number.isFinite(result.place_id)) return null;
    const latitude = Number(result.lat);
    const longitude = Number(result.lon);
    if (!(Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180)) return null;
    const [south, north, west, east] = result.boundingbox?.map(Number) ?? [];
    let hasBounds = true;
    if (
        !Number.isFinite(south) ||
        !Number.isFinite(north) ||
        !Number.isFinite(west) ||
        !Number.isFinite(east) ||
        south > north ||
        west >= east ||
        south < -90 ||
        north > 90 ||
        west < -180 ||
        east > 180
    ) {
        hasBounds = false;
    }
    let bounds: [number, number, number, number] | undefined;
    if (hasBounds) bounds = [south, west, north, east];
    return { id: result.place_id, label: result.display_name, latitude, longitude, bounds };
}
