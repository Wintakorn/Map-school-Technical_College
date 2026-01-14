// import { MAPBOX_TOKEN } from './mapConfig';

// /**
//  * ดึงเส้นทางจาก Mapbox Directions API
//  * @param {Array} start - พิกัดเริ่มต้น [lng, lat]
//  * @param {Array} end - พิกัดปลายทาง [lng, lat]
//  * @returns {Promise} - GeoJSON ของเส้นทาง
//  */
// export const getRoute = async (start, end) => {
//   const url = `https://api.mapbox.com/directions/v5/mapbox/walking/${start[0]},${start[1]};${end[0]},${end[1]}?geometries=geojson&access_token=${MAPBOX_TOKEN}`;
  
//   try {
//     const response = await fetch(url);
//     const data = await response.json();
    
//     if (data.routes && data.routes.length > 0) {
//       const route = data.routes[0];
//       return {
//         type: 'Feature',
//         properties: {
//           distance: route.distance, // ระยะทางเป็นเมตร
//           duration: route.duration, // เวลาเป็นวินาที
//         },
//         geometry: route.geometry
//       };
//     } else {
//       throw new Error('ไม่พบเส้นทาง');
//     }
//   } catch (error) {
//     console.error('Error fetching route:', error);
//     throw error;
//   }
// };

// /**
//  * คำนวณระยะทางระหว่างสองจุด (Haversine Formula)
//  * @param {Array} coord1 - [lng, lat]
//  * @param {Array} coord2 - [lng, lat]
//  * @returns {number} - ระยะทางเป็นเมตร
//  */
// export const calculateDistance = (coord1, coord2) => {
//   const R = 6371e3; // รัศมีโลกเป็นเมตร
//   const φ1 = coord1[1] * Math.PI / 180;
//   const φ2 = coord2[1] * Math.PI / 180;
//   const Δφ = (coord2[1] - coord1[1]) * Math.PI / 180;
//   const Δλ = (coord2[0] - coord1[0]) * Math.PI / 180;

//   const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
//     Math.cos(φ1) * Math.cos(φ2) *
//     Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
//   const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

//   return R * c;
// };

// /**
//  * แปลงระยะทางเป็นข้อความ
//  */
// export const formatDistance = (meters) => {
//   if (meters < 1000) {
//     return `${Math.round(meters)} ม.`;
//   } else {
//     return `${(meters / 1000).toFixed(1)} กม.`;
//   }
// };

// /**
//  * แปลงเวลาเป็นข้อความ
//  */
// export const formatDuration = (seconds) => {
//   const minutes = Math.ceil(seconds / 60);
//   if (minutes < 60) {
//     return `${minutes} นาที`;
//   } else {
//     const hours = Math.floor(minutes / 60);
//     const mins = minutes % 60;
//     return `${hours} ชม. ${mins} นาที`;
//   }
// };