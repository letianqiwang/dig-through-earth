import { formatCoordinates, identifyRegion } from '../utils/geography.js'
import { useEffect, useId, useState } from 'react'

const isLocation = (location) => Number.isFinite(location?.latitude) && Number.isFinite(location?.longitude)

/**
 * result: null | { destination: { latitude, longitude, label? }, distanceKm,
 *   startLocation?: { latitude, longitude, label? } }.
 * Existing required fields and props are unchanged. Optional startLocation lets
 * integration show the actual origin; it is never inferred from the destination.
 * Distance is the straight route through Earth's center, in kilometers.
 */
export default function ResultPanel({ result = null, view, onNavigate, navigating }) {
  const id = useId()
  const [copyState, setCopyState] = useState('')
  const destination = result?.destination
  const ready = isLocation(destination) && Number.isFinite(result?.distanceKm) && result.distanceKm >= 0
  const coordinateText = ready ? formatCoordinates(destination) : ''
  useEffect(() => { setCopyState('') }, [coordinateText])

  async function copyCoordinates() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(`${destination.latitude}, ${destination.longitude}`)
      setCopyState('Coordinates copied.')
    } catch {
      setCopyState('Copy unavailable. Select the coordinates above to copy manually.')
    }
  }

  return (
    <section className="panel result-panel" aria-labelledby={`${id}-title`}>
      <div className="panel-kicker"><span className={`status-dot ${ready ? '' : 'standby'}`} /> MISSION TELEMETRY <span className="panel-index">02</span></div>
      <h2 id={`${id}-title`}>The other side.</h2>
      <p className="panel-intro">One planet. Two points. A connection through the center.</p>
      <div className={`mission-state ${ready ? 'is-complete' : ''}`}><span className="status-dot" />{ready ? 'Journey complete' : 'Awaiting exploration'}</div>
      <dl className="mission-route">
        <div className="route-stop"><dt>POINT OF ORIGIN</dt><dd>{isLocation(result?.startLocation) ? <><strong>{result.startLocation.label ?? 'Starting location'}</strong><span>{identifyRegion(result.startLocation)}</span><span className="mono">{formatCoordinates(result.startLocation)}</span></> : <span className="empty-value">{ready ? 'Origin not provided' : 'Choose your starting point'}</span>}</dd></div>
        <div className="route-stop destination-stop"><dt>ANTIPODAL DESTINATION</dt><dd>{ready ? <><strong>{identifyRegion(destination)}</strong><span className="destination-coordinates mono">{coordinateText}</span></> : <><strong className="empty-coordinates">— &nbsp; / &nbsp; —</strong><span className="empty-value">Revealed when your journey is complete</span></>}</dd></div>
      </dl>
      <div className="distance-readout"><span className="micro-label">TOTAL TRAVEL DISTANCE</span><p>{ready ? result.distanceKm.toLocaleString('en-US', { maximumFractionDigits: 1 }) : '—'} <span>km</span></p><span className="field-hint">Straight through Earth’s center</span></div>
      {ready && onNavigate && (
        <button className="primary-button" type="button" disabled={navigating} onClick={onNavigate}>
          {view === 'destination' ? '← Back to Origin' : 'View Destination →'}
        </button>
      )}
      <button className="secondary-button" type="button" disabled={!ready} onClick={copyCoordinates}><span aria-hidden="true">⧉</span> Copy destination coordinates</button>
      <p className="copy-feedback" role="status">{copyState}</p>
      <div className="mission-note"><span aria-hidden="true">↔</span><p>An antipode is the point on Earth exactly opposite your starting location.</p></div>
    </section>
  )
}
