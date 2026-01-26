import { useEffect, useRef, useState, useCallback, useMemo } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap, ZoomControl } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { collegeCenter } from '../data/poiData'

// แก้ไข icon ของ Leaflet
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png'
})

// คำนวณระยะทางแบบ Haversine
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371 // รัศมีโลกเป็นกิโลเมตร
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

// Custom layer สำหรับเส้นทางที่มีการจัดการที่ดีขึ้น
class EnhancedRouteLayer {
  constructor() {
    this.layer = L.layerGroup()
    this.routeLines = []
    this.markers = []
    this.dots = []
    this.routeMarkers = []
  }

  clear() {
    // ล้างทุกอย่างที่เคยสร้าง
    this.routeLines.forEach(line => line?.remove())
    this.markers.forEach(marker => marker?.remove())
    this.dots.forEach(dot => dot?.remove())
    this.routeMarkers.forEach(marker => marker?.remove())

    this.routeLines = []
    this.markers = []
    this.dots = []
    this.routeMarkers = []

    if (this.layer) {
      this.layer.clearLayers()
    }
  }

  addTo(map) {
    if (map && this.layer) {
      this.layer.addTo(map)
    }
    return this
  }

  removeFrom(map) {
    if (map && this.layer) {
      map.removeLayer(this.layer)
    }
  }

  addLine(line) {
    this.routeLines.push(line)
    line.addTo(this.layer)
  }

  addMarker(marker) {
    this.markers.push(marker)
    marker.addTo(this.layer)
  }

  addDot(dot) {
    this.dots.push(dot)
    dot.addTo(this.layer)
  }

  addRouteMarker(marker) {
    this.routeMarkers.push(marker)
    marker.addTo(this.layer)
  }
}

// RouteHandler component - ปรับปรุงให้เสถียรและเร็วขึ้น
function RouteHandler({ userPosition, selectedPOI, isNavigating, onRouteCalculated }) {
  const map = useMap()
  const routeLayerRef = useRef(null)
  const lastRouteKeyRef = useRef(null)
  const isCalculatingRef = useRef(false)
  const cleanupTimeoutRef = useRef(null)
  const abortControllerRef = useRef(null)

  // ฟังก์ชันสร้างเส้นตรง
  const createStraightRoute = useCallback((startLat, startLng, endLat, endLng, routeType = 'straight') => {
    if (!routeLayerRef.current) {
      routeLayerRef.current = new EnhancedRouteLayer()
      routeLayerRef.current.addTo(map)
    } else {
      routeLayerRef.current.clear()
    }

    const coordinates = [[startLat, startLng], [endLat, endLng]]

    // เส้นทางเงาด้านนอก (outer glow)
    const outerGlow = L.polyline(coordinates, {
      color: routeType === 'straight' ? '#FF9800' : '#4285F4',
      weight: 16,
      opacity: 0.1,
      smoothFactor: 1,
      lineCap: 'round',
      lineJoin: 'round',
      dashArray: routeType === 'straight' ? '20, 15' : null
    })
    routeLayerRef.current.addLine(outerGlow)

    // เส้นทางเงาด้านกลาง (middle glow)
    const middleGlow = L.polyline(coordinates, {
      color: routeType === 'straight' ? '#FF9800' : '#4285F4',
      weight: 11,
      opacity: 0.25,
      smoothFactor: 1,
      lineCap: 'round',
      lineJoin: 'round',
      dashArray: routeType === 'straight' ? '20, 15' : null
    })
    routeLayerRef.current.addLine(middleGlow)

    // เส้นทางหลัก (main route with gradient effect)
    const mainRoute = L.polyline(coordinates, {
      color: routeType === 'straight' ? '#FF6F00' : '#1976D2',
      weight: 8,
      opacity: 1,
      smoothFactor: 1,
      lineCap: 'round',
      lineJoin: 'round',
      dashArray: routeType === 'straight' ? '20, 15' : null,
      className: 'animated-route-glow'
    })
    routeLayerRef.current.addLine(mainRoute)

    // เส้นทาง highlight ด้านบน
    const highlightRoute = L.polyline(coordinates, {
      color: 'rgba(255, 255, 255, 0.9)',
      weight: 3.5,
      opacity: 1,
      smoothFactor: 1,
      lineCap: 'round',
      lineJoin: 'round',
      dashArray: routeType === 'straight' ? '20, 15' : null,
      className: 'animated-route-shine'
    })
    routeLayerRef.current.addLine(highlightRoute)

    // เพิ่มจุดไล่ระดับตามเส้นทาง (animated dots)
    if (routeType !== 'straight') {
      const midPoint = [(startLat + endLat) / 2, (startLng + endLng) / 2]
      const dot = L.circleMarker(midPoint, {
        radius: 4,
        fillColor: '#FFFFFF',
        fillOpacity: 1,
        color: '#1976D2',
        weight: 2,
        className: 'route-dot-pulse'
      })
      routeLayerRef.current.addDot(dot)
    }

    // Start marker
    const startMarker = L.marker([startLat, startLng], {
      icon: L.divIcon({
        className: 'route-marker-start-enhanced',
        html: createStartMarkerHTML(),
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      })
    })
    routeLayerRef.current.addMarker(startMarker)

    // End marker
    const endMarker = L.marker([endLat, endLng], {
      icon: L.divIcon({
        className: 'route-marker-end-enhanced',
        html: createEndMarkerHTML(selectedPOI?.name || 'จุดหมาย'),
        iconSize: [48, 48],
        iconAnchor: [24, 44]
      })
    })
    routeLayerRef.current.addMarker(endMarker)

    const distance = calculateDistance(startLat, startLng, endLat, endLng)
    const time = Math.round(distance * 12) // 12 นาทีต่อกิโลเมตร

    onRouteCalculated?.({
      coordinates,
      distance,
      time,
      routeType
    })

    // Fit bounds
    const bounds = L.latLngBounds(coordinates)
    map.fitBounds(bounds, {
      padding: [90, 90],
      animate: true,
      duration: 0.5,
      maxZoom: 40
    })

    isCalculatingRef.current = false
  }, [map, onRouteCalculated, selectedPOI])

  // ฟังก์ชันสร้างเส้นทางตามถนน
  const createRoadRoute = useCallback((startLat, startLng, endLat, endLng, coordinates) => {
    if (!routeLayerRef.current) {
      routeLayerRef.current = new EnhancedRouteLayer()
      routeLayerRef.current.addTo(map)
    } else {
      routeLayerRef.current.clear()
    }

    // เส้นทางเงาด้านนอกสุด
    const outerGlow = L.polyline(coordinates, {
      color: '#1976D2',
      weight: 16,
      opacity: 0.1,
      smoothFactor: 1,
      lineCap: 'round',
      lineJoin: 'round'
    })
    routeLayerRef.current.addLine(outerGlow)

    // เส้นทางเงาชั้นกลาง
    const middleGlow = L.polyline(coordinates, {
      color: '#1976D2',
      weight: 11,
      opacity: 0.25,
      smoothFactor: 1,
      lineCap: 'round',
      lineJoin: 'round'
    })
    routeLayerRef.current.addLine(middleGlow)

    // เส้นทางหลัก
    const mainRoute = L.polyline(coordinates, {
      color: '#1976D2',
      weight: 8,
      opacity: 1,
      smoothFactor: 1,
      lineCap: 'round',
      lineJoin: 'round',
      className: 'animated-route-glow'
    })
    routeLayerRef.current.addLine(mainRoute)

    // เส้นทาง highlight ด้านบน
    const highlightRoute = L.polyline(coordinates, {
      color: 'rgba(255, 255, 255, 0.9)',
      weight: 3.5,
      opacity: 1,
      smoothFactor: 1,
      lineCap: 'round',
      lineJoin: 'round',
      className: 'animated-route-shine'
    })
    routeLayerRef.current.addLine(highlightRoute)

    // เพิ่มจุดไล่ระดับตามเส้นทาง
    const totalPoints = Math.min(coordinates.length, 10)
    const step = Math.floor(coordinates.length / totalPoints)
    for (let i = 0; i < coordinates.length; i += step) {
      if (i > 0 && i < coordinates.length - 1) {
        const dot = L.circleMarker(coordinates[i], {
          radius: 3,
          fillColor: '#FFFFFF',
          fillOpacity: 1,
          color: '#1976D2',
          weight: 2,
          className: 'route-dot-pulse'
        })
        routeLayerRef.current.addDot(dot)
      }
    }

    // Start marker
    const startMarker = L.marker([startLat, startLng], {
      icon: L.divIcon({
        className: 'route-marker-start-enhanced',
        html: createStartMarkerHTML(),
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      })
    })
    routeLayerRef.current.addMarker(startMarker)

    // End marker
    const endMarker = L.marker([endLat, endLng], {
      icon: L.divIcon({
        className: 'route-marker-end-enhanced',
        html: createEndMarkerHTML(selectedPOI?.name || 'จุดหมาย'),
        iconSize: [48, 48],
        iconAnchor: [24, 44]
      })
    })
    routeLayerRef.current.addMarker(endMarker)

    // คำนวณระยะทางจริงตามเส้นทาง
    let totalDistance = 0
    for (let i = 1; i < coordinates.length; i++) {
      const [lat1, lng1] = coordinates[i - 1]
      const [lat2, lng2] = coordinates[i]
      totalDistance += calculateDistance(lat1, lng1, lat2, lng2)
    }

    const time = Math.round(totalDistance * 15) // 15 นาทีต่อกิโลเมตรสำหรับการเดิน

    onRouteCalculated?.({
      coordinates,
      distance: totalDistance,
      time,
      routeType: 'road'
    })

    // Fit bounds
    const bounds = L.latLngBounds(coordinates)
    map.fitBounds(bounds, {
      padding: [80, 80],
      animate: true,
      duration: 0.5,
      maxZoom: 18
    })

    isCalculatingRef.current = false
  }, [map, onRouteCalculated, selectedPOI])

  // ฟังก์ชัน helper สำหรับสร้าง marker HTML
  const createStartMarkerHTML = () => `
    <div style="position: relative; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center;">
      <!-- Outer pulse ring -->
      <div style="
        position: absolute;
        width: 40px;
        height: 40px;
        background: radial-gradient(circle, rgba(66, 133, 244, 0.4) 0%, rgba(66, 133, 244, 0) 70%);
        border-radius: 50%;
        animation: pulse-ring 2s ease-out infinite;
      "></div>
      
      <!-- Main marker -->
      <div style="
        position: relative;
        width: 28px;
        height: 28px;
        background: linear-gradient(135deg, #4285F4 0%, #1967D2 100%);
        border-radius: 50%;
        border: 4px solid white;
        box-shadow: 
          0 0 0 3px rgba(66, 133, 244, 0.2),
          0 4px 12px rgba(0, 0, 0, 0.3),
          inset 0 2px 4px rgba(255, 255, 255, 0.4);
        display: flex;
        align-items: center;
        justify-content: center;
        animation: marker-float 3s ease-in-out infinite;
      ">
        <div style="
          width: 12px;
          height: 12px;
          background: white;
          border-radius: 50%;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        "></div>
      </div>
    </div>
    <style>
      @keyframes pulse-ring {
        0% { transform: scale(0.8); opacity: 1; }
        100% { transform: scale(1.5); opacity: 0; }
      }
      @keyframes marker-float {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-4px); }
      }
    </style>
  `

  const createEndMarkerHTML = (name) => `
    <div style="position: relative; width: 48px; height: 48px; display: flex; align-items: center; justify-content: center;">
      <!-- Shadow -->
      <div style="
        position: absolute;
        bottom: -2px;
        width: 20px;
        height: 6px;
        background: radial-gradient(ellipse, rgba(0, 0, 0, 0.3) 0%, transparent 70%);
        border-radius: 50%;
        animation: shadow-scale 2s ease-in-out infinite;
      "></div>
      
      <!-- Pin body -->
      <div style="
        position: relative;
        width: 36px;
        height: 36px;
        background: linear-gradient(135deg, #EA4335 0%, #C5221F 100%);
        border-radius: 50% 50% 50% 0;
        border: 4px solid white;
        box-shadow: 
          0 0 0 3px rgba(234, 67, 53, 0.2),
          0 6px 16px rgba(0, 0, 0, 0.3),
          inset -2px -2px 8px rgba(0, 0, 0, 0.2),
          inset 2px 2px 8px rgba(255, 255, 255, 0.3);
        transform: rotate(-45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        animation: pin-bounce 2s ease-in-out infinite;
      ">
        <div style="
          width: 14px;
          height: 14px;
          background: white;
          border-radius: 50%;
          transform: rotate(45deg);
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        "></div>
      </div>
      
      <!-- Glowing effect -->
      <div style="
        position: absolute;
        width: 40px;
        height: 40px;
        background: radial-gradient(circle, rgba(234, 67, 53, 0.4) 0%, transparent 70%);
        border-radius: 50%;
        animation: glow-pulse 2s ease-in-out infinite;
      "></div>
      
      <!-- Destination label -->
      <div style="
        position: absolute;
        top: -35px;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, #EA4335 0%, #C5221F 100%);
        color: white;
        padding: 6px 12px;
        border-radius: 20px;
        font-size: 11px;
        font-weight: 700;
        white-space: nowrap;
        border: 2px solid white;
        box-shadow: 0 4px 12px rgba(234, 67, 53, 0.3);
        z-index: 1000;
        animation: label-float 2s ease-in-out infinite;
      ">
        ${name}
      </div>
    </div>
    <style>
      @keyframes pin-bounce {
        0%, 100% { transform: rotate(-45deg) translateY(0); }
        50% { transform: rotate(-45deg) translateY(-8px); }
      }
      @keyframes shadow-scale {
        0%, 100% { transform: scale(1); opacity: 0.3; }
        50% { transform: scale(0.8); opacity: 0.5; }
      }
      @keyframes glow-pulse {
        0%, 100% { transform: scale(0.9); opacity: 0.5; }
        50% { transform: scale(1.2); opacity: 0; }
      }
      @keyframes label-float {
        0%, 100% { transform: translateX(-50%) translateY(0); }
        50% { transform: translateX(-50%) translateY(-3px); }
      }
    </style>
  `

  // ฟังก์ชันดึงข้อมูลเส้นทางจาก API
  const fetchRoute = useCallback(async (startLat, startLng, endLat, endLng) => {
    // ยกเลิก request ก่อนหน้าถ้ามี
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    abortControllerRef.current = new AbortController()

    try {
      console.log('🔍 กำลังค้นหาเส้นทางด้วย OSRM...')

      // ใช้วิธีที่เร็วกว่า: ใช้ direct endpoint
      const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson&alternatives=false&steps=false`

      const response = await fetch(osrmUrl, {
        signal: abortControllerRef.current.signal,
        headers: {
          'Accept': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`OSRM failed: ${response.status}`)
      }

      const data = await response.json()

      if (data.routes && data.routes.length > 0 && data.routes[0].geometry) {
        const route = data.routes[0]
        const coordinates = route.geometry.coordinates.map(coord => [coord[1], coord[0]])

        console.log('✅ พบเส้นทางจาก OSRM', coordinates.length, 'จุด')
        return coordinates
      }

      throw new Error('No valid route found')

    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('Request aborted')
        return null
      }

      console.warn('⚠️ OSRM Error:', error.message)

      // ลองใช้ Polyline Algorithm สำหรับการหา route ทั่วไป
      try {
        console.log('🔍 กำลังสร้างเส้นทางโดยใช้ Interpolation...')
        // สร้างเส้นทางด้วย interpolation ระหว่างจุดเริ่มต้นและจุดสิ้นสุด
        const steps = 20
        const interpolatedCoordinates = []
        for (let i = 0; i <= steps; i++) {
          const t = i / steps
          const lat = startLat + (endLat - startLat) * t
          const lng = startLng + (endLng - startLng) * t
          interpolatedCoordinates.push([lat, lng])
        }
        console.log('✅ สร้างเส้นทาง Interpolation สำเร็จ')
        return interpolatedCoordinates
      } catch (interpolationError) {
        console.warn('⚠️ Interpolation Error:', interpolationError.message)
      }

      // ถ้าทุกตัวล้มเหลว ให้ null (จะใช้เส้นตรงแทน)
      return null
    }
  }, [])

  // Effect สำหรับการคำนวณเส้นทาง
  useEffect(() => {
    // Clear route when not navigating
    if (!isNavigating || !selectedPOI || !userPosition) {
      if (cleanupTimeoutRef.current) {
        clearTimeout(cleanupTimeoutRef.current)
      }

      cleanupTimeoutRef.current = setTimeout(() => {
        if (routeLayerRef.current) {
          routeLayerRef.current.removeFrom(map)
          routeLayerRef.current = null
        }
        lastRouteKeyRef.current = null
      }, 100)
      return
    }

    const [startLat, startLng] = userPosition
    const endLat = selectedPOI.latitude ?? selectedPOI.lat
    const endLng = selectedPOI.longitude ?? selectedPOI.lng

    if (!startLat || !startLng || !endLat || !endLng) return

    // สร้าง key เฉพาะสำหรับ route นี้
    const routeKey = `${startLat.toFixed(6)}-${startLng.toFixed(6)}-${endLat.toFixed(6)}-${endLng.toFixed(6)}`

    // ถ้า route เดิมอยู่แล้ว ไม่ต้องสร้างใหม่
    if (lastRouteKeyRef.current === routeKey || isCalculatingRef.current) {
      return
    }

    isCalculatingRef.current = true
    lastRouteKeyRef.current = routeKey

    const calculateRoute = async () => {
      try {
        // พยายามดึงเส้นทางตามถนน
        const roadCoordinates = await fetchRoute(startLat, startLng, endLat, endLng)

        if (roadCoordinates && roadCoordinates.length > 2) {
          // ใช้เส้นทางจาก API หรือ interpolation
          createRoadRoute(startLat, startLng, endLat, endLng, roadCoordinates)
          console.log('✅ แสดงเส้นทางตามถนน')
        } else {
          // ใช้เส้นตรงถ้าไม่พบเส้นทางตามถนน
          console.log('⚠️ ใช้เส้นตรงแทน (ไม่พบข้อมูลถนน)')
          createStraightRoute(startLat, startLng, endLat, endLng, 'straight')
        }
      } catch (error) {
        console.error('Error calculating route:', error)
        createStraightRoute(startLat, startLng, endLat, endLng, 'straight')
      } finally {
        isCalculatingRef.current = false
      }
    }

    calculateRoute()

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [isNavigating, selectedPOI, userPosition, createStraightRoute, createRoadRoute, map, fetchRoute])

  // Cleanup เมื่อ component unmount
  useEffect(() => {
    return () => {
      if (cleanupTimeoutRef.current) {
        clearTimeout(cleanupTimeoutRef.current)
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
      if (routeLayerRef.current) {
        routeLayerRef.current.removeFrom(map)
        routeLayerRef.current = null
      }
    }
  }, [map])

  return null
}

// MapUpdater component - ปรับให้อัพเดตน้อยลง
function MapUpdater({ userPosition, selectedPOI, isNavigating }) {
  const map = useMap()
  const lastViewRef = useRef(null)

  useEffect(() => {
    if (userPosition && Array.isArray(userPosition) && userPosition.length === 2) {
      const [lat, lng] = userPosition
      if (lat !== undefined && lng !== undefined && !isNaN(lat) && !isNaN(lng)) {
        if (!isNavigating && !selectedPOI) {
          const viewKey = `${lat.toFixed(4)}-${lng.toFixed(4)}`
          if (lastViewRef.current !== viewKey) {
            map.setView([lat, lng], 18, { animate: true, duration: 0.5 })
            lastViewRef.current = viewKey
          }
        }
      }
    }
  }, [userPosition, map, isNavigating, selectedPOI])

  useEffect(() => {
    if (!isNavigating && selectedPOI) {
      const lat = selectedPOI.latitude ?? selectedPOI.lat
      const lng = selectedPOI.longitude ?? selectedPOI.lng
      const viewKey = `${lat}-${lng}`
      if (lastViewRef.current !== viewKey) {
        map.setView([lat, lng], 18, { animate: true, duration: 0.5 })
        lastViewRef.current = viewKey
      }
    }
  }, [isNavigating, selectedPOI, map])

  return null
}

// Custom Zoom Control Component
function CustomZoomControl() {
  const map = useMap()

  const zoomIn = useCallback(() => {
    map.zoomIn()
  }, [map])

  const zoomOut = useCallback(() => {
    map.zoomOut()
  }, [map])

  return (
    <div className="custom-zoom-control">
      <button
        className="zoom-btn zoom-in"
        onClick={zoomIn}
        aria-label="Zoom in"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      <button
        className="zoom-btn zoom-out"
        onClick={zoomOut}
        aria-label="Zoom out"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  )
}

const MapView = ({
  userPosition,
  pois,
  selectedPOI,
  route,
  is3D,
  isSatellite,
  isNavigating,
  onToggle3D,
  onToggleSatellite,
  onPOIClick,
  onRouteCalculated,
  onStopNavigation
}) => {
  const mapRef = useRef(null)
  const [localSatellite, setLocalSatellite] = useState(isSatellite || false)
  const [currentRoute, setCurrentRoute] = useState(route)
  const [mapReady, setMapReady] = useState(false)

  const satelliteMode = isSatellite !== undefined ? isSatellite : localSatellite

  // อัพเดต currentRoute เมื่อ route เปลี่ยน
  useEffect(() => {
    if (route) {
      setCurrentRoute(route)
    }
  }, [route])

  // สร้าง custom icon สำหรับ POI
  const createPOIIcon = useCallback((poi, isSelected, isNavigating) => {
    // ถ้ากำลังนำทาง ให้ซ่อน marker ทั้งหมดยกเว้นเป้าหมาย
    if (isNavigating) {
      return L.divIcon({
        className: 'hidden-poi-marker',
        html: '',
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      })
    }

    const truncatedName = poi.name.length > 15
      ? poi.name.slice(0, 15) + '...'
      : poi.name;

    return L.divIcon({
      className: 'custom-poi-marker',
      html: `
          <div class="poi-marker-wrapper ${isSelected ? 'selected' : ''}" style="
            display: inline-flex;
            align-items: center;
            gap: 6px;
            background: ${isSelected ? 'linear-gradient(135deg, #EA4335 0%, #C5221F 100%)' : 'linear-gradient(135deg, #4285F4 0%, #1967D2 100%)'};
            color: white;
            padding: ${isSelected ? '8px 14px' : '6px 12px'};
            border-radius: ${isSelected ? '20px' : '16px'};
            font-weight: ${isSelected ? '700' : '600'};
            font-size: ${isSelected ? '13px' : '11px'};
            white-space: nowrap;
            box-shadow: ${isSelected
          ? '0 4px 12px rgba(234, 67, 53, 0.5), 0 2px 4px rgba(0,0,0,0.3)'
          : '0 2px 8px rgba(0,0,0,0.25)'};
            border: ${isSelected ? '3px solid white' : '2px solid white'};
            cursor: pointer;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            transform: ${isSelected ? 'scale(1.1)' : 'scale(1)'};
            z-index: ${isSelected ? '1000' : '500'};
            position: relative;
          ">
             <svg width="${isSelected ? '16' : '14'}" height="${isSelected ? '16' : '14'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="filter: drop-shadow(0 1px 2px rgba(0,0,0,0.2));">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
            <span style="
              line-height: 1;
              letter-spacing: 0.3px;
              text-shadow: 0 1px 2px rgba(0,0,0,0.2);
            ">${truncatedName}</span>
            ${isSelected ? `
              <div style="
                position: absolute;
                top: -6px;
                right: -6px;
                width: 18px;
                height: 18px;
                background: #34A853;
                border-radius: 50%;
                border: 2px solid white;
                box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 10px;
                animation: pulse-badge 2s ease-in-out infinite;
              ">✓</div>
            ` : ''}
          </div>
          <style>
            @keyframes pulse-badge {
              0%, 100% { transform: scale(1); }
              50% { transform: scale(1.1); }
            }
            
            .poi-marker-wrapper:hover {
              transform: scale(1.15) translateY(-2px) !important;
              box-shadow: 0 6px 16px rgba(0,0,0,0.4) !important;
            }
            
            .poi-marker-wrapper.selected:hover {
              transform: scale(1.2) translateY(-2px) !important;
              box-shadow: 0 8px 20px rgba(234, 67, 53, 0.6), 0 4px 8px rgba(0,0,0,0.4) !important;
            }
            
            @media (max-width: 768px) {
              .poi-marker-wrapper {
                font-size: ${isSelected ? '12px' : '10px'} !important;
                padding: ${isSelected ? '7px 12px' : '5px 10px'} !important;
              }
              
              .poi-marker-wrapper span:first-child {
                font-size: ${isSelected ? '14px' : '12px'} !important;
              }
            }
          </style>
        `,
      iconSize: isSelected ? [null, 40] : [null, 32],
      iconAnchor: isSelected ? [null, 20] : [null, 16],
      popupAnchor: [0, isSelected ? -25 : -20]
    })
  }, [])

  // สร้าง user marker
  const userIcon = useMemo(() => L.divIcon({
    className: 'user-marker',
    html: `
        <div style="
          width: 20px;
          height: 20px;
          background: #4285F4;
          border-radius: 50%;
          border: 4px solid white;
          box-shadow: 0 0 0 4px rgba(66, 133, 244, 0.3), 0 2px 8px rgba(0,0,0,0.3);
          position: relative;
          cursor: pointer;
          animation: pulse-user 2s ease-in-out infinite;
        ">
          <div style="
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 8px;
            height: 8px;
            background: white;
            border-radius: 50%;
          "></div>
        </div>
        <style>
          @keyframes pulse-user {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.1); }
          }
        </style>
      `,
    iconSize: [28, 28],
    iconAnchor: [14, 14]
  }), [])

  // ค่าเริ่มต้นสำหรับแผนที่
  const defaultCenter = [collegeCenter.latitude ?? collegeCenter.lat, collegeCenter.longitude ?? collegeCenter.lng]
  const centerPosition = userPosition &&
    Array.isArray(userPosition) &&
    userPosition.length === 2 &&
    userPosition[0] !== undefined &&
    userPosition[1] !== undefined &&
    !isNaN(userPosition[0]) &&
    !isNaN(userPosition[1])
    ? userPosition
    : defaultCenter

  const handleToggleSatellite = useCallback(() => {
    if (onToggleSatellite) {
      onToggleSatellite()
    } else {
      setLocalSatellite(prev => !prev)
    }
  }, [onToggleSatellite])

  // Handle map ready
  useEffect(() => {
    if (mapRef.current) {
      const map = mapRef.current
      setMapReady(true)

      // เพิ่ม event listener สำหรับ map load
      map.on('load', () => {
        console.log('Map loaded successfully')
      })
    }
  }, [])

  return (
    <div style={{ width: '100%', height: '100vh', position: 'relative' }}>
      <style>{`
          .leaflet-container {
            height: 100%;
            width: 100%;
            z-index: 0;
            -webkit-tap-highlight-color: transparent;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          }
          
          .leaflet-marker-icon {
            transition: none !important;
          }
          
          .custom-poi-marker {
            background: transparent !important;
            border: none !important;
          }
          
          .hidden-poi-marker {
            display: none !important;
            opacity: 0 !important;
            visibility: hidden !important;
          }
          
          .leaflet-popup {
            margin-bottom: 20px;
          }
          
          .leaflet-popup-content-wrapper {
            border-radius: 16px;
            padding: 0;
            overflow: hidden;
            box-shadow: 0 8px 32px rgba(0,0,0,0.15);
            backdrop-filter: blur(10px);
          }
          
          .leaflet-popup-content {
            margin: 16px;
            font-family: inherit;
          }
          
          /* Route Animation Styles */
          .animated-route {
            animation: route-draw 1.5s ease-out;
          }
          
          .animated-route-glow {
            animation: route-draw 1.5s ease-out, route-glow 1s ease-in-out infinite;
          }
          
          .animated-route-shine {
            animation: route-draw 1.5s ease-out, route-shimmer 2s ease-in-out infinite;
          }
          
          @keyframes route-draw {
            from {
              stroke-dasharray: 2000;
              stroke-dashoffset: 2000;
            }
            to {
              stroke-dasharray: 2000;
              stroke-dashoffset: 0;
            }
          }
          
          @keyframes route-glow {
            0%, 100% {
              filter: drop-shadow(0 0 2px rgba(25, 118, 210, 0.5));
            }
            50% {
              filter: drop-shadow(0 0 8px rgba(25, 118, 210, 0.8));
            }
          }
          
          @keyframes route-shimmer {
            0%, 100% {
              opacity: 0.9;
            }
            50% {
              opacity: 1;
            }
          }
          
          .route-dot-pulse {
            animation: dot-pulse 2s ease-in-out infinite;
          }
          
          @keyframes dot-pulse {
            0%, 100% {
              transform: scale(1);
              opacity: 0.8;
            }
            50% {
              transform: scale(1.4);
              opacity: 1;
            }
          }
          
          /* Custom Zoom Control */
          .custom-zoom-control {
            position: absolute;
            right: 16px;
            bottom: 16px;
            z-index: 1000;
            display: flex;
            flex-direction: column;
            gap: 8px;
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border-radius: 20px;
            padding: 4px;
            box-shadow: 0 6px 24px rgba(0, 0, 0, 0.15);
            border: 1px solid rgba(255, 255, 255, 0.8);
          }
          
          .zoom-btn {
            width: 56px;
            height: 56px;
            border: none;
            background: white;
            border-radius: 16px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #333;
            font-size: 24px;
            transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
            -webkit-tap-highlight-color: transparent;
            user-select: none;
          }
          
          .zoom-btn:hover {
            background: #f5f5f5;
            transform: scale(1.05);
          }
          
          .zoom-btn:active {
            transform: scale(0.95);
          }
          
          .zoom-btn svg {
            width: 28px;
            height: 28px;
          }
          
          .zoom-in {
            border-bottom: 1px solid rgba(0, 0, 0, 0.1);
          }
          
          .control-panel {
            position: absolute;
            top: 16px;
            right: 16px;
            z-index: 1000;
            display: flex;
            flex-direction: column;
            gap: 8px;
          }
          
          .control-btn {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border: none;
            border-radius: 50px;
            padding: 10px 18px;
            font-weight: 600;
            cursor: pointer;
            box-shadow: 0 4px 16px rgba(0,0,0,0.12);
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            min-width: 110px;
            font-size: 13px;
            -webkit-tap-highlight-color: transparent;
            user-select: none;
            color: #333;
          }
          
          .control-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(0,0,0,0.15);
          }
          
          .control-btn:active {
            transform: scale(0.96);
          }
          
          .control-btn.active {
            background: linear-gradient(135deg, #4285F4 0%, #0066FF 100%);
            color: white;
            box-shadow: 0 6px 20px rgba(66, 133, 244, 0.4);
          }
          
          .navigation-panel {
            position: fixed;
            bottom: 16px;
            left: 16px;
            right: 16px;
            background: rgba(255, 255, 255, 0.98);
            backdrop-filter: blur(20px);
            box-shadow: 0 8px 32px rgba(0,0,0,0.15);
            border-radius: 24px;
            z-index: 1000;
            animation: slideUp 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            max-height: 35vh;
            overflow: hidden;
            border: 1px solid rgba(255, 255, 255, 0.8);
          }
          
          .route-type-badge {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 11px;
            font-weight: 600;
            margin-left: 8px;
            backdrop-filter: blur(10px);
          }
          
          .route-type-road {
            background: linear-gradient(135deg, rgba(66, 133, 244, 0.15) 0%, rgba(25, 103, 210, 0.15) 100%);
            color: #1565C0;
            border: 1px solid rgba(66, 133, 244, 0.3);
          }
          
          .route-type-straight {
            background: linear-gradient(135deg, rgba(255, 152, 0, 0.15) 0%, rgba(230, 81, 0, 0.15) 100%);
            color: #E65100;
            border: 1px solid rgba(255, 152, 0, 0.3);
          }
          
          @keyframes slideUp {
            from { 
              transform: translateY(120%); 
              opacity: 0;
            }
            to { 
              transform: translateY(0); 
              opacity: 1;
            }
          }
          
          .nav-header {
            padding: 20px 24px;
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 16px;
          }
          
          .nav-info {
            flex: 1;
          }
          
          .nav-info h3 {
            margin: 0 0 12px 0;
            font-size: 17px;
            color: #1a1a1a;
            font-weight: 700;
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 8px;
            line-height: 1.4;
          }
          
          .nav-details {
            display: flex;
            gap: 24px;
            margin-top: 16px;
          }
          
          .nav-detail-item {
            display: flex;
            flex-direction: column;
            gap: 4px;
          }
          
          .nav-detail-label {
            font-size: 12px;
            color: #666;
            font-weight: 500;
          }
          
          .nav-detail-value {
            font-size: 22px;
            font-weight: 700;
            background: linear-gradient(135deg, #4285F4 0%, #0066FF 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }
          
          .stop-nav-btn {
            background: linear-gradient(135deg, #EA4335 0%, #C5221F 100%);
            color: white;
            border: none;
            border-radius: 50px;
            padding: 12px 20px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            font-size: 14px;
            white-space: nowrap;
            flex-shrink: 0;
            -webkit-tap-highlight-color: transparent;
            box-shadow: 0 4px 16px rgba(234, 67, 53, 0.3);
            display: flex;
            align-items: center;
            gap: 6px;
          }
          
          .stop-nav-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(234, 67, 53, 0.4);
          }
          
          .stop-nav-btn:active {
            transform: scale(0.96);
          }
          
          /* Focus mode indicator */
          .focus-mode-indicator {
            position: absolute;
            top: 70px;
            right: 16px;
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border-radius: 20px;
            padding: 8px 16px;
            font-size: 12px;
            font-weight: 600;
            color: #333;
            display: flex;
            align-items: center;
            gap: 8px;
            box-shadow: 0 4px 16px rgba(0,0,0,0.12);
            z-index: 999;
            border: 2px solid #34A853;
            animation: fadeIn 0.3s ease-out;
          }
          
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          /* Mobile Responsive */
          @media (max-width: 768px) {
            .control-panel {
              top: 12px;
              right: 12px;
              gap: 6px;
            }
            
            .control-btn {
              padding: 9px 15px;
              min-width: 100px;
              font-size: 12px;
            }
            
            .navigation-panel {
              bottom: 12px;
              left: 12px;
              right: 12px;
              max-height: 32vh;
            }
            
            .nav-header {
              padding: 18px 20px;
              flex-direction: column;
              gap: 12px;
            }
            
            .nav-info h3 {
              font-size: 16px;
            }
            
            .nav-details {
              gap: 20px;
            }
            
            .nav-detail-value {
              font-size: 20px;
            }
            
            .stop-nav-btn {
              width: 100%;
              justify-content: center;
              padding: 12px;
            }
            
            .focus-mode-indicator {
              top: 60px;
              right: 12px;
              font-size: 11px;
              padding: 6px 12px;
            }
            
            .custom-zoom-control {
              right: 12px;
              bottom: 12px;
            }
            
            .zoom-btn {
              width: 52px;
              height: 52px;
            }
            
            .zoom-btn svg {
              width: 24px;
              height: 24px;
            }
          }
          
          @media (max-width: 480px) {
            .control-panel {
              top: 10px;
              right: 10px;
            }
            
            .control-btn {
              padding: 8px 14px;
              min-width: 95px;
              font-size: 12px;
              gap: 6px;
            }
            
            .navigation-panel {
              bottom: 10px;
              left: 10px;
              right: 10px;
              max-height: 28vh;
              border-radius: 20px;
            }
            
            .nav-header {
              padding: 16px 18px;
            }
            
            .nav-info h3 {
              font-size: 15px;
            }
            
            .nav-details {
              gap: 16px;
              flex-wrap: wrap;
            }
            
            .nav-detail-label {
              font-size: 10px;
            }
            
            .nav-detail-value {
              font-size: 18px;
            }
            
            .focus-mode-indicator {
              top: 50px;
              right: 10px;
              font-size: 10px;
              padding: 5px 10px;
            }
            
            .custom-zoom-control {
              right: 10px;
              bottom: 10px;
            }
            
            .zoom-btn {
              width: 48px;
              height: 48px;
            }
            
            .zoom-btn svg {
              width: 20px;
              height: 20px;
            }
          }
        `}</style>

      {!mapReady && (
        <div className="map-loading">
          <div className="loading-spinner"></div>
        </div>
      )}

      <MapContainer
        center={centerPosition}
        zoom={15}
        style={{ height: '100%', width: '100%' }}
        ref={mapRef}
        zoomControl={false}
        attributionControl={false}
        preferCanvas={true}
        maxZoom={19}
        minZoom={10}
      >
        {/* แสดง TileLayer ตามโหมด */}
        {satelliteMode ? (
          <TileLayer
            attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            maxZoom={19}
            updateWhenIdle={true}
            updateWhenZooming={false}
            keepBuffer={2}
          />
        ) : (
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
            updateWhenIdle={true}
            updateWhenZooming={false}
            keepBuffer={2}
          />
        )}

        {/* แสดง POI ทั้งหมด - ซ่อนเมื่อกำลังนำทาง */}
        {!isNavigating && pois && Array.isArray(pois) && pois.map((poi, index) => {
          if (!poi) return null

          const lat = poi.latitude ?? poi.lat
          const lng = poi.longitude ?? poi.lng

          if (lat === undefined || lng === undefined || isNaN(lat) || isNaN(lng)) {
            return null
          }

          const isSelected = selectedPOI && selectedPOI.id === poi.id

          return (
            <Marker
              key={`poi-${poi.id}`}
              position={[lat, lng]}
              icon={createPOIIcon(poi, isSelected, isNavigating)}
              eventHandlers={{
                click: () => onPOIClick && onPOIClick(poi)
              }}
            />
          )
        })}

        {/* แสดงตำแหน่งผู้ใช้ */}
        {userPosition &&
          Array.isArray(userPosition) &&
          userPosition.length === 2 &&
          !isNaN(userPosition[0]) &&
          !isNaN(userPosition[1]) && (
            <Marker
              key="user-position"
              position={[userPosition[0], userPosition[1]]}
              icon={userIcon}
              zIndexOffset={1000}
            >
              <Popup>
                <strong>📍 ตำแหน่งของคุณ</strong><br />
                {userPosition[0].toFixed(6)}, {userPosition[1].toFixed(6)}
              </Popup>
            </Marker>
          )}

        {/* ใช้ RouteHandler สำหรับเส้นทาง */}
        {isNavigating && selectedPOI && userPosition && (
          <RouteHandler
            userPosition={userPosition}
            selectedPOI={selectedPOI}
            isNavigating={isNavigating}
            onRouteCalculated={onRouteCalculated}
          />
        )}

        <MapUpdater
          userPosition={userPosition}
          selectedPOI={selectedPOI}
          isNavigating={isNavigating}
        />

        {/* Custom Zoom Control */}
        <CustomZoomControl />
      </MapContainer>

      {/* ปุ่มควบคุม */}
      <div className="control-panel">
        <button
          className={`control-btn ${satelliteMode ? 'active' : ''}`}
          onClick={handleToggleSatellite}
        >
          {satelliteMode ? (
            <>
              <span>🗺️</span>
              <span>แผนที่</span>
            </>
          ) : (
            <>
              <span>🛰️</span>
              <span>ดาวเทียม</span>
            </>
          )}
        </button>
      </div>

      {/* แสดงข้อมูลเส้นทาง */}
      {isNavigating && selectedPOI && (
        <div className="navigation-panel">
          <div className="nav-header">
            <div className="nav-info">
              <h3>
                🎯 {selectedPOI.name}
                {currentRoute?.routeType && (
                  <span className={`route-type-badge route-type-${currentRoute.routeType}`}>
                    {currentRoute.routeType === 'road' ? '🛣️ ตามถนน' : '📏 เส้นตรง'}
                  </span>
                )}
              </h3>
              {currentRoute ? (
                <div className="nav-details">
                  <div className="nav-detail-item">
                    <span className="nav-detail-label">ระยะทาง</span>
                    <span className="nav-detail-value">
                      {currentRoute.distance < 1
                        ? `${(currentRoute.distance * 1000).toFixed(0)} ม.`
                        : `${currentRoute.distance.toFixed(2)} กม.`}
                    </span>
                  </div>
                  <div className="nav-detail-item">
                    <span className="nav-detail-label">เวลาโดยประมาณ</span>
                    <span className="nav-detail-value">
                      {currentRoute.time || Math.round(currentRoute.distance * 12)} นาที
                    </span>
                  </div>
                </div>
              ) : (
                <p style={{ color: '#666', marginTop: '10px', fontSize: '14px' }}>
                  🔍 กำลังคำนวณเส้นทาง...
                </p>
              )}
            </div>
            <button
              className="stop-nav-btn"
              onClick={onStopNavigation}
            >
              ✕ หยุดนำทาง
            </button>
          </div>
        </div>
      )}

      {/* Focus mode indicator */}
      {isNavigating && (
        <div className="focus-mode-indicator">
          <span style={{ color: '#34A853', fontSize: '14px' }}>●</span>
          กำลังนำทาง
        </div>
      )}
    </div>
  )
}

export default MapView