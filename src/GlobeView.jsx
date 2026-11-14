import { useEffect, useMemo, useRef, useState } from 'react'
import Globe from 'react-globe.gl'
const DESKTOP_GLOBE_OFFSET = [0, -60]
const MOBILE_GLOBE_OFFSET = [0, 0]

export default function GlobeView({ start, end, onStartChange, flight, onArrive, onReady }) {
  const containerRef = useRef(null)
  const globeRef = useRef(undefined)
  const gesture = useRef(null)
  const [size, setSize] = useState({ width: 0, height: 0 })


  const startPoint = useMemo(() => start && ({ lat: start.latitude, lng: start.longitude }), [start])
  const endPoint = useMemo(() => end && ({ lat: end.latitude, lng: end.longitude }), [end])

  const pointsData = useMemo(() => {
    const points = []
    if (startPoint) {
      points.push({
        ...startPoint,
        color: '#22c55e',
        label: 'Start',
        id: 'start',
      })
    }
    if (endPoint) {
      points.push({
        ...endPoint,
        color: '#ef4444',
        label: 'End',
        id: 'end',
      })
    }
    return points
  }, [startPoint, endPoint])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const updateSize = () => {
      setSize({ width: el.clientWidth, height: el.clientHeight })
    }

    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const globe = globeRef.current
    if (!globe) return

    // Extend the original perspective into the space behind the HTML panels.
    const frame = containerRef.current.parentElement.querySelector('.globe-framing').getBoundingClientRect()
    const scene = containerRef.current.getBoundingClientRect()
    const camera = globe.camera()
    camera.zoom = frame.height / size.height
    const offsetY = scene.top + size.height / 2 - (frame.top + frame.height / 2)
    if (size.width <= 900) {
      camera.setViewOffset(size.width, size.height, 0, offsetY, size.width, size.height)
    } else {
      camera.updateProjectionMatrix()
    }

    const controls = globe.controls()
    controls.enableRotate = true
    controls.enableZoom = true
    controls.enablePan = false
    // Leave clearance above both the surface and the tips of the 0.04-radius markers.
    const radius = globe.getGlobeRadius()
    controls.minDistance = radius * 1.06 + globe.camera().near
    controls.maxDistance = 500
  }, [size.width, size.height])

  useEffect(() => {
    if (!flight) return
    const globe = globeRef.current
    const controls = globe.controls()
    const { latitude: lat, longitude: lng } = flight.location
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 2000
    gesture.current = null
    controls.enabled = false
    if (window.matchMedia('(max-width: 900px)').matches) {
      containerRef.current.parentElement.querySelector('.globe-framing').scrollIntoView({ block: 'center' })
    }
    globe.pointOfView({ lat, lng, altitude: 1.55 }, duration)
    let finished = false
    const timer = window.setTimeout(() => {
      // Settle exactly at the endpoint even if animation frames were throttled.
      globe.pointOfView({ lat, lng, altitude: 1.55 }, 0)
      finished = true
      onArrive(flight)
    }, duration)
    return () => {
      clearTimeout(timer)
      if (!finished) globe.pointOfView(globe.pointOfView(), 0)
      controls.enabled = true
    }
  }, [flight, onArrive])

  useEffect(() => () => onReady?.(false), [onReady])

  function trackMovement(event) {
    const active = gesture.current
    if (active?.id === event.pointerId &&
        Math.hypot(event.clientX - active.x, event.clientY - active.y) > 5) {
      active.moved = true
    }
  }

  function finishSelection(event) {
    const active = gesture.current
    if (!active || active.id !== event.pointerId) return
    trackMovement(event)
    gesture.current = null
    if (active.moved) return

    // Pick the globe surface at release, independently of the last hover frame
    // or a marker drawn in front of the surface.
    const globe = globeRef.current
    if (!globe) return
    const rect = globe.renderer().domElement.getBoundingClientRect()
    const coords = globe.toGlobeCoords(event.clientX - rect.left, event.clientY - rect.top)
    if (coords) onStartChange?.({ latitude: coords.lat, longitude: coords.lng })
  }

  const handleGlobeReady = () => {
    const globe = globeRef.current
    if (!globe) return
    onReady?.(true)
    globe.renderer().setClearColor(0x000000, 0)
    if (startPoint) {
      globe.pointOfView({ lat: startPoint.lat, lng: startPoint.lng, altitude: 1.55 }, 0)
    }
  }

  return (
    <div
      ref={containerRef}
      className="globe-view"
      onPointerDownCapture={event => {
        if (flight || !event.isPrimary || event.button !== 0) {
          gesture.current = null
          return
        }
        gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false }
      }}
      onPointerMoveCapture={trackMovement}
      onPointerUpCapture={finishSelection}
      onPointerCancelCapture={() => { gesture.current = null }}
    >
      {size.width > 0 && size.height > 0 && (
        <Globe
          ref={globeRef}
          globeOffset={size.width > 900 ? DESKTOP_GLOBE_OFFSET : MOBILE_GLOBE_OFFSET}
          width={size.width}
          height={size.height}
          globeImageUrl="/earth-blue-marble.jpg"
          bumpImageUrl="/earth-topology.png"
          backgroundColor="rgba(0, 0, 0, 0)"
          atmosphereColor="#89bbe6"
          atmosphereAltitude={0.055}
          pointsData={pointsData}
          pointLat="lat"
          pointLng="lng"
          pointColor="color"
          pointAltitude={0.04}
          pointRadius={0.7}
          pointLabel="label"
          enablePointerInteraction
          onGlobeReady={handleGlobeReady}
        />
      )}
    </div>
  )
}
