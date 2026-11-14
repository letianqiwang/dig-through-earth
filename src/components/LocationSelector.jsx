import { formatCoordinates, identifyRegion } from '../utils/geography.js'
import { useEffect, useId, useState } from 'react'

const CITIES = [
  { label: 'Madison', region: 'United States', latitude: 43.0731, longitude: -89.4012 },
  { label: 'Shenzhen', region: 'China', latitude: 22.54, longitude: 114.06 },
  { label: 'Los Angeles', region: 'United States', latitude: 34.05, longitude: -118.24 },
  { label: 'London', region: 'United Kingdom', latitude: 51.5074, longitude: -0.1278 },
  { label: 'Tokyo', region: 'Japan', latitude: 35.6762, longitude: 139.6503 },
  { label: 'Sydney', region: 'Australia', latitude: -33.8688, longitude: 151.2093 },
]

// Keep the original draft for submission. Rounding is presentation-only.
function displayDecimal(draft, limit) {
  const number = Number(draft)
  if (!draft.trim() || !Number.isFinite(number) || Math.abs(number) > limit) return draft
  const formatted = number.toFixed(4)
  return formatted === '-0.0000' ? '0.0000' : formatted
}

/**
 * value: { latitude, longitude, label? } | null, decimal degrees.
 * onChange(location) emits a validated preset or custom location on submit.
 * disabled locks all controls. A missing callback keeps the form in preview mode.
 */
export default function LocationSelector({ value = null, onChange, disabled = false }) {
  const id = useId()
  const [mode, setMode] = useState('city')
  const [city, setCity] = useState('Madison')
  const [latitude, setLatitude] = useState(value?.latitude?.toString() ?? '')
  const [longitude, setLongitude] = useState(value?.longitude?.toString() ?? '')
  const [editing, setEditing] = useState(null)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const locked = disabled || typeof onChange !== 'function'

  useEffect(() => {
    setEditing(null)
    setLatitude(value?.latitude?.toString() ?? '')
    setLongitude(value?.longitude?.toString() ?? '')
    const preset = CITIES.find((item) => item.latitude === value?.latitude && item.longitude === value?.longitude)
    if (preset) setCity(preset.label)
    if (value && !preset) setMode('coordinates')
    setErrors({})
    setMessage('')
  }, [value])

  function submit(event) {
    event.preventDefault()
    if (locked) return
    let next
    if (mode === 'city') {
      const preset = CITIES.find((item) => item.label === city)
      next = { latitude: preset.latitude, longitude: preset.longitude, label: preset.label }
    } else {
      const nextErrors = {}
      const lat = Number(latitude)
      const lon = Number(longitude)
      if (!latitude.trim() || !Number.isFinite(lat) || lat < -90 || lat > 90) nextErrors.latitude = 'Enter a latitude from −90 to 90.'
      if (!longitude.trim() || !Number.isFinite(lon) || lon < -180 || lon > 180) nextErrors.longitude = 'Enter a longitude from −180 to 180.'
      setErrors(nextErrors)
      if (Object.keys(nextErrors).length) { setMessage('Check your coordinates before continuing.'); return }
      next = { latitude: lat, longitude: lon, label: 'Custom coordinates' }
    }
    setEditing(null)
    onChange(next)
    setMessage('Starting location set. Your mission is ready.')
  }

  return (
    <section className="panel location-panel" aria-labelledby={`${id}-title`}>
      <div className="panel-kicker"><span className="status-dot" /> MISSION CONFIGURATION <span className="panel-index">01</span></div>
      <h2 id={`${id}-title`}>Where do we begin?</h2>
      <p className="panel-intro">Pick a point on Earth. Discover what lies directly beneath it.</p>
      <form onSubmit={submit} noValidate>
        <fieldset disabled={locked}>
          <legend className="sr-only">Starting location</legend>
          <div className="mode-switch">
            <button type="button" aria-pressed={mode === 'city'} onClick={() => { setMode('city'); setErrors({}); setMessage('') }}>Cities</button>
            <button type="button" aria-pressed={mode === 'coordinates'} onClick={() => { setMode('coordinates'); setMessage('') }}>Coordinates</button>
          </div>
          {mode === 'city' ? (
            <div className="field-group">
              <label htmlFor={`${id}-city`}>Launch location</label>
              <select id={`${id}-city`} value={city} onChange={(event) => { setCity(event.target.value); setMessage('') }}>
                {CITIES.map((item) => <option key={item.label} value={item.label}>{item.label} · {item.region}</option>)}
              </select>
              <p className="field-hint">Six places. An entirely different perspective.</p>
            </div>
          ) : (
            <div className="coordinate-fields">
              <div className="field-group">
                <label htmlFor={`${id}-lat`}>Latitude <span>°</span></label>
                <input id={`${id}-lat`} type="text" inputMode="decimal" autoComplete="off" placeholder="43.0731" value={editing === 'latitude' ? latitude : displayDecimal(latitude, 90)} onBlur={() => setEditing(null)} onChange={(event) => { setEditing('latitude'); setLatitude(event.target.value); setMessage('') }} aria-invalid={Boolean(errors.latitude)} aria-describedby={`${id}-lat-help`} />
                <p id={`${id}-lat-help`} className={errors.latitude ? 'field-error' : 'field-hint'}>{errors.latitude ?? '−90° to 90° · N / S'}</p>
              </div>
              <div className="field-group">
                <label htmlFor={`${id}-lon`}>Longitude <span>°</span></label>
                <input id={`${id}-lon`} type="text" inputMode="decimal" autoComplete="off" placeholder="−89.4012" value={editing === 'longitude' ? longitude : displayDecimal(longitude, 180)} onBlur={() => setEditing(null)} onChange={(event) => { setEditing('longitude'); setLongitude(event.target.value); setMessage('') }} aria-invalid={Boolean(errors.longitude)} aria-describedby={`${id}-lon-help`} />
                <p id={`${id}-lon-help`} className={errors.longitude ? 'field-error' : 'field-hint'}>{errors.longitude ?? '−180° to 180° · E / W'}</p>
              </div>
            </div>
          )}
          <button className="primary-button" type="submit">Set starting point <span aria-hidden="true">↗</span></button>
        </fieldset>
        <p className="form-feedback" role="status">{disabled ? 'Location is locked during this mission.' : locked ? 'Location controls connect when mission setup is ready.' : message || 'Your journey starts with a single coordinate.'}</p>
      </form>
      <div className="location-footer"><span className="micro-label">SELECTED ORIGIN</span><strong>{value?.label ?? (value ? 'Custom coordinates' : 'Awaiting selection')}</strong>{value && <><span>{identifyRegion(value)}</span><span className="mono">{formatCoordinates(value)}</span></>}</div>
    </section>
  )
}
