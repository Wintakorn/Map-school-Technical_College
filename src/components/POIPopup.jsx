const POIPopup = ({ poi, onNavigate, onEdit }) => {
  if (!poi) return null
  
  return (
    <div className="poi-popup">
      {poi.image && (
        <img 
          src={poi.image.startsWith('/') ? poi.image : `/images/${poi.image}`} 
          alt={poi.name}
          onError={(e) => {
            e.target.src = '/images/default.jpg'
          }}
        />
      )}
      <h3>{poi.name}</h3>
      <p>{poi.description}</p>
      <div className="poi-coords">
        {poi.lat.toFixed(6)}, {poi.lng.toFixed(6)}
      </div>
      <div className="popup-actions">
        <button 
          className="btn btn-navigate"
          onClick={() => onNavigate(poi)}
        >
          นำทาง
        </button>
        <button 
          className="btn btn-edit"
          onClick={() => onEdit(poi)}
        >
          แก้ไข
        </button>
      </div>
    </div>
  )
}

export default POIPopup