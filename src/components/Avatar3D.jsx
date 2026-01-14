import React, { useRef, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Text } from '@react-three/drei'

const Avatar3D = ({ heading, position = [0, 0, 0] }) => {
  const avatarRef = useRef()
  const arrowRef = useRef()
  const [rotation, setRotation] = useState(0)
  const [bounce, setBounce] = useState(0)
  
  // อัพเดตการหมุนตามเข็มทิศ
  useEffect(() => {
    if (heading !== null) {
      setRotation((heading * Math.PI) / 180)
    }
  }, [heading])
  
  // Animation loop
  useFrame((state) => {
    const time = state.clock.getElapsedTime()
    
    // Bouncing animation
    setBounce(Math.sin(time * 2) * 0.1)
    
    if (avatarRef.current) {
      avatarRef.current.position.y = position[1] + bounce
      
      // หมุนตามเข็มทิศ
      if (arrowRef.current) {
        arrowRef.current.rotation.y = rotation
      }
    }
  })
  
  return (
    <group ref={avatarRef} position={position}>
      {/* ตัวละครหลัก */}
      <mesh castShadow position={[0, 0.5, 0]}>
        <capsuleGeometry args={[0.3, 1, 8, 16]} />
        <meshStandardMaterial 
          color="#4f46e5"
          emissive="#4f46e5"
          emissiveIntensity={0.2}
          roughness={0.3}
          metalness={0.7}
        />
      </mesh>
      
      {/* ลูกศรบอกทิศทาง */}
      <mesh ref={arrowRef} position={[0, 2, 0]}>
        <coneGeometry args={[0.2, 0.8, 8]} />
        <meshStandardMaterial 
          color="#ef4444"
          emissive="#ef4444"
          emissiveIntensity={0.5}
        />
      </mesh>
      
      {/* วงแหวนพลังงาน */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
        <ringGeometry args={[0.8, 1, 32]} />
        <meshBasicMaterial 
          color="#60a5fa"
          transparent
          opacity={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* ข้อความ "คุณ" - ใช้ Text จาก drei */}
      <Text
        position={[0, 2.5, 0]}
        fontSize={0.5}
        color="#1f2937"
        anchorX="center"
        anchorY="middle"
      >
        คุณ
      </Text>
      
      {/* Particle effects */}
      <points>
        <sphereGeometry args={[1, 8, 8]} />
        <pointsMaterial 
          size={0.05}
          sizeAttenuation={true}
          color="#60a5fa"
          transparent
          opacity={0.5}
        />
      </points>
      
      {/* Light from avatar */}
      <pointLight
        position={[0, 1, 0]}
        color="#60a5fa"
        intensity={0.5}
        distance={5}
      />
    </group>
  )
}

export default Avatar3D