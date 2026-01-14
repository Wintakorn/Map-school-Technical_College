// export const watchPosition = (onSuccess, onError) => {
//   // ตรวจสอบว่าเบราว์เซอร์รองรับ geolocation หรือไม่
//   if (!navigator.geolocation) {
//     console.warn('Geolocation is not supported by this browser.')
    
//     // ให้ mock position สำหรับการพัฒนา
//     const mockPosition = {
//       coords: {
//         latitude: 15.240951, // มหาวิทยาลัยอุบลราชธานี
//         longitude: 104.843879,
//         heading: 0,
//         accuracy: 50,
//         speed: 0,
//         altitude: null,
//         altitudeAccuracy: null
//       },
//       timestamp: Date.now()
//     }
    
//     console.log('Using mock position for development:', mockPosition.coords)
    
//     // เรียก callback ด้วยข้อมูล mock
//     if (onSuccess) {
//       onSuccess(mockPosition)
//     }
    
//     // Simulate position updates for development
//     const intervalId = setInterval(() => {
//       if (onSuccess) {
//         const updatedMock = {
//           ...mockPosition,
//           coords: {
//             ...mockPosition.coords,
//             latitude: mockPosition.coords.latitude + (Math.random() * 0.0002 - 0.0001), // เปลี่ยนแปลงเล็กน้อย
//             longitude: mockPosition.coords.longitude + (Math.random() * 0.0002 - 0.0001),
//             heading: (mockPosition.coords.heading + Math.random() * 10) % 360
//           },
//           timestamp: Date.now()
//         }
//         console.log('Mock position update:', updatedMock.coords)
//         onSuccess(updatedMock)
//       }
//     }, 3000) // อัปเดตทุก 3 วินาที
    
//     return () => clearInterval(intervalId)
//   }

//   // Configuration สำหรับ geolocation
//   const options = {
//     enableHighAccuracy: true,  // ใช้ GPS ถ้ามี
//     maximumAge: 30000,         // ใช้ตำแหน่งแคชไม่เกิน 30 วินาที
//     timeout: 15000            // รอ 15 วินาที (เพิ่มจาก 10)
//   }

//   console.log('Requesting geolocation with options:', options)

//   const watchId = navigator.geolocation.watchPosition(
//     (position) => {
//       console.log('Geolocation success:', {
//         lat: position.coords.latitude,
//         lng: position.coords.longitude,
//         accuracy: position.coords.accuracy,
//         heading: position.coords.heading
//       })
      
//       if (onSuccess) {
//         onSuccess(position)
//       }
//     },
//     (error) => {
//       console.warn('Geolocation error:', {
//         code: error.code,
//         message: error.message,
//         type: getErrorType(error.code)
//       })
      
//       // ตรวจสอบประเภท error
//       switch (error.code) {
//         case 1: // PERMISSION_DENIED
//           console.error('User denied geolocation permission. Please enable location services.')
//           break
//         case 2: // POSITION_UNAVAILABLE
//           console.error('Position information is unavailable. Check your GPS connection.')
//           break
//         case 3: // TIMEOUT
//           console.error('Geolocation request timed out. Trying fallback...')
//           break
//         default:
//           console.error('Unknown geolocation error:', error)
//       }
      
//       // ให้ fallback mock data
//       const fallbackPosition = {
//         coords: {
//           latitude: 15.240951,
//           longitude: 104.843879,
//           heading: Math.random() * 360,
//           accuracy: 100, // ความแม่นยำต่ำ
//           speed: 0,
//           altitude: null,
//           altitudeAccuracy: null
//         },
//         timestamp: Date.now()
//       }
      
//       console.log('Using fallback position:', fallbackPosition.coords)
      
//       // เรียก callback ด้วยข้อมูล fallback
//       if (onSuccess) {
//         onSuccess(fallbackPosition)
//       }
      
//       // เรียก error callback ถ้ามี
//       if (onError) {
//         onError(error)
//       }
//     },
//     options
//   )

//   console.log('Geolocation watch started with ID:', watchId)

//   // Return cleanup function
//   return () => {
//     console.log('Cleaning up geolocation watch:', watchId)
//     navigator.geolocation.clearWatch(watchId)
//   }
// }

// export const getCurrentPosition = () => {
//   return new Promise((resolve, reject) => {
//     if (!navigator.geolocation) {
//       console.warn('Geolocation is not supported.')
      
//       // Provide mock position
//       resolve({
//         coords: {
//           latitude: 15.240951,
//           longitude: 104.843879,
//           heading: 0,
//           accuracy: 50
//         },
//         timestamp: Date.now()
//       })
//       return
//     }

//     const options = {
//       enableHighAccuracy: false, // ใช้ความแม่นยำต่ำกว่าจะเร็ว
//       maximumAge: 60000,         // ยอมรับตำแหน่งแคชได้ถึง 1 นาที
//       timeout: 10000            // timeout 10 วินาที
//     }

//     console.log('Getting current position with options:', options)

//     navigator.geolocation.getCurrentPosition(
//       (position) => {
//         console.log('Current position success:', position.coords)
//         resolve(position)
//       },
//       (error) => {
//         console.warn('Current position error:', error)
        
//         // ให้ fallback data
//         resolve({
//           coords: {
//             latitude: 15.240951,
//             longitude: 104.843879,
//             heading: 0,
//             accuracy: 100
//           },
//           timestamp: Date.now()
//         })
//       },
//       options
//     )
//   })
// }

// // Helper function เพื่อตรวจสอบประเภท error
// function getErrorType(code) {
//   switch (code) {
//     case 1: return 'PERMISSION_DENIED'
//     case 2: return 'POSITION_UNAVAILABLE'
//     case 3: return 'TIMEOUT'
//     default: return 'UNKNOWN_ERROR'
//   }
// }

// // ฟังก์ชันเช็คสถานะ geolocation
// export const checkGeolocationSupport = () => {
//   const supported = 'geolocation' in navigator
//   const permission = navigator.permissions?.query?.({ name: 'geolocation' })
  
//   return {
//     supported,
//     permissionStatus: permission ? 'Checking...' : 'Not available'
//   }
// }

// // ฟังก์ชันขอ permission
// export const requestGeolocationPermission = () => {
//   return new Promise((resolve, reject) => {
//     if (!navigator.geolocation) {
//       reject(new Error('Geolocation not supported'))
//       return
//     }
    
//     navigator.geolocation.getCurrentPosition(
//       () => resolve('granted'),
//       (error) => {
//         if (error.code === 1) {
//           resolve('denied')
//         } else {
//           resolve('unavailable')
//         }
//       },
//       { enableHighAccuracy: false, timeout: 5000, maximumAge: 0 }
//     )
//   })
// }


/**
 * ติดตามตำแหน่ง GPS ของผู้ใช้แบบ real-time
 */
let watchId = null
let mockInterval = null

export const watchPosition = (onPositionUpdate, onHeadingUpdate) => {
  console.log('Starting geolocation watch...')
  
  // ถ้ามีการ watch อยู่แล้ว ให้ clear ก่อน
  if (watchId !== null) {
    navigator.geolocation.clearWatch(watchId)
    watchId = null
  }
  
  if (mockInterval !== null) {
    clearInterval(mockInterval)
    mockInterval = null
  }

  // ตรวจสอบว่าเบราว์เซอร์รองรับ geolocation
  if (!navigator.geolocation) {
    console.warn('Geolocation is not supported by this browser.')
    
    // ใช้ตำแหน่งจำลองสำหรับ development
    const mockPosition = {
      latitude: 13.736717,
      longitude: 100.523186,
      accuracy: 10
    }
    
    // ส่งตำแหน่งเริ่มต้น
    if (onPositionUpdate) {
      onPositionUpdate(mockPosition)
    }
    
    // อัปเดตตำแหน่งจำลองทุก 3 วินาที
    mockInterval = setInterval(() => {
      if (onPositionUpdate) {
        const newPos = {
          latitude: mockPosition.latitude + (Math.random() - 0.5) * 0.0001,
          longitude: mockPosition.longitude + (Math.random() - 0.5) * 0.0001,
          accuracy: 10
        }
        onPositionUpdate(newPos)
      }
    }, 3000)
    
    return () => {
      if (mockInterval !== null) {
        clearInterval(mockInterval)
        mockInterval = null
      }
    }
  }

  // เริ่มติดตามตำแหน่งจริง
  const options = {
    enableHighAccuracy: true,
    maximumAge: 10000,  // เพิ่ม maximumAge เพื่อลดการเรียกซ้ำ
    timeout: 15000
  }

  watchId = navigator.geolocation.watchPosition(
    (position) => {
      console.log('Geolocation update:', {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy
      })
      
      if (onPositionUpdate && position.coords) {
        onPositionUpdate({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          speed: position.coords.speed || 0,
          heading: position.coords.heading || 0
        })
      }
    },
    (error) => {
      console.error('Error watching position:', error)
      
      // ใช้ตำแหน่งทดลองถ้า GPS ล้มเหลว
      const fallbackPosition = {
        latitude: 13.736717,
        longitude: 100.523186,
        accuracy: 100
      }
      
      if (onPositionUpdate) {
        onPositionUpdate(fallbackPosition)
      }
    },
    options
  )

  console.log('Geolocation watch started with ID:', watchId)

  // ส่งคืนฟังก์ชันสำหรับหยุดการติดตาม
  return () => {
    console.log('Cleaning up geolocation watch:', watchId)
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId)
      watchId = null
    }
  }
}

/**
 * รับตำแหน่งปัจจุบันครั้งเดียว
 */
export const getCurrentPosition = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'))
      return
    }

    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    })
  })
}