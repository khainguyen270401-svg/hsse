import { WorkPermit, WorkPermitStatus, PERMIT_STATUS_LABELS } from './WorkPermitTypes';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import {
  CheckCircle, Clock, XCircle, Lock, AlertTriangle,
  FileText, Users, Shield, Smartphone, Building2,
  Wrench, GitMerge, ArrowRight,
} from 'lucide-react';

interface WorkPermitApprovalFlowProps {
  permit: WorkPermit;
}

type StepStatus = 'done' | 'active' | 'pending' | 'rejected';

interface FlowStep {
  id: string;
  label: string;
  sublabel?: string;
  status: StepStatus;
  timestamp?: string;
  actor?: string;
  phase: 1 | 2 | 3;
  notes?: string;
}

const PHASE_LABELS = {
  1: { label: 'Giai đoạn 1: Phê duyệt chủ trương', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
  2: { label: 'Giai đoạn 2: Triển khai & Xác nhận hiện trường', color: 'text-teal-700', bg: 'bg-teal-50 border-teal-200' },
  3: { label: 'Giai đoạn 3: Đóng giấy phép', color: 'text-gray-700', bg: 'bg-gray-50 border-gray-200' },
};

function stepStatusStyle(status: StepStatus) {
  switch (status) {
    case 'done':     return { ring: 'bg-green-100 border-2 border-green-500', icon: CheckCircle, iconColor: 'text-green-600' };
    case 'active':   return { ring: 'bg-blue-100 border-2 border-blue-500 animate-pulse', icon: Clock, iconColor: 'text-blue-600' };
    case 'rejected': return { ring: 'bg-red-100 border-2 border-red-500', icon: XCircle, iconColor: 'text-red-600' };
    default:         return { ring: 'bg-gray-50 border-2 border-gray-300', icon: Lock, iconColor: 'text-gray-400' };
  }
}

function buildFlowSteps(permit: WorkPermit): FlowStep[] {
  const s = permit.status;

  const orderedStatuses: WorkPermitStatus[] = ['draft', 'pending-approval', 'approved', 'field-setup', 'field-ready', 'active', 'pending-close', 'closed'];
  const currentIdx = orderedStatuses.indexOf(s);

  const past = (target: WorkPermitStatus) => {
    const idx = orderedStatuses.indexOf(target);
    if (s === 'rejected') return idx === 0 || idx === 1;
    return idx < currentIdx;
  };
  const at = (target: WorkPermitStatus) => s === target;
  const stepStatus = (target: WorkPermitStatus): StepStatus => {
    if (s === 'rejected' && target === 'pending-approval') return 'rejected';
    if (past(target)) return 'done';
    if (at(target)) return 'active';
    return 'pending';
  };

  const fc = permit.fieldConfirmation;

  return [
    // Phase 1 steps
    {
      id: 'draft',
      label: 'Lập GPLV',
      sublabel: permit.issuerType === 'contractor' ? `Nhà thầu: ${permit.contractorName || ''}` : 'Nội bộ',
      status: stepStatus('draft') === 'active' ? 'done' : (past('draft') ? 'done' : (at('draft') ? 'active' : 'pending')),
      timestamp: permit.preparedDate,
      actor: permit.preparedBy,
      phase: 1,
    },
    {
      id: 'pending-approval',
      label: 'Trình phê duyệt chủ trương',
      sublabel: 'Xem xét song song: ĐGRR + NLĐ + JSA',
      status: stepStatus('pending-approval'),
      timestamp: permit.reviewedDate,
      actor: permit.reviewedBy,
      phase: 1,
      notes: s === 'rejected' ? permit.rejectionReason : undefined,
    },
    {
      id: 'approved',
      label: 'Phê duyệt chủ trương',
      sublabel: permit.issuerType === 'contractor' ? 'Cấp ký: HSSE Manager' : 'Cấp ký: Trưởng bộ phận / HSSE',
      status: stepStatus('approved'),
      timestamp: permit.approvedDate,
      actor: permit.approvedBy,
      phase: 1,
    },
    // Phase 2 steps
    {
      id: 'field-setup',
      label: 'Xác nhận tại hiện trường (BM.12)',
      sublabel: 'Kiểm tra điều kiện + NLĐ xác nhận',
      status: stepStatus('field-setup'),
      timestamp: fc?.bm12CompletedAt,
      actor: fc?.bm12CompletedBy,
      phase: 2,
    },
    {
      id: 'field-ready',
      label: 'Giám sát xác nhận đủ điều kiện',
      sublabel: 'Supervisor kiểm tra trực tiếp tại hiện trường',
      status: stepStatus('field-ready'),
      timestamp: fc?.preWorkSupervisorCheck?.checkedAt,
      actor: fc?.preWorkSupervisorCheck?.supervisorName,
      phase: 2,
    },
    {
      id: 'active',
      label: 'Tiến hành thi công',
      status: stepStatus('active'),
      phase: 2,
    },
    {
      id: 'pending-close',
      label: 'Giám sát xác nhận đóng phiếu',
      sublabel: 'Supervisor kiểm tra kết thúc công việc',
      status: stepStatus('pending-close'),
      timestamp: fc?.closeSupervisorCheck?.checkedAt,
      actor: fc?.closeSupervisorCheck?.supervisorName,
      phase: 3,
    },
    {
      id: 'closed',
      label: 'Đóng GPLV',
      sublabel: fc?.fieldMinutesAttached ? 'Đã đính kèm BB hiện trường' : 'Chưa đính kèm BB hiện trường',
      status: stepStatus('closed'),
      timestamp: permit.closedDate,
      actor: permit.closedBy,
      phase: 3,
    },
  ];
}

function ParallelRequirementsCard({ permit }: { permit: WorkPermit }) {
  const req = permit.approvalRequirements;
  const items = [
    { label: 'Liên kết đánh giá rủi ro (HIRA/JSA)', done: req.riskAssessmentLinked, icon: Shield },
    { label: 'Danh sách người lao động', done: req.workerListConfirmed, icon: Users },
    { label: 'Đính kèm JSA (Job Safety Analysis)', done: req.jsaAttached, icon: FileText },
    { label: 'Biện pháp an toàn đã khai báo', done: req.safetyMeasuresDefined, icon: Shield },
    { label: 'Đã chỉ định BHLĐ (PPE)', done: req.ppeSpecified, icon: Shield },
    ...(permit.issuerType === 'contractor'
      ? [{ label: 'Hồ sơ nhà thầu đính kèm', done: req.contractorDocsAttached ?? false, icon: Building2 }]
      : []),
  ];
  const allDone = items.every((i) => i.done);

  return (
    <Card className="p-4 mt-3">
      <div className="flex items-center gap-2 mb-3">
        <GitMerge className="w-4 h-4 text-blue-600" />
        <p className="text-sm text-blue-900">Kiểm tra song song — tất cả phải đạt để được phê duyệt</p>
        {allDone ? (
          <Badge className="ml-auto bg-green-100 text-green-800 text-xs">Đủ điều kiện</Badge>
        ) : (
          <Badge className="ml-auto bg-red-100 text-red-800 text-xs">Chưa đủ điều kiện</Badge>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {items.map((item, idx) => (
          <div key={idx} className={`flex items-center gap-2 p-2 rounded-md ${item.done ? 'bg-green-50' : 'bg-red-50'}`}>
            {item.done
              ? <CheckCircle className="w-4 h-4 text-green-600 shrink-0" />
              : <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />}
            <span className={`text-xs ${item.done ? 'text-green-800' : 'text-red-700'}`}>{item.label}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function SourceBadge({ permit }: { permit: WorkPermit }) {
  if (permit.sourceType === 'cmms') {
    return (
      <div className="flex items-center gap-2 p-3 bg-purple-50 border border-purple-200 rounded-lg mb-4">
        <Wrench className="w-4 h-4 text-purple-600" />
        <div>
          <span className="text-xs text-purple-700">Phát sinh từ CMMS</span>
          <span className="text-sm text-purple-900 ml-2">WO: {permit.cmmsWorkOrderCode}</span>
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2 p-3 bg-gray-50 border border-border rounded-lg mb-4">
      <FileText className="w-4 h-4 text-gray-500" />
      <span className="text-xs text-gray-600">Phát sinh thủ công — công việc thuộc danh mục phải lập GPLV</span>
    </div>
  );
}

export function WorkPermitApprovalFlow({ permit }: WorkPermitApprovalFlowProps) {
  const steps = buildFlowSteps(permit);

  const phases = [1, 2, 3] as const;

  return (
    <div className="space-y-4">
      <SourceBadge permit={permit} />

      {/* Issuer type indicator */}
      <div className="flex items-center gap-3 p-3 border border-border rounded-lg">
        {permit.issuerType === 'contractor' ? (
          <>
            <Building2 className="w-5 h-5 text-orange-500" />
            <div>
              <span className="text-sm text-orange-800">Nhà thầu: {permit.contractorName}</span>
              <span className="text-xs text-orange-600 ml-2">({permit.contractorCode})</span>
              <p className="text-xs text-muted-foreground mt-0.5">Cấp ký: HSSE Manager — Yêu cầu hồ sơ năng lực nhà thầu</p>
            </div>
          </>
        ) : (
          <>
            <Users className="w-5 h-5 text-blue-500" />
            <div>
              <span className="text-sm text-blue-800">Nội bộ</span>
              <p className="text-xs text-muted-foreground mt-0.5">Cấp ký: Trưởng bộ phận / Quản lý HSSE</p>
            </div>
          </>
        )}
        <div className="ml-auto flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-teal-500" />
          <span className="text-xs text-teal-700">Xác nhận hiện trường qua ứng dụng di động</span>
        </div>
      </div>

      {phases.map((phase) => {
        const phaseSteps = steps.filter((s) => s.phase === phase);
        const phaseInfo = PHASE_LABELS[phase];
        const phaseHasActive = phaseSteps.some((s) => s.status === 'active');
        const phaseAllDone = phaseSteps.every((s) => s.status === 'done');
        const phaseRejected = phaseSteps.some((s) => s.status === 'rejected');

        return (
          <div key={phase} className={`border rounded-lg p-4 ${phaseInfo.bg}`}>
            <div className="flex items-center gap-2 mb-4">
              <span className={`text-sm ${phaseInfo.color}`}>{phaseInfo.label}</span>
              <div className="ml-auto">
                {phaseAllDone && <Badge className="bg-green-100 text-green-800 text-xs">Hoàn thành</Badge>}
                {phaseHasActive && <Badge className="bg-blue-100 text-blue-800 text-xs">Đang xử lý</Badge>}
                {phaseRejected && <Badge className="bg-red-100 text-red-800 text-xs">Bị từ chối</Badge>}
              </div>
            </div>

            <div className="space-y-0">
              {phaseSteps.map((step, idx) => {
                const style = stepStatusStyle(step.status);
                const Icon = style.icon;
                const isLast = idx === phaseSteps.length - 1;

                return (
                  <div key={step.id}>
                    <div className="flex items-start gap-3">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${style.ring}`}>
                        <Icon className={`w-4 h-4 ${style.iconColor}`} />
                      </div>
                      <div className="flex-1 pb-2">
                        <p className="text-sm">{step.label}</p>
                        {step.sublabel && (
                          <p className="text-xs text-muted-foreground mt-0.5">{step.sublabel}</p>
                        )}
                        {step.actor && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {step.actor}
                            {step.timestamp && ` — ${new Date(step.timestamp).toLocaleString('vi-VN')}`}
                          </p>
                        )}
                        {step.notes && (
                          <p className="text-xs text-red-600 mt-1 bg-red-50 px-2 py-1 rounded">{step.notes}</p>
                        )}
                        {/* Parallel check card for pending-approval step */}
                        {step.id === 'pending-approval' && (
                          <ParallelRequirementsCard permit={permit} />
                        )}
                      </div>
                    </div>
                    {!isLast && (
                      <div className="ml-4 w-0.5 h-6 bg-border mb-0"></div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Overall status */}
      <Card className="p-4 bg-muted/30">
        <div className="flex items-center gap-3">
          <ArrowRight className="w-5 h-5 text-muted-foreground" />
          <div>
            <p className="text-sm">Trạng thái hiện tại</p>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-xs px-2 py-0.5 rounded ${PERMIT_STATUS_LABELS[permit.status].color}`}>
                {PERMIT_STATUS_LABELS[permit.status].label}
              </span>
              <span className="text-xs text-muted-foreground">
                Giai đoạn {PERMIT_STATUS_LABELS[permit.status].phase}
              </span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
