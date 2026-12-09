// This interface defines a public location search result.
// It contains coordinates, a label, and optional geographic bounds.
// It differs from MapPoint because it represents a provider search result.
// Example use is when selecting a report location from place search.
export interface LocationSearchResult {
    id: number;
    label: string;
    latitude: number;
    longitude: number;
    bounds?: [south: number, west: number, north: number, east: number];
}

// This interface defines raw location-provider result fields.
// It contains provider IDs, display text, coordinate strings, and bounds.
// It differs from LocationSearchResult because values are provider data before normalization.
// Example use is when converting OpenStreetMap search responses.
export interface LocationSearchProviderResult {
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
    boundingbox?: string[];
}
