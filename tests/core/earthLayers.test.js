import test from 'node:test'
import assert from 'node:assert/strict'
import * as earth from '../../src/utils/earthLayers.js'

test('tracks distance, nearest-surface depth and remaining distance', () => {
  for (const [distance, depth, remaining] of [[0, 0, 12742], [100, 100, 12642], [6371, 6371, 6371], [12642, 100, 100], [12742, 0, 0]]) {
    const state = earth.getJourneyState(distance)
    assert.equal(state.distanceTraveledKm, distance)
    assert.equal(state.depthKm, depth)
    assert.equal(state.distanceRemainingKm, remaining)
  }
})
test('transitions through layers on both halves with deeper layer at boundaries', () => {
  for (const [distance, name] of [
    [0, 'Crust'], [34.99, 'Crust'], [35, 'Mantle'], [2899.99, 'Mantle'],
    [2900, 'Outer Core'], [5149.99, 'Outer Core'], [5150, 'Inner Core'],
    [6371, 'Inner Core'], [7592, 'Inner Core'], [7592.01, 'Outer Core'],
    [9842, 'Outer Core'], [9842.01, 'Mantle'], [12707, 'Mantle'],
    [12707.01, 'Crust'], [12742, 'Crust'],
  ]) assert.equal(earth.getJourneyState(distance).layer.name, name, `at ${distance} km`)
})
test('clamps overshoot to the two surfaces', () => {
  assert.equal(earth.getJourneyState(-10).distanceTraveledKm, 0)
  assert.equal(earth.getJourneyState(13000).distanceRemainingKm, 0)
  assert.equal(earth.getJourneyState(13000).depthKm, 0)
})
test('rejects invalid journey distance and layer depth', () => {
  for (const value of [NaN, Infinity, '35', null, undefined]) {
    assert.throws(() => earth.getJourneyState(value), TypeError)
    assert.throws(() => earth.getLayerAtDepth(value), TypeError)
  }
  assert.throws(() => earth.getLayerAtDepth(-1), RangeError)
  assert.throws(() => earth.getLayerAtDepth(6372), RangeError)
})
