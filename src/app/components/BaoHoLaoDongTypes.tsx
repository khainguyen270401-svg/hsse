// BHLĐ Types - Bảo hộ Lao động Types

export type BHLDCategory = 
  | 'helmet'           // Mũ bảo hộ
  | 'gloves'           // Găng tay
  | 'safety_glasses'   // Kính bảo hộ
  | 'safety_shoes'     // Giày bảo hộ
  | 'ear_protection'   // Bảo vệ tai
  | 'respirator'       // Khẩu trang/Mặt nạ
  | 'safety_harness'   // Dây an toàn
  | 'reflective_vest'  // Áo phản quang
  | 'face_shield'      // Mặt nạ che mặt
  | 'chemical_suit'    // Đồ bảo hộ hóa chất
  | 'fire_retardant'  // Đồ chống cháy
  | 'other';           // Khác

export type BHLDStatus = 'available' | 'assigned' | 'damaged' | 'expired' | 'lost';
export type BHLDAssignmentStatus = 'active' | 'returned' | 'needs_replacement';
export type BHLDInspectionResult = 'good' | 'fair' | 'poor' | 'fail';
export type BHLDMaintenanceType = 'cleaning' | 'repair' | 'replace' | 'certification';

export const BHLD_CATEGORY_LABELS: Record<BHLDCategory, string> = {
  helmet: 'Mũ bảo hộ',
  gloves: 'Găng tay bảo hộ',
  safety_glasses: 'Kính bảo hộ',
  safety_shoes: 'Giày bảo hộ',
  ear_protection: 'Bảo vệ tai (nút bịt tai/Chụp tai)',
  respirator: 'Khẩu trang/Mặt nạ phòng độc',
  safety_harness: 'Dây an toàn',
  reflective_vest: 'Áo phản quang',
  face_shield: 'Mặt nạ che mặt',
  chemical_suit: 'Đồ bảo hộ hóa chất',
  fire_retardant: 'Đồ chống cháy',
  other: 'Thiết bị khác',
};

export const BHLD_STATUS_LABELS: Record<BHLDStatus, string> = {
  available: 'Sẵn sàng',
  assigned: 'Đã cấp phát',
  damaged: 'Hỏng',
  expired: 'Hết hạn',
  lost: 'Mất',
};

export const BHLD_STATUS_COLORS: Record<BHLDStatus, string> = {
  available: 'bg-green-100 text-green-700 border-green-200',
  assigned: 'bg-blue-100 text-blue-700 border-blue-200',
  damaged: 'bg-red-100 text-red-700 border-red-200',
  expired: 'bg-orange-100 text-orange-700 border-orange-200',
  lost: 'bg-gray-100 text-gray-700 border-gray-200',
};

export const ASSIGNMENT_STATUS_LABELS: Record<BHLDAssignmentStatus, string> = {
  active: 'Đang sử dụng',
  returned: 'Đã trả',
  needs_replacement: 'Cần thay thế',
};

export const INSPECTION_RESULT_LABELS: Record<BHLDInspectionResult, string> = {
  good: 'Tốt',
  fair: 'Khá',
  poor: 'Kém',
  fail: 'Không đạt',
};

export const INSPECTION_RESULT_COLORS: Record<BHLDInspectionResult, string> = {
  good: 'bg-green-100 text-green-700 border-green-200',
  fair: 'bg-blue-100 text-blue-700 border-blue-200',
  poor: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  fail: 'bg-red-100 text-red-700 border-red-200',
};

// Interface: Thiết bị BHLĐ
export interface BHLDDevice {
  id: string;
  code: string;
  name: string;
  category: BHLDCategory;
  brand: string;
  model: string;
  serialNumber?: string;
  size?: string;
  color?: string;
  purchaseDate: string;
  expiryDate?: string;
  warrantyExpiry?: string;
  quantity: number;
  availableQty: number;
  unit: string;
  location: string;
  storageLocation?: string;
  status: BHLDStatus;
  lastInspectionDate?: string;
  nextInspectionDate?: string;
  price?: number;
  imageUrl?: string;
  notes?: string;
}

// Interface: Cấp phát BHLĐ
export interface BHLDAssignment {
  id: string;
  assignmentCode: string;
  assignmentDate: string;
  employee: {
    employeeCode: string;
    fullName: string;
    department: string;
    position: string;
  };
  items: BHLDAssignmentItem[];
  status: BHLDAssignmentStatus;
  issuedBy: string;
  notes?: string;
  returnDate?: string;
}

export interface BHLDAssignmentItem {
  deviceId: string;
  deviceCode: string;
  deviceName: string;
  category: BHLDCategory;
  quantity: number;
  size?: string;
  condition: 'new' | 'good' | 'fair';
  serialNumber?: string;
  expiryDate?: string;
}

// Interface: Kiểm tra BHLĐ
export interface BHLDInspection {
  id: string;
  inspectionCode: string;
  inspectionDate: string;
  inspector: {
    id: string;
    name: string;
    certificate?: string;
  };
  department: string;
  location: string;
  type: 'scheduled' | 'surprise' | 'after_incident';
  result?: BHLDInspectionResult;
  findings: BHLDInspectionFinding[];
  compliantCount: number;
  nonCompliantCount: number;
  recommendations?: string;
  photos?: string[];
  status: 'scheduled' | 'in_progress' | 'completed';
}

export interface BHLDInspectionFinding {
  deviceId: string;
  deviceCode: string;
  deviceName: string;
  category: BHLDCategory;
  employeeName?: string;
  employeeCode?: string;
  issue: string;
  severity: 'minor' | 'major' | 'critical';
  result: BHLDInspectionResult;
  action: string;
  deadline?: string;
  resolved?: boolean;
}

// Interface: Bảo trì BHLĐ
export interface BHLDMaintenance {
  id: string;
  maintenanceCode: string;
  deviceId: string;
  deviceCode: string;
  deviceName: string;
  maintenanceDate: string;
  type: BHLDMaintenanceType;
  description: string;
  performedBy: string;
  cost?: number;
  nextMaintenanceDate?: string;
  result: 'completed' | 'pending' | 'rejected';
}

// Interface: Nhà cung cấp BHLĐ
export interface BHLDSupplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  products: BHLDCategory[];
  rating: number;
  isApproved: boolean;
}

// Mock Data - Thiết bị BHLĐ
export const SAMPLE_BHLD_DEVICES: BHLDDevice[] = [
  {
    id: 'bhld-001',
    code: 'BHLĐ-MŨ-001',
    name: 'Mũ bảo hộ Tyco HPC200',
    category: 'helmet',
    brand: 'Tyco',
    model: 'HPC200',
    serialNumber: 'THC-2024-001',
    size: 'M/L',
    purchaseDate: '2024-01-15',
    expiryDate: '2029-01-15',
    quantity: 50,
    availableQty: 35,
    unit: 'Cái',
    location: 'Kho BHLĐ - Tầng 1',
    status: 'available',
    lastInspectionDate: '2026-01-15',
    nextInspectionDate: '2026-07-15',
    price: 350000,
  },
  {
    id: 'bhld-002',
    code: 'BHLĐ-GT-001',
    name: 'Găng tay bảo hộ da',
    category: 'gloves',
    brand: 'Ansell',
    model: 'Hyflex 11-840',
    purchaseDate: '2024-02-20',
    expiryDate: '2026-02-20',
    quantity: 100,
    availableQty: 45,
    unit: 'Đôi',
    location: 'Kho BHLĐ - Tầng 1',
    status: 'available',
    lastInspectionDate: '2026-02-01',
    nextInspectionDate: '2026-08-01',
    price: 120000,
  },
  {
    id: 'bhld-003',
    code: 'BHLĐ-GBH-001',
    name: 'Kính bảo hộ chống hóa chất',
    category: 'safety_glasses',
    brand: '3M',
    model: 'Virtua AP',
    purchaseDate: '2024-03-10',
    quantity: 80,
    availableQty: 60,
    unit: 'Cái',
    location: 'Kho BHLĐ - Tầng 1',
    status: 'available',
    price: 85000,
  },
  {
    id: 'bhld-004',
    code: 'BHLĐ-GBH-002',
    name: 'Giày bảo hộ cổ cao',
    category: 'safety_shoes',
    brand: 'Louis Schweitzer',
    model: 'LSS-501',
    size: '40-45',
    purchaseDate: '2024-01-20',
    quantity: 60,
    availableQty: 20,
    unit: 'Đôi',
    location: 'Kho BHLĐ - Tầng 1',
    status: 'assigned',
    price: 450000,
  },
  {
    id: 'bhld-005',
    code: 'BHLĐ-BVT-001',
    name: 'Bịt tai chống ồn',
    category: 'ear_protection',
    brand: '3M',
    model: 'Ear Soft',
    purchaseDate: '2024-04-05',
    quantity: 150,
    availableQty: 120,
    unit: 'Cái',
    location: 'Kho BHLĐ - Tầng 1',
    status: 'available',
    price: 45000,
  },
  {
    id: 'bhld-006',
    code: 'BHLĐ-MNPĐ-001',
    name: 'Mặt nạ phòng độc N95',
    category: 'respirator',
    brand: '3M',
    model: '8210 N95',
    purchaseDate: '2024-05-15',
    expiryDate: '2026-05-15',
    quantity: 200,
    availableQty: 150,
    unit: 'Cái',
    location: 'Kho BHLĐ - Tầng 1',
    status: 'available',
    price: 35000,
  },
  {
    id: 'bhld-007',
    code: 'BHLĐ-ÁPĐ-001',
    name: 'Áo phản quang 3M Safety Vest',
    category: 'reflective_vest',
    brand: '3M',
    model: 'SV-384',
    size: 'S-XXL',
    purchaseDate: '2024-06-01',
    quantity: 80,
    availableQty: 55,
    unit: 'Cái',
    location: 'Kho BHLĐ - Tầng 1',
    status: 'available',
    price: 180000,
  },
  {
    id: 'bhld-008',
    code: 'BHLĐ-DAT-001',
    name: 'Dây an toàn 5 điểm neo',
    category: 'safety_harness',
    brand: 'Honeywell',
    model: 'Miller Fall Protection',
    purchaseDate: '2023-06-15',
    expiryDate: '2028-06-15',
    warrantyExpiry: '2026-06-15',
    quantity: 20,
    availableQty: 15,
    unit: 'Bộ',
    location: 'Kho BHLĐ - Tầng 1',
    status: 'available',
    lastInspectionDate: '2026-01-20',
    nextInspectionDate: '2026-04-20',
    price: 1500000,
  },
  {
    id: 'bhld-009',
    code: 'BHLĐ-MNCĐ-001',
    name: 'Mặt nạ che mặt chống hóa chất',
    category: 'face_shield',
    brand: 'MSA',
    model: 'Advantage 400',
    purchaseDate: '2024-07-01',
    quantity: 30,
    availableQty: 25,
    unit: 'Cái',
    location: 'Kho BHLĐ - Tầng 1',
    status: 'available',
    price: 280000,
  },
  {
    id: 'bhld-010',
    code: 'BHLĐ-ĐBHHC-001',
    name: 'Đồ bảo hộ hóa chất toàn thân',
    category: 'chemical_suit',
    brand: 'Lakeland',
    model: 'ChemMax 1',
    purchaseDate: '2024-08-15',
    expiryDate: '2027-08-15',
    quantity: 15,
    availableQty: 12,
    unit: 'Bộ',
    location: 'Kho BHLĐ - Tầng 1',
    status: 'available',
    lastInspectionDate: '2026-02-15',
    nextInspectionDate: '2026-08-15',
    price: 850000,
  },
];

// Mock Data - Lịch sử cấp phát
export const SAMPLE_BHLD_ASSIGNMENTS: BHLDAssignment[] = [
  {
    id: 'assign-001',
    assignmentCode: 'CP-BHLĐ-2026-001',
    assignmentDate: '2026-01-05',
    employee: {
      employeeCode: 'NV001',
      fullName: 'Trần Văn Bình',
      department: 'Phân xưởng sản xuất',
      position: 'Công nhân vận hành',
    },
    items: [
      {
        deviceId: 'bhld-001',
        deviceCode: 'BHLĐ-MŨ-001',
        deviceName: 'Mũ bảo hộ Tyco HPC200',
        category: 'helmet',
        quantity: 1,
        size: 'M',
        condition: 'new',
        expiryDate: '2029-01-15',
      },
      {
        deviceId: 'bhld-004',
        deviceCode: 'BHLĐ-GBH-002',
        deviceName: 'Giày bảo hộ cổ cao',
        category: 'safety_shoes',
        quantity: 1,
        size: '42',
        condition: 'new',
      },
      {
        deviceId: 'bhld-005',
        deviceCode: 'BHLĐ-BVT-001',
        deviceName: 'Bịt tai chống ồn',
        category: 'ear_protection',
        quantity: 1,
        condition: 'new',
      },
    ],
    status: 'active',
    issuedBy: 'Nguyễn Văn An - Phòng ATMT',
  },
  {
    id: 'assign-002',
    assignmentCode: 'CP-BHLĐ-2026-002',
    assignmentDate: '2026-01-10',
    employee: {
      employeeCode: 'NV002',
      fullName: 'Nguyễn Thị Lan',
      department: 'Phòng KCS',
      position: 'Kỹ thuật viên QC',
    },
    items: [
      {
        deviceId: 'bhld-001',
        deviceCode: 'BHLĐ-MŨ-001',
        deviceName: 'Mũ bảo hộ Tyco HPC200',
        category: 'helmet',
        quantity: 1,
        size: 'S',
        condition: 'good',
      },
      {
        deviceId: 'bhld-003',
        deviceCode: 'BHLĐ-GBH-001',
        deviceName: 'Kính bảo hộ chống hóa chất',
        category: 'safety_glasses',
        quantity: 1,
        condition: 'good',
      },
    ],
    status: 'active',
    issuedBy: 'Nguyễn Văn An - Phòng ATMT',
  },
  {
    id: 'assign-003',
    assignmentCode: 'CP-BHLĐ-2026-003',
    assignmentDate: '2026-02-15',
    employee: {
      employeeCode: 'NV003',
      fullName: 'Lê Văn Cường',
      department: 'Phân xưởng sản xuất',
      position: 'Tổ trưởng',
    },
    items: [
      {
        deviceId: 'bhld-008',
        deviceCode: 'BHLĐ-DAT-001',
        deviceName: 'Dây an toàn 5 điểm neo',
        category: 'safety_harness',
        quantity: 1,
        condition: 'new',
        serialNumber: 'HF-2023-015',
        expiryDate: '2028-06-15',
      },
      {
        deviceId: 'bhld-007',
        deviceCode: 'BHLĐ-ÁPĐ-001',
        deviceName: 'Áo phản quang 3M Safety Vest',
        category: 'reflective_vest',
        quantity: 1,
        size: 'L',
        condition: 'new',
      },
    ],
    status: 'needs_replacement',
    issuedBy: 'Nguyễn Văn An - Phòng ATMT',
    notes: 'Yêu cầu thay thế dây an toàn - đã quá hạn kiểm định',
  },
];

// Mock Data - Kiểm tra BHLĐ
export const SAMPLE_BHLD_INSPECTIONS: BHLDInspection[] = [
  {
    id: 'insp-001',
    inspectionCode: 'KT-BHLĐ-2026-001',
    inspectionDate: '2026-05-20',
    inspector: { id: 'emp-001', name: 'Nguyễn Văn An', certificate: 'ATMT-2024-015' },
    department: 'Phân xưởng sản xuất A',
    location: 'Khu vực máy ép - Dây chuyền 1',
    type: 'scheduled',
    result: 'fair',
    compliantCount: 18,
    nonCompliantCount: 4,
    findings: [
      {
        deviceId: 'bhld-001',
        deviceCode: 'BHLĐ-MŨ-001',
        deviceName: 'Mũ bảo hộ',
        employeeName: 'Trần Minh Tuấn',
        employeeCode: 'NV015',
        issue: 'Mũ bị nứt vỡ phần vành, không đảm bảo an toàn',
        severity: 'major',
        result: 'fail',
        action: 'Thu hồi và cấp mới',
        deadline: '2026-05-25',
        resolved: true,
      },
      {
        deviceId: 'bhld-004',
        deviceCode: 'BHLĐ-GBH-002',
        deviceName: 'Giày bảo hộ',
        employeeName: 'Hoàng Văn Hùng',
        employeeCode: 'NV022',
        issue: 'Đế giày mòn, không có độ bám',
        severity: 'major',
        result: 'poor',
        action: 'Thu hồi và cấp mới',
        deadline: '2026-05-30',
        resolved: false,
      },
    ],
    recommendations: 'Tăng cường kiểm tra định kỳ hàng tuần. Nhắc nhở CBNV về việc kiểm tra BHLĐ trước khi làm việc.',
    status: 'completed',
  },
  {
    id: 'insp-002',
    inspectionCode: 'KT-BHLĐ-2026-002',
    inspectionDate: '2026-06-01',
    inspector: { id: 'emp-002', name: 'Trần Thị Bình', certificate: 'ATMT-2024-089' },
    department: 'Phân xưởng sản xuất B',
    location: 'Khu vực hàn cắt',
    type: 'scheduled',
    status: 'scheduled',
    findings: [],
    compliantCount: 0,
    nonCompliantCount: 0,
  },
  {
    id: 'insp-003',
    inspectionCode: 'KT-BHLĐ-2026-003',
    inspectionDate: '2026-05-15',
    inspector: { id: 'emp-001', name: 'Nguyễn Văn An' },
    department: 'Kho vận',
    location: 'Khu vực nâng hạ',
    type: 'surprise',
    result: 'good',
    compliantCount: 25,
    nonCompliantCount: 1,
    findings: [
      {
        deviceId: 'bhld-008',
        deviceCode: 'BHLĐ-DAT-001',
        deviceName: 'Dây an toàn',
        issue: '1 dây an toàn đã quá hạn kiểm định',
        severity: 'critical',
        result: 'fail',
        action: 'Ngừng sử dụng, gửi kiểm định lại',
        resolved: false,
      },
    ],
    recommendations: 'Thực hiện kiểm định lại tất cả dây an toàn trong tháng 6/2026.',
    status: 'completed',
  },
];

// Mock Data - Bảo trì BHLĐ
export const SAMPLE_BHLD_MAINTENANCE: BHLDMaintenance[] = [
  {
    id: 'mnt-001',
    maintenanceCode: 'BT-BHLĐ-2026-001',
    deviceId: 'bhld-008',
    deviceCode: 'BHLĐ-DAT-001',
    deviceName: 'Dây an toàn 5 điểm neo',
    maintenanceDate: '2026-01-20',
    type: 'certification',
    description: 'Kiểm định an toàn định kỳ theo QCVN 08:2016/BLĐTBĐH',
    performedBy: 'Trung tâm Kiểm định BHLĐ',
    cost: 500000,
    nextMaintenanceDate: '2026-07-20',
    result: 'completed',
  },
  {
    id: 'mnt-002',
    maintenanceCode: 'BT-BHLĐ-2026-002',
    deviceId: 'bhld-001',
    deviceCode: 'BHLĐ-MŨ-001',
    deviceName: 'Mũ bảo hộ Tyco HPC200',
    maintenanceDate: '2026-02-10',
    type: 'replace',
    description: 'Thay thế mũ bảo hộ hỏng do va đập',
    performedBy: 'Kho BHLĐ - Phòng ATMT',
    cost: 350000,
    result: 'completed',
  },
  {
    id: 'mnt-003',
    maintenanceCode: 'BT-BHLĐ-2026-003',
    deviceId: 'bhld-006',
    deviceCode: 'BHLĐ-MNPĐ-001',
    deviceName: 'Mặt nạ phòng độc N95',
    maintenanceDate: '2026-04-15',
    type: 'replace',
    description: 'Thay thế lớp lọc định kỳ',
    performedBy: 'Kho BHLĐ - Phòng ATMT',
    cost: 15000,
    nextMaintenanceDate: '2026-10-15',
    result: 'completed',
  },
];

// Mock Data - Nhà cung cấp BHLĐ
export const SAMPLE_BHLD_SUPPLIERS: BHLDSupplier[] = [
  {
    id: 'sup-001',
    name: 'Công ty TNHH MTV Thiết bị AT Việt Nam',
    contactPerson: 'Nguyễn Đức Minh',
    phone: '028.3829.1234',
    email: 'minh.nd@thietbianvietnam.vn',
    address: '123 Đường Nguyễn Huệ, Quận 1, TP.HCM',
    products: ['helmet', 'gloves', 'safety_glasses', 'safety_shoes'],
    rating: 4.5,
    isApproved: true,
  },
  {
    id: 'sup-002',
    name: '3M Việt Nam - Đại lý chính thức',
    contactPerson: 'Trần Hoàng Nam',
    phone: '028.3836.5678',
    email: 'nam.th@3m.com',
    address: '456 Đường Lê Lợi, Quận 3, TP.HCM',
    products: ['respirator', 'ear_protection', 'safety_glasses', 'face_shield', 'reflective_vest'],
    rating: 5,
    isApproved: true,
  },
  {
    id: 'sup-003',
    name: 'Honeywell Safety Products Vietnam',
    contactPerson: 'Lê Thị Hương',
    phone: '028.3844.9012',
    email: 'huong.lt@honeywell.com',
    address: '789 Đường Điện Biên Phủ, Quận 10, TP.HCM',
    products: ['safety_harness', 'helmet', 'safety_glasses', 'chemical_suit'],
    rating: 4.8,
    isApproved: true,
  },
];
