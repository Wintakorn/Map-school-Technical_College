import React, { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Text } from '@react-three/drei'

const Building3D = ({ building, userPosition, isSelected }) => {
  const buildingRef = useRef()
  const [hovered, setHovered] = useState(false)
  
  // คำนวณตำแหน่งจาก lat/lng เป็นตำแหน่ง 3D
  const scale = 50
  const x = (building.coordinates[1] - userPosition.lng) * scale
  const z = -(building.coordinates[0] - userPosition.lat) * scale
  
  useFrame((state) => {
    if (buildingRef.current && (hovered || isSelected)) {
      // เอฟเฟกต์ pulsating
      const time = state.clock.getElapsedTime()
      const pulse = Math.sin(time * 3) * 0.05 + 1
      buildingRef.current.scale.set(pulse, pulse, pulse)
    }
  })
  
  // สร้างสีแบบสุ่มสำหรับอาคาร
  const getBuildingColor = (type) => {
    const colors = {
      'อาคารเรียน': '#3b82f6',
      'อาคารกิจกรรม': '#10b981',
      'โรงอาหาร': '#f59e0b',
      'อาคารบริหาร': '#ef4444',
      'default': '#6b7280'
    }
    return colors[type] || colors.default
  }
  
  const color = getBuildingColor(building.type)
  const height = building.floors * 3 || 10
  
  return (
    <group
      ref={buildingRef}
      position={[x, height / 2, z]}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* โครงสร้างอาคารหลัก */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[building.width || 8, height, building.depth || 8]} />
        <meshStandardMaterial 
          color={color}
          emissive={isSelected ? color : '#000000'}
          emissiveIntensity={isSelected ? 0.3 : 0}
          roughness={0.4}
          metalness={0.1}
          transparent={hovered}
          opacity={hovered ? 0.9 : 1}
        />
      </mesh>
      
      {/* หน้าต่าง */}
      {Array.from({ length: building.floors || 3 }).map((_, floor) => (
        Array.from({ length: 4 }).map((_, windowIndex) => (
          <mesh
            key={`${floor}-${windowIndex}`}
            position={[
              (windowIndex % 2 === 0 ? 4 : -4) * 0.8,
              (floor * 3) - (height / 2) + 1.5,
              (windowIndex < 2 ? 4 : -4) * 0.8
            ]}
            scale={[0.2, 0.5, 0.1]}
          >
            <boxGeometry args={[1, 1, 1]} />
            <meshBasicMaterial color="#60a5fa" />
          </mesh>
        ))
      ))}
      
      {/* หลังคา */}
      <mesh position={[0, height / 2 + 0.5, 0]}>
        <coneGeometry args={[6, 2, 4]} />
        <meshStandardMaterial 
          color="#1f2937"
          roughness={0.8}
        />
      </mesh>
      
      {/* ชื่ออาคาร - ใช้ Text จาก drei */}
      {(hovered || isSelected) && (
        <Text
          position={[0, height / 2 + 3, 0]}
          fontSize={1}
          color="#1f2937"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.1}
          outlineColor="#ffffff"
        >
          {building.name}
        </Text>
      )}
      
      {/* Highlight effect */}
      {(hovered || isSelected) && (
        <mesh position={[0, 0, 0]} scale={[1.1, 1.1, 1.1]}>
          <boxGeometry args={[
            (building.width || 8) + 0.5,
            height + 0.5,
            (building.depth || 8) + 0.5
          ]} />
          <meshBasicMaterial 
            color={color}
            transparent
            opacity={0.1}
            side={THREE.BackSide}
          />
        </mesh>
      )}
      
      {/* เส้นขอบเมื่อเลือก */}
      {isSelected && (
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
          <ringGeometry args={[5, 5.5, 32]} />
          <meshBasicMaterial 
            color={color}
            transparent
            opacity={0.5}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  )
}

export default Building3D