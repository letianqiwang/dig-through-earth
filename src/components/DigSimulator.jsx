import { useEffect, useRef, useState } from 'react'
import { calculateAntipode } from '../utils/antipode.js'
import { EARTH_DIAMETER_KM, EARTH_RADIUS_KM, earthLayers, getJourneyState } from '../utils/earthLayers.js'

const DURATION_MS = 12_000
const formatKm = (distance) => distance.toLocaleString('en-US', { maximumFractionDigits: 0 })

/**
 * Owner: feature/core. All coordinates are decimal degrees, distances are km.
 * Props unchanged:
 * - startLocation: { latitude, longitude, label? } | null
 * - status: 'idle' (button enabled), 'digging' (auto-start), 'complete' (endpoint)
 * - onComplete({ destination: { latitude, longitude }, distanceKm })
 *
 * A run takes ~12 seconds of animation time, independent of frame rate. The
 * first animation frame establishes its clock; delayed frames catch up.
 * Callback fires once per finished run. Callback identity changes do not restart
 * a run. Controlled digging stops/reset on idle; local button runs may finish
 * while status remains idle. Location changes cancel local runs; a new location
 * while status is digging starts a new run. Set status to idle then digging to
 * replay a controlled run. 'complete' displays the endpoint without emitting.
 */
export default function DigSimulator({ startLocation = null, status = 'idle', onStart, onComplete }) {
  const latitude = startLocation?.latitude
  const longitude = startLocation?.longitude
  let destination = null
  let error = null
  if (startLocation != null) {
    try { destination = calculateAntipode(latitude, longitude) }
    catch (cause) { error = cause.message }
  }
  const valid = destination !== null
  const locationKey = JSON.stringify([latitude, longitude])
  const [request, setRequest] = useState(null)
  const localRunId = status === 'idle' && request?.locationKey === locationKey ? request.id : 0
  const nextRunId = useRef(0)
  const running = useRef(false)
  const completion = useRef(onComplete)
  const [distanceKm, setDistanceKm] = useState(0)
  const [phase, setPhase] = useState('idle')

  useEffect(() => { completion.current = onComplete }, [onComplete])

  useEffect(() => {
    // Parent control or a new location invalidates an earlier button request.
    setRequest((previous) => status === 'idle' && previous?.locationKey === locationKey ? previous : null)
  }, [status, locationKey])

  useEffect(() => {
    setDistanceKm(valid && status === 'complete' ? EARTH_DIAMETER_KM : 0)
    setPhase(valid && status === 'complete' ? 'complete' : 'idle')
    if (!valid || (status !== 'digging' && !(status === 'idle' && localRunId > 0))) {
      running.current = false
      return
    }

    const finalDestination = calculateAntipode(latitude, longitude)
    let frameId
    let startedAt = null
    let stopped = false
    running.current = true
    setPhase('digging')

    function tick(timestamp) {
      if (stopped) return
      if (startedAt === null) startedAt = timestamp
      const progress = Math.min(1, Math.max(0, (timestamp - startedAt) / DURATION_MS))
      setDistanceKm(progress * EARTH_DIAMETER_KM)
      if (progress === 1) {
        stopped = true
        running.current = false
        setPhase('complete')
        completion.current?.({ destination: finalDestination, distanceKm: EARTH_DIAMETER_KM })
      } else {
        frameId = requestAnimationFrame(tick)
      }
    }
    frameId = requestAnimationFrame(tick)
    return () => {
      // Also guard already queued callbacks that cancellation cannot remove.
      stopped = true
      running.current = false
      cancelAnimationFrame(frameId)
    }
  }, [latitude, longitude, valid, status, localRunId])

  function startDigging() {
    if (!valid || status !== 'idle' || running.current) return
    if (onStart) {
      running.current = true
      onStart()
      return
    }
    // Lock synchronously so even two clicks in one render cannot create runs.
    running.current = true
    setRequest({ locationKey, id: ++nextRunId.current })
  }

  const journey = getJourneyState(distanceKm)
  const progress = distanceKm / EARTH_DIAMETER_KM * 100
  // Distance increases monotonically, so this interval is entered once per run.
  const atCenter = phase === 'digging' && distanceKm >= EARTH_RADIUS_KM &&
    distanceKm < EARTH_RADIUS_KM + EARTH_DIAMETER_KM * 1500 / DURATION_MS
  return (
    <section className="panel" aria-labelledby="dig-title">
      <h2 id="dig-title">02 · Through the layers</h2>
      <figure className="interior-section">
        <svg viewBox="-110 -106 220 212" aria-hidden="true">
          {earthLayers.map(layer => (
            <circle key={layer.id} r={100 * (1 - layer.startDepthKm / EARTH_RADIUS_KM)} fill={layer.color} />
          ))}
          <path d="M -100 0 H 100" stroke="#302c31" strokeWidth="2" />
          <g className="interior-marker" transform={`translate(${2 * progress - 100} 0)`}>
            <circle r="9" fill="#d8fcff" opacity=".35" />
            <circle r="5" fill="#fff" stroke="#205863" strokeWidth="2" />
          </g>
        </svg>
        <figcaption>Simplified Earth cross-section</figcaption>
      </figure>
      {error ? <p role="alert">{error}</p> : !valid && <p>Choose a starting location to begin.</p>}
      <label htmlFor="dig-progress">Digging progress: {Math.floor(progress)}%</label>
      <progress id="dig-progress" max="100" value={progress} style={{ width: '100%' }} />
      <dl>
        <dt>Distance traveled</dt><dd>{formatKm(journey.distanceTraveledKm)} km</dd>
        <dt>Geological layer</dt><dd>{journey.layer.name}</dd>
        <dt>Approximate depth below nearest surface</dt><dd>{formatKm(journey.depthKm)} km</dd>
        <dt>Distance remaining</dt><dd>{formatKm(journey.distanceRemainingKm)} km</dd>
      </dl>
      <p className="muted" role="status">
        {phase === 'complete' ? <><strong>YOU MADE IT!</strong><br />The journey is complete.</> :
          atCenter ? <><strong>EARTH'S CENTER REACHED</strong><br />6,371 km beneath the surface</> : phase === 'digging' ? 'Digging through Earth…' : 'Ready when you are.'}
      </p>
      <button type="button" disabled={!valid || phase === 'digging' || status !== 'idle'} onClick={startDigging}>
        {phase === 'digging' ? 'Digging…' : phase === 'complete' ? 'Dig again' : 'Start digging'}
      </button>
    </section>
  )
}
