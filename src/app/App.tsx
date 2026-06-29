import { useState } from 'react';
import { RiskAssessmentForm, RiskAssessment } from './components/RiskAssessmentForm';
import { RiskDashboard } from './components/RiskDashboard';
import { RiskDetailView } from './components/RiskDetailView';
import { IncidentForm, Incident } from './components/IncidentForm';
import { IncidentDashboard } from './components/IncidentDashboard';
import { IncidentDetailView } from './components/IncidentDetailView';
import { RCAData } from './components/RootCauseAnalysis';
import { CAPAForm, CAPA } from './components/CAPAForm';
import { CAPADashboard } from './components/CAPADashboard';
import { CAPADetailView } from './components/CAPADetailView';
import { Employee } from './components/PersonnelTypes';
import { PersonnelDashboard } from './components/PersonnelDashboard';
import { PersonnelDetailView } from './components/PersonnelDetailView';
import { WorkPermit } from './components/WorkPermitTypes';
import { WorkPermitForm } from './components/WorkPermitForm';
import { WorkPermitDashboard } from './components/WorkPermitDashboard';
import { WorkPermitDetailView } from './components/WorkPermitDetailView';
import { Button } from './components/ui/button';
import { Plus, LayoutDashboard, ClipboardList } from 'lucide-react';
import { InspectionPlan } from './components/SiteInspectionTypes';
import { SiteInspectionDashboard } from './components/SiteInspectionDashboard';
import { SiteInspectionPlanForm } from './components/SiteInspectionPlanForm';
import { SiteInspectionExecutionForm } from './components/SiteInspectionExecutionForm';
import { SiteInspectionDetailView } from './components/SiteInspectionDetailView';
import { TrainingDashboard } from './components/TrainingDashboard';
import { TrainingCourseForm } from './components/TrainingCourseForm';
import { TrainingResultEntry } from './components/TrainingResultEntry';
import { TrainingCourse } from './components/TrainingTypes';
import { PPEDashboard } from './components/PPEDashboard';
import { EnvMonitoringDashboard } from './components/EnvMonitoringDashboard';
import { HealthRecordDashboard } from './components/HealthRecordDashboard';
import { MedicalSupplyDashboard } from './components/MedicalSupplyDashboard';
import { MedicalSupplyForm } from './components/MedicalSupplyForm';
import { MedicalSupply } from './components/MedicalSupplyTypes';
import { HealthRecord, HealthExamPlan, InjurySeverityLevel } from './components/HealthRecordTypes';
import { HEALTH_RECORDS as INITIAL_HEALTH_RECORDS, EXAM_PLANS as INITIAL_EXAM_PLANS } from './components/HealthRecordTypes';
import { ContractorDashboard } from './components/ContractorDashboard';
import { SigningWorkflowDashboard } from './components/SigningWorkflowDashboard';
import { PCCCDashboard } from './components/PCCCDashboard';
import { PCCCDeviceDetail } from './components/PCCCDeviceDetail';
import { PCCCInspectionDetail } from './components/PCCCInspectionDetail';
import { PCCCIncidentDetail } from './components/PCCCIncidentDetail';
import {
  PCCCDevice,
  PCCCInspection,
  PCCCIncident,
  SAMPLE_DEVICES,
  SAMPLE_INSPECTIONS,
  SAMPLE_INCIDENTS,
  SAMPLE_DRILLS,
} from './components/PCCCTypes';
import { PolicyDashboard } from './components/PolicyDashboard';
import { InspectionCertificateDashboard } from './components/InspectionCertificateDashboard';
import { HSSEContractDashboard } from './components/HSSEContractDashboard';
import { LegalDocumentDashboard } from './components/LegalDocumentDashboard';
import { OperationAlertDashboard } from './components/OperationAlertDashboard';
import { HSSEAppSidebar } from './components/HSSEAppSidebar';
import { VaultDashboard } from './components/VaultDashboard';
import {
  Vault,
  VaultDevice,
  VaultAlert,
  VaultActivity,
  VaultAsset,
} from './components/VaultTypes';
import {
  createWorkInjuryFromIncident,
  addWorkInjuryToHealthRecord,
  createPostAccidentExamPlan,
  updateWorkInjuryClassification,
} from './services/HealthIncidentService';

export default function App() {
  const [activeModule, setActiveModule] = useState<'risk' | 'incident' | 'capa' | 'personnel' | 'permit' | 'inspection' | 'training' | 'ppe' | 'env' | 'health' | 'contractor' | 'signing' | 'medsupplies' | 'pccc' | 'policy' | 'contract' | 'legal' | 'inspection_cert' | 'operation_alerts' | 'vault'>('risk');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'new'>('dashboard');
  const [selectedRisk, setSelectedRisk] = useState<RiskAssessment | null>(null);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [selectedCAPA, setSelectedCAPA] = useState<CAPA | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [selectedPermit, setSelectedPermit] = useState<WorkPermit | null>(null);
  const [selectedInspection, setSelectedInspection] = useState<InspectionPlan | null>(null);
  const [executingInspection, setExecutingInspection] = useState<InspectionPlan | null>(null);
  const [trainingCourses, setTrainingCourses] = useState<TrainingCourse[]>([]);
  const [recordingCourse, setRecordingCourse] = useState<TrainingCourse | null>(null);
  // ── Health module state (shared with Incident module for post-accident workflow) ──
  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>(INITIAL_HEALTH_RECORDS);
  const [examPlans, setExamPlans] = useState<HealthExamPlan[]>(INITIAL_EXAM_PLANS);
  // ── PCCC module state ──
  const [pcccDevices, setPcccDevices] = useState<PCCCDevice[]>(SAMPLE_DEVICES);
  const [pcccInspections, setPcccInspections] = useState<PCCCInspection[]>(SAMPLE_INSPECTIONS);
  const [pcccIncidents, setPcccIncidents] = useState<PCCCIncident[]>(SAMPLE_INCIDENTS);
  const [pcccDrills, setPcccDrills] = useState<PCCCDrill[]>(SAMPLE_DRILLS);
  const [selectedPccDevice, setSelectedPcccDevice] = useState<PCCCDevice | null>(null);
  const [selectedPcccInspection, setSelectedPcccInspection] = useState<PCCCInspection | null>(null);
  const [selectedPcccIncident, setSelectedPcccIncident] = useState<PCCCIncident | null>(null);
  const [medicalSupplies, setMedicalSupplies] = useState<MedicalSupply[]>([]);

  // ── Vault module state ──
  const [vaults, setVaults] = useState<Vault[]>([
    { id: 'KQ-01', name: 'Kho Quỹ 01', location: 'Tầng 1 - Trụ sở chính', doorStatus: 'closed', lastActivity: 'Mở kho kiểm tra định kỳ', lastActivityTime: '2024-06-15 14:30', deviceCount: { total: 4, online: 4, offline: 0 } },
    { id: 'KQ-02', name: 'Kho Quỹ 02', location: 'Tầng 1 - Trụ sở chính', doorStatus: 'open', lastActivity: 'Nhập tiền USD', lastActivityTime: '2024-06-15 10:15', deviceCount: { total: 4, online: 3, offline: 1 } },
    { id: 'KQ-03', name: 'Kho Quỹ 03', location: 'Chi nhánh Quận 1', doorStatus: 'closed', lastActivity: 'Đóng kho cuối ngày', lastActivityTime: '2024-06-14 18:00', deviceCount: { total: 4, online: 4, offline: 0 } },
    { id: 'KQ-04', name: 'Kho Quỹ 04', location: 'Chi nhánh Quận 3', doorStatus: 'alert', lastActivity: 'Cảnh báo số người', lastActivityTime: '2024-06-15 14:32', deviceCount: { total: 4, online: 2, offline: 2 } },
  ]);
  const [vaultDevices, setVaultDevices] = useState<VaultDevice[]>([
    { id: 'DEV-001', vaultId: 'KQ-01', vaultName: 'Kho Quỹ 01', name: 'Camera Buffer 01', type: 'camera', status: 'online', lastHeartbeat: '2024-06-15 14:45', ipAddress: '192.168.1.101' },
    { id: 'DEV-002', vaultId: 'KQ-01', vaultName: 'Kho Quỹ 01', name: 'FaceID 01', type: 'faceid', status: 'online', lastHeartbeat: '2024-06-15 14:45', ipAddress: '192.168.1.102' },
    { id: 'DEV-003', vaultId: 'KQ-01', vaultName: 'Kho Quỹ 01', name: 'Terminal 01', type: 'terminal', status: 'online', lastHeartbeat: '2024-06-15 14:45', ipAddress: '192.168.1.103' },
    { id: 'DEV-004', vaultId: 'KQ-01', vaultName: 'Kho Quỹ 01', name: 'DoorCam 01', type: 'doorcam', status: 'online', lastHeartbeat: '2024-06-15 14:45', ipAddress: '192.168.1.104' },
    { id: 'DEV-005', vaultId: 'KQ-02', vaultName: 'Kho Quỹ 02', name: 'Camera Buffer 02', type: 'camera', status: 'online', lastHeartbeat: '2024-06-15 14:45', ipAddress: '192.168.2.101' },
    { id: 'DEV-006', vaultId: 'KQ-02', vaultName: 'Kho Quỹ 02', name: 'FaceID 02', type: 'faceid', status: 'warning', lastHeartbeat: '2024-06-15 14:43', ipAddress: '192.168.2.102' },
    { id: 'DEV-007', vaultId: 'KQ-02', vaultName: 'Kho Quỹ 02', name: 'Terminal 02', type: 'terminal', status: 'online', lastHeartbeat: '2024-06-15 14:45', ipAddress: '192.168.2.103' },
    { id: 'DEV-008', vaultId: 'KQ-02', vaultName: 'Kho Quỹ 02', name: 'DoorCam 02', type: 'doorcam', status: 'offline', lastHeartbeat: '2024-06-15 14:30', ipAddress: '192.168.2.104' },
    { id: 'DEV-009', vaultId: 'KQ-03', vaultName: 'Kho Quỹ 03', name: 'Camera Buffer 03', type: 'camera', status: 'online', lastHeartbeat: '2024-06-15 14:45', ipAddress: '192.168.3.101' },
    { id: 'DEV-010', vaultId: 'KQ-03', vaultName: 'Kho Quỹ 03', name: 'FaceID 03', type: 'faceid', status: 'online', lastHeartbeat: '2024-06-15 14:45', ipAddress: '192.168.3.102' },
    { id: 'DEV-011', vaultId: 'KQ-03', vaultName: 'Kho Quỹ 03', name: 'Terminal 03', type: 'terminal', status: 'online', lastHeartbeat: '2024-06-15 14:45', ipAddress: '192.168.3.103' },
    { id: 'DEV-012', vaultId: 'KQ-03', vaultName: 'Kho Quỹ 03', name: 'DoorCam 03', type: 'doorcam', status: 'online', lastHeartbeat: '2024-06-15 14:45', ipAddress: '192.168.3.104' },
    { id: 'DEV-013', vaultId: 'KQ-04', vaultName: 'Kho Quỹ 04', name: 'Camera Buffer 04', type: 'camera', status: 'online', lastHeartbeat: '2024-06-15 14:45', ipAddress: '192.168.4.101' },
    { id: 'DEV-014', vaultId: 'KQ-04', vaultName: 'Kho Quỹ 04', name: 'FaceID 04', type: 'faceid', status: 'offline', lastHeartbeat: '2024-06-15 14:20', ipAddress: '192.168.4.102' },
    { id: 'DEV-015', vaultId: 'KQ-04', vaultName: 'Kho Quỹ 04', name: 'Terminal 04', type: 'terminal', status: 'warning', lastHeartbeat: '2024-06-15 14:44', ipAddress: '192.168.4.103' },
    { id: 'DEV-016', vaultId: 'KQ-04', vaultName: 'Kho Quỹ 04', name: 'DoorCam 04', type: 'doorcam', status: 'offline', lastHeartbeat: '2024-06-15 14:15', ipAddress: '192.168.4.104' },
  ]);
  const [vaultAlerts, setVaultAlerts] = useState<VaultAlert[]>([
    { id: 'ALT-001', vaultId: 'KQ-04', vaultName: 'Kho Quỹ 04', type: 'wrong_person_count', description: 'Phát hiện 2 người (yêu cầu 3 người)', timestamp: '2024-06-15 14:32', status: 'pending' },
    { id: 'ALT-002', vaultId: 'KQ-02', vaultName: 'Kho Quỹ 02', type: 'unauthorized_open', description: 'Mở cửa không có yêu cầu phê duyệt', timestamp: '2024-06-15 14:28', status: 'pending' },
    { id: 'ALT-003', vaultId: 'KQ-04', vaultName: 'Kho Quỹ 04', type: 'device_offline', description: 'FaceID 04 mất kết nối hơn 10 giây', timestamp: '2024-06-15 14:20', status: 'acknowledged', acknowledgedBy: 'Nguyễn Văn A', acknowledgedAt: '2024-06-15 14:25' },
    { id: 'ALT-004', vaultId: 'KQ-02', vaultName: 'Kho Quỹ 02', type: 'device_offline', description: 'DoorCam 02 mất kết nối hơn 10 giây', timestamp: '2024-06-15 14:30', status: 'pending' },
    { id: 'ALT-005', vaultId: 'KQ-04', vaultName: 'Kho Quỹ 04', type: 'behavior_anomaly', description: 'Phát hiện hành vi bất thường - ở lại sau giờ làm việc', timestamp: '2024-06-14 19:30', status: 'resolved', resolvedBy: 'Trần Thị B', resolvedAt: '2024-06-14 19:45' },
  ]);
  const [vaultActivities, setVaultActivities] = useState<VaultActivity[]>([
    { id: 'ACT-001', vaultId: 'KQ-01', vaultName: 'Kho Quỹ 01', type: 'open_request', description: 'Mở kho kiểm tra định kỳ tháng', timestamp: '2024-06-15 14:30', performedBy: 'Nguyễn Văn A', participants: ['Trần Thị B', 'Lê Văn C'], referenceNumber: 'PYC-20240615-001', duration: 15 },
    { id: 'ACT-002', vaultId: 'KQ-01', vaultName: 'Kho Quỹ 01', type: 'close', description: 'Đóng kho hoàn tất kiểm tra', timestamp: '2024-06-15 14:45', performedBy: 'Nguyễn Văn A', duration: 15 },
    { id: 'ACT-003', vaultId: 'KQ-02', vaultName: 'Kho Quỹ 02', type: 'import', description: 'Nhập tiền USD từ chi nhánh', timestamp: '2024-06-15 10:15', performedBy: 'Trần Thị B', referenceNumber: 'PNK-20240615-001', assetCode: 'TS-USD-50000' },
    { id: 'ACT-004', vaultId: 'KQ-02', vaultName: 'Kho Quỹ 02', type: 'person_entry', description: 'Vào kho nhận tiền', timestamp: '2024-06-15 10:10', performedBy: 'Trần Thị B' },
    { id: 'ACT-005', vaultId: 'KQ-02', vaultName: 'Kho Quỹ 02', type: 'person_exit', description: 'Ra khỏi kho', timestamp: '2024-06-15 10:30', performedBy: 'Trần Thị B' },
    { id: 'ACT-006', vaultId: 'KQ-03', vaultName: 'Kho Quỹ 03', type: 'close', description: 'Đóng kho cuối ngày', timestamp: '2024-06-14 18:00', performedBy: 'Lê Văn C' },
  ]);
  const [vaultAssets, setVaultAssets] = useState<VaultAsset[]>([
    { id: 'AST-001', code: 'TS-USD-50000', name: 'Tiền USD 50,000', vaultId: 'KQ-02', vaultName: 'Kho Quỹ 02', area: 'KQ-02-A', status: 'in_vault', importDate: '2024-06-15', value: 5000000000, category: 'Tiền mặt' },
    { id: 'AST-002', code: 'TS-GOLD-001', name: 'Vàng SJC 9999', vaultId: 'KQ-01', vaultName: 'Kho Quỹ 01', area: 'KQ-01-A', status: 'in_vault', importDate: '2024-06-01', value: 15000000000, category: 'Vàng' },
    { id: 'AST-003', code: 'TS-DOC-001', name: 'Chứng từ thế chấp', vaultId: 'KQ-01', vaultName: 'Kho Quỹ 01', area: 'KQ-01-B', status: 'in_vault', importDate: '2024-05-15', category: 'Chứng từ' },
    { id: 'AST-004', code: 'TS-EQUIP-001', name: 'Máy đếm tiền', vaultId: 'KQ-03', vaultName: 'Kho Quỹ 03', area: 'KQ-03-A', status: 'maintenance', importDate: '2023-12-01', lastInventoryDate: '2024-06-01' },
  ]);
  const [risks, setRisks] = useState<RiskAssessment[]>([
    {
      id: 'RISK-001',
      activityName: 'Bảo trì thiết bị điện cao thế',
      workDescription: 'Thực hiện bảo trì định kỳ hệ thống điện cao thế tại phân xưởng sản xuất. Bao gồm kiểm tra, vệ sinh và thay thế linh kiện hư hỏng.',
      hazardType: 'Điện (Electrical)',
      hazardDescription: 'Tiếp xúc với điện cao thế khi thực hiện công việc bảo trì',
      potentialConsequences: 'Điện giật, bỏng điện, tử vong',
      likelihood: 3,
      severity: 5,
      riskScore: 15,
      currentControls: '- Cắt nguồn điện trước khi làm việc\n- Sử dụng thiết bị đo kiểm tra\n- Đeo găng tay cách điện\n- Có người giám sát',
      proposedControls: '- Đào tạo bổ sung về an toàn điện\n- Sử dụng khóa LOTO\n- Kiểm tra thiết bị bảo hộ trước khi làm việc\n- Lập giấy phép làm việc điện',
      assessor: 'Nguyễn Văn A',
      assessmentDate: '2026-04-15',
      area: 'Phân xưởng sản xuất A',
      status: 'approved',
      residualLikelihood: 2,
      residualSeverity: 5,
      residualRiskScore: 10,
      nextReviewDate: '2026-06-15',
      validityAssessmentDate: '2026-07-15',
      reviewCycle: 'quarterly',
      linkedPosition: 'Thợ điện bậc 4',
      linkedDepartment: 'Phòng Bảo trì',
      controlMeasures: [
        { id: 'CM-001-01', description: 'Triển khai hệ thống khóa LOTO cho toàn bộ thiết bị điện cao thế', type: 'engineering', assignedTo: 'Nguyễn Văn K', department: 'Kỹ thuật', dueDate: '2026-05-10', status: 'completed', completionDate: '2026-05-08', priority: 'critical' },
        { id: 'CM-001-02', description: 'Đào tạo 100% thợ điện về an toàn LOTO và làm việc điện hạ/cao thế', type: 'administrative', assignedTo: 'Phòng HSSE', department: 'HSSE', dueDate: '2026-05-20', status: 'in_progress', priority: 'high' },
        { id: 'CM-001-03', description: 'Cấp phát găng tay cách điện 35kV cho toàn bộ thợ điện', type: 'ppe', assignedTo: 'Trần Thị M', department: 'Kho vật tư', dueDate: '2026-05-15', status: 'completed', completionDate: '2026-05-14', priority: 'high' },
        { id: 'CM-001-04', description: 'Ban hành quy trình làm việc điện an toàn (PTW điện)', type: 'administrative', assignedTo: 'Lê Văn C', department: 'HSSE', dueDate: '2026-06-01', status: 'pending', priority: 'medium' },
      ],
    },
    {
      id: 'RISK-002',
      activityName: 'Làm việc trên cao - Bảo trì mái nhà',
      workDescription: 'Sửa chữa và thay thế tôn mái nhà xưởng tại khu vực nhà máy',
      hazardType: 'Làm việc trên cao (Work at Height)',
      hazardDescription: 'Nguy cơ ngã từ độ cao trên 2m khi thực hiện công việc sửa chữa mái',
      potentialConsequences: 'Ngã từ độ cao gây thương tích nghiêm trọng hoặc tử vong',
      likelihood: 4,
      severity: 5,
      riskScore: 20,
      currentControls: '- Sử dụng dây an toàn\n- Có lan can tạm thời\n- Đào tạo làm việc trên cao',
      proposedControls: '- Lắp đặt lưới an toàn\n- Kiểm tra dây an toàn định kỳ\n- Lập giấy phép làm việc trên cao\n- Cung cấp PPE đầy đủ (mũ, giày, dây)',
      assessor: 'Trần Thị B',
      assessmentDate: '2026-04-18',
      area: 'Khu vực nhà máy chính',
      status: 'pending_approval',
      residualLikelihood: 2,
      residualSeverity: 5,
      residualRiskScore: 10,
      nextReviewDate: '2026-05-30',
      validityAssessmentDate: '2026-06-18',
      reviewCycle: 'monthly',
      controlMeasures: [
        { id: 'CM-002-01', description: 'Lắp hệ thống dây neo cố định (anchor point) trên mái nhà xưởng', type: 'engineering', assignedTo: 'Lê Văn M', department: 'Kỹ thuật', dueDate: '2026-04-28', status: 'overdue', priority: 'critical' },
        { id: 'CM-002-02', description: 'Thay toàn bộ dây an toàn đã sử dụng trên 5 năm', type: 'engineering', assignedTo: 'Trần Thị B', department: 'HSSE', dueDate: '2026-05-05', status: 'overdue', priority: 'critical' },
        { id: 'CM-002-03', description: 'Lắp lưới an toàn chống ngã bên dưới khu vực làm việc trên mái', type: 'engineering', assignedTo: 'Lê Văn M', department: 'Kỹ thuật', dueDate: '2026-05-20', status: 'in_progress', priority: 'high' },
        { id: 'CM-002-04', description: 'Cấp phát bộ dây an toàn toàn thân (full-body harness) cho công nhân', type: 'ppe', assignedTo: 'Kho vật tư', department: 'Kho vận', dueDate: '2026-05-10', status: 'overdue', priority: 'critical' },
        { id: 'CM-002-05', description: 'Lập và áp dụng giấy phép làm việc trên cao cho tất cả công việc >2m', type: 'administrative', assignedTo: 'Phòng HSSE', department: 'HSSE', dueDate: '2026-06-01', status: 'pending', priority: 'high' },
      ],
    },
    {
      id: 'RISK-003',
      activityName: 'Vận hành máy cắt kim loại',
      workDescription: 'Vận hành máy cắt CNC để gia công sản phẩm kim loại',
      hazardType: 'Cơ học (Mechanical)',
      hazardDescription: 'Tiếp xúc với lưỡi cắt đang quay, nguy cơ cuốn tay vào máy',
      potentialConsequences: 'Đứt lìa ngón tay, tay, thương tích nghiêm trọng',
      likelihood: 2,
      severity: 4,
      riskScore: 8,
      currentControls: '- Có tấm chắn bảo vệ\n- Nút dừng khẩn cấp\n- Đào tạo vận hành an toàn',
      proposedControls: '- Lắp cảm biến an toàn\n- Kiểm tra định kỳ hệ thống an toàn\n- Sử dụng găng tay chống cắt',
      assessor: 'Lê Văn C',
      assessmentDate: '2026-04-20',
      area: 'Phân xưởng gia công',
      status: 'approved',
      nextReviewDate: '2026-07-20',
      validityAssessmentDate: '2026-10-20',
      reviewCycle: 'quarterly',
      linkedPosition: 'Công nhân vận hành máy móc',
      linkedDepartment: 'Phân xưởng sản xuất',
      controlMeasures: [
        { id: 'CM-003-01', description: 'Lắp cảm biến quang điện ngừng máy tự động khi phát hiện tay người', type: 'engineering', assignedTo: 'Nguyễn Văn K', department: 'Kỹ thuật', dueDate: '2026-05-25', status: 'in_progress', priority: 'high' },
        { id: 'CM-003-02', description: 'Cung cấp găng tay chống cắt cấp 5 (EN388) cho tất cả thợ CNC', type: 'ppe', assignedTo: 'Kho vật tư', department: 'Kho vận', dueDate: '2026-05-15', status: 'completed', completionDate: '2026-05-12', priority: 'medium' },
      ],
    },
    {
      id: 'RISK-004',
      activityName: 'Xử lý hóa chất ăn mòn',
      workDescription: 'Pha chế và sử dụng hóa chất tẩy rửa có tính ăn mòn cao',
      hazardType: 'Hóa học (Chemical)',
      hazardDescription: 'Tiếp xúc với hóa chất ăn mòn qua da, mắt, hô hấp',
      potentialConsequences: 'Bỏng hóa chất, tổn thương da, mắt, phổi',
      likelihood: 3,
      severity: 4,
      riskScore: 12,
      currentControls: '- Sử dụng găng tay, kính bảo hộ\n- Có tủ chứa hóa chất riêng\n- Bảng MSDS',
      proposedControls: '- Lắp đặt vòi rửa khẩn cấp\n- Đào tạo xử lý sự cố hóa chất\n- Cung cấp quần áo chống hóa chất\n- Kiểm tra sức khỏe định kỳ',
      assessor: 'Phạm Thị D',
      assessmentDate: '2026-04-21',
      area: 'Phân xưởng hóa chất',
      status: 'pending_approval',
      nextReviewDate: '2026-05-28',
      validityAssessmentDate: '2026-06-21',
      reviewCycle: 'semi-annual',
      linkedIncidentId: 'INC-003',
      linkedIncidentCode: 'INC-2026-04-003',
      controlMeasures: [
        { id: 'CM-004-01', description: 'Lắp đặt trạm vòi rửa mắt khẩn cấp (eyewash station) tại khu vực hóa chất', type: 'engineering', assignedTo: 'Lê Văn M', department: 'Kỹ thuật', dueDate: '2026-04-30', status: 'overdue', priority: 'critical' },
        { id: 'CM-004-02', description: 'Đào tạo xử lý sự cố rò rỉ hóa chất và sơ cứu bỏng hóa chất', type: 'administrative', assignedTo: 'Phòng HSSE', department: 'HSSE', dueDate: '2026-05-20', status: 'in_progress', priority: 'high' },
        { id: 'CM-004-03', description: 'Cấp phát quần áo chống hóa chất (chemical suit) loại C cho khu vực pha chế', type: 'ppe', assignedTo: 'Kho vật tư', department: 'Kho vận', dueDate: '2026-05-10', status: 'overdue', priority: 'critical' },
        { id: 'CM-004-04', description: 'Cài đặt hệ thống cảm biến rò rỉ hóa chất tự động cảnh báo', type: 'engineering', assignedTo: 'Nguyễn Văn K', department: 'Kỹ thuật', dueDate: '2026-06-15', status: 'pending', priority: 'high' },
      ],
    },
    {
      id: 'RISK-005',
      activityName: 'Vận hành xe nâng trong kho',
      workDescription: 'Vận hành xe nâng điện trong kho nguyên liệu để bốc dỡ hàng hóa',
      hazardType: 'Cơ học (Mechanical)',
      hazardDescription: 'Va chạm giữa xe nâng và người đi bộ, đổ hàng hóa từ giá cao',
      potentialConsequences: 'Gãy xương, chấn thương đầu, tử vong do bị xe cán',
      likelihood: 3,
      severity: 4,
      riskScore: 12,
      currentControls: '- Phân làn đường xe nâng\n- Đèn cảnh báo trên xe nâng',
      proposedControls: '- Lắp camera và còi cảnh báo bổ sung\n- Đào tạo lái xe nâng',
      assessor: 'Lê Văn E',
      assessmentDate: '2026-04-22',
      area: 'Kho nguyên liệu',
      status: 'approved',
      nextReviewDate: '2026-07-22',
      reviewCycle: 'quarterly',
      controlMeasures: [
        { id: 'CM-005-01', description: 'Lắp hệ thống camera giám sát và còi tự động tại giao lộ trong kho', type: 'engineering', assignedTo: 'Nguyễn Văn K', department: 'Kỹ thuật', dueDate: '2026-05-30', status: 'in_progress', priority: 'high' },
        { id: 'CM-005-02', description: 'Sơn kẻ vạch phân làn người đi bộ và xe nâng rõ ràng toàn bộ kho', type: 'engineering', assignedTo: 'Bộ phận Kho', department: 'Kho vận', dueDate: '2026-05-25', status: 'pending', priority: 'medium' },
      ],
    },
    {
      id: 'RISK-006',
      activityName: 'Hàn điện và cắt kim loại tại xưởng SX B',
      workDescription: 'Thực hiện hàn điện (MIG/TIG) và cắt plasma tại phân xưởng sản xuất B',
      hazardType: 'Cháy nổ (Fire & Explosion)',
      hazardDescription: 'Tia lửa từ hàn/cắt lan vào vật liệu dễ cháy, hỏng khí ga từ bình chứa',
      potentialConsequences: 'Cháy nổ, bỏng nhiệt, ngộ độc khói hàn',
      likelihood: 3,
      severity: 4,
      riskScore: 12,
      currentControls: '- Bình chữa cháy tại chỗ\n- Kính bảo hộ hàn',
      proposedControls: '- Màn chắn lửa hàn\n- Hệ thống hút khói tại chỗ\n- Kiểm tra khí ga trước ca',
      assessor: 'Trần Văn B',
      assessmentDate: '2026-04-23',
      area: 'Phân xưởng sản xuất B',
      status: 'approved',
      nextReviewDate: '2026-06-23',
      reviewCycle: 'semi-annual',
      controlMeasures: [
        { id: 'CM-006-01', description: 'Lắp hệ thống hút khói hàn cục bộ (local exhaust ventilation) tại 4 vị trí hàn', type: 'engineering', assignedTo: 'Lê Văn M', department: 'Kỹ thuật', dueDate: '2026-06-01', status: 'pending', priority: 'high' },
        { id: 'CM-006-02', description: 'Cấp phát mặt nạ lọc khói hàn P100 cho toàn bộ thợ hàn', type: 'ppe', assignedTo: 'Kho vật tư', department: 'Kho vận', dueDate: '2026-05-20', status: 'completed', completionDate: '2026-05-18', priority: 'high' },
      ],
    },
  ]);

  const [incidents, setIncidents] = useState<Incident[]>([
    {
      id: 'INC-001',
      incidentCode: 'INC-2026-04-001',
      incidentDate: '2026-04-10',
      incidentTime: '14:30',
      location: 'Phân xưởng sản xuất B',
      incidentType: 'accident',
      severity: 'serious',
      description: 'Công nhân bị cuốn tay vào máy ép khi đang vận hành thiết bị. Nguyên nhân do không tắt máy trước khi vệ sinh.',
      reporter: 'Nguyễn Văn A',
      department: 'Phân xưởng sản xuất',
      involvedPersonnel: ['Trần Văn B'],
      witnesses: ['Lê Thị C', 'Phạm Văn D'],
      immediateActions: 'Dừng máy ngay lập tức, sơ cứu và đưa nạn nhân đến bệnh viện. Cách ly khu vực.',
      injuryType: 'Gãy ngón tay, vết thương hở',
      daysLost: 15,
      images: [],
      status: 'investigating',
      rootCause: 'Thiếu quy trình LOTO (Lockout-Tagout), công nhân chưa được đào tạo đầy đủ về an toàn máy móc',
      correctiveActions: 'Cung cấp đào tạo về LOTO cho toàn bộ công nhân vận hành máy. Lắp đặt nút dừng khẩn cấp bổ sung.',
      preventiveActions: 'Thực hiện audit định kỳ về LOTO, cập nhật SOP vận hành máy móc, kiểm tra thiết bị an toàn hàng tuần.',
      investigationTeam: ['Trưởng phòng ATMT', 'Giám sát sản xuất', 'Đại diện công đoàn'],
    },
    {
      id: 'INC-002-old',
      incidentCode: 'INC-2026-04-002',
      incidentDate: '2026-04-18',
      incidentTime: '09:15',
      location: 'Kho nguyên liệu',
      incidentType: 'near-miss',
      severity: 'moderate',
      description: 'Pallet hàng hóa suýt rơi từ giá kệ cao do giá đỡ bị lỏng. May mắn không có ai đứng bên dưới.',
      reporter: 'Lê Văn E',
      department: 'Bộ phận kho vận',
      involvedPersonnel: [],
      witnesses: ['Nguyễn Thị F'],
      immediateActions: 'Khóa khu vực, kiểm tra toàn bộ giá kệ trong kho, gia cố các vị trí yếu.',
      images: [],
      status: 'new',
    },
    {
      id: 'INC-003',
      incidentCode: 'INC-2026-04-003',
      incidentDate: '2026-04-20',
      incidentTime: '16:45',
      location: 'Phân xưởng hóa chất',
      incidentType: 'unsafe-condition',
      severity: 'critical',
      description: 'Phát hiện bồn chứa hóa chất bị rò rỉ, có mùi hóa chất lan ra khu vực xung quanh.',
      reporter: 'Phạm Thị G',
      department: 'Phân xưởng hóa chất',
      involvedPersonnel: [],
      witnesses: ['Trần Văn H'],
      immediateActions: 'Sơ tán nhân viên, thông báo đội ứng cứu khẩn cấp, phong tỏa khu vực.',
      images: [],
      status: 'investigating',
    },
    {
      id: 'INC-002',
      incidentCode: 'INC-2026-05-002',
      incidentDate: '2026-05-15',
      incidentTime: '10:30',
      location: 'Phòng thí nghiệm QC',
      incidentType: 'accident',
      severity: 'minor',
      description: 'Nhân viên QC hít phải hơi hóa chất tẩy rửa khi vệ sinh thiết bị thí nghiệm. Gây chảy máu mũi và kích ứng đường hô hấp nhẹ.',
      reporter: 'Nguyễn Thị Lan',
      department: 'Phòng Kiểm soát chất lượng',
      involvedPersonnel: ['Nguyễn Thị Lan'],
      witnesses: ['Trần Văn Minh'],
      immediateActions: 'Đưa nhân viên ra nơi thoáng khí, rửa mũi bằng nước sạch, đưa đến phòng khám KCN kiểm tra.',
      injuryType: 'Chảy máu mũi, kích ứng đường hô hấp nhẹ',
      daysLost: 3,
      images: [],
      status: 'investigating',
      rootCause: 'Phòng thí nghiệm thông khí kém, nhân viên không đeo khẩu trang khi sử dụng hóa chất tẩy rửa',
      correctiveActions: 'Bổ sung hệ thống thông gió, cung cấp khẩu trang và găng tay hóa chất cho nhân viên QC.',
      preventiveActions: 'Đào tạo sử dụng hóa chất an toàn, bổ sung MSDS tại khu vực làm việc.',
      investigationTeam: ['Trưởng phòng ATMT', 'Trưởng phòng QC'],
      healthClassificationStatus: 'classified',
    },
  ]);

  const [capas, setCapas] = useState<CAPA[]>([
    {
      id: 'CAPA-001',
      capaCode: 'CAPA-2026-04-001',
      source: 'incident',
      sourceReference: 'INC-2026-04-001',
      linkedIncidentId: 'INC-001',
      problemDescription: 'Công nhân bị cuốn tay vào máy ép do thiếu quy trình LOTO',
      rootCause: 'Thiếu quy trình LOTO (Lockout-Tagout), công nhân chưa được đào tạo đầy đủ về an toàn máy móc',
      actionType: 'both',
      proposedAction: '1. Xây dựng quy trình LOTO chi tiết cho tất cả thiết bị\n2. Đào tạo toàn bộ công nhân về LOTO\n3. Lắp đặt nút dừng khẩn cấp bổ sung\n4. Kiểm tra định kỳ hệ thống an toàn',
      assignedTo: 'Trần Văn C - Trưởng phòng ATMT',
      department: 'An toàn Môi trường',
      dueDate: '2026-05-15',
      priority: 'critical',
      status: 'in-progress',
      progress: 60,
      evidenceDocuments: [],
      createdBy: 'Nguyễn Văn A',
      createdDate: '2026-04-11',
      area: 'Phân xưởng A',
      resolutionLevel: 'management',
      behaviorGroup: 'unsafe-act',
      isRepeat: false,
      theme: 'LOTO & An toàn máy móc',
    },
    {
      id: 'CAPA-005',
      capaCode: 'CAPA-2026-04-005',
      source: 'risk-assessment',
      sourceReference: 'RISK-002',
      linkedRiskId: 'RISK-002',
      problemDescription: 'Rủi ro: Làm việc trên cao - Bảo trì mái nhà - Điểm rủi ro: 20',
      rootCause: 'Thiếu hệ thống an toàn chống ngã, dây an toàn cũ không đảm bảo chất lượng',
      actionType: 'both',
      proposedAction: '1. Lắp đặt hệ thống neo cố định trên mái nhà\n2. Thay thế toàn bộ dây an toàn mới\n3. Lắp lưới an toàn bên dưới khu vực làm việc\n4. Đào tạo lại quy trình làm việc trên cao\n5. Kiểm tra thiết bị bảo hộ trước mỗi ca',
      assignedTo: 'Lê Văn M - Trưởng phòng Kỹ thuật',
      department: 'Kỹ thuật',
      dueDate: '2026-05-20',
      priority: 'critical',
      status: 'completed',
      progress: 100,
      implementationDate: '2026-04-21',
      evidenceDocuments: [],
      createdBy: 'Trần Thị B',
      createdDate: '2026-04-18',
      area: 'Khu vực nhà máy chính',
      resolutionLevel: 'management',
      behaviorGroup: 'unsafe-condition',
      isRepeat: false,
      theme: 'Làm việc trên cao',
    },
    {
      id: 'CAPA-002',
      capaCode: 'CAPA-2026-04-002',
      source: 'near-miss',
      sourceReference: 'INC-2026-04-002',
      problemDescription: 'Giá kệ kho bị lỏng gây nguy cơ rơi hàng hóa',
      rootCause: 'Không có lịch kiểm tra định kỳ giá kệ, bu-lông bị lỏng do rung động',
      actionType: 'preventive',
      proposedAction: '1. Kiểm tra và siết chặt tất cả bu-lông giá kệ\n2. Thiết lập lịch kiểm tra định kỳ hàng tháng\n3. Dán nhãn cảnh báo tải trọng tối đa\n4. Đào tạo nhân viên kho về an toàn kho vận',
      assignedTo: 'Lê Văn E - Trưởng kho',
      department: 'Kho vận',
      dueDate: '2026-05-01',
      priority: 'high',
      status: 'completed',
      progress: 100,
      implementationDate: '2026-04-25',
      evidenceDocuments: [],
      createdBy: 'Lê Văn E',
      createdDate: '2026-04-18',
      area: 'Kho vận',
      resolutionLevel: 'department',
      behaviorGroup: 'equipment-defect',
      isRepeat: true,
      theme: 'Kho vận & Giá kệ',
    },
    {
      id: 'CAPA-003',
      capaCode: 'CAPA-2026-04-003',
      source: 'audit',
      sourceReference: 'AUDIT-2026-Q1',
      problemDescription: 'Phát hiện 15/50 công nhân không đeo kính bảo hộ đầy đủ',
      rootCause: 'Thiếu giám sát, kính bảo hộ không thoải mái, chưa có quy định xử phạt rõ ràng',
      actionType: 'corrective',
      proposedAction: '1. Cung cấp kính bảo hộ chất lượng tốt hơn\n2. Tổ chức tập huấn lại về PPE\n3. Thiết lập quy định xử phạt vi phạm\n4. Tăng cường giám sát hiện trường',
      assignedTo: 'Phạm Thị D - Giám sát sản xuất',
      department: 'Sản xuất',
      dueDate: '2026-04-30',
      priority: 'medium',
      status: 'overdue',
      progress: 40,
      evidenceDocuments: [],
      createdBy: 'Đoàn Audit',
      createdDate: '2026-04-05',
      area: 'Phân xưởng A',
      resolutionLevel: 'on-site',
      behaviorGroup: 'ppe-violation',
      isRepeat: true,
      theme: 'PPE & Trang bị BHLĐ',
    },
    {
      id: 'CAPA-004',
      capaCode: 'CAPA-2026-04-004',
      source: 'inspection',
      sourceReference: 'INSP-2026-04-015',
      problemDescription: 'Hệ thống báo cháy tại khu vực B không hoạt động',
      rootCause: 'Pin hết, chưa có lịch kiểm tra và thay pin định kỳ',
      actionType: 'corrective',
      proposedAction: '1. Thay pin toàn bộ hệ thống báo cháy\n2. Thiết lập lịch kiểm tra hàng quý\n3. Mua sắm pin dự phòng\n4. Test thử toàn bộ hệ thống',
      assignedTo: 'Nguyễn Văn K - Kỹ thuật',
      department: 'Kỹ thuật',
      dueDate: '2026-04-28',
      priority: 'critical',
      status: 'verified',
      progress: 100,
      implementationDate: '2026-04-22',
      effectivenessRating: 9,
      verifiedBy: 'Trần Văn C',
      verificationDate: '2026-04-23',
      verificationComments: 'Đã kiểm tra toàn bộ hệ thống, hoạt động tốt. Lịch kiểm tra định kỳ đã được thiết lập và thông báo đến bộ phận liên quan.',
      evidenceDocuments: [],
      createdBy: 'Nguyễn Văn M',
      createdDate: '2026-04-15',
      area: 'Khu vực B',
      resolutionLevel: 'department',
      behaviorGroup: 'equipment-defect',
      isRepeat: false,
      theme: 'PCCC & Hệ thống an toàn',
    },
    {
      id: 'CAPA-006',
      capaCode: 'CAPA-2026-05-006',
      source: 'inspection',
      sourceReference: 'INSP-2026-05-021',
      problemDescription: 'Phân xưởng B không đạt tiêu chuẩn 5S: lối đi bừa bãi, vật liệu không có vị trí cố định',
      rootCause: 'Thiếu quy định rõ ràng về 5S tại phân xưởng B, chưa có lịch tổng vệ sinh định kỳ',
      actionType: 'corrective',
      proposedAction: '1. Xây dựng bản đồ 5S cho phân xưởng B\n2. Phân công trách nhiệm 5S theo khu vực\n3. Thiết lập lịch kiểm tra 5S hàng tuần',
      assignedTo: 'Hoàng Văn P - Tổ trưởng PX B',
      department: 'Sản xuất',
      dueDate: '2026-05-20',
      priority: 'medium',
      status: 'in-progress',
      progress: 30,
      evidenceDocuments: [],
      createdBy: 'Đoàn Kiểm tra HSSE',
      createdDate: '2026-05-03',
      area: 'Phân xưởng B',
      resolutionLevel: 'on-site',
      behaviorGroup: 'housekeeping',
      isRepeat: true,
      theme: '5S & Housekeeping',
    },
    {
      id: 'CAPA-007',
      capaCode: 'CAPA-2026-05-007',
      source: 'inspection',
      sourceReference: 'INSP-2026-05-022',
      problemDescription: 'Hệ thống phòng cháy kho vận thiếu thiết bị chữa cháy tại vị trí quy định',
      rootCause: 'Chưa cập nhật bố trí thiết bị PCCC sau khi mở rộng kho, không có người quản lý thiết bị PCCC kho',
      actionType: 'corrective',
      proposedAction: '1. Bổ sung bình chữa cháy đúng vị trí\n2. Bổ nhiệm người phụ trách PCCC kho\n3. Cập nhật sơ đồ PCCC kho vận',
      assignedTo: 'Lê Văn E - Trưởng kho',
      department: 'Kho vận',
      dueDate: '2026-06-01',
      priority: 'high',
      status: 'not-started',
      progress: 0,
      evidenceDocuments: [],
      createdBy: 'Đoàn Kiểm tra HSSE',
      createdDate: '2026-05-10',
      area: 'Kho vận',
      resolutionLevel: 'department',
      behaviorGroup: 'unsafe-condition',
      isRepeat: false,
      theme: 'PCCC & Hệ thống an toàn',
    },
  ]);

  const [employees, setEmployees] = useState<Employee[]>([
    {
      id: 'EMP-001',
      employeeCode: 'NV001',
      idNumber: '079123456789',
      fullName: 'Trần Văn B',
      gender: 'male',
      dateOfBirth: '1990-05-15',
      department: 'Phân xưởng sản xuất',
      position: 'Công nhân vận hành máy móc',
      workArea: 'Phân xưởng sản xuất A',
      hireDate: '2015-03-10',
      email: 'tranvanb@company.com',
      phone: '0912345678',
      healthClassification: 'II',
      nextExamDue: '2026-11-20',
      canWorkCurrentPosition: true,
      syncSource: 'HRM',
      lastSyncDate: '2026-04-22',
      chronicDiseases: ['Tăng huyết áp độ 1 (đang điều trị)'],
      certificates: [
        { id: 'CERT-001-01', name: 'Chứng chỉ An toàn vận hành máy móc Nhóm 3', certNumber: 'AT-N3-2025-0615', issuer: 'Sở Lao động TBXH TP.HCM', relatedPosition: 'Công nhân vận hành máy móc', issueDate: '2025-06-15', expiryDate: '2027-06-15', validityMonths: 24, status: 'valid', score: 85 },
        { id: 'CERT-001-02', name: 'Chứng chỉ Phòng cháy chữa cháy cơ bản', certNumber: 'PCCC-2025-1220', issuer: 'Cảnh sát PCCC TP.HCM', issueDate: '2025-12-20', expiryDate: '2026-12-20', validityMonths: 12, status: 'valid' },
        { id: 'CERT-001-03', name: 'Chứng chỉ Sơ cấp cứu tại nơi làm việc', certNumber: 'SCC-2023-0310', issuer: 'Hội Chữ thập đỏ TP.HCM', issueDate: '2023-03-10', expiryDate: '2026-03-10', validityMonths: 36, status: 'expired', notes: 'Cần tái đào tạo và cấp mới' },
      ] as any,
      trainingHistory: [
        { id: 'TH-001-01', courseCode: 'TC-2025-021', courseName: 'An toàn vận hành máy móc - Nhóm 3', category: 'legal', theme: 'Máy móc – Cơ khí', legalGroup: 'Nhóm 3', completionDate: '2025-06-15', durationHours: 24, instructor: 'Th.S Trần Minh Tuấn', instructorOrg: 'Trung tâm HLAT TP.HCM', score: 85, result: 'pass', certId: 'CERT-001-01', certExpiryDate: '2027-06-15' },
        { id: 'TH-001-02', courseCode: 'TC-2025-047', courseName: 'Phòng cháy chữa cháy cơ bản', category: 'legal', theme: 'PCCC', completionDate: '2025-12-20', durationHours: 16, instructor: 'Thượng úy Nguyễn Đức Hùng', instructorOrg: 'Cảnh sát PCCC Q.9', score: 78, result: 'pass', certId: 'CERT-001-02', certExpiryDate: '2026-12-20' },
        { id: 'TH-001-03', courseCode: 'TC-2023-008', courseName: 'Sơ cấp cứu tại nơi làm việc', category: 'legal', theme: 'Sơ cấp cứu', completionDate: '2023-03-10', durationHours: 16, instructor: 'BS. Lê Thanh Tâm', instructorOrg: 'Hội Chữ thập đỏ TP.HCM', score: 82, result: 'pass', certExpiryDate: '2026-03-10' },
        { id: 'TH-001-04', courseCode: 'TC-INT-2024-003', courseName: 'Nhận diện mối nguy HSSE tại phân xưởng', category: 'internal', theme: 'An toàn chung', completionDate: '2024-09-05', durationHours: 8, instructor: 'Trưởng phòng ATMT', instructorOrg: 'Nội bộ Nhà máy', score: 90, result: 'pass' },
      ] as any,
      healthExamHistory: [
        { id: 'HE-001-03', examDate: '2026-03-15', examType: 'periodic', facilityName: 'Bệnh viện Đa khoa KCN', healthClass: 'II', bloodPressure: '128/82', heartRate: 78, height: 170, weight: 72, vision: '8/10', hearing: 'Bình thường', glucose: 95, cholesterol: 195, conclusion: 'SK loại II. Tăng huyết áp nhẹ – theo dõi định kỳ. Khuyến nghị giảm muối trong chế độ ăn.', recommendations: 'Đo huyết áp mỗi tháng. Tái khám chuyên khoa Tim mạch nếu HA > 140/90.', followUpRequired: true, followUpDate: '2026-09-15', doctorName: 'BS. Nguyễn Thanh Hải', sessionId: 'ES-2026-001', attachments: ['KQ_KSK_NV001_Q1_2026.pdf'] },
        { id: 'HE-001-04', examDate: '2026-04-20', examType: 'specialist', facilityName: 'BV Bệnh nghề nghiệp TP.HCM', healthClass: 'II', bloodPressure: '130/84', heartRate: 80, height: 170, weight: 72, vision: '8/10', hearing: 'Suy giảm nhẹ bên phải 15dB', specialistResult: 'Thính lực đồ: Ngưỡng nghe phải 15-20dB ở tần số 4000Hz (mức nhẹ). Trái bình thường. Hô hấp ký: bình thường.', conclusion: 'Suy giảm thính lực nhẹ bên phải do tiếng ồn nghề nghiệp. Mức độ nhẹ, chưa gây ảnh hưởng đáng kể.', recommendations: 'Bắt buộc đeo nút bịt tai 100% thời gian tiếp xúc tiếng ồn. Theo dõi thính lực 6 tháng/lần.', followUpRequired: true, followUpDate: '2026-10-20', doctorName: 'BS. Chuyên khoa TMH – BN', sessionId: 'ES-2026-002', attachments: ['Thinh_luc_do_NV001_04_2026.pdf'] },
        { id: 'HE-001-02', examDate: '2025-11-20', examType: 'periodic', facilityName: 'Bệnh viện Đa khoa tỉnh', healthClass: 'II', bloodPressure: '125/80', heartRate: 76, height: 170, weight: 70, vision: '8/10', hearing: 'Bình thường', glucose: 92, cholesterol: 188, conclusion: 'SK loại II. Tăng huyết áp nhẹ. Sức khỏe khá.', recommendations: 'Đo huyết áp định kỳ. Đeo nút tai đầy đủ.', followUpRequired: false, doctorName: 'BS. Nguyễn Thanh Hải', attachments: ['KQ_KSK_NV001_2025.pdf'] },
        { id: 'HE-001-01', examDate: '2024-10-08', examType: 'periodic', facilityName: 'Bệnh viện Đa khoa tỉnh', healthClass: 'I', bloodPressure: '118/76', heartRate: 74, height: 170, weight: 68, vision: '9/10', hearing: 'Bình thường', glucose: 88, cholesterol: 178, conclusion: 'SK loại I. Sức khỏe tốt, đủ điều kiện làm việc.', doctorName: 'BS. Nguyễn Thanh Hải' },
        { id: 'HE-001-00', examDate: '2015-03-10', examType: 'initial', facilityName: 'Bệnh viện Đa khoa tỉnh', healthClass: 'I', bloodPressure: '120/80', heartRate: 72, conclusion: 'SK loại I. Đủ điều kiện làm việc.', doctorName: 'BS. Lê Văn Minh' },
      ] as any,
      occExposures: [
        { factor: 'Tiếng ồn máy ép thủy lực (85–92 dB(A))', category: 'noise', level: '85–92 dB(A)', exposureYears: 11, relatedDiseases: ['Bệnh điếc nghề nghiệp', 'Ù tai mạn tính'], examItems: ['Đo thính lực', 'Khám tai mũi họng'] },
        { factor: 'Dầu nhờn và hydrocarbon', category: 'chemical', level: 'Tiếp xúc trực tiếp trung bình', exposureYears: 11, relatedDiseases: ['Viêm da tiếp xúc', 'Bệnh gan'], examItems: ['Chức năng gan', 'Kiểm tra da'] },
      ] as any,
      occDiseases: [] as any,
      assignedRisks: [{ riskId: 'RISK-003', riskCode: 'RISK-003', activity: 'Vận hành máy cắt kim loại', riskScore: 8, riskLevel: 'Trung bình' }],
      requiredTrainings: [
        { trainingId: 'TRAIN-001', trainingName: 'An toàn vận hành máy móc - Nhóm 3', trainingType: 'legal', status: 'completed', completionDate: '2025-06-15', expiryDate: '2027-06-15', validityPeriod: '2 năm' },
        { trainingId: 'TRAIN-002', trainingName: 'Phòng cháy chữa cháy cơ bản', trainingType: 'legal', status: 'completed', completionDate: '2025-12-20', expiryDate: '2026-12-20', validityPeriod: '1 năm' },
        { trainingId: 'TRAIN-002B', trainingName: 'Sơ cấp cứu tại nơi làm việc', trainingType: 'legal', status: 'expired', completionDate: '2023-03-10', expiryDate: '2026-03-10', validityPeriod: '3 năm' },
      ],
      assignedPPE: [
        { ppeId: 'PPE-001', ppeName: 'Găng tay chống cắt', ppeType: 'Bảo vệ tay', issuedDate: '2026-01-10', nextReplacement: '2026-07-10' },
        { ppeId: 'PPE-002', ppeName: 'Kính bảo hộ', ppeType: 'Bảo vệ mắt', issuedDate: '2026-01-10', nextReplacement: '2027-01-10' },
        { ppeId: 'PPE-003', ppeName: 'Giày bảo hộ', ppeType: 'Bảo vệ chân', issuedDate: '2025-06-15', nextReplacement: '2026-06-15' },
        { ppeId: 'PPE-003B', ppeName: 'Nút tai chống ồn', ppeType: 'Bảo vệ tai', issuedDate: '2026-01-10', nextReplacement: '2026-07-10' },
      ],
    },
    {
      id: 'EMP-002',
      employeeCode: 'NV002',
      idNumber: '079987654321',
      fullName: 'Nguyễn Thị C',
      gender: 'female',
      dateOfBirth: '1995-08-20',
      department: 'Phân xưởng sản xuất',
      position: 'Kỹ thuật viên bảo trì',
      workArea: 'Khu vực nhà máy chính',
      hireDate: '2018-07-01',
      email: 'nguyenthic@company.com',
      phone: '0987654321',
      healthClassification: 'II',
      nextExamDue: '2026-06-15',
      canWorkCurrentPosition: true,
      syncSource: 'HRM',
      lastSyncDate: '2026-04-22',
      certificates: [
        { id: 'CERT-002-01', name: 'Chứng chỉ An toàn điện - Nhóm 4', certNumber: 'ATD-N4-2025-0910', issuer: 'Sở Công Thương TP.HCM', relatedPosition: 'Kỹ thuật viên bảo trì điện', issueDate: '2025-09-10', expiryDate: '2027-09-10', validityMonths: 24, status: 'valid', score: 92 },
        { id: 'CERT-002-02', name: 'Chứng chỉ Làm việc trên cao', certNumber: 'LVC-2024-0315', issuer: 'Sở Lao động TBXH TP.HCM', issueDate: '2024-03-15', expiryDate: '2026-03-15', validityMonths: 24, status: 'expired', notes: 'Đã hết hạn – cần đăng ký khóa tái đào tạo' },
        { id: 'CERT-002-03', name: 'Chứng chỉ PCCC nâng cao', certNumber: 'PCCC-NC-2025-0201', issuer: 'Cảnh sát PCCC TP.HCM', issueDate: '2025-02-01', expiryDate: '2026-08-01', validityMonths: 18, status: 'expiring_soon' },
      ] as any,
      trainingHistory: [
        { id: 'TH-002-01', courseCode: 'TC-2025-033', courseName: 'An toàn điện - Nhóm 4', category: 'legal', theme: 'An toàn điện', legalGroup: 'Nhóm 4', completionDate: '2025-09-10', durationHours: 32, instructor: 'KS. Phạm Văn Lực', instructorOrg: 'Trung tâm Điện lực miền Nam', score: 92, result: 'pass', certId: 'CERT-002-01', certExpiryDate: '2027-09-10' },
        { id: 'TH-002-02', courseCode: 'TC-2024-015', courseName: 'Làm việc trên cao', category: 'legal', theme: 'Làm việc trên cao', completionDate: '2024-03-15', durationHours: 24, instructor: 'Th.S Lê Quang Khải', instructorOrg: 'Công ty ATLD Việt An', score: 80, result: 'pass', certExpiryDate: '2026-03-15' },
        { id: 'TH-002-03', courseCode: 'TC-INT-2023-011', courseName: 'Quy trình LOTO – Kiểm soát năng lượng nguy hiểm', category: 'internal', theme: 'LOTO', completionDate: '2023-11-20', durationHours: 8, instructor: 'Trưởng phòng ATMT', score: 88, result: 'pass' },
        { id: 'TH-002-04', courseCode: 'TC-2025-048', courseName: 'PCCC nâng cao', category: 'legal', theme: 'PCCC', completionDate: '2025-02-01', durationHours: 24, instructor: 'Thượng tá Nguyễn Văn Hùng', score: 75, result: 'pass', certExpiryDate: '2026-08-01' },
      ] as any,
      requiredTrainings: [
        { trainingId: 'TRAIN-003', trainingName: 'An toàn điện - Nhóm 4', trainingType: 'legal', status: 'completed', completionDate: '2025-09-10', expiryDate: '2027-09-10', validityPeriod: '2 năm' },
        { trainingId: 'TRAIN-004', trainingName: 'Làm việc trên cao', trainingType: 'legal', status: 'expired', completionDate: '2024-03-15', expiryDate: '2026-03-15', validityPeriod: '2 năm' },
        { trainingId: 'TRAIN-005', trainingName: 'Quy trình LOTO (cập nhật 2026)', trainingType: 'internal', status: 'pending' },
      ],
      healthExamHistory: [
        { id: 'HE-002-02', examDate: '2025-06-15', examType: 'periodic', facilityName: 'Bệnh viện Đa khoa tỉnh', healthClass: 'II', bloodPressure: '118/76', heartRate: 72, height: 162, weight: 56, vision: '10/10 – 10/10', conclusion: 'SK loại II. Nhẹ rối loạn tiền đình – theo dõi khi làm việc trên cao.', recommendations: 'Hạn chế làm việc ở độ cao > 4m khi không có người giám sát.', followUpRequired: true, followUpDate: '2026-06-15', doctorName: 'BS. Trần Thị Mai', attachments: ['KQ_KSK_NV002_2025.pdf'] },
        { id: 'HE-002-01', examDate: '2024-06-20', examType: 'periodic', facilityName: 'Bệnh viện Đa khoa tỉnh', healthClass: 'I', bloodPressure: '115/74', heartRate: 70, height: 162, weight: 55, conclusion: 'SK loại I. Đủ điều kiện làm việc.', doctorName: 'BS. Trần Thị Mai' },
        { id: 'HE-002-00', examDate: '2018-07-01', examType: 'initial', facilityName: 'Phòng khám Đa khoa', healthClass: 'I', conclusion: 'SK loại I. Đủ điều kiện tuyển dụng.' },
      ] as any,
      occExposures: [
        { factor: 'Điện từ trường tần số thấp (50Hz)', category: 'radiation', level: 'Theo dõi định kỳ', exposureYears: 8, relatedDiseases: ['Ảnh hưởng hệ thần kinh', 'Rối loạn giấc ngủ'], examItems: ['Khám thần kinh', 'Huyết áp'] },
        { factor: 'Làm việc trên cao (>3m)', category: 'vibration', level: 'Rủi ro ngã – kiểm soát bằng PPE', exposureYears: 8, relatedDiseases: ['Chấn thương do ngã'], examItems: ['Thăng bằng tiền đình', 'Thị lực'] },
      ] as any,
      occDiseases: [] as any,
      assignedRisks: [
        { riskId: 'RISK-001', riskCode: 'RISK-001', activity: 'Bảo trì thiết bị điện cao thế', riskScore: 15, riskLevel: 'Cao' },
        { riskId: 'RISK-002', riskCode: 'RISK-002', activity: 'Làm việc trên cao - Bảo trì mái nhà', riskScore: 20, riskLevel: 'Rất cao' },
      ],
      assignedPPE: [
        { ppeId: 'PPE-004', ppeName: 'Găng tay cách điện', ppeType: 'Bảo vệ tay', issuedDate: '2025-09-10', nextReplacement: '2026-09-10' },
        { ppeId: 'PPE-005', ppeName: 'Dây an toàn toàn thân', ppeType: 'Chống ngã', issuedDate: '2026-02-01', nextReplacement: '2027-02-01' },
        { ppeId: 'PPE-006', ppeName: 'Mũ bảo hộ', ppeType: 'Bảo vệ đầu', issuedDate: '2025-07-15', nextReplacement: '2028-07-15' },
      ],
    },
    {
      id: 'EMP-003',
      employeeCode: 'NV003',
      idNumber: '079111222333',
      fullName: 'Lê Văn E',
      gender: 'male',
      dateOfBirth: '1988-12-05',
      department: 'Bộ phận kho vận',
      position: 'Trưởng kho',
      workArea: 'Kho nguyên liệu',
      hireDate: '2012-01-15',
      email: 'levane@company.com',
      phone: '0901234567',
      healthClassification: 'I',
      nextExamDue: '2026-11-20',
      canWorkCurrentPosition: true,
      syncSource: 'HRM',
      lastSyncDate: '2026-04-22',
      certificates: [
        { id: 'CERT-003-01', name: 'Giấy phép lái xe nâng (Forklift)', certNumber: 'XN-2024-0510', issuer: 'Cục An toàn lao động – Bộ LĐTBXH', relatedPosition: 'Trưởng kho – Vận hành xe nâng', issueDate: '2024-05-10', expiryDate: '2027-05-10', validityMonths: 36, status: 'valid', score: 88 },
        { id: 'CERT-003-02', name: 'Chứng chỉ An toàn kho vận nội bộ', certNumber: 'ATKV-INT-2025-1120', issuer: 'Ban HSSE Nhà máy', issueDate: '2025-11-20', expiryDate: '2026-11-20', validityMonths: 12, status: 'valid' },
        { id: 'CERT-003-03', name: 'Chứng chỉ Sơ cấp cứu', certNumber: 'SCC-2025-0410', issuer: 'Hội Chữ thập đỏ TP.HCM', issueDate: '2025-04-10', expiryDate: '2026-06-10', validityMonths: 14, status: 'expiring_soon', notes: 'Hết hạn trong 47 ngày – cần gia hạn' },
      ] as any,
      trainingHistory: [
        { id: 'TH-003-01', courseCode: 'TC-2024-018', courseName: 'Vận hành xe nâng an toàn', category: 'legal', theme: 'Xe nâng', completionDate: '2024-05-10', durationHours: 40, instructor: 'KS. Vũ Đình Thắng', instructorOrg: 'Trung tâm HL nghề TP.HCM', score: 88, result: 'pass', certId: 'CERT-003-01', certExpiryDate: '2027-05-10' },
        { id: 'TH-003-02', courseCode: 'TC-INT-2025-018', courseName: 'An toàn kho vận – Quản lý kho', category: 'internal', theme: 'Kho vận', completionDate: '2025-11-20', durationHours: 8, instructor: 'Trưởng phòng ATMT', score: 95, result: 'pass' },
        { id: 'TH-003-03', courseCode: 'TC-2025-050', courseName: 'Sơ cấp cứu tại nơi làm việc', category: 'legal', theme: 'Sơ cấp cứu', completionDate: '2025-04-10', durationHours: 16, instructor: 'BS. Nguyễn Thị Linh', score: 85, result: 'pass', certExpiryDate: '2026-06-10' },
      ] as any,
      requiredTrainings: [
        { trainingId: 'TRAIN-006', trainingName: 'An toàn kho vận', trainingType: 'internal', status: 'completed', completionDate: '2025-11-20', expiryDate: '2026-11-20', validityPeriod: '1 năm' },
        { trainingId: 'TRAIN-007', trainingName: 'Vận hành xe nâng', trainingType: 'legal', status: 'completed', completionDate: '2024-05-10', expiryDate: '2027-05-10', validityPeriod: '3 năm' },
      ],
      healthExamHistory: [
        { id: 'HE-003-02', examDate: '2025-11-20', examType: 'periodic', facilityName: 'Bệnh viện Đa khoa tỉnh', healthClass: 'I', bloodPressure: '118/78', heartRate: 68, height: 172, weight: 74, vision: '10/10 – 10/10', conclusion: 'SK loại I. Đủ điều kiện làm việc.', doctorName: 'BS. Lê Văn Khoa', attachments: ['KQ_KSK_NV003_2025.pdf'] },
        { id: 'HE-003-01', examDate: '2024-11-18', examType: 'periodic', facilityName: 'Bệnh viện Đa khoa tỉnh', healthClass: 'I', bloodPressure: '116/76', heartRate: 70, conclusion: 'SK loại I. Đủ điều kiện làm việc.', doctorName: 'BS. Lê Văn Khoa' },
      ] as any,
      occExposures: [{ factor: 'Bụi tổng hợp trong kho', category: 'dust', level: '< 4 mg/m³', exposureYears: 14, relatedDiseases: ['Viêm đường hô hấp'], examItems: ['Chức năng hô hấp', 'X-quang phổi'] }] as any,
      occDiseases: [] as any,
      assignedRisks: [],
      assignedPPE: [
        { ppeId: 'PPE-007', ppeName: 'Giày bảo hộ mũi thép', ppeType: 'Bảo vệ chân', issuedDate: '2026-01-05', nextReplacement: '2027-01-05' },
        { ppeId: 'PPE-007B', ppeName: 'Khẩu trang N95', ppeType: 'Bảo vệ hô hấp', issuedDate: '2026-03-01', nextReplacement: '2026-09-01' },
      ],
    },
    {
      id: 'EMP-004',
      employeeCode: 'NV004',
      idNumber: '079444555666',
      fullName: 'Phạm Thị G',
      gender: 'female',
      dateOfBirth: '1992-03-25',
      department: 'Phân xưởng hóa chất',
      position: 'Công nhân xử lý hóa chất',
      workArea: 'Phân xưởng hóa chất',
      hireDate: '2019-09-01',
      email: 'phamthig@company.com',
      phone: '0976543210',
      healthClassification: 'III',
      nextExamDue: '2026-05-15',
      canWorkCurrentPosition: false,
      restrictedActivities: ['Không tiếp xúc trực tiếp hóa chất nhóm 1 (benzene, toluene)', 'Yêu cầu kiểm tra sức khỏe hàng tháng'],
      chronicDiseases: ['Viêm da tiếp xúc mạn tính (đang điều trị)'],
      syncSource: 'HRM',
      lastSyncDate: '2026-04-22',
      certificates: [
        { id: 'CERT-004-01', name: 'Chứng chỉ An toàn hóa chất - Nhóm 5', certNumber: 'ATCH-N5-2025-1015', issuer: 'Sở Lao động TBXH TP.HCM', relatedPosition: 'Công nhân xử lý hóa chất', issueDate: '2025-10-15', expiryDate: '2027-10-15', validityMonths: 24, status: 'valid', score: 88 },
        { id: 'CERT-004-02', name: 'Chứng chỉ Phòng cháy chữa cháy cơ bản', certNumber: 'PCCC-2024-0620', issuer: 'Cảnh sát PCCC', issueDate: '2024-06-20', expiryDate: '2025-06-20', validityMonths: 12, status: 'expired', notes: 'Đã hết hạn 10 tháng – ưu tiên gia hạn' },
      ] as any,
      trainingHistory: [
        { id: 'TH-004-01', courseCode: 'TC-2025-041', courseName: 'An toàn hóa chất - Nhóm 5', category: 'legal', theme: 'Hóa chất', legalGroup: 'Nhóm 5', completionDate: '2025-10-15', durationHours: 32, instructor: 'TS. Nguyễn Văn Hóa', instructorOrg: 'Viện Hóa học Công nghiệp', score: 88, result: 'pass', certId: 'CERT-004-01', certExpiryDate: '2027-10-15' },
        { id: 'TH-004-02', courseCode: 'TC-INT-2024-015', courseName: 'Xử lý sự cố hóa chất – Kế hoạch ứng cứu khẩn cấp', category: 'internal', theme: 'Hóa chất', completionDate: '2024-10-20', durationHours: 8, instructor: 'Trưởng phòng ATMT', score: 90, result: 'pass' },
        { id: 'TH-004-03', courseCode: 'TC-2024-028', courseName: 'PCCC cơ bản', category: 'legal', theme: 'PCCC', completionDate: '2024-06-20', durationHours: 16, instructor: 'Thượng úy Lê Minh Đức', score: 76, result: 'pass', certExpiryDate: '2025-06-20' },
        { id: 'TH-004-04', courseCode: 'TC-INT-2025-022', courseName: 'Nhận diện và phòng ngừa viêm da nghề nghiệp', category: 'internal', theme: 'Sức khỏe nghề nghiệp', completionDate: '2025-03-12', durationHours: 4, instructor: 'BS. Nguyễn Thị Hà', score: 95, result: 'pass' },
      ] as any,
      requiredTrainings: [
        { trainingId: 'TRAIN-008', trainingName: 'An toàn hóa chất - Nhóm 5', trainingType: 'legal', status: 'completed', completionDate: '2025-10-15', expiryDate: '2027-10-15', validityPeriod: '2 năm' },
        { trainingId: 'TRAIN-009', trainingName: 'Xử lý sự cố hóa chất (cập nhật)', trainingType: 'internal', status: 'pending' },
        { trainingId: 'TRAIN-009B', trainingName: 'PCCC cơ bản', trainingType: 'legal', status: 'expired', completionDate: '2024-06-20', expiryDate: '2025-06-20', validityPeriod: '1 năm' },
      ],
      healthExamHistory: [
        { id: 'HE-004-03', examDate: '2026-01-15', examType: 'occ_disease', facilityName: 'TT Bệnh nghề nghiệp – BV Đa khoa tỉnh', healthClass: 'III', bloodPressure: '112/72', heartRate: 74, height: 158, weight: 52, conclusion: 'SK loại III. Viêm da tiếp xúc nghề nghiệp xác định. Hạn chế tiếp xúc hóa chất nhóm 1.', recommendations: 'Chuyển vị trí tránh tiếp xúc trực tiếp benzene/toluene. Kiểm tra hàng tháng.', followUpRequired: true, followUpDate: '2026-05-15', doctorName: 'BS. Chuyên khoa Da liễu nghề nghiệp', attachments: ['KQ_KSK_BNN_NV004_2026.pdf', 'KB_CHAN_DOAN_BNN.pdf'] },
        { id: 'HE-004-02', examDate: '2025-10-15', examType: 'periodic', facilityName: 'Bệnh viện Đa khoa tỉnh', healthClass: 'II', bloodPressure: '110/70', heartRate: 72, height: 158, weight: 52, conclusion: 'SK loại II. Dấu hiệu viêm da tiếp xúc nhẹ – cần theo dõi.', recommendations: 'Đeo găng tay đầy đủ. Tái khám 3 tháng.', followUpRequired: true, followUpDate: '2026-01-15', doctorName: 'BS. Trần Thị Mai', attachments: ['KQ_KSK_NV004_2025.pdf'] },
        { id: 'HE-004-01', examDate: '2019-09-01', examType: 'initial', facilityName: 'Phòng khám Đa khoa', healthClass: 'I', conclusion: 'SK loại I. Đủ điều kiện tuyển dụng.' },
      ] as any,
      occExposures: [
        { factor: 'Dung môi hữu cơ (benzene, toluene, xylene)', category: 'chemical', level: 'Tiếp xúc thường xuyên – đôi khi vượt ngưỡng 50 ppm', exposureYears: 7, relatedDiseases: ['Viêm da tiếp xúc', 'Bệnh bạch cầu nghề nghiệp', 'Tổn thương gan'], examItems: ['Xét nghiệm máu CBC', 'Chức năng gan', 'Kiểm tra da'] },
        { factor: 'Hơi hóa chất ăn mòn (HCl, H₂SO₄ loãng)', category: 'chemical', level: 'Tiếp xúc trung bình – có hệ thống thông gió', exposureYears: 7, relatedDiseases: ['Viêm đường hô hấp', 'Tổn thương răng men'], examItems: ['Chức năng hô hấp', 'Khám TMH', 'Đo FEV1/FVC'] },
      ] as any,
      occDiseases: [
        { id: 'OD-EMP004-01', diseaseCode: 'BNN-04', diseaseName: 'Bệnh viêm da tiếp xúc nghề nghiệp (Contact Dermatitis)', diagnosisDate: '2026-01-15', diagnosisFacility: 'TT Bệnh nghề nghiệp – BV Đa khoa tỉnh', status: 'under_treatment', treatmentStart: '2026-01-20', relatedFactors: ['Dung môi hữu cơ benzene/toluene > 7 năm tiếp xúc'], disabilityRate: 10, notes: 'Đang điều trị. Bệnh nhân đáp ứng tốt. Cần tránh tái phơi nhiễm.', legalDocuments: ['BB_GIAM_DINH_NV004_2026.pdf', 'QD_HO_TRO_BNN_NV004.pdf'] },
      ] as any,
      assignedRisks: [{ riskId: 'RISK-004', riskCode: 'RISK-004', activity: 'Xử lý hóa chất ăn mòn', riskScore: 12, riskLevel: 'Cao' }],
      assignedPPE: [
        { ppeId: 'PPE-008', ppeName: 'Găng tay chống hóa chất (Nitril)', ppeType: 'Bảo vệ tay', issuedDate: '2026-03-01', nextReplacement: '2026-09-01' },
        { ppeId: 'PPE-009', ppeName: 'Kính bảo hộ kín hóa chất', ppeType: 'Bảo vệ mắt', issuedDate: '2026-03-01', nextReplacement: '2027-03-01' },
        { ppeId: 'PPE-010', ppeName: 'Quần áo chống hóa chất (Tyvek)', ppeType: 'Bảo vệ toàn thân', issuedDate: '2025-10-15', nextReplacement: '2026-10-15' },
        { ppeId: 'PPE-010B', ppeName: 'Mặt nạ lọc khí hóa chất', ppeType: 'Bảo vệ hô hấp', issuedDate: '2026-01-20', nextReplacement: '2026-07-20' },
      ],
    },
  ]);

  const [permits, setPermits] = useState<WorkPermit[]>([
    {
      id: 'PTW-001',
      permitNumber: 'PTW-2026-04-001',
      permitType: 'hot-work',
      issuerType: 'internal',
      sourceType: 'cmms',
      cmmsWorkOrderId: 'WO-2026-1234',
      cmmsWorkOrderCode: 'WO-2026-1234',
      workDescription: 'Hàn sửa chữa khung thép kết cấu tại khu vực sản xuất. Công việc bao gồm cắt và hàn các đoạn thép bị hư hỏng.',
      location: 'Phân xưởng sản xuất A',
      area: 'Khu vực lắp ráp',
      validFrom: '2026-05-27T08:00',
      validTo: '2026-05-27T17:00',
      status: 'field-ready',
      preparedBy: 'Nguyễn Văn A',
      preparedDate: '2026-05-27T07:00',
      reviewedBy: 'Trần Thị B',
      reviewedDate: '2026-05-27T07:15',
      approvedBy: 'Lê Văn C',
      approvedDate: '2026-05-27T07:30',
      issuedBy: 'Phạm Thị D',
      issuedDate: '2026-05-27T07:45',
      approvalRequirements: {
        riskAssessmentLinked: true,
        workerListConfirmed: true,
        jsaAttached: true,
        safetyMeasuresDefined: true,
        ppeSpecified: true,
      },
      workers: [
        {
          employeeId: 'EMP-001',
          employeeCode: 'NV001',
          fullName: 'Trần Văn B',
          position: 'Công nhân hàn',
          hasRequiredTraining: true,
        },
        {
          employeeId: 'EMP-002',
          employeeCode: 'NV002',
          fullName: 'Nguyễn Thị C',
          position: 'Giám sát công việc nóng',
          hasRequiredTraining: true,
        },
      ],
      fieldConfirmation: {
        bm12ChecklistItems: [
          { item: 'Đã xác nhận khu vực làm việc đúng với giấy phép', checked: true },
          { item: 'Đã cô lập và phân vùng an toàn khu vực thi công', checked: true },
          { item: 'Đã kiểm tra và chuẩn bị đầy đủ BHLĐ theo yêu cầu', checked: true },
          { item: 'Đã kiểm tra các thiết bị, dụng cụ đảm bảo an toàn', checked: true },
          { item: 'Đã thực hiện biện pháp an toàn theo danh sách đã duyệt', checked: true },
          { item: 'Đã đo kiểm môi trường (nếu yêu cầu)', checked: true },
          { item: 'Đã phổ biến nội dung GPLV đến toàn bộ NLĐ tham gia', checked: true },
          { item: 'NLĐ đã ký xác nhận tham gia và hiểu rõ nội dung', checked: true },
        ],
        bm12CompletedAt: '2026-05-27T07:55',
        bm12CompletedBy: 'Giám sát Hiện trường (Mobile)',
        workerAcknowledgments: [
          { employeeId: 'EMP-001', employeeCode: 'NV001', fullName: 'Trần Văn B', acknowledgedAt: '2026-05-27T07:58', method: 'app' },
          { employeeId: 'EMP-002', employeeCode: 'NV002', fullName: 'Nguyễn Thị C', acknowledgedAt: '2026-05-27T08:00', method: 'app' },
        ],
        preWorkSupervisorCheck: {
          supervisorId: 'SUP-001',
          supervisorName: 'Giám sát Hiện trường Lê Văn F',
          checkedAt: '2026-05-27T08:05',
          remarks: 'Đã kiểm tra trực tiếp. Khu vực đủ điều kiện thi công.',
          confirmed: true,
          location: 'Phân xưởng sản xuất A',
          deviceId: 'MOBILE-APP',
        },
        fieldMinutesAttached: false,
      },
      linkedRiskAssessment: {
        riskId: 'RISK-001',
        riskCode: 'RISK-001',
        riskScore: 15,
      },
      safetyMeasures: [
        'Cô lập khu vực làm việc bằng tấm chắn lửa',
        'Kiểm tra và loại bỏ vật liệu dễ cháy trong bán kính 10m',
        'Chuẩn bị bình chữa cháy CO2 và bình nước tại hiện trường',
        'Có người giám sát PCCC trong suốt quá trình làm việc',
        'Kiểm tra khu vực sau 1 giờ khi kết thúc công việc',
      ],
      requiredPPE: ['Mũ bảo hộ', 'Kính hàn', 'Găng tay chịu nhiệt', 'Giày bảo hộ', 'Quần áo chống cháy'],
      jsaAttached: true,
      incidentsOccurred: false,
    },
    {
      id: 'PTW-002',
      permitNumber: 'PTW-2026-04-002',
      permitType: 'work-at-height',
      issuerType: 'contractor',
      sourceType: 'manual',
      contractorName: 'Công ty TNHH Xây dựng ABC',
      contractorCode: 'NT-ABC-001',
      workDescription: 'Thay thế đèn chiếu sáng trên trần nhà xưởng cao 8m',
      location: 'Khu vực nhà máy chính',
      area: 'Phân xưởng lắp ráp B',
      validFrom: '2026-05-28T08:00',
      validTo: '2026-05-28T12:00',
      status: 'pending-approval',
      preparedBy: 'Lê Văn E',
      preparedDate: '2026-05-27T14:00',
      reviewedBy: 'Trần Thị B',
      reviewedDate: '2026-05-27T14:30',
      approvalRequirements: {
        riskAssessmentLinked: true,
        workerListConfirmed: true,
        jsaAttached: true,
        safetyMeasuresDefined: true,
        ppeSpecified: true,
        contractorDocsAttached: false,
      },
      workers: [
        {
          employeeId: 'EMP-002',
          employeeCode: 'NV002',
          fullName: 'Nguyễn Thị C',
          position: 'Kỹ thuật viên điện',
          hasRequiredTraining: true,
        },
        {
          employeeId: 'EMP-003',
          employeeCode: 'NV003',
          fullName: 'Lê Văn E',
          position: 'Hỗ trợ kỹ thuật',
          hasRequiredTraining: false,
          missingTrainings: ['Làm việc trên cao', 'An toàn điện'],
        },
      ],
      linkedRiskAssessment: {
        riskId: 'RISK-002',
        riskCode: 'RISK-002',
        riskScore: 20,
      },
      safetyMeasures: [
        'Sử dụng thang di động có giá đỡ an toàn',
        'Đeo dây an toàn toàn thân kết nối với điểm neo an toàn',
        'Cô lập khu vực bên dưới bằng rào chắn',
        'Cắt nguồn điện trước khi thay đèn',
        'Có người giám sát tại hiện trường',
      ],
      requiredPPE: ['Mũ bảo hộ', 'Dây an toàn', 'Giày bảo hộ', 'Găng tay cách điện'],
      jsaAttached: true,
      incidentsOccurred: false,
    },
    {
      id: 'PTW-003',
      permitNumber: 'PTW-2026-04-003',
      permitType: 'confined-space',
      issuerType: 'internal',
      sourceType: 'manual',
      workDescription: 'Vệ sinh và kiểm tra bên trong bồn chứa hóa chất sau khi xả hết',
      location: 'Phân xưởng hóa chất',
      area: 'Khu vực bồn chứa số 3',
      validFrom: '2026-05-20T08:00',
      validTo: '2026-05-20T16:00',
      status: 'closed',
      preparedBy: 'Phạm Thị G',
      preparedDate: '2026-05-19T15:00',
      reviewedBy: 'Trần Văn H',
      reviewedDate: '2026-05-19T15:30',
      approvedBy: 'Nguyễn Văn K',
      approvedDate: '2026-05-19T16:00',
      issuedBy: 'Lê Thị M',
      issuedDate: '2026-05-19T16:30',
      closedBy: 'Phạm Thị G',
      closedDate: '2026-05-20T16:30',
      workCompletedDate: '2026-05-20T16:00',
      approvalRequirements: {
        riskAssessmentLinked: true,
        workerListConfirmed: true,
        jsaAttached: true,
        safetyMeasuresDefined: true,
        ppeSpecified: true,
      },
      workers: [
        {
          employeeId: 'EMP-004',
          employeeCode: 'NV004',
          fullName: 'Phạm Thị G',
          position: 'Công nhân xử lý hóa chất',
          hasRequiredTraining: true,
        },
      ],
      fieldConfirmation: {
        bm12ChecklistItems: [
          { item: 'Đã xác nhận khu vực làm việc đúng với giấy phép', checked: true },
          { item: 'Đã cô lập và phân vùng an toàn khu vực thi công', checked: true },
          { item: 'Đã kiểm tra và chuẩn bị đầy đủ BHLĐ theo yêu cầu', checked: true },
          { item: 'Đã kiểm tra các thiết bị, dụng cụ đảm bảo an toàn', checked: true },
          { item: 'Đã thực hiện biện pháp an toàn theo danh sách đã duyệt', checked: true },
          { item: 'Đã đo kiểm môi trường (nếu yêu cầu)', checked: true },
          { item: 'Đã phổ biến nội dung GPLV đến toàn bộ NLĐ tham gia', checked: true },
          { item: 'NLĐ đã ký xác nhận tham gia và hiểu rõ nội dung', checked: true },
        ],
        bm12CompletedAt: '2026-05-20T07:50',
        bm12CompletedBy: 'Giám sát Hiện trường',
        workerAcknowledgments: [
          { employeeId: 'EMP-004', employeeCode: 'NV004', fullName: 'Phạm Thị G', acknowledgedAt: '2026-05-20T07:55', method: 'app' },
        ],
        preWorkSupervisorCheck: {
          supervisorId: 'SUP-001',
          supervisorName: 'Giám sát Trần Văn H',
          checkedAt: '2026-05-20T08:00',
          remarks: 'Đã kiểm tra đo khí. Đủ điều kiện vào không gian hạn chế.',
          confirmed: true,
          location: 'Phân xưởng hóa chất',
          deviceId: 'MOBILE-APP',
        },
        closeSupervisorCheck: {
          supervisorId: 'SUP-001',
          supervisorName: 'Giám sát Trần Văn H',
          checkedAt: '2026-05-20T16:10',
          remarks: 'Công việc hoàn thành. Khu vực đã được vệ sinh và an toàn.',
          confirmed: true,
          location: 'Phân xưởng hóa chất',
          deviceId: 'MOBILE-APP',
        },
        fieldMinutesAttached: true,
        fieldMinutesFileUrl: 'BB_hien_truong_PTW-2026-04-003.pdf',
        fieldMinutesUploadedAt: '2026-05-20T16:30',
      },
      safetyMeasures: [
        'Đo nồng độ khí độc và oxy trước khi vào (O2: 19.5-23.5%, LEL < 10%)',
        'Thông gió cưỡng bức liên tục trong suốt quá trình làm việc',
        'Sử dụng dây sinh mệnh và hệ thống giải cứu',
        'Có đội cứu hộ sẵn sàng bên ngoài',
        'Đo khí liên tục mỗi 30 phút',
        'Có phương tiện liên lạc với bên ngoài',
      ],
      requiredPPE: ['Mặt nạ phòng độc', 'Quần áo chống hóa chất', 'Găng tay chống hóa chất', 'Giày ủng', 'Dây sinh mệnh'],
      jsaAttached: true,
      incidentsOccurred: false,
      remarks: 'Công việc hoàn thành đúng kế hoạch. Không có sự cố xảy ra. Đo khí 6 lần trong ngày, tất cả đều đạt tiêu chuẩn.',
    },
    {
      id: 'PTW-004',
      permitNumber: 'PTW-2026-05-001',
      permitType: 'electrical',
      issuerType: 'internal',
      sourceType: 'cmms',
      cmmsWorkOrderId: 'WO-2026-1567',
      cmmsWorkOrderCode: 'WO-2026-1567',
      workDescription: 'Bảo dưỡng tủ điện phân phối tổng tại khu vực nhà điều hành',
      location: 'Nhà điều hành',
      area: 'Phòng kỹ thuật điện',
      validFrom: '2026-05-28T09:00',
      validTo: '2026-05-28T16:00',
      status: 'approved',
      preparedBy: 'Nguyễn Văn Kỹ',
      preparedDate: '2026-05-27T10:00',
      reviewedBy: 'Trần Thị An',
      reviewedDate: '2026-05-27T10:30',
      approvedBy: 'Lê Trưởng Phòng',
      approvedDate: '2026-05-27T11:00',
      approvalRequirements: {
        riskAssessmentLinked: true,
        workerListConfirmed: true,
        jsaAttached: true,
        safetyMeasuresDefined: true,
        ppeSpecified: true,
      },
      workers: [
        {
          employeeId: 'EMP-005',
          employeeCode: 'NV005',
          fullName: 'Đặng Văn Điện',
          position: 'Kỹ sư điện',
          hasRequiredTraining: true,
        },
        {
          employeeId: 'EMP-006',
          employeeCode: 'NV006',
          fullName: 'Hoàng Thị Mai',
          position: 'Phụ kỹ thuật',
          hasRequiredTraining: true,
        },
      ],
      linkedRiskAssessment: {
        riskId: 'RISK-003',
        riskCode: 'RISK-003',
        riskScore: 18,
      },
      safetyMeasures: [
        'Áp dụng quy trình LOTO trước khi làm việc',
        'Kiểm tra nguồn điện đã cắt hoàn toàn bằng thiết bị đo',
        'Đặt biển cảnh báo tại tủ điện',
        'Có người giám sát an toàn điện trong suốt quá trình',
      ],
      requiredPPE: ['Găng tay cách điện 1000V', 'Giày cách điện', 'Kính bảo hộ', 'Quần áo chống hồ quang'],
      jsaAttached: true,
      incidentsOccurred: false,
    },
  ]);

  const [inspections, setInspections] = useState<InspectionPlan[]>([
    {
      id: 'INSP-001',
      planCode: 'INSP-2026-04-001',
      title: 'Kiểm tra An toàn Lao động Định kỳ Tháng 4 - Phân xưởng Sản xuất A',
      inspectionType: 'periodic',
      theme: 'safety',
      scope: 'factory',
      description: 'Kiểm tra định kỳ hàng tháng theo chương trình ATMT năm 2026. Tập trung vào PPE và an toàn máy móc sau sự cố INC-001.',
      frequency: 'monthly',
      scheduledDate: '2026-04-10',
      startDate: '2026-04-10',
      endDate: '2026-04-10',
      area: 'Phân xưởng sản xuất A',
      location: 'Dây chuyền sản xuất 1 & 2',
      areaTargets: [{ area: 'Phân xưởng sản xuất A', workType: 'Vận hành thiết bị', responsibleUnit: 'Phân xưởng SX', detailLocation: 'Dây chuyền sản xuất 1 & 2' }],
      checklistApplications: [{ templateId: 'TPL-001', templateName: 'Kiểm tra An toàn Lao động Tổng hợp', applicableCondition: 'Áp dụng cho tất cả ca sản xuất' }],
      preInspectionRisks: [
        { id: 'R1', riskGroup: 'An toàn lao động', hazardDescription: 'Công nhân không đeo PPE đầy đủ', potentialCause: 'Thiếu giám sát, ý thức chưa cao', probability: 3, impact: 4, riskLevel: 12 },
        { id: 'R2', riskGroup: 'Thiết bị & Máy móc', hazardDescription: 'Máy móc hết hạn kiểm định', potentialCause: 'Chưa theo dõi lịch kiểm định định kỳ', probability: 2, impact: 5, riskLevel: 10 },
      ],
      leadInspector: 'Nguyễn Văn An - Trưởng phòng ATMT',
      inspectionTeam: ['Trần Thị Bích - Chuyên viên ATMT', 'Lê Văn Cường - Giám sát an toàn'],
      teamMembers: [
        { id: 'tm1', name: 'Nguyễn Văn An', role: 'Trưởng đoàn kiểm tra', unit: 'Phòng ATMT', contact: '0901 234 567', isLead: true },
        { id: 'tm2', name: 'Trần Thị Bích', role: 'Kiểm tra viên', unit: 'Phòng ATMT', contact: '0912 345 678', isLead: false },
        { id: 'tm3', name: 'Lê Văn Cường', role: 'Kiểm tra viên', unit: 'Phân xưởng SX', contact: '0923 456 789', isLead: false },
      ],
      checklistTemplateId: 'TPL-001',
      checklistTemplateName: 'Kiểm tra An toàn Lao động Tổng hợp',
      status: 'completed',
      approvedBy: 'Giám đốc Nhà máy',
      approvedDate: '2026-04-08',
      approvalComments: 'Kế hoạch phù hợp, tiến hành theo đúng lịch.',
      createdBy: 'Nguyễn Văn An',
      createdDate: '2026-04-05',
      objectives: 'Đánh giá mức độ tuân thủ an toàn lao động tại phân xưởng sản xuất A, đặc biệt tập trung vào việc sử dụng PPE và an toàn máy móc sau sự cố INC-001.',
      result: {
        executedBy: 'Nguyễn Văn An - Trưởng phòng ATMT',
        executionDate: '2026-04-10',
        startTime: '08:00',
        endTime: '11:30',
        attendees: ['Trần Thị Bích', 'Lê Văn Cường', 'Giám sát ca sáng'],
        checklist: [
          { id: 'i1', category: 'Phương tiện bảo hộ (PPE)', requirement: 'Công nhân đeo đầy đủ PPE theo quy định (mũ, kính, găng tay, giày)', result: 'non-compliant', notes: '3/12 công nhân không đeo kính bảo hộ', evidenceDescription: 'Ảnh chụp khu vực máy ép - 3 công nhân không đeo kính', capaCreated: true, capaId: 'CAPA-2026-04-INSP-001' },
          { id: 'i2', category: 'Phương tiện bảo hộ (PPE)', requirement: 'PPE trong tình trạng tốt, không hư hỏng, đúng tiêu chuẩn', result: 'compliant', notes: 'PPE đã được thay mới trong tháng 1' },
          { id: 'i3', category: 'Máy móc & Thiết bị', requirement: 'Tấm chắn bảo vệ máy móc lắp đặt đầy đủ và đúng vị trí', result: 'compliant' },
          { id: 'i4', category: 'Máy móc & Thiết bị', requirement: 'Nút dừng khẩn cấp hoạt động bình thường và dễ tiếp cận', result: 'compliant' },
          { id: 'i5', category: 'Máy móc & Thiết bị', requirement: 'Thiết bị có kiểm định/kiểm tra an toàn còn hiệu lực', result: 'hazard', notes: 'Máy ép số 4 chứng nhận kiểm định hết hạn tháng 3/2026', evidenceDescription: 'Chụp tem kiểm định máy ép số 4', capaCreated: true, capaId: 'CAPA-2026-04-INSP-002' },
          { id: 'i6', category: 'An toàn điện', requirement: 'Tủ điện đóng kín, có biển cảnh báo nguy hiểm điện', result: 'compliant' },
          { id: 'i7', category: 'An toàn điện', requirement: 'Không có dây điện hở, đi dây đúng quy cách', result: 'compliant' },
          { id: 'i8', category: 'Môi trường làm việc', requirement: 'Lối đi thông thoáng, không bị chắn bởi vật tư, thiết bị', result: 'non-compliant', notes: 'Lối thoát hiểm phía Đông bị che khuất bởi pallet vật tư', evidenceDescription: 'Ảnh lối thoát hiểm phía Đông', capaCreated: false },
          { id: 'i9', category: 'Môi trường làm việc', requirement: 'Khu vực sạch sẽ, không có dầu mỡ/vật liệu dễ trượt ngã', result: 'compliant' },
          { id: 'i10', category: 'Biển cảnh báo & Thủ tục', requirement: 'Biển cảnh báo, biển báo nguy hiểm đặt đúng vị trí và rõ ràng', result: 'compliant' },
          { id: 'i11', category: 'Biển cảnh báo & Thủ tục', requirement: 'Quy trình an toàn (SOP) được dán/hiển thị tại khu vực làm việc', result: 'compliant' },
          { id: 'i12', category: 'Sơ cứu & Ứng phó khẩn cấp', requirement: 'Hộp sơ cứu đầy đủ vật tư, còn hạn sử dụng', result: 'compliant' },
        ],
        findings: [
          { id: 'FND-001', checklistItemId: 'i1', description: '3/12 công nhân tại khu vực máy ép không đeo kính bảo hộ khi đang vận hành', category: 'Phương tiện bảo hộ (PPE)', classification: 'non-compliant', severity: 'high', evidenceDescription: 'Ảnh chụp khu vực máy ép số 3', recommendedAction: 'Nhắc nhở và kỷ luật ngay, đào tạo lại toàn bộ công nhân về PPE', capaCreated: true, capaId: 'CAPA-2026-04-INSP-001' },
          { id: 'FND-002', checklistItemId: 'i5', description: 'Máy ép số 4 có chứng nhận kiểm định đã hết hạn từ tháng 3/2026', category: 'Máy móc & Thiết bị', classification: 'hazard', severity: 'critical', evidenceDescription: 'Tem kiểm định hết hạn 15/03/2026', recommendedAction: 'Dừng vận hành máy ép số 4 cho đến khi có kiểm định mới', capaCreated: true, capaId: 'CAPA-2026-04-INSP-002' },
          { id: 'FND-003', checklistItemId: 'i8', description: 'Lối thoát hiểm phía Đông bị che khuất bởi pallet vật tư không đúng vị trí', category: 'Môi trường làm việc', classification: 'non-compliant', severity: 'medium', recommendedAction: 'Di dời pallet vật tư về đúng khu vực quy định ngay trong ngày', capaCreated: false },
        ],
        totalItems: 12,
        compliantItems: 8,
        nonCompliantItems: 2,
        hazardItems: 1,
        naItems: 0,
        complianceRate: 73,
        overallConclusion: 'Khu vực phân xưởng sản xuất A đạt tỷ lệ tuân thủ 73%, thấp hơn mục tiêu 85%. Các vấn đề chính là việc sử dụng PPE chưa nhất quán và máy móc hết hạn kiểm định. Cần có hành động khắc phục ngay lập tức.',
        recommendation: 'Ưu tiên giải quyết ngay máy ép số 4 (dừng máy, liên hệ đơn vị kiểm định). Tổ chức buổi nhắc nhở về PPE cho toàn xưởng. Lên kế hoạch kiểm tra lại sau 2 tuần.',
      },
    },
    {
      id: 'INSP-002',
      planCode: 'INSP-2026-04-002',
      title: 'Kiểm tra Phòng cháy Chữa cháy - Kho Nguyên liệu',
      inspectionType: 'theme',
      theme: 'fire-prevention',
      scope: 'area',
      description: 'Kiểm tra chuyên đề PCCC tại khu vực kho nguyên liệu sau sự cố near-miss INC-002.',
      scheduledDate: '2026-04-23',
      startDate: '2026-04-23',
      endDate: '2026-04-23',
      area: 'Kho nguyên liệu',
      location: 'Toàn bộ khu vực kho A, B, C',
      areaTargets: [{ area: 'Kho nguyên liệu', workType: 'Vận chuyển – Kho vận', responsibleUnit: 'Phòng Kho vận', detailLocation: 'Khu vực kho A, B, C' }],
      checklistApplications: [{ templateId: 'TPL-002', templateName: 'Kiểm tra Phòng cháy Chữa cháy (PCCC)', applicableCondition: 'Toàn bộ khu vực kho' }],
      preInspectionRisks: [
        { id: 'R3', riskGroup: 'Phòng cháy chữa cháy', hazardDescription: 'Vật liệu dễ cháy tập kết gần nguồn điện', potentialCause: 'Thiếu quy hoạch khu vực kho', probability: 3, impact: 5, riskLevel: 15 },
      ],
      leadInspector: 'Hoàng Văn Em - Chuyên viên PCCC',
      inspectionTeam: ['Trần Thị Bích - Chuyên viên ATMT', 'Lê Văn E - Trưởng kho'],
      teamMembers: [
        { id: 'tm4', name: 'Hoàng Văn Em', role: 'Trưởng đoàn kiểm tra', unit: 'Đội PCCC', contact: '0945 678 901', isLead: true },
        { id: 'tm5', name: 'Trần Thị Bích', role: 'Kiểm tra viên', unit: 'Phòng ATMT', contact: '0912 345 678', isLead: false },
      ],
      checklistTemplateId: 'TPL-002',
      checklistTemplateName: 'Kiểm tra Phòng cháy Chữa cháy (PCCC)',
      status: 'approved',
      approvedBy: 'Trưởng phòng ATMT',
      approvedDate: '2026-04-20',
      approvalComments: 'Đồng ý. Lưu ý kiểm tra kỹ khu vực kho hóa chất tổng hợp.',
      createdBy: 'Hoàng Văn Em',
      createdDate: '2026-04-18',
      objectives: 'Kiểm tra toàn diện hệ thống PCCC tại kho nguyên liệu sau sự cố near-miss INC-002 về giá kệ đổ ngã. Đảm bảo lối thoát hiểm và thiết bị chữa cháy đạt tiêu chuẩn.',
    },
    {
      id: 'INSP-003',
      planCode: 'INSP-2026-04-003',
      title: 'Kiểm tra An toàn Hóa chất Định kỳ - Phân xưởng Hóa chất',
      inspectionType: 'periodic',
      theme: 'environment',
      scope: 'factory',
      description: 'Kiểm tra định kỳ tháng 4/2026 về an toàn hóa chất. Căn cứ theo quy định ISO 14001 và sự cố rò rỉ hóa chất INC-003.',
      frequency: 'monthly',
      scheduledDate: '2026-04-28',
      startDate: '2026-04-28',
      endDate: '2026-04-28',
      area: 'Phân xưởng hóa chất',
      location: 'Khu vực bồn chứa & phòng pha chế',
      areaTargets: [{ area: 'Phân xưởng hóa chất', workType: 'Xử lý hóa chất', responsibleUnit: 'Phòng Hóa chất', detailLocation: 'Khu vực bồn chứa & phòng pha chế' }],
      checklistApplications: [{ templateId: 'TPL-003', templateName: 'Kiểm tra An toàn Hóa chất', applicableCondition: 'Áp dụng cho khu vực lưu trữ và xử lý hóa chất' }],
      preInspectionRisks: [
        { id: 'R4', riskGroup: 'Hóa chất nguy hại', hazardDescription: 'Rò rỉ hóa chất từ bồn chứa', potentialCause: 'Van và đường ống lão hóa, không kiểm tra định kỳ', probability: 3, impact: 5, riskLevel: 15 },
        { id: 'R5', riskGroup: 'Sức khỏe nghề nghiệp', hazardDescription: 'Hít phải hơi hóa chất độc', potentialCause: 'Hệ thống thông gió không đủ', probability: 2, impact: 4, riskLevel: 8 },
      ],
      leadInspector: 'Phạm Thị Dung - Kỹ sư ATMT',
      inspectionTeam: ['Nguyễn Văn An - Trưởng phòng ATMT'],
      teamMembers: [
        { id: 'tm6', name: 'Phạm Thị Dung', role: 'Trưởng đoàn kiểm tra', unit: 'Phòng Kỹ thuật', contact: '0934 567 890', isLead: true },
        { id: 'tm7', name: 'Nguyễn Văn An', role: 'Kiểm tra viên', unit: 'Phòng ATMT', contact: '0901 234 567', isLead: false },
      ],
      checklistTemplateId: 'TPL-003',
      checklistTemplateName: 'Kiểm tra An toàn Hóa chất',
      status: 'pending-approval',
      createdBy: 'Phạm Thị Dung',
      createdDate: '2026-04-22',
      objectives: 'Kiểm tra tình trạng an toàn lưu trữ, vận chuyển và sử dụng hóa chất tại phân xưởng. Đặc biệt chú ý sau sự cố rò rỉ hóa chất INC-003.',
      notes: 'Cần phối hợp với Trưởng ca để đảm bảo quyền tiếp cận vào khu vực bồn chứa.',
    },
    {
      id: 'INSP-004',
      planCode: 'INSP-2026-04-004',
      title: 'Kiểm tra Đột xuất An toàn Kho vận sau sự cố Near-miss',
      inspectionType: 'spot-check',
      theme: 'general',
      scope: 'area',
      description: 'Kiểm tra đột xuất toàn bộ hệ thống giá kệ và thiết bị xe nâng sau sự cố near-miss INC-002.',
      scheduledDate: '2026-04-25',
      startDate: '2026-04-25',
      endDate: '2026-04-25',
      area: 'Kho nguyên liệu',
      location: 'Khu vực giá kệ cao tầng',
      areaTargets: [{ area: 'Kho nguyên liệu', workType: 'Vận hành xe nâng', responsibleUnit: 'Phòng Kho vận', detailLocation: 'Khu vực giá kệ cao tầng' }],
      checklistApplications: [{ templateId: 'TPL-004', templateName: 'Kiểm tra An toàn Kho vận', applicableCondition: 'Toàn bộ khu vực kho vận' }],
      preInspectionRisks: [
        { id: 'R6', riskGroup: 'Thiết bị & Máy móc', hazardDescription: 'Pallet rơi từ giá kệ cao tầng', potentialCause: 'Giá kệ không ổn định, hàng xếp sai quy cách', probability: 4, impact: 5, riskLevel: 20 },
      ],
      leadInspector: 'Trần Thị Bích - Chuyên viên ATMT',
      inspectionTeam: ['Lê Văn E - Trưởng kho'],
      teamMembers: [
        { id: 'tm8', name: 'Trần Thị Bích', role: 'Trưởng đoàn kiểm tra', unit: 'Phòng ATMT', contact: '0912 345 678', isLead: true },
        { id: 'tm9', name: 'Lê Văn Cường', role: 'Đại diện đơn vị được kiểm tra', unit: 'Phân xưởng SX', contact: '0923 456 789', isLead: false },
      ],
      checklistTemplateId: 'TPL-004',
      checklistTemplateName: 'Kiểm tra An toàn Kho vận',
      status: 'draft',
      createdBy: 'Trần Thị Bích',
      createdDate: '2026-04-22',
      objectives: 'Đánh giá tổng thể tình trạng an toàn kho vận sau sự cố INC-002 (pallet suýt rơi từ giá kệ). Xác nhận các hành động khắc phục từ CAPA-002 đã được thực thi đầy đủ.',
    },
  ]);

  const handleSubmitRisk = (data: RiskAssessment) => {
    setRisks([...risks, data]);
    setActiveTab('dashboard');
  };

  const handleViewRisk = (risk: RiskAssessment) => {
    setSelectedRisk(risk);
  };

  const handleApprove = (id: string) => {
    setRisks(risks.map((r) => (r.id === id ? { ...r, status: 'approved' } : r)));
    setSelectedRisk(null);
  };

  const handleReject = (id: string) => {
    setRisks(risks.map((r) => (r.id === id ? { ...r, status: 'rejected' } : r)));
    setSelectedRisk(null);
  };

  const handleSubmitIncident = (data: Incident) => {
    setIncidents([...incidents, data]);
    setActiveTab('dashboard');
  };

  const handleViewIncident = (incident: Incident) => {
    setSelectedIncident(incident);
  };

  const handleUpdateIncidentStatus = (id: string, status: Incident['status']) => {
    setIncidents(incidents.map((i) => (i.id === id ? { ...i, status } : i)));
    if (selectedIncident?.id === id) {
      setSelectedIncident({ ...selectedIncident, status });
    }
  };

  const handleSaveRCA = (id: string, data: RCAData) => {
    setIncidents(
      incidents.map((i) =>
        i.id === id
          ? {
              ...i,
              rootCause: data.rootCause,
              correctiveActions: data.correctiveActions,
              preventiveActions: data.preventiveActions,
              investigationTeam: data.investigationTeam,
            }
          : i
      )
    );
    if (selectedIncident?.id === id) {
      setSelectedIncident({
        ...selectedIncident,
        rootCause: data.rootCause,
        correctiveActions: data.correctiveActions,
        preventiveActions: data.preventiveActions,
        investigationTeam: data.investigationTeam,
      });
    }
  };

  const handleSubmitCAPA = (data: CAPA) => {
    setCapas([...capas, data]);
    setActiveTab('dashboard');
  };

  const handleViewCAPA = (capa: CAPA) => {
    setSelectedCAPA(capa);
  };

  const handleUpdateCAPAProgress = (id: string, progress: number, status: CAPA['status']) => {
    setCapas(
      capas.map((c) =>
        c.id === id
          ? {
              ...c,
              progress,
              status,
              implementationDate: progress === 100 ? new Date().toISOString().split('T')[0] : c.implementationDate,
            }
          : c
      )
    );
    if (selectedCAPA?.id === id) {
      setSelectedCAPA({
        ...selectedCAPA,
        progress,
        status,
        implementationDate: progress === 100 ? new Date().toISOString().split('T')[0] : selectedCAPA.implementationDate,
      });
    }
  };

  const handleVerifyCAPA = (id: string, rating: number, comments: string) => {
    setCapas(
      capas.map((c) =>
        c.id === id
          ? {
              ...c,
              status: 'verified',
              effectivenessRating: rating,
              verificationComments: comments,
              verifiedBy: 'Người dùng hiện tại',
              verificationDate: new Date().toISOString().split('T')[0],
            }
          : c
      )
    );
    if (selectedCAPA?.id === id) {
      setSelectedCAPA({
        ...selectedCAPA,
        status: 'verified',
        effectivenessRating: rating,
        verificationComments: comments,
        verifiedBy: 'Người dùng hiện tại',
        verificationDate: new Date().toISOString().split('T')[0],
      });
    }
  };

  const handleReduceRisk = (capaId: string, riskId: string, newLikelihood: number, newSeverity: number) => {
    setRisks(
      risks.map((r) =>
        r.id === riskId
          ? {
              ...r,
              likelihood: newLikelihood,
              severity: newSeverity,
              riskScore: newLikelihood * newSeverity,
            }
          : r
      )
    );
  };

  const handleCreateCAPAFromRisk = (riskId: string) => {
    const selectedRisk = risks.find((r) => r.id === riskId);
    if (selectedRisk) {
      setActiveModule('capa');
      setActiveTab('new');
      setSelectedRisk(null);
    }
  };

  const handleCreateCAPAFromIncident = (incidentId: string) => {
    const selectedInc = incidents.find((i) => i.id === incidentId);
    if (selectedInc) {
      setActiveModule('capa');
      setActiveTab('new');
      setSelectedIncident(null);
    }
  };

  // ── Post-accident health workflow handlers ─────────────────────────────────

  const handleTransferToHealth = (incidentId: string) => {
    const incident = incidents.find((i) => i.incidentCode === incidentId);
    if (!incident) return;

    // Tìm nạn nhân trong healthRecords
    const victimRecord = healthRecords.find((record) =>
      incident.involvedPersonnel.some(
        (person) => record.fullName === person || record.employeeCode === person || record.id === person
      )
    );

    if (!victimRecord) {
      // Nếu không tìm thấy, không làm gì
      return;
    }

    const victimInfo = {
      healthRecordId: victimRecord.id,
      employeeName: victimRecord.fullName,
      department: victimRecord.department,
      position: victimRecord.position,
      injuryType: incident.injuryType || 'Không xác định',
      injuryDate: incident.incidentDate,
      daysLost: incident.daysLost,
    };

    // 1. Tạo WorkInjuryRecord
    const injury = createWorkInjuryFromIncident(incident, victimInfo);

    // 2. Thêm vào HealthRecord
    setHealthRecords((prev) => addWorkInjuryToHealthRecord(prev, injury, victimRecord.id));

    // 3. Cập nhật incident: đánh dấu đã chuyển
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.incidentCode === incidentId
          ? { ...inc, healthClassificationStatus: 'classified' as const }
          : inc
      )
    );

    // 4. Cập nhật selectedIncident nếu đang mở
    if (selectedIncident?.incidentCode === incidentId) {
      setSelectedIncident({ ...selectedIncident, healthClassificationStatus: 'classified' });
    }

    // 5. Tự động tạo HealthExamPlan post_accident
    const examPlan = createPostAccidentExamPlan(injury, victimInfo);
    setExamPlans((prev) => [...prev, examPlan]);
  };

  const handleClassifyInjury = (
    injuryId: string,
    classification: {
      injurySeverityLevel: InjurySeverityLevel;
      classifiedBy: string;
      medicalNotes?: string;
    }
  ) => {
    // Cập nhật WorkInjuryRecord với kết quả phân loại
    const now = new Date().toISOString().split('T')[0];
    setHealthRecords((prev) =>
      updateWorkInjuryClassification(prev, injuryId, {
        ...classification,
        classifiedAt: now,
      })
    );
  };

  const handleViewEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
  };

  const handleSyncFromHRM = () => {
    // Simulate HRM sync
    const updatedEmployees = employees.map((emp) => ({
      ...emp,
      lastSyncDate: new Date().toISOString().split('T')[0],
    }));
    setEmployees(updatedEmployees);
  };

  const handleSubmitPermit = (data: WorkPermit) => {
    setPermits([...permits, data]);
    setActiveTab('dashboard');
  };

  const handleViewPermit = (permit: WorkPermit) => {
    setSelectedPermit(permit);
  };

  const handleApprovePermit = (id: string) => {
    setPermits(
      permits.map((p) =>
        p.id === id
          ? {
              ...p,
              status: 'approved',
              approvedBy: 'Người duyệt hiện tại',
              approvedDate: new Date().toISOString(),
            }
          : p
      )
    );
    setSelectedPermit(null);
  };

  const handleRejectPermit = (id: string) => {
    setPermits(permits.map((p) => (p.id === id ? { ...p, status: 'rejected' } : p)));
    setSelectedPermit(null);
  };

  const handleClosePermit = (id: string) => {
    setPermits(
      permits.map((p) =>
        p.id === id
          ? {
              ...p,
              status: 'closed',
              closedBy: 'Người đóng hiện tại',
              closedDate: new Date().toISOString(),
              workCompletedDate: new Date().toISOString(),
            }
          : p
      )
    );
    setSelectedPermit(null);
  };

  const handleUpdatePermit = (id: string, updates: Partial<WorkPermit>) => {
    setPermits((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const merged = { ...p, ...updates };
        if (updates.fieldConfirmation) {
          merged.fieldConfirmation = { ...p.fieldConfirmation, ...updates.fieldConfirmation } as WorkPermit['fieldConfirmation'];
        }
        return merged;
      })
    );
    setSelectedPermit((prev) => {
      if (!prev || prev.id !== id) return prev;
      const merged = { ...prev, ...updates };
      if (updates.fieldConfirmation) {
        merged.fieldConfirmation = { ...prev.fieldConfirmation, ...updates.fieldConfirmation } as WorkPermit['fieldConfirmation'];
      }
      return merged;
    });
  };

  const handleViewInspection = (inspection: InspectionPlan) => {
    setSelectedInspection(inspection);
  };

  const handleExecuteInspection = (inspection: InspectionPlan) => {
    setExecutingInspection(inspection);
  };

  const handleApproveInspection = (id: string, comments: string) => {
    setInspections(
      inspections.map((i) =>
        i.id === id
          ? {
              ...i,
              status: 'approved',
              approvedBy: 'Người duyệt hiện tại',
              approvedDate: new Date().toISOString().split('T')[0],
              approvalComments: comments,
            }
          : i
      )
    );
    setSelectedInspection(null);
  };

  const handleRejectInspection = (id: string, reason: string) => {
    setInspections(
      inspections.map((i) =>
        i.id === id
          ? {
              ...i,
              status: 'cancelled',
              rejectedBy: 'Người duyệt hiện tại',
              rejectedDate: new Date().toISOString().split('T')[0],
              rejectionReason: reason,
            }
          : i
      )
    );
    setSelectedInspection(null);
  };

  const handleSubmitInspectionPlan = (data: InspectionPlan) => {
    setInspections([...inspections, data]);
    setActiveTab('dashboard');
  };

  const handleCompleteExecution = (updatedPlan: InspectionPlan, newCAPAs: CAPA[]) => {
    setInspections(inspections.map((i) => (i.id === updatedPlan.id ? updatedPlan : i)));
    if (newCAPAs.length > 0) {
      setCapas((prev) => [...prev, ...newCAPAs]);
    }
    setExecutingInspection(null);
  };

  // ── Vault handlers ──
  const handleViewVault = (vault: Vault) => {
    // Could open a vault detail modal
    console.log('View vault:', vault);
  };

  const handleAcknowledgeAlert = (alertId: string) => {
    setVaultAlerts(vaultAlerts.map((a) =>
      a.id === alertId ? { ...a, status: 'acknowledged', acknowledgedAt: new Date().toISOString() } : a
    ));
  };

  const handleResolveAlert = (alertId: string) => {
    setVaultAlerts(vaultAlerts.map((a) =>
      a.id === alertId ? { ...a, status: 'resolved', resolvedAt: new Date().toISOString() } : a
    ));
  };

  // ── Training navigation helpers ──
  const switchModule = (mod: typeof activeModule) => {
    setActiveModule(mod);
    setActiveTab('dashboard');
    setRecordingCourse(null);
  };

  const switchToNewTab = () => {
    setRecordingCourse(null);
    setActiveTab('new');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <HSSEAppSidebar
        activeModule={activeModule}
        onModuleChange={(module) => {
          setActiveModule(module);
          setActiveTab('dashboard');
        }}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main Content */}
      <div
        className="transition-all duration-300"
        style={{ marginLeft: sidebarCollapsed ? '68px' : '260px' }}
      >
        {/* Header */}
        <header className="border-b border-border bg-card sticky top-0 z-20">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-semibold">{
                  activeModule === 'risk' ? 'Quản lý Rủi ro'
                  : activeModule === 'incident' ? 'Quản lý Sự cố'
                  : activeModule === 'capa' ? 'Theo dõi CAPA'
                  : activeModule === 'personnel' ? 'Quản lý Nhân sự'
                  : activeModule === 'permit' ? 'Giấy phép Làm việc'
                  : activeModule === 'inspection' ? 'Kiểm tra Hiện trường'
                  : activeModule === 'training' ? 'Quản lý Đào tạo'
                  : activeModule === 'ppe' ? 'Bảo hộ Lao động'
                  : activeModule === 'env' ? 'Quan trắc Môi trường'
                  : activeModule === 'health' ? 'Sức khỏe Nghề nghiệp'
                  : activeModule === 'contractor' ? 'Nhà thầu HSSE'
                  : activeModule === 'signing' ? 'Trình ký Điện tử'
                  : activeModule === 'pccc' ? 'Phòng cháy chữa cháy'
                  : activeModule === 'policy' ? 'Chính sách & Tuân thủ'
                  : activeModule === 'contract' ? 'Hợp đồng HSSE'
                  : activeModule === 'legal' ? 'Văn bản Pháp luật'
                  : activeModule === 'inspection_cert' ? 'Hồ sơ Kiểm định'
                  : activeModule === 'operation_alerts' ? 'Vận hành & Cảnh báo'
                  : activeModule === 'vault' ? 'Giám sát Kho quỹ'
                  : 'Vật tư & Chi phí Y tế'
                }</h1>
                <p className="text-muted-foreground mt-1 text-sm">
                  {activeModule === 'risk'
                    ? 'Nhận diện, Kiểm soát & Quản lý Rủi ro'
                    : activeModule === 'incident'
                    ? 'Quản lý Tai nạn, Sự cố & Near-miss'
                    : activeModule === 'capa'
                    ? 'Theo dõi CAPA (Hành động khắc phục & Phòng ngừa)'
                    : activeModule === 'permit'
                    ? 'Quản lý Giấy phép Làm việc'
                    : activeModule === 'inspection'
                    ? 'Quản lý Kiểm tra Giám sát Hiện trường'
                    : activeModule === 'training'
                    ? 'Quản lý Đào tạo HSSE – Nội bộ & Nhà thầu'
                    : activeModule === 'ppe'
                    ? 'Quản lý Bảo hộ Lao động (BHLĐ / PPE)'
                    : activeModule === 'env'
                    ? 'Quan trắc Môi trường – Khí thải · Nước thải · Tiếng ồn · Bụi'
                    : activeModule === 'health'
                    ? 'Hồ sơ Sức khỏe Điện tử & Kế hoạch Khám sức khỏe Định kỳ'
                    : activeModule === 'contractor'
                    ? 'Quản lý Năng lực Nhà thầu HSSE – Tiền đánh giá · Xếp hạng · Phê duyệt'
                    : activeModule === 'signing'
                    ? 'Workflow Trình ký Điện tử – Biên bản Sự việc Nội bộ & Nhà thầu'
                    : activeModule === 'pccc'
                    ? 'Quản lý thiết bị PCCC – Kiểm tra – Sự cố – Diễn tập'
                    : activeModule === 'policy'
                    ? 'Quản lý giấy phép, kiểm định thiết bị AT nghiêm ngặt'
                    : activeModule === 'contract'
                    ? 'Quản lý hợp đồng về môi trường, PCCC, y tế, ATLĐ'
                    : activeModule === 'legal'
                    ? 'Quản lý văn bản pháp luật và theo dõi tuân thủ'
                    : activeModule === 'inspection_cert'
                    ? 'Theo dõi kiểm định thiết bị, khai báo CQNN'
                    : activeModule === 'operation_alerts'
                    ? 'Theo dõi hiệu lực, ngưỡng cảnh báo và nhắc việc HSSE'
                    : activeModule === 'vault'
                    ? 'Giám sát tập trung kho quỹ - Camera, FaceID, Terminal, Cảnh báo'
                    : 'Quản lý vật tư y tế, chi phí và đề xuất mua sắm'}
                </p>
              </div>
              {activeModule !== 'personnel' && activeModule !== 'ppe' && activeModule !== 'env' && activeModule !== 'health' && activeModule !== 'contractor' && activeModule !== 'signing' && activeModule !== 'pccc' && activeModule !== 'policy' && activeModule !== 'contract' && activeModule !== 'legal' && activeModule !== 'inspection_cert' && activeModule !== 'operation_alerts' && activeModule !== 'vault' && !recordingCourse && (
                <Button onClick={switchToNewTab}>
                  <Plus className="w-4 h-4 mr-2" />
                  {activeModule === 'risk'
                    ? 'Đánh giá rủi ro mới'
                    : activeModule === 'incident'
                    ? 'Báo cáo sự cố mới'
                    : activeModule === 'permit'
                    ? 'Tạo giấy phép mới'
                    : activeModule === 'inspection'
                    ? 'Tạo kế hoạch kiểm tra'
                    : activeModule === 'training'
                    ? 'Tạo khóa đào tạo'
                    : activeModule === 'pccc'
                    ? 'Thêm thiết bị mới'
                    : 'Tạo CAPA mới'}
                </Button>
              )}
            </div>
          </div>
        </header>

        {/* Sub Navigation */}
        {activeModule !== 'personnel' && activeModule !== 'ppe' && activeModule !== 'env' && activeModule !== 'health' && activeModule !== 'contractor' && activeModule !== 'signing' && activeModule !== 'medsupplies' && activeModule !== 'pccc' && activeModule !== 'policy' && activeModule !== 'contract' && activeModule !== 'legal' && activeModule !== 'inspection_cert' && activeModule !== 'operation_alerts' && activeModule !== 'vault' && !recordingCourse && (
          <nav className="border-b border-border bg-card/50 sticky top-[73px] z-10">
            <div className="container mx-auto px-6">
              <div className="flex gap-1">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                    activeTab === 'dashboard'
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </button>
                <button
                  onClick={switchToNewTab}
                  className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                    activeTab === 'new'
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <ClipboardList className="w-4 h-4" />
                  {activeModule === 'risk'
                    ? 'Đánh giá mới'
                    : activeModule === 'incident'
                    ? 'Báo cáo mới'
                    : activeModule === 'permit'
                    ? 'Tạo giấy phép'
                    : activeModule === 'inspection'
                    ? 'Tạo kế hoạch kiểm tra'
                    : activeModule === 'training'
                    ? 'Tạo khóa đào tạo'
                    : activeModule === 'pccc'
                    ? 'Thêm thiết bị'
                    : activeModule === 'policy'
                    ? 'Thêm giấy phép'
                    : activeModule === 'contract'
                    ? 'Thêm hợp đồng'
                    : activeModule === 'medsupplies'
                    ? 'Thêm vật tư y tế'
                    : activeModule === 'legal'
                    ? 'Thêm văn bản pháp luật'
                    : activeModule === 'inspection_cert'
                    ? 'Thêm hồ sơ kiểm định'
                    : 'Tạo mới'}
                </button>
              </div>
            </div>
          </nav>
        )}

      <main className="container mx-auto px-6 py-8">
        {activeModule === 'risk' && (
          <>
            {activeTab === 'dashboard' && (
              <RiskDashboard
                risks={risks}
                onViewRisk={handleViewRisk}
                incidents={incidents}
                employees={employees}
                onCreateRiskFromIncident={(incidentId, incidentCode) => {
                  setActiveTab('new');
                }}
              />
            )}
            {activeTab === 'new' && <RiskAssessmentForm onSubmit={handleSubmitRisk} />}
          </>
        )}
        {activeModule === 'incident' && (
          <>
            {activeTab === 'dashboard' && (
              <IncidentDashboard incidents={incidents} onViewIncident={handleViewIncident} healthRecords={healthRecords} />
            )}
            {activeTab === 'new' && <IncidentForm onSubmit={handleSubmitIncident} availableHealthRecords={healthRecords.map((h) => ({
              id: h.id,
              employeeCode: h.employeeCode,
              fullName: h.fullName,
              department: h.department,
              position: h.position,
              latestHealthClass: h.latestHealthClass,
            }))} />}
          </>
        )}
        {activeModule === 'capa' && (
          <>
            {activeTab === 'dashboard' && (
              <CAPADashboard capas={capas} onViewCAPA={handleViewCAPA} healthRecords={healthRecords} />
            )}
            {activeTab === 'new' && (
              <CAPAForm
                onSubmit={handleSubmitCAPA}
                availableRisks={risks.map((r) => ({
                  id: r.id,
                  code: r.id,
                  activity: r.activityName,
                  riskScore: r.riskScore,
                }))}
                availableIncidents={incidents.map((i) => ({
                  id: i.id,
                  code: i.incidentCode,
                  description: i.description,
                  severity: i.severity,
                }))}
                healthRecords={healthRecords.map((h) => ({
                  id: h.id,
                  employeeCode: h.employeeCode,
                  fullName: h.fullName,
                  department: h.department,
                  latestHealthClass: h.latestHealthClass,
                }))}
              />
            )}
          </>
        )}
        {activeModule === 'personnel' && (
          <PersonnelDashboard
            employees={employees}
            onViewEmployee={handleViewEmployee}
            onSyncFromHRM={handleSyncFromHRM}
          />
        )}
        {activeModule === 'permit' && (
          <>
            {activeTab === 'dashboard' && (
              <WorkPermitDashboard permits={permits} onViewPermit={handleViewPermit} />
            )}
            {activeTab === 'new' && (
              <WorkPermitForm
                onSubmit={handleSubmitPermit}
                availableEmployees={employees.map((e) => ({
                  id: e.id,
                  code: e.employeeCode,
                  name: e.fullName,
                  position: e.position,
                  requiredTrainings: [],
                  completedTrainings: e.requiredTrainings
                    .filter((t) => t.status === 'completed')
                    .map((t) => t.trainingName),
                }))}
                availableRisks={risks.map((r) => ({
                  id: r.id,
                  code: r.id,
                  activity: r.activityName,
                  riskScore: r.riskScore,
                }))}
              />
            )}
          </>
        )}
        {activeModule === 'inspection' && (
          <>
            {activeTab === 'dashboard' && (
              <SiteInspectionDashboard
                inspections={inspections}
                onViewInspection={handleViewInspection}
                onExecuteInspection={handleExecuteInspection}
              />
            )}
            {activeTab === 'new' && (
              <SiteInspectionPlanForm
                onSubmit={handleSubmitInspectionPlan}
                onCancel={() => setActiveTab('dashboard')}
              />
            )}
          </>
        )}
        {activeModule === 'ppe' && (
          <PPEDashboard />
        )}
        {activeModule === 'env' && (
          <EnvMonitoringDashboard />
        )}
        {activeModule === 'health' && (
          <HealthRecordDashboard
            healthRecords={healthRecords}
            examPlans={examPlans}
            onExamPlansChange={setExamPlans}
          />
        )}
        {activeModule === 'medsupplies' && (
          <>
            {activeTab === 'dashboard' && (
              <MedicalSupplyDashboard />
            )}
            {activeTab === 'new' && (
              <MedicalSupplyForm
                onSave={(supply) => {
                  setMedicalSupplies(prev => [...prev, supply]);
                  setActiveTab('dashboard');
                }}
                onClose={() => setActiveTab('dashboard')}
              />
            )}
          </>
        )}
        {activeModule === 'contractor' && (
          <ContractorDashboard />
        )}
        {activeModule === 'signing' && (
          <SigningWorkflowDashboard />
        )}
        {activeModule === 'pccc' && (
          <PCCCDashboard
            devices={pcccDevices}
            inspections={pcccInspections}
            incidents={pcccIncidents}
            drills={pcccDrills}
            onViewDevice={setSelectedPcccDevice}
            onViewInspection={setSelectedPcccInspection}
            onViewIncident={setSelectedPcccIncident}
            onAddDevice={(device) => setPcccDevices([...pcccDevices, device])}
            onAddInspection={(inspection) => setPcccInspections([...pcccInspections, inspection])}
            onAddIncident={(incident) => setPcccIncidents([...pcccIncidents, incident])}
          />
        )}
        {activeModule === 'policy' && (
          <PolicyDashboard />
        )}
        {activeModule === 'legal' && (
          <>
            {activeTab === 'dashboard' && (
              <LegalDocumentDashboard />
            )}
            {activeTab === 'new' && (
              <LegalDocumentForm
                onSave={(doc) => {
                  setActiveTab('dashboard');
                }}
                onClose={() => setActiveTab('dashboard')}
              />
            )}
          </>
        )}
        {activeModule === 'inspection_cert' && (
          <InspectionCertificateDashboard />
        )}
        {activeModule === 'operation_alerts' && (
          <OperationAlertDashboard />
        )}
        {activeModule === 'contract' && (
          <HSSEContractDashboard />
        )}
        {activeModule === 'vault' && (
          <VaultDashboard
            vaults={vaults}
            devices={vaultDevices}
            alerts={vaultAlerts}
            activities={vaultActivities}
            assets={vaultAssets}
            onViewVault={handleViewVault}
            onAcknowledgeAlert={handleAcknowledgeAlert}
            onResolveAlert={handleResolveAlert}
          />
        )}
        {activeModule === 'training' && (
          <>
            {recordingCourse ? (
              <TrainingResultEntry
                course={recordingCourse}
                onSubmit={(updatedCourse) => {
                  setTrainingCourses((prev) =>
                    prev.map((c) => (c.id === updatedCourse.id ? updatedCourse : c))
                  );
                }}
                onCancel={() => {
                  setRecordingCourse(null);
                  setActiveTab('dashboard');
                }}
              />
            ) : activeTab === 'new' ? (
              <TrainingCourseForm
                onSubmit={(course) => {
                  setTrainingCourses((prev) => [...prev, course]);
                  setActiveTab('dashboard');
                }}
                onCancel={() => setActiveTab('dashboard')}
              />
            ) : (
              <TrainingDashboard
                onCreateCourse={switchToNewTab}
                onRecordResult={(course) => {
                  setRecordingCourse(course);
                  setActiveTab('dashboard');
                }}
              />
            )}
          </>
        )}
      </main>

      {/* Modals */}
      {selectedRisk && (
        <RiskDetailView
          risk={selectedRisk}
          onClose={() => setSelectedRisk(null)}
          onApprove={handleApprove}
          onReject={handleReject}
          onCreateCAPA={handleCreateCAPAFromRisk}
        />
      )}

      {selectedIncident && (
        <IncidentDetailView
          incident={selectedIncident}
          onClose={() => setSelectedIncident(null)}
          onUpdateStatus={handleUpdateIncidentStatus}
          onSaveRCA={handleSaveRCA}
          onCreateCAPA={handleCreateCAPAFromIncident}
          onTransferToHealth={handleTransferToHealth}
          healthRecords={healthRecords}
          onClassify={handleClassifyInjury}
        />
      )}

      {selectedCAPA && (
        <CAPADetailView
          capa={selectedCAPA}
          onClose={() => setSelectedCAPA(null)}
          onUpdateProgress={handleUpdateCAPAProgress}
          onVerify={handleVerifyCAPA}
          onReduceRisk={handleReduceRisk}
          linkedRisk={
            selectedCAPA.linkedRiskId
              ? risks
                  .filter((r) => r.id === selectedCAPA.linkedRiskId)
                  .map((r) => ({
                    id: r.id,
                    code: r.id,
                    activity: r.activityName,
                    likelihood: r.likelihood,
                    severity: r.severity,
                    riskScore: r.riskScore,
                  }))[0]
              : undefined
          }
          linkedHealthRecord={
            selectedCAPA.linkedHealthRecordId
              ? healthRecords.find((h) => h.id === selectedCAPA.linkedHealthRecordId)
              : undefined
          }
        />
      )}

      {selectedEmployee && (
        <PersonnelDetailView
          employee={selectedEmployee}
          onClose={() => setSelectedEmployee(null)}
        />
      )}

      {selectedPermit && (
        <WorkPermitDetailView
          permit={selectedPermit}
          onClose={() => setSelectedPermit(null)}
          onApprove={handleApprovePermit}
          onReject={handleRejectPermit}
          onClosePermit={handleClosePermit}
          onUpdatePermit={handleUpdatePermit}
        />
      )}

      {selectedInspection && (
        <SiteInspectionDetailView
          inspection={selectedInspection}
          onClose={() => setSelectedInspection(null)}
          onApprove={handleApproveInspection}
          onReject={handleRejectInspection}
          onExecute={(inspection) => {
            setSelectedInspection(null);
            setExecutingInspection(inspection);
          }}
        />
      )}

      {executingInspection && (
        <div className="fixed inset-0 bg-background overflow-y-auto z-50">
          <div className="container mx-auto px-6 py-8">
            <SiteInspectionExecutionForm
              plan={executingInspection}
              onComplete={handleCompleteExecution}
              onCancel={() => setExecutingInspection(null)}
            />
          </div>
        </div>
      )}

      {selectedPccDevice && (
        <PCCCDeviceDetail
          device={selectedPccDevice}
          onClose={() => setSelectedPcccDevice(null)}
          onMaintenance={(device) => console.log('Maintenance for', device.code)}
        />
      )}

      {selectedPcccInspection && (
        <PCCCInspectionDetail
          inspection={selectedPcccInspection}
          onClose={() => setSelectedPcccInspection(null)}
        />
      )}

      {selectedPcccIncident && (
        <PCCCIncidentDetail
          incident={selectedPcccIncident}
          onClose={() => setSelectedPcccIncident(null)}
          onCreateCAPA={(incident) => console.log('Create CAPA from', incident.code)}
        />
      )}
    </div>
    </div>
  );
}