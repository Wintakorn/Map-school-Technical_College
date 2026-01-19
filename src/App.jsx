import { useState, useEffect, useCallback, useRef } from 'react'
import MapView from './components/MapView'
import POISidebar from './components/POISidebar'
import { watchPosition } from './utils/geolocation'
import { poiData } from './data/poiData'
import localforage from 'localforage'
import { getAll_building, getBuildingById } from './service/api'
import './App.css'


function App() {
  const [userPosition, setUserPosition] = useState(null)
  const [userHeading, setUserHeading] = useState(0)
  const [pois, setPois] = useState([])
  const [selectedPOI, setSelectedPOI] = useState(null)
  const [selectedPOIDetail, setSelectedPOIDetail] = useState(null)
  const [route, setRoute] = useState(null)
  const [is3D, setIs3D] = useState(false)
  const [isSatellite, setIsSatellite] = useState(false)
  const [isNavigating, setIsNavigating] = useState(false)
  const [isCrudOpen, setIsCrudOpen] = useState(false)
  const [editingPOI, setEditingPOI] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingDetail, setIsLoadingDetail] = useState(false)
  const [mapKey, setMapKey] = useState(0)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  
  const cleanupRef = useRef(null)
  const appContainerRef = useRef(null)

  // ตรวจสอบ Fullscreen Mode
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
    document.addEventListener('mozfullscreenchange', handleFullscreenChange)
    document.addEventListener('MSFullscreenChange', handleFullscreenChange)

    // พยายามเข้า Fullscreen ตอนเริ่มแอป
    const enterFullscreen = () => {
      const element = appContainerRef.current || document.documentElement
      
      if (element.requestFullscreen) {
        element.requestFullscreen().catch(err => {
          console.log('Fullscreen error:', err)
        })
      } else if (element.webkitRequestFullscreen) {
        element.webkitRequestFullscreen()
      } else if (element.mozRequestFullScreen) {
        element.mozRequestFullScreen()
      } else if (element.msRequestFullscreen) {
        element.msRequestFullscreen()
      }
    }

    // ลองเข้าสู่ fullscreen หลังจากโหลดเสร็จ
    if (!isLoading) {
      setTimeout(() => {
        enterFullscreen()
      }, 1000)
    }

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange)
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange)
    }
  }, [isLoading])

  // ป้องกันการออกจาก Fullscreen ด้วย F11 หรือ ESC
  useEffect(() => {
    const handleKeyDown = (e) => {
      // ป้องกัน F11 (F11 keycode = 122)
      if (e.keyCode === 122) {
        e.preventDefault()
        return false
      }
      
      // ป้องกัน ESC (ESC keycode = 27) แต่ให้สามารถกดได้ในบางกรณี
      if (e.keyCode === 27 && isFullscreen) {
        // ถ้า sidebar เปิดอยู่ให้ปิด sidebar แทนการออก fullscreen
        if (isSidebarOpen) {
          handleCloseSidebar()
          e.preventDefault()
          return false
        }
        
        // ถ้ามี modal เปิดอยู่ (QR Code Modal) ให้ปิด modal แทน
        // ตรวจสอบจาก state หรือ DOM ว่ามี modal เปิดอยู่หรือไม่
        const modals = document.querySelectorAll('[class*="modal"], [class*="Modal"]')
        if (modals.length > 0) {
          e.preventDefault()
          return false
        }
        
        // ถ้าไม่มีอะไรเปิดอยู่ ให้อนุญาตให้กด ESC ได้ (ออก fullscreen)
        // หรือจะไม่ให้ออกก็ได้ตามต้องการ
        // e.preventDefault()
        // return false
      }
      
      // ป้องกัน Ctrl+W, Ctrl+R, F5, Ctrl+Shift+R
      if ((e.ctrlKey && (e.key === 'w' || e.key === 'W')) || 
          (e.ctrlKey && (e.key === 'r' || e.key === 'R')) ||
          e.keyCode === 116 || // F5
          (e.ctrlKey && e.shiftKey && (e.key === 'r' || e.key === 'R'))) {
        e.preventDefault()
        return false
      }
    }

    window.addEventListener('keydown', handleKeyDown, { capture: true })

    return () => {
      window.removeEventListener('keydown', handleKeyDown, { capture: true })
    }
  }, [isFullscreen, isSidebarOpen])

  // ป้องกัน context menu (คลิกขวา)
  useEffect(() => {
    const handleContextMenu = (e) => {
      e.preventDefault()
      return false
    }

    document.addEventListener('contextmenu', handleContextMenu)

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu)
    }
  }, [])

  // ป้องกันการ drag
  useEffect(() => {
    const handleDragStart = (e) => {
      e.preventDefault()
      return false
    }

    document.addEventListener('dragstart', handleDragStart)

    return () => {
      document.removeEventListener('dragstart', handleDragStart)
    }
  }, [])

  // โหลดข้อมูล POI จาก API
  useEffect(() => {
    const fetchPOIsFromAPI = async () => {
      try {
        setIsLoading(true)
        console.log('🔄 กำลังโหลดข้อมูลจาก API...')
        
        const data = await getAll_building()
        
        if (data && Array.isArray(data)) {
          const normalized = data
            .filter(poi => poi && (poi.latitude !== undefined || poi.lat !== undefined))
            .map(poi => {
              const lat = poi.latitude ?? poi.lat
              const lng = poi.longitude ?? poi.lng
              
              let images = []
              if (poi.images && Array.isArray(poi.images)) {
                images = poi.images.map(img => ({
                  url: img.url || img.src || img.image || img,
                  alt: img.alt || poi.name || 'Building image'
                }))
              } else if (poi.image) {
                images = [{ url: poi.image, alt: poi.name || 'Building image' }]
              }
              
              return {
                id: poi.id || poi._id || Date.now() + Math.random(),
                name: poi.name || poi.building_name || 'Unnamed Building',
                description: poi.description || poi.details || '',
                latitude: lat,
                longitude: lng,
                lat: lat,
                lng: lng,
                floorCount: poi.floorCount || null,
                isActive: poi.isActive !== undefined ? poi.isActive : null, 
                category: poi.category || poi.type || 'building',
                images: images,
                image: images[0]?.url || null,
                
                ...(poi.address && { address: poi.address }),
                ...(poi.phone && { phone: poi.phone }),
                ...(poi.email && { email: poi.email }),
                ...(poi.website && { website: poi.website }),
                ...(poi.floor && { floor: poi.floor }),
                ...(poi.room && { room: poi.room }),
                ...(poi.department && { department: poi.department }),
                ...(poi.contact && { contact: poi.contact }),
                ...(poi.hours && { hours: poi.hours }),
                ...(poi.rooms && { rooms: poi.rooms }),
                ...(poi.persons && { persons: poi.persons }),
                
                _id: poi.id || poi._id,
                hasDetails: !!(poi.id || poi._id)
              }
            })
          
          setPois(normalized)
          await localforage.setItem('school-pois', normalized)
          // console.log('✅ โหลดข้อมูล POI จาก API สำเร็จ จำนวน:', normalized.length)
        } else {

          setPois(poiData)
        }
      } catch (error) {
        // console.error('❌ Error loading POIs from API:', error)
        
        try {
          const cachedPOIs = await localforage.getItem('school-pois')
          if (cachedPOIs && Array.isArray(cachedPOIs)) {
            setPois(cachedPOIs)
            // console.log('✅ ใช้ข้อมูลจาก cache จำนวน:', cachedPOIs.length)
          } else {
            setPois(poiData)
            // console.log('✅ ใช้ข้อมูลตัวอย่าง จำนวน:', poiData.length)
          }
        } catch (cacheError) {
          // console.error('❌ Error loading from cache:', cacheError)
          setPois(poiData)
        }
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchPOIsFromAPI()
  }, [])

  // ติดตามตำแหน่ง GPS
  useEffect(() => {
    let mounted = true
    
    const setupGeolocation = () => {
      if (cleanupRef.current) {
        cleanupRef.current()
        cleanupRef.current = null
      }
      
      const cleanup = watchPosition(
        (pos) => {
          if (mounted && pos && pos.latitude !== undefined && pos.longitude !== undefined) {
            setUserPosition([pos.latitude, pos.longitude])
            setIsLoading(false)
          }
        },
        (heading) => {
          if (mounted) {
            setUserHeading(heading)
          }
        }
      )
      
      cleanupRef.current = cleanup
    }
    
    const timer = setTimeout(() => {
      setupGeolocation()
    }, 100)
    
    return () => {
      mounted = false
      clearTimeout(timer)
      if (cleanupRef.current) {
        cleanupRef.current()
        cleanupRef.current = null
      }
    }
  }, [])

  // ฟังก์ชันโหลดข้อมูล building แบบละเอียด
  const handleLoadBuildingDetail = useCallback(async (buildingId) => {
    if (!buildingId) return
    
    try {
      setIsLoadingDetail(true)
      console.log(`🔄 กำลังโหลดข้อมูล building ID: ${buildingId}`)
      
      const buildingDetail = await getBuildingById(buildingId)
      
      if (buildingDetail) {
        const normalizedDetail = {
          id: buildingDetail.id || buildingDetail._id,
          name: buildingDetail.name || buildingDetail.building_name,
          description: buildingDetail.description || buildingDetail.details || '',
          latitude: buildingDetail.latitude || buildingDetail.lat,
          longitude: buildingDetail.longitude || buildingDetail.lng,
          lat: buildingDetail.latitude || buildingDetail.lat,
          lng: buildingDetail.longitude || buildingDetail.lng,
          category: buildingDetail.category || buildingDetail.type || 'building',
          floorCount: buildingDetail.floorCount || null,
          isActive: buildingDetail.isActive !== undefined ? buildingDetail.isActive : null,

          images: buildingDetail.images?.map(img => ({
            url: img.url || img.src || img.image || img,
            alt: img.alt || buildingDetail.name
          })) || [],
          image: buildingDetail.images?.[0]?.url || buildingDetail.image || null,
          
          ...(buildingDetail.address && { address: buildingDetail.address }),
          ...(buildingDetail.phone && { phone: buildingDetail.phone }),
          ...(buildingDetail.email && { email: buildingDetail.email }),
          ...(buildingDetail.website && { website: buildingDetail.website }),
          
          ...(buildingDetail.floor && { floor: buildingDetail.floor }),
          ...(buildingDetail.room && { room: buildingDetail.room }),
          ...(buildingDetail.department && { department: buildingDetail.department }),
          ...(buildingDetail.hours && { hours: buildingDetail.hours }),
          
          ...(buildingDetail.rooms && { rooms: buildingDetail.rooms }),
          ...(buildingDetail.departments && { departments: buildingDetail.departments }),
          ...(buildingDetail.persons && { persons: buildingDetail.persons }),
          
          _rawData: buildingDetail
        }
        
        setSelectedPOIDetail(normalizedDetail)
        console.log('✅ โหลดข้อมูล building สำเร็จ:', normalizedDetail)
      }
    } catch (error) {
      console.error(`❌ Error loading building detail for ID ${buildingId}:`, error)
    } finally {
      setIsLoadingDetail(false)
    }
  }, [])
 

  // เมื่อเลือก POI
  const handleSelectPOI = useCallback(async (poi) => {
    console.log('🔄 Selecting POI:', poi)
    
    setSelectedPOI(poi)
    setIsNavigating(false)
    setIsSidebarOpen(true)
    
    setSelectedPOIDetail(null)
    
    if (poi._id) {
      await handleLoadBuildingDetail(poi._id)
    } else if (poi.id && poi.id.toString().length < 10) {
      await handleLoadBuildingDetail(poi.id)
    }
  }, [handleLoadBuildingDetail])

  // ฟังก์ชันดึงข้อมูล POI ที่จะส่งไปยัง sidebar
  const getPOIForSidebar = useCallback(() => {
    if (selectedPOIDetail) {
      return selectedPOIDetail
    }
    return selectedPOI
  }, [selectedPOI, selectedPOIDetail])

  // เมื่อคลิกปุ่มดูรายละเอียดเพิ่มเติม
  const handleViewDetails = useCallback(async (poi) => {
    if (poi._id) {
      await handleLoadBuildingDetail(poi._id)
    } else if (poi.id) {
      await handleLoadBuildingDetail(poi.id)
    }
  }, [handleLoadBuildingDetail])

  // เมื่อเริ่มนำทางไปยัง POI
  const handleNavigateToPOI = useCallback((poi) => {
    setSelectedPOI(poi)
    setIsNavigating(true)
    setMapKey(prev => prev + 1)
  }, [])

  // เมื่อปิด sidebar
  const handleCloseSidebar = useCallback(() => {
    setIsSidebarOpen(false)
    setSelectedPOI(null)
    setSelectedPOIDetail(null)
  }, [])

  // เมื่อคลิกปุ่มกลับหน้าหลัก
  const handleHomeClick = useCallback(() => {
    setSelectedPOI(null)
    setSelectedPOIDetail(null)
    setIsNavigating(false)
    setRoute(null)
    setIsSidebarOpen(false)
  }, [])



 

  // ค้นหา POI
  const handleSearch = useCallback((searchTerm) => {
    if (!searchTerm) return pois
    return pois.filter(poi => 
      poi.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (poi.description && poi.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (poi.department && poi.department.toLowerCase().includes(searchTerm.toLowerCase()))
    )
  }, [pois])

  // เมื่อหยุดการนำทาง
  const handleStopNavigation = useCallback(() => {
    setIsNavigating(false)
    setRoute(null)
    setMapKey(prev => prev + 1)
  }, [])



 
  // รีเฟรชข้อมูลจาก API
  const handleRefreshPOIs = useCallback(async () => {
    try {
      setIsLoading(true)
      const data = await getAll_building()
      
      if (data && Array.isArray(data)) {
        const normalized = data.map(poi => ({
          ...poi,
          id: poi.id || poi._id,
          name: poi.name || poi.building_name,
          lat: poi.latitude || poi.lat,
          lng: poi.longitude || poi.lng,
          _id: poi.id || poi._id,
          hasDetails: true
        }))
        
        setPois(normalized)
        await localforage.setItem('school-pois', normalized)
        console.log('✅ รีเฟรชข้อมูลสำเร็จ:', normalized.length)
      }
    } catch (error) {
      console.error('❌ Error refreshing POIs:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  

  return (
    <div 
      ref={appContainerRef}
      className="app-container" 
      style={{
        height: '100vh',
        width: '100vw',
        overflow: 'hidden',
        position: 'fixed',
        top: 0,
        left: 0,
        userSelect: 'none',
        WebkitUserSelect: 'none',
        MozUserSelect: 'none',
        msUserSelect: 'none',
        backgroundColor: '#000',
        touchAction: 'none',
        WebkitTouchCallout: 'none'
      }}
    >


      <POISidebar 
        pois={pois}
        selectedPOI={getPOIForSidebar()}
        onSearch={handleSearch}
        onSelectPOI={handleSelectPOI}
        onNavigateToPOI={handleNavigateToPOI}
        onViewDetails={handleViewDetails}
        onRefresh={handleRefreshPOIs}
        onHomeClick={handleHomeClick}
        isOpen={isSidebarOpen}
        onClose={handleCloseSidebar}
        isLoading={isLoading}
        isLoadingDetail={isLoadingDetail}
      />
      
      <div className="map-container" style={{
        height: '100%',
        width: '100%',
        position: 'absolute',
        top: 0,
        left: 0
      }}>
        <MapView 
          key={mapKey}
          userPosition={userPosition}
          pois={pois}
          selectedPOI={selectedPOI}
          route={route}
          onRouteCalculated={setRoute}
          is3D={is3D}
          isSatellite={isSatellite}
          isNavigating={isNavigating}
          onToggle3D={() => setIs3D(!is3D)}
          onToggleSatellite={() => setIsSatellite(!isSatellite)}
          onPOIClick={handleSelectPOI}
          onStopNavigation={handleStopNavigation}
          isLoading={isLoading}
        />
      </div>

      {/* Mobile Touch Protection */}
      <div 
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 9996,
          pointerEvents: 'none',
          touchAction: 'none'
        }}
      />
    </div>
  )
}

export default App