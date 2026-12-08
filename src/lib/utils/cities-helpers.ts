import type { CitySearchSuggestion } from "@/lib/db/interfaces/cities";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

export function toCitySearchSuggestion(value: unknown): CitySearchSuggestion | null {
    if (!isRecord(value)) return null;
    let address: Record<string, unknown> | null = null;
    if (isRecord(value.address)) address = value.address;
    let type: unknown = value.type;
    if (typeof value.addresstype === "string") type = value.addresstype;
    const cityTypes = new Set(["city", "town", "village", "municipality", "hamlet"]);
    if (!address || typeof type !== "string" || !cityTypes.has(type)) return null;
    const name = ["city", "town", "village", "municipality", "hamlet"]
        .map((key) => address[key])
        .find((item): item is string =>
            typeof item === "string" && item.trim().length > 0,
        );
    if (!name) return null;
    const trimmedName = name.trim();
    if (typeof value.place_id !== "number" ||
        !Number.isSafeInteger(value.place_id)) return null;
    let country: string | null = null;
    if (typeof address.country === "string" && address.country.trim()) {
        country = address.country.trim();
    }
    let label = trimmedName;
    if (country) label = `${trimmedName}, ${country}`;
    return { id: value.place_id, name: trimmedName, country, label };
}
