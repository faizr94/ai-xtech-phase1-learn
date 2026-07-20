import { useEffect, useRef, useState } from 'react';
import { logInteraction } from '../api';
import { useStore } from '../state/store';
import { ExpandIcon, MapIcon, CloseIcon } from './icons';
import { WeatherMap } from './WeatherMap';

export function MapCard() {
  const { locations, selectedId, select } = useStore();
  const [isExpanded, setIsExpanded] = useState(false);
  const expandButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const close = () => {
    setIsExpanded(false);
    window.setTimeout(() => expandButtonRef.current?.focus(), 0);
  };

  useEffect(() => {
    if (!isExpanded) return;

    dialogRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isExpanded]);

  const open = () => {
    logInteraction('weather_map_expanded', { locationCount: locations.length });
    setIsExpanded(true);
  };

  const selectFromCard = (id: number) => {
    logInteraction('weather_map_location_selected', { locationId: id, view: 'card' });
    select(id);
  };
  const selectFromFullscreen = (id: number) => {
    logInteraction('weather_map_location_selected', { locationId: id, view: 'fullscreen' });
    select(id);
    close();
  };

  return (
    <>
      <section className="weather-map-card" aria-labelledby="weather-map-heading">
        <header className="weather-map-card__header">
          <div>
            <p className="weather-map-card__eyebrow">
              <MapIcon className="h-3.5 w-3.5" />
              Saved Locations
            </p>
            <h2 id="weather-map-heading">Weather Map</h2>
          </div>
          <button
            ref={expandButtonRef}
            type="button"
            className="weather-map-card__expand"
            aria-label="Expand weather map"
            onClick={open}
          >
            <ExpandIcon className="h-4 w-4" />
            <span>Expand</span>
          </button>
        </header>
        <div className="weather-map-card__map">
          <WeatherMap
            locations={locations}
            selectedId={selectedId}
            onLocationSelect={(location) => selectFromCard(location.id)}
          />
        </div>
        {locations.length === 0 && (
          <p className="weather-map-card__empty">Add a location to place it on the map.</p>
        )}
      </section>

      {isExpanded && (
        <div className="weather-map-dialog-backdrop">
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="fullscreen-weather-map-heading"
            tabIndex={-1}
            className="weather-map-dialog"
          >
            <header className="weather-map-dialog__header">
              <div>
                <p className="weather-map-card__eyebrow">
                  <MapIcon className="h-3.5 w-3.5" />
                  Saved Locations
                </p>
                <h2 id="fullscreen-weather-map-heading">Weather Map</h2>
              </div>
              <button type="button" className="weather-map-dialog__close" onClick={close}>
                <CloseIcon className="h-5 w-5" />
                <span>Close</span>
              </button>
            </header>
            <div className="weather-map-dialog__map">
              <WeatherMap
                locations={locations}
                selectedId={selectedId}
                expanded
                onLocationSelect={(location) => selectFromFullscreen(location.id)}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
