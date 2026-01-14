import * as THREE from 'three'

// สร้างพื้นผิวแบบสุ่มสำหรับภูมิประเทศ
export const createTerrainGeometry = (width, height, depth, segments = 100) => {
  const geometry = new THREE.PlaneGeometry(width, depth, segments, segments)
  
  // สุ่มความสูงของ vertices
  const vertices = geometry.attributes.position.array
  for (let i = 0; i < vertices.length; i += 3) {
    // เพิ่มความสูงแบบสุ่มเล็กน้อย
    vertices[i + 2] = (Math.random() - 0.5) * 2
  }
  
  geometry.computeVertexNormals()
  return geometry
}

// สร้างเส้นทาง 3D จากพิกัด
export const createRouteGeometry = (coordinates, userPosition, scale = 10000) => {
  const points = coordinates.map(coord => {
    const x = (coord[1] - userPosition.lng) * scale
    const z = -(coord[0] - userPosition.lat) * scale
    return new THREE.Vector3(x, 0.5, z)
  })
  
  const curve = new THREE.CatmullRomCurve3(points)
  const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(50))
  
  return geometry
}

// สร้างวัตถุข้อความ 3D
export const createTextSprite = (text, options = {}) => {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  
  const fontSize = options.fontSize || 48
  const fontFamily = options.fontFamily || 'Arial'
  const color = options.color || '#ffffff'
  const backgroundColor = options.backgroundColor || 'rgba(0, 0, 0, 0.7)'
  const padding = options.padding || 10
  
  context.font = `bold ${fontSize}px ${fontFamily}`
  const textWidth = context.measureText(text).width
  
  canvas.width = textWidth + padding * 2
  canvas.height = fontSize + padding * 2
  
  // วาดพื้นหลัง
  context.fillStyle = backgroundColor
  context.fillRect(0, 0, canvas.width, canvas.height)
  
  // วาดข้อความ
  context.font = `bold ${fontSize}px ${fontFamily}`
  context.fillStyle = color
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(text, canvas.width / 2, canvas.height / 2)
  
  const texture = new THREE.CanvasTexture(canvas)
  const material = new THREE.SpriteMaterial({ map: texture })
  const sprite = new THREE.Sprite(material)
  
  sprite.scale.set(canvas.width / 100, canvas.height / 100, 1)
  
  return sprite
}

// สร้างอาคาร 3D จากข้อมูล
export const createBuilding = (buildingData, userPosition, scale = 50) => {
  const group = new THREE.Group()
  
  const x = (buildingData.coordinates[1] - userPosition.lng) * scale
  const z = -(buildingData.coordinates[0] - userPosition.lat) * scale
  const height = buildingData.height || buildingData.floors * 4 || 10
  
  group.position.set(x, height / 2, z)
  
  // โครงสร้างหลัก
  const geometry = new THREE.BoxGeometry(
    buildingData.width || 10,
    height,
    buildingData.depth || 10
  )
  
  const material = new THREE.MeshStandardMaterial({
    color: new THREE.Color(buildingData.color || '#3b82f6'),
    roughness: 0.4,
    metalness: 0.1
  })
  
  const mesh = new THREE.Mesh(geometry, material)
  mesh.castShadow = true
  mesh.receiveShadow = true
  group.add(mesh)
  
  // หน้าต่าง
  if (buildingData.floors) {
    for (let floor = 0; floor < buildingData.floors; floor++) {
      for (let i = 0; i < 4; i++) {
        const windowGeometry = new THREE.BoxGeometry(0.2, 0.5, 0.1)
        const windowMaterial = new THREE.MeshBasicMaterial({ color: 0x60a5fa })
        
        const windowMesh = new THREE.Mesh(windowGeometry, windowMaterial)
        
        const posX = (i % 2 === 0 ? 1 : -1) * ((buildingData.width || 10) / 2 - 0.5)
        const posY = (floor * (height / buildingData.floors)) - (height / 2) + 1
        const posZ = (i < 2 ? 1 : -1) * ((buildingData.depth || 10) / 2 - 0.5)
        
        windowMesh.position.set(posX, posY, posZ)
        group.add(windowMesh)
      }
    }
  }
  
  // หลังคา
  const roofGeometry = new THREE.ConeGeometry(
    Math.max(buildingData.width || 10, buildingData.depth || 10) / 2 * 0.8,
    2,
    4
  )
  
  const roofMaterial = new THREE.MeshStandardMaterial({
    color: 0x1f2937,
    roughness: 0.8
  })
  
  const roof = new THREE.Mesh(roofGeometry, roofMaterial)
  roof.position.y = height / 2 + 1
  group.add(roof)
  
  return group
}

// สร้างระบบอนุภาคสำหรับเอฟเฟกต์
export const createParticleSystem = (count = 100, color = 0x60a5fa) => {
  const particles = new THREE.BufferGeometry()
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  
  const colorObj = new THREE.Color(color)
  
  for (let i = 0; i < count * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 10
    positions[i + 1] = Math.random() * 10
    positions[i + 2] = (Math.random() - 0.5) * 10
    
    colors[i] = colorObj.r
    colors[i + 1] = colorObj.g
    colors[i + 2] = colorObj.b
  }
  
  particles.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  particles.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  
  const material = new THREE.PointsMaterial({
    size: 0.1,
    vertexColors: true,
    transparent: true,
    opacity: 0.6
  })
  
  return new THREE.Points(particles, material)
}

// ตรวจสอบการชนกัน (collision detection)
export const checkCollision = (object1, object2) => {
  const box1 = new THREE.Box3().setFromObject(object1)
  const box2 = new THREE.Box3().setFromObject(object2)
  
  return box1.intersectsBox(box2)
}

// แปลงพิกัดโลกเป็นพิกัดหน้าจอ
export const worldToScreen = (position, camera, renderer) => {
  const vector = position.clone()
  vector.project(camera)
  
  vector.x = (vector.x + 1) * renderer.domElement.width / 2
  vector.y = (-vector.y + 1) * renderer.domElement.height / 2
  
  return vector
}

// สร้างเส้นกริด 3D
export const createGrid = (size, divisions, colorCenterLine, colorGrid) => {
  const gridHelper = new THREE.GridHelper(size, divisions, colorCenterLine, colorGrid)
  gridHelper.position.y = 0.01 // เพิ่มเล็กน้อยเพื่อป้องกัน z-fighting
  
  return gridHelper
}

// สร้างเส้นทางนำทางแบบขั้นบันได
export const createStepByStepRoute = (coordinates, userPosition, scale = 10000) => {
  const group = new THREE.Group()
  
  const steps = []
  for (let i = 0; i < coordinates.length - 1; i++) {
    const start = coordinates[i]
    const end = coordinates[i + 1]
    
    const x1 = (start[1] - userPosition.lng) * scale
    const z1 = -(start[0] - userPosition.lat) * scale
    const x2 = (end[1] - userPosition.lng) * scale
    const z2 = -(end[0] - userPosition.lat) * scale
    
    steps.push({
      start: new THREE.Vector3(x1, 0.5, z1),
      end: new THREE.Vector3(x2, 0.5, z2),
      index: i
    })
  }
  
  steps.forEach((step, index) => {
    // เส้นทาง
    const lineGeometry = new THREE.BufferGeometry().setFromPoints([step.start, step.end])
    const lineMaterial = new THREE.LineBasicMaterial({ 
      color: index === 0 ? 0x10b981 : 0x3b82f6,
      linewidth: 3
    })
    const line = new THREE.Line(lineGeometry, lineMaterial)
    group.add(line)
    
    // ตัวเลขขั้นตอน
    const midPoint = step.start.clone().lerp(step.end, 0.5)
    midPoint.y = 1
    
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')
    canvas.width = 64
    canvas.height = 64
    
    context.fillStyle = '#3b82f6'
    context.beginPath()
    context.arc(32, 32, 30, 0, Math.PI * 2)
    context.fill()
    
    context.fillStyle = 'white'
    context.font = 'bold 24px Arial'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillText((index + 1).toString(), 32, 32)
    
    const texture = new THREE.CanvasTexture(canvas)
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture })
    const sprite = new THREE.Sprite(spriteMaterial)
    sprite.position.copy(midPoint)
    sprite.scale.set(2, 2, 1)
    group.add(sprite)
  })
  
  return group
}