import { useState, useMemo, useEffect, useRef } from 'react'
import ImageModal from './ImageModal'
import PersonModal from './PersonModal'

import { Home, Phone, QrCode, User, Users, X, Copy, ExternalLink, Shield } from 'lucide-react'

const POISidebar = ({
  pois = [],
  selectedPOI,
  onSearch,
  onSelectPOI,
  onNavigateToPOI,
  onAddPOI,
  onEditPOI,
  onHomeClick,
  onViewDetails,
  onRefresh,
  isLoading,
  isLoadingDetail,
  isOpen: isOpenProp,
  onClose: onCloseProp
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [isOpen, setIsOpen] = useState(isOpenProp ?? false)
  const [activeTab, setActiveTab] = useState('overview')
  const [openRoom, setOpenRoom] = useState(null)
  const [openMember, setOpenMember] = useState(null)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [autoSlide, setAutoSlide] = useState(true)
  const [openPerson, setOpenPerson] = useState(null)
  const [showQRModal, setShowQRModal] = useState(false)
  const autoSlideIntervalRef = useRef(null)

  // QR Code Configuration
  const qrCodeData = {
    websiteUrl: window.location.origin,

  }

  // เพิ่มใน POISidebar component
  const getDepartmentsForTab = () => {
    if (!selectedPOI) return []

    // ถ้ามี detailedDepartments (ข้อมูลจาก API) ให้ใช้
    if (selectedPOI.detailedDepartments && selectedPOI.detailedDepartments.length > 0) {
      return selectedPOI.detailedDepartments
    }

    // ถ้าไม่มี ให้ใช้ departments ธรรมดา
    return selectedPOI.departments || []
  }
  // console.log('selectedPOI', selectedPOI)

  // ฟังก์ชันสำหรับดึงสมาชิกจากแผนก
  const getFirstMemberFromDepartment = (dept) => {
    if (dept.members && dept.members.length > 0) {
      return dept.members[0]
    }
    return null
  }

  useEffect(() => {
    // Sync with parent isOpen prop
    if (isOpenProp !== undefined) {
      setIsOpen(isOpenProp)
    }
  }, [isOpenProp])

  useEffect(() => {
    // Reset image index when selectedPOI changes
    if (selectedPOI) {
      setCurrentImageIndex(0)
    }

    // Clear interval on unmount
    return () => {
      if (autoSlideIntervalRef.current) {
        clearInterval(autoSlideIntervalRef.current)
      }
    }
  }, [selectedPOI])

  // Auto slide images
  useEffect(() => {
    if (!selectedPOI || !autoSlide) return

    const images = getPOIImages(selectedPOI)
    if (images.length <= 1) return

    if (autoSlideIntervalRef.current) {
      clearInterval(autoSlideIntervalRef.current)
    }

    autoSlideIntervalRef.current = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % images.length)
    }, 5000) // Change image every 5 seconds

    return () => {
      if (autoSlideIntervalRef.current) {
        clearInterval(autoSlideIntervalRef.current)
      }
    }
  }, [selectedPOI, autoSlide])

  const getPOIImages = (poi) => {
    if (!poi) return []

    // Case 1: มี images array
    if (poi.images && Array.isArray(poi.images)) {
      return poi.images.map(img => ({
        url: img.url || img.src || img.image || img,
        alt: img.alt || poi.name || 'Building image'
      }))
    }

    // Case 2: มี image field เดียว
    if (poi.image) {
      return [{
        url: poi.image,
        alt: poi.name || 'Building image'
      }]
    }

    // Case 3: ไม่มีรูปภาพ
    return []
  }

  const images = getPOIImages(selectedPOI)

  const handleNextImage = () => {
    if (images.length > 0) {
      setCurrentImageIndex((prev) => (prev + 1) % images.length)
      setAutoSlide(false) // หยุด auto slide เมื่อผู้ใช้กดเอง
      setTimeout(() => setAutoSlide(true), 10000) // เริ่ม auto slide อีกครั้งหลังจาก 10 วินาที
    }
  }

  const handlePrevImage = () => {
    if (images.length > 0) {
      setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)
      setAutoSlide(false) // หยุด auto slide เมื่อผู้ใช้กดเอง
      setTimeout(() => setAutoSlide(true), 10000) // เริ่ม auto slide อีกครั้งหลังจาก 10 วินาที
    }
  }

  const handleCloseSidebar = () => {
    setIsOpen(false)
    if (onCloseProp) {
      onCloseProp()
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Website',
          text: 'ลองดูหน้านี้สิ น่าสนใจมาก!',
          url: window.location.href
        });
      } catch (error) {
        console.log('Share canceled', error);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('คัดลอกลิงก์แล้ว 📋');
    }
  };

  // ฟังก์ชันสำหรับเปิด/ปิด QR Modal
  const handleQRCodeClick = () => {
    setShowQRModal(true)
    // ถ้า sidebar เปิดอยู่ ปิด sidebar ด้วย
    if (isOpen) {
      setIsOpen(false)
    }
  }

  // ฟังก์ชันคัดลอกลิงก์
  const handleCopyLink = () => {
    navigator.clipboard.writeText(qrCodeData.websiteUrl)
      .then(() => {
        alert('คัดลอกลิงก์แล้ว! 📋')
      })
      .catch(err => {
        console.error('Failed to copy: ', err)
      })
  }

  // ฟังก์ชันเปิดเว็บไซต์
  const handleOpenWebsite = () => {
    window.open(qrCodeData.websiteUrl, '_blank')
  }

  const filteredPOIs = useMemo(() => {
    let result = pois
    if (searchTerm && onSearch) {
      result = onSearch(searchTerm)
    } else if (searchTerm) {
      result = pois.filter(poi =>
        poi.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (poi.description && poi.description.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }

    return result
  }, [searchTerm, pois, onSearch])


  return (
    <>
      {/* Floating Action Buttons */}
      {!isOpen && (
        <div className="fixed top-3 left-5 z-[2000] flex gap-3" style={{ pointerEvents: 'auto' }}>
          <a href="http://localhost:5173">
            <button
              className="w-12 h-12 rounded-xl bg-white shadow-lg hover:shadow-xl flex items-center justify-center transition-all duration-300 hover:scale-105"
              title="กลับหน้าหลัก"
            >
              <span className="text-xl"><Home /></span>
            </button>
          </a>

          <button
            className="w-12 h-12 rounded-xl bg-white shadow-lg hover:shadow-xl flex items-center justify-center transition-all duration-300 hover:scale-105"
            onClick={() => setIsOpen(true)}
            title="เปิดเมนู"
          >
            <span className="text-xl">☰</span>
          </button>
          <button
            className="w-12 h-12 rounded-xl bg-white shadow-lg hover:shadow-xl flex items-center justify-center transition-all duration-300 hover:scale-105"
            onClick={handleQRCodeClick}
            title="สแกน QR Code"
          >
            <span className="text-xl"><QrCode /></span>
          </button>
        </div>
      )}

      {/* QR Code Modal */}
      {showQRModal && (
        <>
          <div
            className="fixed inset-0 bg-black/70 z-[3000] transition-all duration-300"
            onClick={() => setShowQRModal(false)}
            style={{ pointerEvents: 'auto' }}
          />
          <div className="fixed inset-0 z-[3001] flex items-center justify-center p-4" style={{ pointerEvents: 'auto' }}>
            <div
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl animate-fade-in"
              onClick={(e) => e.stopPropagation()}
              style={{ pointerEvents: 'auto' }}
            >
              <div className="flex items-center justify-between p-8 border-b border-gray-200">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">QR Code MapUTC</h2>
                  <p className="text-base text-gray-500 mt-2">{qrCodeData.description}</p>
                </div>
                <button
                  onClick={() => setShowQRModal(false)}
                  className="w-12 h-12 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
                >
                  <X className="w-6 h-6 text-gray-600" />
                </button>
              </div>
              <div className="flex flex-col items-center mb-8">
                <div className="bg-white p-8 rounded-2xl border-4 border-gray-100 shadow-lg mb-6">
                  <div className="w-96 h-96 flex flex-col items-center justify-center bg-white rounded-xl p-4">
                    <img
                      src={`https://quickchart.io/qr?text=${encodeURIComponent(qrCodeData.websiteUrl)}&size=360&margin=3&dark=1e40af&ecLevel=H`} /* เพิ่ม size */
                      alt="QR Code"
                      className="w-full h-full rounded-xl"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.outerHTML = `
                  <div class="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-white border-4 border-dashed border-gray-300 rounded-xl">
                    <div class="text-center">
                      <div class="text-7xl mb-4">📱</div> <!-- เพิ่มขนาด -->
                      <div class="text-sm font-mono bg-gray-100 px-4 py-2 rounded-lg break-all">${qrCodeData.websiteUrl}</div> <!-- เพิ่มขนาด -->
                    </div>
                  </div>
                `;
                      }}
                    />
                  </div>
                </div>

                <div className="text-center">
                  <p className="text-lg text-gray-600 mb-2"> {/* เพิ่มขนาด */}
                    ใช้กล้องโทรศัพท์สแกน QR Code
                  </p>
                  <p className="text-base text-gray-500"> {/* เพิ่มขนาด */}
                    หรือกดปุ่มด้านล่างเพื่อเข้าสู่เว็บไซต์
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-[1499] transition-all duration-300"
          onClick={handleCloseSidebar}
          style={{ pointerEvents: 'auto' }}
        />
      )}

      {/* Main Sidebar */}
      <div className={`fixed top-0 left-0 h-screen bg-white z-[1500] shadow-2xl flex flex-col transition-all duration-300 ease-out w-full max-w-md ${isOpen ? 'translate-x-0' : '-translate-x-full'}`} style={{ pointerEvents: 'auto', willChange: 'transform' }}>

        {/* Header - Google Maps Style */}
        <div className="bg-white border-b border-gray-200">
          <div className="flex items-center gap-3 px-4 py-3">
            <button
              className="w-10 h-10 rounded-full hover:bg-gray-100 transition-all duration-200 flex items-center justify-center flex-shrink-0"
              onClick={handleCloseSidebar}
            >
              <span className="text-xl">☰</span>
            </button>

            {/* Search Bar */}
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="ค้นหาสถานที่ในวิทยาลัย..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {searchTerm && (
                  <button
                    className="w-6 h-6 rounded-full hover:bg-gray-200 flex items-center justify-center transition-all"
                    onClick={() => setSearchTerm('')}
                  >
                    <span className="text-sm text-gray-500">✕</span>
                  </button>
                )}
                <button className="w-6 h-6 rounded-full hover:bg-gray-200 flex items-center justify-center transition-all">
                  <span className="text-sm text-gray-500">🔍</span>
                </button>
              </div>
            </div>

            <button
              className="w-10 h-10 rounded-full hover:bg-gray-100 transition-all duration-200 flex items-center justify-center flex-shrink-0"
              onClick={handleCloseSidebar}
            >
              <span className="text-xl text-gray-600">✕</span>
            </button>
          </div>
        </div>

        {/* Content Area */}
        {selectedPOI ? (
          <div className="flex-1 overflow-y-auto" style={{ pointerEvents: 'auto' }}>
            {/* Loading overlay สำหรับข้อมูลละเอียด */}
            {isLoadingDetail && (
              <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10" style={{ pointerEvents: 'none' }}>
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-sm text-gray-600 mt-2">กำลังโหลดข้อมูล...</p>
                </div>
              </div>
            )}

            {/* POI Detail Header Image Slider */}
            {images.length > 0 && (
              <div className="relative h-64 overflow-hidden bg-gray-100">
                {/* Current Image */}
                <img
                  src={images[currentImageIndex]?.url}
                  alt={images[currentImageIndex]?.alt}
                  className="w-full h-full object-cover transition-opacity duration-300"
                />

                {/* Navigation Arrows */}
                {images.length > 1 && (
                  <>
                    <button
                      onClick={handlePrevImage}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/30 hover:bg-white/40 backdrop-blur-sm transition-all shadow-md flex items-center justify-center"
                    >
                      <span className="text-lg">←</span>
                    </button>

                    <button
                      onClick={handleNextImage}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/30 hover:bg-white/40 backdrop-blur-sm transition-all shadow-md flex items-center justify-center"
                    >
                      <span className="text-lg">→</span>
                    </button>
                  </>
                )}

                {/* Back Button */}
                <button
                  onClick={() => onSelectPOI(null)}
                  className="absolute top-3 left-3 w-9 h-9 rounded-full bg-white/80 hover:bg-white backdrop-blur-sm transition-all shadow-md flex items-center justify-center"
                >
                  <span className="text-base">←</span>
                </button>

                {/* Image Counter */}
                {images.length > 1 && (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/60 backdrop-blur-sm text-xs font-medium text-white">
                    {currentImageIndex + 1} / {images.length}
                  </div>
                )}

                {/* Image Indicator Dots */}
                {images.length > 1 && (
                  <div className="absolute bottom-3 right-3 flex gap-1.5">
                    {images.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          setCurrentImageIndex(index)
                          setAutoSlide(false)
                          setTimeout(() => setAutoSlide(true), 10000)
                        }}
                        className={`w-2 h-2 rounded-full transition-all ${index === currentImageIndex
                          ? 'bg-white'
                          : 'bg-white/50'
                          }`}
                      />
                    ))}
                  </div>
                )}

                {/* Refresh Detail Button */}
                {selectedPOI._id && !isLoadingDetail && (
                  <button
                    onClick={() => onViewDetails && onViewDetails(selectedPOI)}
                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/80 hover:bg-white backdrop-blur-sm transition-all shadow-md flex items-center justify-center"
                    title="โหลดข้อมูลล่าสุด"
                  >
                    <span className="text-sm">🔄</span>
                  </button>
                )}
              </div>
            )}

            {/* Fallback if no images */}
            {images.length === 0 && (
              <div className="relative h-64 overflow-hidden bg-gradient-to-br from-gray-100 to-gray-300">
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-6xl text-gray-400">🏢</span>
                </div>
                <button
                  onClick={() => onSelectPOI(null)}
                  className="absolute top-3 left-3 w-9 h-9 rounded-full bg-white/80 hover:bg-white backdrop-blur-sm transition-all shadow-md flex items-center justify-center"
                >
                  <span className="text-base">←</span>
                </button>
              </div>
            )}

            <div className="p-4">
              {/* POI Title */}
              <div className="mb-4">
                <h1 className="text-xl font-bold text-gray-900 mb-1">
                  {selectedPOI.name}
                </h1>
              </div>

              {/* Tabs */}
              <div className="flex justify-between border-b border-gray-200 mb-4 overflow-x-auto scrollbar-hide">
                {[
                  { id: 'overview', label: 'ข้อมูลอาคาร' },
                  { id: 'Work', label: 'ข้อมูลงาน' },
                  { id: 'rooms', label: 'ห้องเรียน' },
                  { id: 'departments', label: 'แผนก' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-shrink-0 pb-3 px-4 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${activeTab === tab.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                      }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Quick Actions */}
                  <div className="grid grid-cols-4 gap-3 px-4">
                    <button
                      className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-gray-50 active:bg-gray-100 transition-all duration-200 group"
                      onClick={() => {
                        onNavigateToPOI(selectedPOI)
                        setIsOpen(false)
                      }}
                    >
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
                        <span className="text-white text-xl">🧭</span>
                      </div>
                      <span className="text-xs font-medium text-gray-700">เส้นทาง</span>
                    </button>

                    <button className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-gray-50 active:bg-gray-100 transition-all duration-200 group">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                        <span className="text-blue-600 text-xl">📱</span>
                      </div>
                      <span className="text-xs font-medium text-gray-700">ส่งไปที่มือถือ</span>
                    </button>

                    <button
                      onClick={handleShare}
                      className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-gray-50 active:bg-gray-100 transition-all duration-200 group"
                    >
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-50 to-purple-100 flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                        <span className="text-purple-600 text-xl">🔗</span>
                      </div>
                      <span className="text-xs font-medium text-gray-700">แชร์</span>
                    </button>

                    <button
                      className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-gray-50 active:bg-gray-100 transition-all duration-200 group"
                      onClick={() => {
                        console.log('Show image gallery')
                      }}
                    >
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-50 to-amber-100 flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                        <span className="text-amber-600 text-xl">🖼️</span>
                      </div>
                      <span className="text-xs font-medium text-gray-700">รูปภาพ</span>
                    </button>
                  </div>

                  {/* Information List */}
                  <div className="space-y-1">
                    <h2 className="px-4 text-base font-semibold text-gray-900 mb-3">ข้อมูลทั่วไป</h2>

                    <div className="bg-white divide-y divide-gray-100">
                      <div className="px-4 py-3">
                        <p className="text-xs font-medium text-gray-500 mb-1">รายละเอียด</p>
                        <p className="text-sm text-gray-900">{selectedPOI.description || 'ไม่มีข้อมูล'}</p>
                      </div>

                      <div className="px-4 py-3">
                        <p className="text-xs font-medium text-gray-500 mb-1">ที่อยู่</p>
                        <p className="text-sm text-gray-900">{selectedPOI.address || `${selectedPOI.latitude?.toFixed(6)}, ${selectedPOI.longitude?.toFixed(6)}`}</p>
                      </div>

                      <div className="px-4 py-3 grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs font-medium text-gray-500 mb-1">จำนวนชั้น</p>
                          <p className="text-sm text-gray-900">{selectedPOI.floorCount}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-500 mb-1">สถานะ</p>
                          <div className="flex items-center gap-1.5">
                            <div className={`w-2 h-2 rounded-full ${selectedPOI.isActive ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                            <p className="text-sm text-gray-900">{selectedPOI.isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}</p>
                          </div>
                        </div>
                      </div>

                      <div className="px-4 py-3">
                        <p className="text-xs font-medium text-gray-500 mb-1">พิกัด</p>
                        <p className="text-sm text-gray-900 font-mono">{selectedPOI.latitude && selectedPOI.longitude ? `${selectedPOI.latitude.toFixed(6)}, ${selectedPOI.longitude.toFixed(6)}` : 'ไม่มีข้อมูล'}</p>
                      </div>
                    </div>

                    {/* Contact Information */}
                    {(selectedPOI.website || selectedPOI.phone || selectedPOI.email) && (
                      <div className="mt-4">
                        <h2 className="px-4 text-base font-semibold text-gray-900 mb-3">ข้อมูลติดต่อ</h2>
                        <div className="bg-white divide-y divide-gray-100">
                          {selectedPOI.website && (
                            <p
                              href={selectedPOI.website.startsWith('http') ? selectedPOI.website : `https://${selectedPOI.website}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 active:bg-gray-100 transition-colors"
                            >
                              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                                <span className="text-lg">🌐</span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs text-gray-500 mb-0.5">เว็บไซต์</p>
                                <p className="text-sm text-blue-600 truncate">{selectedPOI.website}</p>
                              </div>
                            </p>
                          )}

                          {selectedPOI.phone && (
                            <a
                              href={`tel:${selectedPOI.phone}`}
                              className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 active:bg-gray-100 transition-colors"
                            >
                              <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center flex-shrink-0">
                                <span className="text-lg">📞</span>
                              </div>
                              <div className="flex-1">
                                <p className="text-xs text-gray-500 mb-0.5">โทรศัพท์</p>
                                <p className="text-sm text-green-600">{selectedPOI.phone}</p>
                              </div>
                            </a>
                          )}

                          {selectedPOI.email && (
                            <a
                              href={`mailto:${selectedPOI.email}`}
                              className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 active:bg-gray-100 transition-colors"
                            >
                              <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center flex-shrink-0">
                                <span className="text-lg">✉️</span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs text-gray-500 mb-0.5">อีเมล</p>
                                <p className="text-sm text-purple-600 truncate">{selectedPOI.email}</p>
                              </div>
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* All Images Grid */}
                  {images.length > 0 && (
                    <div className="px-4">
                      <h3 className="text-base font-semibold text-gray-900 mb-3">รูปภาพทั้งหมด ({images.length})</h3>
                      <div className="grid grid-cols-3 gap-2">
                        {images.map((img, index) => (
                          <div
                            key={index}
                            className={`relative aspect-square rounded-lg overflow-hidden cursor-pointer transition-all duration-200 ${index === currentImageIndex
                              ? 'ring-2 ring-blue-500 shadow-md scale-95'
                              : 'hover:scale-105 hover:shadow-lg'
                              }`}
                            onClick={() => {
                              setCurrentImageIndex(index)
                              setAutoSlide(false)
                              setTimeout(() => setAutoSlide(true), 10000)
                            }}
                          >
                            <img
                              src={img.url}
                              alt={img.alt}
                              className="w-full h-full object-cover"
                            />
                            {index === currentImageIndex && (
                              <div className="absolute inset-0 bg-blue-500/10 border-2 border-blue-500 rounded-lg"></div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'Work' && (
                <div className="space-y-4 py-4">
                  {selectedPOI.works && selectedPOI.works.length > 0 ? (
                    selectedPOI.works.map((work) => (
                      <div
                        key={work.id}
                        className="p-4 bg-white rounded-xl border border-gray-200 hover:shadow-md transition-all"
                      >
                        {/* ชื่องาน */}
                        <div className="mb-3">
                          <h3 className="text-sm font-bold text-gray-900 mb-1">
                            {work.title}
                          </h3>
                          {work.website && (
                            <a
                              href={work.website.startsWith('http') ? work.website : `https://${work.website}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-blue-600 hover:underline break-all"
                            >
                              {work.website}
                            </a>
                          )}
                        </div>

                        {/* จำนวนสมาชิก */}
                        {work.members && work.members.length > 0 && (
                          <div className="mb-3">
                            <div className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                              <Users className="w-4 h-4" />
                              <span>บุคลากร ({work.members.length} คน)</span>
                            </div>
                            <div className="space-y-2">
                              {work.members.map((member) => (
                                <div
                                  key={member.id}
                                  className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                                  onClick={() => setOpenMember(member)}
                                  style={{ pointerEvents: 'auto' }}
                                >
                                  {/* รูปภาพสมาชิก */}
                                  {member.image?.url ? (
                                    <img
                                      src={member.image.url}
                                      alt={`${member.firstName} ${member.lastName}`}
                                      className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                                    />
                                  ) : (
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                                      {member.firstName?.charAt(0)}{member.lastName?.charAt(0)}
                                    </div>
                                  )}

                                  {/* ข้อมูลสมาชิก */}
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold text-gray-900">
                                      {member.prefix} {member.firstName} {member.lastName}
                                    </p>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                      {member.positions?.includes('DEPARTMENT_HEAD') && (
                                        <span className="px-2 py-0.5 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs rounded-full">
                                          หัวหน้า
                                        </span>
                                      )}
                                      {member.positions?.includes('SECTION_HEAD') && (
                                        <span className="px-2 py-0.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs rounded-full">
                                          หัวส่วน
                                        </span>
                                      )}
                                      {member.positions?.includes('OFFICER') && (
                                        <span className="px-2 py-0.5 bg-gray-500 text-white text-xs rounded-full">
                                          เจ้าหน้าที่
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 text-gray-500">
                      <div className="text-5xl mb-3">💼</div>
                      <p className="text-sm">ไม่มีข้อมูลงาน</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {isLoadingDetail ? 'กำลังโหลดข้อมูล...' : 'ไม่พบข้อมูลงานสำหรับสถานที่นี้'}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "rooms" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
                  {selectedPOI.rooms && selectedPOI.rooms.length > 0 ? (
                    selectedPOI.rooms.map((room) => {
                      const coverImage =
                        room.images?.[0]?.url ||
                        room.image?.[0]?.src ||
                        room.image?.[0]?.image ||
                        "https://images.unsplash.com/photo-1589652717521-10c0d092dea9?w=400&h=300&fit=crop";
                      return (
                        <div
                          key={room.id}
                          className="text-center border p-2 border-gray-300 rounded-lg text-gray-600"
                        >
                          <div className="relative mb-2">
                            <img
                              src={coverImage}
                              alt={room.roomName || "ห้อง"}
                              className="mx-auto cursor-pointer rounded-lg hover:scale-105 transition duration-300 w-full h-40 object-cover"
                              onClick={() => {
                                console.log('🖼️ Room image clicked:', room);
                                setOpenRoom(room);
                              }}
                              style={{ pointerEvents: 'auto' }}
                            />
                            {((room.images && room.images.length) || room.image?.length) > 1 && (
                              <span className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">
                                {(room.images?.length || room.image?.length)} รูป
                              </span>
                            )}
                          </div>

                          <p
                            className="text-sm text-black font-bold cursor-pointer hover:underline"
                            onClick={() => {
                              console.log('📝 Room name clicked:', room);
                              setOpenRoom(room);
                            }}
                            style={{ pointerEvents: 'auto' }}
                          >
                            {room.roomName || "ไม่มีข้อมูลห้อง"}
                          </p>
                        </div>
                      );
                    })
                  ) : (
                    <div className="col-span-full text-center py-12 text-gray-500">
                      <div className="text-5xl mb-3">🏫</div>
                      <p className="text-sm">ไม่มีข้อมูลห้องเรียน</p>
                    </div>
                  )}
                </div>
              )}
              {activeTab === "departments" && (
                <div className="space-y-4">
                  {getDepartmentsForTab().length > 0 ? (
                    getDepartmentsForTab().map((dept) => {
                      const firstMember = getFirstMemberFromDepartment(dept)
                      const deptImage = dept.image?.url || dept.image || "https://via.placeholder.com/300x400?text=แผนก"

                      return (
                        <div
                          key={dept.id}
                          className="p-4 bg-white rounded-xl border border-gray-200 hover:shadow-md transition-all cursor-pointer hover:-translate-y-1"
                          onClick={() => {
                            if (firstMember) {
                              console.log('👤 Department card clicked, opening member:', firstMember);
                              setOpenMember(firstMember)
                            }
                          }}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && firstMember) {
                              console.log('⌨️ Department card Enter pressed, opening member:', firstMember);
                              setOpenMember(firstMember)
                            }
                          }}
                          style={{ pointerEvents: 'auto' }}
                        >
                          <div className="flex gap-4">
                            {/* รูปภาพแผนก */}
                            <div className="flex-shrink-0">
                              <img
                                src={deptImage}
                                alt={dept.title}
                                className="w-20 h-20 object-cover rounded-lg"
                              />
                            </div>

                            {/* ข้อมูลแผนก */}
                            <div className="flex-1 min-w-0">
                              <h4 className="font-bold text-gray-900 mb-1">{dept.title}</h4>

                              {dept.website && (
                                <p

                                  rel="noopener noreferrer"
                                  className="text-sm border-b border-gray-300 py-2 jtext-blue-600 block mb-2 truncate"

                                >
                                  {dept.website}
                                </p>
                              )}

                              {/* จำนวนสมาชิก */}
                              <div className="flex items-center gap-4 text-sm text-gray-600">
                                <div className="flex items-center gap-1">
                                  <Users className="w-4 h-4" />
                                  <span>{dept.members?.length || 0} คน</span>
                                </div>

                                {/* แสดงสมาชิกแรก (ถ้ามี) */}
                                {firstMember && (
                                  <div className="flex items-center gap-1">
                                    <User className="w-4 h-4" />
                                    <span>
                                      {firstMember.prefix} {firstMember.firstName} {firstMember.lastName}
                                    </span>
                                    {firstMember.positions?.includes("DEPARTMENT_HEAD") && (
                                      <span className="px-2 py-0.5 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs rounded-full">
                                        หัวหน้า
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>

                              {/* รายชื่อสมาชิกทั้งหมด (แสดงบางส่วน) */}
                              {dept.members && dept.members.length > 0 && (
                                <div className="mt-3">
                                  <div className="text-xs text-gray-500 mb-2">บุคลากร</div>
                                  <div className="flex flex-wrap gap-2">
                                    {dept.members.slice(0, 3).map((member, idx) => (
                                      <div
                                        key={member.id}
                                        className="flex items-center gap-2 px-2 py-1 bg-gray-50 rounded-lg text-xs hover:bg-gray-100 transition-colors cursor-pointer"
                                        onClick={(e) => {
                                          e.stopPropagation()
                                          setOpenMember(member)
                                        }}
                                        style={{ pointerEvents: 'auto' }}
                                      >
                                        {member.image?.url ? (
                                          <img
                                            src={member.image.url}
                                            alt={`${member.firstName} ${member.lastName}`}
                                            className="w-6 h-6 rounded-full object-cover"
                                          />
                                        ) : (
                                          <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs">
                                            {member.firstName?.charAt(0)}
                                          </div>
                                        )}
                                        <span>
                                          {member.prefix} {member.firstName}
                                        </span>
                                      </div>
                                    ))}

                                    {/* แสดงจำนวนสมาชิกที่เหลือ */}
                                    {dept.members.length > 3 && (
                                      <div className="px-3 py-1 bg-gray-100 rounded-lg text-xs text-gray-600">
                                        +{dept.members.length - 3} คน
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <div className="col-span-full text-center py-12 text-gray-500">
                      <Users className="w-16 h-16 mx-auto mb-3 text-gray-400" />
                      <p className="text-sm">ไม่มีข้อมูลแผนก</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {isLoadingDetail ? 'กำลังโหลดข้อมูล...' : 'กดปุ่มรีเฟรชเพื่อโหลดข้อมูล'}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Display Room Images Directly */}
              {openRoom && (
                <>
                  {console.log('🎬 Rendering ImageModal...')}
                  <ImageModal
                    room={openRoom}
                    onClose={() => {
                      console.log('📭 Closing ImageModal');
                      setOpenRoom(null);
                    }}
                    rooms={selectedPOI?.rooms || []}
                    onNext={setOpenRoom}
                  />
                </>
              )}

              {openMember && (
                <>
                  {console.log('🎭 Rendering PersonModal...')}
                  <PersonModal
                    member={openMember}
                    onClose={() => {
                      console.log('👋 Closing PersonModal');
                      setOpenMember(null);
                    }}
                    departments={selectedPOI?.departments || []}
                    onNext={setOpenMember}
                  />
                </>
              )}
            </div>
          </div>
        ) : (
          /* POI List View */
          <div className="flex-1 overflow-y-auto bg-gray-50">
            {/* List Header */}
            <div className="p-4 bg-white border-b border-gray-200 sticky top-0 z-10">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-base font-semibold text-gray-900">สถานที่ทั้งหมด</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {filteredPOIs.length} สถานที่
                  </p>
                </div>
                {onRefresh && (
                  <button
                    onClick={onRefresh}
                    disabled={isLoading}
                    className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                  >
                    <span>🔄</span>
                    <span>{isLoading ? 'กำลังโหลด...' : 'รีเฟรช'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* POI List */}
            <div className="p-3 space-y-2">
              {filteredPOIs.length === 0 ? (
                <div className="text-center py-16 text-gray-500">
                  <div className="text-5xl mb-3">🔍</div>
                  <p className="text-sm font-medium">ไม่พบสถานที่</p>
                  <p className="text-xs mt-1">ลองค้นหาด้วยคำอื่น</p>
                </div>
              ) : (
                filteredPOIs.map(poi => {
                  const colorClasses = {
                    blue: 'bg-blue-500',
                    red: 'bg-red-500',
                    yellow: 'bg-yellow-500',
                    green: 'bg-green-500',
                    purple: 'bg-purple-500',
                    orange: 'bg-orange-500',
                    gray: 'bg-gray-500'
                  }

                  return (
                    <div
                      key={poi.id}
                      onClick={() => onSelectPOI(poi)}
                      className="bg-white rounded-lg shadow-sm hover:shadow-md border border-gray-100 overflow-hidden transition-all duration-200 cursor-pointer"
                    >
                      <div className="flex gap-3 p-3">
                        {/* Image */}
                        <div className="relative flex-shrink-0">
                          <img
                            src={poi.image || 'https://via.placeholder.com/80x80?text=📍'}
                            alt={poi.name}
                            className="w-20 h-20 object-cover rounded-lg"
                          />
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-semibold text-gray-900 truncate mb-0.5">
                            {poi.name}
                          </h3>

                          <p className="text-xs text-gray-500 mb-1.5 line-clamp-1">
                            {poi.description}
                          </p>

                          <div className="flex items-center gap-1.5 text-xs text-gray-500">
                            <span>{poi.category}</span>
                            {poi.distance && (
                              <>
                                <span className="text-gray-300">•</span>
                                <span>{poi.distance}</span>
                              </>
                            )}
                          </div>

                          {/* Quick Actions */}
                          <div className="flex gap-1.5 mt-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                onNavigateToPOI(poi)
                              }}
                              className="flex-1 px-2 py-1 bg-teal-50 hover:bg-teal-100 text-teal-700 rounded text-xs font-medium transition-all"
                            >
                              🧭 เส้นทาง
                            </button>
                            <button
                              onClick={(e) => e.stopPropagation()}
                              className="px-2 py-1 bg-gray-50 hover:bg-gray-100 rounded text-xs transition-all"
                            >
                              🔖
                            </button>
                            <button
                              onClick={(e) => e.stopPropagation()}
                              className="px-2 py-1 bg-gray-50 hover:bg-gray-100 rounded text-xs transition-all"
                            >
                              🔗
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default POISidebar