import { useState, useEffect, useCallback, useRef } from 'react'
import MapView from './components/MapView'
import POISidebar from './components/POISidebar'
import POICrudPanel from './components/POICrudPanel'
import { watchPosition } from './utils/geolocation'
import { poiData } from './data/poiData'
import localforage from 'localforage'
import { getAll_building, getBuildingById } from './service/api'

function App() {
  const [userPosition, setUserPosition] = useState(null)
  const [userHeading, setUserHeading] = useState(0)
  const [pois, setPois] = useState([])
  const [selectedPOI, setSelectedPOI] = useState(null)
  const [selectedPOIDetail, setSelectedPOIDetail] = useState(null) // สำหรับข้อมูลละเอียดจาก API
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
  
  const cleanupRef = useRef(null)

  // โหลดข้อมูล POI จาก API
  useEffect(() => {
    const fetchPOIsFromAPI = async () => {
      try {
        setIsLoading(true)
        console.log('🔄 กำลังโหลดข้อมูลจาก API...')
        
        const data = await getAll_building()
        
        if (data && Array.isArray(data)) {
          // แปลงข้อมูลจาก API ให้เป็นรูปแบบที่ต้องการ
          const normalized = data
            .filter(poi => poi && (poi.latitude !== undefined || poi.lat !== undefined))
            .map(poi => {
              const lat = poi.latitude ?? poi.lat
              const lng = poi.longitude ?? poi.lng
              
              // แปลงข้อมูลภาพ
              let images = []
              if (poi.images && Array.isArray(poi.images)) {
                images = poi.images.map(img => ({
                  url: img.url || img.src || img.image || img,
                  alt: img.alt || poi.name || 'Building image'
                }))
              } else if (poi.image) {
                images = [{ url: poi.image, alt: poi.name || 'Building image' }]
              }
              
              // สร้าง object ที่มีโครงสร้างที่ต้องการ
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
                
                // ข้อมูลเพิ่มเติมจาก API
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
                
                // สำหรับโหลดข้อมูลละเอียดทีหลัง
                _id: poi.id || poi._id, // เก็บ ID จริงจาก API
                hasDetails: !!(poi.id || poi._id) // บอกว่าสามารถโหลดรายละเอียดเพิ่มได้
              }
            })
          
          setPois(normalized)
          
          // บันทึกลง local storage สำหรับ offline use
          await localforage.setItem('school-pois', normalized)
          
          console.log('✅ โหลดข้อมูล POI จาก API สำเร็จ จำนวน:', normalized.length)
        } else {
          console.warn('⚠️ API ไม่ได้คืนข้อมูล array, ใช้ข้อมูลตัวอย่างแทน')
          setPois(poiData)
        }
      } catch (error) {
        console.error('❌ Error loading POIs from API:', error)
        
        // Fallback: ลองโหลดจาก localStorage
        try {
          const cachedPOIs = await localforage.getItem('school-pois')
          if (cachedPOIs && Array.isArray(cachedPOIs)) {
            setPois(cachedPOIs)
            console.log('✅ ใช้ข้อมูลจาก cache จำนวน:', cachedPOIs.length)
          } else {
            setPois(poiData)
            console.log('✅ ใช้ข้อมูลตัวอย่าง จำนวน:', poiData.length)
          }
        } catch (cacheError) {
          console.error('❌ Error loading from cache:', cacheError)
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
        // แปลงข้อมูลจาก API ให้เข้ากับโครงสร้างของ POISidebar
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

          // ข้อมูลภาพ
          images: buildingDetail.images?.map(img => ({
            url: img.url || img.src || img.image || img,
            alt: img.alt || buildingDetail.name
          })) || [],
          image: buildingDetail.images?.[0]?.url || buildingDetail.image || null,
          
          // ข้อมูลติดต่อ
          ...(buildingDetail.address && { address: buildingDetail.address }),
          ...(buildingDetail.phone && { phone: buildingDetail.phone }),
          ...(buildingDetail.email && { email: buildingDetail.email }),
          ...(buildingDetail.website && { website: buildingDetail.website }),
          
          // ข้อมูลเพิ่มเติม
          ...(buildingDetail.floor && { floor: buildingDetail.floor }),
          ...(buildingDetail.room && { room: buildingDetail.room }),
          ...(buildingDetail.department && { department: buildingDetail.department }),
          ...(buildingDetail.hours && { hours: buildingDetail.hours }),
          
          // ข้อมูลห้องและบุคคลากร (ถ้ามี)
          ...(buildingDetail.rooms && { rooms: buildingDetail.rooms }),
          ...(buildingDetail.departments && { departments: buildingDetail.departments }),
          ...(buildingDetail.persons && { persons: buildingDetail.persons }),
          
          // ข้อมูลอื่นๆ
          _rawData: buildingDetail
        }
        
        setSelectedPOIDetail(normalizedDetail)
        console.log('✅ โหลดข้อมูล building สำเร็จ:', normalizedDetail)
      }
    } catch (error) {
      console.error(`❌ Error loading building detail for ID ${buildingId}:`, error)
      // ไม่ต้องแสดง alert เพราะอาจรบกวนผู้ใช้
    } finally {
      setIsLoadingDetail(false)
    }
  }, [])
 

  // เมื่อเลือก POI (จาก map หรือ sidebar)
  const handleSelectPOI = useCallback(async (poi) => {
    console.log('🔄 Selecting POI:', poi)
    
    // อัปเดต selectedPOI ก่อน
    setSelectedPOI(poi)
    setIsNavigating(false)
    setIsSidebarOpen(true)
    
    // ล้างข้อมูล detail เก่า
    setSelectedPOIDetail(null)
    
    // ถ้า POI มี ID จริงจาก API ให้โหลดข้อมูลละเอียด
    if (poi._id) {
      await handleLoadBuildingDetail(poi._id)
    } else if (poi.id && poi.id.toString().length < 10) {
      // ถ้าเป็น ID ที่ไม่ใช่ timestamp (หมายความว่าอาจเป็น ID จาก API)
      await handleLoadBuildingDetail(poi.id)
    }
  }, [handleLoadBuildingDetail])

  // ฟังก์ชันดึงข้อมูล POI ที่จะส่งไปยัง sidebar
  const getPOIForSidebar = useCallback(() => {
    // ถ้ามีข้อมูลละเอียดจาก API ให้ใช้
    if (selectedPOIDetail) {
      return selectedPOIDetail
    }
    // ถ้าไม่มี ให้ใช้ข้อมูลพื้นฐาน
    return selectedPOI
  }, [selectedPOI, selectedPOIDetail])

  // เมื่อคลิกปุ่มดูรายละเอียดเพิ่มเติม (จากใน sidebar)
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

  // บันทึก POI ใหม่
  const handleSavePOI = useCallback(async (poi) => {
    try {
      const newPOIs = [...pois]
      if (poi.id) {
        const index = newPOIs.findIndex(p => p.id === poi.id)
        if (index !== -1) {
          newPOIs[index] = poi
        }
      } else {
        poi.id = Date.now() + Math.random()
        newPOIs.push(poi)
      }
      
      setPois(newPOIs)
      await localforage.setItem('school-pois', newPOIs)
      setIsCrudOpen(false)
      setEditingPOI(null)
      
      console.log('✅ บันทึก POI สำเร็จ:', poi)
    } catch (error) {
      console.error('❌ Error saving POI:', error)
    }
  }, [pois])

  // ลบ POI
  const handleDeletePOI = useCallback(async (id) => {
    try {
      const newPOIs = pois.filter(poi => poi.id !== id)
      setPois(newPOIs)
      await localforage.setItem('school-pois', newPOIs)
      
      // ถ้ากำลังดูรายละเอียดของ POI ที่ลบ ให้ปิดด้วย
      if (selectedPOI && selectedPOI.id === id) {
        setSelectedPOI(null)
        setSelectedPOIDetail(null)
        setIsSidebarOpen(false)
      }
      
      console.log('✅ ลบ POI สำเร็จ ID:', id)
    } catch (error) {
      console.error('❌ Error deleting POI:', error)
    }
  }, [pois, selectedPOI])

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

  // เมื่อคลิกปุ่มเพิ่ม POI
  const handleAddPOI = useCallback(() => {
    setEditingPOI(null)
    setIsCrudOpen(true)
    setIsSidebarOpen(false)
  }, [])

  // เมื่อคลิกปุ่มแก้ไข POI
  const handleEditPOI = useCallback((poi) => {
    setEditingPOI(poi)
    setIsCrudOpen(true)
    setIsSidebarOpen(false)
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
    <div className="app-container" style={{
      height: '100vh',
      width: '100vw',
      overflow: 'hidden',
      position: 'fixed',
      top: 0,
      left: 0,
      userSelect: 'none',
      WebkitUserSelect: 'none',
      MozUserSelect: 'none',
      msUserSelect: 'none'
    }}>
      {/* Loading Indicator */}
      {isLoading && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          flexDirection: 'column',
          color: 'white'
        }}>
          <div style={{ fontSize: '24px', marginBottom: '20px' }}>
            กำลังโหลดข้อมูล...
          </div>
        </div>
      )}

      <POISidebar 
        pois={pois}
        selectedPOI={getPOIForSidebar()} // ส่งข้อมูลที่ผสมกันระหว่างพื้นฐานและละเอียด
        onSearch={handleSearch}
        onSelectPOI={handleSelectPOI}
        onNavigateToPOI={handleNavigateToPOI}
        onAddPOI={handleAddPOI}
        onEditPOI={handleEditPOI}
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
          selectedPOI={selectedPOI} // ใช้ข้อมูลพื้นฐานสำหรับ map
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
    </div>
  )
}

export default App