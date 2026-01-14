import React from 'react'
import clsx from 'clsx'

function RouteControls({ onStopNavigation, onRecalculate }) {
  return (
    <div className="bg-white rounded-xl shadow-xl p-4 space-y-3 min-w-48">
      <div className="text-center">
        <h3 className="font-bold text-gray-800">การนำทาง</h3>
        <p className="text-sm text-gray-600 mt-1">กำลังคำนวณเส้นทาง...</p>
      </div>

      <div className="space-y-2">
        <button
          onClick={onRecalculate}
          className="w-full flex items-center justify-center gap-2 p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          คำนวณเส้นทางใหม่
        </button>

        <button
          onClick={onStopNavigation}
          className="w-full flex items-center justify-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
          หยุดการนำทาง
        </button>
      </div>

      <div className="pt-2 border-t">
        <div className="text-xs text-gray-500 space-y-1">
          <div className="flex items-center justify-between">
            <span>ระยะทาง:</span>
            <span className="font-medium">กำลังคำนวณ...</span>
          </div>
          <div className="flex items-center justify-between">
            <span>เวลาโดยประมาณ:</span>
            <span className="font-medium">กำลังคำนวณ...</span>
          </div>
          <div className="flex items-center justify-between">
            <span>สถานะ:</span>
            <span className="font-medium text-green-600">กำลังนำทาง</span>
          </div>
        </div>
      </div>

      <div className="text-xs text-gray-400 text-center pt-2">
        <p>เส้นทางจะอัพเดตอัตโนมัติเมื่อคุณเคลื่อนที่</p>
      </div>
    </div>
  )
}

export default RouteControls