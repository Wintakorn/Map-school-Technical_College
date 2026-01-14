// ตั้งค่า Mapbox Token และ Configuration

// ⚠️ สำคัญ: ต้องสร้าง Token ที่ https://account.mapbox.com/
// 1. สมัครบัญชี Mapbox (ฟรี)
// 2. ไปที่ Access Tokens
// 3. สร้าง Token ใหม่หรือใช้ Default Public Token
// 4. นำมาใส่ที่ MAPBOX_TOKEN ด้านล่าง

export const MAPBOX_TOKEN = 'pk.eyJ1IjoieW91cl91c2VybmFtZSIsImEiOiJ5b3VyX3Rva2VuIn0.example';
// ⬆️ แทนที่ด้วย Token จริงของคุณ

// ตั้งค่าเริ่มต้นของแผนที่
export const mapConfig = {
  style: 'mapbox://styles/mapbox/streets-v12', // สไตล์แผนที่
  center: [100.5231, 13.7465], // [lng, lat] จุดกึ่งกลางโรงเรียน
  zoom: 17, // ระดับซูม (17 เหมาะสำหรับมองอาคาร)
  pitch: 45, // มุมเอียงแผนที่ (0-60)
  bearing: 0, // ทิศทางหมุนแผนที่
  minZoom: 15, // ซูมเข้าสุด
  maxZoom: 20 // ซูมออกสุด
};

// ตั้งค่า Geolocation
export const geoConfig = {
  enableHighAccuracy: true, // ใช้ GPS ความแม่นยำสูง
  timeout: 5000, // Timeout 5 วินาที
  maximumAge: 0 // ไม่ใช้ข้อมูลเก่า
};

// สไตล์เส้นทางนำทาง
export const routeStyle = {
  id: 'route',
  type: 'line',
  source: 'route',
  layout: {
    'line-join': 'round',
    'line-cap': 'round'
  },
  paint: {
    'line-color': '#3b82f6', // สีฟ้า
    'line-width': 8,
    'line-opacity': 0.8
  }
};

// สไตล์เส้นขอบเส้นทาง (outline)
export const routeOutlineStyle = {
  id: 'route-outline',
  type: 'line',
  source: 'route',
  layout: {
    'line-join': 'round',
    'line-cap': 'round'
  },
  paint: {
    'line-color': '#1e40af',
    'line-width': 12,
    'line-opacity': 0.4
  }
};

// สไตล์ Marker สำหรับ POI
export const poiMarkerStyle = {
  color: '#ef4444', // สีแดง
  scale: 1.2
};