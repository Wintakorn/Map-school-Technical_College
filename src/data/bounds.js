// ขอบเขตพื้นที่โรงเรียน (LatLngBounds)
// ใช้รูปแบบ: [[lat_min, lng_min], [lat_max, lng_max]]

// ตัวอย่างขอบเขตสำหรับโรงเรียนแห่งหนึ่งในกรุงเทพฯ
export const schoolBounds = [
  [13.734, 100.521], // ตะวันตกเฉียงใต้ (Southwest)
  [13.739, 100.526]  // ตะวันออกเฉียงเหนือ (Northeast)
]

// ขอบเขตย่อย (สำหรับอาคารต่างๆ)
export const buildingBounds = {
  scienceBuilding: [
    [13.7362, 100.5228],
    [13.7372, 100.5236]
  ],
  languageBuilding: [
    [13.7358, 100.5234],
    [13.7368, 100.5242]
  ],
  canteen: [
    [13.7355, 100.5225],
    [13.7363, 100.5233]
  ],
  adminBuilding: [
    [13.7368, 100.5224],
    [13.7375, 100.5232]
  ],
  footballField: [
    [13.7345, 100.5238],
    [13.7357, 100.5250]
  ],
  artBuilding: [
    [13.7365, 100.5237],
    [13.7373, 100.5245]
  ]
}

// ฟังก์ชันตรวจสอบว่าจุดอยู่ภายในขอบเขตโรงเรียนหรือไม่
export function isWithinSchoolBounds(lat, lng) {
  const [[south, west], [north, east]] = schoolBounds
  return lat >= south && lat <= north && lng >= west && lng <= east
}

// ฟังก์ชันตรวจสอบว่าจุดอยู่ภายในอาคารใดอาคารหนึ่งหรือไม่
export function getBuildingAtLocation(lat, lng) {
  for (const [buildingName, bounds] of Object.entries(buildingBounds)) {
    const [[south, west], [north, east]] = bounds
    if (lat >= south && lat <= north && lng >= west && lng <= east) {
      return buildingName
    }
  }
  return null
}

// ฟังก์ชันคำนวณจุดศูนย์กลางของโรงเรียน
export function getSchoolCenter() {
  const [[south, west], [north, east]] = schoolBounds
  const centerLat = (south + north) / 2
  const centerLng = (west + east) / 2
  return [centerLat, centerLng]
}

// ฟังก์ชันคำนวณขนาดพื้นที่โรงเรียน (ตร.กม.)
export function calculateSchoolArea() {
  const [[south, west], [north, east]] = schoolBounds
  const latDiff = north - south
  const lngDiff = east - west
  
  // การแปลงองศาเป็นกิโลเมตร
  const avgLat = (north + south) / 2
  const latToKm = 111.32 // 1 องศา ≈ 111.32 กม.
  const lngToKm = 111.32 * Math.cos(avgLat * Math.PI / 180)
  
  const width = lngDiff * lngToKm
  const height = latDiff * latToKm
  
  return Math.abs(width * height)
}

// ฟังก์ชันสร้างขอบเขตจากจุดศูนย์กลางและรัศมี (เมตร)
export function createBoundsFromCenter(centerLat, centerLng, radiusMeters) {
  // 1 องศา ≈ 111,319.9 เมตร
  const latDelta = radiusMeters / 111319.9
  const lngDelta = radiusMeters / (111319.9 * Math.cos(centerLat * Math.PI / 180))
  
  return [
    [centerLat - latDelta, centerLng - lngDelta],
    [centerLat + latDelta, centerLng + lngDelta]
  ]
}

// ฟังก์ชันขยายขอบเขต (เพิ่ม buffer)
export function expandBounds(bounds, bufferMeters) {
  const [[south, west], [north, east]] = bounds
  
  const latBuffer = bufferMeters / 111319.9
  const lngBuffer = bufferMeters / (111319.9 * Math.cos(((south + north) / 2) * Math.PI / 180))
  
  return [
    [south - latBuffer, west - lngBuffer],
    [north + latBuffer, east + lngBuffer]
  ]
}

// ส่งออกขอบเขตทั้งหมด
export default {
  schoolBounds,
  buildingBounds,
  isWithinSchoolBounds,
  getBuildingAtLocation,
  getSchoolCenter,
  calculateSchoolArea,
  createBoundsFromCenter,
  expandBounds
}