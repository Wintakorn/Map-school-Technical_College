import { useState, useEffect, useRef, useCallback } from 'react'
import { GoogleMap, LoadScript, InfoWindow, Polyline, OverlayView } from '@react-google-maps/api'
import { getRoute } from '../utils/routing'

let AdvancedMarkerElement, PinElement;

const containerStyle = {
  width: '100%',
  height: '100%'
}

const defaultCenter = {
  lat: 15.240951,
  lng: 104.843879
}

const LIBRARIES = ['places', 'marker']

const GoogleMapView = ({
  apiKey,
  userPosition,
  poiList,
  selectedPOI,
  onRouteChange,
  is3D,
  onToggle3D,
  mapType = 'satellite',
  onMapLoad,
  onCenterChanged,
  onResetLocation,
  gpsStatus
}) => {
  const [map, setMap] = useState(null)
  const [selectedMarker, setSelectedMarker] = useState(null)
  const [routePath, setRoutePath] = useState([])
  const [mapCenter, setMapCenter] = useState(defaultCenter)
  const [zoom, setZoom] = useState(17)
  const [isLoaded, setIsLoaded] = useState(false)
  const mapRef = useRef(null)
  const directionsServiceRef = useRef(null)
  const directionsRendererRef = useRef(null)
  const markersRef = useRef({})

  const onLoad = useCallback((mapInstance) => {
    mapRef.current = mapInstance
    setMap(mapInstance)
    
    if (window.google && window.google.maps) {
      AdvancedMarkerElement = window.google.maps.marker.AdvancedMarkerElement
      PinElement = window.google.maps.marker.PinElement
      
      directionsServiceRef.current = new window.google.maps.DirectionsService()
      directionsRendererRef.current = new window.google.maps.DirectionsRenderer({
        map: mapInstance,
        suppressMarkers: true,
        polylineOptions: {
          strokeColor: '#00ff00',
          strokeWeight: 6,
          strokeOpacity: 0.8,
          icons: [{
            icon: {
              path: window.google.maps.SymbolPath.FORWARD_CLOSED_ARROW
            },
            offset: '100%',
            repeat: '100px'
          }]
        }
      })
    }
    
    setIsLoaded(true)
    if (onMapLoad) onMapLoad(mapInstance)
  }, [onMapLoad])

  const onUnmount = useCallback(() => {
    mapRef.current = null
    setIsLoaded(false)
    
    Object.values(markersRef.current).forEach(marker => {
      if (marker && marker.map) {
        marker.map = null
      }
    })
    markersRef.current = {}
  }, [])

  const createUserMarker = useCallback((position, heading = 0) => {
    if (!map || !AdvancedMarkerElement || !PinElement) return null
    
    if (markersRef.current.user) {
      markersRef.current.user.map = null
    }
    
    const pinBackground = new PinElement({
      background: '#3498db',
      borderColor: '#ffffff',
      scale: 1.2
    })
    
    const marker = new AdvancedMarkerElement({
      map,
      position,
      content: pinBackground.element,
      title: 'ตำแหน่งของคุณ'
    })
    
    if (heading) {
      pinBackground.element.style.transform = `rotate(${heading}deg)`
    }
    
    marker.addListener('click', () => {
      handleMarkerClick({
        id: 'user',
        name: 'ตำแหน่งของคุณ',
        lat: position.lat,
        lng: position.lng,
        description: 'ตำแหน่ง GPS ปัจจุบัน'
      })
    })
    
    markersRef.current.user = marker
    return marker
  }, [map])

  const createPoiMarker = useCallback((poi, isSelected = false) => {
    if (!map || !AdvancedMarkerElement || !PinElement) return null
    
    const position = { lat: poi.lat, lng: poi.lng }
    const markerId = `poi-${poi.id}`
    
    if (markersRef.current[markerId]) {
      markersRef.current[markerId].map = null
    }
    
    const color = isSelected ? '#ff0000' : '#ff9900'
    
    const pinBackground = new PinElement({
      background: color,
      borderColor: '#ffffff',
      glyphColor: '#ffffff',
      glyph: '📍',
      scale: 1.0
    })
    
    const marker = new AdvancedMarkerElement({
      map,
      position,
      content: pinBackground.element,
      title: poi.name,
      gmpClickable: true
    })
    
    if (isSelected) {
      pinBackground.element.classList.add('animate-marker-pulse')
    }
    
    marker.addListener('click', () => {
      handleMarkerClick(poi)
    })
    
    markersRef.current[markerId] = marker
    return marker
  }, [map])

  useEffect(() => {
    if (!isLoaded || !map || !AdvancedMarkerElement) return
    
    if (userPosition) {
      createUserMarker(
        { lat: userPosition.lat, lng: userPosition.lng },
        userPosition.heading
      )
    }
    
    poiList.forEach(poi => {
      const isSelected = selectedPOI?.id === poi.id
      // support backend naming: latitude/longitude
      const poiWithCoords = {
        ...poi,
        lat: poi.latitude ?? poi.lat,
        lng: poi.longitude ?? poi.lng
      }
      createPoiMarker(poiWithCoords, isSelected)
    })
    
    return () => {}
  }, [isLoaded, map, userPosition, poiList, selectedPOI, createUserMarker, createPoiMarker])

  useEffect(() => {
    if (userPosition && map && isLoaded) {
      setMapCenter({
        lat: userPosition.lat,
        lng: userPosition.lng
      })
      
      map.panTo({
        lat: userPosition.lat,
        lng: userPosition.lng
      })
    }
  }, [userPosition, map, isLoaded])

  useEffect(() => {
    const calculateRoute = async () => {
      if (userPosition && selectedPOI && directionsServiceRef.current && 
          directionsRendererRef.current && isLoaded) {
        try {
          const request = {
            origin: { lat: userPosition.lat, lng: userPosition.lng },
              destination: { lat: selectedPOI.latitude ?? selectedPOI.lat, lng: selectedPOI.longitude ?? selectedPOI.lng },
            travelMode: window.google.maps.TravelMode.WALKING
          }

          directionsServiceRef.current.route(request, (result, status) => {
            if (status === 'OK') {
              directionsRendererRef.current.setDirections(result)
              
              const path = result.routes[0].overview_path.map(point => ({
                lat: point.lat(),
                lng: point.lng()
              }))
              setRoutePath(path)
              if (onRouteChange) onRouteChange(path)
              
              const bounds = new window.google.maps.LatLngBounds()
              path.forEach(point => bounds.extend(point))
              bounds.extend({ lat: userPosition.lat, lng: userPosition.lng })
              map.fitBounds(bounds, { padding: 50 })
            } else {
              console.error('Directions request failed:', status)
              setRoutePath([])
              if (onRouteChange) onRouteChange(null)
            }
          })
        } catch (error) {
          console.error('Routing error:', error)
          setRoutePath([])
          if (onRouteChange) onRouteChange(null)
        }
      } else {
        if (directionsRendererRef.current) {
          directionsRendererRef.current.setDirections({ routes: [] })
        }
        setRoutePath([])
        if (onRouteChange) onRouteChange(null)
      }
    }

    calculateRoute()
  }, [userPosition, selectedPOI, map, onRouteChange, isLoaded])

  useEffect(() => {
    if (map && isLoaded) {
      map.setMapTypeId(getGoogleMapType(mapType))
    }
  }, [mapType, map, isLoaded])

  useEffect(() => {
    if (map && isLoaded) {
      if (is3D) {
        map.setTilt(45)
        map.setHeading(0)
      } else {
        map.setTilt(0)
      }
    }
  }, [is3D, map, isLoaded])

  const getGoogleMapType = (type) => {
    if (!window.google || !window.google.maps) return 'satellite'
    
    switch (type) {
      case 'satellite': return 'satellite'
      case 'hybrid': return 'hybrid'
      case 'roadmap': return 'roadmap'
      case 'terrain': return 'terrain'
      default: return 'satellite'
    }
  }

  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371e3
    const φ1 = lat1 * Math.PI / 180
    const φ2 = lat2 * Math.PI / 180
    const Δφ = (lat2 - lat1) * Math.PI / 180
    const Δλ = (lng2 - lng1) * Math.PI / 180

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))

    return R * c
  }

  const handleMapClick = (event) => {
    setSelectedMarker(null)
    if (onCenterChanged && event.latLng) {
      onCenterChanged({
        lat: event.latLng.lat(),
        lng: event.latLng.lng()
      })
    }
  }

  const handleMarkerClick = (poi) => {
    setSelectedMarker(poi)
  }

  const handleNavigate = (poi) => {
    window.dispatchEvent(new CustomEvent('navigateToPOI', { detail: poi }))
  }

  if (!isLoaded) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-black">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-white border-t-satellite-primary rounded-full animate-satellite-spin mx-auto mb-4"></div>
          <p className="text-satellite-primary">กำลังเตรียมแผนที่...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-full">
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={mapCenter}
        zoom={zoom}
        onLoad={onLoad}
        onUnmount={onUnmount}
        onClick={handleMapClick}
        onCenterChanged={() => {
          if (map && onCenterChanged) {
            const center = map.getCenter()
            onCenterChanged({ lat: center.lat(), lng: center.lng() })
          }
        }}
        options={{
          mapTypeId: getGoogleMapType(mapType),
          mapTypeControl: true,
          streetViewControl: false,
          fullscreenControl: true,
          zoomControl: true,
          rotateControl: true,
          scaleControl: true,
          tilt: is3D ? 45 : 0,
          mapId: 'school_navigation_map'
        }}
      >
        {isLoaded && poiList.map(poi => {
          const isSelected = selectedPOI?.id === poi.id
          return (
            <OverlayView
              key={`label-${poi.id}`}
              position={{ lat: poi.lat, lng: poi.lng }}
              mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
            >
              <div className="px-3 py-1 text-white text-xs font-bold whitespace-nowrap text-center min-w-max pointer-events-none select-none rounded-full border-2 border-white shadow-lg z-[1000]"
                style={{
                  background: isSelected ? 'rgba(255, 0, 0, 0.9)' : 'rgba(255, 153, 0, 0.9)',
                  transform: 'translate(-50%, -70px)'
                }}
              >
                {poi.name}
              </div>
            </OverlayView>
          )
        })}

        {selectedMarker && isLoaded && (
          <InfoWindow
            position={{ lat: selectedMarker.lat, lng: selectedMarker.lng }}
            onCloseClick={() => setSelectedMarker(null)}
          >
            <div className="p-3 text-white min-w-[250px]">
              <h3 className="text-lg font-bold text-satellite-primary mb-2">{selectedMarker.name}</h3>
              {selectedMarker.description && (
                <p className="text-gray-300 text-sm mb-2">{selectedMarker.description}</p>
              )}
              <p className="text-satellite-primary font-mono text-xs mb-2">
                📍 {selectedMarker.lat.toFixed(6)}, {selectedMarker.lng.toFixed(6)}
              </p>
              
              {userPosition && selectedMarker.id !== 'user' && (
                <div className="bg-satellite-primary/10 border border-satellite-primary/30 rounded p-2 mb-3">
                  <p className="text-satellite-primary text-sm">
                    <span className="font-semibold">ระยะห่าง:</span>{' '}
                    {calculateDistance(
                      userPosition.lat,
                      userPosition.lng,
                      selectedMarker.lat,
                      selectedMarker.lng
                    ).toFixed(0)} เมตร
                  </p>
                </div>
              )}
              
              {selectedMarker.image && (
                <img 
                  src={selectedMarker.image} 
                  alt={selectedMarker.name}
                  className="w-full h-auto mt-3 rounded"
                />
              )}
              
              {selectedMarker.id !== 'user' && (
                <button
                  className="w-full py-2 mt-3 bg-gradient-to-r from-satellite-primary to-satellite-secondary text-black font-bold rounded cursor-pointer transition-transform hover:scale-105"
                  onClick={() => handleNavigate(selectedMarker)}
                >
                  🚀 เริ่มนำทาง
                </button>
              )}
            </div>
          </InfoWindow>
        )}

        {routePath.length > 0 && isLoaded && (
          <Polyline
            path={routePath}
            options={{
              strokeColor: '#00ff00',
              strokeOpacity: 0.8,
              strokeWeight: 4
            }}
          />
        )}
      </GoogleMap>

      {/* Map Controls */}
      <div className="absolute bottom-5 left-5 flex flex-col gap-3 z-50">
        <button 
          className="px-5 py-3 bg-black/80 text-satellite-primary border-2 border-satellite-primary rounded-full font-bold backdrop-blur-sm transition-all hover:bg-satellite-primary hover:text-black hover:scale-105"
          onClick={onToggle3D}
        >
          {is3D ? 'สลับเป็น 2D' : 'สลับเป็น 3D'}
        </button>
        
        {onResetLocation && userPosition && (
          <button 
            className="w-12 h-12 flex items-center justify-center bg-black/80 text-satellite-primary border-2 border-satellite-primary rounded-full backdrop-blur-sm transition-all hover:bg-satellite-primary hover:text-black hover:scale-110"
            onClick={onResetLocation}
            title="กลับไปที่ตำแหน่งของคุณ"
          >
            📍
          </button>
        )}
      </div>

      {/* GPS Status */}
      {userPosition && (
        <div className="absolute bottom-20 right-5 bg-black/80 border-2 border-satellite-primary rounded-lg px-4 py-3 text-satellite-primary text-sm backdrop-blur-sm z-50">
          <div className="flex items-center gap-3">
            <div className="flex items-end gap-[2px] h-5">
              {[1, 2, 3, 4].map((i) => (
                <div 
                  key={i}
                  className="w-1 bg-satellite-primary animate-signal-wave"
                  style={{
                    height: `${i * 5}px`,
                    animationDelay: `${(i-1) * 0.2}s`
                  }}
                />
              ))}
            </div>
            <span className="font-medium">GPS {gpsStatus?.permission === 'granted' ? 'Active' : 'Simulated'}</span>
            <div className="text-satellite-accent/80 text-xs">
              <small>ตำแหน่ง: {userPosition.accuracy ? `±${Math.round(userPosition.accuracy)}m` : 'Active'}</small>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default GoogleMapView