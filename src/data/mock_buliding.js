// mockData.js

// ข้อมูลอาคาร (Building)
export const mockBuildings = [
  {
    id: 1,
    name: "อาคาร 1",
    code: "B001",
    latitude: 13.736717,
    longitude: 100.523186,
    description: "อาคารบริหารและสำนักงานใหญ่",
    floors: 5
  },
  {
    id: 2,
    name: "อาคาร 2",
    code: "B002",
    latitude: 13.737000,
    longitude: 100.523500,
    description: "อาคารเรียนรวม",
    floors: 4
  },
  {
    id: 3,
    name: "อาคาร 3",
    code: "B003",
    latitude: 13.736500,
    longitude: 100.522800,
    description: "อาคารวิทยาศาสตร์",
    floors: 6
  },
  {
    id: 4,
    name: "อาคาร 4",
    code: "B004",
    latitude: 13.737200,
    longitude: 100.523000,
    description: "อาคารวิศวกรรมศาสตร์",
    floors: 5
  },
  {
    id: 5,
    name: "อาคาร 5",
    code: "B005",
    latitude: 13.736800,
    longitude: 100.524000,
    description: "อาคารศิลปศาสตร์",
    floors: 4
  }
];

// ข้อมูลแผนก/ภาควิชา
export const mockDepartments = [
  {
    id: 1,
    name: "ภาควิชาวิทยาการคอมพิวเตอร์",
    code: "CS",
    building_id: 3,
    floor: 3,
    phone: "02-123-4567",
    email: "cs@university.ac.th"
  },
  {
    id: 2,
    name: "ภาควิชาวิศวกรรมไฟฟ้า",
    code: "EE",
    building_id: 4,
    floor: 2,
    phone: "02-123-4568",
    email: "ee@university.ac.th"
  },
  {
    id: 3,
    name: "ภาควิชาบัญชี",
    code: "ACC",
    building_id: 5,
    floor: 1,
    phone: "02-123-4569",
    email: "acc@university.ac.th"
  },
  {
    id: 4,
    name: "สำนักงานทะเบียน",
    code: "REG",
    building_id: 1,
    floor: 2,
    phone: "02-123-4570",
    email: "register@university.ac.th"
  },
  {
    id: 5,
    name: "ห้องสมุดกลาง",
    code: "LIB",
    building_id: 2,
    floor: 1,
    phone: "02-123-4571",
    email: "library@university.ac.th"
  }
];

// ข้อมูล POI หลัก
export const mockPOIs = [
  {
    id: 1,
    name: "ห้องสมุดกลาง",
    description: "ห้องสมุดมหาวิทยาลัย แหล่งเรียนรู้และค้นคว้าข้อมูล",
    category: "การศึกษา",
    lat: 13.737000,
    lng: 100.523500,
    address: "อาคาร 2 ชั้น 1",
    building: "อาคาร 2",
    floor: "1",
    image: "https://images.unsplash.com/photo-1589998059171-988d887df646?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
    website: "library.university.ac.th",
    phone: "02-123-4571",
    hours: "จ-ศ 08:30-20:00, ส 09:00-17:00, อา 10:00-16:00",
    rating: 4.5,
    reviewCount: 124,
    isOpen: true,
    plusCode: "7Q6J+Q9X",
    distance: "300 ม.",
    features: ["Wi-Fi ฟรี", "ที่นั่งอ่าน", "เครื่องพิมพ์", "ห้องกลุ่มศึกษา"]
  },
  {
    id: 2,
    name: "โรงอาหารกลาง",
    description: "โรงอาหารขนาดใหญ่ มีร้านค้าหลากหลาย เมนูราคาประหยัด",
    category: "อาหาร",
    lat: 13.736500,
    lng: 100.523800,
    address: "อาคารบริการนักศึกษา ชั้น 1",
    building: "อาคารบริการ",
    floor: "1",
    image: "https://images.unsplash.com/photo-1559925393-8be0ec4767c8?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
    website: "cafeteria.university.ac.th",
    phone: "02-123-4572",
    hours: "จ-ศ 07:00-19:00, ส-อา 08:00-18:00",
    rating: 4.2,
    reviewCount: 89,
    isOpen: true,
    plusCode: "7Q6J+Q9W",
    distance: "150 ม.",
    features: ["อาหารไทย", "อาหารจีน", "เครื่องดื่ม", "ที่นั่งรวม"]
  },
  {
    id: 3,
    name: "ศูนย์กีฬา",
    description: "สถานที่ออกกำลังกายและเล่นกีฬา มีทั้งฟิตเนสและสระว่ายน้ำ",
    category: "กีฬา",
    lat: 13.737500,
    lng: 100.524000,
    address: "ด้านหลังอาคาร 4",
    building: "ศูนย์กีฬา",
    floor: "1",
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
    website: "sportcenter.university.ac.th",
    phone: "02-123-4573",
    hours: "จ-ศ 06:00-21:00, ส-อา 07:00-20:00",
    rating: 4.7,
    reviewCount: 156,
    isOpen: true,
    plusCode: "7Q6J+Q9Y",
    distance: "500 ม.",
    features: ["ฟิตเนส", "สระว่ายน้ำ", "สนามบาสเกตบอล", "ห้องล็อกเกอร์"]
  },
  {
    id: 4,
    name: "สำนักงานทะเบียน",
    description: "ให้บริการด้านทะเบียนนักศึกษา ใบรับรอง และเอกสารทางการศึกษา",
    category: "บริหาร",
    lat: 13.736717,
    lng: 100.523186,
    address: "อาคาร 1 ชั้น 2",
    building: "อาคาร 1",
    floor: "2",
    image: "https://images.unsplash.com/photo-1568992688065-536aad8a12f6?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
    website: "register.university.ac.th",
    phone: "02-123-4570",
    hours: "จ-ศ 08:30-16:30",
    rating: 3.9,
    reviewCount: 67,
    isOpen: true,
    plusCode: "7Q6J+Q9Z",
    distance: "200 ม.",
    features: ["บริการเอกสาร", "คำปรึกษา", "ชำระเงิน"]
  },
  {
    id: 5,
    name: "ศูนย์สุขภาพ",
    description: "ให้บริการด้านสุขภาพและการรักษาพยาบาลเบื้องต้นแก่นักศึกษาและบุคลากร",
    category: "สุขภาพ",
    lat: 13.736200,
    lng: 100.523000,
    address: "อาคารบริการนักศึกษา ชั้น 2",
    building: "อาคารบริการ",
    floor: "2",
    image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
    website: "healthcenter.university.ac.th",
    phone: "02-123-4574",
    hours: "จ-ศ 08:00-17:00",
    rating: 4.4,
    reviewCount: 92,
    isOpen: true,
    plusCode: "7Q6J+Q8X",
    distance: "250 ม.",
    features: ["ตรวจรักษา", "ยาประจำ", "พยาบาลประจำ", "บริการฉุกเฉิน"]
  },
  {
    id: 6,
    name: "ลานกิจกรรม",
    description: "พื้นที่จัดกิจกรรมกลางแจ้งและการแสดงต่างๆ",
    category: "สันทนาการ",
    lat: 13.737200,
    lng: 100.522500,
    address: "หน้าอาคาร 3",
    building: "ไม่มี",
    floor: "กลางแจ้ง",
    image: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
    hours: "ทุกวัน 06:00-22:00",
    rating: 4.3,
    reviewCount: 45,
    isOpen: true,
    plusCode: "7Q6J+Q8W",
    distance: "400 ม.",
    features: ["เวทีกลางแจ้ง", "ที่นั่ง", "ไฟส่องสว่าง"]
  },
  {
    id: 7,
    name: "ร้านกาแฟ IT Cafe",
    description: "ร้านกาแฟสำหรับนักศึกษา มี Wi-Fi ฟรีและพื้นที่ทำงาน",
    category: "อาหาร",
    lat: 13.736800,
    lng: 100.523200,
    address: "อาคาร 3 ชั้น 1",
    building: "อาคาร 3",
    floor: "1",
    image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
    phone: "02-123-4575",
    hours: "จ-ศ 07:30-20:00, ส 09:00-18:00",
    rating: 4.6,
    reviewCount: 178,
    isOpen: true,
    plusCode: "7Q6J+Q8Y",
    distance: "180 ม.",
    features: ["Wi-Fi ฟรี", "ปลั๊กไฟ", "ที่นั่งทำงาน", "เครื่องพิมพ์"]
  },
  {
    id: 8,
    name: "ศูนย์ประชุมใหญ่",
    description: "ห้องประชุมขนาดใหญ่สำหรับจัดงานสัมมนาและกิจกรรมสำคัญ",
    category: "การศึกษา",
    lat: 13.737300,
    lng: 100.523700,
    address: "อาคาร 1 ชั้น 5",
    building: "อาคาร 1",
    floor: "5",
    image: "https://images.unsplash.com/photo-1511578314322-379afb476865?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
    website: "conference.university.ac.th",
    phone: "02-123-4576",
    hours: "จ-ศ 08:00-20:00",
    rating: 4.1,
    reviewCount: 34,
    isOpen: true,
    plusCode: "7Q6J+Q8Z",
    distance: "350 ม.",
    features: ["จอโปรเจคเตอร์", "ระบบเสียง", "ที่นั่ง 300 คน", "ห้องเตรียมงาน"]
  },
  {
    id: 9,
    name: "สวนสาธารณะ",
    description: "พื้นที่สีเขียวสำหรับพักผ่อนและออกกำลังกาย",
    category: "สันทนาการ",
    lat: 13.737800,
    lng: 100.524500,
    address: "ด้านข้างศูนย์กีฬา",
    building: "ไม่มี",
    floor: "กลางแจ้ง",
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
    hours: "ทุกวัน 05:00-21:00",
    rating: 4.8,
    reviewCount: 112,
    isOpen: true,
    plusCode: "7Q6J+Q7X",
    distance: "600 ม.",
    features: ["ทางเดินออกกำลังกาย", "พื้นที่นั่งเล่น", "สนามเด็กเล่น", "เครื่องออกกำลังกาย"]
  },
  {
    id: 10,
    name: "ร้านหนังสือ",
    description: "ร้านหนังสือและเครื่องเขียนสำหรับนักศึกษา",
    category: "การศึกษา",
    lat: 13.736300,
    lng: 100.523400,
    address: "อาคาร 2 ชั้น 1",
    building: "อาคาร 2",
    floor: "1",
    image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
    phone: "02-123-4577",
    hours: "จ-ศ 09:00-18:00, ส 09:00-17:00",
    rating: 4.0,
    reviewCount: 56,
    isOpen: true,
    plusCode: "7Q6J+Q7W",
    distance: "220 ม.",
    features: ["หนังสือเรียน", "เครื่องเขียน", "อุปกรณ์สำนักงาน", "บริการสั่งจอง"]
  }
];

// หมวดหมู่ POI
export const mockCategories = [
  { id: "all", name: "ทั้งหมด", icon: "📌" },
  { id: "การศึกษา", name: "การศึกษา", icon: "🎓" },
  { id: "อาหาร", name: "อาหาร", icon: "🍽️" },
  { id: "กีฬา", name: "กีฬา", icon: "⚽" },
  { id: "สุขภาพ", name: "สุขภาพ", icon: "🏥" },
  { id: "บริหาร", name: "บริหาร", icon: "🏢" },
  { id: "สันทนาการ", name: "สันทนาการ", icon: "🎭" }
];

// ฟังก์ชันสำหรับค้นหา POI
export const searchPOIs = (term) => {
  if (!term.trim()) return mockPOIs;
  
  const searchTerm = term.toLowerCase();
  return mockPOIs.filter(poi => 
    poi.name.toLowerCase().includes(searchTerm) ||
    poi.description.toLowerCase().includes(searchTerm) ||
    poi.category.toLowerCase().includes(searchTerm) ||
    poi.address.toLowerCase().includes(searchTerm)
  );
};

// ฟังก์ชันจำลองการเรียก API
export const getAll_building = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockBuildings);
    }, 500);
  });
};

export const getAll_Department = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockDepartments);
    }, 500);
  });
};