import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import {
  Phone,
  Mail,
  X,
  ChevronLeft,
  ChevronRight,
  Copy,
  User,
  Building,
  Briefcase,
  GraduationCap,
  Clock,
  MapPin,
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  Calendar,
  Award,
  BookOpen,
  ExternalLink
} from "lucide-react";

export default function PersonModal({
  member,
  onClose,
  departments = [],
  onNext
}) {
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [activeTab, setActiveTab] = useState("general");

  if (!member || !departments.length) return null;

  // console.log('PersonModal opened for member:', member);

  // --- Logic เดิม (คงไว้เพื่อการทำงานที่ถูกต้อง) ---
  const findCurrentDepartment = () => {
    for (let i = 0; i < departments.length; i++) {
      const dept = departments[i];
      if (dept.members?.some(m => m.id === member.id)) {
        return { dept, index: i };
      }
    }
    return { dept: departments[0], index: 0 };
  };

  const { dept: currentDept, index: deptIndex } = findCurrentDepartment();
  const members = currentDept.members || [];
  const currentMemberIndexInDept = members.findIndex(m => m.id === member.id);

  const goToNextMember = () => {
    if (currentMemberIndexInDept < members.length - 1) {
      onNext(members[currentMemberIndexInDept + 1]);
    } else if (deptIndex < departments.length - 1) {
      const nextDept = departments[deptIndex + 1];
      if (nextDept.members?.length > 0) {
        onNext(nextDept.members[0]);
      }
    }
  };

  const goToPrevMember = () => {
    if (currentMemberIndexInDept > 0) {
      onNext(members[currentMemberIndexInDept - 1]);
    } else if (deptIndex > 0) {
      const prevDept = departments[deptIndex - 1];
      if (prevDept.members?.length > 0) {
        onNext(prevDept.members[prevDept.members.length - 1]);
      }
    }
  };

  const hasNext = currentMemberIndexInDept < members.length - 1 || deptIndex < departments.length - 1;
  const hasPrev = currentMemberIndexInDept > 0 || deptIndex > 0;

  const handleClose = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsClosing(true);
    setTimeout(() => {
      onClose();
      setIsClosing(false);
    }, 200);
  };

  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === "ArrowRight" && hasNext) {
        e.preventDefault();
        e.stopPropagation();
        goToNextMember();
      }
      if (e.key === "ArrowLeft" && hasPrev) {
        e.preventDefault();
        e.stopPropagation();
        goToPrevMember();
      }
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [member, departments, hasNext, hasPrev]);

  const handleCopyEmail = () => {
    if (member.email) {
      navigator.clipboard?.writeText(member.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  const handleCopyPhone = () => {
    if (member.phone) {
      navigator.clipboard?.writeText(member.phone);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    }
  };

  const getPositionText = (position) => {
    const positionMap = {
      "DEPARTMENT_HEAD": "หัวหน้าแผนก",
      "PERMANENT_TEACHER": "ครูประจำ",
      "TEACHER": "ครูผู้สอน",
      "ADMIN": "เจ้าหน้าที่บริหาร",
      "SUPPORT": "เจ้าหน้าที่สนับสนุน"
    };
    return positionMap[position] || position;
  };

  const calculateExperience = () => {
    if (!member.createdAt) return "-";
    const startDate = new Date(member.createdAt);
    const currentDate = new Date();
    const diffYears = currentDate.getFullYear() - startDate.getFullYear();
    return diffYears > 0 ? `${diffYears} ปี` : "เริ่มงานปีนี้";
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "ไม่ระบุ";
    const date = new Date(dateString);
    return date.toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return createPortal(
    <div
      className={`fixed inset-0 flex items-center justify-center p-4 lg:p-8 transition-all duration-200 ${isClosing ? 'opacity-0' : 'opacity-100'}`}
      onClick={handleClose}
      style={{ 
        zIndex: 9999999,
        pointerEvents: 'auto',
        isolation: 'isolate',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0
      }}
      data-modal="true"
    >
      {/* Animated Background */}
      <div 
        className={`absolute inset-0 bg-gradient-to-br from-black/90 via-gray-900/80 to-black/90 backdrop-blur-lg transition-opacity duration-200 ${isClosing ? 'opacity-0' : 'opacity-100'}`}
        style={{ pointerEvents: 'auto' }}
      />

      {/* Animated Background Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      {/* Close Button - Floating */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          handleClose(e);
        }}
        className="absolute top-6 right-6 z-50 p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full border border-white/20 transition-all duration-200 hover:scale-110 hover:border-orange-500/50 group"
        style={{ 
          pointerEvents: 'auto',
          zIndex: 9999999 + 20
        }}
      >
        <X className="w-6 h-6 text-white group-hover:text-orange-300 transition-colors" />
      </button>

      {/* Main Content Container */}
      <div
        className={`relative w-full max-w-6xl bg-gradient-to-br from-gray-50 to-white rounded-3xl overflow-hidden shadow-2xl shadow-black/50 flex flex-col lg:flex-row min-h-[600px] max-h-[90vh] transform transition-all duration-200 ${isClosing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'}`}
        onClick={(e) => e.stopPropagation()}
        style={{ 
          pointerEvents: 'auto',
          zIndex: 9999999 + 10
        }}
      >

        {/* --- LEFT PANEL: Candidate Card --- */}
        <div className="lg:w-5/12 bg-gradient-to-b from-[#0F1E35] via-[#152642] to-[#0F1E35] relative p-6 lg:p-8 flex flex-col items-center justify-center overflow-hidden">
          {/* Background Gradient */}
          <div className="absolute inset-0 bg-gradient-to-tr from-orange-500/5 via-transparent to-blue-500/5 pointer-events-none"></div>

          {/* Animated Background Shapes */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl animate-spin-slow"></div>
            <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-spin-slow-reverse"></div>
          </div>

          {/* Navigation Arrows */}
          <div className="absolute top-1/2 -translate-y-1/2 w-full flex justify-between px-4 z-20">
            <button
              onClick={(e) => {
                e.stopPropagation();
                goToPrevMember();
              }}
              disabled={!hasPrev}
              className={`p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white transition-all duration-200 hover:scale-110 ${!hasPrev ? 'opacity-0 invisible' : 'opacity-100'}`}
              style={{ pointerEvents: hasPrev ? 'auto' : 'none', zIndex: 9999999 + 15 }}
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                goToNextMember();
              }}
              disabled={!hasNext}
              className={`p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white transition-all duration-200 hover:scale-110 lg:hidden ${!hasNext ? 'opacity-0 invisible' : 'opacity-100'}`}
              style={{ pointerEvents: hasNext ? 'auto' : 'none', zIndex: 9999999 + 15 }}
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Profile Card */}
          <div className="relative w-full max-w-xs h-[480px] bg-gradient-to-b from-[#FF7A1F] to-[#FF5500] rounded-3xl shadow-2xl shadow-orange-900/50 overflow-hidden group transition-all duration-700 ease-out cursor-pointer transform hover:scale-[1.02] hover:shadow-3xl">

            {/* Pattern Overlay */}
            <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/city-fields.png')] transition-opacity duration-700 group-hover:opacity-30"></div>

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#FF7A1F]/80 via-transparent to-[#FF5500]/40 opacity-0 group-hover:opacity-100 transition-all duration-700 z-5"></div>

            {/* Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-orange-400/20 via-orange-300/10 to-orange-400/20 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-1000 z-0"></div>

            {/* Profile Image */}
            <div className="absolute inset-0 z-10 overflow-hidden transition-all duration-700  ease-out">
              {member.image?.url ? (
                <img
                  src={member.image.url}
                  alt={member.firstName}
                  className="absolute bottom-10 left-1/2 transform -translate-x-1/2 h-[490px] object-contain drop-shadow-2xl filter brightness-105 transition-all duration-700 ease-out group-hover:h-full group-hover:w-full group-hover:object-cover group-hover:bottom-0 group-hover:left-0 group-hover:transform-none group-hover:scale-110 group-hover:brightness-110"
                  style={{
                    maskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)',
                    pointerEvents: 'auto'
                  }}
                />
              ) : (
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 transition-all duration-700 ease-out group-hover:inset-0 group-hover:transform-none flex items-center justify-center">
                  <User className="w-48 h-48 text-orange-200/50 mb-10 transition-all duration-700 group-hover:w-64 group-hover:h-64 group-hover:mb-0 group-hover:opacity-70" />
                </div>
              )}
            </div>

            {/* Name Plate (Curved) */}
            <div
              className="
                absolute bottom-0 inset-x-0 z-20
                h-32 bg-white
                px-6 pt-6 pb-4
                flex flex-col justify-center
                transition-all duration-500 ease-out
                group-hover:opacity-0 group-hover:translate-y-full
              "
              style={{
                clipPath: 'polygon(0 18%, 100% 0, 100% 100%, 0% 100%)',
                pointerEvents: 'auto'
              }}
            >
              {/* Name */}
              <div className="flex items-end gap-2 flex-wrap">
                <span className="text-2xl font-bold text-[#0F1E35] leading-none">
                  {member.prefix}
                </span>
                <h1 className="text-2xl font-black text-[#0F1E35] leading-tight">
                  {member.firstName}
                </h1>
                <h2 className="text-2xl font-bold text-[#0F1E35] leading-tight">
                  {member.lastName}
                </h2>
              </div>

              {/* Department */}
              <p className="mt-1 text-sm text-gray-500 font-medium truncate">
                {currentDept.title}
              </p>
            </div>

            {/* Minimalist Vertical Text - Right Side */}
            <div className="absolute right-0 top-0 bottom-0 z-10 w-24 flex items-center justify-center">
              <div className="transform translate-x-full opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-700 ease-out delay-200">
                <div
                  className="relative"
                  style={{ writingMode: 'vertical-rl' }}
                >
                  <div className="absolute -inset-4 bg-gradient-to-l from-white/10 to-transparent blur-xl rounded-lg"></div>
                  <div className="relative">
                    <div className="text-3xl flex gap-5 font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-orange-200 drop-shadow-2xl tracking-wider leading-none">
                      <span>{member.firstName}</span>
                      <span>{member.lastName}</span>
                    </div>
                    <div className="h-16 bg-gradient-to-b from-transparent via-white/80 to-transparent mx-auto my-4"></div>
                    <div className="text-sm font-medium text-white/90 tracking-widest">
                      {currentDept.title.split('').join('\n')}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Border Glow */}
            <div className="absolute inset-0 rounded-3xl border-2 border-transparent group-hover:border-orange-300/50 group-hover:shadow-[0_0_30px_rgba(255,122,31,0.5)] transition-all duration-700 z-5"></div>
          </div>
        </div>

        {/* --- RIGHT PANEL: Information --- */}
        <div className="lg:w-7/12 bg-gradient-to-br from-white via-gray-50 to-white relative overflow-y-auto">
          <div className="absolute inset-0 opacity-30" style={{
            backgroundImage: 'radial-gradient(#FF6B00 1px, transparent 1px)',
            backgroundSize: '20px 20px',
            animation: 'float 20s linear infinite'
          }}></div>

          <div className="relative p-6 lg:p-12">
            <div className="mb-8">
              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-3xl lg:text-4xl font-black text-[#0F1E35] mb-2 tracking-tight">
                    {member.prefix} {member.firstName} {member.lastName}
                  </h2>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <Building className="w-5 h-5 text-[#FF6B00]" />
                      <span className="text-lg text-gray-700 font-medium">{currentDept.title}</span>
                    </div>
                    <span className="text-gray-400">•</span>
                  </div>
                </div>
              </div>
              <div className="w-32 h-1.5 bg-gradient-to-r from-[#FF6B00] to-orange-400 rounded-full mt-2"></div>
            </div>

            <div className="mb-8 border-b border-gray-200">
              <div className="flex space-x-1">
                {["general"].map((tab) => (
                  <button
                    key={tab}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveTab(tab);
                    }}
                    className={`px-4 py-3 text-sm font-medium rounded-t-lg transition-all duration-200 ${activeTab === tab ? 'text-[#FF6B00] border-b-2 border-[#FF6B00] bg-orange-50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}
                    style={{ pointerEvents: 'auto' }}
                  >
                    ข้อมูลทั่วไป
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-8">
              {activeTab === "general" && (
                <div className="bg-gradient-to-r from-orange-50 to-transparent p-6 rounded-2xl border border-orange-100 shadow-sm">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <User className="w-5 h-5 text-[#FF6B00]" />
                    ข้อมูลส่วนตัว
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                          <User className="w-5 h-5 text-[#FF6B00]" />
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">ชื่อ-นามสกุล</div>
                          <div className="font-medium">{member.prefix} {member.firstName} {member.lastName}</div>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                          <Building className="w-5 h-5 text-[#FF6B00]" />
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">สังกัด</div>
                          <div className="font-medium">{currentDept.title}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                goToNextMember();
              }}
              disabled={!hasNext}
              className={`hidden lg:flex absolute top-1/2 right-6 -translate-y-1/2 w-14 h-14 rounded-full bg-gradient-to-r from-[#FF6B00] to-[#FF8B00] hover:from-[#FF8B00] hover:to-[#FFA500] text-white items-center justify-center transition-all duration-200 hover:scale-110 hover:shadow-lg ${!hasNext ? 'opacity-50 cursor-not-allowed' : 'opacity-100'}`}
              style={{ 
                pointerEvents: hasNext ? 'auto' : 'none',
                zIndex: 9999999 + 15
              }}
            >
              <ChevronRight className="w-7 h-7" />
            </button>
          </div>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes float {
          0% { background-position: 0 0; }
          100% { background-position: 40px 40px; }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes spin-slow-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 20s linear infinite;
        }
        .animate-spin-slow-reverse {
          animation: spin-slow-reverse 25s linear infinite;
        }
      `}} />
    </div>,
    document.getElementById("modal-root")
  );
}