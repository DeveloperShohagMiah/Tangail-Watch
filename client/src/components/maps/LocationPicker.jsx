import * as React from 'react';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import { Loader2, LocateFixed, MapPin, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { TANGAIL_CENTER } from '@/lib/constants.js';
import { toast } from '@/lib/toast.jsx';

import { useLanguage } from '@/hooks/useLanguage.js';
const pickerIcon = L.divIcon({
  className: '',
  html: '<div class="tw-map-marker tw-map-marker--pick"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/></svg></div>',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

// Bounding box for Tangail district: left, right, top, bottom (lon/lat).
const TANGAIL_VIEWBOX = '89.55,24.00,90.35,24.75';
const MIN_QUERY_LENGTH = 3;
const MIN_REQUEST_GAP_MS = 1100; // Nominatim's public API allows at most 1 request/second.

function ClickHandler({ onPick }) {
  useMapEvents({ click: (event) => onPick(event.latlng.lat, event.latlng.lng) });
  return null;
}

function Recenter({ position, focusKey }) {
  const map = useMap();
  React.useEffect(() => {
    if (position) map.flyTo([position.lat, position.lng], Math.max(map.getZoom(), 13), { duration: 0.6 });
  }, [position?.lat, position?.lng, focusKey]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export function LocationPicker({ value, onChange }) {
  const { language, t } = useLanguage();
  const position = value?.lat != null && value?.lng != null ? value : null;
  const [locating, setLocating] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [results, setResults] = React.useState([]);
  const [searching, setSearching] = React.useState(false);
  const [showResults, setShowResults] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [focusKey, setFocusKey] = React.useState(0);
  const searchRef = React.useRef(null);
  const abortRef = React.useRef(null);
  const lastRequestRef = React.useRef(0);
  const cacheRef = React.useRef(new Map());

  React.useEffect(() => {
    if (!showResults) return undefined;
    const closeOnOutsideClick = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) setShowResults(false);
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [showResults]);

  React.useEffect(() => {
    const term = query.trim();
    if (term.length < MIN_QUERY_LENGTH) {
      setResults([]);
      setActiveIndex(0);
      setSearching(false);
      return undefined;
    }

    const cacheKey = `${language}:${term.toLowerCase()}`;
    const cached = cacheRef.current.get(cacheKey);
    if (cached) {
      setResults(cached);
      setActiveIndex(0);
      setSearching(false);
      setShowResults(true);
      return undefined;
    }

    setSearching(true);
    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;

    const wait = Math.max(500, MIN_REQUEST_GAP_MS - (Date.now() - lastRequestRef.current));
    const timer = window.setTimeout(async () => {
      lastRequestRef.current = Date.now();
      try {
        const params = new URLSearchParams({
          format: 'jsonv2',
          q: term,
          limit: '5',
          countrycodes: 'bd',
          viewbox: TANGAIL_VIEWBOX,
          bounded: '1',
          'accept-language': language === 'bn' ? 'bn' : 'en',
        });
        const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) throw new Error('Place search failed');
        const data = await response.json();
        const places = (Array.isArray(data) ? data : [])
          .map((item) => {
            const displayName = String(item.display_name || '');
            const lat = Number(item.lat);
            const lng = Number(item.lon);
            return {
              id: item.place_id,
              label: item.name || displayName.split(',')[0].trim(),
              detail: displayName,
              lat,
              lng,
            };
          })
          .filter((place) => Number.isFinite(place.lat) && Number.isFinite(place.lng));
        cacheRef.current.set(cacheKey, places);
        setResults(places);
        setActiveIndex(0);
        setShowResults(true);
      } catch (error) {
        if (error?.name === 'AbortError') return;
        setResults([]);
        toast.error(t('Location search is unavailable right now'));
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, wait);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, language, t]);

  const clearSearch = () => {
    abortRef.current?.abort();
    setQuery('');
    setResults([]);
    setActiveIndex(0);
    setSearching(false);
    setShowResults(false);
  };

  const selectPlace = (place) => {
    if (!place) return;
    onChange({ lat: place.lat, lng: place.lng });
    setFocusKey((key) => key + 1);
    clearSearch();
    toast.success(t('Location set from search'));
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === 'Escape') {
      setShowResults(false);
      return;
    }
    if (event.key === 'ArrowDown' && results.length) {
      event.preventDefault();
      setShowResults(true);
      setActiveIndex((index) => (index + 1) % results.length);
      return;
    }
    if (event.key === 'ArrowUp' && results.length) {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + results.length) % results.length);
      return;
    }
    if (event.key === 'Enter' && showResults && results.length) {
      event.preventDefault();
      selectPlace(results[activeIndex] || results[0]);
    }
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error(t('Location is not supported by this browser'));
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (result) => {
        onChange({ lat: result.coords.latitude, lng: result.coords.longitude });
        setLocating(false);
        toast.success(t('Location set from your device'));
      },
      () => {
        setLocating(false);
        toast.error(t('Could not get your location. You can pick a point on the map instead.'));
      },
      { timeout: 10000 },
    );
  };

  return (
    <div className="space-y-3">
      <div ref={searchRef} className="relative">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setShowResults(true);
            }}
            onFocus={() => setShowResults(true)}
            onKeyDown={handleSearchKeyDown}
            placeholder={t('Search for a place in Tangail')}
            aria-label={t('Search for a place in Tangail')}
            aria-expanded={showResults && query.trim().length >= MIN_QUERY_LENGTH}
            aria-controls="location-search-results"
            autoComplete="off"
            className="h-10 pl-9 pr-9 text-sm"
          />
          {searching ? (
            <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" aria-hidden />
          ) : (
            query && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label={t('Clear search')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )
          )}
        </div>
        {showResults && query.trim().length >= MIN_QUERY_LENGTH && (
          <ul
            id="location-search-results"
            role="listbox"
            className="absolute inset-x-0 top-full z-[500] mt-1 max-h-56 overflow-auto rounded-xl border border-border bg-card p-1 text-sm shadow-xl"
          >
            {results.length > 0 ? (
              results.map((place, index) => (
                <li key={place.id} role="option" aria-selected={index === activeIndex}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => selectPlace(place)}
                    className={`block w-full rounded-lg px-3 py-2 text-left transition-colors ${index === activeIndex ? 'bg-primary/10' : 'hover:bg-muted'}`}
                  >
                    <span className="block font-semibold text-foreground">{place.label}</span>
                    <span className="block truncate text-xs text-muted-foreground">{place.detail}</span>
                  </button>
                </li>
              ))
            ) : (
              !searching && <li className="px-3 py-2 text-muted-foreground">{t('No matching places found')}</li>
            )}
          </ul>
        )}
        <p className="mt-1 text-[11px] text-muted-foreground">
          {t('Place search powered by OpenStreetMap. You can also click the map below.')}
        </p>
      </div>
      <div className="relative overflow-hidden rounded-md border">
        <MapContainer center={position ? [position.lat, position.lng] : TANGAIL_CENTER} zoom={position ? 13 : 11} scrollWheelZoom className="h-[300px] w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">{t("OpenStreetMap")}</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onPick={(lat, lng) => onChange({ lat, lng })} />
          <Recenter position={position} focusKey={focusKey} />
          {position && (
            <Marker
              position={[position.lat, position.lng]}
              icon={pickerIcon}
              draggable
              eventHandlers={{ dragend: (event) => onChange({ lat: event.target.getLatLng().lat, lng: event.target.getLatLng().lng }) }}
            />
          )}
        </MapContainer>
        <div className="pointer-events-none absolute left-3 top-3 z-[400] rounded-md bg-white/90 px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm">{t("Click the map to place the marker")}</div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 text-primary" />
          {position ? (
            <span className="font-mono text-xs">{position.lat.toFixed(5)}, {position.lng.toFixed(5)}</span>
          ) : (
            <span>{t("No point selected — this is optional")}</span>
          )}
        </div>
        <div className="flex gap-2">
          {position && (
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>{t("Clear")}</Button>
          )}
          <Button type="button" variant="outline" size="sm" onClick={useMyLocation} disabled={locating}>
            <LocateFixed className="h-4 w-4" /> {locating ? t("Locating…") : t("Use my location")}
          </Button>
        </div>
      </div>
    </div>
  );
}
