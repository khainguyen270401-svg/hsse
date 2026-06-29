// ─── Personnel Types ──────────────────────────────────────────────────────────

export interface Certificate {
  id: string;
  certCode?: string;
  name: string;
  issuer: string;
  relatedTrainingId?: string;
  relatedPosition?: string;
  issueDate: string;
  expiryDate?: string;
  validityMonths?: number;
  status: 'valid' | 'expiring_soon' | 'expired' | 'no_expiry';
  score?: number;
  certNumber?: string;
  notes?: string;
}

export interface TrainingHistoryItem {
  id: string;
  courseCode: string;
  courseName: string;
  category: 'legal' | 'internal' | 'contractor-induction';
  theme: string;
  legalGroup?: string;
  completionDate: string;
  durationHours: number;
  instructor: string;
  instructorOrg?: string;
  location?: string;
  score?: number;
  result: 'pass' | 'fail' | 'absent';
  certId?: string;
  certExpiryDate?: string;
}

export interface HealthExamRecord {
  id: string;
  examDate: string;
  examType: 'initial' | 'periodic' | 'specialist' | 'pathological' | 'post_accident' | 'transfer' | 'occ_disease';
  facilityName: string;
  healthClass: 'I' | 'II' | 'III' | 'IV' | 'V';
  bloodPressure?: string;
  heartRate?: number;
  height?: number;
  weight?: number;
  vision?: string;
  hearing?: string;
  chestXray?: string;
  bloodTest?: string;
  glucose?: number;       // mg/dL
  cholesterol?: number;   // mg/dL
  urineTest?: string;
  ecg?: string;
  spirometry?: string;    // hô hấp ký
  specialistResult?: string; // kết quả chuyên khoa
  conclusion: string;
  recommendations?: string;
  followUpRequired?: boolean;
  followUpDate?: string;
  doctorName?: string;
  sessionId?: string;     // link tới ExamSession
  attachments?: string[];
}

export type OccExposureCategory = 'noise' | 'dust' | 'chemical' | 'heat' | 'vibration' | 'radiation' | 'biological';

export interface OccExposureRecord {
  factor: string;
  category: OccExposureCategory;
  level: string;
  exposureYears: number;
  relatedDiseases: string[];
  examItems?: string[];
}

export type OccDiseaseStatus = 'suspected' | 'confirmed' | 'under_treatment' | 'recovered' | 'compensated';

export interface OccDiseaseRecord {
  id: string;
  diseaseCode: string;
  diseaseName: string;
  diagnosisDate: string;
  diagnosisFacility: string;
  status: OccDiseaseStatus;
  disabilityRate?: number;
  treatmentStart?: string;
  compensationAmount?: number;
  relatedFactors?: string[];
  notes?: string;
  legalDocuments?: string[];
}

export interface Employee {
  id: string;
  employeeCode: string;
  idNumber: string;
  fullName: string;
  gender: 'male' | 'female' | 'other';
  dateOfBirth: string;
  department: string;
  position: string;
  workArea: string;
  hireDate: string;
  email?: string;
  phone?: string;

  // ── Training & Certificates ──────────────────────────────────────────────────
  certificates?: Certificate[];
  trainingHistory?: TrainingHistoryItem[];

  // ── Health ────────────────────────────────────────────────────────────────────
  healthClassification?: 'I' | 'II' | 'III' | 'IV' | 'V';
  nextExamDue?: string;
  canWorkCurrentPosition?: boolean;
  restrictedActivities?: string[];
  chronicDiseases?: string[];
  healthExamHistory?: HealthExamRecord[];
  occExposures?: OccExposureRecord[];
  occDiseases?: OccDiseaseRecord[];

  // ── Linked from other modules ──────────────────────────────────────────────────
  assignedRisks?: Array<{
    riskId: string;
    riskCode: string;
    activity: string;
    riskScore: number;
    riskLevel: string;
  }>;

  requiredTrainings?: Array<{
    trainingId: string;
    trainingName: string;
    trainingType: 'legal' | 'internal';
    status: 'completed' | 'pending' | 'expired';
    completionDate?: string;
    expiryDate?: string;
    validityPeriod?: string;
  }>;

  assignedPPE?: Array<{
    ppeId: string;
    ppeName: string;
    ppeType: string;
    issuedDate?: string;
    nextReplacement?: string;
  }>;

  lastSyncDate?: string;
  syncSource: 'HRM' | 'Manual';
}

// ── Label & Color helpers ─────────────────────────────────────────────────────
export const CERT_STATUS_LABELS: Record<Certificate['status'], string> = {
  valid: 'Còn hiệu lực',
  expiring_soon: 'Sắp hết hạn',
  expired: 'Đã hết hạn',
  no_expiry: 'Không thời hạn',
};
export const CERT_STATUS_COLORS: Record<Certificate['status'], string> = {
  valid: 'bg-green-100 text-green-700 border-green-300',
  expiring_soon: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  expired: 'bg-red-100 text-red-700 border-red-300',
  no_expiry: 'bg-blue-100 text-blue-700 border-blue-300',
};

export const HEALTH_CLASS_LABELS: Record<string, string> = {
  I: 'Loại I – Tốt',
  II: 'Loại II – Khá',
  III: 'Loại III – Trung bình',
  IV: 'Loại IV – Yếu',
  V: 'Loại V – Rất yếu',
};
export const HEALTH_CLASS_COLORS: Record<string, string> = {
  I: 'bg-green-100 text-green-700 border-green-300',
  II: 'bg-blue-100 text-blue-700 border-blue-300',
  III: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  IV: 'bg-orange-100 text-orange-700 border-orange-300',
  V: 'bg-red-100 text-red-700 border-red-300',
};

export const EXAM_TYPE_LABELS: Record<HealthExamRecord['examType'], string> = {
  initial: 'Khám tuyển dụng',
  periodic: 'Khám định kỳ',
  specialist: 'Khám chuyên khoa',
  pathological: 'Khám bệnh lý',
  post_accident: 'Khám sau TNLĐ',
  transfer: 'Khám chuyển vị trí',
  occ_disease: 'Khám bệnh nghề nghiệp',
};

export const OCC_DISEASE_STATUS_LABELS: Record<OccDiseaseStatus, string> = {
  suspected: 'Nghi ngờ',
  confirmed: 'Xác định',
  under_treatment: 'Đang điều trị',
  recovered: 'Hồi phục',
  compensated: 'Đã bồi thường',
};
export const OCC_DISEASE_STATUS_COLORS: Record<OccDiseaseStatus, string> = {
  suspected: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-red-100 text-red-700',
  under_treatment: 'bg-blue-100 text-blue-700',
  recovered: 'bg-green-100 text-green-700',
  compensated: 'bg-gray-100 text-gray-600',
};

export const EXPOSURE_CATEGORY_LABELS: Record<OccExposureCategory, string> = {
  noise: '🔊 Tiếng ồn',
  dust: '🌫️ Bụi',
  chemical: '⚗️ Hóa chất',
  heat: '🌡️ Nhiệt độ cao',
  vibration: '📳 Rung',
  radiation: '☢️ Bức xạ',
  biological: '🦠 Sinh học',
};
export const EXPOSURE_CATEGORY_COLORS: Record<OccExposureCategory, string> = {
  noise: 'bg-orange-100 text-orange-700 border-orange-300',
  dust: 'bg-stone-100 text-stone-700 border-stone-300',
  chemical: 'bg-purple-100 text-purple-700 border-purple-300',
  heat: 'bg-red-100 text-red-700 border-red-300',
  vibration: 'bg-blue-100 text-blue-700 border-blue-300',
  radiation: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  biological: 'bg-green-100 text-green-700 border-green-300',
};

// ── Exam Session Management ─────────────────────────────────────────────────
export type ExamSessionStatus = 'planned' | 'in_progress' | 'completed' | 'cancelled';

export interface ExamParticipant {
  employeeId: string;
  employeeCode: string;
  fullName: string;
  department: string;
  position: string;
  workArea: string;
  gender: 'male' | 'female' | 'other';
  dateOfBirth: string;
  status: 'planned' | 'examined' | 'absent' | 'rescheduled';
  healthClass?: 'I' | 'II' | 'III' | 'IV' | 'V';
  examTime?: string;
  notes?: string;
}

export interface ExamSession {
  id: string;
  sessionCode: string;
  name: string;
  examType: HealthExamRecord['examType'];
  periodLabel: string;
  periodMonth: number;
  periodYear: number;
  plannedDate: string;
  actualDate?: string;
  facilityName: string;
  facilityAddress?: string;
  coordinatorName: string;
  status: ExamSessionStatus;
  participants: ExamParticipant[];
  totalPlanned: number;
  totalExamined: number;
  totalAbsent: number;
  estimatedCost?: number;
  actualCost?: number;
  notes?: string;
  attachments?: string[];
}

export const SESSION_STATUS_LABELS: Record<ExamSessionStatus, string> = {
  planned: 'Kế hoạch',
  in_progress: 'Đang khám',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
};
export const SESSION_STATUS_COLORS: Record<ExamSessionStatus, string> = {
  planned: 'bg-blue-100 text-blue-700 border-blue-200',
  in_progress: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  completed: 'bg-green-100 text-green-700 border-green-200',
  cancelled: 'bg-gray-100 text-gray-500 border-gray-200',
};

export const EXAM_TYPE_COLORS: Record<HealthExamRecord['examType'], string> = {
  initial: 'bg-purple-100 text-purple-700 border-purple-200',
  periodic: 'bg-blue-100 text-blue-700 border-blue-200',
  specialist: 'bg-cyan-100 text-cyan-700 border-cyan-200',
  pathological: 'bg-orange-100 text-orange-700 border-orange-200',
  post_accident: 'bg-red-100 text-red-700 border-red-200',
  transfer: 'bg-gray-100 text-gray-700 border-gray-200',
  occ_disease: 'bg-rose-100 text-rose-700 border-rose-200',
};

// ── Sample Exam Sessions data ────────────────────────────────────────────────

// Template cho đợt khám sau TNLĐ — được copy khi tạo kế hoạch từ workflow
export const POST_ACCIDENT_EXAM_SESSION_TEMPLATE = {
  examType: 'post_accident' as HealthExamRecord['examType'],
  status: 'planned' as ExamSessionStatus,
  estimatedCostPerPerson: 500_000,
  defaultFacility: 'Bệnh viện Đa khoa tỉnh',
  examItems: [
    'Khám tổng quát (nội khoa)',
    'Chụp X-quang vùng thương tích',
    'Xét nghiệm máu cơ bản (CBC, đường huyết)',
    'Điện tim (ECG) nếu chấn thương ngực/bụng',
    'Khám chuyên khoa theo vùng tổn thương',
    'Đánh giá khả năng phục hồi',
  ],
};

export const EXAM_SESSIONS: ExamSession[] = [
  {
    id: 'ES-2026-001',
    name: 'Khám sức khỏe định kỳ toàn công ty – Đợt 1/2026',
    examType: 'periodic',
    periodLabel: 'Đợt 1 – Quý I/2026',
    periodMonth: 3,
    periodYear: 2026,
    plannedDate: '2026-03-15',
    actualDate: '2026-03-15',
    facilityName: 'Bệnh viện Đa khoa Khu công nghiệp',
    facilityAddress: 'Số 120, đường Lê Lợi, KCN Tân Bình, TP.HCM',
    coordinatorName: 'BS. Trần Thị Lan – Phòng Y tế',
    status: 'completed',
    totalPlanned: 142,
    totalExamined: 138,
    totalAbsent: 4,
    estimatedCost: 95_000_000,
    actualCost: 93_600_000,
    notes: 'Khám đầy đủ các hạng mục theo Thông tư 28/2016/TT-BYT.',
    attachments: ['DanhSach_KSK_DK_Q1_2026.xlsx', 'HopDong_BV_2026.pdf', 'KetQua_TongHop_Q1.pdf'],
    participants: [
      { employeeId: 'EMP-001', employeeCode: 'NV-001', fullName: 'Nguyễn Văn An', department: 'Phân xưởng SX A', position: 'Thợ vận hành', workArea: 'PX-A', gender: 'male', dateOfBirth: '1988-05-12', status: 'examined', healthClass: 'II' },
      { employeeId: 'EMP-002', employeeCode: 'NV-002', fullName: 'Trần Thị Bích', department: 'Phòng Kỹ thuật', position: 'Kỹ sư cơ khí', workArea: 'VP-KT', gender: 'female', dateOfBirth: '1991-08-23', status: 'examined', healthClass: 'I' },
      { employeeId: 'EMP-003', employeeCode: 'NV-003', fullName: 'Lê Hoàng Cường', department: 'Phân xưởng SX B', position: 'Thợ hàn bậc 4', workArea: 'PX-B', gender: 'male', dateOfBirth: '1985-11-30', status: 'examined', healthClass: 'III' },
      { employeeId: 'EMP-004', employeeCode: 'NV-004', fullName: 'Phạm Thị Dung', department: 'Phòng HSSE', position: 'Chuyên viên HSSE', workArea: 'VP-HSSE', gender: 'female', dateOfBirth: '1993-02-14', status: 'examined', healthClass: 'I' },
      { employeeId: 'EMP-005', employeeCode: 'NV-005', fullName: 'Hoàng Minh Đức', department: 'Phân xưởng SX A', position: 'Công nhân vận hành', workArea: 'PX-A', gender: 'male', dateOfBirth: '1990-07-18', status: 'absent', notes: 'Nghỉ phép – đã lên lịch tái khám 05/04/2026' },
    ],
  },
  {
    id: 'ES-2026-002',
    sessionCode: 'KSK-2026-CK-001',
    name: 'Khám chuyên khoa – Bộ phận tiếp xúc hóa chất & tiếng ồn',
    examType: 'specialist',
    periodLabel: 'Đợt 1 – Quý II/2026',
    periodMonth: 4,
    periodYear: 2026,
    plannedDate: '2026-04-20',
    actualDate: '2026-04-20',
    facilityName: 'Bệnh viện Bệnh nghề nghiệp TP.HCM',
    facilityAddress: 'Số 634 đường Hồng Bàng, Quận 11, TP.HCM',
    coordinatorName: 'BS. Trần Thị Lan – Phòng Y tế',
    status: 'in_progress',
    totalPlanned: 38,
    totalExamined: 22,
    totalAbsent: 0,
    estimatedCost: 42_000_000,
    notes: 'Khám chuyên khoa tai-mũi-họng, thính lực đồ, hô hấp cho NLĐ tiếp xúc tiếng ồn và hóa chất.',
    attachments: ['DanhSach_KCK_HC_TN.xlsx'],
    participants: [
      { employeeId: 'EMP-001', employeeCode: 'NV-001', fullName: 'Nguyễn Văn An', department: 'Phân xưởng SX A', position: 'Thợ vận hành', workArea: 'PX-A', gender: 'male', dateOfBirth: '1988-05-12', status: 'examined', notes: 'Thính lực suy giảm nhẹ bên phải' },
      { employeeId: 'EMP-003', employeeCode: 'NV-003', fullName: 'Lê Hoàng Cường', department: 'Phân xưởng SX B', position: 'Thợ hàn bậc 4', workArea: 'PX-B', gender: 'male', dateOfBirth: '1985-11-30', status: 'examined', notes: 'Bình thường' },
      { employeeId: 'EMP-006', employeeCode: 'NV-006', fullName: 'Võ Thị Giang', department: 'Phân xưởng SX A', position: 'Thợ sơn', workArea: 'PX-A', gender: 'female', dateOfBirth: '1994-03-22', status: 'planned' },
      { employeeId: 'EMP-007', employeeCode: 'NV-007', fullName: 'Đặng Văn Hùng', department: 'Phân xưởng SX B', position: 'Công nhân vận hành', workArea: 'PX-B', gender: 'male', dateOfBirth: '1987-09-05', status: 'planned' },
    ],
  },
  {
    id: 'ES-2026-003',
    sessionCode: 'KSK-2026-TD-001',
    name: 'Khám tuyển dụng – Nhân viên mới đợt tháng 5/2026',
    examType: 'initial',
    periodLabel: 'Tháng 5/2026',
    periodMonth: 5,
    periodYear: 2026,
    plannedDate: '2026-05-08',
    facilityName: 'Phòng khám Đa khoa Khu vực',
    facilityAddress: 'Số 45 đường Nguyễn Huệ, KCN Tân Bình',
    coordinatorName: 'BS. Trần Thị Lan – Phòng Y tế',
    status: 'planned',
    totalPlanned: 12,
    totalExamined: 0,
    totalAbsent: 0,
    estimatedCost: 9_600_000,
    notes: '12 ứng viên trúng tuyển đợt tháng 5/2026.',
    attachments: [],
    participants: [
      { employeeId: 'EMP-NEW-01', employeeCode: 'UV-01', fullName: 'Bùi Thị Kim Liên', department: 'Phân xưởng SX A', position: 'Công nhân vận hành', workArea: 'PX-A', gender: 'female', dateOfBirth: '2000-06-10', status: 'planned' },
      { employeeId: 'EMP-NEW-02', employeeCode: 'UV-02', fullName: 'Nguyễn Quốc Toản', department: 'Phòng Bảo trì', position: 'Thợ điện', workArea: 'BT', gender: 'male', dateOfBirth: '1998-11-25', status: 'planned' },
      { employeeId: 'EMP-NEW-03', employeeCode: 'UV-03', fullName: 'Trương Thị Mỹ Duyên', department: 'Phòng Kỹ thuật', position: 'Nhân viên KCS', workArea: 'VP-KT', gender: 'female', dateOfBirth: '1999-04-18', status: 'planned' },
    ],
  },
  {
    id: 'ES-2026-004',
    sessionCode: 'KSK-2026-BNN-001',
    name: 'Khám phát hiện bệnh nghề nghiệp – NLĐ tiếp xúc bụi silic',
    examType: 'occ_disease',
    periodLabel: 'Đợt 1 – Quý II/2026',
    periodMonth: 5,
    periodYear: 2026,
    plannedDate: '2026-05-20',
    facilityName: 'Bệnh viện Bệnh nghề nghiệp TP.HCM',
    facilityAddress: 'Số 634 đường Hồng Bàng, Quận 11, TP.HCM',
    coordinatorName: 'BS. Trần Thị Lan – Phòng Y tế',
    status: 'planned',
    totalPlanned: 24,
    totalExamined: 0,
    totalAbsent: 0,
    estimatedCost: 36_000_000,
    notes: 'Khám theo chỉ định của Thanh tra Lao động – NLĐ tiếp xúc bụi SiO₂ trên 5 năm.',
    attachments: ['QuyetDinh_KhamBNN_2026.pdf'],
    participants: [
      { employeeId: 'EMP-001', employeeCode: 'NV-001', fullName: 'Nguyễn Văn An', department: 'Phân xưởng SX A', position: 'Thợ vận hành', workArea: 'PX-A', gender: 'male', dateOfBirth: '1988-05-12', status: 'planned' },
      { employeeId: 'EMP-003', employeeCode: 'NV-003', fullName: 'Lê Hoàng Cường', department: 'Phân xưởng SX B', position: 'Thợ hàn bậc 4', workArea: 'PX-B', gender: 'male', dateOfBirth: '1985-11-30', status: 'planned' },
    ],
  },
  {
    id: 'ES-2025-001',
    sessionCode: 'KSK-2025-DK-002',
    name: 'Khám sức khỏe định kỳ toàn công ty – Đợt 2/2025',
    examType: 'periodic',
    periodLabel: 'Đợt 2 – Quý IV/2025',
    periodMonth: 11,
    periodYear: 2025,
    plannedDate: '2025-11-10',
    actualDate: '2025-11-10',
    facilityName: 'Bệnh viện Đa khoa Khu công nghiệp',
    facilityAddress: 'Số 120, đường Lê Lợi, KCN Tân Bình, TP.HCM',
    coordinatorName: 'BS. Trần Thị Lan – Phòng Y tế',
    status: 'completed',
    totalPlanned: 138,
    totalExamined: 135,
    totalAbsent: 3,
    estimatedCost: 92_000_000,
    actualCost: 90_600_000,
    notes: 'Hoàn thành đúng tiến độ.',
    attachments: ['KetQua_KSK_DK_Q4_2025.pdf', 'DanhSach_HoiDong_2025.pdf'],
    participants: [],
  },
];