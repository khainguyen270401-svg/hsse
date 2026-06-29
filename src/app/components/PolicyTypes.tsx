// ─── Policy & Compliance (Giấy phép) Types ───────────────────────────────────

export type LicenseType =
  | 'pccc'
  | 'atld'
  | 'moitruong'
  | 'phongxa'
  | 'kiemdinh'
  | 'xathai'
  | 'quantrac';

export type LicenseStatus = 'con_hieu_luc' | 'sap_het_han' | 'het_han' | 'dang_cho';

export type Priority = 'cao' | 'trung_binh' | 'thap';

export type ScopeArea = 'toan_nha_may' | 'khu_vuc_a' | 'khu_vuc_b' | 'phong_ban';

// ─── License Interface ────────────────────────────────────────────────────────
export interface License {
  id: string;
  code: string;                    // Mã giấy phép (VD: "GP001")
  name: string;                  // Tên giấy phép
  type: LicenseType;              // Loại giấy phép
  licenseNumber?: string;         // Số giấy phép
  issuer?: string;                // Đơn vị cấp
  issueDate?: string;             // Ngày cấp
  expDate: string;                // Ngày hết hạn (bắt buộc)
  renewalDate?: string;           // Ngày gia hạn tiếp theo
  status?: string;                // Trạng thái tùy chỉnh
  scope: ScopeArea[];            // Phạm vi áp dụng (multi-select)
  description?: string;           // Mô tả/Nội dung
  requirements?: string;          // Yêu cầu thực hiện
  fee?: number;                   // Phí/Running tiền (VNĐ)
  priority: Priority;             // Mức ưu tiên
  attachments?: {
    id: string;
    name: string;
    type: 'license' | 'application' | 'renewal' | 'other';
    fileUrl?: string;
    uploadedAt: string;
  }[];                            // File đính kèm
  daysLeft?: number;              // Số ngày còn lại (computed)
  createdAt?: string;             // Ngày tạo
  // Timeline hoạt động
  activityLog?: ActivityLogEntry[];
  // Danh sách điều khoản cần tuân thủ
  clauses?: Clause[];
}

export interface ActivityLogEntry {
  id: string;
  date: string;
  action: 'created' | 'updated' | 'renewed' | 'expired' | 'reminder';
  description: string;
  performedBy?: string;
}

// ─── Clause (Dieu khoan) Types ─────────────────────────────────────────────
export type ClauseComplianceStatus = 'dat' | 'khong_dat' | 'chua_danh_gia';

export interface Clause {
  id: string;
  clauseNumber: string;        // VD: "Dieu 5", "Khoan 1.2", "Muc a"
  title: string;              // Tieu de dieu khoan
  content: string;            // Noi dung chi tiet
  complianceStatus: ClauseComplianceStatus;
  evaluationDate?: string;     // Ngay danh gia
  evaluator?: string;           // Nguoi danh gia
  notes?: string;              // Ghi chu danh gia
  createdAt: string;
  updatedAt: string;
}

export const CLAUSE_STATUS_LABELS: Record<ClauseComplianceStatus, string> = {
  dat: 'Dat',
  khong_dat: 'Khong dat',
  chua_danh_gia: 'Chua danh gia',
};

export const CLAUSE_STATUS_COLORS: Record<ClauseComplianceStatus, string> = {
  dat: 'bg-green-100 text-green-700 border-green-200',
  khong_dat: 'bg-red-100 text-red-700 border-red-200',
  chua_danh_gia: 'bg-gray-100 text-gray-600 border-gray-200',
};

export const CLAUSE_STATUS_BG: Record<ClauseComplianceStatus, string> = {
  dat: 'bg-green-50',
  khong_dat: 'bg-red-50',
  chua_danh_gia: 'bg-gray-50',
};

// Tinh trang thai tuan thu cua VBPL dua tren clauses
export type OverallComplianceStatus = 'tuan_thu' | 'vi_pham' | 'dang_xem_xet' | 'chua_danh_gia';

export const OVERALL_COMPLIANCE_LABELS: Record<OverallComplianceStatus, string> = {
  tuan_thu: 'Tuan thu',
  vi_pham: 'Vi pham',
  dang_xem_xet: 'Dang xem xet',
  chua_danh_gia: 'Chua danh gia',
};

export const OVERALL_COMPLIANCE_COLORS: Record<OverallComplianceStatus, string> = {
  tuan_thu: 'bg-green-100 text-green-700 border-green-200',
  vi_pham: 'bg-red-100 text-red-700 border-red-200',
  dang_xem_xet: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  chua_danh_gia: 'bg-gray-100 text-gray-600 border-gray-200',
};

export function computeOverallCompliance(clauses?: Clause[]): OverallComplianceStatus {
  if (!clauses || clauses.length === 0) return 'chua_danh_gia';

  const hasUngraded = clauses.some(c => c.complianceStatus === 'chua_danh_gia');
  const hasNonCompliant = clauses.some(c => c.complianceStatus === 'khong_dat');

  if (hasNonCompliant) return 'vi_pham';
  if (hasUngraded) return 'dang_xem_xet';
  return 'tuan_thu';
}

export function countClausesByStatus(clauses?: Clause[]) {
  if (!clauses) return { dat: 0, khong_dat: 0, chua_danh_gia: 0 };
  return {
    dat: clauses.filter(c => c.complianceStatus === 'dat').length,
    khong_dat: clauses.filter(c => c.complianceStatus === 'khong_dat').length,
    chua_danh_gia: clauses.filter(c => c.complianceStatus === 'chua_danh_gia').length,
  };
}

// ─── Labels & Colors ──────────────────────────────────────────────────────────
export const LICENSE_TYPE_LABELS: Record<LicenseType, string> = {
  pccc: 'Giấy phép PCCC',
  atld: 'Giấy phép ATLĐ',
  moitruong: 'Giấy phép môi trường',
  phongxa: 'Giấy phép phóng xạ',
  kiemdinh: 'Kiểm định thiết bị',
  xathai: 'Giấy phép xả thải',
  quantrac: 'Giấy phép quan trắc',
};

export const LICENSE_STATUS_LABELS: Record<LicenseStatus, string> = {
  con_hieu_luc: 'Còn hiệu lực',
  sap_het_han: 'Sắp hết hạn',
  het_han: 'Hết hạn',
  dang_cho: 'Đang chờ',
};

export const LICENSE_STATUS_COLORS: Record<LicenseStatus, string> = {
  con_hieu_luc: 'bg-green-100 text-green-700 border-green-200',
  sap_het_han: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  het_han: 'bg-red-100 text-red-700 border-red-200',
  dang_cho: 'bg-gray-100 text-gray-600 border-gray-200',
};

export const LICENSE_STATUS_BG: Record<LicenseStatus, string> = {
  con_hieu_luc: 'bg-green-50',
  sap_het_han: 'bg-yellow-50',
  het_han: 'bg-red-50',
  dang_cho: 'bg-gray-50',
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

export const SCOPE_LABELS: Record<ScopeArea, string> = {
  toan_nha_may: 'Toàn nhà máy',
  khu_vuc_a: 'Khu vực A',
  khu_vuc_b: 'Khu vực B',
  phong_ban: 'Phòng ban',
};

// ─── Helper Functions ───────────────────────────────────────────────────────────
export function computeDaysLeft(expDate: string): number {
  if (!expDate) return 999;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(expDate);
  exp.setHours(0, 0, 0, 0);
  return Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function computeLicenseStatus(daysLeft: number, customStatus?: string): LicenseStatus {
  if (customStatus === 'Đang chờ') return 'dang_cho';
  if (daysLeft <= 0) return 'het_han';
  if (daysLeft <= 30) return 'sap_het_han';
  return 'con_hieu_luc';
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

export function generateLicenseCode(existingLicenses: License[]): string {
  const maxNum = existingLicenses.reduce((max, l) => {
    const num = parseInt(l.code.replace(/\D/g, '')) || 0;
    return num > max ? num : max;
  }, 0);
  return `GP${String(maxNum + 1).padStart(3, '0')}`;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────
export const SAMPLE_LICENSES: License[] = [
  {
    id: 'L001',
    code: 'GP001',
    name: 'Giấy phép PCCC số 123/GP-PCCC',
    type: 'pccc',
    licenseNumber: '123/GP-PCCC',
    issuer: 'Cục Cảnh sát PCCC',
    issueDate: '2024-01-15',
    expDate: '2027-01-15',
    renewalDate: '2026-10-15',
    status: 'Đang hiệu lực',
    scope: ['toan_nha_may'],
    description: 'Giấy phép PCCC cho khu vực sản xuất chính',
    requirements: 'Kiểm tra PCCC định kỳ 6 tháng/lần',
    fee: 5000000,
    priority: 'cao',
    daysLeft: 296,
    createdAt: '2024-01-15',
    activityLog: [
      { id: 'AL001', date: '2024-01-15', action: 'created', description: 'Giấy phép được cấp lần đầu', performedBy: 'Phòng HSSE' },
      { id: 'AL002', date: '2024-07-15', action: 'updated', description: 'Kiểm tra PCCC định kỳ - Đạt', performedBy: 'Công ty PCCC An toàn Việt' },
    ],
    clauses: [
      {
        id: 'CL001-1',
        clauseNumber: 'Điều 5',
        title: 'Yêu cầu về phương tiện PCCC',
        content: 'Cơ sở phải trang bị đầy đủ phương tiện PCCC theo quy định tại Điều 5 Nghị định 136/2020/NĐ-CP',
        complianceStatus: 'dat',
        evaluationDate: '2025-01-15',
        evaluator: 'Nguyễn Văn A',
        notes: 'Đã kiểm tra đầy đủ bình chữa cháy, vòi chữa cháy',
        createdAt: '2024-01-15',
        updatedAt: '2025-01-15',
      },
      {
        id: 'CL001-2',
        clauseNumber: 'Điều 6',
        title: 'Kiểm tra PCCC định kỳ',
        content: 'Thực hiện kiểm tra PCCC định kỳ 6 tháng/lần và lập biên bản kiểm tra',
        complianceStatus: 'chua_danh_gia',
        createdAt: '2024-01-15',
        updatedAt: '2024-01-15',
      },
      {
        id: 'CL001-3',
        clauseNumber: 'Điều 8',
        title: 'Đào tạo nghiệp vụ PCCC',
        content: 'Cán bộ, nhân viên phải được đào tạo nghiệp vụ PCCC và cấp chứng chỉ',
        complianceStatus: 'dat',
        evaluationDate: '2025-02-20',
        evaluator: 'Trần Thị B',
        createdAt: '2024-01-15',
        updatedAt: '2025-02-20',
      },
      {
        id: 'CL001-4',
        clauseNumber: 'Điều 10',
        title: 'Lưu trữ hồ sơ PCCC',
        content: 'Hồ sơ PCCC phải được lưu trữ đầy đủ và sẵn sàng để kiểm tra',
        complianceStatus: 'chua_danh_gia',
        createdAt: '2024-01-15',
        updatedAt: '2024-01-15',
      },
    ],
  },
  {
    id: 'L002',
    code: 'GP002',
    name: 'Giấy phép ATLĐ số 456/GP-ATLD',
    type: 'atld',
    licenseNumber: '456/GP-ATLD',
    issuer: 'Sở LĐ-TB&XH',
    issueDate: '2025-06-01',
    expDate: '2026-05-31',
    renewalDate: '2026-03-31',
    status: 'Đang hiệu lực',
    scope: ['toan_nha_may'],
    description: 'Giấy phép hoạt động ATLĐ theo quy định',
    requirements: 'Đào tạo ATLĐ định kỳ cho NLĐ',
    fee: 3000000,
    priority: 'cao',
    daysLeft: 67,
    createdAt: '2025-06-01',
    activityLog: [
      { id: 'AL003', date: '2025-06-01', action: 'created', description: 'Giấy phép ATLĐ được cấp', performedBy: 'Phòng HSSE' },
    ],
    clauses: [
      {
        id: 'CL002-1',
        clauseNumber: 'Điều 1',
        title: 'Đào tạo ATLĐ cho người lao động',
        content: 'Người lao động tiếp xúc với thiết bị ATLĐ phải được đào tạo và cấp chứng chỉ',
        complianceStatus: 'dat',
        evaluationDate: '2025-06-15',
        evaluator: 'Phòng Nhân sự',
        createdAt: '2025-06-01',
        updatedAt: '2025-06-15',
      },
      {
        id: 'CL002-2',
        clauseNumber: 'Điều 3',
        title: 'Kiểm tra sức khỏe định kỳ',
        content: 'Người lao động phải được khám sức khỏe định kỳ 6 tháng/lần',
        complianceStatus: 'khong_dat',
        evaluationDate: '2025-12-01',
        evaluator: 'Bác sĩ Công ty',
        notes: 'Còn 15 nhân viên chưa khám sức khỏe định kỳ',
        createdAt: '2025-06-01',
        updatedAt: '2025-12-01',
      },
      {
        id: 'CL002-3',
        clauseNumber: 'Điều 5',
        title: 'Trang bị thiết bị bảo hộ',
        content: 'Cung cấp đầy đủ PPE cho người lao động theo quy định',
        complianceStatus: 'dat',
        evaluationDate: '2025-07-01',
        evaluator: 'Phòng ATLĐ',
        createdAt: '2025-06-01',
        updatedAt: '2025-07-01',
      },
    ],
  },
  {
    id: 'L003',
    code: 'GP003',
    name: 'Giấy phép môi trường',
    type: 'moitruong',
    licenseNumber: 'GP-MT-789',
    issuer: 'Sở TN&MT',
    issueDate: '2023-03-20',
    expDate: '2026-03-20',
    renewalDate: '2026-01-20',
    status: 'Hết hạn',
    scope: ['khu_vuc_a', 'khu_vuc_b'],
    description: 'Giấy phép môi trường theo Nghị định 08/2022/NĐ-CP',
    requirements: 'Báo cáo MT hàng quý',
    fee: 10000000,
    priority: 'cao',
    daysLeft: -4,
    createdAt: '2023-03-20',
    activityLog: [
      { id: 'AL004', date: '2023-03-20', action: 'created', description: 'Giấy phép MT được cấp', performedBy: 'Phòng HSSE' },
      { id: 'AL005', date: '2026-03-20', action: 'expired', description: 'Giấy phép đã hết hạn - Cần gia hạn gấp', performedBy: 'Hệ thống' },
    ],
  },
  {
    id: 'L004',
    code: 'GP004',
    name: 'Kiểm định cẩu trục 10 tấn',
    type: 'kiemdinh',
    licenseNumber: 'KT-001',
    issuer: 'Trung tâm Kiểm định',
    issueDate: '2025-04-10',
    expDate: '2026-04-10',
    renewalDate: '2026-03-10',
    status: 'Sắp hết hạn',
    scope: ['khu_vuc_b'],
    description: 'Kiểm định an toàn cẩu trục',
    requirements: 'Kiểm định hàng năm',
    fee: 2000000,
    priority: 'trung_binh',
    daysLeft: 16,
    createdAt: '2025-04-10',
    activityLog: [
      { id: 'AL006', date: '2025-04-10', action: 'created', description: 'Kiểm định cẩu trục - Đạt', performedBy: 'Trung tâm Kiểm định' },
    ],
  },
  {
    id: 'L005',
    code: 'GP005',
    name: 'Giấy phép xả thải ngành Sản xuất',
    type: 'xathai',
    licenseNumber: 'GPXT-2024-056',
    issuer: 'Sở TN&MT TP.HCM',
    issueDate: '2024-06-01',
    expDate: '2028-06-01',
    renewalDate: '2027-12-01',
    status: 'Đang hiệu lực',
    scope: ['toan_nha_may'],
    description: 'Giấy phép xả thải cho hoạt động sản xuất',
    requirements: 'Quan trắc nước thải định kỳ hàng quý',
    fee: 15000000,
    priority: 'cao',
    daysLeft: 730,
    createdAt: '2024-06-01',
    activityLog: [
      { id: 'AL007', date: '2024-06-01', action: 'created', description: 'Giấy phép xả thải được cấp', performedBy: 'Phòng HSSE' },
    ],
  },
];

// ─── Inspection Certificate (Hồ sơ Kiểm định) Types ──────────────────────────

export type InspectionCertStatus = 'con_hieu_luc' | 'sap_het_han' | 'het_han' | 'dang_cho' | 'chua_duyet';
export type InspectionEquipmentType = 'cau' | 'binh_ap_luc' | 'thang_may' | 'xe_nang' | 'noi_hoi' | 'khac';
export type InspectionCycleUnit = 'month' | 'year';

export type InspectionAgency =
  | 'cuc_an_toan_vn'           // Cục An toàn - Bộ Công thương
  | 'cuc_csht'                  // Cục CSHT - Bộ Xây dựng
  | 'so_ldtbxh'                 // Sở LĐTBXH
  | 'so_tnmt'                   // Sở Tài nguyên & Môi trường
  | 'cuc_pccc'                  // Cục Cảnh sát PCCC
  | 'trung_tam_kiem_dinh'       // Trung tâm Kiểm định
  | 'don_vi_khac';              // Đơn vị khác

export interface InspectionCertificate {
  id: string;
  code: string;
  
  // Thông tin thiết bị/máy móc
  equipmentName: string;
  equipmentCode?: string;
  equipmentType?: InspectionEquipmentType;
  equipmentLocation?: string;
  equipmentModel?: string;
  equipmentManufacturer?: string;
  equipmentYear?: number;

  // Loại kiểm định
  inspectionType: string;

  // Thông tin kiểm định
  certificateNumber?: string;
  issueDate: string;
  inspectionDate?: string;
  expDate: string;
  inspectionCycle?: number;
  inspectionCycleUnit?: InspectionCycleUnit;
  warningThresholdDays?: number;
  
  // Đơn vị thực hiện
  inspectionAgency: InspectionAgency;
  inspectionAgencyName?: string;
  inspectorName?: string;
  inspectionResult?: 'dat' | 'khong_dat' | 'cho_ket_qua';
  
  // Cơ quan quản lý nhà nước
  governingAgency?: InspectionAgency;
  governingAgencyName?: string;
  
  // Trạng thái khai báo CQNN
  isDeclaredToGov: boolean;
  declarationDate?: string;
  declarationMethod?: 'truc_tuyen' | 'truc_tiep' | 'buu_dien';
  declarationReceipt?: string;
  declarationNotes?: string;
  
  // File đính kèm
  attachments?: {
    id: string;
    name: string;
    type: 'certificate' | 'report' | 'declaration' | 'other';
    fileUrl?: string;
    uploadedAt: string;
  }[];
  
  // Trạng thái & ưu tiên
  status: InspectionCertStatus;
  daysLeft?: number;
  priority: Priority;
  
  fee?: number;
  notes?: string;

  createdAt: string;
  updatedAt: string;
}

export const INSPECTION_EQUIPMENT_TYPE_LABELS: Record<InspectionEquipmentType, string> = {
  cau: 'Cẩu',
  binh_ap_luc: 'Bình áp lực',
  thang_may: 'Thang máy',
  xe_nang: 'Xe nâng',
  noi_hoi: 'Nồi hơi',
  khac: 'Khác',
};

export const INSPECTION_CYCLE_UNIT_LABELS: Record<InspectionCycleUnit, string> = {
  month: 'Tháng',
  year: 'Năm',
};

export const INSPECTION_AGENCY_LABELS: Record<InspectionAgency, string> = {
  cuc_an_toan_vn: 'Cục An toàn - Bộ Công thương',
  cuc_csht: 'Cục CSHT - Bộ Xây dựng',
  so_ldtbxh: 'Sở LĐTBXH',
  so_tnmt: 'Sở Tài nguyên & Môi trường',
  cuc_pccc: 'Cục Cảnh sát PCCC',
  trung_tam_kiem_dinh: 'Trung tâm Kiểm định',
  don_vi_khac: 'Đơn vị khác',
};

export const INSPECTION_CERT_STATUS_LABELS: Record<InspectionCertStatus, string> = {
  con_hieu_luc: 'Còn hiệu lực',
  sap_het_han: 'Sắp hết hạn',
  het_han: 'Hết hạn',
  dang_cho: 'Đang chờ',
  chua_duyet: 'Chưa duyệt',
};

export const INSPECTION_CERT_STATUS_COLORS: Record<InspectionCertStatus, string> = {
  con_hieu_luc: 'bg-green-100 text-green-700 border-green-200',
  sap_het_han: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  het_han: 'bg-red-100 text-red-700 border-red-200',
  dang_cho: 'bg-blue-100 text-blue-700 border-blue-200',
  chua_duyet: 'bg-gray-100 text-gray-600 border-gray-200',
};

export const SAMPLE_INSPECTION_CERTIFICATES: InspectionCertificate[] = [
  {
    id: 'IC001',
    code: 'HSKD-001',
    equipmentName: 'Cẩu trục 10 tấn - PB01',
    equipmentCode: 'CRN-001',
    equipmentType: 'cau',
    equipmentLocation: 'Khu vực B - Nhà máy chính',
    equipmentModel: 'KITO CD1 10T',
    equipmentManufacturer: 'KITO Corporation',
    equipmentYear: 2020,
    inspectionType: 'Kiểm định an toàn thiết bị nâng',
    certificateNumber: 'KT-CRN-2025-001',
    issueDate: '2025-04-15',
    inspectionDate: '2025-04-10',
    expDate: '2026-04-15',
    inspectionCycle: 12,
    inspectionCycleUnit: 'month',
    warningThresholdDays: 30,
    inspectionAgency: 'trung_tam_kiem_dinh',
    inspectionAgencyName: 'Trung tâm Kiểm định An toàn Miền Nam',
    inspectorName: 'Nguyễn Văn Kiểm',
    inspectionResult: 'dat',
    governingAgency: 'cuc_an_toan_vn',
    governingAgencyName: 'Cục An toàn - Bộ Công thương',
    isDeclaredToGov: true,
    declarationDate: '2025-04-20',
    declarationMethod: 'truc_tuyen',
    declarationReceipt: 'TK-2025-04-00123',
    status: 'sap_het_han',
    daysLeft: 15,
    priority: 'cao',
    fee: 5000000,
    createdAt: '2025-04-15',
    updatedAt: '2025-04-20',
    attachments: [
      { id: 'ATT-IC001-1', name: 'Chứng nhận KT Cẩu trục 2025', type: 'certificate', uploadedAt: '2025-04-15' },
      { id: 'ATT-IC001-2', name: 'Biên bản kiểm định', type: 'report', uploadedAt: '2025-04-15' },
    ],
  },
  {
    id: 'IC002',
    code: 'HSKD-002',
    equipmentName: 'Bình áp lực 500L',
    equipmentCode: 'PRV-001',
    equipmentType: 'binh_ap_luc',
    equipmentLocation: 'Phân xưởng A',
    equipmentModel: 'IHI F500',
    equipmentManufacturer: 'IHI Corporation',
    equipmentYear: 2019,
    inspectionType: 'Kiểm định bình áp lực',
    certificateNumber: 'KT-BAL-2025-008',
    issueDate: '2025-06-01',
    inspectionDate: '2025-05-28',
    expDate: '2027-06-01',
    inspectionCycle: 24,
    inspectionCycleUnit: 'month',
    warningThresholdDays: 30,
    inspectionAgency: 'trung_tam_kiem_dinh',
    inspectionAgencyName: 'Trung tâm Kiểm định An toàn Miền Nam',
    inspectorName: 'Trần Thị Định',
    inspectionResult: 'dat',
    governingAgency: 'cuc_csht',
    governingAgencyName: 'Cục CSHT - Bộ Xây dựng',
    isDeclaredToGov: false,
    status: 'con_hieu_luc',
    daysLeft: 369,
    priority: 'trung_binh',
    fee: 3000000,
    createdAt: '2025-06-01',
    updatedAt: '2025-06-01',
    attachments: [
      { id: 'ATT-IC002-1', name: 'Chứng nhận KT bình áp lực', type: 'certificate', uploadedAt: '2025-06-01' },
    ],
  },
  {
    id: 'IC003',
    code: 'HSKD-003',
    equipmentName: 'Máy nén khí ATLAS COPCO',
    equipmentCode: 'AC-001',
    equipmentType: 'binh_ap_luc',
    equipmentLocation: 'Phòng máy nén',
    equipmentModel: 'GA 90 FF',
    equipmentManufacturer: 'Atlas Copco',
    equipmentYear: 2021,
    inspectionType: 'Kiểm định an toàn máy nén',
    certificateNumber: 'KT-MNK-2024-015',
    issueDate: '2024-08-10',
    inspectionDate: '2024-08-05',
    expDate: '2025-08-10',
    inspectionCycle: 12,
    inspectionCycleUnit: 'month',
    warningThresholdDays: 30,
    inspectionAgency: 'trung_tam_kiem_dinh',
    inspectorName: 'Lê Văn An',
    inspectionResult: 'dat',
    governingAgency: 'cuc_an_toan_vn',
    governingAgencyName: 'Cục An toàn - Bộ Công thương',
    isDeclaredToGov: true,
    declarationDate: '2024-08-15',
    declarationMethod: 'truc_tuyen',
    declarationReceipt: 'TK-2024-08-00456',
    status: 'het_han',
    daysLeft: -10,
    priority: 'cao',
    fee: 4000000,
    createdAt: '2024-08-10',
    updatedAt: '2024-08-15',
    notes: 'Hết hạn - Cần liên hệ kiểm định lại ngay',
    attachments: [
      { id: 'ATT-IC003-1', name: 'Chứng nhận KT máy nén 2024', type: 'certificate', uploadedAt: '2024-08-10' },
    ],
  },
  {
    id: 'IC004',
    code: 'HSKD-004',
    equipmentName: 'Hệ thống lạnh công nghiệp',
    equipmentCode: 'REF-001',
    equipmentType: 'binh_ap_luc',
    equipmentLocation: 'Kho lạnh B',
    equipmentModel: 'Carrier 30XA',
    equipmentManufacturer: 'Carrier',
    equipmentYear: 2022,
    inspectionType: 'Kiểm định thiết bị áp lực',
    certificateNumber: 'KT-HSL-2025-003',
    issueDate: '2025-03-20',
    inspectionDate: '2025-03-15',
    expDate: '2028-03-20',
    inspectionCycle: 36,
    inspectionCycleUnit: 'month',
    warningThresholdDays: 30,
    inspectionAgency: 'trung_tam_kiem_dinh',
    inspectorName: 'Phạm Văn Kiểm',
    inspectionResult: 'dat',
    governingAgency: 'cuc_csht',
    governingAgencyName: 'Cục CSHT - Bộ Xây dựng',
    isDeclaredToGov: true,
    declarationDate: '2025-03-25',
    declarationMethod: 'truc_tuyen',
    declarationReceipt: 'TK-2025-03-00089',
    status: 'con_hieu_luc',
    daysLeft: 661,
    priority: 'thap',
    fee: 6000000,
    createdAt: '2025-03-20',
    updatedAt: '2025-03-25',
    attachments: [
      { id: 'ATT-IC004-1', name: 'Chứng nhận KT hệ thống lạnh', type: 'certificate', uploadedAt: '2025-03-20' },
    ],
  },
  {
    id: 'IC005',
    code: 'HSKD-005',
    equipmentName: 'Xe nâng hàng 3 tấn',
    equipmentCode: 'FLT-001',
    equipmentType: 'xe_nang',
    equipmentLocation: 'Kho tổng',
    equipmentModel: 'Toyota 8FGU25',
    equipmentManufacturer: 'Toyota',
    equipmentYear: 2023,
    inspectionType: 'Kiểm định an toàn xe nâng',
    certificateNumber: 'KT-XN-2025-007',
    issueDate: '2025-02-01',
    inspectionDate: '2025-01-28',
    expDate: '2026-02-01',
    inspectionCycle: 12,
    inspectionCycleUnit: 'month',
    warningThresholdDays: 30,
    inspectionAgency: 'trung_tam_kiem_dinh',
    inspectorName: 'Hoàng Văn Minh',
    inspectionResult: 'dat',
    governingAgency: 'so_ldtbxh',
    governingAgencyName: 'Sở LĐTBXH TP.HCM',
    isDeclaredToGov: false,
    status: 'sap_het_han',
    daysLeft: 28,
    priority: 'cao',
    fee: 2500000,
    createdAt: '2025-02-01',
    updatedAt: '2025-02-01',
    attachments: [
      { id: 'ATT-IC005-1', name: 'Giấy chứng nhận KT xe nâng', type: 'certificate', uploadedAt: '2025-02-01' },
    ],
  },
];
