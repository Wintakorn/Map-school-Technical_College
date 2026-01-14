// ข้อมูลอาคาร 3D สำหรับโรงเรียน
export const buildings = [
  {
    id: 1,
    name: "อาคารเรียนหลัก",
    type: "อาคารเรียน",
    coordinates: [13.736717, 100.523186],
    width: 20,
    depth: 30,
    floors: 3,
    height: 15,
    color: "#3b82f6",
    poiId: 1,
    features: ["ห้องเรียน", "ห้องน้ำ", "ลิฟต์"]
  },
  {
    id: 2,
    name: "หอประชุมใหญ่",
    type: "อาคารกิจกรรม",
    coordinates: [13.737500, 100.523500],
    width: 40,
    depth: 30,
    floors: 1,
    height: 10,
    color: "#10b981",
    poiId: 2,
    features: ["เวที", "ที่นั่ง 500 ที่", "ระบบเสียง"]
  },
  {
    id: 3,
    name: "โรงอาหาร",
    type: "โรงอาหาร",
    coordinates: [13.736000, 100.522800],
    width: 25,
    depth: 20,
    floors: 1,
    height: 8,
    color: "#f59e0b",
    poiId: 3,
    features: ["ร้านค้า", "ที่นั่ง", "ครัว"]
  },
  {
    id: 4,
    name: "อาคารวิทยาศาสตร์",
    type: "อาคารเรียน",
    coordinates: [13.737200, 100.524000],
    width: 25,
    depth: 25,
    floors: 4,
    height: 16,
    color: "#8b5cf6",
    poiId: 6,
    features: ["แล็บเคมี", "แล็บฟิสิกส์", "แล็บชีววิทยา"]
  },
  {
    id: 5,
    name: "อาคารดนตรี",
    type: "อาคารกิจกรรม",
    coordinates: [13.735000, 100.523000],
    width: 15,
    depth: 20,
    floors: 2,
    height: 8,
    color: "#ec4899",
    poiId: 8,
    features: ["ห้องซ้อมดนตรี", "ห้องศิลปะ", "เครื่องดนตรี"]
  },
  {
    id: 6,
    name: "อาคารบริหาร",
    type: "อาคารบริหาร",
    coordinates: [13.736200, 100.524200],
    width: 18,
    depth: 22,
    floors: 3,
    height: 12,
    color: "#ef4444",
    poiId: 10,
    features: ["สำนักงาน", "ห้องประชุม", "บริการนักเรียน"]
  }
]

// ฟังก์ชันสำหรับสร้างอาคารแบบสุ่ม (สำหรับทดสอบ)
export const generateRandomBuildings = (count, centerLat, centerLng, radiusKm = 0.1) => {
  const buildings = []
  const types = ["อาคารเรียน", "อาคารกิจกรรม", "โรงอาหาร", "อาคารบริหาร"]
  const colors = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"]
  
  for (let i = 1; i <= count; i++) {
    // สุ่มตำแหน่งภายในรัศมีที่กำหนด
    const angle = Math.random() * Math.PI * 2
    const distance = Math.random() * radiusKm
    
    // แปลงระยะทางเป็นองศา (ประมาณ)
    const lat = centerLat + (distance * Math.cos(angle)) / 111
    const lng = centerLng + (distance * Math.sin(angle)) / (111 * Math.cos(centerLat * Math.PI / 180))
    
    const type = types[Math.floor(Math.random() * types.length)]
    const floors = Math.floor(Math.random() * 4) + 1
    const width = 10 + Math.random() * 20
    const depth = 10 + Math.random() * 20
    
    buildings.push({
      id: 100 + i,
      name: `${type} ${i}`,
      type,
      coordinates: [lat, lng],
      width,
      depth,
      floors,
      height: floors * 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      poiId: 100 + i,
      features: ["ห้องเรียน", "ห้องน้ำ"]
    })
  }
  
  return buildings
}

// ฟังก์ชันสำหรับค้นหาอาคารใกล้เคียง
export const findNearbyBuildings = (position, radiusKm = 0.5) => {
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2)
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)))
  }
  
  return buildings.filter(building => {
    const distance = calculateDistance(
      position.lat, position.lng,
      building.coordinates[0], building.coordinates[1]
    )
    return distance <= radiusKm
  }).sort((a, b) => {
    const distA = calculateDistance(position.lat, position.lng, a.coordinates[0], a.coordinates[1])
    const distB = calculateDistance(position.lat, position.lng, b.coordinates[0], b.coordinates[1])
    return distA - distB
  })
}