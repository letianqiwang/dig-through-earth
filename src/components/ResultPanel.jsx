/**
 * Owner: feature/ui.
 * result: null | { destination: { latitude, longitude, label? }, distanceKm }.
 * distanceKm will represent the straight-through center route, not surface distance.
 * @param {{result?: object|null}} props
 */
export default function ResultPanel({ result = null }) {
  return (
    <section className="panel" aria-labelledby="result-title" aria-live="polite">
      <h2 id="result-title">03 · The other side</h2>
      {result ? (
        <dl>
          <dt>Destination</dt>
          <dd>{result.destination.label ?? `${result.destination.latitude}°, ${result.destination.longitude}°`}</dd>
          <dt>Travel distance</dt>
          <dd>{result.distanceKm} km</dd>
        </dl>
      ) : <p>Your destination and travel distance will appear after digging.</p>}
    </section>
  )
}
