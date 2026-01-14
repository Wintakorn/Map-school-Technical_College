// import axios from 'axios'

// // Using OSRM (Open Source Routing Machine) - Free and no API key required
// const OSRM_BASE_URL = 'https://router.project-osrm.org/route/v1'

// export const getRoute = async (start, end) => {
//   try {
//     // Format: [lng, lat]
//     const coordinates = `${start[0]},${start[1]};${end[0]},${end[1]}`
    
//     const response = await axios.get(`${OSRM_BASE_URL}/driving/${coordinates}`, {
//       params: {
//         overview: 'full',
//         geometries: 'geojson',
//         alternatives: false,
//         steps: false
//       }
//     })

//     if (response.data.routes && response.data.routes.length > 0) {
//       const route = response.data.routes[0]
//       return route.geometry.coordinates
//     }
    
//     throw new Error('No route found')
//   } catch (error) {
//     console.error('Routing API error:', error)
    
//     // Fallback: Create a straight line route for demo
//     return [start, end]
//   }
// }

// // Alternative: OpenRouteService (requires API key - sign up for free)
// export const getRouteORS = async (start, end, apiKey) => {
//   try {
//     const response = await axios.post(
//       'https://api.openrouteservice.org/v2/directions/driving-car/geojson',
//       {
//         coordinates: [start, end],
//         instructions: false
//       },
//       {
//         headers: {
//           'Authorization': apiKey,
//           'Content-Type': 'application/json'
//         }
//       }
//     )

//     if (response.data.features && response.data.features.length > 0) {
//       return response.data.features[0].geometry.coordinates
//     }
    
//     throw new Error('No route found')
//   } catch (error) {
//     console.error('OpenRouteService error:', error)
//     return [start, end]
//   }
// }


import axios from 'axios'

// Using Google Maps Directions API (requires API key)
export const getRoute = async (start, end, apiKey) => {
  try {
    // Format: [lng, lat] to {lat, lng}
    const origin = { lat: start[1], lng: start[0] }
    const destination = { lat: end[1], lng: end[0] }
    
    if (apiKey) {
      // Use Google Maps Directions API
      const response = await axios.get(
        `https://maps.googleapis.com/maps/api/directions/json`,
        {
          params: {
            origin: `${origin.lat},${origin.lng}`,
            destination: `${destination.lat},${destination.lng}`,
            mode: 'walking',
            key: apiKey
          }
        }
      )

      if (response.data.routes && response.data.routes.length > 0) {
        const route = response.data.routes[0]
        // Convert polyline points to coordinates
        const path = decodePolyline(route.overview_polyline.points)
        return path.map(point => [point.lng, point.lat])
      }
    }
    
    // Fallback to OSRM if no Google API key
    const OSRM_BASE_URL = 'https://router.project-osrm.org/route/v1'
    const coordinates = `${start[0]},${start[1]};${end[0]},${end[1]}`
    
    const response = await axios.get(`${OSRM_BASE_URL}/driving/${coordinates}`, {
      params: {
        overview: 'full',
        geometries: 'geojson',
        alternatives: false,
        steps: false
      }
    })

    if (response.data.routes && response.data.routes.length > 0) {
      const route = response.data.routes[0]
      return route.geometry.coordinates
    }
    
    throw new Error('No route found')
  } catch (error) {
    console.error('Routing API error:', error)
    // Fallback: Create a straight line route for demo
    return [start, end]
  }
}

// Helper function to decode Google polyline
function decodePolyline(encoded) {
  let points = []
  let index = 0, len = encoded.length
  let lat = 0, lng = 0

  while (index < len) {
    let b, shift = 0, result = 0
    do {
      b = encoded.charCodeAt(index++) - 63
      result |= (b & 0x1f) << shift
      shift += 5
    } while (b >= 0x20)
    let dlat = ((result & 1) ? ~(result >> 1) : (result >> 1))
    lat += dlat

    shift = 0
    result = 0
    do {
      b = encoded.charCodeAt(index++) - 63
      result |= (b & 0x1f) << shift
      shift += 5
    } while (b >= 0x20)
    let dlng = ((result & 1) ? ~(result >> 1) : (result >> 1))
    lng += dlng

    points.push({ lat: lat * 1e-5, lng: lng * 1e-5 })
  }

  return points
}