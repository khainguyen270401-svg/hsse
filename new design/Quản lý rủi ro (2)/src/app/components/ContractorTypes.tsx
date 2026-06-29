// ─── Contractor Management Types ─────────────────────────────────────────────

export type ContractorStatus = 'approved' | 'conditional' | 'suspended' | 'blacklisted' | 'pending_review' | 'expired';
export type HSSERating = 'A' | 'B' | 'C' | 'D' | 'F';
export type DocStatus = 'valid' | 'expiring_soon' | 'expired' | 'missing';
export type AssessmentType = 'pre_qualification' | 'periodic' | 'incident_based' | 'contract_specific';
export type AssessmentResult = 'pass' | 'conditional' | 'fail';

// ─── Legal Document ───────────────────────────────────────────────────────────
export interface LegalDocument {
  id: string;
  docType: 'business_license' | 'tax_cert' | 'iso_cert' | 'trade_license' | 'safety_cert' | 'env_cert' | 'insurance' | 'other';
  docName: string;
  docNumber: string;
  issueDate: string;
  expiryDate?: string;
  issuedBy: string;
  status: DocStatus;
  attachmentFile?: string;
}

// ─── Key Personnel ────────────────────────────────────────────────────────────
export interface KeyPersonnel {
  id: string;
  name: string;
  role: string;
  phone: string;
  email?: string;
  certifications: string[];
  experienceYears: number;
  isHSSEOfficer?: boolean;
}

// ─── HSSE Profile ─────────────────────────────────────────────────────────────
export interface HSSEProfile {
  yearsOfExperience: number;
  totalWorkers: number;
  hssePersonnelCount: number;
  hasHSSEPolicy: boolean;
  hasSafetyPlan: boolean;
  hasEmergencyPlan: boolean;
  hasIncidentProc: boolean;
  hasPPEPolicy: boolean;
  hasTrainingProgram: boolean;
  hasEnvironmentPlan: boolean;
  certifications: string[];          // ISO 45001, ISO 14001, etc.
  previousClients: string[];
  totalManHours?: number;           // Tổng số giờ-người làm việc
  ltifr?: number;                    // Lost Time Injury Frequency Rate
  trifr?: number;                    // Total Recordable Injury Frequency Rate
  ltiCount?: number;                 // Số tai nạn mất ngày làm việc
  nearMissCount?: number;
  recordYear: number;               // năm thống kê
}

// ─── Assessment Item & Category ───────────────────────────────────────────────
export interface AssessmentItem {
  itemId: string;
  description: string;
  maxScore: number;
  actualScore: number;
  finding?: string;
  evidenceFile?: string;
}

export interface AssessmentCategory {
  categoryId: string;
  categoryName: string;
  weight: number;          // % weight
  maxScore: number;
  actualScore: number;
  items: AssessmentItem[];
}

// ─── HSSE Assessment ─────────────────────────────────────────────────────────
export interface HSSEAssessment {
  id: string;
  assessmentDate: string;
  assessmentType: AssessmentType;
  assessorName: string;
  assessorOrg: string;
  totalScore: number;           // 0-100
  rating: HSSERating;
  categories: AssessmentCategory[];
  findings: string[];
  recommendations: string[];
  result: AssessmentResult;
  nextAssessmentDate?: string;
  approvedBy?: string;
  attachments?: string[];
}

// ─── Contractor Incident ──────────────────────────────────────────────────────
export interface InjuredPerson {
  name: string;
  role: string;
  injuryDescription: string;
  daysOff?: number;
  hospitalTreatment?: boolean;
}

export interface ContractorIncident {
  id: string;
  date: string;
  description: string;
  severity: 'minor' | 'moderate' | 'major' | 'critical';
  status: 'investigating' | 'closed' | 'pending_action';
  penalty?: string;
  injuredPersonnel?: InjuredPerson[];
}

// ─── Personnel Training & Work Permits ───────────────────────────────────────
export interface PersonnelCertStatus {
  courseName: string;
  certNumber?: string;
  completionDate?: string;
  expiryDate?: string;
  status: 'valid' | 'expiring_soon' | 'expired' | 'missing';
}

export interface PersonnelTrainingRecord {
  personnelId: string;
  name: string;
  role: string;
  certs: PersonnelCertStatus[];
}

export interface ContractorWorkPermit {
  permitCode: string;
  workType: string;
  workArea: string;
  issuedDate: string;
  expiryDate: string;
  status: 'active' | 'expired' | 'pending' | 'suspended';
  involvedPersonnel: string[];
  heldCerts: string[];
  missingCerts: string[];
}

// ─── Contract ─────────────────────────────────────────────────────────────────
export interface ContractRecord {
  id: string;
  contractCode: string;
  contractName: string;
  startDate: string;
  endDate: string;
  value?: number;
  status: 'active' | 'completed' | 'terminated' | 'planned';
  workArea: string;
  projectManager: string;
  hsseRequirements?: string[];
}

// ─── Contractor ───────────────────────────────────────────────────────────────
export interface Contractor {
  id: string;
  contractorCode: string;
  companyName: string;
  shortName: string;
  taxCode: string;
  businessType: string;
  workFields: string[];
  address: string;
  province: string;
  phone: string;
  email: string;
  website?: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail?: string;

  registrationDate: string;
  lastReviewDate: string;
  nextReviewDate: string;
  approvedBy?: string;
  approvalDate?: string;

  status: ContractorStatus;
  hsseRating: HSSERating;
  hsseScore: number;             // 0-100, latest assessment score

  legalDocs: LegalDocument[];
  hsseProfile: HSSEProfile;
  keyPersonnel: KeyPersonnel[];
  assessments: HSSEAssessment[];
  contracts: ContractRecord[];
  incidents: ContractorIncident[];
  personnelTraining?: PersonnelTrainingRecord[];
  workPermits?: ContractorWorkPermit[];
  attachments: string[];
  notes?: string;
  suspensionReason?: string;
}

// ─── Label & Color Helpers ────────────────────────────────────────────────────
export const CONTRACTOR_STATUS_LABELS: Record<ContractorStatus, string> = {
  approved: 'Được duyệt',
  conditional: 'Có điều kiện',
  suspended: 'Tạm đình chỉ',
  blacklisted: 'Cấm thi công',
  pending_review: 'Chờ xét duyệt',
  expired: 'Hết hiệu lực',
};
export const CONTRACTOR_STATUS_COLORS: Record<ContractorStatus, string> = {
  approved: 'bg-green-100 text-green-700 border-green-300',
  conditional: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  suspended: 'bg-orange-100 text-orange-700 border-orange-300',
  blacklisted: 'bg-red-100 text-red-700 border-red-300',
  pending_review: 'bg-blue-100 text-blue-700 border-blue-300',
  expired: 'bg-gray-100 text-gray-500 border-gray-300',
};

export const HSSE_RATING_LABELS: Record<HSSERating, string> = {
  A: 'Xuất sắc (A)',
  B: 'Tốt (B)',
  C: 'Đạt (C)',
  D: 'Có điều kiện (D)',
  F: 'Không đạt (F)',
};
export const HSSE_RATING_COLORS: Record<HSSERating, string> = {
  A: 'bg-green-100 text-green-700 border-green-300',
  B: 'bg-blue-100 text-blue-700 border-blue-300',
  C: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  D: 'bg-orange-100 text-orange-700 border-orange-300',
  F: 'bg-red-100 text-red-700 border-red-300',
};
export const HSSE_RATING_BG: Record<HSSERating, string> = {
  A: 'bg-green-500',
  B: 'bg-blue-500',
  C: 'bg-yellow-400',
  D: 'bg-orange-500',
  F: 'bg-red-600',
};

export const DOC_TYPE_LABELS: Record<LegalDocument['docType'], string> = {
  business_license: 'Đăng ký kinh doanh',
  tax_cert: 'Mã số thuế',
  iso_cert: 'Chứng chỉ ISO',
  trade_license: 'Giấy phép ngành nghề',
  safety_cert: 'Chứng nhận AT-VSLĐ',
  env_cert: 'Chứng nhận môi trường',
  insurance: 'Bảo hiểm trách nhiệm',
  other: 'Khác',
};
export const DOC_STATUS_LABELS: Record<DocStatus, string> = {
  valid: 'Còn hiệu lực',
  expiring_soon: 'Sắp hết hạn',
  expired: 'Hết hạn',
  missing: 'Còn thiếu',
};
export const DOC_STATUS_COLORS: Record<DocStatus, string> = {
  valid: 'bg-green-100 text-green-700 border-green-200',
  expiring_soon: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  expired: 'bg-red-100 text-red-700 border-red-200',
  missing: 'bg-gray-100 text-gray-500 border-gray-200',
};

export const ASSESSMENT_TYPE_LABELS: Record<AssessmentType, string> = {
  pre_qualification: 'Tiền đánh giá năng lực',
  periodic: 'Đánh giá định kỳ',
  incident_based: 'Sau sự cố',
  contract_specific: 'Theo hợp đồng',
};
export const ASSESSMENT_RESULT_LABELS: Record<AssessmentResult, string> = {
  pass: 'Đạt yêu cầu',
  conditional: 'Đạt có điều kiện',
  fail: 'Không đạt',
};
export const ASSESSMENT_RESULT_COLORS: Record<AssessmentResult, string> = {
  pass: 'bg-green-100 text-green-700 border-green-200',
  conditional: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  fail: 'bg-red-100 text-red-700 border-red-200',
};

export const INCIDENT_SEVERITY_LABELS = {
  minor: 'Nhẹ', moderate: 'Trung bình', major: 'Nghiêm trọng', critical: 'Rất nghiêm trọng',
};
export const INCIDENT_SEVERITY_COLORS = {
  minor: 'bg-green-100 text-green-700', moderate: 'bg-yellow-100 text-yellow-700',
  major: 'bg-orange-100 text-orange-700', critical: 'bg-red-100 text-red-700',
};

// ─── Scoring Criteria Definition ──────────────────────────────────────────────
export const SCORING_CRITERIA = [
  {
    categoryId: 'C1', categoryName: 'Hồ sơ HSSE & Tài liệu', weight: 25, maxScore: 25,
    description: 'Hệ thống tài liệu, chính sách và quy trình HSSE của nhà thầu',
    items: [
      { itemId: 'C1.1', description: 'Chính sách HSSE được ký duyệt bởi lãnh đạo cấp cao', maxScore: 5 },
      { itemId: 'C1.2', description: 'Kế hoạch An toàn Vệ sinh Lao động năm hiện tại', maxScore: 5 },
      { itemId: 'C1.3', description: 'Quy trình ứng phó sự cố & Phòng cháy chữa cháy', maxScore: 5 },
      { itemId: 'C1.4', description: 'Quy trình cấp phát & kiểm soát PPE', maxScore: 5 },
      { itemId: 'C1.5', description: 'Chương trình đào tạo & nhận thức HSSE', maxScore: 5 },
    ],
  },
  {
    categoryId: 'C2', categoryName: 'Nhân lực HSSE', weight: 20, maxScore: 20,
    description: 'Số lượng, chất lượng và kinh nghiệm của đội ngũ cán bộ HSSE',
    items: [
      { itemId: 'C2.1', description: 'Tỷ lệ cán bộ HSSE/tổng NLĐ (≥ 1:50 = đủ)', maxScore: 8 },
      { itemId: 'C2.2', description: 'Trình độ, chứng chỉ hành nghề HSSE của cán bộ', maxScore: 7 },
      { itemId: 'C2.3', description: 'Kinh nghiệm thực tế của đội ngũ HSSE (≥ 5 năm = tốt)', maxScore: 5 },
    ],
  },
  {
    categoryId: 'C3', categoryName: 'Lịch sử An toàn', weight: 25, maxScore: 25,
    description: 'Thống kê sự cố, tai nạn lao động trong 3 năm gần nhất',
    items: [
      { itemId: 'C3.1', description: 'LTIFR – Tần suất tai nạn mất ngày (mục tiêu < 1.0)', maxScore: 10 },
      { itemId: 'C3.2', description: 'Số vụ tai nạn/sự cố nghiêm trọng 3 năm qua', maxScore: 10 },
      { itemId: 'C3.3', description: 'Vi phạm pháp luật AT-VSLĐ / phạt hành chính', maxScore: 5 },
    ],
  },
  {
    categoryId: 'C4', categoryName: 'Hồ sơ Pháp lý & Chứng chỉ', weight: 15, maxScore: 15,
    description: 'Tính đầy đủ và hợp lệ của giấy tờ pháp lý, chứng chỉ',
    items: [
      { itemId: 'C4.1', description: 'Giấy tờ pháp lý đầy đủ, còn hiệu lực (ĐKKD, thuế, bảo hiểm)', maxScore: 8 },
      { itemId: 'C4.2', description: 'Chứng chỉ ISO 45001 / OHSAS 18001 hoặc tương đương', maxScore: 4 },
      { itemId: 'C4.3', description: 'Đăng ký ngành nghề phù hợp phạm vi thi công', maxScore: 3 },
    ],
  },
  {
    categoryId: 'C5', categoryName: 'Kiểm tra Thực địa', weight: 15, maxScore: 15,
    description: 'Kết quả kiểm tra thực tế tại công trường / cơ sở sản xuất',
    items: [
      { itemId: 'C5.1', description: 'Tuân thủ sử dụng PPE của công nhân tại hiện trường', maxScore: 5 },
      { itemId: 'C5.2', description: '5S và vệ sinh môi trường làm việc', maxScore: 5 },
      { itemId: 'C5.3', description: 'Thực hiện đầy đủ biện pháp an toàn theo kế hoạch', maxScore: 5 },
    ],
  },
];

// ─── Score to Rating conversion ───────────────────────────────────────────────
export function scoreToRating(score: number): HSSERating {
  if (score >= 85) return 'A';
  if (score >= 70) return 'B';
  if (score >= 55) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

export function scoreToStatus(score: number): ContractorStatus {
  if (score >= 70) return 'approved';
  if (score >= 55) return 'conditional';
  if (score >= 40) return 'suspended';
  return 'blacklisted';
}

// ─── Sample Contractors Data ───────────────────────────────────────────────────
export const SAMPLE_CONTRACTORS: Contractor[] = [
  // ─── NT-001: Excellent – Rating A ─────────────────────────────────────────
  {
    id: 'NT-001',
    contractorCode: 'NT-001',
    companyName: 'Công ty TNHH Xây dựng & Lắp đặt An Phát',
    shortName: 'An Phát',
    taxCode: '0312345678',
    businessType: 'Công ty TNHH',
    workFields: ['Xây dựng dân dụng & công nghiệp', 'Lắp đặt thiết bị cơ khí', 'Bảo trì & sửa chữa'],
    address: '48 Đường Nguyễn Văn Linh, Phường Tân Thuận Đông',
    province: 'TP. Hồ Chí Minh',
    phone: '028 3812 5678',
    email: 'hsse@anphat.com.vn',
    website: 'www.anphat.com.vn',
    contactPerson: 'Ông Nguyễn Văn Phúc – Giám đốc',
    contactPhone: '0912 345 678',
    contactEmail: 'nguyen.van.phuc@anphat.com.vn',
    registrationDate: '2018-03-10',
    lastReviewDate: '2026-01-15',
    nextReviewDate: '2027-01-15',
    approvedBy: 'Nguyễn Thị Hoa – Trưởng phòng HSSE',
    approvalDate: '2026-01-20',
    status: 'approved',
    hsseRating: 'A',
    hsseScore: 92,
    notes: 'Nhà thầu ưu tiên. Lịch sử thi công tốt, không có sự cố nghiêm trọng trong 5 năm.',
    attachments: ['HoSo_NangLuc_AnPhat_2026.pdf', 'BCTC_2025_AnPhat.pdf'],
    legalDocs: [
      { id: 'LD-001-01', docType: 'business_license', docName: 'Giấy chứng nhận đăng ký kinh doanh', docNumber: 'ĐKKD-0312345678', issueDate: '2018-03-10', issuedBy: 'Sở KH&ĐT TP.HCM', status: 'valid' },
      { id: 'LD-001-02', docType: 'tax_cert', docName: 'Giấy chứng nhận đăng ký thuế', docNumber: 'MST-0312345678', issueDate: '2018-03-15', issuedBy: 'Chi cục Thuế Quận 7', status: 'valid' },
      { id: 'LD-001-03', docType: 'iso_cert', docName: 'Chứng chỉ ISO 45001:2018 – An toàn lao động', docNumber: 'ISO45001-VN-2024-0156', issueDate: '2024-02-01', expiryDate: '2027-02-01', issuedBy: 'Bureau Veritas', status: 'valid', attachmentFile: 'ISO45001_AnPhat_2024.pdf' },
      { id: 'LD-001-04', docType: 'iso_cert', docName: 'Chứng chỉ ISO 14001:2015 – Môi trường', docNumber: 'ISO14001-VN-2024-0089', issueDate: '2024-02-01', expiryDate: '2027-02-01', issuedBy: 'Bureau Veritas', status: 'valid', attachmentFile: 'ISO14001_AnPhat_2024.pdf' },
      { id: 'LD-001-05', docType: 'safety_cert', docName: 'Chứng nhận đủ điều kiện hoạt động xây dựng', docNumber: 'GCN-XD-2024-0234', issueDate: '2024-05-10', expiryDate: '2026-05-10', issuedBy: 'Sở Xây dựng TP.HCM', status: 'expiring_soon', attachmentFile: 'GCNDKXD_AnPhat.pdf' },
      { id: 'LD-001-06', docType: 'insurance', docName: 'Bảo hiểm trách nhiệm nghề nghiệp xây dựng', docNumber: 'BH-TC-2026-0089', issueDate: '2026-01-01', expiryDate: '2026-12-31', issuedBy: 'Bảo Việt', status: 'valid' },
    ],
    hsseProfile: {
      yearsOfExperience: 8,
      totalWorkers: 120,
      hssePersonnelCount: 4,
      hasHSSEPolicy: true,
      hasSafetyPlan: true,
      hasEmergencyPlan: true,
      hasIncidentProc: true,
      hasPPEPolicy: true,
      hasTrainingProgram: true,
      hasEnvironmentPlan: true,
      certifications: ['ISO 45001:2018', 'ISO 14001:2015'],
      previousClients: ['Nhà máy Thép Vina Steel', 'KCN Hiệp Phước', 'Tập đoàn Vingroup'],
      totalManHours: 850000,
      ltifr: 0.24,
      trifr: 0.71,
      ltiCount: 1,
      nearMissCount: 8,
      recordYear: 2025,
    },
    keyPersonnel: [
      { id: 'KP-001-01', name: 'Ông Trần Minh Khoa', role: 'Giám sát HSSE cấp cao', phone: '0901 234 567', email: 'khoa.hsse@anphat.com.vn', certifications: ['Chứng chỉ ATLD hạng 1', 'ISO 45001 Lead Auditor'], experienceYears: 12, isHSSEOfficer: true },
      { id: 'KP-001-02', name: 'Bà Lê Thị Thanh', role: 'Cán bộ HSSE', phone: '0902 345 678', certifications: ['Chứng chỉ ATLD hạng 2', 'Sơ cấp cứu'], experienceYears: 7, isHSSEOfficer: true },
      { id: 'KP-001-03', name: 'Ông Phạm Quốc Hùng', role: 'Chỉ huy trưởng công trường', phone: '0903 456 789', certifications: ['Chứng chỉ ATLD hạng 1', 'Điều hành xây dựng'], experienceYears: 15, isHSSEOfficer: false },
    ],
    assessments: [
      {
        id: 'ASS-001-02', assessmentDate: '2026-01-15', assessmentType: 'periodic',
        assessorName: 'Nguyễn Thị Hoa', assessorOrg: 'Phòng HSSE – Chủ đầu tư',
        totalScore: 92, rating: 'A', result: 'pass',
        nextAssessmentDate: '2027-01-15',
        approvedBy: 'GĐ. Lê Văn Thắng',
        attachments: ['BaoCao_DanhGia_NT001_2026.pdf'],
        categories: [
          { categoryId: 'C1', categoryName: 'Hồ sơ HSSE & Tài liệu', weight: 25, maxScore: 25, actualScore: 24,
            items: [
              { itemId: 'C1.1', description: 'Chính sách HSSE', maxScore: 5, actualScore: 5 },
              { itemId: 'C1.2', description: 'Kế hoạch ATMT', maxScore: 5, actualScore: 5 },
              { itemId: 'C1.3', description: 'Quy trình ứng phó sự cố', maxScore: 5, actualScore: 5 },
              { itemId: 'C1.4', description: 'Quy trình PPE', maxScore: 5, actualScore: 4, finding: 'Chưa cập nhật PPE list theo vị trí mới' },
              { itemId: 'C1.5', description: 'Chương trình đào tạo', maxScore: 5, actualScore: 5 },
            ],
          },
          { categoryId: 'C2', categoryName: 'Nhân lực HSSE', weight: 20, maxScore: 20, actualScore: 20,
            items: [
              { itemId: 'C2.1', description: 'Tỷ lệ cán bộ HSSE/NLĐ', maxScore: 8, actualScore: 8 },
              { itemId: 'C2.2', description: 'Trình độ, chứng chỉ HSSE', maxScore: 7, actualScore: 7 },
              { itemId: 'C2.3', description: 'Kinh nghiệm thực tế', maxScore: 5, actualScore: 5 },
            ],
          },
          { categoryId: 'C3', categoryName: 'Lịch sử An toàn', weight: 25, maxScore: 25, actualScore: 23,
            items: [
              { itemId: 'C3.1', description: 'LTIFR', maxScore: 10, actualScore: 9, finding: 'LTIFR = 0.24 (rất tốt, dưới mục tiêu 1.0)' },
              { itemId: 'C3.2', description: 'Số sự cố nghiêm trọng', maxScore: 10, actualScore: 10 },
              { itemId: 'C3.3', description: 'Vi phạm pháp luật', maxScore: 5, actualScore: 4, finding: 'Có 1 cảnh cáo nhỏ về PPE năm 2024' },
            ],
          },
          { categoryId: 'C4', categoryName: 'Hồ sơ Pháp lý & Chứng chỉ', weight: 15, maxScore: 15, actualScore: 14,
            items: [
              { itemId: 'C4.1', description: 'Giấy tờ pháp lý', maxScore: 8, actualScore: 7, finding: 'Chứng nhận hoạt động XD sắp hết hạn (05/2026)' },
              { itemId: 'C4.2', description: 'Chứng chỉ ISO', maxScore: 4, actualScore: 4 },
              { itemId: 'C4.3', description: 'Đăng ký ngành nghề', maxScore: 3, actualScore: 3 },
            ],
          },
          { categoryId: 'C5', categoryName: 'Kiểm tra Thực địa', weight: 15, maxScore: 15, actualScore: 11,
            items: [
              { itemId: 'C5.1', description: 'Tuân thủ PPE', maxScore: 5, actualScore: 4, finding: 'Phát hiện 2/35 công nhân không đeo mặt nạ đúng cách' },
              { itemId: 'C5.2', description: '5S và vệ sinh', maxScore: 5, actualScore: 4 },
              { itemId: 'C5.3', description: 'Biện pháp an toàn', maxScore: 5, actualScore: 3, finding: 'Chưa lắp đặt đầy đủ rào chắn cạnh pit nguy hiểm' },
            ],
          },
        ],
        findings: ['Chứng nhận hoạt động XD hết hạn 05/2026 – cần gia hạn sớm', '2 công nhân không đeo mặt nạ đúng cách', 'Thiếu rào chắn tại 1 pit nguy hiểm'],
        recommendations: ['Gia hạn Chứng nhận hoạt động XD trước 30/04/2026', 'Tổ chức nhắc nhở + training PPE cho công nhân hiện trường', 'Bổ sung rào chắn cứng tại pit nguy hiểm trong vòng 3 ngày'],
      },
    ],
    contracts: [
      { id: 'CT-001-01', contractCode: 'HĐ-2025-XD-045', contractName: 'Xây dựng nhà kho nguyên liệu số 2', startDate: '2025-08-01', endDate: '2026-03-31', value: 4_800_000_000, status: 'completed', workArea: 'Khu vực kho bãi phía Nam', projectManager: 'Ông Lê Văn Thắng', hsseRequirements: ['Kế hoạch ATMT riêng', 'Họp HSSE hàng tuần', 'Giám sát HSSE tại công trường'] },
      { id: 'CT-001-02', contractCode: 'HĐ-2026-LĐ-012', contractName: 'Lắp đặt dây chuyền đóng gói tự động', startDate: '2026-04-01', endDate: '2026-09-30', value: 2_200_000_000, status: 'active', workArea: 'Phân xưởng SX A', projectManager: 'Ông Trần Quốc Bảo', hsseRequirements: ['PTW bắt buộc', 'Kế hoạch kiểm soát rủi ro', 'Giám sát mỗi ngày'] },
    ],
    incidents: [],
    personnelTraining: [
      {
        personnelId: 'KP-001-01',
        name: 'Ông Trần Minh Khoa',
        role: 'Giám sát HSSE cấp cao',
        certs: [
          { courseName: 'Chứng chỉ ATLD hạng 1', certNumber: 'AT1-2024-0123', completionDate: '2024-03-15', expiryDate: '2027-03-15', status: 'valid' },
          { courseName: 'ISO 45001 Lead Auditor', certNumber: 'LA-ISO-2023-0089', completionDate: '2023-08-20', expiryDate: '2026-08-20', status: 'valid' },
          { courseName: 'Sơ cấp cứu & PCCC', completionDate: '2025-01-10', expiryDate: '2027-01-10', status: 'valid' },
          { courseName: 'Làm việc trên cao', completionDate: '2024-11-05', expiryDate: '2026-11-05', status: 'valid' },
          { courseName: 'Điện an toàn – LOTO', completionDate: '2024-06-20', expiryDate: '2026-06-20', status: 'expiring_soon' },
        ],
      },
      {
        personnelId: 'KP-001-02',
        name: 'Bà Lê Thị Thanh',
        role: 'Cán bộ HSSE',
        certs: [
          { courseName: 'Chứng chỉ ATLD hạng 2', certNumber: 'AT2-2025-0234', completionDate: '2025-02-14', expiryDate: '2028-02-14', status: 'valid' },
          { courseName: 'Sơ cấp cứu & PCCC', completionDate: '2024-12-01', expiryDate: '2026-12-01', status: 'valid' },
          { courseName: 'Làm việc trên cao', status: 'missing' },
        ],
      },
      {
        personnelId: 'KP-001-03',
        name: 'Ông Phạm Quốc Hùng',
        role: 'Chỉ huy trưởng công trường',
        certs: [
          { courseName: 'Chứng chỉ ATLD hạng 1', certNumber: 'AT1-2023-0456', completionDate: '2023-05-20', expiryDate: '2026-05-20', status: 'expiring_soon' },
          { courseName: 'Điều hành thi công xây dựng', completionDate: '2024-08-15', expiryDate: '2027-08-15', status: 'valid' },
          { courseName: 'Sơ cấp cứu', completionDate: '2025-03-10', expiryDate: '2027-03-10', status: 'valid' },
          { courseName: 'Nâng hạ – Cẩu, bản lề', status: 'missing' },
        ],
      },
    ],
    workPermits: [
      {
        permitCode: 'GPLV-2026-XD-045',
        workType: 'Lắp đặt dây chuyền đóng gói tự động',
        workArea: 'Phân xưởng SX A',
        issuedDate: '2026-04-01',
        expiryDate: '2026-09-30',
        status: 'active',
        involvedPersonnel: ['Ông Phạm Quốc Hùng', 'Ông Trần Minh Khoa', '+ 8 thợ lắp đặt'],
        heldCerts: ['Chứng chỉ ATLD hạng 1', 'Điều hành thi công', 'ISO 45001', 'Bảo hiểm trách nhiệm nghề nghiệp'],
        missingCerts: ['Chứng chỉ nâng hạ – Cẩu (cần bổ sung trước 01/07/2026)'],
      },
    ],
  },

  // ─── NT-002: Good – Rating B ──────────────────────────────────────────────
  {
    id: 'NT-002',
    contractorCode: 'NT-002',
    companyName: 'Công ty CP Cơ điện Miền Nam',
    shortName: 'Cơ điện MN',
    taxCode: '0309876543',
    businessType: 'Công ty Cổ phần',
    workFields: ['Thi công điện công nghiệp', 'Lắp đặt hệ thống MEP', 'Bảo trì thiết bị điện'],
    address: '210 Đường Lê Văn Việt, Phường Tăng Nhơn Phú A',
    province: 'TP. Hồ Chí Minh',
    phone: '028 3720 9876',
    email: 'info@codienmienknam.vn',
    contactPerson: 'Bà Trần Thị Lan – Phó GĐ kỹ thuật',
    contactPhone: '0908 765 432',
    registrationDate: '2015-06-20',
    lastReviewDate: '2025-10-10',
    nextReviewDate: '2026-10-10',
    approvedBy: 'Nguyễn Thị Hoa – Trưởng phòng HSSE',
    approvalDate: '2025-10-20',
    status: 'approved',
    hsseRating: 'B',
    hsseScore: 78,
    attachments: ['HoSo_NangLuc_CoDienMN_2025.pdf'],
    legalDocs: [
      { id: 'LD-002-01', docType: 'business_license', docName: 'Giấy ĐKKD', docNumber: 'ĐKKD-0309876543', issueDate: '2015-06-20', issuedBy: 'Sở KH&ĐT TP.HCM', status: 'valid' },
      { id: 'LD-002-02', docType: 'trade_license', docName: 'Chứng chỉ hoạt động xây dựng hạng 2', docNumber: 'CCXD-2-2024-0089', issueDate: '2024-06-01', expiryDate: '2027-06-01', issuedBy: 'Bộ Xây dựng', status: 'valid' },
      { id: 'LD-002-03', docType: 'safety_cert', docName: 'Chứng nhận huấn luyện ATLD', docNumber: 'AT-2025-HCM-0234', issueDate: '2025-01-15', expiryDate: '2026-07-15', issuedBy: 'Trung tâm ATLD TP.HCM', status: 'expiring_soon' },
      { id: 'LD-002-04', docType: 'insurance', docName: 'Bảo hiểm TNLĐ công nhân', docNumber: 'BH-TNLD-2026-0456', issueDate: '2026-01-01', expiryDate: '2026-12-31', issuedBy: 'PVI Insurance', status: 'valid' },
    ],
    hsseProfile: {
      yearsOfExperience: 11,
      totalWorkers: 75,
      hssePersonnelCount: 2,
      hasHSSEPolicy: true,
      hasSafetyPlan: true,
      hasEmergencyPlan: true,
      hasIncidentProc: true,
      hasPPEPolicy: true,
      hasTrainingProgram: true,
      hasEnvironmentPlan: false,
      certifications: ['OHSAS 18001:2007'],
      previousClients: ['Nhà máy Bia Sài Gòn', 'Khu CN Amata Biên Hòa'],
      totalManHours: 420000,
      ltifr: 0.48,
      trifr: 1.2,
      ltiCount: 1,
      nearMissCount: 5,
      recordYear: 2025,
    },
    keyPersonnel: [
      { id: 'KP-002-01', name: 'Ông Nguyễn Hữu Tài', role: 'Cán bộ HSSE kiêm nhiệm', phone: '0911 222 333', certifications: ['Chứng chỉ ATLD hạng 2'], experienceYears: 6, isHSSEOfficer: true },
      { id: 'KP-002-02', name: 'Ông Phan Văn Dũng', role: 'Kỹ sư điện chính', phone: '0922 333 444', certifications: ['Chứng chỉ Điện lực hạng 1'], experienceYears: 9, isHSSEOfficer: false },
    ],
    assessments: [
      {
        id: 'ASS-002-01', assessmentDate: '2025-10-10', assessmentType: 'periodic',
        assessorName: 'Lê Đức Anh', assessorOrg: 'Phòng HSSE – Chủ đầu tư',
        totalScore: 78, rating: 'B', result: 'pass',
        nextAssessmentDate: '2026-10-10',
        categories: [
          { categoryId: 'C1', categoryName: 'Hồ sơ HSSE & Tài liệu', weight: 25, maxScore: 25, actualScore: 20,
            items: [
              { itemId: 'C1.1', description: 'Chính sách HSSE', maxScore: 5, actualScore: 5 },
              { itemId: 'C1.2', description: 'Kế hoạch ATMT', maxScore: 5, actualScore: 4 },
              { itemId: 'C1.3', description: 'Quy trình ứng phó sự cố', maxScore: 5, actualScore: 4 },
              { itemId: 'C1.4', description: 'Quy trình PPE', maxScore: 5, actualScore: 4 },
              { itemId: 'C1.5', description: 'Chương trình đào tạo', maxScore: 5, actualScore: 3, finding: 'Chưa có lịch đào tạo cụ thể cho năm 2026' },
            ],
          },
          { categoryId: 'C2', categoryName: 'Nhân lực HSSE', weight: 20, maxScore: 20, actualScore: 14,
            items: [
              { itemId: 'C2.1', description: 'Tỷ lệ cán bộ HSSE/NLĐ', maxScore: 8, actualScore: 5, finding: '1 cán bộ HSSE cho 75 NLĐ (thiếu)' },
              { itemId: 'C2.2', description: 'Trình độ, chứng chỉ HSSE', maxScore: 7, actualScore: 5 },
              { itemId: 'C2.3', description: 'Kinh nghiệm thực tế', maxScore: 5, actualScore: 4 },
            ],
          },
          { categoryId: 'C3', categoryName: 'Lịch sử An toàn', weight: 25, maxScore: 25, actualScore: 20,
            items: [
              { itemId: 'C3.1', description: 'LTIFR', maxScore: 10, actualScore: 8, finding: 'LTIFR = 0.48' },
              { itemId: 'C3.2', description: 'Số sự cố nghiêm trọng', maxScore: 10, actualScore: 8, finding: '1 tai nạn nhẹ năm 2024 (bong gân)' },
              { itemId: 'C3.3', description: 'Vi phạm pháp luật', maxScore: 5, actualScore: 4 },
            ],
          },
          { categoryId: 'C4', categoryName: 'Hồ sơ Pháp lý & Chứng chỉ', weight: 15, maxScore: 15, actualScore: 12,
            items: [
              { itemId: 'C4.1', description: 'Giấy tờ pháp lý', maxScore: 8, actualScore: 7 },
              { itemId: 'C4.2', description: 'Chứng chỉ ISO', maxScore: 4, actualScore: 3, finding: 'Chỉ có OHSAS 18001:2007 (cũ), chưa chuyển đổi sang ISO 45001' },
              { itemId: 'C4.3', description: 'Đăng ký ngành nghề', maxScore: 3, actualScore: 2 },
            ],
          },
          { categoryId: 'C5', categoryName: 'Kiểm tra Thực địa', weight: 15, maxScore: 15, actualScore: 12,
            items: [
              { itemId: 'C5.1', description: 'Tuân thủ PPE', maxScore: 5, actualScore: 4 },
              { itemId: 'C5.2', description: '5S và vệ sinh', maxScore: 5, actualScore: 4 },
              { itemId: 'C5.3', description: 'Biện pháp an toàn', maxScore: 5, actualScore: 4 },
            ],
          },
        ],
        findings: ['Thiếu 1 cán bộ HSSE – tỷ lệ 1:75 chưa đạt', 'Chứng chỉ huấn luyện ATLD sắp hết hạn 07/2026', 'Chưa có kế hoạch môi trường'],
        recommendations: ['Tuyển thêm 1 cán bộ HSSE trước khi ký hợp đồng lớn tiếp theo', 'Gia hạn chứng chỉ huấn luyện ATLD trước 30/06/2026', 'Xây dựng kế hoạch quản lý môi trường'],
      },
    ],
    contracts: [
      { id: 'CT-002-01', contractCode: 'HĐ-2026-ĐN-008', contractName: 'Bảo trì hệ thống điện nhà xưởng Q1/2026', startDate: '2026-01-05', endDate: '2026-03-31', value: 380_000_000, status: 'completed', workArea: 'Toàn bộ nhà máy', projectManager: 'Bà Lê Thị Hằng' },
      { id: 'CT-002-02', contractCode: 'HĐ-2026-ĐN-022', contractName: 'Lắp đặt hệ thống điện phân xưởng mới', startDate: '2026-05-01', endDate: '2026-10-31', value: 1_450_000_000, status: 'planned', workArea: 'Phân xưởng SX B mở rộng', projectManager: 'Bà Lê Thị Hằng' },
    ],
    incidents: [
      {
        id: 'INC-002-01', date: '2024-08-15',
        description: 'Công nhân bị bong gân cổ tay khi tháo lắp tủ điện do không dùng đúng dụng cụ',
        severity: 'minor', status: 'closed',
        injuredPersonnel: [
          { name: 'Ông Trần Văn Hải', role: 'Thợ điện', injuryDescription: 'Bong gân cổ tay phải, điều trị ngoại trú', daysOff: 3 },
        ],
      },
    ],
    personnelTraining: [
      {
        personnelId: 'KP-002-01',
        name: 'Ông Nguyễn Hữu Tài',
        role: 'Cán bộ HSSE kiêm nhiệm',
        certs: [
          { courseName: 'Chứng chỉ ATLD hạng 2', completionDate: '2024-06-01', expiryDate: '2027-06-01', status: 'valid' },
          { courseName: 'Điện an toàn – Cách ly LOTO', completionDate: '2024-09-15', expiryDate: '2026-09-15', status: 'valid' },
          { courseName: 'Sơ cấp cứu', completionDate: '2025-01-20', expiryDate: '2027-01-20', status: 'valid' },
          { courseName: 'ISO 45001 Internal Auditor', status: 'missing' },
        ],
      },
      {
        personnelId: 'KP-002-02',
        name: 'Ông Phan Văn Dũng',
        role: 'Kỹ sư điện chính',
        certs: [
          { courseName: 'Chứng chỉ Điện lực hạng 1', certNumber: 'DL1-2023-0567', completionDate: '2023-07-10', expiryDate: '2026-07-10', status: 'expiring_soon' },
          { courseName: 'Điện an toàn – Cách ly LOTO', completionDate: '2024-03-20', expiryDate: '2026-03-20', status: 'expired' },
          { courseName: 'Sơ cấp cứu', completionDate: '2024-01-15', expiryDate: '2026-01-15', status: 'expired' },
          { courseName: 'Làm việc trong không gian hạn chế', status: 'missing' },
        ],
      },
    ],
    workPermits: [
      {
        permitCode: 'GPLV-2026-ĐN-022',
        workType: 'Lắp đặt hệ thống điện – làm việc điện cao thế',
        workArea: 'Phân xưởng SX B mở rộng',
        issuedDate: '2026-05-01',
        expiryDate: '2026-10-31',
        status: 'active',
        involvedPersonnel: ['Ông Phan Văn Dũng', 'Ông Nguyễn Hữu Tài', '+ 6 thợ điện'],
        heldCerts: ['Chứng chỉ Điện lực hạng 1', 'Chứng chỉ ATLD hạng 2', 'Bảo hiểm TNLĐ'],
        missingCerts: ['LOTO hết hạn (Phan Văn Dũng – cần gia hạn ngay)', 'Sơ cấp cứu hết hạn (Phan Văn Dũng)', 'Không gian hạn chế (cần cho hố kỹ thuật)'],
      },
    ],
  },

  // ─── NT-003: Satisfactory – Rating C (Conditional) ───────────────────────
  {
    id: 'NT-003',
    contractorCode: 'NT-003',
    companyName: 'Công ty TNHH Bảo dưỡng Công nghiệp Đông Sài Gòn',
    shortName: 'BĐ Đông SG',
    taxCode: '0311122334',
    businessType: 'Công ty TNHH',
    workFields: ['Bảo dưỡng thiết bị công nghiệp', 'Vệ sinh công nghiệp', 'Xử lý chất thải'],
    address: '15 Đường Võ Thị Sáu, KCN Biên Hòa 2',
    province: 'Đồng Nai',
    phone: '0251 3887 456',
    email: 'contact@bddongsaigon.vn',
    contactPerson: 'Ông Lê Quang Bình – GĐ điều hành',
    contactPhone: '0935 111 222',
    registrationDate: '2019-11-05',
    lastReviewDate: '2025-07-20',
    nextReviewDate: '2026-07-20',
    approvedBy: 'Lê Đức Anh – Chuyên viên HSSE',
    approvalDate: '2025-08-01',
    status: 'conditional',
    hsseRating: 'C',
    hsseScore: 62,
    notes: 'Được duyệt có điều kiện – Phải cải thiện tài liệu HSSE và bổ sung cán bộ HSSE trước khi nhận hợp đồng mới.',
    attachments: ['HoSo_NangLuc_BDDSG_2025.pdf'],
    legalDocs: [
      { id: 'LD-003-01', docType: 'business_license', docName: 'Giấy ĐKKD', docNumber: 'ĐKKD-0311122334', issueDate: '2019-11-05', issuedBy: 'Sở KH&ĐT Đồng Nai', status: 'valid' },
      { id: 'LD-003-02', docType: 'trade_license', docName: 'Chứng chỉ năng lực hạng 3', docNumber: 'CCNL-3-2023-0456', issueDate: '2023-09-01', expiryDate: '2026-09-01', issuedBy: 'Sở Xây dựng Đồng Nai', status: 'valid' },
      { id: 'LD-003-03', docType: 'safety_cert', docName: 'Chứng nhận huấn luyện ATLD', docNumber: 'AT-2024-DN-0567', issueDate: '2024-02-10', expiryDate: '2025-02-10', issuedBy: 'Trung tâm ATLD Đồng Nai', status: 'expired', attachmentFile: '' },
      { id: 'LD-003-04', docType: 'insurance', docName: 'Bảo hiểm tai nạn lao động', docNumber: 'BH-2025-0678', issueDate: '2025-06-01', expiryDate: '2026-05-31', issuedBy: 'Bảo Minh', status: 'expiring_soon' },
    ],
    hsseProfile: {
      yearsOfExperience: 6,
      totalWorkers: 45,
      hssePersonnelCount: 1,
      hasHSSEPolicy: true,
      hasSafetyPlan: false,
      hasEmergencyPlan: false,
      hasIncidentProc: true,
      hasPPEPolicy: true,
      hasTrainingProgram: false,
      hasEnvironmentPlan: false,
      certifications: [],
      previousClients: ['KCN Long Thành', 'Nhà máy Cao su Phước Hòa'],
      totalManHours: 180000,
      ltifr: 1.11,
      trifr: 2.78,
      ltiCount: 1,
      nearMissCount: 2,
      recordYear: 2025,
    },
    keyPersonnel: [
      { id: 'KP-003-01', name: 'Ông Võ Thành Nhân', role: 'Cán bộ HSSE kiêm nhiệm', phone: '0944 555 666', certifications: ['Chứng chỉ ATLD hạng 3'], experienceYears: 3, isHSSEOfficer: true },
    ],
    assessments: [
      {
        id: 'ASS-003-01', assessmentDate: '2025-07-20', assessmentType: 'pre_qualification',
        assessorName: 'Lê Đức Anh', assessorOrg: 'Phòng HSSE – Chủ đầu tư',
        totalScore: 62, rating: 'C', result: 'conditional',
        nextAssessmentDate: '2026-01-20',
        categories: [
          { categoryId: 'C1', categoryName: 'Hồ sơ HSSE & Tài liệu', weight: 25, maxScore: 25, actualScore: 14,
            items: [
              { itemId: 'C1.1', description: 'Chính sách HSSE', maxScore: 5, actualScore: 4 },
              { itemId: 'C1.2', description: 'Kế hoạch ATMT', maxScore: 5, actualScore: 2, finding: 'Chưa có kế hoạch ATMT năm 2025' },
              { itemId: 'C1.3', description: 'Quy trình ứng phó sự cố', maxScore: 5, actualScore: 3, finding: 'Có quy trình nhưng chưa được thực tập' },
              { itemId: 'C1.4', description: 'Quy trình PPE', maxScore: 5, actualScore: 3 },
              { itemId: 'C1.5', description: 'Chương trình đào tạo', maxScore: 5, actualScore: 2, finding: 'Chưa có chương trình đào tạo HSSE hệ thống' },
            ],
          },
          { categoryId: 'C2', categoryName: 'Nhân lực HSSE', weight: 20, maxScore: 20, actualScore: 10,
            items: [
              { itemId: 'C2.1', description: 'Tỷ lệ cán bộ HSSE/NLĐ', maxScore: 8, actualScore: 4, finding: '1 cán bộ cho 45 NLĐ, kiêm nhiệm' },
              { itemId: 'C2.2', description: 'Trình độ, chứng chỉ HSSE', maxScore: 7, actualScore: 3, finding: 'Chứng chỉ ATLD hạng 3 – thấp, chưa đủ tầm' },
              { itemId: 'C2.3', description: 'Kinh nghiệm thực tế', maxScore: 5, actualScore: 3 },
            ],
          },
          { categoryId: 'C3', categoryName: 'Lịch sử An toàn', weight: 25, maxScore: 25, actualScore: 16,
            items: [
              { itemId: 'C3.1', description: 'LTIFR', maxScore: 10, actualScore: 6, finding: 'LTIFR = 1.11 (vượt mục tiêu 1.0)' },
              { itemId: 'C3.2', description: 'Số sự cố nghiêm trọng', maxScore: 10, actualScore: 7, finding: '1 TNLĐ nhẹ + 1 sự cố ngã từ thang năm 2024' },
              { itemId: 'C3.3', description: 'Vi phạm pháp luật', maxScore: 5, actualScore: 3 },
            ],
          },
          { categoryId: 'C4', categoryName: 'Hồ sơ Pháp lý & Chứng chỉ', weight: 15, maxScore: 15, actualScore: 12,
            items: [
              { itemId: 'C4.1', description: 'Giấy tờ pháp lý', maxScore: 8, actualScore: 6, finding: 'Chứng nhận ATLD hết hạn từ 02/2025' },
              { itemId: 'C4.2', description: 'Chứng chỉ ISO', maxScore: 4, actualScore: 2, finding: 'Không có ISO 45001' },
              { itemId: 'C4.3', description: 'Đăng ký ngành nghề', maxScore: 3, actualScore: 4 },
            ],
          },
          { categoryId: 'C5', categoryName: 'Kiểm tra Thực địa', weight: 15, maxScore: 15, actualScore: 10,
            items: [
              { itemId: 'C5.1', description: 'Tuân thủ PPE', maxScore: 5, actualScore: 3, finding: '4/15 công nhân không đeo PPE khi kiểm tra' },
              { itemId: 'C5.2', description: '5S và vệ sinh', maxScore: 5, actualScore: 4 },
              { itemId: 'C5.3', description: 'Biện pháp an toàn', maxScore: 5, actualScore: 3 },
            ],
          },
        ],
        findings: ['Chứng nhận ATLD hết hạn từ 02/2025 – cần gia hạn ngay', 'Thiếu kế hoạch ATMT và chương trình đào tạo HSSE', 'LTIFR = 1.11 vượt ngưỡng yêu cầu (<1.0)', '4/15 công nhân không đeo PPE khi kiểm tra'],
        recommendations: ['Gia hạn chứng nhận ATLD trong vòng 30 ngày', 'Xây dựng và nộp Kế hoạch ATMT năm 2025 trong 45 ngày', 'Lên kế hoạch giảm LTIFR xuống dưới 1.0 vào cuối năm 2025', 'Bắt buộc đào tạo PPE lại cho toàn bộ công nhân trước khi thi công tiếp'],
      },
    ],
    contracts: [
      { id: 'CT-003-01', contractCode: 'HĐ-2025-BD-034', contractName: 'Vệ sinh công nghiệp phân xưởng Q3/2025', startDate: '2025-07-01', endDate: '2025-09-30', value: 95_000_000, status: 'completed', workArea: 'Phân xưởng SX A & B', projectManager: 'Bà Nguyễn Thị Thủy' },
    ],
    incidents: [
      {
        id: 'INC-003-01', date: '2024-05-22',
        description: 'Công nhân ngã từ thang di động khi vệ sinh trần nhà xưởng, gãy cổ tay trái',
        severity: 'moderate', status: 'closed',
        penalty: 'Phạt cảnh cáo, đình chỉ thi công 3 ngày để điều tra',
        injuredPersonnel: [
          { name: 'Ông Nguyễn Văn Minh', role: 'Công nhân vệ sinh', injuryDescription: 'Gãy xương cổ tay trái, phẫu thuật và bó bột 6 tuần', daysOff: 42, hospitalTreatment: true },
        ],
      },
    ],
    personnelTraining: [
      {
        personnelId: 'KP-003-01',
        name: 'Ông Võ Thành Nhân',
        role: 'Cán bộ HSSE kiêm nhiệm',
        certs: [
          { courseName: 'Chứng chỉ ATLD hạng 3', completionDate: '2023-04-01', expiryDate: '2026-04-01', status: 'expiring_soon' },
          { courseName: 'Làm việc trên cao', completionDate: '2022-08-10', expiryDate: '2024-08-10', status: 'expired' },
          { courseName: 'Sơ cấp cứu', completionDate: '2025-02-15', expiryDate: '2027-02-15', status: 'valid' },
          { courseName: 'Hóa chất nguy hại (HAZMAT)', status: 'missing' },
          { courseName: 'Nâng hạ – Thang, sàn di động', status: 'missing' },
        ],
      },
    ],
    workPermits: [
      {
        permitCode: 'GPLV-2025-BD-034',
        workType: 'Vệ sinh công nghiệp – làm việc trên cao',
        workArea: 'Phân xưởng SX A & B',
        issuedDate: '2025-07-01',
        expiryDate: '2025-09-30',
        status: 'expired',
        involvedPersonnel: ['Ông Võ Thành Nhân', '+ 5 công nhân vệ sinh'],
        heldCerts: ['Chứng chỉ ATLD hạng 3', 'Bảo hiểm tai nạn'],
        missingCerts: ['Làm việc trên cao (hết hạn 08/2024 – chưa gia hạn)', 'Hóa chất nguy hại (cần cho dung môi tẩy rửa)', 'Không gian hạn chế (cần cho hố kỹ thuật)'],
      },
    ],
  },

  // ─── NT-004: Suspended – Rating D ────────────────────────────────────────
  {
    id: 'NT-004',
    contractorCode: 'NT-004',
    companyName: 'Công ty TNHH Vệ sinh Công nghiệp Sạch',
    shortName: 'Vệ sinh Sạch',
    taxCode: '0318887766',
    businessType: 'Công ty TNHH',
    workFields: ['Vệ sinh công nghiệp', 'Thu gom rác thải'],
    address: '78 Đường Nguyễn Thị Định, Phường Cát Lái',
    province: 'TP. Hồ Chí Minh',
    phone: '028 3740 5566',
    email: 'admin@vesinh-sach.vn',
    contactPerson: 'Ông Trần Văn Bảo – GĐ',
    contactPhone: '0978 556 677',
    registrationDate: '2021-04-15',
    lastReviewDate: '2025-12-01',
    nextReviewDate: '2026-06-01',
    approvedBy: 'Lê Đức Anh – Chuyên viên HSSE',
    approvalDate: '2025-12-10',
    status: 'suspended',
    hsseRating: 'D',
    hsseScore: 45,
    suspensionReason: 'Vi phạm quy định PPE nhiều lần. Lịch sử 2 sự cố trong 12 tháng qua. Cần cải thiện trước khi được ký hợp đồng mới.',
    notes: 'Đang trong thời gian cải thiện theo yêu cầu. Tái đánh giá dự kiến 01/06/2026.',
    attachments: [],
    legalDocs: [
      { id: 'LD-004-01', docType: 'business_license', docName: 'Giấy ĐKKD', docNumber: 'ĐKKD-0318887766', issueDate: '2021-04-15', issuedBy: 'Sở KH&ĐT TP.HCM', status: 'valid' },
      { id: 'LD-004-02', docType: 'safety_cert', docName: 'Chứng nhận huấn luyện ATLD', docNumber: 'AT-2023-HCM-0789', issueDate: '2023-06-01', expiryDate: '2024-06-01', issuedBy: 'TT ATLD TP.HCM', status: 'expired' },
      { id: 'LD-004-03', docType: 'insurance', docName: 'Bảo hiểm TNLĐ', docNumber: 'BH-2025-1234', issueDate: '2025-07-01', expiryDate: '2026-06-30', issuedBy: 'PTI', status: 'valid' },
    ],
    hsseProfile: {
      yearsOfExperience: 4,
      totalWorkers: 30,
      hssePersonnelCount: 0,
      hasHSSEPolicy: false,
      hasSafetyPlan: false,
      hasEmergencyPlan: false,
      hasIncidentProc: false,
      hasPPEPolicy: true,
      hasTrainingProgram: false,
      hasEnvironmentPlan: false,
      certifications: [],
      previousClients: ['Một số doanh nghiệp nhỏ trong KCN'],
      totalManHours: 62000,
      ltifr: 3.23,
      trifr: 6.45,
      ltiCount: 2,
      nearMissCount: 1,
      recordYear: 2025,
    },
    keyPersonnel: [
      { id: 'KP-004-01', name: 'Ông Trần Văn Bảo', role: 'Giám đốc kiêm phụ trách HSSE', phone: '0978 556 677', certifications: [], experienceYears: 1, isHSSEOfficer: false },
    ],
    assessments: [
      {
        id: 'ASS-004-01', assessmentDate: '2025-12-01', assessmentType: 'incident_based',
        assessorName: 'Nguyễn Thị Hoa', assessorOrg: 'Phòng HSSE – Chủ đầu tư',
        totalScore: 45, rating: 'D', result: 'conditional',
        nextAssessmentDate: '2026-06-01',
        categories: [
          { categoryId: 'C1', categoryName: 'Hồ sơ HSSE & Tài liệu', weight: 25, maxScore: 25, actualScore: 8,
            items: [
              { itemId: 'C1.1', description: 'Chính sách HSSE', maxScore: 5, actualScore: 1, finding: 'Không có chính sách HSSE chính thức' },
              { itemId: 'C1.2', description: 'Kế hoạch ATMT', maxScore: 5, actualScore: 1, finding: 'Không có kế hoạch ATMT' },
              { itemId: 'C1.3', description: 'Quy trình ứng phó sự cố', maxScore: 5, actualScore: 2 },
              { itemId: 'C1.4', description: 'Quy trình PPE', maxScore: 5, actualScore: 3 },
              { itemId: 'C1.5', description: 'Chương trình đào tạo', maxScore: 5, actualScore: 1, finding: 'Không có' },
            ],
          },
          { categoryId: 'C2', categoryName: 'Nhân lực HSSE', weight: 20, maxScore: 20, actualScore: 4,
            items: [
              { itemId: 'C2.1', description: 'Tỷ lệ cán bộ HSSE/NLĐ', maxScore: 8, actualScore: 0, finding: 'Không có cán bộ HSSE chuyên trách' },
              { itemId: 'C2.2', description: 'Trình độ, chứng chỉ HSSE', maxScore: 7, actualScore: 1 },
              { itemId: 'C2.3', description: 'Kinh nghiệm thực tế', maxScore: 5, actualScore: 3 },
            ],
          },
          { categoryId: 'C3', categoryName: 'Lịch sử An toàn', weight: 25, maxScore: 25, actualScore: 10,
            items: [
              { itemId: 'C3.1', description: 'LTIFR', maxScore: 10, actualScore: 2, finding: 'LTIFR = 3.23 – Rất cao' },
              { itemId: 'C3.2', description: 'Số sự cố nghiêm trọng', maxScore: 10, actualScore: 3, finding: '2 TNLĐ trong 12 tháng' },
              { itemId: 'C3.3', description: 'Vi phạm pháp luật', maxScore: 5, actualScore: 5 },
            ],
          },
          { categoryId: 'C4', categoryName: 'Hồ sơ Pháp lý & Chứng chỉ', weight: 15, maxScore: 15, actualScore: 11,
            items: [
              { itemId: 'C4.1', description: 'Giấy tờ pháp lý', maxScore: 8, actualScore: 5, finding: 'Chứng nhận ATLD hết hạn' },
              { itemId: 'C4.2', description: 'Chứng chỉ ISO', maxScore: 4, actualScore: 0 },
              { itemId: 'C4.3', description: 'Đăng ký ngành nghề', maxScore: 3, actualScore: 6 },
            ],
          },
          { categoryId: 'C5', categoryName: 'Kiểm tra Thực địa', weight: 15, maxScore: 15, actualScore: 12,
            items: [
              { itemId: 'C5.1', description: 'Tuân thủ PPE', maxScore: 5, actualScore: 2, finding: '6/10 công nhân không đeo PPE đúng cách' },
              { itemId: 'C5.2', description: '5S và vệ sinh', maxScore: 5, actualScore: 4 },
              { itemId: 'C5.3', description: 'Biện pháp an toàn', maxScore: 5, actualScore: 6 },
            ],
          },
        ],
        findings: ['Không có cán bộ HSSE chuyên trách', 'Thiếu hoàn toàn hệ thống tài liệu HSSE', 'LTIFR = 3.23 – Vượt 3 lần ngưỡng yêu cầu', '2 TNLĐ trong 12 tháng', '60% công nhân không tuân thủ PPE'],
        recommendations: ['Bắt buộc tuyển 1 cán bộ HSSE chuyên trách trước khi nhận HĐ mới', 'Xây dựng đầy đủ hệ thống tài liệu HSSE trong 60 ngày', 'Gia hạn chứng nhận ATLD ngay lập tức', 'Đào tạo lại toàn bộ NLĐ về PPE và an toàn lao động'],
      },
    ],
    contracts: [
      { id: 'CT-004-01', contractCode: 'HĐ-2025-VS-011', contractName: 'Vệ sinh công nghiệp tháng 10-11/2025', startDate: '2025-10-01', endDate: '2025-11-30', value: 48_000_000, status: 'terminated', workArea: 'Khu vực kho bãi', projectManager: 'Ông Nguyễn Tấn Khoa', hsseRequirements: ['PPE bắt buộc'] },
    ],
    incidents: [
      {
        id: 'INC-004-01', date: '2025-09-14',
        description: 'Công nhân trượt ngã trên sàn ướt không có biển cảnh báo, chấn thương đầu gối',
        severity: 'moderate', status: 'closed',
        penalty: 'Đình chỉ thi công 5 ngày, yêu cầu lắp biển cảnh báo',
        injuredPersonnel: [
          { name: 'Ông Lê Thanh Tâm', role: 'Công nhân vệ sinh', injuryDescription: 'Chấn thương dây chằng đầu gối phải, phải nghỉ dưỡng thương', daysOff: 14, hospitalTreatment: true },
        ],
      },
      {
        id: 'INC-004-02', date: '2025-11-05',
        description: 'Công nhân bị hóa chất bắn vào mắt do không đeo kính bảo hộ',
        severity: 'moderate', status: 'closed',
        penalty: 'Đình chỉ hợp đồng, yêu cầu tái đánh giá HSSE',
        injuredPersonnel: [
          { name: 'Bà Nguyễn Thị Hương', role: 'Công nhân xử lý hóa chất', injuryDescription: 'Hóa chất axit nhẹ bắn vào mắt trái, điều trị tại bệnh viện 2 ngày', daysOff: 7, hospitalTreatment: true },
        ],
      },
    ],
    personnelTraining: [
      {
        personnelId: 'KP-004-01',
        name: 'Ông Trần Văn Bảo',
        role: 'Giám đốc kiêm phụ trách HSSE',
        certs: [
          { courseName: 'Chứng chỉ ATLD cơ bản', status: 'missing' },
          { courseName: 'Hóa chất nguy hại (HAZMAT)', status: 'missing' },
          { courseName: 'Làm việc trên cao', status: 'missing' },
          { courseName: 'Sơ cấp cứu & PCCC', status: 'missing' },
          { courseName: 'Kiểm soát rủi ro cơ bản', status: 'missing' },
        ],
      },
    ],
    workPermits: [
      {
        permitCode: 'GPLV-2025-VS-011',
        workType: 'Vệ sinh công nghiệp – sử dụng hóa chất tẩy rửa',
        workArea: 'Khu vực kho bãi',
        issuedDate: '2025-10-01',
        expiryDate: '2025-11-30',
        status: 'suspended',
        involvedPersonnel: ['Ông Trần Văn Bảo', '+ 9 công nhân'],
        heldCerts: ['Bảo hiểm TNLĐ (còn hiệu lực)'],
        missingCerts: ['Chứng chỉ ATLD (toàn bộ nhân sự chưa được đào tạo)', 'HAZMAT – Hóa chất nguy hại (bắt buộc)', 'PPE training (6/10 NLĐ không tuân thủ)', 'Kế hoạch ứng phó tràn đổ hóa chất'],
      },
    ],
  },

  // ─── NT-005: Blacklisted – Rating F ──────────────────────────────────────
  {
    id: 'NT-005',
    contractorCode: 'NT-005',
    companyName: 'Công ty CP Xây lắp Điện Phú Thịnh',
    shortName: 'Điện Phú Thịnh',
    taxCode: '0305544332',
    businessType: 'Công ty Cổ phần',
    workFields: ['Thi công điện', 'Lắp đặt hệ thống chiếu sáng'],
    address: '300 Đường Hùng Vương, Phường 9',
    province: 'TP. Hồ Chí Minh',
    phone: '028 3852 4433',
    email: 'info@dienphutinh.vn',
    contactPerson: 'Ông Phạm Quang Minh – GĐ',
    contactPhone: '0918 443 322',
    registrationDate: '2016-08-01',
    lastReviewDate: '2025-06-10',
    nextReviewDate: '—',
    approvedBy: '',
    approvalDate: '',
    status: 'blacklisted',
    hsseRating: 'F',
    hsseScore: 32,
    suspensionReason: 'Sự cố nghiêm trọng ngày 28/05/2025: công nhân bị điện giật tử vong do vi phạm quy trình cách ly điện. Cấm thi công vĩnh viễn đến khi có phán quyết pháp lý.',
    notes: 'BLACKLISTED kể từ 10/06/2025. Không được ký kết bất kỳ hợp đồng nào.',
    attachments: ['BienBan_SuCo_NT005_28052025.pdf', 'QuyetDinh_CamTC_NT005.pdf'],
    legalDocs: [
      { id: 'LD-005-01', docType: 'business_license', docName: 'Giấy ĐKKD', docNumber: 'ĐKKD-0305544332', issueDate: '2016-08-01', issuedBy: 'Sở KH&ĐT TP.HCM', status: 'valid' },
    ],
    hsseProfile: {
      yearsOfExperience: 9,
      totalWorkers: 50,
      hssePersonnelCount: 1,
      hasHSSEPolicy: true,
      hasSafetyPlan: true,
      hasEmergencyPlan: false,
      hasIncidentProc: false,
      hasPPEPolicy: false,
      hasTrainingProgram: false,
      hasEnvironmentPlan: false,
      certifications: [],
      previousClients: [],
      totalManHours: 155000,
      ltifr: 6.45,
      trifr: 12.9,
      ltiCount: 1,
      nearMissCount: 0,
      recordYear: 2025,
    },
    keyPersonnel: [],
    assessments: [
      {
        id: 'ASS-005-01', assessmentDate: '2025-06-10', assessmentType: 'incident_based',
        assessorName: 'Nguyễn Thị Hoa', assessorOrg: 'Phòng HSSE – Chủ đầu tư',
        totalScore: 32, rating: 'F', result: 'fail',
        categories: [
          { categoryId: 'C1', categoryName: 'Hồ sơ HSSE & Tài liệu', weight: 25, maxScore: 25, actualScore: 7, items: [] },
          { categoryId: 'C2', categoryName: 'Nhân lực HSSE', weight: 20, maxScore: 20, actualScore: 5, items: [] },
          { categoryId: 'C3', categoryName: 'Lịch sử An toàn', weight: 25, maxScore: 25, actualScore: 5, items: [] },
          { categoryId: 'C4', categoryName: 'Hồ sơ Pháp lý & Chứng chỉ', weight: 15, maxScore: 15, actualScore: 8, items: [] },
          { categoryId: 'C5', categoryName: 'Kiểm tra Thực địa', weight: 15, maxScore: 15, actualScore: 7, items: [] },
        ],
        findings: ['Sự cố tử vong ngày 28/05/2025 – công nhân bị điện giật', 'Không thực hiện LOTO trước khi làm việc với điện', 'Không có quy trình cách ly điện an toàn', 'LTIFR = 6.45 – Cực kỳ cao'],
        recommendations: ['Không được tiếp tục thi công. Hồ sơ chuyển cơ quan điều tra.'],
      },
    ],
    contracts: [
      { id: 'CT-005-01', contractCode: 'HĐ-2025-ĐN-005', contractName: 'Bảo trì hệ thống chiếu sáng nhà máy', startDate: '2025-05-01', endDate: '2025-07-31', value: 180_000_000, status: 'terminated', workArea: 'Toàn bộ nhà máy', projectManager: 'Ông Lê Tuấn Kiệt' },
    ],
    incidents: [
      {
        id: 'INC-005-01', date: '2025-05-28',
        description: 'Công nhân Nguyễn Văn T. (38 tuổi) tử vong do điện giật khi thay thế thiết bị đóng cắt. Không thực hiện cách ly điện (LOTO). Điện áp 380V.',
        severity: 'critical', status: 'closed',
        penalty: 'Cấm thi công vĩnh viễn, chuyển hồ sơ Cơ quan CSĐT',
        injuredPersonnel: [
          { name: 'Ông Nguyễn Văn Thanh', role: 'Thợ điện (38 tuổi)', injuryDescription: 'TỬ VONG tại chỗ do điện giật 380V. Không thực hiện quy trình LOTO trước khi làm việc. Không đeo PPE bảo vệ điện.', hospitalTreatment: false },
        ],
      },
    ],
    personnelTraining: [
      {
        personnelId: 'NT005-TEAM',
        name: 'Đội thi công – Điện Phú Thịnh',
        role: 'Thợ điện & Kỹ thuật viên',
        certs: [
          { courseName: 'Điện an toàn – Khóa cắt cô lập LOTO', status: 'missing' },
          { courseName: 'Chứng chỉ ATLD hạng 1 (bắt buộc với điện ≥380V)', status: 'missing' },
          { courseName: 'PPE bảo vệ điện (găng, ủng, mặt nạ cách điện)', status: 'missing' },
          { courseName: 'Sơ cấp cứu & Ứng phó điện giật', certNumber: 'Hết hạn 12/2023', completionDate: '2021-12-01', expiryDate: '2023-12-01', status: 'expired' },
          { courseName: 'Làm việc trên thiết bị mang điện', status: 'missing' },
        ],
      },
    ],
    workPermits: [
      {
        permitCode: 'GPLV-2025-ĐN-005',
        workType: 'Bảo trì chiếu sáng – làm việc với điện hạ áp/cao áp',
        workArea: 'Toàn bộ nhà máy',
        issuedDate: '2025-05-01',
        expiryDate: '2025-07-31',
        status: 'suspended',
        involvedPersonnel: ['Ông Nguyễn Văn Thanh (†)', '+ 3 thợ điện khác'],
        heldCerts: ['Giấy ĐKKD', 'Chứng chỉ Điện lực (hết hạn)'],
        missingCerts: ['LOTO – Không có chứng chỉ cách ly điện (vi phạm nghiêm trọng)', 'Chứng chỉ ATLD hạng 1 (hết hạn trước khi thi công)', 'Kế hoạch an toàn điện riêng (không có)', 'PPE bảo vệ điện (toàn bộ thiếu)'],
      },
    ],
  },

  // ─── NT-006: Pending Review ───────────────────────────────────────────────
  {
    id: 'NT-006',
    contractorCode: 'NT-006',
    companyName: 'Công ty TNHH Cơ khí Chính xác Tiến Phát',
    shortName: 'CK Tiến Phát',
    taxCode: '0322334455',
    businessType: 'Công ty TNHH',
    workFields: ['Gia công cơ khí', 'Lắp đặt thiết bị', 'Sửa chữa máy móc'],
    address: '56 KCN Vĩnh Lộc, Phường Vĩnh Lộc B',
    province: 'TP. Hồ Chí Minh',
    phone: '028 3765 4455',
    email: 'hsse@tienphatchme.vn',
    contactPerson: 'Bà Hoàng Thị Mai – Phó GĐ',
    contactPhone: '0965 443 221',
    registrationDate: '2022-09-15',
    lastReviewDate: '—',
    nextReviewDate: '—',
    status: 'pending_review',
    hsseRating: 'B',
    hsseScore: 71,
    notes: 'Hồ sơ nộp ngày 01/05/2026. Đang chờ thẩm định đánh giá HSSE lần đầu.',
    attachments: ['HoSo_TienPhat_DangKy_2026.pdf', 'ISO45001_TienPhat.pdf'],
    legalDocs: [
      { id: 'LD-006-01', docType: 'business_license', docName: 'Giấy ĐKKD', docNumber: 'ĐKKD-0322334455', issueDate: '2022-09-15', issuedBy: 'Sở KH&ĐT TP.HCM', status: 'valid' },
      { id: 'LD-006-02', docType: 'iso_cert', docName: 'Chứng chỉ ISO 45001:2018', docNumber: 'ISO45001-VN-2025-0289', issueDate: '2025-05-01', expiryDate: '2028-05-01', issuedBy: 'SGS Vietnam', status: 'valid', attachmentFile: 'ISO45001_TienPhat.pdf' },
      { id: 'LD-006-03', docType: 'trade_license', docName: 'Giấy phép kinh doanh ngành cơ khí', docNumber: 'GP-CK-2023-0089', issueDate: '2023-01-10', expiryDate: '2026-01-10', issuedBy: 'Sở Công Thương TP.HCM', status: 'expired' },
      { id: 'LD-006-04', docType: 'insurance', docName: 'Bảo hiểm TNLĐ', docNumber: 'BH-2026-0901', issueDate: '2026-01-01', expiryDate: '2026-12-31', issuedBy: 'Prudential', status: 'valid' },
    ],
    hsseProfile: {
      yearsOfExperience: 4,
      totalWorkers: 38,
      hssePersonnelCount: 1,
      hasHSSEPolicy: true,
      hasSafetyPlan: true,
      hasEmergencyPlan: true,
      hasIncidentProc: true,
      hasPPEPolicy: true,
      hasTrainingProgram: true,
      hasEnvironmentPlan: false,
      certifications: ['ISO 45001:2018'],
      previousClients: ['KCN Vĩnh Lộc', 'Công ty Pepsico VN'],
      totalManHours: 95000,
      ltifr: 0.0,
      trifr: 0.0,
      ltiCount: 0,
      nearMissCount: 3,
      recordYear: 2025,
    },
    keyPersonnel: [
      { id: 'KP-006-01', name: 'Ông Đỗ Thanh Bình', role: 'Cán bộ HSSE', phone: '0933 221 100', certifications: ['Chứng chỉ ATLD hạng 2', 'ISO 45001 Internal Auditor'], experienceYears: 5, isHSSEOfficer: true },
    ],
    assessments: [],
    contracts: [],
    incidents: [],
    personnelTraining: [
      {
        personnelId: 'KP-006-01',
        name: 'Ông Đỗ Thanh Bình',
        role: 'Cán bộ HSSE',
        certs: [
          { courseName: 'Chứng chỉ ATLD hạng 2', certNumber: 'AT2-2024-0789', completionDate: '2024-10-15', expiryDate: '2027-10-15', status: 'valid' },
          { courseName: 'ISO 45001 Internal Auditor', certNumber: 'IA-ISO-2025-0123', completionDate: '2025-03-20', expiryDate: '2028-03-20', status: 'valid' },
          { courseName: 'Sơ cấp cứu & PCCC', completionDate: '2025-05-10', expiryDate: '2027-05-10', status: 'valid' },
          { courseName: 'Làm việc trên cao', completionDate: '2024-07-01', expiryDate: '2026-07-01', status: 'valid' },
          { courseName: 'Hóa chất nguy hại (HAZMAT)', status: 'missing' },
        ],
      },
    ],
    workPermits: [],
  },
];
