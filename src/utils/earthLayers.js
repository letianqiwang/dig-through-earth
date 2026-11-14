/**
 * Simplified spherical Earth: radius 6371 km, diameter 12742 km.
 * A uniform 35 km continental-style crust is an educational approximation;
 * real crust varies by location. Mantle/core and outer/inner core boundaries
 * are rounded to 2900 and 5150 km below the surface. Ignore oceans, relief,
 * oblateness and density variations. Depth always means nearest-surface depth.
 * Background: https://pubs.usgs.gov/gip/dynamic/inside.html
 * Boundary depths: https://www.nysed.gov/sites/default/files/programs/state-assessment/earth_space_science_ref_tables_2024.pdf
 * Use the requested mean radius rather than the reference chart's radius.
 */
export const EARTH_RADIUS_KM = 6371
export const EARTH_DIAMETER_KM = 2 * EARTH_RADIUS_KM

export const earthLayers = Object.freeze([
  Object.freeze({ id: 'crust', name: 'Crust', startDepthKm: 0, endDepthKm: 35, color: '#9b7653' }),
  Object.freeze({ id: 'mantle', name: 'Mantle', startDepthKm: 35, endDepthKm: 2900, color: '#e68139' }),
  Object.freeze({ id: 'outer-core', name: 'Outer Core', startDepthKm: 2900, endDepthKm: 5150, color: '#f3b83c' }),
  Object.freeze({ id: 'inner-core', name: 'Inner Core', startDepthKm: 5150, endDepthKm: EARTH_RADIUS_KM, color: '#fff0a3' }),
])

/** Exact boundaries belong to the deeper layer on either half of the route. */
export function getLayerAtDepth(depthKm) {
  if (!Number.isFinite(depthKm)) throw new TypeError('Depth must be a finite number in kilometers.')
  if (depthKm < 0 || depthKm > EARTH_RADIUS_KM) {
    throw new RangeError(`Depth must be between 0 and ${EARTH_RADIUS_KM} km.`)
  }
  return earthLayers.find((layer) => depthKm < layer.endDepthKm) ?? earthLayers.at(-1)
}

/**
 * State along a straight diameter. Clamp finite overshoot to either surface.
 * Depth increases to the center, then decreases on the outbound half.
 * @returns {{distanceTraveledKm: number, distanceRemainingKm: number, depthKm: number, layer: object}}
 */
export function getJourneyState(distanceKm) {
  if (!Number.isFinite(distanceKm)) throw new TypeError('Distance must be a finite number in kilometers.')
  const distanceTraveledKm = Math.min(EARTH_DIAMETER_KM, Math.max(0, distanceKm))
  const distanceRemainingKm = EARTH_DIAMETER_KM - distanceTraveledKm
  const depthKm = Math.min(distanceTraveledKm, distanceRemainingKm)
  return { distanceTraveledKm, distanceRemainingKm, depthKm, layer: getLayerAtDepth(depthKm) }
}
