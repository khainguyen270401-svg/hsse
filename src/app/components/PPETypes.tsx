// ─── PPE Management Module – Types & Sample Data ─────────────────────────────
// Quản lý Trang bị Bảo hộ Lao động (BHLĐ / PPE)

export type PPECategory =
  | 'head'        // Bảo vệ đầu
  | 'eye-face'    // Bảo vệ mắt/mặt
  | 'hand'        // Bảo vệ tay
  | 'foot'        // Bảo vệ chân
  | 'body'        // Bảo vệ toàn thân
  | 'respiratory' // Bảo vệ hô hấp
  | 'fall'        // Chống ngã
  | 'hearing'     // Bảo vệ thính giác
  | 'general';    // Chung

export type PPEIssuanceStatus = 'pending-sign' | 'active' | 'returned' | 'lost';
export type PPEItemStatus = 'in-use' | 'expiring-soon' | 'expired' | 'returned' | 'lost';
export type StockStatus = 'ok' | 'low' | 'critical' | 'out';

export const PPE_CATEGORY_LABELS: Record<PPECategory, string> = {
  head: 'Bảo vệ đầu',
  'eye-face': 'Bảo vệ mắt/mặt',
  hand: 'Bảo vệ tay',
  foot: 'Bảo vệ chân',
  body: 'Bảo vệ toàn thân',
  respiratory: 'Bảo vệ hô hấp',
  fall: 'Chống ngã',
  hearing: 'Bảo vệ thính giác',
  general: 'Chung',
};

export const PPE_CATEGORY_ICONS: Record<PPECategory, string> = {
  head: '⛑️',
  'eye-face': '🥽',
  hand: '🧤',
  foot: '👢',
  body: '🦺',
  respiratory: '😷',
  fall: '🔗',
  hearing: '👂',
  general: '🛡️',
};

export const PPE_CATEGORY_COLORS: Record<PPECategory, string> = {
  head: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  'eye-face': 'bg-blue-100 text-blue-700 border-blue-200',
  hand: 'bg-orange-100 text-orange-700 border-orange-200',
  foot: 'bg-brown-100 text-amber-800 border-amber-200',
  body: 'bg-teal-100 text-teal-700 border-teal-200',
  respiratory: 'bg-cyan-100 text-cyan-700 border-cyan-200',
  fall: 'bg-purple-100 text-purple-700 border-purple-200',
  hearing: 'bg-pink-100 text-pink-700 border-pink-200',
  general: 'bg-gray-100 text-gray-700 border-gray-200',
};

// ─── PPE Catalog Item ─────────────────────────────────────────────────────────
export interface PPECatalogItem {
  id: string;
  code: string;
  name: string;
  category: PPECategory;
  standard?: string;     // TCVN, EN, OSHA standard
  unit: string;          // cái, đôi, bộ, cái
  lifecycleMonths: number; // 0 = single-use/disposable
  unitCost: number;      // VND
  supplier: string;
  description?: string;
  linkedHazards: string[];
}

// ─── PPE Inventory ────────────────────────────────────────────────────────────
export interface PPEInventory {
  ppeId: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  lastRestockDate: string;
  lastRestockQty: number;
  location: string;
  stockStatus: StockStatus;
}

// ─── PPE Issuance Record ──────────────────────────────────────────────────────
export interface PPEIssuanceItem {
  ppeId: string;
  ppeName: string;
  category: PPECategory;
  quantity: number;
  issueDate: string;
  expiryDate: string;
  returnDate?: string;
  returnCondition?: 'good' | 'worn' | 'damaged' | 'lost';
  status: PPEItemStatus;
  unitCost: number;
  notes?: string;
}

export interface PPEIssuance {
  id: string;
  issuanceCode: string;
  issuanceDate: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  position: string;
  items: PPEIssuanceItem[];
  issuedBy: string;
  signedByEmployee: boolean;
  signedDate?: string;
  status: PPEIssuanceStatus;
  notes?: string;
  totalCost: number;
  linkedRiskIds?: string[];
}

// ─── PPE Matrix (Định biên BHLĐ theo Vị trí / Khu vực) ───────────────────────
export interface PPERequirement {
  ppeId: string;
  ppeName: string;
  category: PPECategory;
  quantity: number;
  cycleMonths: number;
  isOptional?: boolean;
  linkedRiskIds?: string[];
  notes?: string;
}

export interface PPEMatrixRow {
  id: string;
  position: string;
  department: string;
  workArea: string;
  riskLevel: 'high' | 'medium' | 'low';
  linkedRiskIds: string[];
  requirements: PPERequirement[];
}

// ─── Label / Color helpers ────────────────────────────────────────────────────
export const ISSUANCE_STATUS_LABELS: Record<PPEIssuanceStatus, string> = {
  'pending-sign': 'Chờ ký nhận',
  active: 'Đang sử dụng',
  returned: 'Đã thu hồi',
  lost: 'Thất lạc',
};

export const ISSUANCE_STATUS_COLORS: Record<PPEIssuanceStatus, string> = {
  'pending-sign': 'bg-yellow-100 text-yellow-700',
  active: 'bg-green-100 text-green-700',
  returned: 'bg-gray-100 text-gray-600',
  lost: 'bg-red-100 text-red-700',
};

export const ITEM_STATUS_LABELS: Record<PPEItemStatus, string> = {
  'in-use': 'Đang dùng',
  'expiring-soon': 'Sắp hết hạn',
  expired: 'Hết hạn',
  returned: 'Đã thu hồi',
  lost: 'Thất lạc',
};

export const ITEM_STATUS_COLORS: Record<PPEItemStatus, string> = {
  'in-use': 'bg-green-100 text-green-700 border-green-200',
  'expiring-soon': 'bg-yellow-100 text-yellow-700 border-yellow-200',
  expired: 'bg-red-100 text-red-700 border-red-200',
  returned: 'bg-gray-100 text-gray-500 border-gray-200',
  lost: 'bg-red-100 text-red-600 border-red-200',
};

export const STOCK_STATUS_COLORS: Record<StockStatus, string> = {
  ok: 'bg-green-100 text-green-700',
  low: 'bg-yellow-100 text-yellow-700',
  critical: 'bg-red-100 text-red-700',
  out: 'bg-red-200 text-red-800',
};

export const STOCK_STATUS_LABELS: Record<StockStatus, string> = {
  ok: 'Đủ hàng',
  low: 'Sắp hết',
  critical: 'Tồn kho thấp',
  out: 'Hết hàng',
};

// ─── Sample Catalog ───────────────────────────────────────────────────────────
export const PPE_CATALOG: PPECatalogItem[] = [
  {
    id: 'PPE-CAT-001', code: 'BHLĐ-001',
    name: 'Mũ bảo hộ nhựa ABS', category: 'head',
    standard: 'TCVN 6407:1998', unit: 'cái', lifecycleMonths: 36, unitCost: 85000,
    supplier: 'Công ty BHLĐ Minh An',
    description: 'Mũ bảo hộ nhựa cứng ABS, chịu lực tác động, chịu nhiệt',
    linkedHazards: ['Làm việc trên cao', 'Cơ học', 'Điện'],
  },
  {
    id: 'PPE-CAT-002', code: 'BHLĐ-002',
    name: 'Kính bảo hộ trong suốt', category: 'eye-face',
    standard: 'TCVN 7617:2007', unit: 'cái', lifecycleMonths: 12, unitCost: 45000,
    supplier: 'Công ty BHLĐ Minh An',
    description: 'Kính bảo hộ nhựa PC trong suốt, chống bụi và văng bắn',
    linkedHazards: ['Cơ học', 'Hóa học nhẹ'],
  },
  {
    id: 'PPE-CAT-003', code: 'BHLĐ-003',
    name: 'Kính bảo hộ chống hóa chất', category: 'eye-face',
    standard: 'EN 166:2002', unit: 'cái', lifecycleMonths: 12, unitCost: 120000,
    supplier: 'Safety Tech VN',
    description: 'Kính bảo hộ kín khít, chống bắn hóa chất lỏng và khí',
    linkedHazards: ['Hóa học'],
  },
  {
    id: 'PPE-CAT-004', code: 'BHLĐ-004',
    name: 'Găng tay vải phủ cao su', category: 'hand',
    standard: 'TCVN 5082:2002', unit: 'đôi', lifecycleMonths: 1, unitCost: 18000,
    supplier: 'Công ty BHLĐ Minh An',
    description: 'Găng tay vải dệt phủ cao su lòng bàn tay, chống trượt',
    linkedHazards: ['Cơ học nhẹ'],
  },
  {
    id: 'PPE-CAT-005', code: 'BHLĐ-005',
    name: 'Găng tay chống cắt cấp độ 5', category: 'hand',
    standard: 'EN 388:2016', unit: 'đôi', lifecycleMonths: 6, unitCost: 280000,
    supplier: 'Honeywell Distribution VN',
    description: 'Găng tay sợi HPPE chống cắt cấp độ 5, phù hợp vận hành CNC/máy cắt',
    linkedHazards: ['Cơ học', 'Cắt'],
  },
  {
    id: 'PPE-CAT-006', code: 'BHLĐ-006',
    name: 'Găng tay cao su chống hóa chất', category: 'hand',
    standard: 'EN 374:2016', unit: 'đôi', lifecycleMonths: 3, unitCost: 95000,
    supplier: 'Safety Tech VN',
    description: 'Găng tay cao su nitrile dày, chống axit/kiềm và dung môi',
    linkedHazards: ['Hóa học'],
  },
  {
    id: 'PPE-CAT-007', code: 'BHLĐ-007',
    name: 'Găng tay cách điện 1000V', category: 'hand',
    standard: 'IEC 60903:2002', unit: 'đôi', lifecycleMonths: 12, unitCost: 580000,
    supplier: 'Honeywell Distribution VN',
    description: 'Găng tay cách điện cao su, chịu được điện áp đến 1000V',
    linkedHazards: ['Điện'],
  },
  {
    id: 'PPE-CAT-008', code: 'BHLĐ-008',
    name: 'Giày bảo hộ mũi thép S1P', category: 'foot',
    standard: 'TCVN 9447:2012', unit: 'đôi', lifecycleMonths: 12, unitCost: 350000,
    supplier: 'Công ty BHLĐ Minh An',
    description: 'Giày bảo hộ mũi thép chống va đập 200J, đế chống đâm xuyên',
    linkedHazards: ['Cơ học', 'Làm việc trên cao'],
  },
  {
    id: 'PPE-CAT-009', code: 'BHLĐ-009',
    name: 'Ủng PVC chống hóa chất', category: 'foot',
    standard: 'EN ISO 20345:2011', unit: 'đôi', lifecycleMonths: 12, unitCost: 210000,
    supplier: 'Safety Tech VN',
    description: 'Ủng PVC cứng chống hóa chất, không thấm nước',
    linkedHazards: ['Hóa học'],
  },
  {
    id: 'PPE-CAT-010', code: 'BHLĐ-010',
    name: 'Quần áo bảo hộ vải cotton', category: 'body',
    standard: 'TCVN 7652:2007', unit: 'bộ', lifecycleMonths: 6, unitCost: 250000,
    supplier: 'Công ty BHLĐ Minh An',
    description: 'Bộ quần áo bảo hộ cotton chống bụi, chống dầu nhẹ',
    linkedHazards: ['Cơ học', 'Bụi'],
  },
  {
    id: 'PPE-CAT-011', code: 'BHLĐ-011',
    name: 'Áo liền quần chống hóa chất', category: 'body',
    standard: 'EN 13982-1:2004', unit: 'bộ', lifecycleMonths: 12, unitCost: 850000,
    supplier: 'Safety Tech VN',
    description: 'Áo liền quần Tyvek chống hóa chất, không thấm',
    linkedHazards: ['Hóa học'],
  },
  {
    id: 'PPE-CAT-012', code: 'BHLĐ-012',
    name: 'Khẩu trang bụi N95 FFP2', category: 'respiratory',
    standard: 'NIOSH N95/EN 149 FFP2', unit: 'cái', lifecycleMonths: 0, unitCost: 25000,
    supplier: 'Honeywell Distribution VN',
    description: 'Khẩu trang lọc bụi hiệu suất ≥95%, dùng 1 lần',
    linkedHazards: ['Bụi', 'Hạt mịn'],
  },
  {
    id: 'PPE-CAT-013', code: 'BHLĐ-013',
    name: 'Mặt nạ phòng hơi độc (bộ lọc hóa chất)', category: 'respiratory',
    standard: 'EN 136:1998 + EN 14387', unit: 'cái', lifecycleMonths: 36, unitCost: 1250000,
    supplier: 'Safety Tech VN',
    description: 'Mặt nạ toàn mặt với bộ lọc A2B2E2K2 cho hóa chất hữu cơ/vô cơ',
    linkedHazards: ['Hóa học', 'Hơi độc'],
  },
  {
    id: 'PPE-CAT-014', code: 'BHLĐ-014',
    name: 'Dây an toàn toàn thân (Full body harness)', category: 'fall',
    standard: 'EN 361:2002 / ANSI Z359.1', unit: 'bộ', lifecycleMonths: 36, unitCost: 1800000,
    supplier: 'Petzl Vietnam',
    description: 'Bộ dây đai an toàn toàn thân phòng ngã từ cao, kèm móc khóa tự động',
    linkedHazards: ['Làm việc trên cao', 'Ngã'],
  },
  {
    id: 'PPE-CAT-015', code: 'BHLĐ-015',
    name: 'Nút tai chống ồn (disposable)', category: 'hearing',
    standard: 'EN 352-2:2002', unit: 'đôi', lifecycleMonths: 0, unitCost: 8000,
    supplier: 'Công ty BHLĐ Minh An',
    description: 'Nút tai xốp dùng 1 lần, giảm ồn 33dB SNR, dùng cho môi trường tiếng ồn cao',
    linkedHazards: ['Tiếng ồn'],
  },
  {
    id: 'PPE-CAT-016', code: 'BHLĐ-016',
    name: 'Áo phản quang cao tầm nhìn', category: 'body',
    standard: 'EN ISO 20471:2013', unit: 'cái', lifecycleMonths: 12, unitCost: 180000,
    supplier: 'Công ty BHLĐ Minh An',
    description: 'Áo gile/vest phản quang cấp 2, dùng trong khu vực xe nâng và kho',
    linkedHazards: ['Xe nâng', 'Giao thông nội bộ'],
  },
];

// ─── Sample Inventory ─────────────────────────────────────────────────────────
export const PPE_INVENTORY: PPEInventory[] = [
  { ppeId: 'PPE-CAT-001', currentStock: 45, minStock: 20, maxStock: 100, lastRestockDate: '2026-03-01', lastRestockQty: 50, location: 'Kho BHLĐ – Kệ A1', stockStatus: 'ok' },
  { ppeId: 'PPE-CAT-002', currentStock: 30, minStock: 15, maxStock: 80, lastRestockDate: '2026-03-15', lastRestockQty: 40, location: 'Kho BHLĐ – Kệ A2', stockStatus: 'ok' },
  { ppeId: 'PPE-CAT-003', currentStock: 8,  minStock: 10, maxStock: 40, lastRestockDate: '2026-02-20', lastRestockQty: 20, location: 'Kho BHLĐ – Kệ A2', stockStatus: 'low' },
  { ppeId: 'PPE-CAT-004', currentStock: 120, minStock: 50, maxStock: 300, lastRestockDate: '2026-04-01', lastRestockQty: 100, location: 'Kho BHLĐ – Kệ B1', stockStatus: 'ok' },
  { ppeId: 'PPE-CAT-005', currentStock: 12, minStock: 15, maxStock: 60, lastRestockDate: '2026-02-10', lastRestockQty: 20, location: 'Kho BHLĐ – Kệ B2', stockStatus: 'low' },
  { ppeId: 'PPE-CAT-006', currentStock: 18, minStock: 10, maxStock: 50, lastRestockDate: '2026-03-20', lastRestockQty: 20, location: 'Kho BHLĐ – Kệ B3', stockStatus: 'ok' },
  { ppeId: 'PPE-CAT-007', currentStock: 6,  minStock: 8,  maxStock: 30, lastRestockDate: '2026-01-15', lastRestockQty: 10, location: 'Kho BHLĐ – Tủ Điện', stockStatus: 'critical' },
  { ppeId: 'PPE-CAT-008', currentStock: 25, minStock: 20, maxStock: 80, lastRestockDate: '2026-03-10', lastRestockQty: 30, location: 'Kho BHLĐ – Kệ C1', stockStatus: 'ok' },
  { ppeId: 'PPE-CAT-009', currentStock: 3,  minStock: 8,  maxStock: 30, lastRestockDate: '2025-12-20', lastRestockQty: 15, location: 'Kho BHLĐ – Kệ C2', stockStatus: 'critical' },
  { ppeId: 'PPE-CAT-010', currentStock: 40, minStock: 20, maxStock: 100, lastRestockDate: '2026-04-01', lastRestockQty: 40, location: 'Kho BHLĐ – Kệ D1', stockStatus: 'ok' },
  { ppeId: 'PPE-CAT-011', currentStock: 5,  minStock: 5,  maxStock: 25, lastRestockDate: '2026-01-10', lastRestockQty: 10, location: 'Kho BHLĐ – Kệ D2', stockStatus: 'low' },
  { ppeId: 'PPE-CAT-012', currentStock: 85, minStock: 50, maxStock: 200, lastRestockDate: '2026-04-10', lastRestockQty: 100, location: 'Kho BHLĐ – Kệ E1', stockStatus: 'ok' },
  { ppeId: 'PPE-CAT-013', currentStock: 4,  minStock: 4,  maxStock: 20, lastRestockDate: '2025-11-20', lastRestockQty: 8, location: 'Kho BHLĐ – Tủ HC', stockStatus: 'low' },
  { ppeId: 'PPE-CAT-014', currentStock: 8,  minStock: 6,  maxStock: 25, lastRestockDate: '2026-02-15', lastRestockQty: 10, location: 'Kho BHLĐ – Kệ F1', stockStatus: 'ok' },
  { ppeId: 'PPE-CAT-015', currentStock: 200, minStock: 80, maxStock: 400, lastRestockDate: '2026-04-15', lastRestockQty: 200, location: 'Kho BHLĐ – Kệ E2', stockStatus: 'ok' },
  { ppeId: 'PPE-CAT-016', currentStock: 22, minStock: 15, maxStock: 60, lastRestockDate: '2026-03-25', lastRestockQty: 25, location: 'Kho BHLĐ – Kệ G1', stockStatus: 'ok' },
];

// ─── Sample Issuances ─────────────────────────────────────────────────────────
export const SAMPLE_ISSUANCES: PPEIssuance[] = [
  {
    id: 'ISS-001', issuanceCode: 'BHLĐ-2026-Q1-001',
    issuanceDate: '2026-01-10',
    employeeCode: 'NV001', employeeName: 'Trần Văn B',
    department: 'Phân xưởng sản xuất', position: 'Công nhân vận hành máy',
    issuedBy: 'Nguyễn Thị Hà – Nhân viên BHLĐ',
    signedByEmployee: true, signedDate: '2026-01-10',
    status: 'active', totalCost: 631000,
    linkedRiskIds: ['RISK-003'],
    items: [
      { ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head', quantity: 1, issueDate: '2026-01-10', expiryDate: '2029-01-10', status: 'in-use', unitCost: 85000 },
      { ppeId: 'PPE-CAT-002', ppeName: 'Kính bảo hộ trong suốt', category: 'eye-face', quantity: 1, issueDate: '2026-01-10', expiryDate: '2027-01-10', status: 'in-use', unitCost: 45000 },
      { ppeId: 'PPE-CAT-005', ppeName: 'Găng tay chống cắt cấp độ 5', category: 'hand', quantity: 2, issueDate: '2026-01-10', expiryDate: '2026-07-10', status: 'expiring-soon', unitCost: 280000 },
      { ppeId: 'PPE-CAT-008', ppeName: 'Giày bảo hộ mũi thép S1P', category: 'foot', quantity: 1, issueDate: '2026-01-10', expiryDate: '2027-01-10', status: 'in-use', unitCost: 350000 },
      { ppeId: 'PPE-CAT-010', ppeName: 'Quần áo bảo hộ vải cotton', category: 'body', quantity: 1, issueDate: '2026-01-10', expiryDate: '2026-07-10', status: 'expiring-soon', unitCost: 250000 },
    ],
  },
  {
    id: 'ISS-002', issuanceCode: 'BHLĐ-2026-Q1-002',
    issuanceDate: '2026-01-15',
    employeeCode: 'NV002', employeeName: 'Nguyễn Thị C',
    department: 'Phân xưởng sản xuất', position: 'Kỹ thuật viên bảo trì',
    issuedBy: 'Nguyễn Thị Hà – Nhân viên BHLĐ',
    signedByEmployee: true, signedDate: '2026-01-15',
    status: 'active', totalCost: 2862000,
    linkedRiskIds: ['RISK-001', 'RISK-002'],
    items: [
      { ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head', quantity: 1, issueDate: '2026-01-15', expiryDate: '2029-01-15', status: 'in-use', unitCost: 85000 },
      { ppeId: 'PPE-CAT-007', ppeName: 'Găng tay cách điện 1000V', category: 'hand', quantity: 1, issueDate: '2026-01-15', expiryDate: '2027-01-15', status: 'in-use', unitCost: 580000 },
      { ppeId: 'PPE-CAT-008', ppeName: 'Giày bảo hộ mũi thép S1P', category: 'foot', quantity: 1, issueDate: '2026-01-15', expiryDate: '2027-01-15', status: 'in-use', unitCost: 350000 },
      { ppeId: 'PPE-CAT-014', ppeName: 'Dây an toàn toàn thân (Full body harness)', category: 'fall', quantity: 1, issueDate: '2026-01-15', expiryDate: '2029-01-15', status: 'in-use', unitCost: 1800000 },
      { ppeId: 'PPE-CAT-002', ppeName: 'Kính bảo hộ trong suốt', category: 'eye-face', quantity: 1, issueDate: '2026-01-15', expiryDate: '2027-01-15', status: 'in-use', unitCost: 45000 },
    ],
  },
  {
    id: 'ISS-003', issuanceCode: 'BHLĐ-2026-Q1-003',
    issuanceDate: '2026-01-20',
    employeeCode: 'NV004', employeeName: 'Phạm Thị G',
    department: 'Phân xưởng hóa chất', position: 'Công nhân xử lý hóa chất',
    issuedBy: 'Nguyễn Thị Hà – Nhân viên BHLĐ',
    signedByEmployee: true, signedDate: '2026-01-20',
    status: 'active', totalCost: 2520000,
    linkedRiskIds: ['RISK-004'],
    items: [
      { ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head', quantity: 1, issueDate: '2026-01-20', expiryDate: '2029-01-20', status: 'in-use', unitCost: 85000 },
      { ppeId: 'PPE-CAT-003', ppeName: 'Kính bảo hộ chống hóa chất', category: 'eye-face', quantity: 1, issueDate: '2026-01-20', expiryDate: '2027-01-20', status: 'in-use', unitCost: 120000 },
      { ppeId: 'PPE-CAT-006', ppeName: 'Găng tay cao su chống hóa chất', category: 'hand', quantity: 2, issueDate: '2026-01-20', expiryDate: '2026-07-20', status: 'expiring-soon', unitCost: 95000 },
      { ppeId: 'PPE-CAT-009', ppeName: 'Ủng PVC chống hóa chất', category: 'foot', quantity: 1, issueDate: '2026-01-20', expiryDate: '2027-01-20', status: 'in-use', unitCost: 210000 },
      { ppeId: 'PPE-CAT-011', ppeName: 'Áo liền quần chống hóa chất', category: 'body', quantity: 1, issueDate: '2026-01-20', expiryDate: '2027-01-20', status: 'in-use', unitCost: 850000 },
      { ppeId: 'PPE-CAT-013', ppeName: 'Mặt nạ phòng hơi độc', category: 'respiratory', quantity: 1, issueDate: '2026-01-20', expiryDate: '2029-01-20', status: 'in-use', unitCost: 1250000 },
      { ppeId: 'PPE-CAT-015', ppeName: 'Nút tai chống ồn', category: 'hearing', quantity: 5, issueDate: '2026-01-20', expiryDate: '2026-02-20', status: 'expired', unitCost: 8000, notes: 'Đã hết hạn sử dụng' },
    ],
  },
  {
    id: 'ISS-004', issuanceCode: 'BHLĐ-2026-Q1-004',
    issuanceDate: '2026-01-25',
    employeeCode: 'NV003', employeeName: 'Lê Văn E',
    department: 'Bộ phận kho vận', position: 'Trưởng kho',
    issuedBy: 'Nguyễn Thị Hà – Nhân viên BHLĐ',
    signedByEmployee: true, signedDate: '2026-01-25',
    status: 'active', totalCost: 1021000,
    items: [
      { ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head', quantity: 1, issueDate: '2026-01-25', expiryDate: '2029-01-25', status: 'in-use', unitCost: 85000 },
      { ppeId: 'PPE-CAT-002', ppeName: 'Kính bảo hộ trong suốt', category: 'eye-face', quantity: 1, issueDate: '2026-01-25', expiryDate: '2027-01-25', status: 'in-use', unitCost: 45000 },
      { ppeId: 'PPE-CAT-008', ppeName: 'Giày bảo hộ mũi thép S1P', category: 'foot', quantity: 1, issueDate: '2026-01-25', expiryDate: '2027-01-25', status: 'in-use', unitCost: 350000 },
      { ppeId: 'PPE-CAT-016', ppeName: 'Áo phản quang cao tầm nhìn', category: 'body', quantity: 1, issueDate: '2026-01-25', expiryDate: '2027-01-25', status: 'in-use', unitCost: 180000 },
    ],
  },
  {
    id: 'ISS-005', issuanceCode: 'BHLĐ-2026-Q2-005',
    issuanceDate: '2026-04-01',
    employeeCode: 'NV005', employeeName: 'Đặng Văn Phú',
    department: 'Phân xưởng sản xuất', position: 'Công nhân vận hành máy',
    issuedBy: 'Trần Văn C – Trưởng phòng ATMT',
    signedByEmployee: false,
    status: 'pending-sign', totalCost: 978000,
    items: [
      { ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head', quantity: 1, issueDate: '2026-04-01', expiryDate: '2029-04-01', status: 'in-use', unitCost: 85000 },
      { ppeId: 'PPE-CAT-005', ppeName: 'Găng tay chống cắt cấp độ 5', category: 'hand', quantity: 2, issueDate: '2026-04-01', expiryDate: '2026-10-01', status: 'in-use', unitCost: 280000 },
      { ppeId: 'PPE-CAT-008', ppeName: 'Giày bảo hộ mũi thép S1P', category: 'foot', quantity: 1, issueDate: '2026-04-01', expiryDate: '2027-04-01', status: 'in-use', unitCost: 350000 },
    ],
    notes: 'Cấp quý 2/2026 – chờ NV xác nhận ký nhận',
  },
  {
    id: 'ISS-006', issuanceCode: 'BHLĐ-2026-Q2-006',
    issuanceDate: '2026-04-05',
    employeeCode: 'NV007', employeeName: 'Lê Công Dũng',
    department: 'Phân xưởng sản xuất', position: 'Tổ trưởng SX',
    issuedBy: 'Trần Văn C – Trưởng phòng ATMT',
    signedByEmployee: true, signedDate: '2026-04-05',
    status: 'active', totalCost: 862000,
    items: [
      { ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head', quantity: 1, issueDate: '2026-04-05', expiryDate: '2029-04-05', status: 'in-use', unitCost: 85000 },
      { ppeId: 'PPE-CAT-002', ppeName: 'Kính bảo hộ trong suốt', category: 'eye-face', quantity: 1, issueDate: '2026-04-05', expiryDate: '2027-04-05', status: 'in-use', unitCost: 45000 },
      { ppeId: 'PPE-CAT-010', ppeName: 'Quần áo bảo hộ vải cotton', category: 'body', quantity: 1, issueDate: '2026-04-05', expiryDate: '2026-10-05', status: 'in-use', unitCost: 250000 },
      { ppeId: 'PPE-CAT-008', ppeName: 'Giày bảo hộ mũi thép S1P', category: 'foot', quantity: 1, issueDate: '2026-04-05', expiryDate: '2027-04-05', status: 'in-use', unitCost: 350000 },
    ],
  },
  {
    id: 'ISS-007', issuanceCode: 'BHLĐ-2026-Q2-007',
    issuanceDate: '2026-04-10',
    employeeCode: 'NV009', employeeName: 'Nguyễn Thị Minh',
    department: 'Phân xưởng SX B', position: 'Công nhân SX',
    issuedBy: 'Trần Văn C – Trưởng phòng ATMT',
    signedByEmployee: false,
    status: 'pending-sign', totalCost: 698000,
    items: [
      { ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head', quantity: 1, issueDate: '2026-04-10', expiryDate: '2029-04-10', status: 'in-use', unitCost: 85000 },
      { ppeId: 'PPE-CAT-004', ppeName: 'Găng tay vải phủ cao su', category: 'hand', quantity: 3, issueDate: '2026-04-10', expiryDate: '2026-07-10', status: 'in-use', unitCost: 18000 },
      { ppeId: 'PPE-CAT-008', ppeName: 'Giày bảo hộ mũi thép S1P', category: 'foot', quantity: 1, issueDate: '2026-04-10', expiryDate: '2027-04-10', status: 'in-use', unitCost: 350000 },
      { ppeId: 'PPE-CAT-010', ppeName: 'Quần áo bảo hộ vải cotton', category: 'body', quantity: 1, issueDate: '2026-04-10', expiryDate: '2026-10-10', status: 'in-use', unitCost: 250000 },
    ],
  },
  {
    id: 'ISS-008', issuanceCode: 'BHLĐ-2026-Q1-008',
    issuanceDate: '2026-02-01',
    employeeCode: 'NV012', employeeName: 'Nguyễn Văn Khoa',
    department: 'Phòng Kỹ thuật', position: 'Kỹ sư bảo trì',
    issuedBy: 'Nguyễn Thị Hà – Nhân viên BHLĐ',
    signedByEmployee: true, signedDate: '2026-02-01',
    status: 'active', totalCost: 2915000,
    linkedRiskIds: ['RISK-001', 'RISK-002'],
    items: [
      { ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head', quantity: 1, issueDate: '2026-02-01', expiryDate: '2029-02-01', status: 'in-use', unitCost: 85000 },
      { ppeId: 'PPE-CAT-007', ppeName: 'Găng tay cách điện 1000V', category: 'hand', quantity: 1, issueDate: '2026-02-01', expiryDate: '2027-02-01', status: 'in-use', unitCost: 580000 },
      { ppeId: 'PPE-CAT-014', ppeName: 'Dây an toàn toàn thân', category: 'fall', quantity: 1, issueDate: '2026-02-01', expiryDate: '2029-02-01', status: 'in-use', unitCost: 1800000 },
      { ppeId: 'PPE-CAT-008', ppeName: 'Giày bảo hộ mũi thép S1P', category: 'foot', quantity: 1, issueDate: '2026-02-01', expiryDate: '2027-02-01', status: 'in-use', unitCost: 350000 },
      { ppeId: 'PPE-CAT-002', ppeName: 'Kính bảo hộ trong suốt', category: 'eye-face', quantity: 1, issueDate: '2026-02-01', expiryDate: '2027-02-01', status: 'in-use', unitCost: 45000 },
    ],
  },
];

// ─── PPE Matrix (Định biên theo Vị trí & Khu vực) ────────────────────────────
export const PPE_MATRIX: PPEMatrixRow[] = [
  {
    id: 'MAT-PPE-001',
    position: 'Công nhân vận hành máy móc',
    department: 'Phân xưởng sản xuất',
    workArea: 'Phân xưởng SX A & B',
    riskLevel: 'high',
    linkedRiskIds: ['RISK-003'],
    requirements: [
      { ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head', quantity: 1, cycleMonths: 36, linkedRiskIds: ['RISK-003'] },
      { ppeId: 'PPE-CAT-002', ppeName: 'Kính bảo hộ trong suốt', category: 'eye-face', quantity: 1, cycleMonths: 12 },
      { ppeId: 'PPE-CAT-005', ppeName: 'Găng tay chống cắt cấp 5', category: 'hand', quantity: 2, cycleMonths: 6, linkedRiskIds: ['RISK-003'] },
      { ppeId: 'PPE-CAT-008', ppeName: 'Giày bảo hộ mũi thép S1P', category: 'foot', quantity: 1, cycleMonths: 12 },
      { ppeId: 'PPE-CAT-010', ppeName: 'Quần áo bảo hộ vải cotton', category: 'body', quantity: 1, cycleMonths: 6 },
    ],
  },
  {
    id: 'MAT-PPE-002',
    position: 'Kỹ thuật viên bảo trì',
    department: 'Phân xưởng sản xuất',
    workArea: 'Toàn nhà máy',
    riskLevel: 'high',
    linkedRiskIds: ['RISK-001', 'RISK-002'],
    requirements: [
      { ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head', quantity: 1, cycleMonths: 36 },
      { ppeId: 'PPE-CAT-002', ppeName: 'Kính bảo hộ trong suốt', category: 'eye-face', quantity: 1, cycleMonths: 12 },
      { ppeId: 'PPE-CAT-007', ppeName: 'Găng tay cách điện 1000V', category: 'hand', quantity: 1, cycleMonths: 12, linkedRiskIds: ['RISK-001'] },
      { ppeId: 'PPE-CAT-008', ppeName: 'Giày bảo hộ mũi thép S1P', category: 'foot', quantity: 1, cycleMonths: 12 },
      { ppeId: 'PPE-CAT-014', ppeName: 'Dây an toàn toàn thân', category: 'fall', quantity: 1, cycleMonths: 36, linkedRiskIds: ['RISK-002'] },
      { ppeId: 'PPE-CAT-010', ppeName: 'Quần áo bảo hộ vải cotton', category: 'body', quantity: 1, cycleMonths: 6 },
    ],
  },
  {
    id: 'MAT-PPE-003',
    position: 'Công nhân xử lý hóa chất',
    department: 'Phân xưởng hóa chất',
    workArea: 'Phân xưởng hóa chất',
    riskLevel: 'high',
    linkedRiskIds: ['RISK-004'],
    requirements: [
      { ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head', quantity: 1, cycleMonths: 36 },
      { ppeId: 'PPE-CAT-003', ppeName: 'Kính bảo hộ chống hóa chất', category: 'eye-face', quantity: 1, cycleMonths: 12, linkedRiskIds: ['RISK-004'] },
      { ppeId: 'PPE-CAT-006', ppeName: 'Găng tay cao su chống hóa chất', category: 'hand', quantity: 2, cycleMonths: 3, linkedRiskIds: ['RISK-004'] },
      { ppeId: 'PPE-CAT-009', ppeName: 'Ủng PVC chống hóa chất', category: 'foot', quantity: 1, cycleMonths: 12 },
      { ppeId: 'PPE-CAT-011', ppeName: 'Áo liền quần chống hóa chất', category: 'body', quantity: 1, cycleMonths: 12 },
      { ppeId: 'PPE-CAT-013', ppeName: 'Mặt nạ phòng hơi độc', category: 'respiratory', quantity: 1, cycleMonths: 36 },
      { ppeId: 'PPE-CAT-015', ppeName: 'Nút tai chống ồn', category: 'hearing', quantity: 5, cycleMonths: 1 },
    ],
  },
  {
    id: 'MAT-PPE-004',
    position: 'Trưởng kho / Nhân viên kho',
    department: 'Bộ phận kho vận',
    workArea: 'Kho nguyên liệu & thành phẩm',
    riskLevel: 'medium',
    linkedRiskIds: [],
    requirements: [
      { ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head', quantity: 1, cycleMonths: 36 },
      { ppeId: 'PPE-CAT-002', ppeName: 'Kính bảo hộ trong suốt', category: 'eye-face', quantity: 1, cycleMonths: 12, isOptional: true },
      { ppeId: 'PPE-CAT-008', ppeName: 'Giày bảo hộ mũi thép S1P', category: 'foot', quantity: 1, cycleMonths: 12 },
      { ppeId: 'PPE-CAT-016', ppeName: 'Áo phản quang cao tầm nhìn', category: 'body', quantity: 1, cycleMonths: 12 },
    ],
  },
  {
    id: 'MAT-PPE-005',
    position: 'Kỹ sư bảo trì',
    department: 'Phòng Kỹ thuật',
    workArea: 'Toàn nhà máy',
    riskLevel: 'medium',
    linkedRiskIds: ['RISK-001', 'RISK-002'],
    requirements: [
      { ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head', quantity: 1, cycleMonths: 36 },
      { ppeId: 'PPE-CAT-002', ppeName: 'Kính bảo hộ trong suốt', category: 'eye-face', quantity: 1, cycleMonths: 12 },
      { ppeId: 'PPE-CAT-007', ppeName: 'Găng tay cách điện 1000V', category: 'hand', quantity: 1, cycleMonths: 12, linkedRiskIds: ['RISK-001'] },
      { ppeId: 'PPE-CAT-008', ppeName: 'Giày bảo hộ mũi thép S1P', category: 'foot', quantity: 1, cycleMonths: 12 },
      { ppeId: 'PPE-CAT-014', ppeName: 'Dây an toàn toàn thân', category: 'fall', quantity: 1, cycleMonths: 36, linkedRiskIds: ['RISK-002'] },
    ],
  },
  {
    id: 'MAT-PPE-006',
    position: 'Nhân viên văn phòng / Hành chính',
    department: 'Khối văn phòng',
    workArea: 'Văn phòng, Phòng họp',
    riskLevel: 'low',
    linkedRiskIds: [],
    requirements: [
      { ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head', quantity: 1, cycleMonths: 36, isOptional: true, notes: 'Chỉ dùng khi vào khu vực sản xuất' },
      { ppeId: 'PPE-CAT-008', ppeName: 'Giày bảo hộ mũi thép S1P', category: 'foot', quantity: 1, cycleMonths: 12, isOptional: true, notes: 'Chỉ dùng khi vào khu vực sản xuất' },
    ],
  },
];

// ─── Department PPE cost stats ────────────────────────────────────────────────
export const PPE_DEPT_COSTS = [
  { dept: 'Phân xưởng sản xuất', q1Cost: 18500000, q2Cost: 12200000, total: 30700000, employees: 18 },
  { dept: 'Phân xưởng hóa chất', q1Cost: 14200000, q2Cost: 9800000, total: 24000000, employees: 12 },
  { dept: 'Phòng Kỹ thuật',      q1Cost: 8900000,  q2Cost: 5500000,  total: 14400000, employees: 8 },
  { dept: 'Bộ phận kho vận',     q1Cost: 5200000,  q2Cost: 3100000,  total: 8300000,  employees: 10 },
  { dept: 'Phân xưởng gia công', q1Cost: 4800000,  q2Cost: 2900000,  total: 7700000,  employees: 7 },
  { dept: 'Phòng ATMT',          q1Cost: 3200000,  q2Cost: 1800000,  total: 5000000,  employees: 5 },
  { dept: 'Phòng QA',            q1Cost: 1500000,  q2Cost: 900000,   total: 2400000,  employees: 4 },
];
