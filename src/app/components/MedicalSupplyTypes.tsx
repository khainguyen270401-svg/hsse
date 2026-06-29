// ─── Medical Supply Types & Mock Data ────────────────────────────────────────

export type SupplyCategory = 'medicine' | 'bandage' | 'equipment' | 'disposable' | 'antidote';
export type SupplyUnit = 'piece' | 'box' | 'bottle' | 'pack' | 'kit' | 'unit' | 'roll' | 'pair';
export type TransactionType = 'import' | 'export' | 'adjust' | 'expired';
export type TransactionRefType = 'incident' | 'exam' | 'purchase' | 'adjustment';
export type ExpenseType = 'exam' | 'treatment' | 'medicine' | 'workInjury' | 'other';
export type PaymentSource = 'company' | 'insurance' | 'employee' | 'other';
export type PurchaseStatus = 'pending' | 'approved' | 'ordered' | 'received' | 'cancelled';

export const SUPPLY_CATEGORY_LABELS: Record<SupplyCategory, string> = {
  medicine: 'Thuốc',
  bandage: 'Băng y tế',
  equipment: 'Thiết bị y tế',
  disposable: 'Vật tư tiêu hao',
  antidote: 'Thuốc giải độc',
};

export const SUPPLY_CATEGORY_COLORS: Record<SupplyCategory, string> = {
  medicine: 'bg-purple-100 text-purple-700 border-purple-200',
  bandage: 'bg-blue-100 text-blue-700 border-blue-200',
  equipment: 'bg-teal-100 text-teal-700 border-teal-200',
  disposable: 'bg-gray-100 text-gray-700 border-gray-200',
  antidote: 'bg-red-100 text-red-700 border-red-200',
};

export const SUPPLY_UNIT_LABELS: Record<SupplyUnit, string> = {
  piece: 'Cái',
  box: 'Hộp',
  bottle: 'Chai/Lọ',
  pack: 'Gói',
  kit: 'Bộ/Kit',
  unit: 'Đơn vị',
  roll: 'Cuộn',
  pair: 'Đôi',
};

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  import: 'Nhập kho',
  export: 'Xuất kho',
  adjust: 'Điều chỉnh',
  expired: 'Hết hạn',
};

export const TRANSACTION_TYPE_COLORS: Record<TransactionType, string> = {
  import: 'bg-green-100 text-green-700 border-green-200',
  export: 'bg-orange-100 text-orange-700 border-orange-200',
  adjust: 'bg-blue-100 text-blue-700 border-blue-200',
  expired: 'bg-red-100 text-red-700 border-red-200',
};

export const EXPENSE_TYPE_LABELS: Record<ExpenseType, string> = {
  exam: 'Khám sức khỏe',
  treatment: 'Điều trị y tế',
  medicine: 'Thuốc',
  workInjury: 'TNLĐ',
  other: 'Khác',
};

export const EXPENSE_TYPE_COLORS: Record<ExpenseType, string> = {
  exam: 'bg-blue-100 text-blue-700 border-blue-200',
  treatment: 'bg-purple-100 text-purple-700 border-purple-200',
  medicine: 'bg-teal-100 text-teal-700 border-teal-200',
  workInjury: 'bg-red-100 text-red-700 border-red-200',
  other: 'bg-gray-100 text-gray-700 border-gray-200',
};

export const PAYMENT_SOURCE_LABELS: Record<PaymentSource, string> = {
  company: 'Công ty chi trả',
  insurance: 'Bảo hiểm',
  employee: 'Người lao động',
  other: 'Khác',
};

export const PURCHASE_STATUS_LABELS: Record<PurchaseStatus, string> = {
  pending: 'Chờ duyệt',
  approved: 'Đã duyệt',
  ordered: 'Đã đặt hàng',
  received: 'Đã nhận hàng',
  cancelled: 'Hủy',
};

export const PURCHASE_STATUS_COLORS: Record<PurchaseStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  approved: 'bg-blue-100 text-blue-700 border-blue-200',
  ordered: 'bg-purple-100 text-purple-700 border-purple-200',
  received: 'bg-green-100 text-green-700 border-green-200',
  cancelled: 'bg-gray-100 text-gray-500 border-gray-200',
};

// ─── Interfaces ──────────────────────────────────────────────────────────────

export interface MedicalSupply {
  id: string;
  code: string;
  name: string;
  category: SupplyCategory;
  unit: SupplyUnit;
  quantity: number;
  minStock: number;
  purchasePrice: number;
  expiryDate: string;
  batchNumber: string;
  storageLocation: string;
  supplierId: string;
  instructions?: string;
  notes?: string;
}

export interface SupplyTransaction {
  id: string;
  supplyId: string;
  supplyCode: string;
  supplyName: string;
  type: TransactionType;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  date: string;
  reference?: string;
  refType?: TransactionRefType;
  issuedBy: string;
  notes?: string;
}

export interface MedicalExpense {
  id: string;
  employeeId?: string;
  employeeName?: string;
  incidentRef?: string;
  expenseType: ExpenseType;
  amount: number;
  date: string;
  facility: string;
  description: string;
  paymentSource: PaymentSource;
  reimbursed?: number;
  receiptNo?: string;
  approvedBy?: string;
  notes?: string;
}

export interface MedicalSupplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  categories: SupplyCategory[];
  rating: number;
  notes?: string;
}

export interface PurchaseProposal {
  id: string;
  proposalCode: string;
  supplyId: string;
  supplyName: string;
  currentStock: number;
  proposedQuantity: number;
  estimatedPrice: number;
  totalAmount: number;
  reason: string;
  proposedBy: string;
  proposedDate: string;
  status: PurchaseStatus;
  approvedBy?: string;
  approvedDate?: string;
  notes?: string;
}

// ─── Mock Data ───────────────────────────────────────────────────────────────

export const MEDICAL_SUPPLIERS: MedicalSupplier[] = [
  {
    id: 'SUP-001',
    name: 'Công ty Dược phẩm Việt Đức',
    contactPerson: 'Nguyễn Văn Hùng',
    phone: '028-3822-1234',
    email: 'kinhdoanh@duocvietduc.vn',
    address: '123 Đường Lê Duẩn, Quận 1, TP.HCM',
    categories: ['medicine', 'antidote'],
    rating: 4,
    notes: 'Nhà cung cấp thuốc chính, giao hàng nhanh trong 24h.',
  },
  {
    id: 'SUP-002',
    name: 'Vật tư Y tế Minh Quân',
    contactPerson: 'Trần Thị Mai',
    phone: '028-3844-5678',
    email: 'contact@vtvtminhquan.vn',
    address: '45 Đường Nguyễn Trãi, Quận 5, TP.HCM',
    categories: ['bandage', 'disposable', 'equipment'],
    rating: 5,
    notes: 'Chuyên cung cấp băng y tế, vật tư tiêu hao chất lượng cao.',
  },
  {
    id: 'SUP-003',
    name: 'Thiết bị Y tế Phúc An',
    contactPerson: 'Lê Văn Phúc',
    phone: '028-3911-2233',
    email: 'info@tbytphucan.com',
    address: '78 Đường Hoàng Văn Thụ, Quận Phú Nhuận, TP.HCM',
    categories: ['equipment'],
    rating: 3,
    notes: 'Chuyên thiết bị y tế, bảo hành 12 tháng.',
  },
];

export const MEDICAL_SUPPLIES: MedicalSupply[] = [
  {
    id: 'MS-001',
    code: 'VTYT-001',
    name: 'Băng keo y tế 2.5cm x 10m',
    category: 'bandage',
    unit: 'roll',
    quantity: 48,
    minStock: 20,
    purchasePrice: 18000,
    expiryDate: '2027-12-31',
    batchNumber: 'BK-2024-A01',
    storageLocation: 'Tủ thuốc A – Khu A',
    supplierId: 'SUP-002',
    instructions: 'Dán lên vết thương nhẹ, không dùng cho vết thương hở lớn.',
  },
  {
    id: 'MS-002',
    code: 'VTYT-002',
    name: 'Gạc y tế sterile 10x10cm',
    category: 'bandage',
    unit: 'pack',
    quantity: 85,
    minStock: 30,
    purchasePrice: 35000,
    expiryDate: '2027-06-30',
    batchNumber: 'GZ-2024-B02',
    storageLocation: 'Tủ thuốc A – Khu A',
    supplierId: 'SUP-002',
    instructions: 'Dùng để băng vết thương, thay băng hàng ngày.',
  },
  {
    id: 'MS-003',
    code: 'VTYT-003',
    name: 'Thuốc sát trùng Povidone-Iodine 500ml',
    category: 'medicine',
    unit: 'bottle',
    quantity: 22,
    minStock: 10,
    purchasePrice: 85000,
    expiryDate: '2026-08-15',
    batchNumber: 'PVI-2024-C03',
    storageLocation: 'Tủ thuốc B – Khu B',
    supplierId: 'SUP-001',
    instructions: 'Sát trùng ngoài da trước khi băng. Không dùng cho phụ nữ mang thai.',
  },
  {
    id: 'MS-004',
    code: 'VTYT-004',
    name: 'Thuốc giảm đau Paracetamol 500mg (vỉ 10 viên)',
    category: 'medicine',
    unit: 'box',
    quantity: 60,
    minStock: 20,
    purchasePrice: 45000,
    expiryDate: '2026-07-20',
    batchNumber: 'PCM-2024-D04',
    storageLocation: 'Tủ thuốc B – Khu B',
    supplierId: 'SUP-001',
    instructions: 'Uống 1-2 viên mỗi 4-6 giờ, tối đa 8 viên/ngày. Không dùng cho người suy gan.',
  },
  {
    id: 'MS-005',
    code: 'VTYT-005',
    name: 'Bình oxy y tế 10L',
    category: 'equipment',
    unit: 'unit',
    quantity: 4,
    minStock: 2,
    purchasePrice: 3500000,
    expiryDate: '2030-12-31',
    batchNumber: 'OXY-2024-E05',
    storageLocation: 'Phòng y tế trung tâm – Tầng 1',
    supplierId: 'SUP-003',
    instructions: 'Sử dụng cho người bị thiếu oxy. Áp suất tối đa 150 bar.',
    notes: 'Cần kiểm định định kỳ mỗi 5 năm.',
  },
  {
    id: 'MS-006',
    code: 'VTYT-006',
    name: 'Kit sơ cứu tai nạn giao thông',
    category: 'kit',
    unit: 'kit',
    quantity: 3,
    minStock: 2,
    purchasePrice: 450000,
    expiryDate: '2027-03-31',
    batchNumber: 'KIT-2024-F06',
    storageLocation: 'Phòng y tế trung tâm – Tầng 1',
    supplierId: 'SUP-002',
    instructions: 'Sử dụng cho sơ cứu ban đầu tại hiện trường. Gồm: băng, gạc, kéo, găng tay.',
  },
  {
    id: 'MS-007',
    code: 'VTYT-007',
    name: 'Găng tay y tế dùng một lần (hộp 100 cái)',
    category: 'disposable',
    unit: 'box',
    quantity: 35,
    minStock: 15,
    purchasePrice: 120000,
    expiryDate: '2028-01-15',
    batchNumber: 'GTY-2024-G07',
    storageLocation: 'Tủ vật tư – Khu C',
    supplierId: 'SUP-002',
    instructions: 'Dùng một lần, bỏ sau khi sử dụng. Không dùng lại.',
  },
  {
    id: 'MS-008',
    code: 'VTYT-008',
    name: 'Nhiệt kế điện tử',
    category: 'equipment',
    unit: 'unit',
    quantity: 8,
    minStock: 3,
    purchasePrice: 280000,
    expiryDate: '2030-06-30',
    batchNumber: 'NKĐ-2024-H08',
    storageLocation: 'Phòng y tế trung tâm – Tầng 1',
    supplierId: 'SUP-003',
    instructions: 'Đo nhiệt độ cơ thể. Đơn vị: °C. Sai số ±0.2°C.',
  },
  {
    id: 'MS-009',
    code: 'VTYT-009',
    name: 'Thuốc sát trùng Hydrogen Peroxide 3% 500ml',
    category: 'medicine',
    unit: 'bottle',
    quantity: 12,
    minStock: 8,
    purchasePrice: 28000,
    expiryDate: '2026-06-01',
    batchNumber: 'H2O2-2024-I09',
    storageLocation: 'Tủ thuốc B – Khu B',
    supplierId: 'SUP-001',
    instructions: 'Rửa vết thương bằng nước sạch trước, sau đó dùng H2O2. Không dùng cho vết thương sâu.',
    notes: 'SẮP HẾT HẠN – ưu tiên sử dụng trước.',
  },
  {
    id: 'MS-010',
    code: 'VTYT-010',
    name: 'Bông y tế 500g',
    category: 'disposable',
    unit: 'pack',
    quantity: 18,
    minStock: 10,
    purchasePrice: 55000,
    expiryDate: '2028-09-30',
    batchNumber: 'BYT-2024-J10',
    storageLocation: 'Tủ vật tư – Khu C',
    supplierId: 'SUP-002',
    instructions: 'Dùng để vệ sinh vết thương, thấm thuốc.',
  },
  {
    id: 'MS-011',
    code: 'VTYT-011',
    name: 'Nẹp tay cố định (splint) size M',
    category: 'equipment',
    unit: 'unit',
    quantity: 6,
    minStock: 4,
    purchasePrice: 180000,
    expiryDate: '2031-12-31',
    batchNumber: 'NTC-2024-K11',
    storageLocation: 'Phòng y tế trung tâm – Tầng 1',
    supplierId: 'SUP-003',
    instructions: 'Cố định tạm thời cho gãy xương tay trước khi đưa đi cấp cứu.',
  },
  {
    id: 'MS-012',
    code: 'VTYT-012',
    name: 'Thuốc nhỏ mắt NaCl 0.9% 10ml',
    category: 'medicine',
    unit: 'bottle',
    quantity: 25,
    minStock: 10,
    purchasePrice: 22000,
    expiryDate: '2026-09-30',
    batchNumber: 'NACL-2024-L12',
    storageLocation: 'Tủ thuốc B – Khu B',
    supplierId: 'SUP-001',
    instructions: 'Nhỏ mắt để rửa trôi dị vật. Dùng trong vòng 28 ngày sau khi mở nắp.',
  },
  {
    id: 'MS-013',
    code: 'VTYT-013',
    name: 'Băng thun cuộn 5cm x 10m',
    category: 'bandage',
    unit: 'roll',
    quantity: 30,
    minStock: 15,
    purchasePrice: 25000,
    expiryDate: '2027-11-30',
    batchNumber: 'BT-2024-M13',
    storageLocation: 'Tủ thuốc A – Khu A',
    supplierId: 'SUP-002',
    instructions: 'Băng ép, cố định băng gạc. Giặt sạch sau khi sử dụng.',
  },
  {
    id: 'MS-014',
    code: 'VTYT-014',
    name: 'Miếng dán nhiệt cooling pad',
    category: 'disposable',
    unit: 'pack',
    quantity: 5,
    minStock: 8,
    purchasePrice: 75000,
    expiryDate: '2027-04-30',
    batchNumber: 'CDP-2024-N14',
    storageLocation: 'Tủ vật tư – Khu C',
    supplierId: 'SUP-002',
    instructions: 'Dán lên trán để hạ sốt, giảm đau đầu. Dùng một lần.',
    notes: 'SẮP HẾT TỒN – cần nhập thêm gấp.',
  },
  {
    id: 'MS-015',
    code: 'VTYT-015',
    name: 'Thuốc giải độc Than hoạt tính (50g)',
    category: 'antidote',
    unit: 'box',
    quantity: 3,
    minStock: 2,
    purchasePrice: 95000,
    expiryDate: '2026-10-15',
    batchNumber: 'TH-2024-O15',
    storageLocation: 'Tủ thuốc đặc biệt – Khu B (khóa)',
    supplierId: 'SUP-001',
    instructions: 'Dùng trong trường hợp ngộ độc thức ăn, hóa chất nhẹ. Liều dùng theo hướng dẫn.',
    notes: 'Chỉ sử dụng khi có chỉ định của nhân viên y tế.',
  },
];

export const SUPPLY_TRANSACTIONS: SupplyTransaction[] = [
  {
    id: 'TX-001',
    supplyId: 'MS-001',
    supplyCode: 'VTYT-001',
    supplyName: 'Băng keo y tế 2.5cm x 10m',
    type: 'import',
    quantity: 60,
    unitPrice: 18000,
    totalPrice: 1080000,
    date: '2026-04-01',
    reference: 'PO-2026-04-001',
    refType: 'purchase',
    issuedBy: 'Nguyễn Thị Hương',
    notes: 'Nhập đợt 1 năm 2026.',
  },
  {
    id: 'TX-002',
    supplyId: 'MS-002',
    supplyCode: 'VTYT-002',
    supplyName: 'Gạc y tế sterile 10x10cm',
    type: 'import',
    quantity: 100,
    unitPrice: 35000,
    totalPrice: 3500000,
    date: '2026-04-01',
    reference: 'PO-2026-04-001',
    refType: 'purchase',
    issuedBy: 'Nguyễn Thị Hương',
    notes: 'Nhập đợt 1 năm 2026.',
  },
  {
    id: 'TX-003',
    supplyId: 'MS-007',
    supplyCode: 'VTYT-007',
    supplyName: 'Găng tay y tế dùng một lần (hộp 100 cái)',
    type: 'export',
    quantity: 5,
    unitPrice: 120000,
    totalPrice: 600000,
    date: '2026-04-15',
    reference: 'INC-2026-04-001',
    refType: 'incident',
    issuedBy: 'BS. Trần Thị Lan',
    notes: 'Xuất cho sơ cứu TNLĐ INC-2026-04-001.',
  },
  {
    id: 'TX-004',
    supplyId: 'MS-004',
    supplyCode: 'VTYT-004',
    supplyName: 'Thuốc giảm đau Paracetamol 500mg',
    type: 'export',
    quantity: 10,
    unitPrice: 45000,
    totalPrice: 450000,
    date: '2026-04-20',
    issuedBy: 'BS. Trần Thị Lan',
    notes: 'Xuất cho nhân viên bị đau đầu tại phân xưởng B.',
  },
  {
    id: 'TX-005',
    supplyId: 'MS-009',
    supplyCode: 'VTYT-009',
    supplyName: 'Thuốc sát trùng Hydrogen Peroxide 3%',
    type: 'import',
    quantity: 20,
    unitPrice: 28000,
    totalPrice: 560000,
    date: '2026-03-15',
    reference: 'PO-2026-03-002',
    refType: 'purchase',
    issuedBy: 'Nguyễn Thị Hương',
    notes: 'Nhập đợt bổ sung Q1/2026.',
  },
  {
    id: 'TX-006',
    supplyId: 'MS-012',
    supplyCode: 'VTYT-012',
    supplyName: 'Thuốc nhỏ mắt NaCl 0.9%',
    type: 'export',
    quantity: 5,
    unitPrice: 22000,
    totalPrice: 110000,
    date: '2026-05-10',
    issuedBy: 'BS. Trần Thị Lan',
    notes: 'Xuất cho nhân viên bị dị vật trong mắt tại kho.',
  },
];

export const MEDICAL_EXPENSES: MedicalExpense[] = [
  {
    id: 'ME-001',
    employeeId: 'HR-001',
    employeeName: 'Trần Văn Bình',
    incidentRef: 'INC-2026-04-001',
    expenseType: 'workInjury',
    amount: 25000000,
    date: '2026-04-10',
    facility: 'Bệnh viện Đa khoa tỉnh',
    description: 'Chi phí cấp cứu và điều trị gãy ngón tay do TNLĐ máy ép',
    paymentSource: 'company',
    reimbursed: 20000000,
    receiptNo: 'HD-2026-04-001',
    approvedBy: 'Giám đốc nhà máy',
    notes: 'Công ty chi trả 80% theo quy định TNLĐ.',
  },
  {
    id: 'ME-002',
    employeeId: 'HR-001',
    employeeName: 'Trần Văn Bình',
    expenseType: 'treatment',
    amount: 3200000,
    date: '2026-04-25',
    facility: 'Bệnh viện Đa khoa tỉnh',
    description: 'Tái khám chuyên khoa chỉnh hình sau TNLĐ',
    paymentSource: 'company',
    reimbursed: 2560000,
    receiptNo: 'HD-2026-04-025',
    approvedBy: 'Trưởng phòng ATMT',
    notes: 'Theo dõi phục hồi sau TNLĐ.',
  },
  {
    id: 'ME-003',
    expenseType: 'exam',
    amount: 15000000,
    date: '2026-04-28',
    facility: 'Bệnh viện Đa khoa tỉnh',
    description: 'Kế hoạch KSKĐK đợt 1 năm 2026 – 45 nhân viên',
    paymentSource: 'company',
    receiptNo: 'HD-2026-04-028',
    approvedBy: 'Trưởng phòng Nhân sự',
    notes: 'Thanh toán theo hợp đồng KSKĐK số 01/2026.',
  },
  {
    id: 'ME-004',
    employeeId: 'HR-002',
    employeeName: 'Nguyễn Thị Lan',
    incidentRef: 'INC-2026-05-002',
    expenseType: 'workInjury',
    amount: 800000,
    date: '2026-05-15',
    facility: 'Phòng khám Đa khoa KCN',
    description: 'Khám và điều trị ban đầu – hít hóa chất tẩy rửa',
    paymentSource: 'company',
    reimbursed: 640000,
    receiptNo: 'HD-2026-05-015',
    approvedBy: 'Trưởng phòng ATMT',
  },
  {
    id: 'ME-005',
    expenseType: 'medicine',
    amount: 2800000,
    date: '2026-03-31',
    facility: 'Công ty Dược phẩm Việt Đức',
    description: 'Thuốc sát trùng, băng y tế, vật tư tiêu hao – Q1/2026',
    paymentSource: 'company',
    receiptNo: 'HD-2026-03-031',
    approvedBy: 'Trưởng phòng ATMT',
    notes: 'Thanh toán định kỳ cuối quý 1.',
  },
  {
    id: 'ME-006',
    expenseType: 'workInjury',
    amount: 1800000,
    date: '2025-11-20',
    facility: 'Phòng khám KCN',
    description: 'Điều trị vết bỏng nhẹ – Sự cố INC-2025-11-005',
    paymentSource: 'company',
    receiptNo: 'HD-2025-11-020',
    approvedBy: 'Trưởng phòng ATMT',
    notes: 'Đã hoàn tất, NLĐ hồi phục 100%.',
  },
  {
    id: 'ME-007',
    expenseType: 'treatment',
    amount: 1500000,
    date: '2026-01-15',
    facility: 'Bệnh viện Quận 3',
    description: 'Khám và điều trị ngộ độc thực phẩm nhẹ – 3 nhân viên',
    paymentSource: 'company',
    receiptNo: 'HD-2026-01-015',
    approvedBy: 'Trưởng phòng Nhân sự',
    notes: 'Sự cố ngộ độc tại nhà ăn công ty.',
  },
  {
    id: 'ME-008',
    expenseType: 'exam',
    amount: 36000000,
    date: '2026-05-20',
    facility: 'Trung tâm Bệnh nghề nghiệp',
    description: 'Kế hoạch khám BNN 2026 – Đợt 1 – 18 nhân viên tiếp xúc tiếng ồn',
    paymentSource: 'company',
    receiptNo: 'HD-2026-05-020',
    approvedBy: 'Trưởng phòng Nhân sự',
    notes: 'Thanh toán theo hợp đồng khám BNN.',
  },
];

export const PURCHASE_PROPOSALS: PurchaseProposal[] = [
  {
    id: 'PP-001',
    proposalCode: 'MUA-2026-05-001',
    supplyId: 'MS-014',
    supplyName: 'Miếng dán nhiệt cooling pad',
    currentStock: 5,
    proposedQuantity: 20,
    estimatedPrice: 75000,
    totalAmount: 1500000,
    reason: 'Tồn kho thấp hơn mức tối thiểu (5 < 8). Cần nhập thêm cho mùa hè.',
    proposedBy: 'BS. Trần Thị Lan',
    proposedDate: '2026-05-20',
    status: 'pending',
  },
  {
    id: 'PP-002',
    proposalCode: 'MUA-2026-05-002',
    supplyId: 'MS-009',
    supplyName: 'Thuốc sát trùng Hydrogen Peroxide 3%',
    currentStock: 12,
    proposedQuantity: 30,
    estimatedPrice: 28000,
    totalAmount: 840000,
    reason: 'Sắp hết hạn (01/06/2026). Đề xuất nhập đợt mới.',
    proposedBy: 'BS. Trần Thị Lan',
    proposedDate: '2026-05-15',
    status: 'approved',
    approvedBy: 'Trưởng phòng ATMT',
    approvedDate: '2026-05-17',
  },
];
