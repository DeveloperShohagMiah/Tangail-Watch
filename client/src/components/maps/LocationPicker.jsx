import * as React from 'react';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import { LocateFixed, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { TANGAIL_CENTER } from '@/lib/constants.js';
import { toast } from '@/lib/toast.jsx';

import { useLanguage } from '@/hooks/useLanguage.js';
const pickerIcon = L.divIcon({
  className: '',
  html: '<div class="tw-map-marker tw-map-marker--pick"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/></svg></div>',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

function ClickHandler({ onPick }) {
  useMapEvents({ click: (event) => onPick(event.latlng.lat, event.latlng.lng) });
  return null;
}

function Recenter({ position }) {
  const { t } = useLanguage();
  const map = useMap();
  React.useEffect(() => {
    if (position) map.flyTo([position.lat, position.lng], Math.max(map.getZoom(), 13), { duration: 0.6 });
  }, [position?.lat, position?.lng]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export function LocationPicker({ value, onChange }) {
  const { t } = useLanguage();
  const position = value?.lat != null && value?.lng != null ? value : null;
  const [locating, setLocating] = React.useState(false);

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error(t("Location is not supported by this browser"));
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (result) => {
        onChange({ lat: result.coords.latitude, lng: result.coords.longitude });
        setLocating(false);
        toast.success(t("Location set from your device"));
      },
      () => {
        setLocating(false);
        toast.error(t("Could not get your location. You can pick a point on the map instead."));
      },
      { timeout: 10000 },
    );
  };

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-md border">
        <MapContainer center={position ? [position.lat, position.lng] : TANGAIL_CENTER} zoom={position ? 13 : 11} scrollWheelZoom className="h-[300px] w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">{t("OpenStreetMap")}</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onPick={(lat, lng) => onChange({ lat, lng })} />
          <Recenter position={position} />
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
