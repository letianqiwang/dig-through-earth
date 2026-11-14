/**
 * Antipode in decimal degrees. Supports (latitude, longitude) and the existing
 * ({ latitude, longitude }) contract. Any finite longitude is accepted and
 * normalized; output longitude is in [-180, 180). Pole longitude is retained
 * by convention even though every meridian meets at a pole.
 * @throws {TypeError} For missing, nonnumeric, or nonfinite coordinates.
 * @throws {RangeError} For latitude outside [-90, 90].
 */
export function calculateAntipode(latitude, longitude) {
  if (latitude !== null && typeof latitude === 'object') {
    ;({ latitude, longitude } = latitude)
  }
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new TypeError('Latitude and longitude must be finite numbers.')
  }
  if (latitude < -90 || latitude > 90) {
    throw new RangeError('Latitude must be between -90 and 90 degrees.')
  }
  // Reduce before adding to avoid overflow for very large finite longitudes.
  const wrapped = ((longitude % 360) + 360) % 360
  return {
    latitude: latitude === 0 ? 0 : -latitude,
    longitude: wrapped - 180,
  }
}
