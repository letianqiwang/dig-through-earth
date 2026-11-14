import { useState } from 'react'
import { calculateAntipode } from './utils/antipode.js'
import EarthGlobe from './components/EarthGlobe.jsx'
import LocationSelector from './components/LocationSelector.jsx'
import DigSimulator from './components/DigSimulator.jsx'
import ResultPanel from './components/ResultPanel.jsx'

export default function App() {
  const [origin, setOrigin] = useState({ latitude: 43.0731, longitude: -89.4012, label: 'Madison' })
  const [status, setStatus] = useState('idle')
  const [result, setResult] = useState(null)
  const [mission, setMission] = useState(0)
  const destination = calculateAntipode(origin)

  function selectOrigin(location) {
    setOrigin(location)
    setMission(previous => previous + 1)
    setResult(null)
    setStatus('idle')
  }

  function complete(journey) {
    setResult({ ...journey, startLocation: origin })
    setStatus('complete')
  }
  return (
    <main className="app-shell">
      <header>
        <p className="eyebrow">MadHacks 2026 · Project foundation</p>
        <h1>Dig Through Earth</h1>
        <p>Choose a starting point. Journey through the layers. Discover the other side.</p>
      </header>
      <div className="workspace">
        <EarthGlobe startLocation={origin} destination={destination} onStartChange={selectOrigin} />
        <div className="controls">
          <LocationSelector value={origin} onChange={selectOrigin} />
          <DigSimulator key={mission} startLocation={origin} status={status} onStart={() => setStatus('digging')} onComplete={complete} />
          <ResultPanel result={result} />
        </div>
      </div>
    </main>
  )
}
