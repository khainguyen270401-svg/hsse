// ─── Health Record Types & Mock Data ─────────────────────────────────────────

export type HealthClass = 'I' | 'II' | 'III' | 'IV' | 'V';
export type ExamType = 'initial' | 'periodic' | 'post_accident' | 'transfer' | 'occ_disease';
export type Gender = 'male' | 'female';
export type PlanStatus = 'draft' | 'approved' | 'in_progress' | 'completed' | 'cancelled';
export type OccDiseaseStatus = 'suspected' | 'confirmed' | 'under_treatment' | 'recovered' | 'compensated';

// Shared type: Mức độ thương tích — dùng chung giữa Incident và Health modules
export type InjurySeverityLevel = 'minor' | 'level_1' | 'level_2' | 'level_3' | 'fatal';

export const INJURY_SEVERITY_LEVEL_LABELS: Record<InjurySeverityLevel, string> = {
  minor: 'Nhẹ',
  level_1: 'Nặng cấp 1',
  level_2: 'Nặng cấp 2',
  level_3: 'Nặng cấp 3',
  fatal: 'Nghiêm trọng/Tử vong',
};
export const INJURY_SEVERITY_LEVEL_COLORS: Record<InjurySeverityLevel, string> = {
  minor: 'bg-green-100 text-green-700 border-green-200',
  level_1: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  level_2: 'bg-orange-100 text-orange-700 border-orange-200',
  level_3: 'bg-red-100 text-red-700 border-red-200',
  fatal: 'bg-red-600 text-white border-red-700',
};

export const HEALTH_CLASS_LABELS: Record<HealthClass, string> = {
  I: 'Loại I – Tốt',
  II: 'Loại II – Khá',
  III: 'Loại III – Trung bình',
  IV: 'Loại IV – Yếu',
  V: 'Loại V – Rất yếu',
};
export const HEALTH_CLASS_COLORS: Record<HealthClass, string> = {
  I: 'bg-green-100 text-green-700 border-green-300',
  II: 'bg-blue-100 text-blue-700 border-blue-300',
  III: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  IV: 'bg-orange-100 text-orange-700 border-orange-300',
  V: 'bg-red-100 text-red-700 border-red-300',
};
export const EXAM_TYPE_LABELS: Record<ExamType, string> = {
  initial: 'Khám tuyển dụng',
  periodic: 'Khám định kỳ',
  post_accident: 'Khám sau TNLĐ',
  transfer: 'Khám chuyển vị trí',
  occ_disease: 'Khám bệnh nghề nghiệp',
};
export const PLAN_STATUS_LABELS: Record<PlanStatus, string> = {
  draft: 'Nháp',
  approved: 'Đã duyệt',
  in_progress: 'Đang thực hiện',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
};
export const PLAN_STATUS_COLORS: Record<PlanStatus, string> = {
  draft: 'bg-gray-100 text-gray-600',
  approved: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-600',
};

export interface ExamResult {
  id: string;
  examDate: string;
  examType: ExamType;
  facilityName: string;
  facilityCode?: string;
  healthClass: HealthClass;
  bloodPressure?: string;
  heartRate?: number;
  height?: number;
  weight?: number;
  vision?: string;
  hearing?: string;
  chestXray?: string;
  bloodTest?: string;
  liverFunction?: string;
  kidneyFunction?: string;
  doctorName: string;
  conclusion: string;
  recommendations?: string;
  attachments?: string[];
  followUpRequired?: boolean;
  followUpDate?: string;
  occExposureItems?: string[];
}

export interface OccExposure {
  factor: string;
  category: 'noise' | 'dust' | 'chemical' | 'heat' | 'vibration' | 'radiation' | 'biological';
  level: string;
  exposureYears: number;
  relatedDiseases: string[];
  examItems: string[];
}

export interface OccDisease {
  id: string;
  diseaseCode: string;
  diseaseName: string;
  diagnosisDate: string;
  diagnosisFacility: string;
  relatedFactors: string[];
  status: OccDiseaseStatus;
  treatmentStart?: string;
  treatmentEnd?: string;
  compensationAmount?: number;
  disabilityRate?: number;
  notes?: string;
  legalDocuments?: string[];
}

export interface WorkInjuryRecord {
  id: string;
  incidentRef: string;
  injuryDate: string;
  injuryType: string;
  severity: 'minor' | 'serious' | 'fatal';
  bodyParts: string[];
  hospitalName: string;
  treatmentCost: number;
  sickDays: number;
  disability?: string;
  finalStatus: 'recovered' | 'disability' | 'fatal';
  compensationPaid?: number;
  documents?: string[];
  // Mức độ thương tích được chuyển từ Incident module
  injurySeverityLevel?: InjurySeverityLevel;
  // Trạng thái phân loại sức khỏe sau TNLĐ
  healthClassificationStatus?: 'pending' | 'classified' | 'completed';
  // Người phân loại và thời gian phân loại
  classifiedBy?: string;
  classifiedAt?: string;
  // Ghi chú bác sĩ về thương tích
  medicalNotes?: string;
}

export interface HealthRecord {
  id: string;
  employeeCode: string;
  fullName: string;
  gender: Gender;
  dateOfBirth: string;
  department: string;
  position: string;
  workArea: string;
  hireDate: string;
  idNumber: string;
  bloodType?: string;
  latestHealthClass: HealthClass;
  latestExamDate?: string;
  nextExamDue?: string;
  examHistory: ExamResult[];
  occExposures: OccExposure[];
  occDiseases: OccDisease[];
  workInjuries: WorkInjuryRecord[];
  chronicDiseases?: string[];
  allergies?: string[];
  notes?: string;
  hrmSynced: boolean;
  lastSyncDate?: string;
  canWorkCurrentPosition: boolean;
  restrictedActivities?: string[];
}

export interface HealthPlanMember {
  employeeId: string;
  employeeCode: string;
  fullName: string;
  department: string;
  position: string;
  examItems: string[];
  scheduledDate?: string;
  examStatus: 'pending' | 'examined' | 'absent';
  healthClass?: HealthClass;
  examDate?: string;
  notes?: string;
}

export interface HealthExamPlan {
  id: string;
  planCode: string;
  planName: string;
  year: number;
  planType: 'periodic' | 'occ_disease' | 'post_accident' | 'new_hire';
  facilityName: string;
  facilityCode?: string;
  facilityAddress?: string;
  scheduledStartDate: string;
  scheduledEndDate: string;
  actualStartDate?: string;
  actualEndDate?: string;
  targetGroups: string[];
  departments: string[];
  examItems: string[];
  totalEmployees: number;
  examinedCount: number;
  passedCount: number;
  failedCount: number;
  absentCount: number;
  status: PlanStatus;
  budget?: number;
  actualCost?: number;
  approvedBy?: string;
  approvedDate?: string;
  createdBy: string;
  createdDate: string;
  members: HealthPlanMember[];
  notes?: string;
  attachments?: string[];
}

// ─── MOCK DATA ────────────────────────────────────────────────────────────────

export const HEALTH_RECORDS: HealthRecord[] = [
  {
    id: 'HR-001',
    employeeCode: 'NV001',
    fullName: 'Trần Văn Bình',
    gender: 'male',
    dateOfBirth: '1985-06-15',
    department: 'Phân xưởng sản xuất',
    position: 'Công nhân vận hành máy ép',
    workArea: 'Khu vực máy ép – Phân xưởng A',
    hireDate: '2012-03-01',
    idNumber: '079085012345',
    bloodType: 'B+',
    latestHealthClass: 'II',
    latestExamDate: '2025-11-15',
    nextExamDue: '2026-11-15',
    hrmSynced: true,
    lastSyncDate: '2026-04-22',
    canWorkCurrentPosition: true,
    chronicDiseases: ['Tăng huyết áp độ 1 (đang điều trị)'],
    examHistory: [
      {
        id: 'EX-001-03',
        examDate: '2025-11-15',
        examType: 'periodic',
        facilityName: 'Bệnh viện Đa khoa tỉnh',
        facilityCode: 'BV-DHKT-01',
        healthClass: 'II',
        bloodPressure: '140/90',
        heartRate: 78,
        height: 168,
        weight: 72,
        vision: '10/10 – 10/10',
        hearing: 'Mất thính lực nhẹ tai trái (≤25dB)',
        chestXray: 'Bình thường',
        bloodTest: 'Đường huyết cao nhẹ (6.2 mmol/L)',
        liverFunction: 'Bình thường',
        kidneyFunction: 'Bình thường',
        doctorName: 'BS. Nguyễn Thanh Hải',
        conclusion: 'Sức khỏe loại II. Tăng huyết áp độ 1 cần theo dõi. Nghe kém nhẹ tai trái liên quan tiếng ồn.',
        recommendations: 'Kiểm tra tai mũi họng chuyên khoa. Đo huyết áp định kỳ. Đeo nút tai đầy đủ.',
        followUpRequired: true,
        followUpDate: '2026-05-15',
        occExposureItems: ['Tiếng ồn máy ép', 'Dầu máy – hydrocarbon'],
        attachments: ['KQ_KSK_NV001_2025.pdf'],
      },
      {
        id: 'EX-001-02',
        examDate: '2024-11-20',
        examType: 'periodic',
        facilityName: 'Bệnh viện Đa khoa tỉnh',
        healthClass: 'II',
        bloodPressure: '138/88',
        heartRate: 76,
        height: 168,
        weight: 71,
        vision: '10/10 – 10/10',
        doctorName: 'BS. Nguyễn Thanh Hải',
        conclusion: 'Sức khỏe loại II. Tăng huyết áp cần theo dõi.',
        attachments: ['KQ_KSK_NV001_2024.pdf'],
      },
      {
        id: 'EX-001-01',
        examDate: '2012-03-01',
        examType: 'initial',
        facilityName: 'Bệnh viện Đa khoa tỉnh',
        healthClass: 'I',
        bloodPressure: '120/80',
        heartRate: 72,
        height: 168,
        weight: 68,
        doctorName: 'BS. Lê Văn Minh',
        conclusion: 'Sức khỏe loại I. Đủ điều kiện làm việc.',
      },
    ],
    occExposures: [
      {
        factor: 'Tiếng ồn máy ép thủy lực',
        category: 'noise',
        level: '85–92 dB(A)',
        exposureYears: 14,
        relatedDiseases: ['Bệnh điếc nghề nghiệp', 'Ù tai'],
        examItems: ['Đo thính lực', 'Kiểm tra tai mũi họng'],
      },
      {
        factor: 'Dầu nhờn và hydrocarbon',
        category: 'chemical',
        level: 'Tiếp xúc trực tiếp trung bình',
        exposureYears: 14,
        relatedDiseases: ['Viêm da tiếp xúc', 'Bệnh gan'],
        examItems: ['Chức năng gan', 'Kiểm tra da'],
      },
    ],
    occDiseases: [
      {
        id: 'OD-001',
        diseaseCode: 'BNN-16',
        diseaseName: 'Bệnh điếc nghề nghiệp (nghe kém)',
        diagnosisDate: '2025-11-15',
        diagnosisFacility: 'BV Đa khoa tỉnh',
        relatedFactors: ['Tiếng ồn máy ép > 85 dB(A) liên tục 14 năm'],
        status: 'suspected',
        notes: 'Nghi ngờ – cần khám chuyên khoa xác nhận',
      },
    ],
    workInjuries: [
      // ── Demo: TNLĐ pending phân loại ──
      {
        id: 'WI-002',
        incidentRef: 'INC-2026-04-001',
        injuryDate: '2026-04-10',
        injuryType: 'Gãy ngón tay, vết thương hở do cuốn tay vào máy ép',
        severity: 'serious',
        bodyParts: ['Ngón tay phải'],
        hospitalName: 'Bệnh viện Đa khoa tỉnh',
        treatmentCost: 25000000,
        sickDays: 15,
        finalStatus: 'recovered',
        injurySeverityLevel: 'level_2',
        healthClassificationStatus: 'pending',
        medicalNotes: 'Đang điều trị tại BV Đa khoa tỉnh. Cần tái khám sau 2 tuần.',
      },
    ],
  },
  {
    id: 'HR-002',
    employeeCode: 'NV002',
    fullName: 'Nguyễn Thị Lan',
    gender: 'female',
    dateOfBirth: '1992-09-22',
    department: 'Phòng Kiểm soát chất lượng',
    position: 'Kỹ thuật viên QC',
    workArea: 'Phòng thí nghiệm QC',
    hireDate: '2016-07-01',
    idNumber: '001092045678',
    bloodType: 'A+',
    latestHealthClass: 'I',
    latestExamDate: '2025-11-16',
    nextExamDue: '2026-11-16',
    hrmSynced: true,
    lastSyncDate: '2026-04-22',
    canWorkCurrentPosition: true,
    examHistory: [
      {
        id: 'EX-002-02',
        examDate: '2025-11-16',
        examType: 'periodic',
        facilityName: 'Bệnh viện Đa khoa tỉnh',
        healthClass: 'I',
        bloodPressure: '110/70',
        heartRate: 68,
        height: 158,
        weight: 52,
        vision: '12/10 – 12/10',
        doctorName: 'BS. Trần Thị Mai',
        conclusion: 'Sức khỏe loại I. Đủ điều kiện làm việc.',
        attachments: ['KQ_KSK_NV002_2025.pdf'],
      },
    ],
    occExposures: [
      {
        factor: 'Hóa chất dung môi hữu cơ (benzene, toluene)',
        category: 'chemical',
        level: 'Tiếp xúc trung bình',
        exposureYears: 10,
        relatedDiseases: ['Bệnh bạch cầu nghề nghiệp', 'Ảnh hưởng hệ thần kinh'],
        examItems: ['Xét nghiệm máu toàn phần', 'Chức năng gan', 'Thần kinh'],
      },
    ],
    occDiseases: [],
    workInjuries: [
      // ── Demo: TNLĐ đã phân loại – chờ khám ──
      {
        id: 'WI-003',
        incidentRef: 'INC-2026-05-002',
        injuryDate: '2026-05-15',
        injuryType: 'Chảy máu mũi do hít hóa chất tẩy rửa',
        severity: 'minor',
        bodyParts: ['Mũi', 'Đường hô hấp'],
        hospitalName: 'Phòng khám KCN',
        treatmentCost: 800000,
        sickDays: 3,
        finalStatus: 'recovered',
        injurySeverityLevel: 'minor',
        healthClassificationStatus: 'classified',
        classifiedBy: 'BS. Trần Thị Lan – Phòng Y tế',
        classifiedAt: '2026-05-16',
        medicalNotes: 'Cần nghỉ 3 ngày, hết triệu chứng sau điều trị. Theo dõi đường hô hấp.',
      },
    ],
  },
  {
    id: 'HR-003',
    employeeCode: 'NV003',
    fullName: 'Lê Văn Cường',
    gender: 'male',
    dateOfBirth: '1978-03-10',
    department: 'Phân xưởng sản xuất',
    position: 'Tổ trưởng vận hành',
    workArea: 'Khu vực lò hơi',
    hireDate: '2005-01-15',
    idNumber: '079078031234',
    bloodType: 'O+',
    latestHealthClass: 'III',
    latestExamDate: '2025-11-18',
    nextExamDue: '2026-05-18',
    hrmSynced: true,
    lastSyncDate: '2026-04-22',
    canWorkCurrentPosition: false,
    restrictedActivities: ['Không làm ca đêm', 'Hạn chế tiếp xúc nhiệt độ cao'],
    chronicDiseases: ['Bệnh phổi tắc nghẽn mạn tính (COPD) giai đoạn I', 'Đau thắt lưng mãn tính'],
    examHistory: [
      {
        id: 'EX-003-02',
        examDate: '2025-11-18',
        examType: 'periodic',
        facilityName: 'Bệnh viện Đa khoa tỉnh',
        healthClass: 'III',
        bloodPressure: '145/92',
        heartRate: 82,
        height: 170,
        weight: 78,
        chestXray: 'Phổi khí phế thũng nhẹ',
        doctorName: 'BS. Nguyễn Thanh Hải',
        conclusion: 'Sức khỏe loại III. COPD giai đoạn I. Không đủ điều kiện làm việc trong môi trường nhiệt độ cao liên tục.',
        recommendations: 'Chuyển sang vị trí phù hợp. Điều trị COPD. Kiểm tra định kỳ 6 tháng.',
        followUpRequired: true,
        followUpDate: '2026-05-18',
        occExposureItems: ['Nhiệt độ cao lò hơi', 'Bụi than', 'Hơi hóa chất'],
        attachments: ['KQ_KSK_NV003_2025.pdf'],
      },
    ],
    occExposures: [
      {
        factor: 'Nhiệt độ cao (lò hơi 55-65°C)',
        category: 'heat',
        level: 'Cao – tiếp xúc 8h/ngày',
        exposureYears: 21,
        relatedDiseases: ['Say nắng nghề nghiệp', 'Tổn thương tim mạch'],
        examItems: ['Điện tim', 'Huyết áp', 'Chức năng thận'],
      },
      {
        factor: 'Bụi than, bụi xỉ',
        category: 'dust',
        level: '3-8 mg/m³',
        exposureYears: 21,
        relatedDiseases: ['Bệnh bụi phổi than', 'COPD', 'Ung thư phổi'],
        examItems: ['X-quang phổi', 'Chức năng hô hấp (FEV1/FVC)'],
      },
    ],
    occDiseases: [
      {
        id: 'OD-002',
        diseaseCode: 'BNN-11',
        diseaseName: 'Bệnh phổi bụi than (Pneumoconiosis)',
        diagnosisDate: '2024-08-20',
        diagnosisFacility: 'Bệnh viện Phổi TW',
        relatedFactors: ['Tiếp xúc bụi than > 20 năm, nồng độ 3-8 mg/m³'],
        status: 'confirmed',
        treatmentStart: '2024-09-01',
        disabilityRate: 15,
        notes: 'Đã xác định bệnh nghề nghiệp. Đang điều trị và theo dõi.',
        legalDocuments: ['BB_GIAM_DINH_NV003_2024.pdf', 'QD_HO_TRO_BNN.pdf'],
      },
    ],
    workInjuries: [
      {
        id: 'WI-001',
        incidentRef: 'INC-2023-08-003',
        injuryDate: '2023-08-15',
        injuryType: 'Bỏng nhiệt – hơi nước áp suất cao',
        severity: 'serious',
        bodyParts: ['Tay phải', 'Cánh tay phải'],
        hospitalName: 'Bệnh viện Đa khoa tỉnh',
        treatmentCost: 15000000,
        sickDays: 21,
        finalStatus: 'recovered',
        compensationPaid: 8000000,
        documents: ['HS_TNLD_NV003_2023.pdf'],
      },
    ],
  },
  {
    id: 'HR-004',
    employeeCode: 'NV004',
    fullName: 'Phạm Thị Hoa',
    gender: 'female',
    dateOfBirth: '1995-12-05',
    department: 'Kho vận',
    position: 'Nhân viên kho',
    workArea: 'Kho nguyên liệu B',
    hireDate: '2020-01-10',
    idNumber: '038095067890',
    bloodType: 'AB+',
    latestHealthClass: 'I',
    latestExamDate: '2025-11-20',
    nextExamDue: '2026-11-20',
    hrmSynced: true,
    lastSyncDate: '2026-04-22',
    canWorkCurrentPosition: true,
    examHistory: [
      {
        id: 'EX-004-01',
        examDate: '2025-11-20',
        examType: 'periodic',
        facilityName: 'Bệnh viện Đa khoa tỉnh',
        healthClass: 'I',
        bloodPressure: '112/72',
        heartRate: 70,
        height: 160,
        weight: 55,
        vision: '10/10 – 10/10',
        doctorName: 'BS. Trần Thị Mai',
        conclusion: 'Sức khỏe loại I. Đủ điều kiện làm việc.',
      },
    ],
    occExposures: [
      {
        factor: 'Bụi tổng hợp kho hàng',
        category: 'dust',
        level: '< 4 mg/m³',
        exposureYears: 6,
        relatedDiseases: ['Viêm đường hô hấp'],
        examItems: ['Chức năng hô hấp', 'X-quang phổi'],
      },
    ],
    occDiseases: [],
    workInjuries: [],
  },
  {
    id: 'HR-005',
    employeeCode: 'NV005',
    fullName: 'Đỗ Minh Tuấn',
    gender: 'male',
    dateOfBirth: '1988-04-18',
    department: 'Bảo trì',
    position: 'Thợ điện bảo trì',
    workArea: 'Toàn nhà máy',
    hireDate: '2010-06-01',
    idNumber: '079088045678',
    bloodType: 'O-',
    latestHealthClass: 'II',
    latestExamDate: '2025-11-22',
    nextExamDue: '2026-11-22',
    hrmSynced: true,
    lastSyncDate: '2026-04-22',
    canWorkCurrentPosition: true,
    examHistory: [
      {
        id: 'EX-005-01',
        examDate: '2025-11-22',
        examType: 'periodic',
        facilityName: 'Bệnh viện Đa khoa tỉnh',
        healthClass: 'II',
        bloodPressure: '128/84',
        heartRate: 74,
        height: 172,
        weight: 74,
        vision: '10/10 – 9/10',
        doctorName: 'BS. Nguyễn Thanh Hải',
        conclusion: 'Sức khỏe loại II. Mắt phải giảm thị lực nhẹ – cần đeo kính bảo hộ có độ.',
        recommendations: 'Kiểm tra mắt chuyên khoa. Sử dụng kính bảo hộ số phù hợp.',
        followUpRequired: true,
        followUpDate: '2026-06-01',
      },
    ],
    occExposures: [
      {
        factor: 'Điện từ trường tần số thấp',
        category: 'radiation',
        level: 'Theo dõi',
        exposureYears: 16,
        relatedDiseases: ['Ảnh hưởng hệ thần kinh'],
        examItems: ['Thần kinh', 'Huyết áp'],
      },
    ],
    occDiseases: [],
    workInjuries: [],
  },
];

export const EXAM_PLANS: HealthExamPlan[] = [
  {
    id: 'PLAN-001',
    planCode: 'KSKDK-2026-01',
    planName: 'Kế hoạch KSKĐK năm 2026 – Đợt 1 (Phân xưởng SX & Bảo trì)',
    year: 2026,
    planType: 'periodic',
    facilityName: 'Bệnh viện Đa khoa tỉnh',
    facilityCode: 'BV-DHKT-01',
    facilityAddress: '123 Đường Nguyễn Huệ, TP. Hồ Chí Minh',
    scheduledStartDate: '2026-11-10',
    scheduledEndDate: '2026-11-15',
    targetGroups: ['Công nhân vận hành', 'Thợ bảo trì', 'Tổ trưởng ca'],
    departments: ['Phân xưởng sản xuất', 'Bảo trì'],
    examItems: [
      'Khám tổng quát (nội khoa)',
      'Đo huyết áp, nhịp tim',
      'Xét nghiệm máu (CBC, đường huyết, mỡ máu)',
      'Chức năng gan, thận',
      'X-quang phổi thẳng',
      'Đo thính lực (audiometry)',
      'Đo chức năng hô hấp (FEV1/FVC)',
      'Khám tai mũi họng',
      'Điện tim (ECG)',
    ],
    totalEmployees: 45,
    examinedCount: 0,
    passedCount: 0,
    failedCount: 0,
    absentCount: 0,
    status: 'approved',
    budget: 90000000,
    approvedBy: 'Giám đốc nhà máy',
    approvedDate: '2026-04-20',
    createdBy: 'Trưởng phòng ATMT',
    createdDate: '2026-04-10',
    notes: 'Ưu tiên NLĐ có yếu tố tiếp xúc nghề nghiệp (tiếng ồn, bụi, nhiệt). Đảm bảo 100% tham gia.',
    members: HEALTH_RECORDS.filter(r => ['Phân xưởng sản xuất', 'Bảo trì'].includes(r.department)).map((r, i) => ({
      employeeId: r.id,
      employeeCode: r.employeeCode,
      fullName: r.fullName,
      department: r.department,
      position: r.position,
      examItems: ['Khám tổng quát', 'Xét nghiệm máu', 'X-quang phổi', 'Đo thính lực'],
      examStatus: 'pending' as const,
    })),
  },
  {
    id: 'PLAN-002',
    planCode: 'KSKDK-2025-02',
    planName: 'Kế hoạch KSKĐK năm 2025 – Đợt 2 (Toàn nhà máy)',
    year: 2025,
    planType: 'periodic',
    facilityName: 'Bệnh viện Đa khoa tỉnh',
    facilityCode: 'BV-DHKT-01',
    facilityAddress: '123 Đường Nguyễn Huệ, TP. Hồ Chí Minh',
    scheduledStartDate: '2025-11-10',
    scheduledEndDate: '2025-11-25',
    actualStartDate: '2025-11-12',
    actualEndDate: '2025-11-22',
    targetGroups: ['Toàn bộ CBNV'],
    departments: ['Phân xưởng sản xuất', 'Kho vận', 'Bảo trì', 'Phòng KCS', 'Văn phòng'],
    examItems: [
      'Khám tổng quát (nội khoa)',
      'Đo huyết áp, nhịp tim',
      'Xét nghiệm máu toàn phần',
      'Chức năng gan, thận',
      'X-quang phổi',
      'Đo thính lực',
      'Khám phụ khoa (nữ)',
    ],
    totalEmployees: 120,
    examinedCount: 115,
    passedCount: 102,
    failedCount: 8,
    absentCount: 5,
    status: 'completed',
    budget: 240000000,
    actualCost: 228000000,
    approvedBy: 'Giám đốc nhà máy',
    approvedDate: '2025-10-15',
    createdBy: 'Trưởng phòng ATMT',
    createdDate: '2025-10-05',
    members: HEALTH_RECORDS.map(r => ({
      employeeId: r.id,
      employeeCode: r.employeeCode,
      fullName: r.fullName,
      department: r.department,
      position: r.position,
      examItems: ['Khám tổng quát', 'Xét nghiệm máu', 'X-quang phổi'],
      examStatus: r.id === 'HR-003' ? ('examined' as const) : ('examined' as const),
      healthClass: r.latestHealthClass,
      examDate: r.latestExamDate,
    })),
  },
  {
    id: 'PLAN-003',
    planCode: 'KSKBNN-2026-01',
    planName: 'Kế hoạch khám BNN 2026 – Đối tượng tiếp xúc tiếng ồn',
    year: 2026,
    planType: 'occ_disease',
    facilityName: 'Trung tâm Bệnh nghề nghiệp – BV Đa khoa tỉnh',
    scheduledStartDate: '2026-06-15',
    scheduledEndDate: '2026-06-20',
    targetGroups: ['NLĐ tiếp xúc tiếng ồn > 85 dB(A) trên 3 năm'],
    departments: ['Phân xưởng sản xuất', 'Bảo trì'],
    examItems: [
      'Đo thính lực thuần âm (Pure Tone Audiometry)',
      'Đo thính lực lời',
      'Nhĩ lượng đồ',
      'Khám tai mũi họng chuyên sâu',
      'X-quang tai',
    ],
    totalEmployees: 18,
    examinedCount: 0,
    passedCount: 0,
    failedCount: 0,
    absentCount: 0,
    status: 'draft',
    budget: 36000000,
    createdBy: 'BS. Sức khỏe nghề nghiệp',
    createdDate: '2026-04-20',
    members: HEALTH_RECORDS.filter(r => r.occExposures.some(e => e.category === 'noise')).map(r => ({
      employeeId: r.id,
      employeeCode: r.employeeCode,
      fullName: r.fullName,
      department: r.department,
      position: r.position,
      examItems: ['Đo thính lực thuần âm', 'Nhĩ lượng đồ', 'Khám TMH'],
      examStatus: 'pending' as const,
    })),
  },
  // ── Demo: Kế hoạch khám sau TNLĐ ──
  {
    id: 'PLAN-004',
    planCode: 'KSKTNLĐ-2026-01',
    planName: 'Kế hoạch khám phục hồi sau TNLĐ – Trần Văn Bình (INC-2026-04-001)',
    year: 2026,
    planType: 'post_accident',
    facilityName: 'Bệnh viện Đa khoa tỉnh',
    facilityCode: 'BV-DHKT-01',
    facilityAddress: '123 Đường Nguyễn Huệ, TP. Hồ Chí Minh',
    scheduledStartDate: '2026-04-25',
    scheduledEndDate: '2026-04-30',
    targetGroups: ['Nạn nhân TNLĐ đang điều trị'],
    departments: ['Phân xưởng sản xuất'],
    examItems: [
      'Khám tổng quát (nội khoa)',
      'Chụp X-quang ngón tay phải',
      'Xét nghiệm máu cơ bản (CBC, đường huyết)',
      'Khám chuyên khoa chỉnh hình',
      'Đánh giá khả năng phục hồi',
    ],
    totalEmployees: 1,
    examinedCount: 0,
    passedCount: 0,
    failedCount: 0,
    absentCount: 0,
    status: 'approved',
    budget: 2000000,
    approvedBy: 'Trưởng phòng ATMT',
    approvedDate: '2026-04-12',
    createdBy: 'System – Tự động tạo từ workflow TNLĐ',
    createdDate: '2026-04-11',
    notes: 'Tự động tạo từ workflow TNLĐ INC-2026-04-001. Liên kết với WI-002.',
    members: [
      {
        employeeId: 'HR-001',
        employeeCode: 'NV001',
        fullName: 'Trần Văn Bình',
        department: 'Phân xưởng sản xuất',
        position: 'Công nhân vận hành máy ép',
        examItems: ['Khám tổng quát', 'X-quang ngón tay', 'Khám chuyên khoa chỉnh hình'],
        scheduledDate: '2026-04-28',
        examStatus: 'pending',
        notes: 'Khám phục hồi sau TNLĐ – gãy ngón tay phải',
      },
    ],
  },
  {
    id: 'PLAN-005',
    planCode: 'KSKTNLĐ-2026-02',
    planName: 'Kế hoạch khám sau TNLĐ – Nguyễn Thị Lan (INC-2026-05-002)',
    year: 2026,
    planType: 'post_accident',
    facilityName: 'Phòng khám Đa khoa Khu vực',
    facilityCode: 'PK-KV-01',
    facilityAddress: 'Số 45 đường Nguyễn Huệ, KCN Tân Bình',
    scheduledStartDate: '2026-05-20',
    scheduledEndDate: '2026-05-22',
    targetGroups: ['Nạn nhân TNLĐ – hít hóa chất'],
    departments: ['Phòng Kiểm soát chất lượng'],
    examItems: [
      'Khám tổng quát (nội khoa)',
      'Khám tai mũi họng',
      'Xét nghiệm máu toàn phần',
      'Đánh giá hô hấp',
    ],
    totalEmployees: 1,
    examinedCount: 0,
    passedCount: 0,
    failedCount: 0,
    absentCount: 0,
    status: 'draft',
    budget: 1200000,
    createdBy: 'System – Tự động tạo từ workflow TNLĐ',
    createdDate: '2026-05-16',
    notes: 'Tự động tạo từ workflow TNLĐ INC-2026-05-002. Liên kết với WI-003.',
    members: [
      {
        employeeId: 'HR-002',
        employeeCode: 'NV002',
        fullName: 'Nguyễn Thị Lan',
        department: 'Phòng Kiểm soát chất lượng',
        position: 'Kỹ thuật viên QC',
        examItems: ['Khám TMH', 'Xét nghiệm máu', 'Đánh giá hô hấp'],
        scheduledDate: '2026-05-21',
        examStatus: 'pending',
        notes: 'Khám sau TNLĐ – hít hóa chất tẩy rửa, theo dõi đường hô hấp',
      },
    ],
  },
];

// ─── Exposure category labels ─────────────────────────────────────────────────
export const EXPOSURE_CATEGORY_LABELS: Record<OccExposure['category'], string> = {
  noise: '🔊 Tiếng ồn',
  dust: '🌫️ Bụi',
  chemical: '⚗️ Hóa chất',
  heat: '🌡️ Nhiệt độ cao',
  vibration: '📳 Rung',
  radiation: '☢️ Bức xạ',
  biological: '🦠 Sinh học',
};
export const EXPOSURE_CATEGORY_COLORS: Record<OccExposure['category'], string> = {
  noise: 'bg-orange-100 text-orange-700 border-orange-300',
  dust: 'bg-stone-100 text-stone-700 border-stone-300',
  chemical: 'bg-purple-100 text-purple-700 border-purple-300',
  heat: 'bg-red-100 text-red-700 border-red-300',
  vibration: 'bg-blue-100 text-blue-700 border-blue-300',
  radiation: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  biological: 'bg-green-100 text-green-700 border-green-300',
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
