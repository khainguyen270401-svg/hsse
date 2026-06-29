// Type definitions for Site Inspection / Field Supervision module

export type InspectionType = 'periodic' | 'spot-check' | 'theme';
export type InspectionTheme = 'safety' | 'environment' | 'fire-prevention' | 'quality' | 'general';
export type InspectionFrequency = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annual' | 'custom';
export type InspectionScope = 'project' | 'factory' | 'area' | 'department';
export type InspectionStatus =
  | 'draft'
  | 'pending-approval'
  | 'approved'
  | 'in-progress'
  | 'completed'
  | 'cancelled';

export type ChecklistResult = 'compliant' | 'non-compliant' | 'hazard' | 'na';
export type FindingSeverity = 'low' | 'medium' | 'high' | 'critical';
export type FindingClassification = 'non-compliant' | 'hazard' | 'observation';

// Cấp xử lý phát hiện (Resolution Level)
export type FindingResolutionLevel =
  | 'on-site'         // Xử lý ngay tại hiện trường
  | 'department'      // Cấp bộ phận/phân xưởng
  | 'management'      // Cấp quản lý (trưởng phòng/giám đốc)
  | 'board';          // Cấp lãnh đạo cao nhất

// Nhóm hành vi vi phạm
export type ViolationBehaviorGroup =
  | 'ppe'             // Vi phạm BHLĐ
  | 'procedure'       // Vi phạm quy trình/thủ tục
  | 'equipment'       // Vi phạm an toàn thiết bị
  | 'housekeeping'    // Vi phạm 5S/vệ sinh
  | 'fire-safety'     // Vi phạm PCCC
  | 'chemical'        // Vi phạm hóa chất
  | 'ergonomic'       // Vi phạm tư thế/công thái học
  | 'environmental';  // Vi phạm môi trường

export const RESOLUTION_LEVEL_LABELS: Record<FindingResolutionLevel, string> = {
  'on-site':   'Xử lý ngay tại chỗ',
  department:  'Cấp bộ phận',
  management:  'Cấp quản lý',
  board:       'Cấp lãnh đạo',
};

export const RESOLUTION_LEVEL_COLORS: Record<FindingResolutionLevel, string> = {
  'on-site':   'bg-green-100 text-green-800',
  department:  'bg-blue-100 text-blue-800',
  management:  'bg-orange-100 text-orange-800',
  board:       'bg-red-100 text-red-800',
};

export const RESOLUTION_LEVEL_DAYS: Record<FindingResolutionLevel, number> = {
  'on-site':  1,
  department: 7,
  management: 14,
  board:      30,
};

export const VIOLATION_BEHAVIOR_LABELS: Record<ViolationBehaviorGroup, string> = {
  ppe:           'BHLĐ (PPE)',
  procedure:     'Quy trình/Thủ tục',
  equipment:     'An toàn Thiết bị',
  housekeeping:  'Vệ sinh/5S',
  'fire-safety': 'PCCC',
  chemical:      'Hóa chất',
  ergonomic:     'Công thái học',
  environmental: 'Môi trường',
};

// Ảnh đính kèm cho phát hiện tại hiện trường
export interface FindingPhoto {
  id: string;
  filename: string;
  capturedAt: string;
  location?: string;
  notes?: string;
}

// Phát hiện mobile audit (mở rộng Finding)
export interface MobileAuditFinding {
  id: string;
  checklistItemId: string;
  checklistItem: string;
  category: string;
  area: string;
  result: ChecklistResult;
  severity: FindingSeverity;
  resolutionLevel: FindingResolutionLevel;
  behaviorGroup: ViolationBehaviorGroup;
  description: string;
  photos: FindingPhoto[];
  isRepeat: boolean;
  previousFindingId?: string;
  immediateAction?: string;
  responsiblePerson?: string;
  dueDate?: string;
  capaRequired: boolean;
  recordedAt: string;
  recordedBy: string;
  deviceId?: string;
}

// Tiêu chí đánh giá đơn vị (Unit Evaluation Criteria)
export interface UnitEvaluationCriteria {
  unitId: string;
  unitName: string;
  baseScore: number;           // Điểm gốc (thường = 100)
  deductionPerViolation: {    // Trừ điểm theo mức vi phạm
    low: number;
    medium: number;
    high: number;
    critical: number;
  };
  bonusForZeroViolation: number; // Điểm cộng nếu 0 vi phạm
}

// Kế hoạch năm
export interface AnnualInspectionPlan {
  id: string;
  planCode: string;
  year: number;
  title: string;
  objectives: string;
  preparedBy: string;
  approvedBy?: string;
  approvedDate?: string;
  status: 'draft' | 'approved';
  // Phân bổ theo tháng
  monthlyAllocations: Array<{
    month: number;           // 1-12
    plannedCount: number;    // Số cuộc kiểm tra dự kiến
    themes: InspectionTheme[];
    targetAreas: string[];
    inspectionTypes: InspectionType[];
    notes?: string;
  }>;
  // Chuyên đề năm
  annualThemes: Array<{
    theme: string;
    plannedMonth: number[];
    description: string;
  }>;
  totalPlannedInspections: number;
  // Tích hợp dữ liệu từ các phân hệ khác
  riskBasedRecommendations: Array<{
    area: string;
    riskLevel: string;
    recommendedFrequency: string;
    basis: string;
  }>;
  incidentBasedRecommendations: Array<{
    area: string;
    incidentCount: number;
    recommendedFocus: string;
  }>;
}

// Kế hoạch tháng (căn cứ kế hoạch năm)
export interface MonthlyInspectionPlan {
  id: string;
  planCode: string;
  year: number;
  month: number;
  title: string;
  annualPlanId: string;      // Liên kết kế hoạch năm
  annualPlanCode: string;
  status: 'draft' | 'approved';
  preparedBy: string;
  approvedBy?: string;
  approvedDate?: string;
  // Các kế hoạch kiểm tra trong tháng
  inspectionItems: Array<{
    id: string;
    title: string;
    theme: InspectionTheme;
    inspectionType: InspectionType;
    targetArea: string;
    targetDepartment: string;
    scheduledDate: string;
    leadInspector: string;
    fromAnnualPlan: boolean;    // Trích từ kế hoạch năm hay bổ sung
    additionBasis?: string;     // Căn cứ bổ sung (sự cố, rủi ro...)
    linkedIncidentId?: string;
    linkedRiskId?: string;
    status: 'planned' | 'completed' | 'cancelled';
    inspectionId?: string;      // Link to actual InspectionPlan
  }>;
  // Đánh giá CAPA tháng trước
  previousMonthCAPASummary?: {
    totalCapa: number;
    closedCapa: number;
    overdueCapa: number;
  };
}

export interface ChecklistItem {
  id: string;
  category: string;
  requirement: string;
  result?: ChecklistResult;
  notes?: string;
  evidenceDescription?: string;
  capaCreated?: boolean;
  capaId?: string;

  // ── Nhận diện rủi ro ──
  riskHazardType?: string;
  riskDescription?: string;
  riskProbability?: number;   // 1–5
  riskImpact?: number;        // 1–5
  riskLevel?: number;         // auto = probability × impact

  // ── Xử lý khi không đạt ──
  requiresCapa?: boolean;
  violationLevel?: FindingSeverity;
  slaDays?: string;
  suggestedAction?: string;

  // ── Bằng chứng ──
  requiresPhoto?: boolean;
  allowVideo?: boolean;
  allowFileUpload?: boolean;
  evidenceNotes?: string;
}

export interface Finding {
  id: string;
  checklistItemId?: string;
  description: string;
  category: string;
  classification: FindingClassification;
  severity: FindingSeverity;
  resolutionLevel?: FindingResolutionLevel;
  behaviorGroup?: ViolationBehaviorGroup;
  isRepeat?: boolean;
  area?: string;
  photos?: FindingPhoto[];
  evidenceDescription?: string;
  recommendedAction?: string;
  capaId?: string;
  capaCreated: boolean;
}

export interface InspectionResult {
  executedBy: string;
  executionDate: string;
  startTime: string;
  endTime: string;
  attendees: string[];
  checklist: ChecklistItem[];
  findings: Finding[];
  totalItems: number;
  compliantItems: number;
  nonCompliantItems: number;
  hazardItems: number;
  naItems: number;
  complianceRate: number;
  overallConclusion: string;
  recommendation: string;
}

export interface InspectionTeamMember {
  id: string;
  name: string;
  role: string;
  unit: string;
  contact: string;
  isLead: boolean;
}

export interface PreInspectionRisk {
  id: string;
  riskGroup: string;
  hazardDescription: string;
  potentialCause: string;
  probability: number; // 1–5
  impact: number;      // 1–5
  riskLevel: number;   // auto = probability × impact
}

export interface InspectionAreaTarget {
  area: string;
  workType: string;
  responsibleUnit: string;
  detailLocation: string;
}

export interface ChecklistApplication {
  templateId: string;
  templateName: string;
  applicableCondition: string;
}

export interface InspectionPlan {
  id: string;
  planCode: string;
  title: string;
  objectives: string;
  inspectionType: InspectionType;
  theme: InspectionTheme;
  scope: InspectionScope;
  description: string;
  // Time & Schedule
  frequency?: InspectionFrequency;
  customFrequency?: string;
  scheduledDate: string; // kept for compatibility (= startDate)
  startDate: string;
  endDate: string;
  // Areas
  areaTargets: InspectionAreaTarget[];
  // Checklists
  checklistTemplateId: string;
  checklistTemplateName: string;
  checklistApplications: ChecklistApplication[];
  // Pre-inspection risks
  preInspectionRisks: PreInspectionRisk[];
  // Team
  leadInspector: string;        // kept for compat
  inspectionTeam: string[];     // kept for compat
  teamMembers: InspectionTeamMember[];
  // Status & meta
  status: InspectionStatus;
  approvedBy?: string;
  approvedDate?: string;
  approvalComments?: string;
  rejectedBy?: string;
  rejectedDate?: string;
  rejectionReason?: string;
  createdBy: string;
  createdDate: string;
  linkedRiskIds?: string[];
  notes?: string;
  area?: string;
  location?: string;
  result?: InspectionResult;
}

// Predefined checklist templates
export interface ChecklistTemplate {
  id: string;
  name: string;
  theme: InspectionTheme;
  items: Omit<ChecklistItem, 'result' | 'notes' | 'evidenceDescription' | 'capaCreated' | 'capaId'>[];
}

export const CHECKLIST_TEMPLATES: ChecklistTemplate[] = [
  {
    id: 'TPL-001',
    name: 'Kiểm tra An toàn Lao động Tổng hợp',
    theme: 'safety',
    items: [
      { id: 'i1', category: 'Phương tiện bảo hộ (PPE)', requirement: 'Công nhân đeo đầy đủ PPE theo quy định (mũ, kính, găng tay, giày)' },
      { id: 'i2', category: 'Phương tiện bảo hộ (PPE)', requirement: 'PPE trong tình trạng tốt, không hư hỏng, đúng tiêu chuẩn' },
      { id: 'i3', category: 'Máy móc & Thiết bị', requirement: 'Tấm chắn bảo vệ máy móc lắp đặt đầy đủ và đúng vị trí' },
      { id: 'i4', category: 'Máy móc & Thiết bị', requirement: 'Nút dừng khẩn cấp hoạt động bình thường và dễ tiếp cận' },
      { id: 'i5', category: 'Máy móc & Thiết bị', requirement: 'Thiết bị có kiểm định/kiểm tra an toàn còn hiệu lực' },
      { id: 'i6', category: 'An toàn điện', requirement: 'Tủ điện đóng kín, có biển cảnh báo nguy hiểm điện' },
      { id: 'i7', category: 'An toàn điện', requirement: 'Không có dây điện hở, đi dây đúng quy cách' },
      { id: 'i8', category: 'Môi trường làm việc', requirement: 'Lối đi thông thoáng, không bị chắn bởi vật tư, thiết bị' },
      { id: 'i9', category: 'Môi trường làm việc', requirement: 'Khu vực sạch sẽ, không có dầu mỡ/vật liệu dễ trượt ngã' },
      { id: 'i10', category: 'Biển cảnh báo & Thủ tục', requirement: 'Biển cảnh báo, biển báo nguy hiểm đặt đúng vị trí và rõ ràng' },
      { id: 'i11', category: 'Biển cảnh báo & Thủ tục', requirement: 'Quy trình an toàn (SOP) được dán/hiển thị tại khu vực làm việc' },
      { id: 'i12', category: 'Sơ cứu & Ứng phó khẩn cấp', requirement: 'Hộp sơ cứu đầy đủ vật tư, còn hạn sử dụng' },
    ],
  },
  {
    id: 'TPL-002',
    name: 'Kiểm tra Phòng cháy Chữa cháy (PCCC)',
    theme: 'fire-prevention',
    items: [
      { id: 'f1', category: 'Bình chữa cháy', requirement: 'Bình chữa cháy đặt đúng vị trí, còn hạn kiểm định' },
      { id: 'f2', category: 'Bình chữa cháy', requirement: 'Bình chữa cháy không bị che khuất, dễ lấy khi khẩn cấp' },
      { id: 'f3', category: 'Hệ thống báo cháy', requirement: 'Đầu báo khói/nhiệt hoạt động bình thường (test định kỳ)' },
      { id: 'f4', category: 'Hệ thống báo cháy', requirement: 'Chuông/còi báo cháy hoạt đ���ng, nghe rõ toàn khu vực' },
      { id: 'f5', category: 'Lối thoát hiểm', requirement: 'Lối thoát hiểm thông thoáng, không bị chắn cản' },
      { id: 'f6', category: 'Lối thoát hiểm', requirement: 'Đèn chỉ dẫn thoát hiểm sáng rõ và đúng hướng' },
      { id: 'f7', category: 'Vật liệu dễ cháy', requirement: 'Vật liệu dễ cháy lưu trữ đúng quy định, xa nguồn nhiệt/lửa' },
      { id: 'f8', category: 'Vật liệu dễ cháy', requirement: 'Không có vật liệu dễ cháy tập kết gần bảng điện, tủ điện' },
      { id: 'f9', category: 'Huấn luyện & Quy trình', requirement: 'Nhân viên biết cách sử dụng bình chữa cháy và quy trình sơ tán' },
      { id: 'f10', category: 'Huấn luyện & Quy trình', requirement: 'Sơ đồ thoát hiểm và mặt bằng PCCC được dán tại nơi dễ thấy' },
    ],
  },
  {
    id: 'TPL-003',
    name: 'Kiểm tra An toàn Hóa chất',
    theme: 'environment',
    items: [
      { id: 'c1', category: 'Lưu trữ hóa chất', requirement: 'Hóa chất lưu trữ đúng khu vực có mái che, thông gió tốt' },
      { id: 'c2', category: 'Lưu trữ hóa chất', requirement: 'Thùng chứa hóa chất nguyên vẹn, không rò rỉ, có nhãn dán đầy đủ' },
      { id: 'c3', category: 'Tài liệu & Nhãn mác', requirement: 'Bảng chỉ dẫn an toàn hóa chất (MSDS/SDS) có sẵn tại khu vực' },
      { id: 'c4', category: 'Tài liệu & Nhãn mác', requirement: 'Nhãn cảnh báo GHS trên thùng chứa đầy đủ, rõ ràng' },
      { id: 'c5', category: 'PPE chuyên dụng', requirement: 'Găng tay, kính, mặt nạ chống hóa chất đầy đủ và đúng chủng loại' },
      { id: 'c6', category: 'Ứng phó sự cố', requirement: 'Vòi rửa mắt khẩn cấp và vòi tắm khẩn cấp hoạt động tốt' },
      { id: 'c7', category: 'Ứng phó sự cố', requirement: 'Bộ Kit xử lý tràn đổ hóa chất (spill kit) sẵn sàng tại khu vực' },
      { id: 'c8', category: 'Xử lý chất thải', requirement: 'Chất thải nguy hại được phân loại, lưu trữ đúng quy định' },
    ],
  },
  {
    id: 'TPL-004',
    name: 'Kiểm tra An toàn Kho vận',
    theme: 'general',
    items: [
      { id: 'w1', category: 'Giá kệ & Kết cấu', requirement: 'Giá kệ lắp đặt vững chắc, bu-lông siết chặt, không nghiêng lệch' },
      { id: 'w2', category: 'Giá kệ & Kết cấu', requirement: 'Tải trọng hàng hóa không vượt quá giới hạn ghi trên nhãn giá kệ' },
      { id: 'w3', category: 'Xe nâng & Thiết bị', requirement: 'Xe nâng được kiểm định còn hiệu lực, có biển số rõ ràng' },
      { id: 'w4', category: 'Xe nâng & Thiết bị', requirement: 'Lái xe nâng có bằng lái hợp lệ, đúng loại xe' },
      { id: 'w5', category: 'Lưu thông & Hành lang', requirement: 'Hành lang đi lại rõ ràng, đủ chiều rộng tối thiểu quy định' },
      { id: 'w6', category: 'Lưu thông & Hành lang', requirement: 'Vạch sơn phân chia người đi bộ và xe cơ giới còn rõ ràng' },
      { id: 'w7', category: 'Xếp dỡ hàng hóa', requirement: 'Hàng hóa xếp ngay ngắn, ổn định, không nguy cơ đổ ngã' },
      { id: 'w8', category: 'Xếp dỡ hàng hóa', requirement: 'Pallet hàng hóa được bọc màng co đầy đủ trước khi lên kệ' },
      { id: 'w9', category: 'An toàn chung', requirement: 'Khu vực sạch sẽ, không có rác thải, vật liệu thừa' },
    ],
  },
];

export const INSPECTION_TYPE_LABELS: Record<InspectionType, string> = {
  periodic: 'Định kỳ',
  'spot-check': 'Đột xuất',
  theme: 'Chuyên đề',
};

export const INSPECTION_THEME_LABELS: Record<InspectionTheme, string> = {
  safety: 'An toàn lao động',
  environment: 'Môi trường & Hóa chất',
  'fire-prevention': 'Phòng cháy Chữa cháy',
  quality: 'Chất lượng',
  general: 'Tổng hợp',
};

export const INSPECTION_SCOPE_LABELS: Record<InspectionScope, string> = {
  project: 'Dự án',
  factory: 'Nhà máy',
  area: 'Khu vực',
  department: 'Phòng ban / Bộ phận',
};

export const INSPECTION_STATUS_LABELS: Record<InspectionStatus, string> = {
  draft: 'Nháp',
  'pending-approval': 'Chờ phê duyệt',
  approved: 'Đã duyệt',
  'in-progress': 'Đang thực hiện',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
};

export const INSPECTION_STATUS_COLORS: Record<InspectionStatus, string> = {
  draft: 'bg-gray-100 text-gray-700',
  'pending-approval': 'bg-yellow-100 text-yellow-700',
  approved: 'bg-blue-100 text-blue-700',
  'in-progress': 'bg-purple-100 text-purple-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export const FINDING_SEVERITY_LABELS: Record<FindingSeverity, string> = {
  low: 'Thấp',
  medium: 'Trung bình',
  high: 'Cao',
  critical: 'Nghiêm trọng',
};

export const FINDING_SEVERITY_COLORS: Record<FindingSeverity, string> = {
  low: 'bg-green-100 text-green-700',
  medium: 'bg-yellow-100 text-yellow-700',
  high: 'bg-orange-100 text-orange-700',
  critical: 'bg-red-100 text-red-700',
};

export const CHECKLIST_RESULT_LABELS: Record<ChecklistResult, string> = {
  compliant: 'Phù hợp',
  'non-compliant': 'Không phù hợp',
  hazard: 'Nguy cơ',
  na: 'Không áp dụng',
};

export const CHECKLIST_RESULT_COLORS: Record<ChecklistResult, string> = {
  compliant: 'bg-green-100 text-green-700 border-green-300',
  'non-compliant': 'bg-red-100 text-red-700 border-red-300',
  hazard: 'bg-orange-100 text-orange-700 border-orange-300',
  na: 'bg-gray-100 text-gray-600 border-gray-300',
};

export const RISK_GROUP_OPTIONS = [
  'An toàn lao động',
  'Môi trường',
  'Chất lượng',
  'Sức khỏe nghề nghiệp',
  'Phòng cháy chữa cháy',
  'An ninh',
  'Hóa chất nguy hại',
  'Thiết bị & Máy móc',
];