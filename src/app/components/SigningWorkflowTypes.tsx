// ─── Electronic Signing Workflow Types ───────────────────────────────────────

export type DocumentRecordType =
  | 'accident_record'
  | 'violation_record'
  | 'equipment_incident'
  | 'near_miss_record'
  | 'environmental_violation'
  | 'work_suspension'
  | 'inspection_finding'
  | 'contractor_penalty';

export type WorkflowType = 'sequential' | 'parallel';

export type DocumentStatus =
  | 'draft'
  | 'pending'       // Chờ bắt đầu ký
  | 'in_progress'   // Đang ký (ít nhất 1 người đã ký)
  | 'completed'     // Hoàn tất, đã khóa
  | 'rejected'      // Bị từ chối bởi 1 bên
  | 'expired';      // Quá hạn

export type SignerStatus = 'waiting' | 'pending' | 'signed' | 'rejected';

export type SignerRole =
  | 'creator'
  | 'violator'
  | 'witness'
  | 'supervisor'
  | 'hsse_officer'
  | 'contractor_rep'
  | 'department_head'
  | 'approver'
  | 'related_party';

export type SignMethod = 'electronic_handwrite' | 'digital_cert' | 'otp_sms';

// ─── Signer ───────────────────────────────────────────────────────────────────
export interface Signer {
  id: string;
  name: string;
  role: SignerRole;
  department?: string;
  company?: string;
  phone?: string;
  email?: string;
  isRequired: boolean;
  order: number;             // for sequential workflow
  status: SignerStatus;
  signedAt?: string;
  signMethod?: SignMethod;
  comment?: string;
  ipAddress?: string;
  deviceInfo?: string;
}

// ─── Audit Log ────────────────────────────────────────────────────────────────
export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: 'created' | 'sent_for_signing' | 'viewed' | 'signed' | 'rejected' | 'reminded' | 'locked' | 'downloaded' | 'edited';
  actor: string;
  actorRole?: string;
  details: string;
  ipAddress?: string;
}

// ─── Attachment ───────────────────────────────────────────────────────────────
export interface DocumentAttachment {
  id: string;
  fileName: string;
  fileType: 'image' | 'video' | 'pdf' | 'other';
  fileSize: string;
  uploadedBy: string;
  uploadedAt: string;
  description?: string;
}

// ─── Document Record ──────────────────────────────────────────────────────────
export interface DocumentRecord {
  id: string;
  docCode: string;
  docType: DocumentRecordType;
  templateName: string;
  title: string;

  // Liên kết
  incidentRef?: { id: string; code: string; title: string };
  contractorRef?: { id: string; code: string; name: string };
  personnelRefs?: string[];

  // Nội dung biên bản
  incidentTime: string;
  incidentLocation: string;
  description: string;
  consequences?: string;
  immediateActions?: string;
  witnesses: string[];

  // Workflow
  workflowType: WorkflowType;
  signers: Signer[];
  status: DocumentStatus;
  deadline: string;

  createdBy: string;
  createdAt: string;
  completedAt?: string;
  lockedAt?: string;
  rejectedReason?: string;

  attachments: DocumentAttachment[];
  auditLog: AuditLogEntry[];
  notes?: string;
}

// ─── Labels & Colors ──────────────────────────────────────────────────────────
export const DOC_TYPE_LABELS: Record<DocumentRecordType, string> = {
  accident_record: 'Biên bản Tai nạn LĐ',
  violation_record: 'Biên bản Vi phạm An toàn',
  equipment_incident: 'Biên bản Sự cố Thiết bị',
  near_miss_record: 'Biên bản Sự cố Suýt (Near Miss)',
  environmental_violation: 'Biên bản Vi phạm Môi trường',
  work_suspension: 'Biên bản Tạm dừng Thi công',
  inspection_finding: 'Biên bản Vi phạm Kiểm tra',
  contractor_penalty: 'Biên bản Xử phạt Nhà thầu',
};
export const DOC_TYPE_COLORS: Record<DocumentRecordType, string> = {
  accident_record: 'bg-red-100 text-red-700 border-red-300',
  violation_record: 'bg-orange-100 text-orange-700 border-orange-300',
  equipment_incident: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  near_miss_record: 'bg-amber-100 text-amber-700 border-amber-300',
  environmental_violation: 'bg-teal-100 text-teal-700 border-teal-300',
  work_suspension: 'bg-purple-100 text-purple-700 border-purple-300',
  inspection_finding: 'bg-blue-100 text-blue-700 border-blue-300',
  contractor_penalty: 'bg-rose-100 text-rose-700 border-rose-300',
};

export const DOC_STATUS_LABELS: Record<DocumentStatus, string> = {
  draft: 'Bản nháp',
  pending: 'Chờ ký',
  in_progress: 'Đang ký',
  completed: 'Hoàn tất',
  rejected: 'Bị từ chối',
  expired: 'Quá hạn',
};
export const DOC_STATUS_COLORS: Record<DocumentStatus, string> = {
  draft: 'bg-gray-100 text-gray-500 border-gray-300',
  pending: 'bg-blue-100 text-blue-700 border-blue-300',
  in_progress: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  completed: 'bg-green-100 text-green-700 border-green-300',
  rejected: 'bg-red-100 text-red-700 border-red-300',
  expired: 'bg-gray-100 text-gray-500 border-gray-300',
};

export const SIGNER_ROLE_LABELS: Record<SignerRole, string> = {
  creator: 'Người lập biên bản',
  violator: 'Đối tượng vi phạm/liên quan',
  witness: 'Nhân chứng',
  supervisor: 'Quản lý trực tiếp',
  hsse_officer: 'Cán bộ HSSE',
  contractor_rep: 'Đại diện nhà thầu',
  department_head: 'Trưởng bộ phận',
  approver: 'Người phê duyệt',
  related_party: 'Bên liên quan',
};

export const SIGN_METHOD_LABELS: Record<SignMethod, string> = {
  electronic_handwrite: 'Ký tay điện tử',
  digital_cert: 'Chữ ký số',
  otp_sms: 'Xác nhận OTP',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
export function signingProgress(doc: DocumentRecord) {
  const total = doc.signers.filter(s => s.isRequired).length;
  const signed = doc.signers.filter(s => s.status === 'signed').length;
  return { signed, total, pct: total > 0 ? Math.round((signed / total) * 100) : 0 };
}

export function nextPendingSigner(doc: DocumentRecord): Signer | undefined {
  if (doc.workflowType === 'sequential') {
    return doc.signers
      .filter(s => s.status === 'pending')
      .sort((a, b) => a.order - b.order)[0];
  }
  return doc.signers.find(s => s.status === 'pending');
}

export function daysUntilDeadline(deadline: string): number {
  return Math.floor((new Date(deadline).getTime() - new Date('2026-05-12').getTime()) / 86400000);
}

export function fmtTs(ts: string) {
  return new Date(ts).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// ─── Sample Documents ─────────────────────────────────────────────────────────
export const SAMPLE_DOCUMENTS: DocumentRecord[] = [
  // ── BB-2026-001: Completed – TNLĐ ─────────────────────────────────────────
  {
    id: 'BB-001',
    docCode: 'BB-2026-001',
    docType: 'accident_record',
    templateName: 'Mẫu BB-TNLĐ-01',
    title: 'Biên bản tai nạn lao động – Công nhân bị kẹp tay vào máy ép thủy lực',
    incidentRef: { id: 'INC-001', code: 'INC-2026-001', title: 'Công nhân bị kẹp tay vào máy ép thủy lực' },
    personnelRefs: ['EMP-001'],
    incidentTime: '2026-03-15T09:30:00',
    incidentLocation: 'Phân xưởng Sản xuất A – Dây chuyền số 1, máy ép thủy lực số 3',
    description:
      'Vào lúc 09h30 ngày 15/03/2026, trong khi thực hiện thao tác nạp phôi cho máy ép thủy lực số 3, anh Nguyễn Văn An (NV001) bị kẹp tay phải giữa khuôn ép và bàn máy do máy vận hành khi tay còn trong vùng nguy hiểm. Hậu quả: gãy 2 ngón tay (ngón trỏ và ngón giữa tay phải). Nguyên nhân ban đầu: Người lao động chưa thực hiện đúng quy trình kiểm tra vùng nguy hiểm trước khi khởi động máy; Cảm biến an toàn phát hiện sự cố không hoạt động.',
    consequences: 'Gãy ngón trỏ và ngón giữa tay phải. Nghỉ việc điều trị dự kiến 21 ngày. Chi phí điều trị: ~4,500,000 đồng.',
    immediateActions: '1. Dừng máy ngay lập tức. 2. Sơ cấp cứu tại chỗ, băng bó vết thương. 3. Đưa đến BV Bình Dân điều trị. 4. Phong tỏa khu vực, lập biên bản hiện trường. 5. Báo cáo ngay cán bộ HSSE và quản lý.',
    witnesses: ['Trần Văn Bình – Công nhân ca 1', 'Lê Thị Hoa – Giám sát sản xuất'],
    workflowType: 'sequential',
    status: 'completed',
    deadline: '2026-03-22',
    createdBy: 'Nguyễn Thị Hoa',
    createdAt: '2026-03-15T10:45:00',
    completedAt: '2026-03-17T16:20:00',
    lockedAt: '2026-03-17T16:20:00',
    attachments: [
      { id: 'ATT-001-01', fileName: 'Hình_hiện_trường_01.jpg', fileType: 'image', fileSize: '2.1 MB', uploadedBy: 'Nguyễn Thị Hoa', uploadedAt: '2026-03-15T11:00:00', description: 'Hình chụp khu vực máy ép ngay sau sự cố' },
      { id: 'ATT-001-02', fileName: 'Hình_hiện_trường_02.jpg', fileType: 'image', fileSize: '1.8 MB', uploadedBy: 'Nguyễn Thị Hoa', uploadedAt: '2026-03-15T11:02:00', description: 'Hình chụp bảo vệ an toàn máy' },
      { id: 'ATT-001-03', fileName: 'CCTV_PX_A_15032026.mp4', fileType: 'video', fileSize: '45 MB', uploadedBy: 'Phòng Bảo vệ', uploadedAt: '2026-03-15T14:00:00', description: 'Video CCTV ghi lại sự cố' },
      { id: 'ATT-001-04', fileName: 'BienBan_KhamBenh_BVBD.pdf', fileType: 'pdf', fileSize: '1.2 MB', uploadedBy: 'Nguyễn Thị Hoa', uploadedAt: '2026-03-16T09:00:00', description: 'Kết quả khám và điều trị' },
    ],
    signers: [
      { id: 'SG-001-01', name: 'Nguyễn Thị Hoa', role: 'creator', department: 'Phòng HSSE', isRequired: true, order: 1, status: 'signed', signedAt: '2026-03-15T11:00:00', signMethod: 'electronic_handwrite', comment: 'Đã kiểm tra hiện trường và xác nhận thông tin biên bản.' },
      { id: 'SG-001-02', name: 'Lê Thị Hoa', role: 'witness', department: 'Phân xưởng SX A', isRequired: true, order: 2, status: 'signed', signedAt: '2026-03-15T14:30:00', signMethod: 'electronic_handwrite', comment: 'Xác nhận đã chứng kiến sự cố.' },
      { id: 'SG-001-03', name: 'Phạm Quốc Hưng', role: 'supervisor', department: 'Phân xưởng SX A', isRequired: true, order: 3, status: 'signed', signedAt: '2026-03-16T08:15:00', signMethod: 'digital_cert', comment: 'Đã tiếp nhận và đang phối hợp điều tra nguyên nhân.' },
      { id: 'SG-001-04', name: 'Lê Văn Thắng', role: 'approver', department: 'Ban Giám đốc', isRequired: true, order: 4, status: 'signed', signedAt: '2026-03-17T16:20:00', signMethod: 'digital_cert', comment: 'Phê duyệt biên bản và yêu cầu điều tra nguyên nhân gốc rễ trong 5 ngày.' },
    ],
    auditLog: [
      { id: 'AL-001-01', timestamp: '2026-03-15T10:45:00', action: 'created', actor: 'Nguyễn Thị Hoa', actorRole: 'Cán bộ HSSE', details: 'Tạo biên bản từ sự cố INC-2026-001. Lựa chọn mẫu BB-TNLĐ-01.', ipAddress: '192.168.1.45' },
      { id: 'AL-001-02', timestamp: '2026-03-15T10:55:00', action: 'edited', actor: 'Nguyễn Thị Hoa', actorRole: 'Cán bộ HSSE', details: 'Bổ sung 2 ảnh hiện trường và 1 video CCTV.', ipAddress: '192.168.1.45' },
      { id: 'AL-001-03', timestamp: '2026-03-15T10:58:00', action: 'sent_for_signing', actor: 'Nguyễn Thị Hoa', actorRole: 'Cán bộ HSSE', details: 'Gửi biên bản cho 4 người ký theo quy trình tuần tự. Hạn hoàn thành: 22/03/2026.', ipAddress: '192.168.1.45' },
      { id: 'AL-001-04', timestamp: '2026-03-15T11:00:00', action: 'signed', actor: 'Nguyễn Thị Hoa', actorRole: 'Người lập biên bản', details: 'Ký tay điện tử. Thiết bị: Desktop Chrome/Windows.', ipAddress: '192.168.1.45' },
      { id: 'AL-001-05', timestamp: '2026-03-15T11:30:00', action: 'viewed', actor: 'Lê Thị Hoa', actorRole: 'Nhân chứng', details: 'Xem biên bản lần đầu. Thiết bị: Mobile Safari/iOS.', ipAddress: '192.168.1.78' },
      { id: 'AL-001-06', timestamp: '2026-03-15T14:30:00', action: 'signed', actor: 'Lê Thị Hoa', actorRole: 'Nhân chứng', details: 'Ký tay điện tử tại hiện trường (tablet). Thiết bị: Tablet Safari/iOS.', ipAddress: '192.168.1.78' },
      { id: 'AL-001-07', timestamp: '2026-03-15T15:00:00', action: 'reminded', actor: 'Hệ thống', actorRole: 'Auto', details: 'Nhắc ký tự động gửi đến Phạm Quốc Hưng (Email + SMS).', ipAddress: 'System' },
      { id: 'AL-001-08', timestamp: '2026-03-16T08:00:00', action: 'viewed', actor: 'Phạm Quốc Hưng', actorRole: 'Quản lý trực tiếp', details: 'Xem biên bản. Thiết bị: Desktop Chrome/Windows.', ipAddress: '192.168.1.56' },
      { id: 'AL-001-09', timestamp: '2026-03-16T08:15:00', action: 'signed', actor: 'Phạm Quốc Hưng', actorRole: 'Quản lý trực tiếp', details: 'Ký chữ ký số (USB Token). Serial: CertToken-2024-0456.', ipAddress: '192.168.1.56' },
      { id: 'AL-001-10', timestamp: '2026-03-17T16:20:00', action: 'signed', actor: 'Lê Văn Thắng', actorRole: 'Giám đốc', details: 'Ký chữ ký số (USB Token). Serial: CertToken-2023-0089. Phê duyệt hoàn tất.', ipAddress: '192.168.1.10' },
      { id: 'AL-001-11', timestamp: '2026-03-17T16:20:00', action: 'locked', actor: 'Hệ thống', actorRole: 'Auto', details: 'Biên bản đã được khóa sau khi tất cả người ký hoàn tất. Không thể chỉnh sửa.', ipAddress: 'System' },
      { id: 'AL-001-12', timestamp: '2026-03-17T16:25:00', action: 'downloaded', actor: 'Nguyễn Thị Hoa', actorRole: 'Cán bộ HSSE', details: 'Tải xuống bản PDF có chữ ký hoàn chỉnh.', ipAddress: '192.168.1.45' },
    ],
  },

  // ── BB-2026-002: In Progress – Vi phạm PPE Nhà thầu ──────────────────────
  {
    id: 'BB-002',
    docCode: 'BB-2026-002',
    docType: 'violation_record',
    templateName: 'Mẫu BB-VP-NT-02',
    title: 'Biên bản vi phạm sử dụng PPE – Nhà thầu Bảo dưỡng Công nghiệp Đông Sài Gòn',
    contractorRef: { id: 'NT-003', code: 'NT-003', name: 'Công ty TNHH Bảo dưỡng Công nghiệp Đông Sài Gòn' },
    incidentTime: '2026-04-20T14:15:00',
    incidentLocation: 'Phân xưởng B – Khu vực bảo dưỡng thiết bị, hành lang lối vào máy nén khí',
    description:
      'Trong đợt kiểm tra đột xuất ngày 20/04/2026 lúc 14h15, cán bộ HSSE Lê Đức Anh phát hiện 4/7 công nhân thuộc nhà thầu Bảo dưỡng Đông Sài Gòn đang thực hiện công việc bảo dưỡng thiết bị trong phân xưởng B không đeo khẩu trang phòng độc theo yêu cầu. Đây là lần vi phạm thứ 2 trong vòng 30 ngày của nhà thầu này.',
    consequences: 'Vi phạm quy định HSSE – Mức phạt: Cảnh cáo chính thức, tạm dừng công việc 2 giờ để tái huấn luyện. Ghi nhận vào hồ sơ nhà thầu.',
    immediateActions: '1. Yêu cầu tất cả công nhân dừng việc ngay. 2. Tái cấp phát và hướng dẫn đeo khẩu trang đúng cách. 3. Lập biên bản vi phạm. 4. Thông báo cho quản lý nhà thầu.',
    witnesses: ['Nguyễn Tấn Khoa – Giám sát khu vực'],
    workflowType: 'sequential',
    status: 'in_progress',
    deadline: '2026-05-17',
    createdBy: 'Lê Đức Anh',
    createdAt: '2026-04-20T15:00:00',
    attachments: [
      { id: 'ATT-002-01', fileName: 'Vi_pham_PPE_NT003_01.jpg', fileType: 'image', fileSize: '1.6 MB', uploadedBy: 'Lê Đức Anh', uploadedAt: '2026-04-20T14:20:00', description: 'Hình ảnh ghi nhận công nhân không đeo khẩu trang' },
      { id: 'ATT-002-02', fileName: 'Vi_pham_PPE_NT003_02.jpg', fileType: 'image', fileSize: '1.4 MB', uploadedBy: 'Lê Đức Anh', uploadedAt: '2026-04-20T14:22:00', description: 'Hình ảnh tổng quan khu vực làm việc' },
    ],
    signers: [
      { id: 'SG-002-01', name: 'Lê Đức Anh', role: 'hsse_officer', department: 'Phòng HSSE', isRequired: true, order: 1, status: 'signed', signedAt: '2026-04-20T15:10:00', signMethod: 'electronic_handwrite', comment: 'Đã kiểm tra thực địa và xác nhận vi phạm.' },
      { id: 'SG-002-02', name: 'Nguyễn Tấn Khoa', role: 'supervisor', department: 'Phân xưởng B', isRequired: true, order: 2, status: 'signed', signedAt: '2026-04-20T16:30:00', signMethod: 'electronic_handwrite', comment: 'Đã xác nhận thông tin. Sẽ giám sát chặt hơn.' },
      { id: 'SG-002-03', name: 'Ông Võ Thành Nhân', role: 'contractor_rep', company: 'Công ty TNHH Bảo dưỡng Công nghiệp Đông Sài Gòn', isRequired: true, order: 3, status: 'pending', phone: '0944 555 666' },
      { id: 'SG-002-04', name: 'Trần Quốc Bảo', role: 'department_head', department: 'Phòng Sản xuất', isRequired: true, order: 4, status: 'waiting' },
      { id: 'SG-002-05', name: 'Nguyễn Thị Hoa', role: 'approver', department: 'Phòng HSSE', isRequired: true, order: 5, status: 'waiting' },
    ],
    auditLog: [
      { id: 'AL-002-01', timestamp: '2026-04-20T15:00:00', action: 'created', actor: 'Lê Đức Anh', actorRole: 'Cán bộ HSSE', details: 'Tạo biên bản vi phạm từ đợt kiểm tra đột xuất. Mẫu BB-VP-NT-02.', ipAddress: '192.168.1.67' },
      { id: 'AL-002-02', timestamp: '2026-04-20T15:05:00', action: 'sent_for_signing', actor: 'Lê Đức Anh', actorRole: 'Cán bộ HSSE', details: 'Gửi cho 5 người ký tuần tự. Hạn: 17/05/2026.', ipAddress: '192.168.1.67' },
      { id: 'AL-002-03', timestamp: '2026-04-20T15:10:00', action: 'signed', actor: 'Lê Đức Anh', actorRole: 'Cán bộ HSSE', details: 'Ký tay điện tử. Thiết bị: Mobile Chrome/Android.', ipAddress: '192.168.1.67' },
      { id: 'AL-002-04', timestamp: '2026-04-20T16:20:00', action: 'viewed', actor: 'Nguyễn Tấn Khoa', actorRole: 'Giám sát', details: 'Xem biên bản. Thiết bị: Desktop.', ipAddress: '192.168.1.72' },
      { id: 'AL-002-05', timestamp: '2026-04-20T16:30:00', action: 'signed', actor: 'Nguyễn Tấn Khoa', actorRole: 'Giám sát', details: 'Ký tay điện tử trên tablet tại hiện trường.', ipAddress: '192.168.1.72' },
      { id: 'AL-002-06', timestamp: '2026-04-22T09:00:00', action: 'reminded', actor: 'Hệ thống', actorRole: 'Auto', details: 'Nhắc ký lần 1 gửi đến Ông Võ Thành Nhân (SMS: 0944-555-666).', ipAddress: 'System' },
      { id: 'AL-002-07', timestamp: '2026-04-25T09:00:00', action: 'reminded', actor: 'Hệ thống', actorRole: 'Auto', details: 'Nhắc ký lần 2 (SMS + Email). Còn 22 ngày.', ipAddress: 'System' },
    ],
  },

  // ── BB-2026-003: In Progress – Sự cố thiết bị ────────────────────────────
  {
    id: 'BB-003',
    docCode: 'BB-2026-003',
    docType: 'equipment_incident',
    templateName: 'Mẫu BB-SCTB-01',
    title: 'Biên bản sự cố thiết bị – Máy nén khí 75kW bị nổ van an toàn áp suất',
    incidentTime: '2026-04-28T07:45:00',
    incidentLocation: 'Trạm khí nén – Khu vực nhà kỹ thuật, Phân xưởng Cơ điện',
    description:
      'Lúc 07h45 ngày 28/04/2026, máy nén khí 75kW (số serial MNK-CĐ-003) tại trạm khí nén bất ngờ phát ra tiếng nổ lớn kèm theo xả hơi và khói. Kiểm tra xác định: van an toàn áp suất đã tự kích hoạt và xả khí do áp suất trong bình chứa vượt quá giới hạn cho phép (12 bar so với max 10 bar). Không có thương tích người. Toàn bộ máy đã được dừng và khu vực phong tỏa.',
    consequences: 'Không có thương tích người. Thiệt hại thiết bị: van an toàn bị hỏng, ước tính sửa chữa 8.500.000 đồng. Gián đoạn cung cấp khí nén trong 6 tiếng.',
    immediateActions: '1. Dừng toàn bộ máy nén, đóng van cô lập. 2. Phong tỏa bán kính 10m. 3. Thông báo kỹ thuật viên kiểm tra ngay. 4. Chuyển sang nguồn khí nén dự phòng.',
    witnesses: ['Hoàng Văn Tuấn – Vận hành ca sáng'],
    workflowType: 'sequential',
    status: 'in_progress',
    deadline: '2026-05-14',
    createdBy: 'Nguyễn Thị Hoa',
    createdAt: '2026-04-28T09:00:00',
    attachments: [
      { id: 'ATT-003-01', fileName: 'May_nen_khi_su_co.jpg', fileType: 'image', fileSize: '2.3 MB', uploadedBy: 'Nguyễn Thị Hoa', uploadedAt: '2026-04-28T09:15:00', description: 'Hình chụp van an toàn bị hỏng' },
      { id: 'ATT-003-02', fileName: 'Bang_do_ap_suat_log.pdf', fileType: 'pdf', fileSize: '0.8 MB', uploadedBy: 'Hoàng Văn Tuấn', uploadedAt: '2026-04-28T10:00:00', description: 'Log áp suất 24h trước sự cố' },
    ],
    signers: [
      { id: 'SG-003-01', name: 'Nguyễn Thị Hoa', role: 'hsse_officer', department: 'Phòng HSSE', isRequired: true, order: 1, status: 'signed', signedAt: '2026-04-28T09:30:00', signMethod: 'electronic_handwrite', comment: 'Đã khảo sát hiện trường, xác nhận sự cố.' },
      { id: 'SG-003-02', name: 'Hoàng Văn Tuấn', role: 'witness', department: 'Phòng Cơ điện', isRequired: true, order: 2, status: 'signed', signedAt: '2026-04-28T10:30:00', signMethod: 'otp_sms', comment: 'Xác nhận đã chứng kiến và xử lý ban đầu.' },
      { id: 'SG-003-03', name: 'Đặng Văn Minh', role: 'supervisor', department: 'Phòng Cơ điện – Bảo trì', isRequired: true, order: 3, status: 'pending', email: 'minh.dang@company.vn', phone: '0933 456 789' },
      { id: 'SG-003-04', name: 'Lê Văn Thắng', role: 'approver', department: 'Ban Giám đốc', isRequired: true, order: 4, status: 'waiting' },
    ],
    auditLog: [
      { id: 'AL-003-01', timestamp: '2026-04-28T09:00:00', action: 'created', actor: 'Nguyễn Thị Hoa', actorRole: 'Cán bộ HSSE', details: 'Tạo biên bản sự cố thiết bị từ báo cáo sự cố.' },
      { id: 'AL-003-02', timestamp: '2026-04-28T09:20:00', action: 'sent_for_signing', actor: 'Nguyễn Thị Hoa', actorRole: 'Cán bộ HSSE', details: 'Gửi 4 người ký tuần tự. Hạn: 14/05/2026.' },
      { id: 'AL-003-03', timestamp: '2026-04-28T09:30:00', action: 'signed', actor: 'Nguyễn Thị Hoa', actorRole: 'Cán bộ HSSE', details: 'Ký tay điện tử.' },
      { id: 'AL-003-04', timestamp: '2026-04-28T10:30:00', action: 'signed', actor: 'Hoàng Văn Tuấn', actorRole: 'Nhân chứng', details: 'Xác nhận qua OTP SMS: +84933456xxx.' },
      { id: 'AL-003-05', timestamp: '2026-05-05T09:00:00', action: 'reminded', actor: 'Hệ thống', actorRole: 'Auto', details: 'Nhắc ký gửi Đặng Văn Minh (Email + SMS). Còn 9 ngày.' },
    ],
  },

  // ── BB-2026-004: Pending – Tạm dừng thi công ─────────────────────────────
  {
    id: 'BB-004',
    docCode: 'BB-2026-004',
    docType: 'work_suspension',
    templateName: 'Mẫu BB-TDTC-01',
    title: 'Biên bản tạm dừng thi công – Nhà thầu Vệ sinh Công nghiệp Sạch vi phạm nghiêm trọng',
    contractorRef: { id: 'NT-004', code: 'NT-004', name: 'Công ty TNHH Vệ sinh Công nghiệp Sạch' },
    incidentTime: '2026-05-08T10:00:00',
    incidentLocation: 'Khu vực bồn chứa hóa chất, Phân xưởng Hóa chất',
    description:
      'Lúc 10h00 ngày 08/05/2026, cán bộ HSSE phát hiện 6/8 công nhân nhà thầu Vệ sinh Sạch đang thực hiện vệ sinh bồn chứa hóa chất trong không gian hạn chế mà KHÔNG có Giấy phép Làm việc hợp lệ. Đây là vi phạm nghiêm trọng quy định an toàn, có nguy cơ cao gây tử vong. Đây là vi phạm lần 3 trong 6 tháng qua.',
    consequences: 'Tạm dừng TOÀN BỘ hoạt động thi công của nhà thầu trên toàn nhà máy kể từ 10h00/08/05/2026. Xem xét chấm dứt hợp đồng và đưa vào danh sách nhà thầu bị đình chỉ.',
    immediateActions: '1. Dừng công việc ngay lập tức. 2. Đưa toàn bộ công nhân ra khỏi khu vực. 3. Thu hồi thẻ vào cổng toàn bộ nhân sự nhà thầu. 4. Lập biên bản tạm dừng thi công.',
    witnesses: ['Lê Đức Anh – Cán bộ HSSE', 'Bảo vệ cổng số 2'],
    workflowType: 'sequential',
    status: 'pending',
    deadline: '2026-05-15',
    createdBy: 'Nguyễn Thị Hoa',
    createdAt: '2026-05-08T11:00:00',
    attachments: [
      { id: 'ATT-004-01', fileName: 'Vi_pham_NT004_08052026.jpg', fileType: 'image', fileSize: '1.9 MB', uploadedBy: 'Lê Đức Anh', uploadedAt: '2026-05-08T10:30:00', description: 'Bằng chứng vi phạm tại bồn hóa chất' },
    ],
    signers: [
      { id: 'SG-004-01', name: 'Nguyễn Thị Hoa', role: 'hsse_officer', department: 'Phòng HSSE', isRequired: true, order: 1, status: 'pending' },
      { id: 'SG-004-02', name: 'Ông Trần Văn Bảo', role: 'contractor_rep', company: 'Công ty TNHH Vệ sinh Công nghiệp Sạch', isRequired: true, order: 2, status: 'waiting', phone: '0978 556 677' },
      { id: 'SG-004-03', name: 'Lê Văn Thắng', role: 'approver', department: 'Ban Giám đốc', isRequired: true, order: 3, status: 'waiting' },
    ],
    auditLog: [
      { id: 'AL-004-01', timestamp: '2026-05-08T11:00:00', action: 'created', actor: 'Nguyễn Thị Hoa', actorRole: 'Trưởng phòng HSSE', details: 'Tạo biên bản tạm dừng thi công khẩn cấp. Mẫu BB-TDTC-01.', ipAddress: '192.168.1.45' },
      { id: 'AL-004-02', timestamp: '2026-05-08T11:10:00', action: 'sent_for_signing', actor: 'Nguyễn Thị Hoa', actorRole: 'Trưởng phòng HSSE', details: 'Gửi 3 người ký tuần tự. Hạn khẩn: 15/05/2026.', ipAddress: '192.168.1.45' },
    ],
  },

  // ── BB-2026-005: Rejected – Vi phạm PCCC ────────────────────────────────
  {
    id: 'BB-005',
    docCode: 'BB-2026-005',
    docType: 'inspection_finding',
    templateName: 'Mẫu BB-VP-PCCC-01',
    title: 'Biên bản vi phạm PCCC – Kho hàng khu B thiếu thiết bị chữa cháy theo quy định',
    incidentTime: '2026-05-05T11:00:00',
    incidentLocation: 'Kho hàng thành phẩm khu B – Lô B3, B4',
    description:
      'Trong đợt kiểm tra PCCC định kỳ tháng 5/2026, đoàn kiểm tra phát hiện: Khu vực B3-B4 thiếu 3 bình chữa cháy bột CO2 theo quy định (hiện có 2/5 bình yêu cầu); 1 bình hiện có đã hết hạn kiểm định từ 3 tháng trước; Không có biển hướng dẫn thoát hiểm tại lối ra phụ.',
    witnesses: ['Đặng Văn Minh – Thành viên đoàn kiểm tra'],
    workflowType: 'parallel',
    status: 'rejected',
    deadline: '2026-05-12',
    rejectedReason: 'Người vi phạm từ chối ký biên bản với lý do: Nội dung biên bản không chính xác – số lượng bình chữa cháy trong kho được quản lý bởi bộ phận Kỹ thuật, không thuộc trách nhiệm trực tiếp của bộ phận Kho.',
    createdBy: 'Lê Đức Anh',
    createdAt: '2026-05-05T14:00:00',
    attachments: [
      { id: 'ATT-005-01', fileName: 'Thieu_binh_chua_chay_B3.jpg', fileType: 'image', fileSize: '1.1 MB', uploadedBy: 'Lê Đức Anh', uploadedAt: '2026-05-05T11:30:00', description: 'Tủ bình chữa cháy thiếu tại B3' },
    ],
    signers: [
      { id: 'SG-005-01', name: 'Lê Đức Anh', role: 'hsse_officer', department: 'Phòng HSSE', isRequired: true, order: 1, status: 'signed', signedAt: '2026-05-05T14:30:00', signMethod: 'electronic_handwrite' },
      { id: 'SG-005-02', name: 'Phan Thị Linh', role: 'violator', department: 'Kho bãi Khu B', isRequired: true, order: 1, status: 'rejected', signedAt: '2026-05-06T09:00:00', comment: 'Từ chối ký. Lý do: Bình chữa cháy do bộ phận Kỹ thuật quản lý, không phải trách nhiệm của Kho.' },
      { id: 'SG-005-03', name: 'Nguyễn Thị Hoa', role: 'approver', department: 'Phòng HSSE', isRequired: true, order: 2, status: 'waiting' },
    ],
    auditLog: [
      { id: 'AL-005-01', timestamp: '2026-05-05T14:00:00', action: 'created', actor: 'Lê Đức Anh', actorRole: 'Cán bộ HSSE', details: 'Tạo biên bản vi phạm PCCC từ đợt kiểm tra định kỳ.' },
      { id: 'AL-005-02', timestamp: '2026-05-05T14:20:00', action: 'sent_for_signing', actor: 'Lê Đức Anh', actorRole: 'Cán bộ HSSE', details: 'Gửi song song cho 2 người. Hạn: 12/05/2026.' },
      { id: 'AL-005-03', timestamp: '2026-05-05T14:30:00', action: 'signed', actor: 'Lê Đức Anh', actorRole: 'Cán bộ HSSE', details: 'Ký tay điện tử. Hoàn tất phần người lập.' },
      { id: 'AL-005-04', timestamp: '2026-05-06T08:45:00', action: 'viewed', actor: 'Phan Thị Linh', actorRole: 'Quản lý kho', details: 'Xem biên bản lần đầu.' },
      { id: 'AL-005-05', timestamp: '2026-05-06T09:00:00', action: 'rejected', actor: 'Phan Thị Linh', actorRole: 'Quản lý kho', details: 'Từ chối ký. Ghi ý kiến phản đối về phân công trách nhiệm.' },
    ],
  },
];
