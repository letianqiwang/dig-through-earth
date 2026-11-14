/**
 * Owner: feature/globe. Coordinates are { latitude, longitude } in degrees.
 * @param {{startLocation?: object|null, destination?: object|null}} props
 * Future Three.js renderer must clean up its animation loop and GPU resources.
 */
export default function EarthGlobe({ startLocation = null, destination = null }) {
  return (
    <section className="panel globe-panel" aria-labelledby="globe-title">
      <h2 id="globe-title">Explore Earth</h2>
      <div className="globe-placeholder" aria-hidden="true">🌎</div>
      <p>3D globe placeholder</p>
      <p className="muted">
        {startLocation ? 'Starting location selected.' : 'No starting location selected.'}{' '}
        {destination ? 'Destination available.' : 'Destination pending.'}
      </p>
    </section>
  )
}
