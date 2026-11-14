import EarthGlobe from './components/EarthGlobe.jsx'
import LocationSelector from './components/LocationSelector.jsx'
import DigSimulator from './components/DigSimulator.jsx'
import ResultPanel from './components/ResultPanel.jsx'

export default function App() {
  // App will own shared state when feature branches are integrated.
  return (
    <main className="app-shell">
      <header>
        <p className="eyebrow">MadHacks 2026 · Project foundation</p>
        <h1>Dig Through Earth</h1>
        <p>Choose a starting point. Journey through the layers. Discover the other side.</p>
      </header>
      <div className="workspace">
        <EarthGlobe startLocation={null} destination={null} />
        <div className="controls">
          <LocationSelector value={null} />
          <DigSimulator startLocation={null} status="idle" />
          <ResultPanel result={null} />
        </div>
      </div>
    </main>
  )
}
