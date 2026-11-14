import test from 'node:test'
import assert from 'node:assert/strict'
import { formatCoordinates, identifyRegion } from '../../src/utils/geography.js'
import { calculateAntipode } from '../../src/utils/antipode.js'

for (const [place, latitude, longitude, expected] of [
  ['Shenzhen', 22.54, 114.06, 'China · Asia · Land'],
  ['Madison', 43.0731, -89.4012, 'United States of America · North America · Land'],
  ['Tokyo', 35.6762, 139.6503, 'Japan · Asia · Land'],
  ['London', 51.5074, -0.1278, 'United Kingdom · Europe · Land'],
  ['Pacific', 20, -140, 'Ocean · North Pacific Ocean'],
  ['Indian', -20, 75, 'Ocean · Indian Ocean'],
  ['Atlantic', 25, -40, 'Ocean · North Atlantic Ocean'],
  ['mapped UK shoreline', 53.260303, -3.097559, 'Unknown region'],
  ['Gulf of Guinea', 0, 0, /^Ocean\b/],
  ['Lake Superior', 47.5, -88, 'Unknown region'],
  ...[179.99, -179.99, 180, -180].map(lon => ['date line ' + lon, 10, lon, 'Ocean · North Pacific Ocean']),
]) {
  test(place, () => {
    const region = identifyRegion({ latitude, longitude })
    if (expected instanceof RegExp) assert.match(region, expected)
    else assert.equal(region, expected)
  })
}

test('display precision is independent of antipodal calculation', () => {
  const origin = { latitude: 22.54001234, longitude: 114.06005678 }
  const destination = calculateAntipode(origin)
  assert.equal(destination.latitude, -22.54001234)
  assert.ok(Math.abs(destination.longitude + 65.93994322) < 1e-12)
  assert.equal(formatCoordinates(origin), '22.5400° N, 114.0601° E')
  assert.equal(formatCoordinates(destination), '22.5400° S, 65.9399° W')
  assert.equal(identifyRegion(destination), 'Argentina · South America · Land')
  assert.equal(formatCoordinates({ latitude: -0, longitude: -0 }), '0.0000° N, 0.0000° E')
})
