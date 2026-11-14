import { useState } from 'react'
import GlobeView from './GlobeView.jsx'
import LocationSelector from './components/LocationSelector.jsx'
import DigSimulator from './components/DigSimulator.jsx'
import ResultPanel from './components/ResultPanel.jsx'

const MADISON = { lat: 43.0731, lng: -89.4012 }

function antipode({ lat, lng }) {
  let oppositeLng = lng + 180
  if (oppositeLng > 180) oppositeLng -= 360
  return { lat: -lat, lng: oppositeLng }
}

const MADISON_ANTIPODE = antipode(MADISON)

function formatCoord({ lat, lng }) {
  const latHemisphere = lat >= 0 ? 'N' : 'S'
  const lngHemisphere = lng >= 0 ? 'E' : 'W'
  return `${Math.abs(lat).toFixed(4)}° ${latHemisphere}, ${Math.abs(lng).toFixed(4)}° ${lngHemisphere}`
}

export default function App() {
  const [start, setStart] = useState(MADISON)
  const end = MADISON_ANTIPODE

  return (
    <main className="app-shell">
      <header>
        <p className="eyebrow">MadHacks 2026 · Project foundation</p>
        <h1>Dig Through Earth</h1>
        <p>Choose a starting point. Journey through the layers. Discover the other side.</p>
      </header>
      <div className="workspace">
        <section className="panel globe-panel" aria-labelledby="globe-title">
          <h2 id="globe-title">Explore Earth</h2>
          <GlobeView start={start} end={end} onStartChange={setStart} />
          <p className="muted">
            Start (green): {formatCoord(start)}
            <br />
            End (red): Madison antipode · {formatCoord(end)}
            <br />
            Drag to rotate · scroll to zoom · click the globe to pick a new start
          </p>
        </section>
        <div className="controls">
          <LocationSelector value={null} />
          <DigSimulator startLocation={null} status="idle" />
          <ResultPanel result={null} />
        </div>
      </div>
    </main>
  )
}
