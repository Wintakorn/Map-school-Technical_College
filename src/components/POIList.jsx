import React, { useState, useMemo } from 'react'

const POIList = ({ pois, onSelect, selectedPOI, userPosition, onClearRoute, isLoading, error }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('all')

  // คำนวณระยะทาง (ถ้ามีตำแหน่งผู้ใช้)
  const poisWithDistance = useMemo(() => {
    if (!userPosition) return pois.map(poi => ({ ...poi, distance: null }))

    const calculateDistance = (lat1, lon1, lat2, lon2) => {
      const R = 6371 // รัศมีโลกใน km
      const dLat = (lat2 - lat1) * Math.PI / 180
      const dLon = (lon2 - lon1) * Math.PI / 180
      const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2)
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
      return R * c
    }

    return pois.map(poi => {
      const poiLat = poi.latitude ?? poi.lat
      const poiLng = poi.longitude ?? poi.lng
      
      // Skip POIs without valid coordinates
      if (poiLat === undefined || poiLng === undefined || isNaN(poiLat) || isNaN(poiLng)) {
        return { ...poi, distance: null }
      }
      
      return {
        ...poi,
        distance: calculateDistance(
          userPosition[0],
          userPosition[1],
          poiLat,
          poiLng
        )
      }
    })
  }, [pois, userPosition])

  // กรองและค้นหา POI
  const filteredPOIs = useMemo(() => {
    return poisWithDistance.filter(poi => {
      const matchesSearch = poi.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          poi.description.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesType = filterType === 'all' || poi.type === filterType
      return matchesSearch && matchesType
    }).sort((a, b) => {
      // เรียงตามระยะทาง (ถ้ามี)
      if (a.distance !== null && b.distance !== null) {
        return a.distance - b.distance
      }
      return 0
    })
  }, [poisWithDistance, searchTerm, filterType])

  // ประเภทที่มีอยู่
  const availableTypes = useMemo(() => {
    const types = new Set(pois.map(poi => poi.type))
    return ['all', ...Array.from(types)]
  }, [pois])

  const handlePOIClick = (poi) => {
    onSelect(poi)
  }

  const handleClearSearch = () => {
    setSearchTerm('')
  }

  return (
    <div style={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    }}>
      {/* Header */}
      <div style={{
        padding: '20px',
        backgroundColor: '#2c3e50',
        color: 'white',
        flexShrink: 0
      }}>
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold' }}>🗺️ ระบบนำทางโรงเรียน</h1>
        <p style={{ margin: '5px 0 0 0', fontSize: '14px', opacity: 0.9 }}>
          คลิกเลือกจุดหมายเพื่อคำนวณเส้นทาง
        </p>
      </div>

      {/* Status/Error display */}
      {error && (
        <div style={{
          padding: '10px 20px',
          backgroundColor: '#ffeaa7',
          color: '#d63031',
          fontSize: '14px',
          borderBottom: '1px solid #fab1a0'
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* Controls */}
      <div style={{
        padding: '15px 20px',
        backgroundColor: '#f8f9fa',
        borderBottom: '1px solid #dee2e6',
        flexShrink: 0
      }}>
        {/* Search input */}
        <div style={{ position: 'relative', marginBottom: '15px' }}>
          <input
            type="text"
            placeholder="ค้นหาชื่ออาคารหรือสถานที่..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 40px 12px 15px',
              borderRadius: '25px',
              border: '2px solid #dfe6e9',
              fontSize: '16px',
              outline: 'none',
              transition: 'border-color 0.3s'
            }}
            onFocus={(e) => e.target.style.borderColor = '#3498db'}
            onBlur={(e) => e.target.style.borderColor = '#dfe6e9'}
          />
          {searchTerm && (
            <button
              onClick={handleClearSearch}
              style={{
                position: 'absolute',
                right: '15px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: '#636e72',
                cursor: 'pointer',
                fontSize: '20px',
                padding: '0'
              }}
            >
              ×
            </button>
          )}
          <span style={{
            position: 'absolute',
            left: '15px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: '#636e72'
          }}>
            🔍
          </span>
        </div>

        {/* Filter by type */}
        <div style={{ marginBottom: '10px' }}>
          <label style={{
            display: 'block',
            marginBottom: '5px',
            fontSize: '14px',
            color: '#2d3436',
            fontWeight: 'bold'
          }}>
            ประเภท:
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
            {availableTypes.map(type => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '15px',
                  border: 'none',
                  background: filterType === type ? '#3498db' : '#dfe6e9',
                  color: filterType === type ? 'white' : '#2d3436',
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'all 0.3s'
                }}
              >
                {type === 'all' ? 'ทั้งหมด' : type}
              </button>
            ))}
          </div>
        </div>

        {/* Clear route button */}
        {selectedPOI && (
          <button
            onClick={onClearRoute}
            style={{
              width: '100%',
              padding: '10px',
              backgroundColor: '#e74c3c',
              color: 'white',
              border: 'none',
              borderRadius: '25px',
              fontSize: '16px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'background-color 0.3s',
              marginTop: '10px'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#c0392b'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#e74c3c'}
          >
            <span>🗑️</span>
            ล้างเส้นทางที่เลือก
          </button>
        )}
      </div>

      {/* POI List */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '10px 0'
      }}>
        {isLoading ? (
          <div style={{
            padding: '40px 20px',
            textAlign: 'center',
            color: '#636e72'
          }}>
            <div className="spinner" style={{
              width: '40px',
              height: '40px',
              border: '4px solid #f3f3f3',
              borderTop: '4px solid #3498db',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 20px'
            }}></div>
            กำลังโหลดสถานที่...
          </div>
        ) : filteredPOIs.length === 0 ? (
          <div style={{
            padding: '40px 20px',
            textAlign: 'center',
            color: '#636e72'
          }}>
            <p style={{ fontSize: '18px', marginBottom: '10px' }}>ไม่พบสถานที่</p>
            <p style={{ fontSize: '14px' }}>ลองค้นหาด้วยคำอื่นหรือเปลี่ยนประเภท</p>
          </div>
        ) : (
          filteredPOIs.map(poi => (
            <div
              key={poi.id}
              onClick={() => handlePOIClick(poi)}
              style={{
                padding: '15px 20px',
                borderBottom: '1px solid #dfe6e9',
                backgroundColor: selectedPOI?.id === poi.id ? '#e3f2fd' : 'white',
                cursor: 'pointer',
                transition: 'background-color 0.2s',
                position: 'relative'
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = selectedPOI?.id === poi.id ? '#e3f2fd' : '#f8f9fa'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = selectedPOI?.id === poi.id ? '#e3f2fd' : 'white'}
            >
              <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between'
              }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{
                    margin: '0 0 5px 0',
                    fontSize: '18px',
                    color: '#2c3e50'
                  }}>
                    {poi.name}
                    {selectedPOI?.id === poi.id && (
                      <span style={{
                        marginLeft: '10px',
                        fontSize: '12px',
                        backgroundColor: '#3498db',
                        color: 'white',
                        padding: '2px 8px',
                        borderRadius: '10px'
                      }}>
                        จุดหมายปัจจุบัน
                      </span>
                    )}
                  </h3>
                  <p style={{
                    margin: '0 0 8px 0',
                    fontSize: '14px',
                    color: '#636e72',
                    lineHeight: '1.4'
                  }}>
                    {poi.description}
                  </p>
                  <div style={{
                    display: 'flex',
                    gap: '15px',
                    fontSize: '13px',
                    color: '#7f8c8d'
                  }}>
                    <span>🏷️ {poi.type}</span>
                    {poi.distance !== null && (
                      <span>📏 {poi.distance.toFixed(2)} กม.</span>
                    )}
                  </div>
                </div>
                
                {/* Action button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handlePOIClick(poi)
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#3498db',
                    cursor: 'pointer',
                    fontSize: '24px',
                    padding: '5px',
                    marginLeft: '10px',
                    flexShrink: 0
                  }}
                  title="เลือกเป็นจุดหมาย"
                >
                  {selectedPOI?.id === poi.id ? '📍' : '🔍'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div style={{
        padding: '15px 20px',
        backgroundColor: '#f8f9fa',
        borderTop: '1px solid #dee2e6',
        fontSize: '12px',
        color: '#636e72',
        flexShrink: 0
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <strong>สถานที่ทั้งหมด:</strong> {filteredPOIs.length}/{pois.length}
          </div>
          <div>
            {userPosition ? (
              <span style={{ color: '#27ae60' }}>📍 ตำแหน่งออนไลน์</span>
            ) : (
              <span style={{ color: '#e74c3c' }}>📡 รอข้อมูลตำแหน่ง</span>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @media (max-width: 768px) {
          div[style*="padding: 20px"] h1 {
            font-size: 20px;
          }
        }
      `}</style>
    </div>
  )
}

export default POIList