/**
 * Owner: feature/core.
 * startLocation: { latitude, longitude } | null (degrees).
 * status: 'idle' | 'digging' | 'complete'.
 * onComplete(result): emit { destination: { latitude, longitude, label? }, distanceKm }.
 * @param {{startLocation?: object|null, status?: string, onComplete?: Function}} props
 */
export default function DigSimulator({ startLocation = null, status = 'idle', onComplete }) {
  // onComplete is reserved for the future simulation; this placeholder emits no results.
  return (
    <section className="panel" aria-labelledby="dig-title">
      <h2 id="dig-title">02 · Through the layers</h2>
      <p>Digging simulation will appear here.</p>
      <p className="muted">Status: {status} · {startLocation ? 'Location ready' : 'Choose a location first'}</p>
      <button type="button" disabled title={onComplete ? 'Simulation not implemented' : 'Awaiting simulation integration'}>
        Start digging (coming soon)
      </button>
    </section>
  )
}
