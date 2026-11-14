import { Component } from 'react'
import GlobeView from '../GlobeView.jsx'

class GlobeBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) {
      return <p role="alert">The 3D globe could not load. Choose a city or enter coordinates to explore.</p>
    }
    return this.props.children
  }
}

export default function EarthGlobe({ startLocation, destination, onStartChange, flight, onArrive, onReady }) {
  return (
    <section className="panel globe-panel" aria-labelledby="globe-title">
      <h2 id="globe-title">Explore Earth</h2>
      <div className="globe-framing">
        <div className="globe-instructions">
          <p>Drag to rotate · Scroll or pinch to zoom · Tap to select</p>
          <p>Green: origin · Red: antipode</p>
        </div>
      </div>
      <GlobeBoundary>
        <GlobeView start={startLocation} end={destination} onStartChange={onStartChange} flight={flight} onArrive={onArrive} onReady={onReady} />
      </GlobeBoundary>
    </section>
  )
}
