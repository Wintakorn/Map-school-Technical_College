import React from 'react'

const Controls3D = ({ 
  onViewModeChange, 
  onCameraModeChange, 
  onZoomChange,
  onPitchChange,
  viewMode,
  cameraMode,
  zoom,
  pitch,
  isMobile 
}) => {
  const viewModes = [
    { id: '3d', label: '3D', icon: '🌐' },
    { id: '2d', label: '2D', icon: '🗺️' }
  ]
  
  const cameraModes = [
    { id: 'follow', label: 'ติดตาม', icon: '👣' },
    { id: 'orbit', label: 'โคจร', icon: '🔄' },
    { id: 'free', label: 'อิสระ', icon: '✋' }
  ]
  
  return (
    <div style={{
      position: 'absolute',
      bottom: isMobile ? '20px' : '30px',
      right: isMobile ? '10px' : '20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
      zIndex: 1000
    }}>
      {/* View Mode Selector */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        borderRadius: '15px',
        padding: '10px',
        display: 'flex',
        gap: '5px',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.3)',
        boxShadow: '0 5px 15px rgba(0, 0, 0, 0.2)'
      }}>
        {viewModes.map(mode => (
          <button
            key={mode.id}
            onClick={() => onViewModeChange(mode.id)}
            style={{
              background: viewMode === mode.id 
                ? 'linear-gradient(135deg, #4f46e5, #7c3aed)' 
                : 'rgba(255, 255, 255, 0.5)',
              border: 'none',
              borderRadius: '10px',
              padding: isMobile ? '8px 12px' : '10px 15px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: viewMode === mode.id ? 'white' : '#1f2937',
              fontWeight: 'bold',
              fontSize: isMobile ? '12px' : '14px',
              transition: 'all 0.3s',
              minWidth: isMobile ? 'auto' : '80px',
              justifyContent: 'center'
            }}
            onMouseOver={e => {
              if (viewMode !== mode.id) {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.8)'
              }
            }}
            onMouseOut={e => {
              if (viewMode !== mode.id) {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.5)'
              }
            }}
          >
            <span style={{ fontSize: '16px' }}>{mode.icon}</span>
            {!isMobile && <span>{mode.label}</span>}
          </button>
        ))}
      </div>
      
      {/* Camera Mode Selector */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        borderRadius: '15px',
        padding: '10px',
        display: 'flex',
        flexDirection: isMobile ? 'column' : 'row',
        gap: '5px',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.3)',
        boxShadow: '0 5px 15px rgba(0, 0, 0, 0.2)'
      }}>
        {cameraModes.map(mode => (
          <button
            key={mode.id}
            onClick={() => onCameraModeChange(mode.id)}
            style={{
              background: cameraMode === mode.id 
                ? 'linear-gradient(135deg, #10b981, #34d399)' 
                : 'rgba(255, 255, 255, 0.5)',
              border: 'none',
              borderRadius: '10px',
              padding: isMobile ? '8px' : '10px 15px',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: isMobile ? 'column' : 'row',
              alignItems: 'center',
              gap: '8px',
              color: cameraMode === mode.id ? 'white' : '#1f2937',
              fontWeight: 'bold',
              fontSize: isMobile ? '10px' : '14px',
              transition: 'all 0.3s',
              flex: 1
            }}
            onMouseOver={e => {
              if (cameraMode !== mode.id) {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.8)'
              }
            }}
            onMouseOut={e => {
              if (cameraMode !== mode.id) {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.5)'
              }
            }}
          >
            <span style={{ fontSize: '16px' }}>{mode.icon}</span>
            {!isMobile && <span>{mode.label}</span>}
          </button>
        ))}
      </div>
      
      {/* Zoom Controls */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        borderRadius: '15px',
        padding: '15px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.3)',
        boxShadow: '0 5px 15px rgba(0, 0, 0, 0.2)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#1f2937' }}>ซูม</span>
          <span style={{ 
            background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
            color: 'white',
            padding: '2px 8px',
            borderRadius: '10px',
            fontSize: '12px',
            fontWeight: 'bold'
          }}>
            {zoom}x
          </span>
        </div>
        <input
          type="range"
          min="10"
          max="30"
          value={zoom}
          onChange={(e) => onZoomChange(parseInt(e.target.value))}
          style={{
            width: '100%',
            height: '8px',
            borderRadius: '4px',
            background: 'linear-gradient(90deg, #e5e7eb 0%, #4f46e5 100%)',
            outline: 'none',
            appearance: 'none'
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#6b7280' }}>
          <span>ใกล้</span>
          <span>ไกล</span>
        </div>
      </div>
      
      {/* Pitch Controls */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        borderRadius: '15px',
        padding: '15px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.3)',
        boxShadow: '0 5px 15px rgba(0, 0, 0, 0.2)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#1f2937' }}>มุมกล้อง</span>
          <span style={{ 
            background: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
            color: 'white',
            padding: '2px 8px',
            borderRadius: '10px',
            fontSize: '12px',
            fontWeight: 'bold'
          }}>
            {pitch}°
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="90"
          value={pitch}
          onChange={(e) => onPitchChange(parseInt(e.target.value))}
          style={{
            width: '100%',
            height: '8px',
            borderRadius: '4px',
            background: 'linear-gradient(90deg, #e5e7eb 0%, #f59e0b 100%)',
            outline: 'none',
            appearance: 'none'
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#6b7280' }}>
          <span>มองจากด้านบน</span>
          <span>มองจากด้านข้าง</span>
        </div>
      </div>
    </div>
  )
}

export default Controls3D