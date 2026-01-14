import { useState, useEffect } from 'react'
import { update_Department } from '../service/api'

const POICrudPanel = ({ poi, onSave, onDelete, onClose }) => {
  const [formData, setFormData] = useState({
    title: '',
    website: '',
    lat: '',
    lng: '',
    image: ''
  })


  useEffect(() => {
    update_Department().then(setFormData).catch(err => console.error(err));
    if (poi) {
      setFormData({
        name: poi.name,
        description: poi.description,
        lat: poi.lat.toString(),
        lng: poi.lng.toString(),
        image: poi.image || ''
      })
    } else {
      setFormData({
        name: '',
        description: '',
        lat: '13.736717',
        lng: '100.523186',
        image: ''
      })
    }
  }, [poi])

  const handleSubmit = (e) => {
    e.preventDefault()
    const newPOI = {
      ...formData,
      lat: parseFloat(formData.lat),
      lng: parseFloat(formData.lng),
      id: poi ? poi.id : null
    }
    onSave(newPOI)
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="crud-panel">
      <div className="crud-header">
        <h2>{poi ? 'แก้ไขอาคาร' : 'เพิ่มอาคารใหม่'}</h2>
        <button className="close-btn" onClick={onClose}>×</button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>ชื่ออาคาร *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            placeholder="เช่น อาคารวิทยาศาสตร์"
          />
        </div>

        <div className="form-group">
          <label>รายละเอียด</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="อธิบายเกี่ยวกับอาคารนี้..."
            rows="3"
          />
        </div>

        <div className="form-group">
          <label>ละติจูด (Latitude) *</label>
          <input
            type="number"
            step="0.000001"
            name="lat"
            value={formData.lat}
            onChange={handleChange}
            required
            placeholder="13.736717"
          />
        </div>

        <div className="form-group">
          <label>ลองจิจูด (Longitude) *</label>
          <input
            type="number"
            step="0.000001"
            name="lng"
            value={formData.lng}
            onChange={handleChange}
            required
            placeholder="100.523186"
          />
        </div>

        <div className="form-group">
          <label>URL รูปภาพ (ไม่บังคับ)</label>
          <input
            type="text"
            name="image"
            value={formData.image}
            onChange={handleChange}
            placeholder="/images/sci.jpg หรือ URL ภาพ"
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-save">
            {poi ? 'อัปเดต' : 'บันทึก'}
          </button>

          {poi && (
            <button
              type="button"
              className="btn btn-delete"
              onClick={() => {
                if (window.confirm('ยืนยันการลบอาคารนี้?')) {
                  onDelete(poi.id)
                  onClose()
                }
              }}
            >
              ลบ
            </button>
          )}

          <button
            type="button"
            className="btn btn-cancel"
            onClick={onClose}
          >
            ยกเลิก
          </button>
        </div>
      </form>
    </div>
  )
}

export default POICrudPanel