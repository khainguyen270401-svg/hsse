// PCCC Types - Phòng cháy chữa cháy

// Device Types
export type PCCCDeviceType = 
  | 'extinguisher_co2' 
  | 'extinguisher_powder' 
  | 'extinguisher_foam' 
  | 'extinguisher_water'
  | 'sprinkler' 
  | 'fire_pump' 
  | 'fire_valve' 
  | 'hose_reel'
  | 'smoke_detector' 
  | 'heat_detector' 
  | 'fire_alarm_panel' 
  | 'exit_light' 
  | 'emergency_light';

export type PCCCDeviceStatus = 'operational' | 'needs_maintenance' | 'damaged' | 'expired';
export type PCCCInspectionType = 'scheduled' | 'surprise' | 'post_incident';
export type PCCCInspectionResult = 'pass' | 'fail' | 'conditional';
export type PCCCInspectionStatus = 'scheduled' | 'in_progress' | 'completed' | 'overdue';
export type PCCCIncidentType = 'fire' | 'smoke' | 'alarm_trigger' | 'false_alarm';
export type PCCCIncidentSeverity = 'minor' | 'moderate' | 'major' | 'catastrophic';
export type PCCCIncidentStatus = 'reported' | 'investigating' | 'closed';
export type PCCCDrillType = 'evacuation' | 'fire_suppression' | 'combined' | 'classroom';
export type PCCCDrillStatus = 'planned' | 'conducted' | 'evaluated';
export type PCCCComplianceStatus = 'valid' | 'expiring_soon' | 'expired';

// Labels
export const DEVICE_TYPE_LABELS: Record<PCCCDeviceType, string> = {
  extinguisher_co2: 'Bình CO2',
  extinguisher_powder: 'Bình bột',
  extinguisher_foam: 'Bình foam',
  extinguisher_water: 'Bình nước',
  sprinkler: 'Đầu phun sprinkler',
  fire_pump: 'Bơm chữa cháy',
  fire_valve: 'Van chữa cháy',
  hose_reel: 'Họng nước',
  smoke_detector: 'Đầu báo khói',
  heat_detector: 'Đầu báo nhiệt',
  fire_alarm_panel: 'Bảng điều khiển',
  exit_light: 'Đèn exit',
  emergency_light: 'Đèn chiếu sáng sự cố',
};

export const DEVICE_STATUS_LABELS: Record<PCCCDeviceStatus, string> = {
  operational: 'Hoạt động tốt',
  needs_maintenance: 'Cần bảo dưỡng',
  damaged: 'Hỏng',
  expired: 'Hết hạn',
};

export const DEVICE_STATUS_COLORS: Record<PCCCDeviceStatus, string> = {
  operational: 'bg-green-100 text-green-700 border-green-200',
  needs_maintenance: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  damaged: 'bg-red-100 text-red-700 border-red-200',
  expired: 'bg-gray-100 text-gray-700 border-gray-200',
};

export const INSPECTION_TYPE_LABELS: Record<PCCCInspectionType, string> = {
  scheduled: 'Định kỳ',
  surprise: 'Đột xuất',
  post_incident: 'Sau sự cố',
};

export const INSPECTION_RESULT_LABELS: Record<PCCCInspectionResult, string> = {
  pass: 'Đạt',
  fail: 'Không đạt',
  conditional: 'Có điều kiện',
};

export const INCIDENT_TYPE_LABELS: Record<PCCCIncidentType, string> = {
  fire: 'Cháy',
  smoke: 'Khói',
  alarm_trigger: 'Báo động giả',
  false_alarm: 'Còi báo cháy kích hoạt',
};

export const INCIDENT_SEVERITY_LABELS: Record<PCCCIncidentSeverity, string> = {
  minor: 'Nhẹ',
  moderate: 'Trung bình',
  major: 'Nghiêm trọng',
  catastrophic: 'Thảm họa',
};

export const INCIDENT_SEVERITY_COLORS: Record<PCCCIncidentSeverity, string> = {
  minor: 'bg-green-100 text-green-700 border-green-200',
  moderate: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  major: 'bg-orange-100 text-orange-700 border-orange-200',
  catastrophic: 'bg-red-100 text-red-700 border-red-200',
};

export const INCIDENT_STATUS_LABELS: Record<PCCCIncidentStatus, string> = {
  reported: 'Đã báo cáo',
  investigating: 'Đang điều tra',
  closed: 'Đã đóng',
};

export const DRILL_TYPE_LABELS: Record<PCCCDrillType, string> = {
  evacuation: 'Sơ tán',
  fire_suppression: 'Chữa cháy',
  combined: 'Kết hợp',
  classroom: 'Lớp học',
};

export const DRILL_STATUS_LABELS: Record<PCCCDrillStatus, string> = {
  planned: 'Đã lên kế hoạch',
  conducted: 'Đã diễn tập',
  evaluated: 'Đã đánh giá',
};

// Interfaces
export interface PCCCDevice {
  id: string;
  code: string;
  name: string;
  type: PCCCDeviceType;
  model: string;
  manufacturer: string;
  serialNumber: string;
  location: {
    building: string;
    floor: string;
    area: string;
  };
  installDate: string;
  expiryDate: string;
  lastMaintenanceDate: string;
  nextMaintenanceDate: string;
  status: PCCCDeviceStatus;
  capacity?: number;
  pressure?: number;
  image?: string;
}

export interface PCCCInspection {
  id: string;
  code: string;
  type: PCCCInspectionType;
  scheduledDate: string;
  conductedDate?: string;
  inspector: {
    id: string;
    name: string;
    certificate?: string;
  };
  location: {
    building: string;
    floor: string;
    area: string;
  };
  result?: PCCCInspectionResult;
  status: PCCCInspectionStatus;
  violations: number;
  devicesChecked: number;
  notes?: string;
}

export interface PCCCIncident {
  id: string;
  code: string;
  incidentDate: string;
  incidentTime: string;
  location: {
    building: string;
    floor: string;
    area: string;
  };
  type: PCCCIncidentType;
  severity: PCCCIncidentSeverity;
  cause: string;
  casualties: {
    deaths: number;
    injuries: number;
  };
  propertyDamage: {
    description: string;
    estimatedCost: number;
  };
  status: PCCCIncidentStatus;
  investigationNotes?: string;
}

export interface PCCCDrill {
  id: string;
  code: string;
  name: string;
  scheduledDate: string;
  actualDate?: string;
  type: PCCCDrillType;
  scenario: string;
  participants: number;
  attendance: number;
  score?: number;
  status: PCCCDrillStatus;
  evaluator?: string;
  notes?: string;
}

export interface PCCCCompliance {
  id: string;
  type: 'license' | 'certificate' | 'inspection_report';
  name: string;
  licenseNumber: string;
  issuingAuthority: string;
  issueDate: string;
  expiryDate: string;
  status: PCCCComplianceStatus;
  documentUrl?: string;
}

// Mock Data
export const SAMPLE_DEVICES: PCCCDevice[] = [
  {
    id: 'dev-001',
    code: 'PCCC-EX-CO2-001',
    name: 'Bình chữa cháy CO2 - Tầng 1',
    type: 'extinguisher_co2',
    model: 'ABC 5kg',
    manufacturer: 'Tyco',
    serialNumber: 'TC-2024-001',
    location: { building: 'Nhà máy A', floor: 'Tầng 1', area: 'Khu vực hành lang' },
    installDate: '2024-01-15',
    expiryDate: '2027-01-15',
    lastMaintenanceDate: '2025-01-15',
    nextMaintenanceDate: '2026-01-15',
    status: 'operational',
    capacity: 5,
    pressure: 150,
  },
  {
    id: 'dev-002',
    code: 'PCCC-EX-PWD-002',
    name: 'Bình bột 8kg - Kho B',
    type: 'extinguisher_powder',
    model: 'ABC 8kg',
    manufacturer: 'PAG',
    serialNumber: 'PG-2024-045',
    location: { building: 'Kho B', floor: 'Tầng 1', area: 'Lối vào chính' },
    installDate: '2024-02-20',
    expiryDate: '2027-02-20',
    lastMaintenanceDate: '2025-02-20',
    nextMaintenanceDate: '2026-02-20',
    status: 'needs_maintenance',
    capacity: 8,
    pressure: 120,
  },
  {
    id: 'dev-003',
    code: 'PCCC-SMK-001',
    name: 'Đầu báo khói - PCCC-001',
    type: 'smoke_detector',
    model: 'System Sensor 1851',
    manufacturer: 'Honeywell',
    serialNumber: 'HS-2023-112',
    location: { building: 'Nhà máy A', floor: 'Tầng 2', area: 'Phòng server' },
    installDate: '2023-06-01',
    expiryDate: '2028-06-01',
    lastMaintenanceDate: '2025-06-01',
    nextMaintenanceDate: '2026-06-01',
    status: 'operational',
  },
  {
    id: 'dev-004',
    code: 'PCCC-EXT-LT-001',
    name: 'Đèn exit - Lối thoát 1',
    type: 'exit_light',
    model: 'Emergency Lite',
    manufacturer: 'Philips',
    serialNumber: 'PL-2024-008',
    location: { building: 'Nhà máy A', floor: 'Tầng 1', area: 'Lối thoát hiểm B' },
    installDate: '2024-03-10',
    expiryDate: '2029-03-10',
    lastMaintenanceDate: '2025-03-10',
    nextMaintenanceDate: '2026-03-10',
    status: 'operational',
  },
  {
    id: 'dev-005',
    code: 'PCCC-PMP-001',
    name: 'Bơm chữa cháy dự phòng',
    type: 'fire_pump',
    model: 'Grundfos CP 15-50',
    manufacturer: 'Grundfos',
    serialNumber: 'GF-2022-003',
    location: { building: 'Hệ thống PCCC', floor: 'Hầm', area: 'Phòng máy bơm' },
    installDate: '2022-05-15',
    expiryDate: '2032-05-15',
    lastMaintenanceDate: '2025-05-15',
    nextMaintenanceDate: '2026-05-15',
    status: 'operational',
  },
  {
    id: 'dev-006',
    code: 'PCCC-EX-CO2-003',
    name: 'Bình CO2 - Phòng máy',
    type: 'extinguisher_co2',
    model: 'ABC 3kg',
    manufacturer: 'Tyco',
    serialNumber: 'TC-2023-089',
    location: { building: 'Nhà máy A', floor: 'Tầng 3', area: 'Phòng máy server' },
    installDate: '2023-08-01',
    expiryDate: '2026-08-01',
    lastMaintenanceDate: '2024-08-01',
    nextMaintenanceDate: '2025-08-01',
    status: 'expired',
    capacity: 3,
    pressure: 140,
  },
  {
    id: 'dev-007',
    code: 'PCCC-HSE-001',
    name: 'Họng nước chữa cháy',
    type: 'hose_reel',
    model: 'Fire Hose Reel 30m',
    manufacturer: 'Angus Fire',
    serialNumber: 'AF-2023-056',
    location: { building: 'Nhà máy A', floor: 'Tầng 1', area: 'Hành lang A' },
    installDate: '2023-04-20',
    expiryDate: '2028-04-20',
    lastMaintenanceDate: '2025-04-20',
    nextMaintenanceDate: '2026-04-20',
    status: 'operational',
  },
  {
    id: 'dev-008',
    code: 'PCCC-SPR-001',
    name: 'Hệ thống sprinkler - Kho A',
    type: 'sprinkler',
    model: 'Tyco TY-B',
    manufacturer: 'Tyco',
    serialNumber: 'TY-2022-201',
    location: { building: 'Kho A', floor: 'Trần', area: 'Toàn bộ kho' },
    installDate: '2022-11-01',
    expiryDate: '2032-11-01',
    lastMaintenanceDate: '2025-11-01',
    nextMaintenanceDate: '2026-11-01',
    status: 'operational',
  },
  {
    id: 'dev-009',
    code: 'PCCC-FAP-001',
    name: 'Bảng điều khiển báo cháy',
    type: 'fire_alarm_panel',
    model: 'Notifier NFS2-640',
    manufacturer: 'Honeywell',
    serialNumber: 'HN-2023-012',
    location: { building: 'Nhà máy A', floor: 'Tầng 1', area: 'Phòng bảo vệ' },
    installDate: '2023-02-15',
    expiryDate: '2028-02-15',
    lastMaintenanceDate: '2025-02-15',
    nextMaintenanceDate: '2026-02-15',
    status: 'operational',
  },
  {
    id: 'dev-010',
    code: 'PCCC-EX-FM-001',
    name: 'Bình foam - Trạm xăng',
    type: 'extinguisher_foam',
    model: 'Foam 50L',
    manufacturer: 'Ansul',
    serialNumber: 'ANS-2024-023',
    location: { building: 'Trạm xăng', floor: 'Mặt bằng', area: 'Khu vực bồn chứa' },
    installDate: '2024-06-01',
    expiryDate: '2027-06-01',
    lastMaintenanceDate: '2025-06-01',
    nextMaintenanceDate: '2026-06-01',
    status: 'damaged',
    capacity: 50,
  },
];

export const SAMPLE_INSPECTIONS: PCCCInspection[] = [
  {
    id: 'insp-001',
    code: 'KT-PCCC-2026-001',
    type: 'scheduled',
    scheduledDate: '2026-05-28',
    conductedDate: '2026-05-28',
    inspector: { id: 'emp-001', name: 'Nguyễn Văn An', certificate: 'PCCC-2024-156' },
    location: { building: 'Nhà máy A', floor: 'Tầng 1', area: 'Toàn bộ' },
    result: 'pass',
    status: 'completed',
    violations: 0,
    devicesChecked: 24,
    notes: 'Tất cả thiết bị hoạt động bình thường',
  },
  {
    id: 'insp-002',
    code: 'KT-PCCC-2026-002',
    type: 'scheduled',
    scheduledDate: '2026-06-15',
    inspector: { id: 'emp-002', name: 'Trần Thị Bình', certificate: 'PCCC-2024-089' },
    location: { building: 'Kho A', floor: 'Tầng 1', area: 'Khu vực lưu trữ' },
    status: 'scheduled',
    violations: 0,
    devicesChecked: 0,
  },
  {
    id: 'insp-003',
    code: 'KT-PCCC-2026-003',
    type: 'scheduled',
    scheduledDate: '2026-05-10',
    conductedDate: '2026-05-10',
    inspector: { id: 'emp-001', name: 'Nguyễn Văn An', certificate: 'PCCC-2024-156' },
    location: { building: 'Kho B', floor: 'Tầng 1', area: 'Toàn bộ' },
    result: 'conditional',
    status: 'completed',
    violations: 2,
    devicesChecked: 18,
    notes: 'Cần thay thế 1 bình bột hết hạn, kiểm tra lại áp suất',
  },
  {
    id: 'insp-004',
    code: 'KT-PCCC-2026-004',
    type: 'surprise',
    scheduledDate: '2026-05-20',
    conductedDate: '2026-05-20',
    inspector: { id: 'emp-003', name: 'Lê Hoàng Cường', certificate: 'PCCC-2023-234' },
    location: { building: 'Trạm xăng', floor: 'Mặt bằng', area: 'Khu vực bồn chứa' },
    result: 'fail',
    status: 'completed',
    violations: 1,
    devicesChecked: 8,
    notes: 'Bình foam bị hỏng - cần thay thế ngay',
  },
  {
    id: 'insp-005',
    code: 'KT-PCCC-2026-005',
    type: 'scheduled',
    scheduledDate: '2026-07-01',
    inspector: { id: 'emp-002', name: 'Trần Thị Bình', certificate: 'PCCC-2024-089' },
    location: { building: 'Nhà máy A', floor: 'Tầng 2', area: 'Phòng server' },
    status: 'scheduled',
    violations: 0,
    devicesChecked: 0,
  },
];

export const SAMPLE_INCIDENTS: PCCCIncident[] = [
  {
    id: 'inc-001',
    code: 'PCCC-2026-001',
    incidentDate: '2026-01-15',
    incidentTime: '14:30',
    location: { building: 'Kho B', floor: 'Tầng 1', area: 'Khu vực A' },
    type: 'alarm_trigger',
    severity: 'minor',
    cause: 'Hàn cắt gần khu vực cảm biến khói',
    casualties: { deaths: 0, injuries: 0 },
    propertyDamage: { description: 'Không có thiệt hại', estimatedCost: 0 },
    status: 'closed',
    investigationNotes: 'Cảnh báo giả do hoạt động hàn. Đã nhắc nhở nhà thầu về quy định PCCC.',
  },
  {
    id: 'inc-002',
    code: 'PCCC-2026-002',
    incidentDate: '2026-03-22',
    incidentTime: '09:15',
    location: { building: 'Nhà máy A', floor: 'Tầng 3', area: 'Phòng server' },
    type: 'smoke',
    severity: 'moderate',
    cause: 'Quá tải ổ cắm điện gây cháy khói',
    casualties: { deaths: 0, injuries: 1 },
    propertyDamage: { description: '1 máy tính bị hỏng, thiệt hại nhỏ', estimatedCost: 15000000 },
    status: 'closed',
    investigationNotes: 'Đã khắc phục, lắp thêm ổ cắm và aptomat. Nhân viên được đào tạo lại.',
  },
  {
    id: 'inc-003',
    code: 'PCCC-2026-003',
    incidentDate: '2026-05-10',
    incidentTime: '16:45',
    location: { building: 'Trạm xăng', floor: 'Mặt bằng', area: 'Khu vực bồn chứa' },
    type: 'false_alarm',
    severity: 'minor',
    cause: 'Cảm biến nhiệt phản ứng với ánh nắng trực tiếp',
    casualties: { deaths: 0, injuries: 0 },
    propertyDamage: { description: 'Không có thiệt hại', estimatedCost: 0 },
    status: 'investigating',
    investigationNotes: 'Đang kiểm tra và điều chỉnh ngưỡng cảm biến.',
  },
];

export const SAMPLE_DRILLS: PCCCDrill[] = [
  {
    id: 'drill-001',
    code: 'DN-PCCC-2026-001',
    name: 'Diễn tập sơ tán - Nhà máy A',
    scheduledDate: '2026-04-15',
    actualDate: '2026-04-15',
    type: 'evacuation',
    scenario: 'Cháy tầng 2 - yêu cầu sơ tán toàn bộ nhân viên',
    participants: 85,
    attendance: 82,
    score: 8.5,
    status: 'evaluated',
    evaluator: 'Đại úy Trần Văn Đức - PCCC Quận',
    notes: 'Thời gian sơ tán: 4 phút 30 giây. Cần cải thiện lối thoát phụ.',
  },
  {
    id: 'drill-002',
    code: 'DN-PCCC-2026-002',
    name: 'Diễn tập chữa cháy - Kho A',
    scheduledDate: '2026-07-20',
    type: 'fire_suppression',
    scenario: 'Cháy kho chứa - sử dụng sprinkler và bình chữa cháy',
    participants: 25,
    attendance: 0,
    status: 'planned',
  },
  {
    id: 'drill-003',
    code: 'DN-PCCC-2026-003',
    name: 'Đào tạo PCCC - Lớp mới',
    scheduledDate: '2026-06-10',
    type: 'classroom',
    scenario: 'Quy định PCCC và cách sử dụng bình chữa cháy',
    participants: 40,
    attendance: 0,
    status: 'planned',
  },
];

export const SAMPLE_COMPLIANCE: PCCCCompliance[] = [
  {
    id: 'comp-001',
    type: 'license',
    name: 'Giấy phép PCCC',
    licenseNumber: 'GPLX-PCCC-2024-0156',
    issuingAuthority: 'Cảnh sát PCCC TP.HCM',
    issueDate: '2024-06-15',
    expiryDate: '2027-06-15',
    status: 'valid',
  },
  {
    id: 'comp-002',
    type: 'certificate',
    name: 'Chứng nhận kiểm định PCCC',
    licenseNumber: 'CNKĐ-PCCC-2023-089',
    issuingAuthority: 'Cục PCCC & CNCH',
    issueDate: '2023-12-01',
    expiryDate: '2026-12-01',
    status: 'expiring_soon',
  },
];
