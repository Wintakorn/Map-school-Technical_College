// คำนวณระยะทางระหว่างสองจุด (Haversine formula)
export function calculateDistance(point1, point2) {
  const [lat1, lon1] = point1
  const [lat2, lon2] = point2
  
  const R = 6371e3 // รัศมีโลกเป็นเมตร
  const φ1 = lat1 * Math.PI / 180
  const φ2 = lat2 * Math.PI / 180
  const Δφ = (lat2 - lat1) * Math.PI / 180
  const Δλ = (lon2 - lon1) * Math.PI / 180

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return R * c // ระยะทางเป็นเมตร
}

// คำนวณ bearing (ทิศทาง) จากจุดหนึ่งไปอีกจุด
export function calculateBearing(point1, point2) {
  const [lat1, lon1] = point1
  const [lat2, lon2] = point2
  
  const φ1 = lat1 * Math.PI / 180
  const φ2 = lat2 * Math.PI / 180
  const λ1 = lon1 * Math.PI / 180
  const λ2 = lon2 * Math.PI / 180

  const y = Math.sin(λ2 - λ1) * Math.cos(φ2)
  const x = Math.cos(φ1) * Math.sin(φ2) -
            Math.sin(φ1) * Math.cos(φ2) * Math.cos(λ2 - λ1)
  
  let θ = Math.atan2(y, x)
  θ = θ * 180 / Math.PI
  return (θ + 360) % 360 // ปรับค่าให้อยู่ระหว่าง 0-360 องศา
}

// ตรวจสอบว่าจุดอยู่ภายในขอบเขตหรือไม่
export function isWithinBounds(point, bounds) {
  const [lat, lng] = point
  const [[south, west], [north, east]] = bounds
  
  return lat >= south && lat <= north && lng >= west && lng <= east
}

// Interpolate ระหว่างสองตำแหน่งสำหรับ animation
export function interpolatePosition(start, end, progress) {
  const [lat1, lng1] = start
  const [lat2, lng2] = end
  
  const lat = lat1 + (lat2 - lat1) * progress
  const lng = lng1 + (lng2 - lng1) * progress
  
  return [lat, lng]
}

// คำนวณจุดกึ่งกลางระหว่างหลายๆ จุด
export function calculateCentroid(points) {
  if (points.length === 0) return null
  
  let sumLat = 0
  let sumLng = 0
  
  for (const point of points) {
    sumLat += point[0]
    sumLng += point[1]
  }
  
  return [sumLat / points.length, sumLng / points.length]
}

// แปลงเมตรเป็นระยะทางที่อ่านง่าย
export function formatDistance(meters) {
  if (meters < 1000) {
    return `${Math.round(meters)} เมตร`
  } else {
    return `${(meters / 1000).toFixed(1)} กม.`
  }
}

// แปลงวินาทีเป็นเวลาแบบอ่านง่าย
export function formatTime(seconds) {
  if (seconds < 60) {
    return `${Math.round(seconds)} วินาที`
  } else if (seconds < 3600) {
    return `${Math.round(seconds / 60)} นาที`
  } else {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.round((seconds % 3600) / 60)
    return `${hours} ชม. ${minutes} นาที`
  }
}

// คำนวณพื้นที่จากขอบเขต
export function calculateArea(bounds) {
  const [[south, west], [north, east]] = bounds
  
  // การคำนวณพื้นที่แบบง่าย (ไม่แม่นยำมาก แต่พอใช้ได้สำหรับพื้นที่เล็กๆ)
  const latDiff = north - south
  const lngDiff = east - west
  
  // 1 องศา ≈ 111 กม. ที่เส้นศูนย์สูตร
  const avgLat = (north + south) / 2
  const latToKm = 111.32
  const lngToKm = 111.32 * Math.cos(avgLat * Math.PI / 180)
  
  const width = lngDiff * lngToKm
  const height = latDiff * latToKm
  
  return Math.abs(width * height) // ตารางกิโลเมตร
}

// สุ่มจุดภายในขอบเขต (สำหรับทดสอบ)
export function getRandomPointInBounds(bounds) {
  const [[south, west], [north, east]] = bounds
  
  const lat = south + Math.random() * (north - south)
  const lng = west + Math.random() * (east - west)
  
  return [lat, lng]
}