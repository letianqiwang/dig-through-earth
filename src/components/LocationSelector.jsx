/**
 * Owner: feature/ui.
 * value: { latitude, longitude, label? } | null; angles in degrees.
 * onChange(nextLocation): emit a validated location when controls are implemented.
 * @param {{value?: object|null, onChange?: Function, disabled?: boolean}} props
 */
export default function LocationSelector({ value = null, onChange, disabled = false }) {
  return (
    <section className="panel" aria-labelledby="location-title">
      <h2 id="location-title">01 · Starting location</h2>
      <p>{value?.label ?? 'City presets and coordinate inputs will appear here.'}</p>
      <button type="button" disabled={disabled || !onChange || !value} onClick={() => onChange?.(value)}>
        Select location (coming soon)
      </button>
    </section>
  )
}
