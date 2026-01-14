import React, { useState } from 'react'
import clsx from 'clsx'

function PopupDetail({ poi, onStartNavigation, onClose }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % (poi.images?.length || 1))
  }

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + (poi.images?.length || 1)) % (poi.images?.length || 1))
  }

  const formatHours = (hours) => {
    if (!hours || hours.length === 0) return 'ไม่ระบุเวลา'
    return hours.map(h => `${h.day}: ${h.open} - ${h.close}`).join('\n')
  }

  return (
    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-hidden">
      {/* Header */}
      <div className="relative">
        {/* Image Carousel */}
        <div className="relative h-48 bg-gradient-to-r from-blue-400 to-purple-500">
          {poi.images && poi.images.length > 0 ? (
            <>
              <img
                src={poi.images[currentImageIndex]}
                alt={poi.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null
                  e.target.src = `https://via.placeholder.com/400x200/667eea/ffffff?text=${encodeURIComponent(poi.name)}`
                }}
              />
              {poi.images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-2 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-white bg-opacity-80 rounded-full flex items-center justify-center hover:bg-opacity-100 transition"
                  >
                    <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-white bg-opacity-80 rounded-full flex items-center justify-center hover:bg-opacity-100 transition"
                  >
                    <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                  <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex gap-1">
                    {poi.images.map((_, idx) => (
                      <div
                        key={idx}
                        className={`w-2 h-2 rounded-full ${idx === currentImageIndex ? 'bg-white' : 'bg-white bg-opacity-50'}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white">
              <span className="text-4xl">🏫</span>
            </div>
          )}
          
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 bg-white bg-opacity-80 rounded-full flex items-center justify-center hover:bg-opacity-100 transition"
          >
            <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Title */}
        <div className="px-6 pt-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{poi.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className={`px-2 py-1 rounded text-xs font-medium text-white
                  ${poi.type === 'building' ? 'bg-blue-500' : ''}
                  ${poi.type === 'facility' ? 'bg-green-500' : ''}
                  ${poi.type === 'office' ? 'bg-purple-500' : ''}
                  ${poi.type === 'sport' ? 'bg-orange-500' : ''}
                `}>
                  {poi.type === 'building' ? '🏫 อาคารเรียน' :
                   poi.type === 'facility' ? '🛒 สิ่งอำนวยความสะดวก' :
                   poi.type === 'office' ? '🏢 สำนักงาน' : '⚽ สนามกีฬา'}
                </span>
                {poi.openNow && (
                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">
                    เปิดให้บริการ
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-4 space-y-4 overflow-y-auto max-h-[calc(90vh-16rem)]">
        {/* Description */}
        <div>
          <h3 className="font-medium text-gray-700 mb-2">รายละเอียด</h3>
          <p className="text-gray-600">{poi.description}</p>
        </div>

        {/* Hours */}
        {poi.hours && (
          <div>
            <h3 className="font-medium text-gray-700 mb-2">เวลาเปิด-ปิด</h3>
            <div className="bg-gray-50 rounded-lg p-3">
              <pre className="text-sm text-gray-600 whitespace-pre-wrap font-sans">
                {formatHours(poi.hours)}
              </pre>
            </div>
          </div>
        )}

        {/* Tags */}
        {poi.tags && poi.tags.length > 0 && (
          <div>
            <h3 className="font-medium text-gray-700 mb-2">แท็ก</h3>
            <div className="flex flex-wrap gap-2">
              {poi.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Facilities */}
        {poi.facilities && poi.facilities.length > 0 && (
          <div>
            <h3 className="font-medium text-gray-700 mb-2">สิ่งอำนวยความสะดวก</h3>
            <div className="grid grid-cols-2 gap-2">
              {poi.facilities.map((facility, index) => (
                <div key={index} className="flex items-center gap-2 text-gray-600">
                  <span className="text-lg">{facility.icon}</span>
                  <span className="text-sm">{facility.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Contact */}
        {poi.contact && (
          <div>
            <h3 className="font-medium text-gray-700 mb-2">ติดต่อ</h3>
            <div className="space-y-1 text-sm text-gray-600">
              {poi.contact.phone && (
                <div className="flex items-center gap-2">
                  <span>📞</span>
                  <span>{poi.contact.phone}</span>
                </div>
              )}
              {poi.contact.email && (
                <div className="flex items-center gap-2">
                  <span>✉️</span>
                  <span>{poi.contact.email}</span>
                </div>
              )}
              {poi.contact.website && (
                <div className="flex items-center gap-2">
                  <span>🌐</span>
                  <a
                    href={poi.contact.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    เว็บไซต์
                  </a>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="px-6 py-4 border-t">
        <button
          onClick={() => {
            onStartNavigation(poi)
            onClose()
          }}
          className="w-full py-3 bg-primary text-white rounded-lg font-medium hover:bg-blue-600 transition flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          เริ่มนำทางไปยังสถานที่นี้
        </button>
        <p className="text-xs text-gray-500 text-center mt-2">
          ระยะทางโดยประมาณ: {poi.distance || 'กำลังคำนวณ...'}
        </p>
      </div>
    </div>
  )
}

export default PopupDetail