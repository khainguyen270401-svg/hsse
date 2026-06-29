// ─── Legal Document & Clause Types ───────────────────────────────────────────

export type ClauseComplianceStatus = 'compliant' | 'partial' | 'non_compliant' | 'not_assessed';
export type ClauseFrequency = 'once' | 'monthly' | 'quarterly' | 'biannually' | 'annually';
export type DocumentStatus = 'draft' | 'active' | 'superseded' | 'archived';
export type DocumentType = 'luat' | 'nghi_dinh' | 'thong_tu' | 'quyet_dinh' | 'cong_van' | 'quy_chuan' | 'tieu_chuan' | 'other';
export type DocumentScope = 'national' | 'provincial' | 'enterprise';

// ─── Clause Interface (Điều khoản) ─────────────────────────────────────────
export interface ClauseRequirement {
  id: string;
  description: string;
  isMandatory: boolean;
  frequency?: ClauseFrequency;
  deadline?: string;
  responsiblePerson?: string;
  evidence?: string[];
  isCompleted?: boolean;
  completedDate?: string;
}

export interface Clause {
  id: string;
  code: string;                    // VD: "Điều 15", "Khoản 2.1"
  title: string;                   // Tiêu đề điều khoản
  content: string;                 // Nội dung chi tiết
  
  requirements: ClauseRequirement[];
  
  complianceStatus: ClauseComplianceStatus;
  compliancePercentage: number;     // 0-100
  
  lastAssessmentDate?: string;
  nextAssessmentDate?: string;
  assessor?: string;

  findings?: string;               // Phát hiện/Đánh giá
  correctiveActions?: string;       // Hành động khắc phục cần thiết
  notes?: string;
  
  createdAt: string;
  updatedAt: string;
}

// ─── Legal Document Interface (Văn bản Pháp luật) ────────────────────────────
export interface LegalDocument {
  id: string;
  code: string;                    // VD: "VBPL-2026-001"
  name: string;                     // Tên văn bản
  documentNumber?: string;          // Số văn bản (VD: "NĐ 50/2024/NĐ-CP")
  issuingAgency: string;           // Cơ quan ban hành
  issuingAgencyShort?: string;      // Tên viết tắt (VD: "CP", "Bộ LĐTBXH")
  
  type: DocumentType;
  
  issueDate: string;               // Ngày ban hành
  effectiveDate: string;           // Ngày có hiệu lực
  expiryDate?: string;             // Ngày hết hiệu lực (nếu có)
  
  status: DocumentStatus;
  
  scope: DocumentScope;            // Phạm vi áp dụng
  relatedIndustries?: string[];    // Đơn vị áp dụng
  updatedBy?: string;              // Người cập nhật

  // Related licenses
  relatedLicenseIds: string[];
  
  // Clauses
  clauses: Clause[];
  
  // Computed compliance
  complianceStatus: ClauseComplianceStatus;
  complianceScore: number;         // 0-100, computed from clauses
  totalClauses: number;
  compliantClauses: number;
  partialClauses: number;
  nonCompliantClauses: number;
  notAssessedClauses: number;
  
  // Keywords/Tags
  tags?: string[];
  
  // File đính kèm
  attachments?: {
    id: string;
    name: string;
    type: 'original' | 'guide' | 'checklist' | 'other';
    fileUrl?: string;
    uploadedAt: string;
  }[];
  
  notes?: string;
  
  createdAt: string;
  updatedAt: string;
}

// ─── Labels ──────────────────────────────────────────────────────────────────
export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  luat: 'Luật',
  nghi_dinh: 'Nghị định',
  thong_tu: 'Thông tư',
  quyet_dinh: 'Quyết định',
  cong_van: 'Công văn',
  quy_chuan: 'Quy chuẩn',
  tieu_chuan: 'Tiêu chuẩn',
  other: 'Khác',
};

export const DOCUMENT_TYPE_COLORS: Record<DocumentType, string> = {
  luat: 'bg-purple-100 text-purple-700',
  nghi_dinh: 'bg-blue-100 text-blue-700',
  thong_tu: 'bg-cyan-100 text-cyan-700',
  quyet_dinh: 'bg-indigo-100 text-indigo-700',
  cong_van: 'bg-gray-100 text-gray-700',
  quy_chuan: 'bg-green-100 text-green-700',
  tieu_chuan: 'bg-emerald-100 text-emerald-700',
  other: 'bg-orange-100 text-orange-700',
};

export const CLAUSE_STATUS_LABELS: Record<ClauseComplianceStatus, string> = {
  compliant: 'Tuân thủ',
  partial: 'Cần cải thiện',
  non_compliant: 'Vi phạm',
  not_assessed: 'Chưa đánh giá',
};

export const CLAUSE_STATUS_COLORS: Record<ClauseComplianceStatus, string> = {
  compliant: 'bg-green-100 text-green-700 border-green-200',
  partial: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  non_compliant: 'bg-red-100 text-red-700 border-red-200',
  not_assessed: 'bg-gray-100 text-gray-600 border-gray-200',
};

export const FREQUENCY_LABELS: Record<ClauseFrequency, string> = {
  once: 'Một lần',
  monthly: 'Hàng tháng',
  quarterly: 'Hàng quý',
  biannually: 'Nửa năm',
  annually: 'Hàng năm',
};

export const SCOPE_LABELS: Record<DocumentScope, string> = {
  national: 'Toàn quốc',
  provincial: 'Địa phương',
  enterprise: 'Doanh nghiệp',
};

export const DOCUMENT_STATUS_LABELS: Record<DocumentStatus, string> = {
  draft: 'Nháp',
  active: 'Đang hiệu lực',
  superseded: 'Hết hiệu lực',
  archived: 'Lưu trữ',
};

// ─── Helper Functions ─────────────────────────────────────────────────────────
export function calculateDocumentCompliance(document: LegalDocument): {
  status: ClauseComplianceStatus;
  score: number;
  summary: string;
} {
  const { clauses } = document;
  if (!clauses || clauses.length === 0) {
    return { status: 'not_assessed', score: 0, summary: 'Chưa có điều khoản nào được khai báo' };
  }
  
  const compliant = clauses.filter(c => c.complianceStatus === 'compliant').length;
  const partial = clauses.filter(c => c.complianceStatus === 'partial').length;
  const nonCompliant = clauses.filter(c => c.complianceStatus === 'non_compliant').length;
  
  // Weighted score: compliant = 100%, partial = 50%, non_compliant = 0%
  const totalWeight = clauses.length;
  const score = Math.round(
    ((compliant * 100) + (partial * 50) + (nonCompliant * 0)) / totalWeight
  );
  
  let status: ClauseComplianceStatus = 'not_assessed';
  if (score === 100) status = 'compliant';
  else if (score >= 50) status = 'partial';
  else if (nonCompliant > 0) status = 'non_compliant';
  else if (compliant + partial > 0) status = 'partial';
  
  const summary = `${compliant}/${clauses.length} điều tuân thủ, ${partial} điều cần cải thiện, ${nonCompliant} điều vi phạm`;
  
  return { status, score, summary };
}

export function generateDocumentCode(existingDocs: LegalDocument[]): string {
  const year = new Date().getFullYear();
  const prefix = 'VBPL';
  const sameYear = existingDocs.filter(d => d.code.includes(String(year)));
  const num = sameYear.length + 1;
  return `${prefix}-${year}-${String(num).padStart(3, '0')}`;
}

export function generateClauseCode(clauses: Clause[]): string {
  const maxNum = clauses.reduce((max, c) => {
    const num = parseInt(c.code.replace(/\D/g, '')) || 0;
    return num > max ? num : max;
  }, 0);
  return `Điều ${maxNum + 1}`;
}

export function fmtDate(d?: string): string {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('vi-VN');
}

export function getDaysUntil(date?: string): number {
  if (!date) return 999;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

// ─── Sample Data ──────────────────────────────────────────────────────────────
export const SAMPLE_LEGAL_DOCUMENTS: LegalDocument[] = [
  {
    id: 'DOC001',
    code: 'VBPL-2026-001',
    name: 'Nghị định về phòng cháy và chữa cháy',
    documentNumber: 'NĐ 50/2024/NĐ-CP',
    issuingAgency: 'Chính phủ',
    issuingAgencyShort: 'CP',
    type: 'nghi_dinh',
    issueDate: '2024-05-15',
    effectiveDate: '2024-07-01',
    status: 'active',
    scope: 'national',
    relatedLicenseIds: ['L001'],
    tags: ['PCCC', 'an toàn cháy nổ', 'thiết bị PCCC'],
    clauses: [
      {
        id: 'CL001',
        code: 'Điều 15',
        title: 'Yêu cầu về phương tiện PCCC',
        content: 'Cơ sở phải trang bị đầy đủ phương tiện PCCC theo quy định, đảm bảo hoạt động tốt và được kiểm tra định kỳ.',
        requirements: [
          {
            id: 'REQ001',
            description: 'Trang bị bình chữa cháy CO2 theo tỷ lệ 1 bình/50m2',
            isMandatory: true,
            frequency: 'annually',
            deadline: '2026-12-31',
            responsiblePerson: 'Phòng HSSE',
            isCompleted: false,
          },
          {
            id: 'REQ002',
            description: 'Kiểm tra hệ thống báo cháy tự động',
            isMandatory: true,
            frequency: 'quarterly',
            isCompleted: true,
            completedDate: '2026-04-01',
          },
        ],
        complianceStatus: 'partial',
        compliancePercentage: 75,
        lastAssessmentDate: '2026-05-01',
        nextAssessmentDate: '2026-08-01',
        assessor: 'Nguyễn Văn An',
        findings: 'Thiết bị PCCC cơ bản đạt yêu cầu, cần bổ sung thêm 2 bình chữa cháy tại khu vực kho.',
        correctiveActions: 'Bổ sung 2 bình chữa cháy CO2 trước 30/06/2026',
        createdAt: '2026-01-15',
        updatedAt: '2026-05-01',
      },
      {
        id: 'CL002',
        code: 'Điều 20',
        title: 'Trách nhiệm của người đứng đầu',
        content: 'Người đứng đầu cơ sở phải chịu trách nhiệm về công tác PCCC và phải tổ chức thực hiện đầy đủ các quy định.',
        requirements: [
          {
            id: 'REQ003',
            description: 'Ký ban hành quy chế PCCC nội bộ',
            isMandatory: true,
            frequency: 'once',
            deadline: '2026-01-31',
            isCompleted: true,
            completedDate: '2026-01-15',
          },
          {
            id: 'REQ004',
            description: 'Bổ nhiệm đội PCCC cơ sở',
            isMandatory: true,
            frequency: 'once',
            isCompleted: true,
            completedDate: '2026-02-01',
          },
        ],
        complianceStatus: 'compliant',
        compliancePercentage: 100,
        lastAssessmentDate: '2026-05-01',
        assessor: 'Nguyễn Văn An',
        createdAt: '2026-01-15',
        updatedAt: '2026-05-01',
      },
      {
        id: 'CL003',
        code: 'Điều 25',
        title: 'Đào tạo và diễn tập PCCC',
        content: 'Cơ sở phải tổ chức đào tạo PCCC và diễn tập phòng cháy chữa cháy định kỳ cho toàn bộ CBCNV.',
        requirements: [
          {
            id: 'REQ005',
            description: 'Đào tạo PCCC cơ bản cho 100% nhân viên mới',
            isMandatory: true,
            frequency: 'annually',
            responsiblePerson: 'Phòng Nhân sự',
            isCompleted: false,
          },
          {
            id: 'REQ006',
            description: 'Diễn tập PCCC hàng năm',
            isMandatory: true,
            frequency: 'annually',
            deadline: '2026-06-30',
            responsiblePerson: 'Phòng HSSE',
            isCompleted: false,
          },
        ],
        complianceStatus: 'non_compliant',
        compliancePercentage: 30,
        lastAssessmentDate: '2026-05-01',
        nextAssessmentDate: '2026-06-30',
        assessor: 'Trần Thị Bình',
        findings: 'Chưa hoàn thành đào tạo PCCC cho nhân viên mới tuyển dụng Q1/2026. Chưa tổ chức diễn tập năm 2026.',
        correctiveActions: 'Lên kế hoạch đào tạo PCCC bổ sung trong tháng 6. Tổ chức diễn tập trước 30/06/2026.',
        createdAt: '2026-01-15',
        updatedAt: '2026-05-01',
      },
    ],
    complianceStatus: 'partial',
    complianceScore: 68,
    totalClauses: 3,
    compliantClauses: 1,
    partialClauses: 1,
    nonCompliantClauses: 1,
    notAssessedClauses: 0,
    attachments: [
      { id: 'ATT001', name: 'NĐ 50/2024/NĐ-CP bản đầy đủ', type: 'original', uploadedAt: '2026-01-15' },
    ],
    createdAt: '2026-01-15',
    updatedAt: '2026-05-01',
  },
  {
    id: 'DOC002',
    code: 'VBPL-2026-002',
    name: 'Thông tư quy định về an toàn lao động',
    documentNumber: 'TT 24/2024/TT-BLĐTBXH',
    issuingAgency: 'Bộ Lao động - Thương binh và Xã hội',
    issuingAgencyShort: 'Bộ LĐTBXH',
    type: 'thong_tu',
    issueDate: '2024-06-20',
    effectiveDate: '2024-09-01',
    status: 'active',
    scope: 'national',
    relatedLicenseIds: ['L002'],
    tags: ['ATLĐ', 'an toàn lao động', 'sức khỏe'],
    clauses: [
      {
        id: 'CL004',
        code: 'Điều 10',
        title: 'Trang bị BHLĐ',
        content: 'Người sử dụng lao động phải trang bị đầy đủ BHLĐ cho người lao động phù hợp với tính chất công việc.',
        requirements: [
          {
            id: 'REQ007',
            description: 'Cấp phát đủ BHLĐ theo danh mục quy định',
            isMandatory: true,
            frequency: 'annually',
            responsiblePerson: 'Phòng HSSE',
            isCompleted: true,
            completedDate: '2026-01-15',
          },
        ],
        complianceStatus: 'compliant',
        compliancePercentage: 100,
        lastAssessmentDate: '2026-05-10',
        assessor: 'Lê Hoàng Cường',
        createdAt: '2026-03-01',
        updatedAt: '2026-05-10',
      },
    ],
    complianceStatus: 'compliant',
    complianceScore: 100,
    totalClauses: 1,
    compliantClauses: 1,
    partialClauses: 0,
    nonCompliantClauses: 0,
    notAssessedClauses: 0,
    attachments: [
      { id: 'ATT002', name: 'TT 24/2024/TT-BLĐTBXH', type: 'original', uploadedAt: '2026-03-01' },
    ],
    createdAt: '2026-03-01',
    updatedAt: '2026-05-10',
  },
  {
    id: 'DOC003',
    code: 'VBPL-2026-003',
    name: 'Quy chuẩn kỹ thuật quốc gia về môi trường',
    documentNumber: 'QCVN 40:2011/BTNMT',
    issuingAgency: 'Bộ Tài nguyên và Môi trường',
    issuingAgencyShort: 'Bộ TN&MT',
    type: 'quy_chuan',
    issueDate: '2011-08-25',
    effectiveDate: '2012-03-01',
    status: 'active',
    scope: 'national',
    relatedLicenseIds: ['L005'],
    tags: ['môi trường', 'nước thải', 'quan trắc'],
    clauses: [
      {
        id: 'CL005',
        code: 'Điều 5',
        title: 'Giới hạn xả thải nước thải công nghiệp',
        content: 'Nước thải công nghiệp phải đạt các giới hạn cho phép về nồng độ các chất ô nhiễm trước khi thải ra nguồn tiếp nhận.',
        requirements: [
          {
            id: 'REQ008',
            description: 'Lắp đặt hệ thống xử lý nước thải tập trung',
            isMandatory: true,
            frequency: 'once',
            isCompleted: true,
            completedDate: '2025-06-15',
          },
          {
            id: 'REQ009',
            description: 'Quan trắc nước thải định kỳ hàng quý',
            isMandatory: true,
            frequency: 'quarterly',
            responsiblePerson: 'Phòng MT',
            isCompleted: true,
            completedDate: '2026-04-15',
          },
        ],
        complianceStatus: 'compliant',
        compliancePercentage: 100,
        lastAssessmentDate: '2026-04-15',
        assessor: 'Phạm Thị Hương',
        createdAt: '2026-01-10',
        updatedAt: '2026-04-15',
      },
    ],
    complianceStatus: 'compliant',
    complianceScore: 100,
    totalClauses: 1,
    compliantClauses: 1,
    partialClauses: 0,
    nonCompliantClauses: 0,
    notAssessedClauses: 0,
    attachments: [
      { id: 'ATT003', name: 'QCVN 40:2011/BTNMT', type: 'original', uploadedAt: '2026-01-10' },
    ],
    createdAt: '2026-01-10',
    updatedAt: '2026-04-15',
  },
];
