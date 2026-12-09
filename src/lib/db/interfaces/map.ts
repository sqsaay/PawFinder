// This interface defines a latitude and longitude map point.
// It represents a public location stored with a report.
// It differs from LocationSearchResult because it contains only coordinates.
// Example use is Leaflet map selection and report form submission.
export interface MapPoint {
    latitude: number;
    longitude: number;
}


// This interface defines the subset of Leaflet marker behavior used by the app.
// It supports adding, positioning, and removing a marker.
// It differs from MapView because it represents one marker rather than the map.
// Example use is displaying and moving the selected report location.
export interface MapMarker {
    addTo: (map: MapView) => MapMarker;
    setLatLng: (point: [number, number]) => void;
    remove: () => void;
}

// This interface defines the subset of Leaflet map behavior used by the app.
// It supports view positioning, clicks, bounds, and marker placement.
// It differs from MapMarker because it represents the map itself.
// Example use is when using the public report location picker.
export interface MapView {
    setView: (point: [number, number], zoom: number) => MapView;
    on: (
        event: "click",
        callback: (event: { latlng: { lat: number; lng: number } }) => void,
    ) => void;
    getBounds: () => { contains: (point: [number, number]) => boolean };
    panTo: (point: [number, number]) => void;
    fitBounds: (
        bounds: [[number, number], [number, number]],
        options: { maxZoom: number; padding: [number, number] },
    ) => void;
    remove: () => void;
}

// This interface defines the subset of Leaflet library functions used by the app.
// It includes map creation, tiles, icons, and markers.
// It differs from MapView because it is the library factory API.
// Example use is when initializing the location picker.
export interface LeafletLibrary {
    map: (element: HTMLDivElement) => MapView;
    tileLayer: (
        url: string,
        options: { attribution: string; maxZoom: number },
    ) => { addTo: (map: MapView) => void };
    icon: (options: {
        iconUrl: string;
        iconRetinaUrl: string;
        iconSize: [number, number];
        iconAnchor: [number, number];
    }) => object;
    marker: (
        point: [number, number],
        options: { icon: object; interactive: boolean; keyboard: boolean },
    ) => MapMarker;
}

// This interface defines props for the location picker component.
// It contains the selected point and optional initial center.
// It differs from MapPoint because it describes component input and callback behavior.
// Example use is when using report create and edit forms.
export interface LocationPickerProps {
    value: MapPoint | null;
    onChange: (point: MapPoint) => void;
    initialCenter?: MapPoint;
}
