import { useEffect, useMemo } from 'react';
import { divIcon, latLngBounds } from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import type { Location } from '../types';
import { formatTemperature } from './format';

const SINGAPORE_CENTER: [number, number] = [1.3521, 103.8198];
const SINGAPORE_ZOOM = 11;
const SINGLE_LOCATION_ZOOM = 13;

interface WeatherMapProps {
  locations: Location[];
  selectedId: number | null;
  expanded?: boolean;
  onLocationSelect: (location: Location) => void;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>'"]/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;',
    };
    return entities[character];
  });
}

function locationName(location: Location): string {
  return (
    location.weather.area || `${location.latitude.toFixed(3)}, ${location.longitude.toFixed(3)}`
  );
}

function markerIcon(location: Location, isSelected: boolean) {
  const name = escapeHtml(locationName(location));
  const temperature = escapeHtml(formatTemperature(location.weather.temperature_c));
  const condition = escapeHtml(location.weather.condition || 'Conditions unavailable');

  return divIcon({
    className: 'weather-map-marker-shell',
    html: `<div class="weather-map-marker${isSelected ? ' is-selected' : ''}">
      <div class="weather-map-marker__label">
        <span class="weather-map-marker__name">${name}</span>
        <span class="weather-map-marker__weather">${temperature} &middot; ${condition}</span>
      </div>
      <span class="weather-map-marker__pin" aria-hidden="true"></span>
    </div>`,
    iconSize: [160, 74],
    iconAnchor: [80, 70],
    popupAnchor: [0, -66],
  });
}

function FitMapToLocations({ locations }: Pick<WeatherMapProps, 'locations'>) {
  const map = useMap();

  useEffect(() => {
    if (locations.length === 0) {
      map.setView(SINGAPORE_CENTER, SINGAPORE_ZOOM);
      return;
    }

    if (locations.length === 1) {
      map.setView([locations[0].latitude, locations[0].longitude], SINGLE_LOCATION_ZOOM);
      return;
    }

    const bounds = latLngBounds(locations.map((location) => [location.latitude, location.longitude]));
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: SINGLE_LOCATION_ZOOM });
  }, [locations, map]);

  return null;
}

export function WeatherMap({
  locations,
  selectedId,
  expanded = false,
  onLocationSelect,
}: WeatherMapProps) {
  const markers = useMemo(
    () =>
      locations.map((location) => ({
        location,
        icon: markerIcon(location, location.id === selectedId),
      })),
    [locations, selectedId],
  );

  return (
    <MapContainer
      center={SINGAPORE_CENTER}
      zoom={SINGAPORE_ZOOM}
      className="weather-map"
      scrollWheelZoom={expanded}
      aria-label="Saved weather locations map"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitMapToLocations locations={locations} />
      {markers.map(({ location, icon }) => {
        const area = locationName(location);
        const temperature = formatTemperature(location.weather.temperature_c);
        const condition = location.weather.condition || 'Conditions unavailable';

        return (
          <Marker
            key={location.id}
            position={[location.latitude, location.longitude]}
            icon={icon}
          >
            <Popup className="weather-map-popup">
              <div className="weather-map-popup__content">
                <p className="weather-map-popup__title">{area}</p>
                <p className="weather-map-popup__weather">
                  {temperature} {'\u00b7'} {condition}
                </p>
                <button type="button" onClick={() => onLocationSelect(location)}>
                  View weather
                </button>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
