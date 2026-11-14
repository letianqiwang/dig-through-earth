import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateAntipode } from '../../src/utils/antipode.js'

for (const [lat, lon, wantLat, wantLon] of [
  [22.54, 114.06, -22.54, -65.94],
  [34.05, -118.24, -34.05, 61.76],
  [0, 0, 0, -180], [0, 180, 0, 0], [0, -180, 0, 0],
  [90, 45, -90, -135], [-90, -45, 90, 135],
  [10, 540, -10, 0], [10, -540, -10, 0],
  [10, 720, -10, -180], [10, -721, -10, 179],
]) {
  test(`antipode of ${lat}, ${lon}`, () => {
    const result = calculateAntipode(lat, lon)
    assert.ok(Math.abs(result.latitude - wantLat) < 1e-10)
    assert.ok(Math.abs(result.longitude - wantLon) < 1e-10)
    assert.ok(result.longitude >= -180 && result.longitude < 180)
    assert.equal(Object.is(result.latitude, -0), false)
    assert.equal(Object.is(result.longitude, -0), false)
  })
}
test('preserves the object input contract', () => {
  const input = { latitude: 34.05, longitude: -118.24, label: 'LA' }
  assert.ok(Math.abs(calculateAntipode(input).longitude - 61.76) < 1e-10)
  assert.equal(input.longitude, -118.24)
})
test('rejects nonfinite and nonnumeric values clearly', () => {
  for (const value of [undefined, null, '2', NaN, Infinity, -Infinity, true]) {
    assert.throws(() => calculateAntipode(value, 0), TypeError)
    assert.throws(() => calculateAntipode(0, value), TypeError)
  }
  assert.throws(() => calculateAntipode({}), TypeError)
})
test('rejects latitude outside both poles', () => {
  for (const latitude of [-90.001, 90.001]) {
    assert.throws(() => calculateAntipode(latitude, 0), RangeError)
  }
})
test('supports large finite longitude without overflow', () => {
  const result = calculateAntipode(0, Number.MAX_VALUE)
  assert.ok(Number.isFinite(result.longitude))
  assert.ok(result.longitude >= -180 && result.longitude < 180)
})
