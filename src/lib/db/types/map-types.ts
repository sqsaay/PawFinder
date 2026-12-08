// This type represents a latitude and longitude pair.
// It differs from MapPoint because it is a tuple used internally by Leaflet, which expects coordinates in latitude-longitude order.
// Example use of this type is in Leaflet view and marker coordinate arrays, which pass coordinates in latitude-longitude order.
export type MapCoordinates = [number, number];
