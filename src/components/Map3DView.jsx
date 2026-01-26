import React, { useEffect, useRef, useState, useCallback, Suspense } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { 
  MapControls, 
  OrbitControls,
  Text,
  Html
} from '@react-three/drei'
import Building3D from './Building3D'
import Avatar3D from './Avatar3D'
import { calculateRoute, trimRouteFromCurrentPosition, getMockRoute } from '../utils/routing'
import { pois } from '../data/pois'
import { buildings } from '../data/buildings3d'

// Loading Component
const Loader3D = () => {
  return (
    <Html center>
      <div style={{
        background: 'rgba(255, 255, 255, 0.9)',
        padding: '20px',
        borderRadius: '10px',
        textAlign: 'center'
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '4px solid #f3f3f3',
          borderTop: '4px solid #3498db',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          margin: '0 auto 10px'
        }}></div>
        <p style={{ margin: 0, color: '#333' }}>กำลังโหลดแผนที่ 3D...</p>
      </div>
    </Html>
  )
}

// 3D Terrain Component
const Terrain = () => {
  const terrainRef = useRef()
  
  return (
    <mesh 
      ref={terrainRef} 
      rotation={[-Math.PI / 2, 0, 0]} 
      position={[0, -0.1, 0]}
      receiveShadow
    >
      <planeGeometry args={[1000, 1000, 100, 100]} />
      <meshStandardMaterial 
        color="#94a3b8"
        roughness={0.8}
        metalness={0.2}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}

// 3D Grid Component
const Grid3D = () => {
  return (
    <gridHelper 
      args={[1000, 100, 0x4b5563, 0x6b7280]} 
      position={[0, 0, 0]}
      rotation={[0, 0, 0]}
    />
  )
}

// Route Line 3D Component
const RouteLine3D = ({ coordinates, userPosition }) => {
  const lineRef = useRef()
  const [points, setPoints] = useState([])
  
  useEffect(() => {
    if (coordinates && coordinates.length > 1) {
      // แปลงพิกัดเป็น Vector3 สำหรับ Three.js
      const scale = 10000
      const vectors = coordinates.map(coord => {
        const x = (coord[1] - userPosition.lng) * scale
        const z = -(coord[0] - userPosition.lat) * scale
        return new THREE.Vector3(x, 0.5, z)
      })
      
      setPoints(vectors)
    }
  }, [coordinates, userPosition])
  
  if (points.length < 2) return null
  
  return (
    <group>
      {/* เส้นทางหลัก */}
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={points.length}
            array={new Float32Array(points.flatMap(v => [v.x, v.y, v.z]))}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial 
          color="#3b82f6" 
          linewidth={4}
          transparent
          opacity={0.8}
        />
      </line>
      
      {/* จุดตามเส้นทาง */}
      {points.map((point, index) => (
        <mesh key={index} position={point} scale={0.5}>
          <sphereGeometry args={[0.2, 8, 8]} />
          <meshBasicMaterial 
            color="#60a5fa"
            transparent
            opacity={0.3}
          />
        </mesh>
      ))}
    </group>
  )
}

// POI Markers 3D
const POIMarkers3D = ({ pois, selectedPOI, userPosition, onSelect }) => {
  const markerRefs = useRef({})
  
  const handleMarkerClick = (poi) => {
    onSelect(poi)
    
    // เอฟเฟกต์เมื่อคลิก
    if (markerRefs.current[poi.id]) {
      const marker = markerRefs.current[poi.id]
      marker.scale.set(1.5, 1.5, 1.5)
      setTimeout(() => {
        marker.scale.set(1, 1, 1)
      }, 300)
    }
  }
  
  return pois.map(poi => {
    const isSelected = selectedPOI?.id === poi.id
    const scale = 50
    
    // Get POI coordinates from either latitude/longitude or coordinates array
    const poiLat = poi.latitude ?? poi.lat ?? poi.coordinates?.[0]
    const poiLng = poi.longitude ?? poi.lng ?? poi.coordinates?.[1]
    
    // Skip if no valid coordinates
    if (!poiLat || !poiLng) return null
    
    const x = (poiLng - userPosition.lng) * scale
    const z = -(poiLat - userPosition.lat) * scale
    const y = poi.height || 5
    
    return (
      <group 
        key={poi.id}
        position={[x, y, z]}
        onClick={() => handleMarkerClick(poi)}
        ref={ref => markerRefs.current[poi.id] = ref}
      >
        {/* Marker หลัก */}
        <mesh scale={isSelected ? [1.2, 1.2, 1.2] : [1, 1, 1]}>
          <coneGeometry args={[2, 4, 8]} />
          <meshStandardMaterial 
            color={isSelected ? "#ef4444" : "#10b981"}
            emissive={isSelected ? "#ef4444" : "#10b981"}
            emissiveIntensity={0.5}
          />
        </mesh>
        
        {/* วงกลมฐาน */}
        <mesh position={[0, -2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1, 3, 16]} />
          <meshBasicMaterial 
            color={isSelected ? "#ef4444" : "#10b981"}
            transparent
            opacity={0.3}
            side={THREE.DoubleSide}
          />
        </mesh>
        
        {/* ข้อความ (ชื่อ POI) - ใช้ Text จาก drei */}
        {isSelected && (
          <Text
            position={[0, 8, 0]}
            fontSize={1}
            color="#1f2937"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.1}
            outlineColor="#ffffff"
          >
            {poi.name}
          </Text>
        )}
        
        {/* เอฟเฟกต์แสง */}
        <pointLight
          color={isSelected ? "#ef4444" : "#10b981"}
          intensity={0.5}
          distance={10}
        />
      </group>
    )
  })
}

// Camera Controller
const CameraController = ({ userPosition, cameraMode, viewMode, pitch, zoom }) => {
  const { camera } = useThree()
  
  useFrame(() => {
    const scale = 50
    const targetX = (0) * scale
    const targetZ = (0) * scale
    
    if (cameraMode === 'follow') {
      // ติดตามผู้ใช้
      camera.position.x = targetX + Math.sin(Date.now() * 0.0005) * 30
      camera.position.y = 50 + pitch * 0.5
      camera.position.z = targetZ + Math.cos(Date.now() * 0.0005) * 30
      camera.lookAt(targetX, 0, targetZ)
    } else if (cameraMode === 'orbit') {
      // โหมดโคจรรอบผู้ใช้
      const time = Date.now() * 0.001
      const radius = 40 + zoom * 2
      camera.position.x = targetX + Math.sin(time) * radius
      camera.position.y = 30 + pitch
      camera.position.z = targetZ + Math.cos(time) * radius
      camera.lookAt(targetX, 0, targetZ)
    }
  })
  
  return null
}

// Main 3D Map Component
const Map3DView = ({ 
  userPosition, 
  selectedPOI, 
  onRouteCalculated, 
  heading, 
  pitch,
  zoom,
  viewMode,
  cameraMode,
  buildings 
}) => {
  const [routeData, setRouteData] = useState(null)
  const [isCalculating, setIsCalculating] = useState(false)
  const [error, setError] = useState(null)
  
  // คำนวณเส้นทาง
  useEffect(() => {
    if (!userPosition || !selectedPOI) {
      setRouteData(null)
      return
    }
    
    const calculateRouteAsync = async () => {
      setIsCalculating(true)
      setError(null)
      
      try {
        const start = [userPosition.lat, userPosition.lng]
        
        // Get destination coordinates from either latitude/longitude or coordinates array
        const destLat = selectedPOI.latitude ?? selectedPOI.lat ?? selectedPOI.coordinates?.[0]
        const destLng = selectedPOI.longitude ?? selectedPOI.lng ?? selectedPOI.coordinates?.[1]
        
        if (!destLat || !destLng) {
          setError('Invalid destination coordinates')
          return
        }
        
        const end = [destLat, destLng]
        let result
        
        try {
          result = await calculateRoute(start, end)
        } catch (routingError) {
          console.warn('Routing failed, using mock data:', routingError)
          result = getMockRoute(start, end)
        }
        
        setRouteData(result)
        if (onRouteCalculated) {
          onRouteCalculated(result)
        }
      } catch (error) {
        console.error('Route calculation error:', error)
        setError(error.message)
        
        // ใช้ fallback route
        const start = [userPosition.lat, userPosition.lng]
        
        // Get destination coordinates from either latitude/longitude or coordinates array
        const destLat = selectedPOI.latitude ?? selectedPOI.lat ?? selectedPOI.coordinates?.[0]
        const destLng = selectedPOI.longitude ?? selectedPOI.lng ?? selectedPOI.coordinates?.[1]
        
        if (destLat && destLng) {
          const end = [destLat, destLng]
          const fallbackRoute = getMockRoute(start, end)
          setRouteData(fallbackRoute)
          if (onRouteCalculated) {
            onRouteCalculated(fallbackRoute)
          }
        }
      } finally {
        setIsCalculating(false)
      }
    }
    
    calculateRouteAsync()
    
    // อัพเดตเส้นทางเมื่อผู้ใช้เคลื่อนที่
    const interval = setInterval(() => {
      if (routeData && userPosition) {
        const trimmedRoute = trimRouteFromCurrentPosition(
          routeData.coordinates,
          [userPosition.lat, userPosition.lng]
        )
        setRouteData(prev => ({
          ...prev,
          coordinates: trimmedRoute
        }))
      }
    }, 5000) // อัพเดตทุก 5 วินาที
    
    return () => clearInterval(interval)
  }, [userPosition, selectedPOI, onRouteCalculated])
  
  if (!userPosition) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#ecf0f1'
      }}>
        <p>กำลังรอข้อมูลตำแหน่ง...</p>
      </div>
    )
  }
  
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas
        shadows
        camera={{ 
          position: [0, 50, 0], 
          fov: 60,
          near: 0.1,
          far: 2000 
        }}
        style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
      >
        <Suspense fallback={<Loader3D />}>
          {/* Lighting */}
          <ambientLight intensity={0.5} />
          <directionalLight
            position={[10, 20, 10]}
            intensity={1}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <pointLight position={[-10, 10, -10]} intensity={0.5} color="#3b82f6" />
          
          {/* Controls */}
          {cameraMode === 'free' && (
            <OrbitControls 
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              maxPolarAngle={Math.PI / 2}
              minDistance={5}
              maxDistance={200}
            />
          )}
          
          {/* Camera Controller สำหรับโหมดอื่น */}
          {cameraMode !== 'free' && (
            <CameraController 
              userPosition={userPosition}
              cameraMode={cameraMode}
              viewMode={viewMode}
              pitch={pitch}
              zoom={zoom}
            />
          )}
          
          {/* Environment */}
          <Terrain />
          <Grid3D />
          
          {/* อาคาร 3D */}
          {buildings.map(building => (
            <Building3D
              key={building.id}
              building={building}
              userPosition={userPosition}
              isSelected={selectedPOI?.id === building.poiId}
            />
          ))}
          
          {/* POI Markers */}
          <POIMarkers3D 
            pois={pois}
            selectedPOI={selectedPOI}
            userPosition={userPosition}
            onSelect={() => {}} // สามารถเพิ่ม callback ได้
          />
          
          {/* Avatar/User Position */}
          <Avatar3D 
            heading={heading}
            position={[0, 1, 0]}
          />
          
          {/* Route Visualization */}
          {routeData && (
            <RouteLine3D 
              coordinates={routeData.coordinates}
              userPosition={userPosition}
            />
          )}
          
          {/* Sky/Environment Effects */}
          <fog attach="fog" args={['#93c5fd', 50, 300]} />
          
          {/* Loading Indicator สำหรับการคำนวณเส้นทาง */}
          {isCalculating && (
            <mesh position={[0, 20, 0]}>
              <sphereGeometry args={[2, 16, 16]} />
              <meshStandardMaterial 
                color="#f59e0b"
                emissive="#f59e0b"
                emissiveIntensity={0.5}
              />
            </mesh>
          )}
        </Suspense>
      </Canvas>
      
      {/* Error Display */}
      {error && (
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(239, 68, 68, 0.9)',
          color: 'white',
          padding: '10px 20px',
          borderRadius: '8px',
          zIndex: 1000,
          maxWidth: '90%',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.2)'
        }}>
          <p style={{ margin: 0, fontSize: '14px' }}>
            ⚠️ {error}
          </p>
        </div>
      )}
      
      {/* Loading Overlay สำหรับเส้นทาง */}
      {isCalculating && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(0, 0, 0, 0.7)',
          padding: '20px 30px',
          borderRadius: '15px',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          gap: '15px',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          zIndex: 1000
        }}>
          <div style={{
            width: '30px',
            height: '30px',
            border: '3px solid rgba(255, 255, 255, 0.3)',
            borderTop: '3px solid #f59e0b',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
          <div>
            <p style={{ margin: 0, fontWeight: 'bold' }}>กำลังคำนวณเส้นทาง...</p>
            <p style={{ margin: '5px 0 0 0', fontSize: '14px', opacity: 0.8 }}>
              จากตำแหน่งคุณไปยัง {selectedPOI?.name}
            </p>
          </div>
        </div>
      )}
      
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default Map3DView