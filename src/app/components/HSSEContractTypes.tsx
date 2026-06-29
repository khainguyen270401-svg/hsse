// ─── HSSE Contract Types ───────────────────────────────────────────────────────────

export type ContractType = 'moitruong' | 'pccc' | 'yte' | 'atld' | 'vesinh' | 'anninh' | 'khac';

export type ContractStatus = 'dang_hieu_luc' | 'sap_het_han' | 'het_han' | 'dang_damphan';

export type PaymentMethod = 'chuyen_khoan' | 'tien_mat' | 'cong_no';

export type ScopeArea = 'toan_nha_may' | 'khu_vuc_a' | 'khu_vuc_b' | 'phong_ban';

export type Priority = 'cao' | 'trung_binh' | 'thap';

// ─── Payment Interface ─────────────────────────────────────────────────────────
export interface Payment {
  id: string;
  date: string;
  amount: number;
  method: PaymentMethod;
  invoiceNumber?: string;
  notes?: string;
}

// ─── Contract Attachment Interface ────────────────────────────────────────────
export interface ContractAttachment {
  id: string;
  name: string;
  url?: string;
  type: string;
  uploadedAt: string;
  uploadedBy?: string;
}

// ─── Contract Interface ─────────────────────────────────────────────────────────
export interface HSSEContract {
  id: string;
  code: string;                    // Mã hợp đồng (VD: "HD001")
  name: string;                    // Tên hợp đồng
  type: ContractType;             // Loại hợp đồng
  contractNumber?: string;          // Số hợp đồng
  contractor: string;             // Nhà thầu/Công ty (bắt buộc)
  contractorContact?: string;      // Người liên hệ
  contractorPhone?: string;        // Điện thoại
  contractorEmail?: string;       // Email
  signDate?: string;              // Ngày ký
  startDate?: string;            // Ngày bắt đầu
  endDate: string;              // Ngày kết thúc (bắt buộc)
  value?: number;                // Giá trị hợp đồng (VNĐ)
  paymentMethod?: PaymentMethod;   // Phương thức thanh toán
  status?: string;               // Trạng thái tùy chỉnh
  scope: ScopeArea[];           // Phạm vi áp dụng (multi-select)
  description?: string;          // Mô tả/Nội dung công việc
  scopeOfWork?: string;         // Phạm vi công việc
  deliveryDate?: string;         // Ngày nghiệm thu
  warranty?: string;             // Bảo hành
  priority: Priority;           // Mức ưu tiên
  daysLeft?: number;             // Số ngày còn lại (computed)
  createdAt?: string;           // Ngày tạo
  // Timeline lịch sử
  historyLog?: HistoryLogEntry[];
  // Thanh toán
  paidAmount?: number;           // Giá trị đã thanh toán
  paymentHistory?: Payment[];    // Lịch sử thanh toán
  // Bản cứng & Điều khoản
  isOriginalDocReceived?: boolean; // Đã nhận bản cứng chưa
  originalDocLocation?: string;    // Nơi lưu bản cứng
  contractTerms?: string;          // Điều khoản hợp đồng
  attachments?: ContractAttachment[]; // Tài liệu đính kèm
  // Đánh giá nhà thầu
  contractorRating?: ContractorRating;
  lastEvaluationDate?: string;
}

export interface HistoryLogEntry {
  id: string;
  date: string;
  action: 'signed' | 'renewed' | 'amended' | 'expired' | 'terminated' | 'payment';
  description: string;
  performedBy?: string;
}

// ─── Contractor Rating Types ─────────────────────────────────────────────────
export type ContractorRating = 'tot' | 'kha' | 'trung_binh' | 'yeu';

export interface ContractorEvaluation {
  id: string;
  contractorName: string;
  rating: ContractorRating;
  evaluationDate: string;
  evaluator: string;
  criteria: {
    chatLuong: number;      // 1-5
    giaoHang: number;        // 1-5
    giaCa: number;           // 1-5
    hoTro: number;           // 1-5
  };
  pros?: string;
  cons?: string;
  notes?: string;
  contractIds: string[];
}

export const CONTRACTOR_RATING_LABELS: Record<ContractorRating, string> = {
  tot: 'Tot',
  kha: 'Kha',
  trung_binh: 'Trung binh',
  yeu: 'Yeu',
};

export const CONTRACTOR_RATING_COLORS: Record<ContractorRating, string> = {
  tot: 'bg-green-100 text-green-700 border-green-200',
  kha: 'bg-blue-100 text-blue-700 border-blue-200',
  trung_binh: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  yeu: 'bg-red-100 text-red-700 border-red-200',
};

// ─── Labels & Colors ────────────────────────────────────────────────────────────
export const CONTRACT_TYPE_LABELS: Record<ContractType, string> = {
  moitruong: 'Môi trường',
  pccc: 'PCCC',
  yte: 'Y tế',
  atld: 'ATLĐ',
  vesinh: 'Vệ sinh',
  anninh: 'An ninh',
  khac: 'Khác',
};

export const CONTRACT_STATUS_LABELS: Record<ContractStatus, string> = {
  dang_hieu_luc: 'Đang hiệu lực',
  sap_het_han: 'Sắp hết hạn',
  het_han: 'Hết hạn',
  dang_damphan: 'Đang đàm phán',
};

export const CONTRACT_STATUS_COLORS: Record<ContractStatus, string> = {
  dang_hieu_luc: 'bg-green-100 text-green-700 border-green-200',
  sap_het_han: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  het_han: 'bg-red-100 text-red-700 border-red-200',
  dang_damphan: 'bg-gray-100 text-gray-600 border-gray-200',
};

export const CONTRACT_STATUS_BG: Record<ContractStatus, string> = {
  dang_hieu_luc: 'bg-green-50',
  sap_het_han: 'bg-yellow-50',
  het_han: 'bg-red-50',
  dang_damphan: 'bg-gray-50',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  chuyen_khoan: 'Chuyển khoản',
  tien_mat: 'Tiền mặt',
  cong_no: 'Công nợ',
};

export const SCOPE_LABELS: Record<ScopeArea, string> = {
  toan_nha_may: 'Toàn nhà máy',
  khu_vuc_a: 'Khu vực A',
  khu_vuc_b: 'Khu vực B',
  phong_ban: 'Phòng ban',
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  cao: 'Cao',
  trung_binh: 'Trung bình',
  thap: 'Thấp',
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  cao: 'bg-red-100 text-red-700',
  trung_binh: 'bg-yellow-100 text-yellow-700',
  thap: 'bg-blue-100 text-blue-700',
};

// ─── Helper Functions ──────────────────────────────────────────────────────────
export function computeDaysLeft(endDate: string): number {
  if (!endDate) return 999;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);
  return Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function computeContractStatus(daysLeft: number, customStatus?: string): ContractStatus {
  if (customStatus === 'Đang đàm phán') return 'dang_damphan';
  if (daysLeft <= 0) return 'het_han';
  if (daysLeft <= 30) return 'sap_het_han';
  return 'dang_hieu_luc';
}

export function formatCurrency(value?: number): string {
  if (value === undefined || value === null) return '—';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function generateContractCode(existingContracts: HSSEContract[]): string {
  const maxNum = existingContracts.reduce((max, c) => {
    const num = parseInt(c.code.replace(/\D/g, '')) || 0;
    return num > max ? num : max;
  }, 0);
  return `HD${String(maxNum + 1).padStart(3, '0')}`;
}

export function formatCurrencyShort(value?: number): string {
  if (value === undefined || value === null) return '—';
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(1)} tỷ`;
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(0)} triệu`;
  }
  return formatCurrency(value);
}

// ─── Payment Helpers ──────────────────────────────────────────────────────────
export function getRemainingAmount(contract: HSSEContract): number {
  const value = contract.value || 0;
  const paid = contract.paidAmount || 0;
  return Math.max(0, value - paid);
}

export function getPaymentPercentage(contract: HSSEContract): number {
  const value = contract.value || 0;
  if (value === 0) return 0;
  const paid = contract.paidAmount || 0;
  return Math.min(100, Math.round((paid / value) * 100));
}

export function generatePaymentId(): string {
  return `PAY${Date.now()}`;
}

// ─── Mock Data ─────────────────────────────────────────────────────────────────
export const SAMPLE_CONTRACTS: HSSEContract[] = [
  {
    id: 'C001',
    code: 'HD001',
    name: 'Hợp đồng thu gom chất thải nguy hại',
    type: 'moitruong',
    contractNumber: 'MT/2025/001',
    contractor: 'Công ty TNHH MTV Môi trường Xanh',
    contractorContact: 'Nguyễn Văn Xanh',
    contractorPhone: '0901234567',
    contractorEmail: 'xanh@moitruong.vn',
    signDate: '2025-01-15',
    startDate: '2025-02-01',
    endDate: '2026-01-15',
    value: 120_000_000,
    paymentMethod: 'chuyen_khoan',
    status: 'Đang hiệu lực',
    scope: ['toan_nha_may'],
    description: 'Thu gom và xử lý chất thải nguy hại theo quy định',
    scopeOfWork: 'Thu gom chất thải nguy hại 2 tháng/lần, vận chuyển đến cơ sở xử lý được cấp phép',
    deliveryDate: '2026-01-15',
    warranty: '12 tháng',
    priority: 'cao',
    daysLeft: 296,
    createdAt: '2025-01-15',
    isOriginalDocReceived: true,
    originalDocLocation: 'Tủ hồ sơ phòng HSSE - Ngăn 3',
    contractTerms: 'Thanh toán 30% trước khi ký, 70% còn lại sau khi nghiệm thu đợt 1. Chế tài vi phạm: phạt 0.05%/ngày chậm.',
    paymentHistory: [
      { id: 'PAY001', date: '2025-01-20', amount: 36_000_000, method: 'chuyen_khoan', invoiceNumber: 'HD001-TT1', notes: 'Thanh toán đợt 1 - 30% giá trị HĐ' },
      { id: 'PAY002', date: '2025-04-15', amount: 48_000_000, method: 'chuyen_khoan', invoiceNumber: 'HD001-TT2', notes: 'Thanh toán đợt 2 - Nghiệm thu Q1' },
      { id: 'PAY003', date: '2025-07-10', amount: 20_000_000, method: 'chuyen_khoan', invoiceNumber: 'HD001-TT3', notes: 'Thanh toán đợt 3 - Nghiệm thu Q2' },
    ],
    paidAmount: 104_000_000,
    attachments: [
      { id: 'ATT001', name: 'Hợp đồng gốc.pdf', type: 'pdf', uploadedAt: '2025-01-15', uploadedBy: 'Phòng HSSE' },
      { id: 'ATT002', name: 'Phụ lục 1.pdf', type: 'pdf', uploadedAt: '2025-03-01', uploadedBy: 'Phòng HSSE' },
    ],
    historyLog: [
      { id: 'HL001', date: '2025-01-15', action: 'signed', description: 'Ký hợp đồng', performedBy: 'Phòng HSSE' },
      { id: 'HL002', date: '2025-02-01', action: 'renewed', description: 'Bắt đầu thực hiện', performedBy: 'Công ty Môi trường Xanh' },
    ],
    contractorRating: 'tot',
    lastEvaluationDate: '2025-12-01',
  },
  {
    id: 'C002',
    code: 'HD002',
    name: 'Dịch vụ kiểm tra PCCC hàng năm',
    type: 'pccc',
    contractNumber: 'PCCC/2025/002',
    contractor: 'Công ty PCCC An toàn Việt',
    contractorContact: 'Trần Thị An',
    contractorPhone: '0912345678',
    contractorEmail: 'antoan@pccc.vn',
    signDate: '2025-03-01',
    startDate: '2025-03-15',
    endDate: '2026-03-01',
    value: 85_000_000,
    paymentMethod: 'chuyen_khoan',
    status: 'Hết hạn',
    scope: ['toan_nha_may'],
    description: 'Kiểm tra, bảo dưỡng hệ thống PCCC định kỳ',
    scopeOfWork: 'Kiểm tra hệ thống báo cháy, chữa cháy, thay thế linh kiện hết hạn',
    deliveryDate: '2026-03-01',
    warranty: '6 tháng',
    priority: 'cao',
    daysLeft: -24,
    createdAt: '2025-03-01',
    isOriginalDocReceived: true,
    originalDocLocation: 'Tủ hồ sơ phòng HSSE - Ngăn 2',
    contractTerms: 'Thanh toán 100% sau khi hoàn thành kiểm tra và bàn giao báo cáo.',
    paymentHistory: [
      { id: 'PAY003', date: '2026-03-05', amount: 85_000_000, method: 'chuyen_khoan', invoiceNumber: 'PCCC-2025-002', notes: 'Thanh toán cuối cùng' },
    ],
    paidAmount: 85_000_000,
    attachments: [
      { id: 'ATT003', name: 'HD_PCCC_2025.pdf', type: 'pdf', uploadedAt: '2025-03-01', uploadedBy: 'Phòng HSSE' },
    ],
    historyLog: [
      { id: 'HL003', date: '2025-03-01', action: 'signed', description: 'Ký hợp đồng', performedBy: 'Phòng HSSE' },
      { id: 'HL004', date: '2026-03-01', action: 'expired', description: 'Hợp đồng hết hạn', performedBy: 'Hệ thống' },
    ],
  },
  {
    id: 'C003',
    code: 'HD003',
    name: 'Khám sức khỏe định kỳ cho NLĐ',
    type: 'yte',
    contractNumber: 'YT/2025/003',
    contractor: 'Bệnh viện Đa khoa Sài Gòn',
    contractorContact: 'BS. Lê Hoàng Nam',
    contractorPhone: '02812345678',
    contractorEmail: 'nam@bvdk.vn',
    signDate: '2025-06-20',
    startDate: '2025-07-01',
    endDate: '2026-06-20',
    value: 200_000_000,
    paymentMethod: 'chuyen_khoan',
    status: 'Đang hiệu lực',
    scope: ['toan_nha_may'],
    description: 'Khám sức khỏe định kỳ cho toàn bộ NLĐ',
    scopeOfWork: 'Khám sức khỏe tổng quát, xét nghiệm máu, chụp X-quang, điện tim',
    deliveryDate: '2026-06-20',
    warranty: '',
    priority: 'cao',
    daysLeft: 422,
    createdAt: '2025-06-20',
    isOriginalDocReceived: true,
    originalDocLocation: 'Tủ hồ sơ phòng Nhân sự - Tầng 2',
    contractTerms: 'Thanh toán 50% khi ký HĐ, 50% sau khi hoàn thành khám cho 100% NLĐ.',
    paymentHistory: [
      { id: 'PAY004', date: '2025-06-25', amount: 100_000_000, method: 'chuyen_khoan', invoiceNumber: 'YT-2025-003-1', notes: 'Đợt 1 - 50% giá trị' },
    ],
    paidAmount: 100_000_000,
    attachments: [
      { id: 'ATT004', name: 'HD_KhamSucKhoe_2025.pdf', type: 'pdf', uploadedAt: '2025-06-20', uploadedBy: 'Phòng Nhân sự' },
    ],
    historyLog: [
      { id: 'HL005', date: '2025-06-20', action: 'signed', description: 'Ký hợp đồng', performedBy: 'Phòng Nhân sự' },
    ],
    contractorRating: 'kha',
    lastEvaluationDate: '2025-11-15',
  },
  {
    id: 'C004',
    code: 'HD004',
    name: 'Đào tạo an toàn lao động chuyên ngành',
    type: 'atld',
    contractNumber: 'ATLD/2025/004',
    contractor: 'Trung tâm Đào tạo ATLĐ Việt Nam',
    contractorContact: 'TS. Phạm Văn Hùng',
    contractorPhone: '0945678901',
    contractorEmail: 'hung@datld.vn',
    signDate: '2025-08-10',
    startDate: '2025-09-01',
    endDate: '2025-12-31',
    value: 45_000_000,
    paymentMethod: 'chuyen_khoan',
    status: 'Hết hạn',
    scope: ['khu_vuc_a', 'khu_vuc_b'],
    description: 'Đào tạo ATLĐ cho 50 nhân viên mới',
    scopeOfWork: 'Đào tạo lý thuyết và thực hành, cấp chứng chỉ',
    deliveryDate: '2025-12-31',
    warranty: '',
    priority: 'trung_binh',
    daysLeft: -115,
    createdAt: '2025-08-10',
    isOriginalDocReceived: true,
    originalDocLocation: 'Tủ hồ sơ phòng HSSE - Ngăn 1',
    contractTerms: 'Thanh toán 100% sau khi cấp chứng chỉ cho toàn bộ học viên.',
    paymentHistory: [
      { id: 'PAY005', date: '2025-12-15', amount: 45_000_000, method: 'chuyen_khoan', invoiceNumber: 'ATLD-004', notes: 'Thanh toán sau khi hoàn thành đào tạo' },
    ],
    paidAmount: 45_000_000,
    attachments: [
      { id: 'ATT005', name: 'HD_DaoTao_ATLD.pdf', type: 'pdf', uploadedAt: '2025-08-10', uploadedBy: 'Phòng HSSE' },
      { id: 'ATT006', name: 'DanhSachChungChi.xlsx', type: 'xlsx', uploadedAt: '2025-12-20', uploadedBy: 'Trung tâm Đào tạo' },
    ],
    historyLog: [
      { id: 'HL006', date: '2025-08-10', action: 'signed', description: 'Ký hợp đồng', performedBy: 'Phòng HSSE' },
      { id: 'HL007', date: '2025-12-31', action: 'expired', description: 'Hợp đồng hoàn thành', performedBy: 'Hệ thống' },
    ],
  },
  {
    id: 'C005',
    code: 'HD005',
    name: 'Bảo trì hệ thống PCCC',
    type: 'pccc',
    contractNumber: 'PCCC/2025/005',
    contractor: 'Công ty CP Thiết bị PCCC Duyên Hà',
    contractorContact: 'Hoàng Văn Duy',
    contractorPhone: '0934567890',
    contractorEmail: 'duy@duyenhapccc.vn',
    signDate: '2025-09-01',
    startDate: '2025-09-15',
    endDate: '2026-09-01',
    value: 60_000_000,
    paymentMethod: 'cong_no',
    status: 'Đang hiệu lực',
    scope: ['khu_vuc_a'],
    description: 'Bảo trì, kiểm tra hệ thống PCCC tự động',
    scopeOfWork: 'Kiểm tra định kỳ hàng tháng, thay thế đầu báo cháy, bình chữa cháy',
    deliveryDate: '2026-09-01',
    warranty: '12 tháng',
    priority: 'trung_binh',
    daysLeft: 525,
    createdAt: '2025-09-01',
    isOriginalDocReceived: false,
    originalDocLocation: 'Chưa nhận',
    contractTerms: 'Thanh toán công nợ hàng tháng vào ngày 15 của tháng tiếp theo. Bảo hành 12 tháng cho thiết bị thay thế.',
    paymentHistory: [],
    paidAmount: 0,
    attachments: [
      { id: 'ATT007', name: 'HD_BaoTri_PCCC.pdf', type: 'pdf', uploadedAt: '2025-09-01', uploadedBy: 'Phòng HSSE' },
    ],
    historyLog: [
      { id: 'HL008', date: '2025-09-01', action: 'signed', description: 'Ký hợp đồng', performedBy: 'Phòng HSSE' },
    ],
  },
  {
    id: 'C006',
    code: 'HD006',
    name: 'Vệ sinh công nghiệp',
    type: 'vesinh',
    contractNumber: 'VS/2025/006',
    contractor: 'Dịch vụ VS Hòa Bình',
    contractorContact: 'Bà Nguyễn Thị Hòa',
    contractorPhone: '0967890123',
    contractorEmail: 'hoa@vesinhhb.vn',
    signDate: '2025-10-01',
    startDate: '2025-10-15',
    endDate: '2026-10-01',
    value: 36_000_000,
    paymentMethod: 'chuyen_khoan',
    status: 'Đang hiệu lực',
    scope: ['toan_nha_may'],
    description: 'Vệ sinh khu vực văn phòng và nhà xưởng',
    scopeOfWork: 'Vệ sinh hàng ngày văn phòng, vệ sinh tổng thể nhà xưởng hàng tuần',
    deliveryDate: '2026-10-01',
    warranty: '',
    priority: 'thap',
    daysLeft: 555,
    createdAt: '2025-10-01',
    isOriginalDocReceived: true,
    originalDocLocation: 'Tủ hồ sơ phòng Hành chính - Tầng 1',
    contractTerms: 'Thanh toán hàng tháng vào ngày 5. Dịch vụ nghỉ lễ được nghỉ hoặc báo trước 3 ngày.',
    paymentHistory: [
      { id: 'PAY006', date: '2025-11-05', amount: 3_000_000, method: 'chuyen_khoan', invoiceNumber: 'VS-2025-10', notes: 'Tháng 10/2025' },
      { id: 'PAY007', date: '2025-12-05', amount: 3_000_000, method: 'chuyen_khoan', invoiceNumber: 'VS-2025-11', notes: 'Tháng 11/2025' },
      { id: 'PAY008', date: '2026-01-05', amount: 3_000_000, method: 'chuyen_khoan', invoiceNumber: 'VS-2025-12', notes: 'Tháng 12/2025' },
    ],
    paidAmount: 9_000_000,
    attachments: [
      { id: 'ATT008', name: 'HD_VeSinh_2025.pdf', type: 'pdf', uploadedAt: '2025-10-01', uploadedBy: 'Phòng HC' },
    ],
    historyLog: [
      { id: 'HL009', date: '2025-10-01', action: 'signed', description: 'Ký hợp đồng', performedBy: 'Phòng Hành chính' },
    ],
  },
  {
    id: 'C007',
    code: 'HD007',
    name: 'An ninh bảo vệ',
    type: 'anninh',
    contractNumber: 'AN/2025/007',
    contractor: 'Công ty TNHH DV Bảo vệ Thanh Bình',
    contractorContact: 'Đại tá Trần Thanh Bình',
    contractorPhone: '0912341234',
    contractorEmail: 'binh@baove.vn',
    signDate: '2025-11-01',
    startDate: '2025-11-15',
    endDate: '2026-11-01',
    value: 180_000_000,
    paymentMethod: 'chuyen_khoan',
    status: 'Đang hiệu lực',
    scope: ['toan_nha_may'],
    description: 'Dịch vụ bảo vệ 24/7',
    scopeOfWork: 'Cử 6 nhân viên bảo vệ trực 3 ca, tuần tra kiểm soát ra vào',
    deliveryDate: '2026-11-01',
    warranty: '',
    priority: 'cao',
    daysLeft: 585,
    createdAt: '2025-11-01',
    isOriginalDocReceived: true,
    originalDocLocation: 'Tủ hồ sơ phòng Bảo vệ - Tầng 1',
    contractTerms: 'Thanh toán hàng tháng trước ngày 10. Nhà thầu chịu trách nhiệm về hành vi của nhân viên bảo vệ.',
    paymentHistory: [
      { id: 'PAY009', date: '2025-12-05', amount: 15_000_000, method: 'chuyen_khoan', invoiceNumber: 'AN-11-2025', notes: 'Tháng 11/2025 - 6 NV x 2.5M' },
      { id: 'PAY010', date: '2026-01-05', amount: 15_000_000, method: 'chuyen_khoan', invoiceNumber: 'AN-12-2025', notes: 'Tháng 12/2025 - 6 NV x 2.5M' },
    ],
    paidAmount: 30_000_000,
    attachments: [
      { id: 'ATT009', name: 'HD_BaoVe_ThanhBinh.pdf', type: 'pdf', uploadedAt: '2025-11-01', uploadedBy: 'Phòng HC-NS' },
      { id: 'ATT010', name: 'DanhSachNhanVien.pdf', type: 'pdf', uploadedAt: '2025-11-01', uploadedBy: 'Nhà thầu' },
    ],
    historyLog: [
      { id: 'HL010', date: '2025-11-01', action: 'signed', description: 'Ký hợp đồng', performedBy: 'Phòng HC-NS' },
    ],
  },
];
