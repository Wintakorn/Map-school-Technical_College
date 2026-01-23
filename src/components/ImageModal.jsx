import { createPortal } from "react-dom";
import { useEffect, useState, useCallback, useRef } from "react";

export default function ImageModal({ room, onClose }) {
    const renderCountRef = useRef(0);
    
    useEffect(() => {
        renderCountRef.current += 1;
        if (renderCountRef.current === 1) {
            // console.log('🖼️ ImageModal mounted for room:', room?.roomName);
        }
    });

    if (!room) return null;

    const images = room.images || room.image || [];
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isLoaded, setIsLoaded] = useState(false);

    const hasNext = currentIndex < images.length - 1;
    const hasPrev = currentIndex > 0;

    const goNext = useCallback(() => { 
        if (hasNext) { 
            setIsLoaded(false); 
            setCurrentIndex(i => i + 1); 
        } 
    }, [hasNext]);
    
    const goPrev = useCallback(() => { 
        if (hasPrev) { 
            setIsLoaded(false); 
            setCurrentIndex(i => i - 1); 
        } 
    }, [hasPrev]);

    // Reset index เมื่อเปลี่ยน room (แต่ไม่ re-render ถ้าเป็น room เดิม)
    useEffect(() => { 
        setCurrentIndex(0); 
        setIsLoaded(false); 
    }, [room?.id]); // ใช้ room.id แทน room object

    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === "ArrowRight") {
                e.preventDefault();
                goNext();
            }
            if (e.key === "ArrowLeft") {
                e.preventDefault();
                goPrev();
            }
            if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                onClose();
            }
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [goNext, goPrev, onClose]);

    const currentImage = images[currentIndex];
    const imageUrl = currentImage?.url || currentImage?.src || currentImage?.image || currentImage;

    return createPortal(
        <div 
            className="fixed inset-0 flex flex-col bg-white animate-in fade-in duration-500 overflow-hidden" 
            style={{ 
                pointerEvents: 'auto',
                zIndex: 9999999,
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                isolation: 'isolate'
            }}
            data-modal="true"
            onClick={(e) => {
                // ป้องกัน propagation ไปยัง parent
                e.stopPropagation();
            }}
        >
            
            {/* --- TOP: Image Section (ส่วนรูปภาพอยู่ด้านบน) --- */}
            <div className="relative flex-1 bg-[#f8fafc] overflow-hidden flex items-center justify-center p-4 md:p-8">
                
                {/* Decorative Pattern */}
                <div className="absolute inset-0 opacity-[0.4] pointer-events-none" 
                    style={{ backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize: '32px 32px' }}>
                </div>

                {/* Close Button (Floating) */}
                <button 
                    onClick={(e) => {
                        e.stopPropagation();
                        onClose();
                    }} 
                    className="absolute top-4 right-4 z-50 p-3 bg-white/80 backdrop-blur-md shadow-lg rounded-full text-slate-400 hover:text-red-500 transition-all active:scale-90 border border-slate-100"
                    style={{ 
                        pointerEvents: 'auto',
                        zIndex: 9999999 + 10
                    }}
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>

                <div className="relative w-full h-full flex items-center justify-center z-10">
                    {!isLoaded && (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-10 h-10 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
                        </div>
                    )}
                    
                    <img
                        key={imageUrl}
                        src={imageUrl}
                        alt="Preview"
                        onLoad={() => setIsLoaded(true)}
                        className={`max-w-full max-h-full object-contain transition-all duration-700 ease-out drop-shadow-2xl
                            ${isLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
                        style={{ pointerEvents: 'auto' }}
                    />

                    {/* Navigation Buttons */}
                    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-2 pointer-events-none">
                        <button 
                            onClick={(e) => { 
                                e.stopPropagation(); 
                                goPrev(); 
                            }}
                            className={`w-12 h-12 rounded-full bg-white/90 shadow-xl flex items-center justify-center text-slate-400 hover:text-blue-600 pointer-events-auto transition-all active:scale-75 border border-slate-100 ${!hasPrev && 'opacity-0 pointer-events-none'}`}
                            style={{ pointerEvents: hasPrev ? 'auto' : 'none' }}
                        >
                            <span>❮</span>
                        </button>
                        <button 
                            onClick={(e) => { 
                                e.stopPropagation(); 
                                goNext(); 
                            }}
                            className={`w-12 h-12 rounded-full bg-white/90 shadow-xl flex items-center justify-center text-slate-400 hover:text-blue-600 pointer-events-auto transition-all active:scale-75 border border-slate-100 ${!hasNext && 'opacity-0 pointer-events-none'}`}
                            style={{ pointerEvents: hasNext ? 'auto' : 'none' }}
                        >
                            <span>❯</span>
                        </button>
                    </div>
                </div>

                {/* Indicator Dots */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
                    {images.map((_, idx) => (
                        <div 
                            key={idx} 
                            className={`h-1.5 transition-all duration-300 rounded-full ${idx === currentIndex ? 'w-6 bg-blue-600' : 'w-1.5 bg-slate-300'}`}
                            style={{ pointerEvents: 'auto' }}
                        ></div>
                    ))}
                </div>
            </div>

            {/* --- BOTTOM: Info Sidebar (ส่วนข้อมูลอยู่ด้านล่าง) --- */}
            <div className="w-full h-[40vh] md:h-[350px] bg-white text-slate-800 flex flex-col shadow-[-10px_0_30px_rgba(0,0,0,0.05)] z-20 border-t border-slate-100 animate-in slide-in-from-bottom duration-500">
                
                {/* Header Information */}
                <div className="px-6 py-6 border-b border-slate-50 flex justify-between items-end">
                    <div>
                        <div className="inline-flex items-center gap-2 px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-[10px] font-bold tracking-widest uppercase mb-2">
                            {room.roomCategory || "PREMIUM ROOM"}
                        </div>
                        <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
                            {room.roomName || "Room Details"}
                        </h2>
                    </div>
                    <div className="text-right">
                        <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Image</span>
                        <span className="text-lg font-black text-blue-600">{currentIndex + 1}<span className="text-slate-300 mx-1">/</span>{images.length}</span>
                    </div>
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto p-6 custom-scrollbar-light bg-slate-50/30">
                    <div className="max-w-4xl mx-auto space-y-6">
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Description */}
                            <div className="space-y-3">
                                <h3 className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Description</h3>
                                <p className="text-slate-600 leading-relaxed text-sm md:text-base">
                                    {currentImage?.description || "สัมผัสประสบการณ์การพักผ่อนที่เหนือระดับด้วยห้องพักที่ออกแบบมาอย่างพิถีพิถัน พร้อมสิ่งอำนวยความสะดวกที่ตอบโจทย์ทุกความต้องการของคุณ..."}
                                </p>
                            </div>

                            {/* Details Grid */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
                                    <span className="block text-[9px] text-slate-400 font-bold uppercase mb-1 tracking-wider">Room No.</span>
                                    <span className="text-lg font-bold text-slate-800">{room.roomNumber || "101"}</span>
                                </div>
                                <div className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
                                    <span className="block text-[9px] text-slate-400 font-bold uppercase mb-1 tracking-wider">Floor</span>
                                    <span className="text-lg font-bold text-slate-800">{room.floor || "2nd"}</span>
                                </div>
                            </div>
                        </div>

                        {/* Amenities Tags */}
                        <div className="flex flex-wrap gap-2 pt-2">
                            {['Free Wi-Fi', 'Non-Smoking', 'Garden View', 'Air Conditioning', 'Smart TV'].map(tag => (
                                <span key={tag} className="px-3 py-1 bg-white rounded-lg text-[11px] font-semibold text-slate-500 border border-slate-200 shadow-sm">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{ __html: `
                .custom-scrollbar-light::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar-light::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar-light::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
                .custom-scrollbar-light::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
            `}} />
        </div>,
        document.getElementById("modal-root")
    );
}