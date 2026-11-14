import { useEffect, useMemo, useRef, useState } from 'react'
import Globe from 'react-globe.gl'
import { Raycaster, Vector2 } from 'three'

const CLICK_MOVE_LIMIT = 6

function toLatLng(point) {
  if (!point) return null
  const lat = Number(point.lat ?? point.latitude)
  const lng = Number(point.lng ?? point.longitude)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  return { lat, lng }
}

function findGlobeMesh(scene) {
  let mesh = null
  scene.traverse((obj) => {
    if (mesh) return
    if (obj.isMesh && obj.material?.map) mesh = obj
  })
  return mesh
}

function latLngFromPointer(globe, clientX, clientY) {
  const canvas = globe.renderer().domElement
  const rect = canvas.getBoundingClientRect()
  const pointer = new Vector2(
    ((clientX - rect.left) / rect.width) * 2 - 1,
    -((clientY - rect.top) / rect.height) * 2 + 1,
  )
  const raycaster = new Raycaster()
  raycaster.setFromCamera(pointer, globe.camera())
  const mesh = findGlobeMesh(globe.scene())
  if (!mesh) return null
  const hits = raycaster.intersectObject(mesh, false)
  if (!hits.length) return null
  const { lat, lng } = globe.toGeoCoords(hits[0].point)
  return { lat, lng }
}

export default function GlobeView({ start, end, onStartChange }) {
  const containerRef = useRef(null)
  const globeRef = useRef(undefined)
  const onStartChangeRef = useRef(onStartChange)
  const pointerDownRef = useRef(null)
  const [size, setSize] = useState({ width: 0, height: 0 })

  onStartChangeRef.current = onStartChange

  const startPoint = toLatLng(start)
  const endPoint = toLatLng(end)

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

    const controls = globe.controls()
    controls.enableRotate = true
    controls.enableZoom = true
    controls.enablePan = false
    controls.minDistance = 120
    controls.maxDistance = 500
  }, [size.width, size.height])

  const emitStart = (coords) => {
    if (!coords || !Number.isFinite(coords.lat) || !Number.isFinite(coords.lng)) return
    onStartChangeRef.current?.({ lat: coords.lat, lng: coords.lng })
  }

  const handleGlobeReady = () => {
    const globe = globeRef.current
    if (!globe) return
    if (startPoint) {
      globe.pointOfView({ lat: startPoint.lat, lng: startPoint.lng, altitude: 2.4 }, 0)
    }
  }

  const handlePointerDown = (event) => {
    pointerDownRef.current = { x: event.clientX, y: event.clientY }
  }

  const handlePointerUp = (event) => {
    const origin = pointerDownRef.current
    pointerDownRef.current = null
    if (!origin) return
    const moved = Math.hypot(event.clientX - origin.x, event.clientY - origin.y)
    if (moved > CLICK_MOVE_LIMIT) return
    const globe = globeRef.current
    if (!globe) return
    emitStart(latLngFromPointer(globe, event.clientX, event.clientY))
  }

  return (
    <div
      ref={containerRef}
      className="globe-view"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      {size.width > 0 && size.height > 0 && (
        <Globe
          ref={globeRef}
          width={size.width}
          height={size.height}
          globeImageUrl="/earth-blue-marble.jpg"
          bumpImageUrl="/earth-topology.png"
          backgroundColor="rgba(11, 24, 28, 0)"
          atmosphereColor="#7ec8c3"
          atmosphereAltitude={0.18}
          pointsData={pointsData}
          pointLat="lat"
          pointLng="lng"
          pointColor="color"
          pointAltitude={0.04}
          pointRadius={0.7}
          pointLabel="label"
          enablePointerInteraction
          onGlobeReady={handleGlobeReady}
          onGlobeClick={emitStart}
        />
      )}
    </div>
  )
}
