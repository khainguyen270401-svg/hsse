import { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Textarea } from './ui/textarea';
import {
  X,
  MapPin,
  Calendar,
  User,
  Users,
  FileText,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  CheckSquare,
  PlayCircle,
  ThumbsUp,
  ThumbsDown,
  ClipboardList,
  Minus,
  Flag,
  TrendingUp,
} from 'lucide-react';
import {
  InspectionPlan,
  InspectionStatus,
  INSPECTION_STATUS_LABELS,
  INSPECTION_STATUS_COLORS,
  INSPECTION_THEME_LABELS,
  INSPECTION_TYPE_LABELS,
  CHECKLIST_RESULT_LABELS,
  CHECKLIST_RESULT_COLORS,
  FINDING_SEVERITY_LABELS,
  FINDING_SEVERITY_COLORS,
} from './SiteInspectionTypes';

interface SiteInspectionDetailViewProps {
  inspection: InspectionPlan;
  onClose: () => void;
  onApprove: (id: string, comments: string) => void;
  onReject: (id: string, reason: string) => void;
  onExecute: (inspection: InspectionPlan) => void;
}

const WORKFLOW_STEPS: { status: InspectionStatus; label: string; icon: React.ReactNode }[] = [
  { status: 'draft', label: 'Nháp', icon: <FileText className="w-4 h-4" /> },
  { status: 'pending-approval', label: 'Chờ duyệt', icon: <Clock className="w-4 h-4" /> },
  { status: 'approved', label: 'Đã duyệt', icon: <CheckCircle2 className="w-4 h-4" /> },
  { status: 'in-progress', label: 'Đang TH', icon: <PlayCircle className="w-4 h-4" /> },
  { status: 'completed', label: 'Hoàn thành', icon: <CheckSquare className="w-4 h-4" /> },
];

const STATUS_ORDER: InspectionStatus[] = [
  'draft',
  'pending-approval',
  'approved',
  'in-progress',
  'completed',
];

export function SiteInspectionDetailView({
  inspection,
  onClose,
  onApprove,
  onReject,
  onExecute,
}: SiteInspectionDetailViewProps) {
  const [approvalComments, setApprovalComments] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'checklist' | 'findings'>('overview');

  const currentStatusIndex = STATUS_ORDER.indexOf(
    inspection.status === 'cancelled' ? 'draft' : inspection.status
  );

  const result = inspection.result;

  const getResultIcon = (result: string | undefined) => {
    if (result === 'compliant') return <CheckCircle2 className="w-4 h-4 text-green-500" />;
    if (result === 'non-compliant') return <XCircle className="w-4 h-4 text-red-500" />;
    if (result === 'hazard') return <AlertTriangle className="w-4 h-4 text-orange-500" />;
    return <Minus className="w-4 h-4 text-gray-400" />;
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 overflow-y-auto p-4">
      <div className="bg-background rounded-xl shadow-2xl w-full max-w-3xl my-4">
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-border">
          <div className="flex-1 min-w-0 pr-4">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-primary text-sm">{inspection.planCode}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs ${
                  INSPECTION_STATUS_COLORS[inspection.status]
                }`}
              >
                {INSPECTION_STATUS_LABELS[inspection.status]}
              </span>
            </div>
            <h2 className="text-foreground">{inspection.title}</h2>
            <div className="flex items-center gap-4 mt-1.5 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {inspection.area}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> {inspection.scheduledDate}
              </span>
            </div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Workflow Status */}
        <div className="px-6 py-4 border-b border-border bg-muted/20">
          <div className="flex items-center gap-0">
            {WORKFLOW_STEPS.map((step, idx) => {
              const isCompleted = idx < currentStatusIndex;
              const isCurrent = idx === currentStatusIndex;
              return (
                <div key={step.status} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                        isCompleted
                          ? 'bg-green-500 text-white'
                          : isCurrent
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {step.icon}
                    </div>
                    <span
                      className={`text-xs mt-1 ${
                        isCurrent ? 'text-primary' : 'text-muted-foreground'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                  {idx < WORKFLOW_STEPS.length - 1 && (
                    <div
                      className={`flex-1 h-0.5 mt-[-10px] mx-1 ${
                        idx < currentStatusIndex ? 'bg-green-500' : 'bg-muted'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Compliance Result Banner (if completed) */}
        {result && (
          <div
            className={`mx-6 mt-4 rounded-lg p-4 flex items-center justify-between ${
              result.complianceRate >= 85
                ? 'bg-green-50 border border-green-200'
                : result.complianceRate >= 70
                ? 'bg-yellow-50 border border-yellow-200'
                : 'bg-red-50 border border-red-200'
            }`}
          >
            <div className="flex items-center gap-3">
              <TrendingUp
                className={`w-6 h-6 ${
                  result.complianceRate >= 85
                    ? 'text-green-600'
                    : result.complianceRate >= 70
                    ? 'text-yellow-600'
                    : 'text-red-600'
                }`}
              />
              <div>
                <p
                  className={`text-sm ${
                    result.complianceRate >= 85
                      ? 'text-green-700'
                      : result.complianceRate >= 70
                      ? 'text-yellow-700'
                      : 'text-red-700'
                  }`}
                >
                  Tỷ lệ tuân thủ:{' '}
                  <span className="text-lg">{result.complianceRate}%</span>
                </p>
                <p
                  className={`text-xs mt-0.5 ${
                    result.complianceRate >= 85
                      ? 'text-green-600'
                      : result.complianceRate >= 70
                      ? 'text-yellow-600'
                      : 'text-red-600'
                  }`}
                >
                  {result.compliantItems} phù hợp / {result.nonCompliantItems} không phù hợp /{' '}
                  {result.hazardItems} nguy cơ / {result.naItems} N/A
                </p>
              </div>
            </div>
            <div className="text-right text-xs text-muted-foreground">
              <p>Thực hiện: {result.executionDate}</p>
              <p>
                {result.startTime} – {result.endTime}
              </p>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex border-b border-border px-6 mt-4">
          {[
            { key: 'overview', label: 'Tổng quan' },
            ...(result
              ? [
                  { key: 'checklist', label: `Checklist (${result.totalItems})` },
                  {
                    key: 'findings',
                    label: `Phát hiện (${result.findings.length})`,
                  },
                ]
              : []),
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`px-4 py-3 text-sm border-b-2 transition-colors ${
                activeTab === tab.key
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-6 space-y-4 max-h-[50vh] overflow-y-auto">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <p className="text-muted-foreground">Loại hình</p>
                  <p className="text-foreground">
                    {INSPECTION_TYPE_LABELS[inspection.inspectionType]} —{' '}
                    {INSPECTION_THEME_LABELS[inspection.theme]}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">Khu vực / Địa điểm</p>
                  <p className="text-foreground">
                    {inspection.area}
                    {inspection.location ? ` • ${inspection.location}` : ''}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground flex items-center gap-1">
                    <User className="w-3.5 h-3.5" /> Trưởng đoàn
                  </p>
                  <p className="text-foreground">{inspection.leadInspector}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> Đoàn kiểm tra
                  </p>
                  <p className="text-foreground">
                    {inspection.inspectionTeam.length > 0
                      ? inspection.inspectionTeam.join(', ')
                      : '—'}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground flex items-center gap-1">
                    <ClipboardList className="w-3.5 h-3.5" /> Checklist
                  </p>
                  <p className="text-foreground">{inspection.checklistTemplateName}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">Người tạo</p>
                  <p className="text-foreground">
                    {inspection.createdBy} — {inspection.createdDate}
                  </p>
                </div>
              </div>

              {inspection.objectives && (
                <div className="mt-2 p-3 bg-muted/30 rounded-lg text-sm">
                  <p className="text-muted-foreground mb-1">Mục tiêu kiểm tra:</p>
                  <p className="text-foreground">{inspection.objectives}</p>
                </div>
              )}

              {inspection.notes && (
                <div className="mt-2 p-3 bg-muted/30 rounded-lg text-sm">
                  <p className="text-muted-foreground mb-1">Ghi chú:</p>
                  <p className="text-foreground">{inspection.notes}</p>
                </div>
              )}

              {/* Approval Info */}
              {inspection.status === 'approved' && inspection.approvedBy && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm">
                  <p className="text-green-700 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Đã được phê duyệt bởi <strong>{inspection.approvedBy}</strong> vào{' '}
                    {inspection.approvedDate}
                  </p>
                  {inspection.approvalComments && (
                    <p className="text-green-600 mt-1 ml-5.5">{inspection.approvalComments}</p>
                  )}
                </div>
              )}

              {inspection.status === 'cancelled' && inspection.rejectedBy && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm">
                  <p className="text-red-700 flex items-center gap-1.5">
                    <XCircle className="w-4 h-4" />
                    Bị từ chối bởi <strong>{inspection.rejectedBy}</strong> vào{' '}
                    {inspection.rejectedDate}
                  </p>
                  {inspection.rejectionReason && (
                    <p className="text-red-600 mt-1">Lý do: {inspection.rejectionReason}</p>
                  )}
                </div>
              )}

              {/* Result conclusion */}
              {result && (
                <>
                  <div className="p-3 bg-muted/30 rounded-lg text-sm">
                    <p className="text-muted-foreground mb-1">Kết luận tổng hợp:</p>
                    <p className="text-foreground">{result.overallConclusion}</p>
                  </div>
                  {result.recommendation && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm">
                      <p className="text-blue-700 mb-1">Kiến nghị & Đề xuất:</p>
                      <p className="text-blue-600">{result.recommendation}</p>
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {/* Checklist Tab */}
          {activeTab === 'checklist' && result && (
            <div className="space-y-4">
              {[...new Set(result.checklist.map((i) => i.category))].map((category) => (
                <div key={category}>
                  <h4 className="text-sm text-muted-foreground mb-2">{category}</h4>
                  <div className="space-y-2">
                    {result.checklist
                      .filter((i) => i.category === category)
                      .map((item, idx) => (
                        <div
                          key={item.id}
                          className={`flex items-start gap-3 p-3 rounded-lg border ${
                            item.result
                              ? CHECKLIST_RESULT_COLORS[item.result]
                              : 'border-border bg-muted/20'
                          }`}
                        >
                          <span className="text-xs text-muted-foreground mt-0.5 w-5 flex-shrink-0 text-right">
                            {idx + 1}.
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm">{item.requirement}</p>
                            {item.notes && (
                              <p className="text-xs mt-1 opacity-80">Ghi chú: {item.notes}</p>
                            )}
                            {item.evidenceDescription && (
                              <p className="text-xs mt-0.5 opacity-70">
                                Bằng chứng: {item.evidenceDescription}
                              </p>
                            )}
                            {item.capaCreated && (
                              <span className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 bg-orange-100 text-orange-700 rounded text-xs">
                                <Flag className="w-2.5 h-2.5" /> CAPA đã tạo
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            {getResultIcon(item.result)}
                            <span className="text-xs">
                              {item.result ? CHECKLIST_RESULT_LABELS[item.result] : '—'}
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Findings Tab */}
          {activeTab === 'findings' && result && (
            <div className="space-y-3">
              {result.findings.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">
                  <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-green-500 opacity-60" />
                  <p>Không có phát hiện nào — Tuân thủ hoàn toàn!</p>
                </div>
              ) : (
                result.findings.map((finding, idx) => (
                  <Card key={finding.id} className="p-4">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">#{idx + 1}</span>
                        {finding.classification === 'hazard' ? (
                          <AlertTriangle className="w-4 h-4 text-orange-500" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-500" />
                        )}
                        <span className="text-sm text-foreground">{finding.category}</span>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs ${
                            FINDING_SEVERITY_COLORS[finding.severity]
                          }`}
                        >
                          {FINDING_SEVERITY_LABELS[finding.severity]}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs ${
                            finding.classification === 'hazard'
                              ? 'bg-orange-100 text-orange-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {finding.classification === 'hazard' ? 'Nguy cơ' : 'Không phù hợp'}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-foreground mb-1">{finding.description}</p>
                    {finding.evidenceDescription && (
                      <p className="text-xs text-muted-foreground">
                        Bằng chứng: {finding.evidenceDescription}
                      </p>
                    )}
                    {finding.recommendedAction && (
                      <p className="text-xs text-blue-600 mt-1">
                        Đề xuất: {finding.recommendedAction}
                      </p>
                    )}
                    {finding.capaCreated && finding.capaId && (
                      <div className="mt-2 pt-2 border-t border-border/50">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-orange-100 text-orange-700 rounded text-xs">
                          <Flag className="w-3 h-3" /> CAPA: {finding.capaId}
                        </span>
                      </div>
                    )}
                  </Card>
                ))
              )}
            </div>
          )}
        </div>

        {/* Action Footer */}
        <div className="p-6 border-t border-border">
          {inspection.status === 'pending-approval' && (
            <div className="space-y-3">
              {!showRejectForm ? (
                <>
                  <div className="space-y-1">
                    <label className="text-sm text-muted-foreground">
                      Ý kiến phê duyệt (tuỳ chọn)
                    </label>
                    <Textarea
                      placeholder="Nhận xét, yêu cầu bổ sung trước khi phê duyệt..."
                      value={approvalComments}
                      onChange={(e) => setApprovalComments(e.target.value)}
                      rows={2}
                    />
                  </div>
                  <div className="flex justify-between">
                    <Button
                      variant="outline"
                      onClick={() => setShowRejectForm(true)}
                      className="text-red-600 border-red-300 hover:bg-red-50 gap-2"
                    >
                      <ThumbsDown className="w-4 h-4" />
                      Từ chối
                    </Button>
                    <Button
                      onClick={() => onApprove(inspection.id, approvalComments)}
                      className="gap-2 bg-green-600 hover:bg-green-700"
                    >
                      <ThumbsUp className="w-4 h-4" />
                      Phê duyệt Kế hoạch
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-1">
                    <label className="text-sm text-muted-foreground">
                      Lý do từ chối <span className="text-red-500">*</span>
                    </label>
                    <Textarea
                      placeholder="Nêu rõ lý do từ chối để người lập kế hoạch chỉnh sửa..."
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      rows={2}
                    />
                  </div>
                  <div className="flex justify-between">
                    <Button variant="outline" onClick={() => setShowRejectForm(false)}>
                      Hủy
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => onReject(inspection.id, rejectionReason)}
                      disabled={!rejectionReason}
                    >
                      Xác nhận Từ chối
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}

          {inspection.status === 'approved' && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Kế hoạch đã được phê duyệt. Bấm nút để bắt đầu thực hiện kiểm tra.
              </p>
              <Button onClick={() => onExecute(inspection)} className="gap-2">
                <PlayCircle className="w-4 h-4" />
                Bắt đầu Kiểm tra Hiện trường
              </Button>
            </div>
          )}

          {(inspection.status === 'completed' ||
            inspection.status === 'in-progress' ||
            inspection.status === 'draft' ||
            inspection.status === 'cancelled') && (
            <div className="flex justify-end">
              <Button variant="outline" onClick={onClose}>
                Đóng
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
