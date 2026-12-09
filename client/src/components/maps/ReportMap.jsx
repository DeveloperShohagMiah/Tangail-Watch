import * as React from 'react';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, Popup, ZoomControl, useMap } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { TANGAIL_CENTER } from '@/lib/constants.js';
import { StatusBadge } from '@/components/common/StatusBadge.jsx';
import { cn, formatDate, statusLabel } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';
const markerColors = {
  resolved: '#059669',
  verified: '#0ea5e9',
  forwarded: '#0ea5e9',
  in_progress: '#f59e0b',
  under_review: '#f59e0b',
  submitted: '#64748b',
  rejected: '#ef4444',
};

const markerIcon = (status, selected = false) => {
  const color = markerColors[status] || '#10b981';
  return L.divIcon({
    className: '',
    html: `<div class="tw-map-marker-wrap${selected ? ' is-selected' : ''}"><span class="tw-map-marker-ping" style="--tw-pin:${color}"></span><span class="tw-map-marker" style="--tw-pin:${color}">${selected ? '✓' : ''}</span></div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    popupAnchor: [0, -18],
  });
};

function FitBounds({ reports }) {
  const map = useMap();
  React.useEffect(() => {
    const points = reports
      .map((report) => report.location?.coordinates)
      .filter((coords) => Array.isArray(coords) && coords.length === 2 && Number.isFinite(coords[0]) && Number.isFinite(coords[1]));
    if (!points.length) return;
    const bounds = L.latLngBounds(points.map(([lng, lat]) => [lat, lng]));
    map.fitBounds(bounds, { padding: [70, 70], maxZoom: 14 });
  }, [reports, map]);
  return null;
}

function MapActions({ selectedReport, resetKey }) {
  const map = useMap();
  const selectedId = selectedReport?.id;

  React.useEffect(() => {
    const coordinates = selectedReport?.location?.coordinates;
    if (!Array.isArray(coordinates) || coordinates.length !== 2) return;
    const [lng, lat] = coordinates;
    map.flyTo([lat, lng], Math.max(map.getZoom(), 14), { duration: 0.9 });
    // Only re-run when the selection changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, map]);

  React.useEffect(() => {
    if (!resetKey) return;
    map.flyTo(TANGAIL_CENTER, 11, { duration: 0.9 });
  }, [resetKey, map]);

  return null;
}

export function ReportMap({ reports = [], className = '', height = '560px', selectedId, onSelect, resetKey = 0 }) {
  const { t } = useLanguage();
  const validReports = reports.filter(
    (report) => Array.isArray(report.location?.coordinates) && report.location.coordinates.length === 2,
  );
  const selectedReport = selectedId ? validReports.find((report) => report.id === selectedId) : null;

  return (
    <div className={cn('relative overflow-hidden rounded-md border border-border/60', className)} style={{ height }}>
      <MapContainer center={TANGAIL_CENTER} zoom={11} scrollWheelZoom zoomControl={false} className="h-full w-full">
        <TileLayer
          attribution={`&copy; <a href="https://www.openstreetmap.org/copyright">${t("OpenStreetMap")}</a> contributors`}
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ZoomControl position="bottomright" />
        <FitBounds reports={reports} />
        <MapActions selectedReport={selectedReport} resetKey={resetKey} />
        {validReports.map((report) => (
          <Marker
            key={report.id}
            position={[report.location.coordinates[1], report.location.coordinates[0]]}
            icon={markerIcon(report.status, report.id === selectedId)}
            zIndexOffset={report.id === selectedId ? 1000 : 0}
            eventHandlers={{ click: () => onSelect?.(report.id) }}
          >
            <Popup minWidth={250} className="tw-map-popup">
              <div className="space-y-2">
                <p className="text-sm font-bold leading-snug">{report.title}</p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusBadge status={report.status} />
                  <span className="text-xs text-muted-foreground">{report.category ? t(report.category.name) : null}</span>
                </div>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3 shrink-0" /> {[report.unionOrWard, report.upazila && t(report.upazila)].filter(Boolean).join(', ') || t("Tangail")}
                </p>
                <p className="text-xs text-muted-foreground">{formatDate(report.createdAt)} · {statusLabel(report.status)}</p>
                <Link to={`/reports/${report.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">{t("View details")}<ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
