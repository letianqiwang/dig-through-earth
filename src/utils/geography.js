import polygons from '../data/geography.json' with { type: 'json' }

// Work in thousandths of a degree, matching the packed vertices. A narrow
// uncertainty band avoids claiming a side of a mapped coast or political border.
const margin = 10

function contains(rings, x, y) {
  let inside = false
  for (const ring of rings) {
    let a = ring[0], b = ring[1]
    for (let i = 2; i < ring.length; i += 2) {
      const dx = ring[i], dy = ring[i + 1]
      const c = a + dx, d = b + dy
      if (y >= Math.min(b, d) - margin && y <= Math.max(b, d) + margin) {
        const t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1)))
        // The map seam at ±180 is artificial, not a coast or border.
        if (!(a === c && Math.abs(a) === 180000) &&
            Math.hypot(x - a - t * dx, y - b - t * dy) <= margin) return 'edge'
        if ((b > y) !== (d > y) && x < a + dx * (y - b) / dy) inside = !inside
      }
      a = c
      b = d
    }
  }
  return inside
}

export function identifyRegion({ latitude, longitude }) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) ||
      Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return 'Unknown region'
  const lon = Math.abs(longitude) === 180 ? -179.99999999 : longitude
  let land, ocean = false, name
  for (const [kind, label, continent, [west, south, east, north], rings] of polygons) {
    if (lon < west - .011 || lon > east + .011 || latitude < south - .011 || latitude > north + .011) continue
    const hit = contains(rings, lon * 1000, latitude * 1000)
    if (!hit) continue
    if (kind === 'Name') {
      if (hit === true) name = label
    } else if (hit === 'edge' || kind === 'Lake') return 'Unknown region'
    else if (kind === 'Ocean') ocean = true
    else land = [label, continent, 'Land'].filter(Boolean).join(' · ')
  }
  if (land && !ocean) return land
  if (ocean && !land) return ['Ocean', name].filter(Boolean).join(' · ')
  return 'Unknown region'
}

export function formatCoordinates({ latitude, longitude }) {
  const format = (n, positive, negative) => `${Math.abs(n).toFixed(4)}° ${n < 0 ? negative : positive}`
  return `${format(latitude, 'N', 'S')}, ${format(longitude, 'E', 'W')}`
}
