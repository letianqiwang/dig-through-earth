// Browser integration tests using real React, DOM and effects. No test dependencies.
// Run npm run dev, then open /tests/core/simulation.html.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import DigSimulator from '../../src/components/DigSimulator.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
const output = document.querySelector('#results')
const fixture = document.querySelector('#fixture')
let root
let frames
let nextId
let cancelled
let lines = []
const originalRequest = globalThis.requestAnimationFrame
const originalCancel = globalThis.cancelAnimationFrame
function assert(condition, message) { if (!condition) throw new Error(message) }
async function mount(props, strict = false) {
  await act(async () => root.render(strict ? <React.StrictMode><DigSimulator {...props} /></React.StrictMode> : <DigSimulator {...props} />))
}
async function frame(time) {
  const pending = [...frames.values()]
  frames.clear()
  await act(async () => { for (const callback of pending) callback(time) })
}
async function check(name, run) {
  frames = new Map(); nextId = 0; cancelled = 0
  globalThis.requestAnimationFrame = (callback) => { frames.set(++nextId, callback); return nextId }
  globalThis.cancelAnimationFrame = (id) => { cancelled++; frames.delete(id) }
  root = createRoot(fixture)
  try { await run(); lines.push(`PASS ${name}`) }
  catch (error) { lines.push(`FAIL ${name}: ${error.message}`) }
  finally { await act(async () => root.unmount()) }
  output.textContent = lines.join('\n')
}
const location = { latitude: 34.05, longitude: -118.24 }
let completed
let results
const props = () => ({ startLocation: location, status: 'digging', onComplete: (result) => { completed++; results.push(result) } })

await check('cross-section follows the journey and resets with a new origin', async () => {
  completed = 0; results = []
  await mount(props())
  let centerEntries = 0
  let wasCenter = false
  for (const [time, position, layer] of [
    [0, -100, 'Crust'], [1500, -75, 'Mantle'], [3000, -50, 'Outer Core'],
    [6000, 0, 'Inner Core'], [6600, 10, 'Inner Core'], [9000, 50, 'Outer Core'],
    [10500, 75, 'Mantle'], [12000, 100, 'Crust'],
  ]) {
    await frame(time)
    const x = fixture.querySelector('.interior-marker').transform.baseVal.getItem(0).matrix.e
    assert(Math.abs(x - position) < 0.001, 'marker at ' + time)
    assert(fixture.querySelectorAll('dd')[1].textContent === layer, 'layer at ' + time)
    const center = fixture.textContent.includes("EARTH'S CENTER REACHED")
    if (center && !wasCenter) centerEntries++
    wasCenter = center
    if (time === 6000) assert(center, 'midpoint announcement')
  }
  assert(centerEntries === 1 && completed === 1 && fixture.textContent.includes('YOU MADE IT!'), 'milestones')
  await mount({ ...props(), status: 'idle', startLocation: { latitude: 0, longitude: 0 } })
  assert(fixture.querySelector('.interior-marker').transform.baseVal.getItem(0).matrix.e === -100, 'marker reset')
  assert(!fixture.textContent.includes('YOU MADE IT!'), 'completion reset')
})
await check('progress, outbound layers, exact completion, callback once', async () => {
  completed = 0; results = []
  await mount(props())
  await frame(0)
  await frame(6000)
  assert(Number(fixture.querySelector('progress').value) === 50, 'halfway progress')
  assert(fixture.textContent.includes('Inner Core'), 'center layer')
  assert(fixture.textContent.includes('6,371'), 'center distance/depth')
  await frame(11999)
  assert(fixture.textContent.includes('Crust'), 'outbound crust')
  await frame(12001)
  assert(Number(fixture.querySelector('progress').value) === 100, 'finished progress')
  assert(fixture.textContent.includes('12,742'), 'diameter distance shown')
  assert(completed === 1, 'one completion callback')
  assert(results[0].distanceKm === 12742, 'exact result distance')
  assert(Math.abs(results[0].destination.longitude - 61.76) < 1e-10, 'correct destination')
  assert(results[0].destination.latitude === -34.05, 'correct destination latitude')
  await frame(14000)
  assert(completed === 1 && frames.size === 0, 'no further callback or frames')
})
await check('StrictMode and rerenders keep one run and use latest callback', async () => {
  completed = 0; results = []
  await mount(props(), true)
  assert(frames.size === 1, 'one scheduled frame after StrictMode replay')
  await frame(0); await frame(3000)
  let latest = 0
  await mount({ ...props(), onComplete: () => latest++ }, true)
  assert(frames.size === 1, 'callback update does not duplicate run')
  assert(Number(fixture.querySelector('progress').value) === 25, 'rerender preserves progress')
  await frame(12000)
  assert(latest === 1 && completed === 0, 'uses latest callback without restart')
})
await check('unmount cancels and ignores stale frames', async () => {
  completed = 0; results = []
  await mount(props()); await frame(0)
  const stale = [...frames.values()]
  await act(async () => root.unmount())
  root = createRoot(fixture)
  assert(frames.size === 0 && cancelled > 0, 'frame cancelled on unmount')
  await act(async () => stale.forEach((callback) => callback(13000)))
  assert(completed === 0 && frames.size === 0, 'cancelled callbacks cannot finish')
})
await check('idle cancels externally started run and digging can restart', async () => {
  completed = 0; results = []
  await mount(props()); await frame(0); await frame(6000)
  await mount({ ...props(), status: 'idle' })
  assert(frames.size === 0, 'idle cancels controlled run')
  assert(Number(fixture.querySelector('progress').value) === 0, 'idle resets progress')
  await mount(props()); await frame(20000); await frame(32000)
  assert(completed === 1, 'restart finishes once')
})
await check('invalid or absent locations cannot start', async () => {
  for (const startLocation of [null, { latitude: 91, longitude: 0 }, { latitude: '2', longitude: 0 }]) {
    await mount({ startLocation, status: 'digging' })
    assert(frames.size === 0, 'invalid input has no frames')
    assert(fixture.querySelector('button').disabled, 'invalid input disables start')
  }
})
await check('local start prevents double runs and allows replay', async () => {
  completed = 0; results = []
  await mount({ ...props(), status: 'idle' })
  assert(frames.size === 0, 'idle initially waits')
  await act(async () => { fixture.querySelector('button').click(); fixture.querySelector('button').click() })
  assert(frames.size === 1, 'double click starts one run')
  assert(fixture.querySelector('button').disabled, 'disabled while running')
  await frame(0); await frame(12000)
  assert(completed === 1, 'local completion')
  await act(async () => fixture.querySelector('button').click())
  await frame(15000); await frame(27000)
  assert(completed === 2, 'replay completes once more')
})
await check('location replacement cancels the previous local run', async () => {
  completed = 0; results = []
  await mount({ ...props(), status: 'idle' })
  await act(async () => fixture.querySelector('button').click())
  await frame(0); await frame(6000)
  await mount({ ...props(), status: 'idle', startLocation: { latitude: 22.54, longitude: 114.06 } })
  assert(frames.size === 0, 'old local run cancelled')
  assert(Number(fixture.querySelector('progress').value) === 0, 'new location resets progress')
  assert(completed === 0, 'old location never completes')
})
await check('controlled status takes over a local run without leaving a replay request', async () => {
  completed = 0; results = []
  await mount({ ...props(), status: 'idle' })
  await act(async () => fixture.querySelector('button').click())
  await frame(0); await frame(3000)
  await mount(props())
  await frame(5000); await frame(17000)
  assert(completed === 1, 'controlled run completed')
  await mount({ ...props(), status: 'idle' })
  assert(frames.size === 0, 'returning to idle does not replay stale local request')
})
await check('complete status displays endpoint without emitting a result', async () => {
  completed = 0; results = []
  await mount({ ...props(), status: 'complete' })
  assert(frames.size === 0 && completed === 0, 'complete does not run or emit')
  assert(Number(fixture.querySelector('progress').value) === 100, 'complete endpoint displayed')
})
globalThis.requestAnimationFrame = originalRequest
globalThis.cancelAnimationFrame = originalCancel
output.textContent = lines.join('\n') + `\n${lines.filter((line) => line.startsWith('PASS')).length}/${lines.length} passed`
document.title = lines.some((line) => line.startsWith('FAIL')) ? 'FAIL — core tests' : 'PASS — core tests'
