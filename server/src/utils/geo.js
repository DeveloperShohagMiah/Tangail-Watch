/**
 * Location privacy helpers.
 *
 * Sensitive/restricted reports must never expose precise reporter coordinates
 * or fine-grained locality text on public surfaces. We round coordinates to a
 * coarse grid (~5-10 km) and drop the locality/landmark field.
 */
export function maskCoordinates(coordinates, precision = 1) {
  if (!Array.isArray(coordinates) || coordinates.length < 2) return null;
  const factor = 10 ** precision;
  return [
    Math.round(Number(coordinates[0]) * factor) / factor,
    Math.round(Number(coordinates[1]) * factor) / factor,
  ];
}

export function isApproximateLocation(report) {
  return Boolean(report.isSensitive || report.visibility !== 'public');
}

export function publicCoordinatesFor(report) {
  const coords = report.location?.coordinates;
  if (!coords) return null;
  return isApproximateLocation(report) ? maskCoordinates(coords, 1) : coords;
}

export function withinTangail([lng, lat]) {
  // Tangail district rough bounding box. Used as a sanity check, not a hard gate.
  return lng >= 89.6 && lng <= 90.4 && lat >= 23.7 && lat <= 24.7;
}
