export type WorkPermitStatus =
  | 'draft'              // Nháp
  | 'pending-approval'   // Đang trình phê duyệt chủ trương
  | 'approved'           // Đã phê duyệt chủ trương (Phase 1 xong)
  | 'field-setup'        // Đang xác nhận điều kiện hiện trường
  | 'field-ready'        // Giám sát xác nhận đủ điều kiện thi công
  | 'active'             // Đang thi công
  | 'pending-close'      // Chờ đóng phiếu
  | 'closed'             // Đã đóng
  | 'expired'            // Hết hạn
  | 'rejected';          // Từ chối

export interface WorkerAcknowledgment {
  employeeId: string;
  employeeCode: string;
  fullName: string;
  acknowledgedAt: string;
  method: 'app' | 'paper';
}

export interface SupervisorCheck {
  supervisorId: string;
  supervisorName: string;
  checkedAt: string;
  remarks: string;
  confirmed: boolean;
  location?: string;
  deviceId?: string; // mobile app identifier
}

export interface FieldConfirmation {
  // BM.12 checklist tại hiện trường
  bm12ChecklistItems: Array<{
    item: string;
    checked: boolean;
    remarks?: string;
  }>;
  bm12CompletedAt?: string;
  bm12CompletedBy?: string;

  // NLĐ xác nhận tham gia
  workerAcknowledgments: WorkerAcknowledgment[];

  // Giám sát hiện trường xác nhận đủ điều kiện thi công
  preWorkSupervisorCheck?: SupervisorCheck;

  // Giám sát hiện trường xác nhận đóng phiếu
  closeSupervisorCheck?: SupervisorCheck;

  // BB hiện trường đính kèm
  fieldMinutesAttached: boolean;
  fieldMinutesFileUrl?: string;
  fieldMinutesUploadedAt?: string;
}

// Tiêu chí phê duyệt song song (tất cả phải đạt mới được phê duyệt)
export interface ApprovalRequirements {
  riskAssessmentLinked: boolean;       // Liên kết đánh giá rủi ro HIRA/JSA
  workerListConfirmed: boolean;        // Danh sách NLĐ đã xác nhận
  jsaAttached: boolean;                // Đã đính kèm JSA
  safetyMeasuresDefined: boolean;      // Đã khai báo biện pháp an toàn
  ppeSpecified: boolean;               // Đã chỉ định BHLĐ
  contractorDocsAttached?: boolean;    // (Nhà thầu) Tài liệu hồ sơ nhà thầu
}

export interface WorkPermit {
  id: string;
  permitNumber: string;
  permitType: 'hot-work' | 'work-at-height' | 'confined-space' | 'electrical' | 'lifting' | 'excavation' | 'other';

  // Phân loại nội bộ hay nhà thầu (quyết định cấp ký và hệ thống liên kết)
  issuerType: 'internal' | 'contractor';
  contractorName?: string;            // Tên nhà thầu
  contractorCode?: string;            // Mã nhà thầu
  contractorDocsUrl?: string;         // Link hồ sơ nhà thầu

  // Nguồn phát sinh
  sourceType: 'manual' | 'cmms';     // Phát sinh thủ công hay từ CMMS
  cmmsWorkOrderId?: string;           // Mã WO từ CMMS
  cmmsWorkOrderCode?: string;         // Số WO từ CMMS

  workDescription: string;
  location: string;
  area: string;
  validFrom: string;
  validTo: string;
  status: WorkPermitStatus;

  // Phase 1: Phê duyệt chủ trương trên hệ thống HSSE
  preparedBy: string;
  preparedDate: string;
  reviewedBy?: string;
  reviewedDate?: string;
  approvedBy?: string;
  approvedDate?: string;
  issuedBy?: string;
  issuedDate?: string;
  rejectionReason?: string;

  // Tiêu chí phê duyệt song song
  approvalRequirements: ApprovalRequirements;

  // Workers
  workers: Array<{
    employeeId: string;
    employeeCode: string;
    fullName: string;
    position: string;
    hasRequiredTraining: boolean;
    missingTrainings?: string[];
  }>;

  // Safety measures
  linkedRiskAssessment?: {
    riskId: string;
    riskCode: string;
    riskScore: number;
  };
  safetyMeasures: string[];
  requiredPPE: string[];

  // JSA
  jsaAttached: boolean;
  jsaFileUrl?: string;

  // Phase 2: Xác nhận triển khai tại hiện trường
  fieldConfirmation?: FieldConfirmation;

  // Đóng GPLV
  closedBy?: string;
  closedDate?: string;
  workCompletedDate?: string;
  incidentsOccurred: boolean;
  remarks?: string;
}

export const PERMIT_TYPES = [
  { value: 'hot-work', label: 'Làm việc nóng (Hàn, cắt...)', icon: '🔥' },
  { value: 'work-at-height', label: 'Làm việc trên cao', icon: '⬆️' },
  { value: 'confined-space', label: 'Không gian hạn chế', icon: '🚪' },
  { value: 'electrical', label: 'Làm việc điện', icon: '⚡' },
  { value: 'lifting', label: 'Nâng hạ thiết bị nặng', icon: '🏗️' },
  { value: 'excavation', label: 'Đào đất', icon: '⛏️' },
  { value: 'other', label: 'Loại khác', icon: '📋' },
];

export const PERMIT_STATUS_LABELS: Record<WorkPermitStatus, { label: string; color: string; phase: number }> = {
  draft:             { label: 'Nháp',                        color: 'bg-gray-100 text-gray-800',    phase: 0 },
  'pending-approval':{ label: 'Chờ phê duyệt chủ trương',   color: 'bg-blue-100 text-blue-800',    phase: 1 },
  approved:          { label: 'Đã phê duyệt chủ trương',    color: 'bg-indigo-100 text-indigo-800', phase: 1 },
  'field-setup':     { label: 'Đang xác nhận hiện trường',  color: 'bg-yellow-100 text-yellow-800', phase: 2 },
  'field-ready':     { label: 'Sẵn sàng thi công',          color: 'bg-teal-100 text-teal-800',     phase: 2 },
  active:            { label: 'Đang thi công',               color: 'bg-green-600 text-white',       phase: 2 },
  'pending-close':   { label: 'Chờ đóng phiếu',             color: 'bg-orange-100 text-orange-800', phase: 3 },
  closed:            { label: 'Đã đóng',                    color: 'bg-gray-100 text-gray-600',     phase: 3 },
  expired:           { label: 'Hết hạn',                    color: 'bg-red-100 text-red-800',       phase: 3 },
  rejected:          { label: 'Từ chối',                    color: 'bg-red-600 text-white',         phase: 1 },
};

export const DEFAULT_BM12_CHECKLIST = [
  'Đã xác nhận khu vực làm việc đúng với giấy phép',
  'Đã cô lập và phân vùng an toàn khu vực thi công',
  'Đã kiểm tra và chuẩn bị đầy đủ BHLĐ theo yêu cầu',
  'Đã kiểm tra các thiết bị, dụng cụ đảm bảo an toàn',
  'Đã thực hiện biện pháp an toàn theo danh sách đã duyệt',
  'Đã đo kiểm môi trường (nếu yêu cầu)',
  'Đã phổ biến nội dung GPLV đến toàn bộ NLĐ tham gia',
  'NLĐ đã ký xác nhận tham gia và hiểu rõ nội dung',
];
