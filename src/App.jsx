import { useCallback, useMemo, useState } from 'react'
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
  const destination = useMemo(() => calculateAntipode(origin), [origin])
  const [flight, setFlight] = useState(null)
  const [view, setView] = useState('origin')
  const [globeReady, setGlobeReady] = useState(false)

  function navigate() {
    if (!result || flight || !globeReady) return
    const toDestination = view === 'origin'
    setFlight({
      view: toDestination ? 'destination' : 'origin',
      location: toDestination ? result.destination : origin,
    })
  }

  const finishFlight = useCallback((completed) => {
    setView(completed.view)
    setFlight(null)
  }, [])

  function selectOrigin(location) {
    setFlight(null)
    setView('origin')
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
        <EarthGlobe startLocation={origin} destination={destination} onStartChange={selectOrigin} flight={flight} onArrive={finishFlight} onReady={setGlobeReady} />
        <div className="controls">
          <LocationSelector value={origin} onChange={selectOrigin} />
          <DigSimulator key={mission} startLocation={origin} status={status} onStart={() => setStatus('digging')} onComplete={complete} />
          <ResultPanel result={result} view={view} onNavigate={globeReady ? navigate : undefined} navigating={Boolean(flight)} />
        </div>
      </div>
    </main>
  )
}
