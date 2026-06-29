// ─── Training Module – Types & Sample Data ────────────────────────────────────

export type TraineeType = 'internal' | 'contractor';
export type CourseCategory = 'legal' | 'internal' | 'contractor-induction';
export type CourseStatus = 'planned' | 'in-progress' | 'completed' | 'cancelled';
export type TraineeResult = 'pass' | 'fail' | 'absent' | 'pending';
export type CertStatus = 'valid' | 'expiring-soon' | 'expired' | 'not-issued';
export type TrainingTheme =
  | 'safety-general'
  | 'fire-prevention'
  | 'chemical'
  | 'electrical'
  | 'height-work'
  | 'confined-space'
  | 'forklift'
  | 'environment'
  | 'contractor-safety'
  | 'loto'
  | 'warehouse';

export interface TraineeRecord {
  id: string;
  traineeType: TraineeType;
  employeeCode?: string;
  contractorCode?: string;
  contractorCompany?: string;
  fullName: string;
  department: string;
  position: string;
  result?: TraineeResult;
  score?: number;
  certId?: string;
  certIssueDate?: string;
  certExpiryDate?: string;
  certStatus?: CertStatus;
  notes?: string;
}

export interface TrainingCourse {
  id: string;
  courseCode: string;
  name: string;
  category: CourseCategory;
  theme: TrainingTheme;
  legalGroup?: string;
  targetAudience: 'internal' | 'contractor' | 'both';
  description: string;
  objectives: string;
  content: string[];
  durationHours: number;
  validityPeriod: string;
  validityMonths: number;
  instructor: string;
  instructorOrg: string;
  location: string;
  scheduledStartDate: string;
  scheduledEndDate: string;
  maxParticipants: number;
  trainees: TraineeRecord[];
  status: CourseStatus;
  passingScore: number;
  materials: string[];
  linkedRiskIds?: string[];
  createdBy: string;
  createdDate: string;
  notes?: string;
}

export interface TrainingPlan {
  id: string;
  planCode: string;
  title: string;
  year: number;
  targetAudience: 'internal' | 'contractor' | 'both';
  description: string;
  courseIds: string[];
  totalPlannedTrainees: number;
  completedTrainees: number;
  status: 'draft' | 'approved' | 'in-progress' | 'completed';
  approvedBy?: string;
  approvedDate?: string;
  createdBy: string;
  createdDate: string;
}

// ─── Label maps ──────────────────────────────────────────────────────────────

export const COURSE_CATEGORY_LABELS: Record<CourseCategory, string> = {
  legal: 'Đào tạo Pháp luật AT',
  internal: 'Đào tạo Nội bộ',
  'contractor-induction': 'An toàn Nhà thầu',
};

export const COURSE_CATEGORY_COLORS: Record<CourseCategory, string> = {
  legal: 'bg-blue-100 text-blue-700 border-blue-300',
  internal: 'bg-purple-100 text-purple-700 border-purple-300',
  'contractor-induction': 'bg-orange-100 text-orange-700 border-orange-300',
};

export const AUDIENCE_LABELS: Record<string, string> = {
  internal: 'Nội bộ',
  contractor: 'Nhà thầu',
  both: 'Nội bộ & Nhà thầu',
};

export const AUDIENCE_COLORS: Record<string, string> = {
  internal: 'bg-teal-100 text-teal-700',
  contractor: 'bg-amber-100 text-amber-700',
  both: 'bg-indigo-100 text-indigo-700',
};

export const COURSE_STATUS_LABELS: Record<CourseStatus, string> = {
  planned: 'Đã lên kế hoạch',
  'in-progress': 'Đang thực hiện',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
};

export const COURSE_STATUS_COLORS: Record<CourseStatus, string> = {
  planned: 'bg-gray-100 text-gray-700',
  'in-progress': 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export const CERT_STATUS_LABELS: Record<CertStatus, string> = {
  valid: 'Còn hiệu lực',
  'expiring-soon': 'Sắp hết hạn',
  expired: 'Đã hết hạn',
  'not-issued': 'Chưa cấp',
};

export const CERT_STATUS_COLORS: Record<CertStatus, string> = {
  valid: 'bg-green-100 text-green-700 border-green-300',
  'expiring-soon': 'bg-yellow-100 text-yellow-700 border-yellow-300',
  expired: 'bg-red-100 text-red-700 border-red-300',
  'not-issued': 'bg-gray-100 text-gray-600 border-gray-300',
};

export const RESULT_LABELS: Record<TraineeResult, string> = {
  pass: 'Đạt',
  fail: 'Không đạt',
  absent: 'Vắng mặt',
  pending: 'Chờ kết quả',
};

export const RESULT_COLORS: Record<TraineeResult, string> = {
  pass: 'bg-green-100 text-green-700',
  fail: 'bg-red-100 text-red-700',
  absent: 'bg-gray-100 text-gray-600',
  pending: 'bg-yellow-100 text-yellow-700',
};

export const THEME_LABELS: Record<TrainingTheme, string> = {
  'safety-general': 'An toàn lao động tổng hợp',
  'fire-prevention': 'Phòng cháy chữa cháy',
  chemical: 'An toàn hóa chất',
  electrical: 'An toàn điện',
  'height-work': 'Làm việc trên cao',
  'confined-space': 'Không gian hạn chế',
  forklift: 'Vận hành xe nâng',
  environment: 'Môi trường',
  'contractor-safety': 'An toàn nhà thầu',
  loto: 'LOTO – Khóa cách ly năng lượng',
  warehouse: 'An toàn kho vận',
};

// ─── Sample Data ──────────────────────────────────────────────────────────────

export const SAMPLE_COURSES: TrainingCourse[] = [
  {
    id: 'TRN-001',
    courseCode: 'TRN-2026-001',
    name: 'An toàn lao động Nhóm 3 – Vận hành máy móc, thiết bị có yêu cầu nghiêm ngặt',
    category: 'legal',
    theme: 'safety-general',
    legalGroup: 'Nhóm 3',
    targetAudience: 'internal',
    description: 'Khóa đào tạo theo Nghị định 44/2016/NĐ-CP, dành cho người lao động vận hành các thiết bị có yêu cầu nghiêm ngặt về an toàn.',
    objectives: 'Nắm vững quy định pháp luật về ATLĐ, nhận diện nguy hiểm, vận hành an toàn thiết bị.',
    content: [
      'Luật An toàn, vệ sinh lao động 2015',
      'Nhận diện và đánh giá rủi ro tại nơi làm việc',
      'Quy trình vận hành an toàn máy móc – thiết bị',
      'Sử dụng và bảo quản PPE đúng cách',
      'Sơ cứu và ứng phó khẩn cấp tại hiện trường',
    ],
    durationHours: 24,
    validityPeriod: '2 năm',
    validityMonths: 24,
    instructor: 'TS. Nguyễn Hoài Nam',
    instructorOrg: 'Trung tâm Huấn luyện ATLĐ Hà Nội',
    location: 'Hội trường A – Tầng 2 Nhà máy',
    scheduledStartDate: '2026-01-15',
    scheduledEndDate: '2026-01-17',
    maxParticipants: 20,
    passingScore: 60,
    materials: ['Tài liệu Nghị định 44', 'Sách bài tập thực hành', 'Video an toàn máy móc'],
    status: 'completed',
    createdBy: 'Nguyễn Văn An',
    createdDate: '2025-12-20',
    trainees: [
      { id: 'tr1', traineeType: 'internal', employeeCode: 'NV001', fullName: 'Trần Văn B', department: 'Phân xưởng sản xuất', position: 'Công nhân vận hành máy', result: 'pass', score: 85, certId: 'CERT-001', certIssueDate: '2026-01-18', certExpiryDate: '2028-01-18', certStatus: 'valid' },
      { id: 'tr2', traineeType: 'internal', employeeCode: 'NV005', fullName: 'Đặng Văn Phú', department: 'Phân xưởng sản xuất', position: 'Công nhân vận hành máy', result: 'pass', score: 72, certId: 'CERT-002', certIssueDate: '2026-01-18', certExpiryDate: '2028-01-18', certStatus: 'valid' },
      { id: 'tr3', traineeType: 'internal', employeeCode: 'NV006', fullName: 'Trần Thị Lan', department: 'Phân xưởng sản xuất', position: 'Công nhân SX', result: 'pass', score: 78, certId: 'CERT-003', certIssueDate: '2026-01-18', certExpiryDate: '2028-01-18', certStatus: 'valid' },
      { id: 'tr4', traineeType: 'internal', employeeCode: 'NV007', fullName: 'Lê Công Dũng', department: 'Phân xưởng sản xuất', position: 'Tổ trưởng SX', result: 'pass', score: 91, certId: 'CERT-004', certIssueDate: '2026-01-18', certExpiryDate: '2028-01-18', certStatus: 'valid' },
      { id: 'tr5', traineeType: 'internal', employeeCode: 'NV008', fullName: 'Hoàng Văn Quân', department: 'Phân xưởng SX B', position: 'Công nhân vận hành', result: 'pass', score: 65, certId: 'CERT-005', certIssueDate: '2026-01-18', certExpiryDate: '2028-01-18', certStatus: 'valid' },
      { id: 'tr6', traineeType: 'internal', employeeCode: 'NV009', fullName: 'Nguyễn Thị Minh', department: 'Phân xưởng SX B', position: 'Công nhân SX', result: 'fail', score: 45, certStatus: 'not-issued', notes: 'Chưa đạt, cần đăng ký học lại' },
      { id: 'tr7', traineeType: 'internal', employeeCode: 'NV010', fullName: 'Bùi Văn Hải', department: 'Phân xưởng gia công', position: 'Vận hành CNC', result: 'pass', score: 80, certId: 'CERT-006', certIssueDate: '2026-01-18', certExpiryDate: '2028-01-18', certStatus: 'valid' },
      { id: 'tr8', traineeType: 'internal', employeeCode: 'NV011', fullName: 'Phạm Thị Thu', department: 'Phân xưởng gia công', position: 'Công nhân SX', result: 'absent', certStatus: 'not-issued', notes: 'Nghỉ phép, cần sắp xếp học bù' },
    ],
  },
  {
    id: 'TRN-002',
    courseCode: 'TRN-2026-002',
    name: 'Phòng cháy Chữa cháy – Cơ bản & Thực hành chữa cháy',
    category: 'legal',
    theme: 'fire-prevention',
    legalGroup: 'PCCC',
    targetAudience: 'both',
    description: 'Khóa đào tạo PCCC theo Nghị định 136/2020/NĐ-CP, kết hợp lý thuyết và thực hành. Áp dụng cho cả nhân viên nội bộ và nhân sự nhà thầu.',
    objectives: 'Nắm vững quy trình báo cháy, sơ tán, sử dụng bình chữa cháy. Biết cách ứng phó đám cháy nhỏ tại hiện trường.',
    content: [
      'Kiến thức cơ bản về phòng cháy chữa cháy',
      'Hệ thống báo cháy và thiết bị PCCC',
      'Quy trình sơ tán khẩn cấp',
      'Thực hành sử dụng bình chữa cháy CO2 và ABC',
      'Quy định pháp luật về PCCC tại cơ sở sản xuất',
    ],
    durationHours: 16,
    validityPeriod: '1 năm',
    validityMonths: 12,
    instructor: 'Đại úy Trần Văn Hùng',
    instructorOrg: 'Phòng Cảnh sát PCCC & CNCH Quận 9',
    location: 'Sân bãi – Khu vực đào tạo ngoài trời',
    scheduledStartDate: '2026-04-25',
    scheduledEndDate: '2026-04-26',
    maxParticipants: 30,
    passingScore: 70,
    materials: ['Giáo trình PCCC cơ sở', 'Sổ tay hướng dẫn thoát hiểm', 'Video thực hành chữa cháy'],
    status: 'in-progress',
    createdBy: 'Hoàng Văn Em',
    createdDate: '2026-04-01',
    trainees: [
      { id: 'tr9', traineeType: 'internal', employeeCode: 'NV001', fullName: 'Trần Văn B', department: 'Phân xưởng sản xuất', position: 'Công nhân vận hành', result: 'pending' },
      { id: 'tr10', traineeType: 'internal', employeeCode: 'NV003', fullName: 'Lê Văn E', department: 'Bộ phận kho vận', position: 'Trưởng kho', result: 'pending', certId: 'CERT-EXP-001', certIssueDate: '2025-04-20', certExpiryDate: '2026-05-10', certStatus: 'expiring-soon', notes: 'Chứng chỉ PCCC cũ sắp hết hạn' },
      { id: 'tr11', traineeType: 'internal', employeeCode: 'NV004', fullName: 'Phạm Thị G', department: 'Phân xưởng hóa chất', position: 'Công nhân xử lý hóa chất', result: 'pending' },
      { id: 'tr12', traineeType: 'internal', employeeCode: 'NV012', fullName: 'Nguyễn Văn Khoa', department: 'Phòng Kỹ thuật', position: 'Kỹ sư bảo trì', result: 'pending' },
      { id: 'tr13', traineeType: 'contractor', contractorCode: 'NT-001', contractorCompany: 'Công ty XD Hoàng Long', fullName: 'Nguyễn Đức Hùng', department: 'Thi công xây dựng', position: 'Tổ trưởng thi công', result: 'pending' },
      { id: 'tr14', traineeType: 'contractor', contractorCode: 'NT-002', contractorCompany: 'Công ty Điện Nhật Bình', fullName: 'Trần Minh Khoa', department: 'Kỹ thuật điện', position: 'Kỹ thuật viên điện', result: 'pending' },
      { id: 'tr15', traineeType: 'contractor', contractorCode: 'NT-003', contractorCompany: 'Công ty DV Sạch Việt', fullName: 'Lê Thị Hoa', department: 'Vệ sinh CN', position: 'Công nhân VS', result: 'pending', certId: 'CERT-EXP-002', certIssueDate: '2025-02-10', certExpiryDate: '2026-02-10', certStatus: 'expired', notes: 'Chứng chỉ đã hết hạn từ 10/02/2026' },
      { id: 'tr16', traineeType: 'contractor', contractorCode: 'NT-004', contractorCompany: 'Công ty XD Hoàng Long', fullName: 'Phạm Văn Sơn', department: 'Thi công', position: 'Thợ hàn', result: 'pending' },
    ],
  },
  {
    id: 'TRN-003',
    courseCode: 'TRN-2026-003',
    name: 'Làm việc trên cao – An toàn chống ngã & Cứu hộ',
    category: 'legal',
    theme: 'height-work',
    legalGroup: 'Nhóm đặc thù',
    targetAudience: 'internal',
    description: 'Khóa đào tạo chuyên sâu về an toàn khi làm việc ở độ cao từ 2m trở lên, theo QCVN 18:2014/BLĐTBXH.',
    objectives: 'Sử dụng đúng dây an toàn, hiểu nguyên tắc anchor point, kỹ năng cứu hộ khi làm việc trên cao.',
    content: [
      'Pháp luật về an toàn làm việc trên cao',
      'Phân loại và kiểm tra thiết bị chống ngã (dây, móc, anchor)',
      'Quy trình lập kế hoạch làm việc trên cao',
      'Kỹ thuật thao tác an toàn trên giàn giáo, thang',
      'Thực hành cứu hộ người bị treo lơ lửng',
    ],
    durationHours: 16,
    validityPeriod: '2 năm',
    validityMonths: 24,
    instructor: 'KS. Vũ Minh Đức',
    instructorOrg: 'Trung tâm An toàn Lao động Quốc gia',
    location: 'Trường thực hành – Khu vực tháp đào tạo',
    scheduledStartDate: '2026-05-15',
    scheduledEndDate: '2026-05-16',
    maxParticipants: 15,
    passingScore: 70,
    materials: ['Hướng dẫn kỹ thuật làm việc trên cao', 'Catalog thiết bị 3M/Petzl'],
    status: 'planned',
    createdBy: 'Nguyễn Văn An',
    createdDate: '2026-04-10',
    linkedRiskIds: ['RISK-002'],
    trainees: [
      { id: 'tr17', traineeType: 'internal', employeeCode: 'NV002', fullName: 'Nguyễn Thị C', department: 'Phân xưởng sản xuất', position: 'Kỹ thuật viên bảo trì', certId: 'CERT-EXP-003', certIssueDate: '2024-03-15', certExpiryDate: '2026-03-15', certStatus: 'expired', notes: 'Chứng chỉ đã hết hạn 15/03/2026 – ưu tiên đào tạo lại' },
      { id: 'tr18', traineeType: 'internal', employeeCode: 'NV012', fullName: 'Nguyễn Văn Khoa', department: 'Phòng Kỹ thuật', position: 'Kỹ sư bảo trì' },
      { id: 'tr19', traineeType: 'internal', employeeCode: 'NV013', fullName: 'Đỗ Minh Tuấn', department: 'Phòng ATMT', position: 'Chuyên viên ATMT' },
      { id: 'tr20', traineeType: 'internal', employeeCode: 'NV014', fullName: 'Trương Văn Nam', department: 'Phân xưởng SX B', position: 'Tổ trưởng bảo dưỡng' },
      { id: 'tr21', traineeType: 'internal', employeeCode: 'NV015', fullName: 'Lê Thị Xuân', department: 'Phòng Kỹ thuật', position: 'Kỹ thuật viên' },
    ],
    notes: 'Ưu tiên đào tạo lại cho Nguyễn Thị C (NV002) do chứng chỉ đã hết hạn. Liên quan đến mối nguy RISK-002.',
  },
  {
    id: 'TRN-004',
    courseCode: 'TRN-2026-004',
    name: 'An toàn điện – Nhóm 4 (Vận hành, thử nghiệm thiết bị điện)',
    category: 'legal',
    theme: 'electrical',
    legalGroup: 'Nhóm 4',
    targetAudience: 'internal',
    description: 'Đào tạo an toàn điện cho người lao động trực tiếp vận hành, thử nghiệm và sửa chữa thiết bị điện theo QCVN 01:2008/BCT.',
    objectives: 'Hiểu rõ nguy cơ điện, nắm vững quy trình an toàn điện 5 bước, biết sơ cứu người bị điện giật.',
    content: [
      'Nguyên lý cơ bản về điện và các dạng tai nạn điện',
      'Quy trình 5 bước an toàn điện (cắt điện, kiểm tra, nối đất, rào chắn, biển báo)',
      'Thiết bị bảo vệ cá nhân trong công việc điện',
      'Thực hành sơ cứu người bị điện giật',
      'Quy định pháp luật về an toàn điện',
    ],
    durationHours: 20,
    validityPeriod: '2 năm',
    validityMonths: 24,
    instructor: 'ThS. Phạm Quang Hiếu',
    instructorOrg: 'Trung tâm Đào tạo EVN',
    location: 'Phòng thực hành điện – Tầng 1 Nhà kỹ thuật',
    scheduledStartDate: '2026-06-10',
    scheduledEndDate: '2026-06-12',
    maxParticipants: 12,
    passingScore: 70,
    materials: ['Giáo trình an toàn điện QCVN', 'Tài liệu thực hành'],
    status: 'planned',
    createdBy: 'Nguyễn Văn An',
    createdDate: '2026-04-15',
    linkedRiskIds: ['RISK-001'],
    trainees: [
      { id: 'tr22', traineeType: 'internal', employeeCode: 'NV002', fullName: 'Nguyễn Thị C', department: 'Phân xưởng sản xuất', position: 'Kỹ thuật viên bảo trì', certId: 'CERT-007', certIssueDate: '2025-09-10', certExpiryDate: '2027-09-10', certStatus: 'valid', notes: 'Đăng ký gia hạn sớm cho chu kỳ 2027' },
      { id: 'tr23', traineeType: 'internal', employeeCode: 'NV012', fullName: 'Nguyễn Văn Khoa', department: 'Phòng Kỹ thuật', position: 'Kỹ sư bảo trì' },
      { id: 'tr24', traineeType: 'internal', employeeCode: 'NV016', fullName: 'Vũ Thị Phương', department: 'Phòng QA', position: 'Kỹ sư QA' },
      { id: 'tr25', traineeType: 'internal', employeeCode: 'NV017', fullName: 'Bùi Đức Minh', department: 'Phân xưởng SX A', position: 'Kỹ thuật viên điện' },
    ],
  },
  {
    id: 'TRN-005',
    courseCode: 'TRN-2026-005',
    name: 'LOTO – Khóa & Gắn thẻ cách ly năng lượng (Lockout/Tagout)',
    category: 'internal',
    theme: 'loto',
    targetAudience: 'internal',
    description: 'Đào tạo nội bộ quy trình LOTO (Lockout/Tagout) theo tiêu chuẩn OSHA 1910.147. Được tổ chức sau sự cố INC-001.',
    objectives: 'Nắm vững 6 bước quy trình LOTO, biết sử dụng thiết bị khóa/thẻ, ngăn chặn vận hành bất ngờ trong bảo trì.',
    content: [
      'Tổng quan về sự cố năng lượng nguy hiểm và LOTO',
      '6 bước quy trình LOTO chuẩn',
      'Phân loại và sử dụng thiết bị LOTO (khóa, thẻ, hộp LOTO)',
      'LOTO cho nhiều điểm năng lượng và nhiều người',
      'Kiểm tra và thực hành LOTO tại hiện trường',
    ],
    durationHours: 8,
    validityPeriod: '1 năm',
    validityMonths: 12,
    instructor: 'Trần Văn C',
    instructorOrg: 'Phòng ATMT – Nội bộ',
    location: 'Hội trường B + Phân xưởng SX A (thực hành)',
    scheduledStartDate: '2026-02-20',
    scheduledEndDate: '2026-02-20',
    maxParticipants: 25,
    passingScore: 70,
    materials: ['Quy trình LOTO nội bộ QT-ATMT-005', 'Bộ thiết bị LOTO demo'],
    status: 'completed',
    createdBy: 'Trần Văn C',
    createdDate: '2026-02-01',
    linkedRiskIds: ['RISK-003'],
    trainees: [
      { id: 'tr26', traineeType: 'internal', employeeCode: 'NV001', fullName: 'Trần Văn B', department: 'Phân xưởng sản xuất', position: 'Công nhân vận hành', result: 'pass', score: 88, certId: 'CERT-008', certIssueDate: '2026-02-20', certExpiryDate: '2027-02-20', certStatus: 'valid' },
      { id: 'tr27', traineeType: 'internal', employeeCode: 'NV005', fullName: 'Đặng Văn Phú', department: 'Phân xưởng sản xuất', position: 'Công nhân vận hành', result: 'pass', score: 75, certId: 'CERT-009', certIssueDate: '2026-02-20', certExpiryDate: '2027-02-20', certStatus: 'valid' },
      { id: 'tr28', traineeType: 'internal', employeeCode: 'NV006', fullName: 'Trần Thị Lan', department: 'Phân xưởng sản xuất', position: 'Công nhân SX', result: 'pass', score: 82, certId: 'CERT-010', certIssueDate: '2026-02-20', certExpiryDate: '2027-02-20', certStatus: 'valid' },
      { id: 'tr29', traineeType: 'internal', employeeCode: 'NV007', fullName: 'Lê Công Dũng', department: 'Phân xưởng sản xuất', position: 'Tổ trưởng SX', result: 'pass', score: 95, certId: 'CERT-011', certIssueDate: '2026-02-20', certExpiryDate: '2027-02-20', certStatus: 'valid' },
      { id: 'tr30', traineeType: 'internal', employeeCode: 'NV008', fullName: 'Hoàng Văn Quân', department: 'Phân xưởng SX B', position: 'Công nhân vận hành', result: 'pass', score: 70, certId: 'CERT-012', certIssueDate: '2026-02-20', certExpiryDate: '2027-02-20', certStatus: 'valid' },
      { id: 'tr31', traineeType: 'internal', employeeCode: 'NV010', fullName: 'Bùi Văn Hải', department: 'Phân xưởng gia công', position: 'Vận hành CNC', result: 'pass', score: 79, certId: 'CERT-013', certIssueDate: '2026-02-20', certExpiryDate: '2027-02-20', certStatus: 'valid' },
      { id: 'tr32', traineeType: 'internal', employeeCode: 'NV012', fullName: 'Nguyễn Văn Khoa', department: 'Phòng Kỹ thuật', position: 'Kỹ sư bảo trì', result: 'fail', score: 55, certStatus: 'not-issued', notes: 'Chưa đạt 70%, cần học lại' },
    ],
  },
  {
    id: 'TRN-006',
    courseCode: 'TRN-2026-006',
    name: 'Định hướng An toàn Nhà thầu – Nhận diện mối nguy & Quy định vào công trường',
    category: 'contractor-induction',
    theme: 'contractor-safety',
    targetAudience: 'contractor',
    description: 'Chương trình định hướng an toàn bắt buộc cho toàn bộ nhân sự nhà thầu trước khi được cấp phép vào làm việc tại nhà máy.',
    objectives: 'Hiểu các quy định ATLĐ của nhà máy, nhận diện mối nguy trong môi trường sản xuất hóa chất, biết quy trình ứng phó khẩn cấp.',
    content: [
      'Quy định nội quy nhà máy và điều kiện ra/vào',
      'Nhận diện biển cảnh báo và khu vực nguy hiểm',
      'Yêu cầu PPE bắt buộc theo từng khu vực',
      'Quy trình báo cáo sự cố và thoát nạn',
      'Bài kiểm tra nhận thức an toàn',
    ],
    durationHours: 4,
    validityPeriod: '6 tháng',
    validityMonths: 6,
    instructor: 'Ngô Thị Lan',
    instructorOrg: 'Phòng ATMT – Ban Quản lý Dự án',
    location: 'Phòng họp Cổng 1',
    scheduledStartDate: '2026-04-22',
    scheduledEndDate: '2026-04-22',
    maxParticipants: 20,
    passingScore: 80,
    materials: ['Sổ tay An toàn Nhà thầu 2026', 'Tờ rơi bản đồ sơ tán', 'Thẻ nhận diện mối nguy'],
    status: 'in-progress',
    createdBy: 'Ngô Thị Lan',
    createdDate: '2026-04-15',
    trainees: [
      { id: 'tr33', traineeType: 'contractor', contractorCode: 'NT-001', contractorCompany: 'Công ty XD Hoàng Long', fullName: 'Nguyễn Đức Hùng', department: 'Thi công', position: 'Tổ trưởng thi công', result: 'pass', score: 85, certId: 'CERT-NT-001', certIssueDate: '2026-04-22', certExpiryDate: '2026-10-22', certStatus: 'valid' },
      { id: 'tr34', traineeType: 'contractor', contractorCode: 'NT-004', contractorCompany: 'Công ty XD Hoàng Long', fullName: 'Phạm Văn Sơn', department: 'Thi công', position: 'Thợ hàn', result: 'pass', score: 82, certId: 'CERT-NT-002', certIssueDate: '2026-04-22', certExpiryDate: '2026-10-22', certStatus: 'valid' },
      { id: 'tr35', traineeType: 'contractor', contractorCode: 'NT-002', contractorCompany: 'Công ty Điện Nhật Bình', fullName: 'Trần Minh Khoa', department: 'Kỹ thuật điện', position: 'KTV điện', result: 'pending', certId: 'CERT-NT-EXP-001', certIssueDate: '2025-10-20', certExpiryDate: '2026-05-31', certStatus: 'expiring-soon', notes: 'Thẻ cũ sắp hết hạn 31/05/2026' },
      { id: 'tr36', traineeType: 'contractor', contractorCode: 'NT-005', contractorCompany: 'Công ty Cơ điện ABC', fullName: 'Đặng Quốc Tuấn', department: 'Bảo trì', position: 'Thợ cơ khí', result: 'pass', score: 90, certId: 'CERT-NT-003', certIssueDate: '2026-04-22', certExpiryDate: '2026-10-22', certStatus: 'valid' },
      { id: 'tr37', traineeType: 'contractor', contractorCode: 'NT-006', contractorCompany: 'Công ty DV Sạch Việt', fullName: 'Ngô Thị Mai', department: 'Vệ sinh CN', position: 'Tổ trưởng VS', result: 'fail', score: 65, certStatus: 'not-issued', notes: 'Chưa đạt 80%, không được cấp phép vào khu vực hóa chất' },
      { id: 'tr38', traineeType: 'contractor', contractorCode: 'NT-003', contractorCompany: 'Công ty DV Sạch Việt', fullName: 'Lê Thị Hoa', department: 'Vệ sinh CN', position: 'Công nhân VS', result: 'pending' },
    ],
  },
  {
    id: 'TRN-007',
    courseCode: 'TRN-2026-007',
    name: 'An toàn hóa chất – Nhóm 5 (Tiếp xúc trực tiếp với hóa chất độc hại)',
    category: 'legal',
    theme: 'chemical',
    legalGroup: 'Nhóm 5',
    targetAudience: 'internal',
    description: 'Đào tạo chuyên sâu về an toàn hóa chất theo QCVN 05-MT:2013, dành cho nhân viên làm việc trực tiếp với hóa chất độc hại.',
    objectives: 'Nhận diện hóa chất nguy hiểm qua nhãn GHS, đọc và hiểu SDS, ứng phó tràn đổ hóa chất, sơ cứu phơi nhiễm hóa chất.',
    content: [
      'Hệ thống GHS và cách đọc nhãn hóa chất',
      'Đọc và sử dụng tài liệu SDS (Safety Data Sheet)',
      'PPE chuyên dụng cho hóa chất và cách kiểm tra',
      'Quy trình xử lý tràn đổ và sự cố hóa chất',
      'Sơ cứu khi tiếp xúc hóa chất (mắt, da, hít phải)',
    ],
    durationHours: 24,
    validityPeriod: '2 năm',
    validityMonths: 24,
    instructor: 'PGS.TS Nguyễn Thị Hương',
    instructorOrg: 'Viện Hóa học Công nghiệp Việt Nam',
    location: 'Hội trường A + Phòng lab thực hành',
    scheduledStartDate: '2026-07-10',
    scheduledEndDate: '2026-07-12',
    maxParticipants: 15,
    passingScore: 70,
    materials: ['Giáo trình GHS-SDS', 'Bộ Kit nhận diện hóa chất'],
    status: 'planned',
    createdBy: 'Nguyễn Văn An',
    createdDate: '2026-04-20',
    linkedRiskIds: ['RISK-004'],
    trainees: [
      { id: 'tr39', traineeType: 'internal', employeeCode: 'NV004', fullName: 'Phạm Thị G', department: 'Phân xưởng hóa chất', position: 'Công nhân xử lý hóa chất', certId: 'CERT-014', certIssueDate: '2025-10-15', certExpiryDate: '2026-06-15', certStatus: 'expiring-soon', notes: 'Chứng chỉ hết hạn 15/06/2026' },
      { id: 'tr40', traineeType: 'internal', employeeCode: 'NV018', fullName: 'Lý Văn Thanh', department: 'Phân xưởng hóa chất', position: 'Kỹ sư hóa chất' },
      { id: 'tr41', traineeType: 'internal', employeeCode: 'NV019', fullName: 'Đinh Thị Hồng', department: 'Phân xưởng hóa chất', position: 'Công nhân pha chế' },
      { id: 'tr42', traineeType: 'internal', employeeCode: 'NV020', fullName: 'Cao Văn Bình', department: 'Phân xưởng hóa chất', position: 'Quản lý kho hóa chất' },
    ],
    notes: 'Ưu tiên đào tạo Phạm Thị G (NV004) vì chứng chỉ sắp hết hạn. Liên quan mối nguy RISK-004.',
  },
  {
    id: 'TRN-008',
    courseCode: 'TRN-2026-008',
    name: 'Vận hành xe nâng – Nâng hạ hàng hóa an toàn',
    category: 'legal',
    theme: 'forklift',
    legalGroup: 'Thiết bị nâng',
    targetAudience: 'internal',
    description: 'Đào tạo lái xe nâng đúng kỹ thuật, an toàn theo QCVN 22:2010/BLĐTBXH. Kết hợp lý thuyết và lái thực hành.',
    objectives: 'Lái xe nâng an toàn đúng kỹ thuật, kiểm tra xe trước khi vận hành, xử lý tình huống khẩn cấp.',
    content: [
      'Cấu tạo và nguyên lý vận hành xe nâng',
      'Kiểm tra trước ca (pre-shift inspection)',
      'Kỹ thuật nâng hạ, vào kệ, di chuyển hàng hóa',
      'Quy tắc giao thông trong kho và sân bãi',
      'Bài thi lái thực hành – kiểm tra năng lực',
    ],
    durationHours: 20,
    validityPeriod: '3 năm',
    validityMonths: 36,
    instructor: 'KS. Trương Minh Quang',
    instructorOrg: 'Trung tâm Đào tạo Lái xe An Thái',
    location: 'Bãi thực hành xe nâng – Khu A kho',
    scheduledStartDate: '2026-03-10',
    scheduledEndDate: '2026-03-12',
    maxParticipants: 8,
    passingScore: 75,
    materials: ['Giáo trình lái xe nâng cơ bản', 'Bảng checklist kiểm tra xe'],
    status: 'completed',
    createdBy: 'Trần Văn C',
    createdDate: '2026-02-15',
    trainees: [
      { id: 'tr43', traineeType: 'internal', employeeCode: 'NV003', fullName: 'Lê Văn E', department: 'Bộ phận kho vận', position: 'Trưởng kho', result: 'pass', score: 88, certId: 'CERT-015', certIssueDate: '2026-03-13', certExpiryDate: '2029-03-13', certStatus: 'valid' },
      { id: 'tr44', traineeType: 'internal', employeeCode: 'NV021', fullName: 'Nguyễn Hữu Lộc', department: 'Bộ phận kho vận', position: 'Lái xe nâng', result: 'pass', score: 92, certId: 'CERT-016', certIssueDate: '2026-03-13', certExpiryDate: '2029-03-13', certStatus: 'valid' },
      { id: 'tr45', traineeType: 'internal', employeeCode: 'NV022', fullName: 'Trần Thị Kim', department: 'Bộ phận kho vận', position: 'Nhân viên kho', result: 'pass', score: 78, certId: 'CERT-017', certIssueDate: '2026-03-13', certExpiryDate: '2029-03-13', certStatus: 'valid' },
    ],
  },
];

export const SAMPLE_PLANS: TrainingPlan[] = [
  {
    id: 'PLAN-001',
    planCode: 'PLAN-2026-001',
    title: 'Kế hoạch Đào tạo HSSE Nội bộ Năm 2026',
    year: 2026,
    targetAudience: 'internal',
    description: 'Kế hoạch đào tạo an toàn tổng thể cho toàn thể CBCNV nhà máy năm 2026. Bao gồm các khóa pháp luật bắt buộc và đào tạo nội bộ nâng cao năng lực.',
    courseIds: ['TRN-001', 'TRN-002', 'TRN-003', 'TRN-004', 'TRN-005', 'TRN-007', 'TRN-008'],
    totalPlannedTrainees: 85,
    completedTrainees: 32,
    status: 'in-progress',
    approvedBy: 'Giám đốc Nhà máy',
    approvedDate: '2025-12-30',
    createdBy: 'Nguyễn Văn An',
    createdDate: '2025-12-01',
  },
  {
    id: 'PLAN-002',
    planCode: 'PLAN-2026-002',
    title: 'Kế hoạch Đào tạo An toàn Nhà thầu Năm 2026',
    year: 2026,
    targetAudience: 'contractor',
    description: 'Chương trình đào tạo và cấp phép cho nhân sự nhà thầu làm việc tại nhà máy. Bao gồm định hướng an toàn và các khóa chuyên đề.',
    courseIds: ['TRN-002', 'TRN-006'],
    totalPlannedTrainees: 40,
    completedTrainees: 10,
    status: 'in-progress',
    approvedBy: 'Trưởng phòng ATMT',
    approvedDate: '2026-01-15',
    createdBy: 'Ngô Thị Lan',
    createdDate: '2026-01-05',
  },
];

// ─── Dept completion stats for report ────────────────────────────────────────
export const DEPT_STATS = [
  { dept: 'Phòng ATMT', planned: 8, completed: 8, rate: 100 },
  { dept: 'Bộ phận kho vận', planned: 10, completed: 9, rate: 90 },
  { dept: 'Phân xưởng SX A', planned: 20, completed: 17, rate: 85 },
  { dept: 'Phòng Kỹ thuật', planned: 12, completed: 9, rate: 75 },
  { dept: 'Phân xưởng SX B', planned: 18, completed: 13, rate: 72 },
  { dept: 'Phân xưởng hóa chất', planned: 12, completed: 8, rate: 67 },
  { dept: 'Phòng QA', planned: 8, completed: 5, rate: 63 },
];

// ─── Training Matrix Types ────────────────────────────────────────────────────

export type TrainingCycle = 'once' | '6months' | '1year' | '2years' | '3years';

export const CYCLE_LABELS: Record<TrainingCycle, string> = {
  once: '1 lần',
  '6months': '6 tháng',
  '1year': '1 năm',
  '2years': '2 năm',
  '3years': '3 năm',
};

export const CYCLE_SHORT: Record<TrainingCycle, string> = {
  once: '1 lần',
  '6months': '6T',
  '1year': '1N',
  '2years': '2N',
  '3years': '3N',
};

export interface MatrixCourseRequirement {
  courseTheme: TrainingTheme;
  courseName: string;
  category: CourseCategory;
  legalGroup?: string;
  cycle: TrainingCycle;
  linkedRiskIds?: string[];
}

export interface TrainingMatrixRow {
  id: string;
  position: string;
  department: string;
  riskLevel: 'high' | 'medium' | 'low';
  requirements: MatrixCourseRequirement[];
}

export type AutoPlanReason =
  | 'cert-expired'
  | 'cert-expiring'
  | 'new-employee'
  | 'risk-triggered'
  | 'first-time';

export const AUTO_PLAN_REASON_LABELS: Record<AutoPlanReason, string> = {
  'cert-expired': 'Chứng chỉ đã hết hạn',
  'cert-expiring': 'Chứng chỉ sắp hết hạn (<60 ngày)',
  'new-employee': 'Nhân viên mới / Đổi vị trí',
  'risk-triggered': 'Mối nguy HIRA phát sinh',
  'first-time': 'Chưa từng đào tạo',
};

export const AUTO_PLAN_REASON_COLORS: Record<AutoPlanReason, string> = {
  'cert-expired': 'bg-red-100 text-red-700 border-red-300',
  'cert-expiring': 'bg-yellow-100 text-yellow-700 border-yellow-300',
  'new-employee': 'bg-blue-100 text-blue-700 border-blue-300',
  'risk-triggered': 'bg-orange-100 text-orange-700 border-orange-300',
  'first-time': 'bg-purple-100 text-purple-700 border-purple-300',
};

export interface AutoPlanItem {
  id: string;
  employeeCode: string;
  fullName: string;
  department: string;
  position: string;
  requiredCourse: string;
  courseTheme: TrainingTheme;
  reason: AutoPlanReason;
  currentCertExpiry?: string;
  daysUntilExpiry?: number;
  linkedRiskId?: string;
  linkedRiskScore?: number;
  priority: 'critical' | 'high' | 'medium';
  suggestedCourseId?: string;
}

// ─── Training Matrix Sample Data ──────────────────────────────────────────────

export const TRAINING_MATRIX: TrainingMatrixRow[] = [
  {
    id: 'MAT-001',
    position: 'Công nhân vận hành máy móc',
    department: 'Phân xưởng sản xuất',
    riskLevel: 'high',
    requirements: [
      { courseTheme: 'safety-general', courseName: 'An toàn lao động Nhóm 3', category: 'legal', legalGroup: 'Nhóm 3', cycle: '2years' },
      { courseTheme: 'fire-prevention', courseName: 'Phòng cháy chữa cháy cơ bản', category: 'legal', legalGroup: 'PCCC', cycle: '1year' },
      { courseTheme: 'loto', courseName: 'LOTO – Khóa cách ly năng lượng', category: 'internal', cycle: '1year', linkedRiskIds: ['RISK-003'] },
    ],
  },
  {
    id: 'MAT-002',
    position: 'Kỹ thuật viên bảo trì',
    department: 'Phân xưởng sản xuất',
    riskLevel: 'high',
    requirements: [
      { courseTheme: 'safety-general', courseName: 'An toàn lao động Nhóm 3', category: 'legal', legalGroup: 'Nhóm 3', cycle: '2years' },
      { courseTheme: 'electrical', courseName: 'An toàn điện – Nhóm 4', category: 'legal', legalGroup: 'Nhóm 4', cycle: '2years', linkedRiskIds: ['RISK-001'] },
      { courseTheme: 'height-work', courseName: 'Làm việc trên cao', category: 'legal', legalGroup: 'Nhóm đặc thù', cycle: '2years', linkedRiskIds: ['RISK-002'] },
      { courseTheme: 'fire-prevention', courseName: 'Phòng cháy chữa cháy cơ bản', category: 'legal', legalGroup: 'PCCC', cycle: '1year' },
      { courseTheme: 'loto', courseName: 'LOTO – Khóa cách ly năng lượng', category: 'internal', cycle: '1year', linkedRiskIds: ['RISK-003'] },
    ],
  },
  {
    id: 'MAT-003',
    position: 'Công nhân xử lý hóa chất',
    department: 'Phân xưởng hóa chất',
    riskLevel: 'high',
    requirements: [
      { courseTheme: 'chemical', courseName: 'An toàn hóa chất – Nhóm 5', category: 'legal', legalGroup: 'Nhóm 5', cycle: '2years', linkedRiskIds: ['RISK-004'] },
      { courseTheme: 'fire-prevention', courseName: 'Phòng cháy chữa cháy cơ bản', category: 'legal', legalGroup: 'PCCC', cycle: '1year' },
      { courseTheme: 'confined-space', courseName: 'An toàn không gian hạn chế', category: 'legal', cycle: '2years' },
    ],
  },
  {
    id: 'MAT-004',
    position: 'Trưởng kho',
    department: 'Bộ phận kho vận',
    riskLevel: 'medium',
    requirements: [
      { courseTheme: 'warehouse', courseName: 'An toàn kho vận', category: 'internal', cycle: '1year' },
      { courseTheme: 'forklift', courseName: 'Vận hành xe nâng', category: 'legal', legalGroup: 'Thiết bị nâng', cycle: '3years' },
      { courseTheme: 'fire-prevention', courseName: 'Phòng cháy chữa cháy cơ bản', category: 'legal', legalGroup: 'PCCC', cycle: '1year' },
    ],
  },
  {
    id: 'MAT-005',
    position: 'Kỹ sư bảo trì',
    department: 'Phòng Kỹ thuật',
    riskLevel: 'medium',
    requirements: [
      { courseTheme: 'electrical', courseName: 'An toàn điện – Nhóm 4', category: 'legal', legalGroup: 'Nhóm 4', cycle: '2years', linkedRiskIds: ['RISK-001'] },
      { courseTheme: 'height-work', courseName: 'Làm việc trên cao', category: 'legal', legalGroup: 'Nhóm đặc thù', cycle: '2years', linkedRiskIds: ['RISK-002'] },
      { courseTheme: 'loto', courseName: 'LOTO – Khóa cách ly năng lượng', category: 'internal', cycle: '1year' },
      { courseTheme: 'fire-prevention', courseName: 'Phòng cháy chữa cháy cơ bản', category: 'legal', legalGroup: 'PCCC', cycle: '1year' },
    ],
  },
  {
    id: 'MAT-006',
    position: 'Tổ trưởng sản xuất',
    department: 'Phân xưởng sản xuất',
    riskLevel: 'high',
    requirements: [
      { courseTheme: 'safety-general', courseName: 'An toàn lao động Nhóm 3', category: 'legal', legalGroup: 'Nhóm 3', cycle: '2years' },
      { courseTheme: 'fire-prevention', courseName: 'Phòng cháy chữa cháy cơ bản', category: 'legal', legalGroup: 'PCCC', cycle: '1year' },
      { courseTheme: 'loto', courseName: 'LOTO – Khóa cách ly năng lượng', category: 'internal', cycle: '1year' },
    ],
  },
  {
    id: 'MAT-007',
    position: 'Nhân sự nhà thầu (chung)',
    department: 'Nhà thầu',
    riskLevel: 'medium',
    requirements: [
      { courseTheme: 'contractor-safety', courseName: 'Định hướng An toàn Nhà thầu', category: 'contractor-induction', cycle: '6months' },
      { courseTheme: 'fire-prevention', courseName: 'Phòng cháy chữa cháy cơ bản', category: 'legal', legalGroup: 'PCCC', cycle: '1year' },
    ],
  },
];

// ─── Auto-plan items (system-generated recommendations) ──────────────────────

export const AUTO_PLAN_ITEMS: AutoPlanItem[] = [
  {
    id: 'AP-001',
    employeeCode: 'NV002',
    fullName: 'Nguyễn Thị C',
    department: 'Phân xưởng sản xuất',
    position: 'Kỹ thuật viên bảo trì',
    requiredCourse: 'Làm việc trên cao – An toàn chống ngã & Cứu hộ',
    courseTheme: 'height-work',
    reason: 'cert-expired',
    currentCertExpiry: '2026-03-15',
    daysUntilExpiry: -39,
    linkedRiskId: 'RISK-002',
    linkedRiskScore: 20,
    priority: 'critical',
    suggestedCourseId: 'TRN-003',
  },
  {
    id: 'AP-002',
    employeeCode: 'NV004',
    fullName: 'Phạm Thị G',
    department: 'Phân xưởng hóa chất',
    position: 'Công nhân xử lý hóa chất',
    requiredCourse: 'An toàn hóa chất – Nhóm 5',
    courseTheme: 'chemical',
    reason: 'cert-expiring',
    currentCertExpiry: '2026-06-15',
    daysUntilExpiry: 53,
    linkedRiskId: 'RISK-004',
    linkedRiskScore: 12,
    priority: 'high',
    suggestedCourseId: 'TRN-007',
  },
  {
    id: 'AP-003',
    employeeCode: 'NV012',
    fullName: 'Nguyễn Văn Khoa',
    department: 'Phòng Kỹ thuật',
    position: 'Kỹ sư bảo trì',
    requiredCourse: 'LOTO – Khóa & Gắn thẻ cách ly năng lượng',
    courseTheme: 'loto',
    reason: 'first-time',
    priority: 'high',
    suggestedCourseId: 'TRN-005',
  },
  {
    id: 'AP-004',
    employeeCode: 'NT-003',
    fullName: 'Lê Thị Hoa',
    department: 'Vệ sinh CN',
    position: 'Công nhân VS (Nhà thầu)',
    requiredCourse: 'Định hướng An toàn Nhà thầu',
    courseTheme: 'contractor-safety',
    reason: 'cert-expired',
    currentCertExpiry: '2026-02-10',
    daysUntilExpiry: -72,
    priority: 'critical',
    suggestedCourseId: 'TRN-006',
  },
  {
    id: 'AP-005',
    employeeCode: 'NV002',
    fullName: 'Nguyễn Thị C',
    department: 'Phân xưởng sản xuất',
    position: 'Kỹ thuật viên bảo trì',
    requiredCourse: 'An toàn điện – Nhóm 4',
    courseTheme: 'electrical',
    reason: 'risk-triggered',
    linkedRiskId: 'RISK-001',
    linkedRiskScore: 15,
    priority: 'high',
    suggestedCourseId: 'TRN-004',
  },
  {
    id: 'AP-006',
    employeeCode: 'NV009',
    fullName: 'Nguyễn Thị Minh',
    department: 'Phân xưởng SX B',
    position: 'Công nhân SX',
    requiredCourse: 'An toàn lao động Nhóm 3',
    courseTheme: 'safety-general',
    reason: 'first-time',
    priority: 'high',
  },
  {
    id: 'AP-007',
    employeeCode: 'NV011',
    fullName: 'Phạm Thị Thu',
    department: 'Phân xưởng gia công',
    position: 'Công nhân SX',
    requiredCourse: 'An toàn lao động Nhóm 3',
    courseTheme: 'safety-general',
    reason: 'new-employee',
    priority: 'medium',
    suggestedCourseId: 'TRN-001',
  },
  {
    id: 'AP-008',
    employeeCode: 'NT-002',
    fullName: 'Trần Minh Khoa',
    department: 'Kỹ thuật điện (Nhà thầu)',
    position: 'KTV điện',
    requiredCourse: 'Định hướng An toàn Nhà thầu',
    courseTheme: 'contractor-safety',
    reason: 'cert-expiring',
    currentCertExpiry: '2026-05-31',
    daysUntilExpiry: 38,
    priority: 'high',
    suggestedCourseId: 'TRN-006',
  },
  {
    id: 'AP-009',
    employeeCode: 'NV003',
    fullName: 'Lê Văn E',
    department: 'Bộ phận kho vận',
    position: 'Trưởng kho',
    requiredCourse: 'An toàn kho vận',
    courseTheme: 'warehouse',
    reason: 'cert-expiring',
    currentCertExpiry: '2026-11-20',
    daysUntilExpiry: 211,
    priority: 'medium',
  },
  {
    id: 'AP-010',
    employeeCode: 'NV001',
    fullName: 'Trần Văn B',
    department: 'Phân xưởng sản xuất',
    position: 'Công nhân vận hành máy',
    requiredCourse: 'Phòng cháy chữa cháy cơ bản',
    courseTheme: 'fire-prevention',
    reason: 'cert-expiring',
    currentCertExpiry: '2026-12-20',
    daysUntilExpiry: 241,
    priority: 'medium',
    suggestedCourseId: 'TRN-002',
  },
];