// This interface defines a city suggestion returned to location search fields.
// It contains an identifier, display name, country, and full label.
// It differs from LocationSearchResult because it is formatted for city input.
// Example use is when using city datalist suggestions in report filters.
export interface CitySearchSuggestion {
    id: number;
    name: string;
    country: string | null;
    label: string;
}
