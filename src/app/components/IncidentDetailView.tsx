import { useState } from 'react';
import { Incident } from './IncidentForm';
import { RootCauseAnalysis, RCAData } from './RootCauseAnalysis';
import { InvestigationWorkflow, InvestigationData } from './InvestigationWorkflow';
import { NearmissWorkflow, NearmissWorkflowData } from './NearmissWorkflow';
import { HealthClassificationTab } from './HealthClassificationTab';
import type { HealthRecord, InjurySeverityLevel } from './HealthRecordTypes';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { X, FileText, Users, Search, CheckCircle, XCircle, ListTodo, AlertTriangle, HeartPulse } from 'lucide-react';

interface IncidentDetailViewProps {
  incident: Incident;
  onClose: () => void;
  onUpdateStatus?: (id: string, status: Incident['status']) => void;
  onSaveRCA?: (id: string, data: RCAData) => void;
  onCreateCAPA?: (incidentId: string) => void;
  onSaveInvestigation?: (id: string, data: InvestigationData) => void;
  onSaveNearmissWorkflow?: (id: string, data: NearmissWorkflowData) => void;
  onTransferToHealth?: (incidentId: string) => void;
  healthRecords?: HealthRecord[];
  onClassify?: (injuryId: string, classification: {
    injurySeverityLevel: InjurySeverityLevel;
    classifiedBy: string;
    medicalNotes?: string;
  }) => void;
}

export function IncidentDetailView({
  incident,
  onClose,
  onUpdateStatus,
  onSaveRCA,
  onCreateCAPA,
  onSaveInvestigation,
  onSaveNearmissWorkflow,
  onTransferToHealth,
  healthRecords = [],
  onClassify,
}: IncidentDetailViewProps) {
  const [activeTab, setActiveTab] = useState<'details' | 'investigation' | 'workflow' | 'health'>('details');

  const getSeverityBadge = (severity: Incident['severity']) => {
    const severityMap = {
      minor: { label: 'Nhẹ', color: 'bg-green-100 text-green-800' },
      moderate: { label: 'Trung bình', color: 'bg-yellow-100 text-yellow-800' },
      serious: { label: 'Nghiêm trọng', color: 'bg-orange-100 text-orange-800' },
      critical: { label: 'Rất nghiêm trọng', color: 'bg-red-100 text-red-800' },
      fatal: { label: 'Tử vong', color: 'bg-red-600 text-white' },
    };
    return severityMap[severity];
  };

  const getTypeBadge = (type: Incident['incidentType']) => {
    const typeMap = {
      accident: { label: 'Tai nạn lao động', variant: 'destructive' as const },
      'near-miss': { label: 'Near-miss', variant: 'secondary' as const },
      'unsafe-act': { label: 'Hành vi không an toàn', variant: 'outline' as const },
      'unsafe-condition': { label: 'Điều kiện không an toàn', variant: 'outline' as const },
      incident: { label: 'Sự cố', variant: 'default' as const },
    };
    return typeMap[type];
  };

  const getStatusInfo = (status: Incident['status']) => {
    const statusMap = {
      new: { label: 'Mới', color: 'bg-blue-100 text-blue-800', icon: FileText },
      investigating: { label: 'Đang điều tra', color: 'bg-yellow-100 text-yellow-800', icon: Search },
      closed: { label: 'Đã đóng', color: 'bg-gray-100 text-gray-800', icon: CheckCircle },
    };
    return statusMap[status];
  };

  const handleStartInvestigation = () => {
    onUpdateStatus?.(incident.id, 'investigating');
    setActiveTab('investigation');
  };

  const handleCloseIncident = () => {
    onUpdateStatus?.(incident.id, 'closed');
  };

  const handleSaveRCA = (data: RCAData) => {
    onSaveRCA?.(incident.id, data);
  };

  const handleSaveInvestigation = (data: InvestigationData) => {
    onSaveInvestigation?.(incident.id, data);
  };

  const handleSaveNearmissWorkflow = (data: NearmissWorkflowData) => {
    onSaveNearmissWorkflow?.(incident.id, data);
  };

  const handleTransferToHealth = () => {
    onTransferToHealth?.(incident.incidentCode);
  };

  const handleClassify = (injuryId: string, classification: {
    injurySeverityLevel: InjurySeverityLevel;
    classifiedBy: string;
    medicalNotes?: string;
  }) => {
    onClassify?.(injuryId, classification);
  };

  const getScopeLabel = (scope: Incident['scope']) => {
    return scope === 'internal' ? 'Nội bộ' : 'Nhà thầu';
  };

  const getCategoryLabel = (category: Incident['category']) => {
    const map = {
      environment: 'Môi trường',
      fire_safety: 'PCCC',
      occupational_safety: 'An toàn lao động',
      security: 'An ninh',
      other: 'Khác',
    };
    return map[category];
  };

  const severity = getSeverityBadge(incident.severity);
  const type = getTypeBadge(incident.incidentType);
  const status = getStatusInfo(incident.status);
  const StatusIcon = status.icon;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-background rounded-lg shadow-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-background border-b border-border p-6 flex items-center justify-between z-10">
          <div className="flex items-center gap-4">
            <h2>Chi tiết sự cố</h2>
            <div className="flex items-center gap-2">
              <StatusIcon className="w-5 h-5" />
              <span className={`px-3 py-1 rounded ${status.color}`}>
                {status.label}
              </span>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="border-b border-border bg-card">
          <div className="flex gap-1 px-6">
            <button
              onClick={() => setActiveTab('details')}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                activeTab === 'details'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <FileText className="w-4 h-4" />
              Thông tin sự cố
            </button>
            <button
              onClick={() => setActiveTab('workflow')}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                activeTab === 'workflow'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <Users className="w-4 h-4" />
              Workflow Điều tra
            </button>
            <button
              onClick={() => setActiveTab('investigation')}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                activeTab === 'investigation'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <Search className="w-4 h-4" />
              RCA
            </button>
            {incident.incidentType === 'accident' && (
              <button
                onClick={() => setActiveTab('health')}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                  activeTab === 'health'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <HeartPulse className="w-4 h-4" />
                Phân loại sức khỏe
              </button>
            )}
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'details' && (
            <div className="space-y-6">
              <Card className="p-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Mã sự cố</p>
                    <p className="text-primary">{incident.incidentCode}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Phạm vi</p>
                    <Badge variant={incident.scope === 'internal' ? 'default' : 'secondary'}>
                      {getScopeLabel(incident.scope)}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Phân loại</p>
                    <p>{getCategoryLabel(incident.category)}</p>
                  </div>
                  {incident.scope === 'contractor' && incident.contractorName && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Nhà thầu</p>
                      <p>{incident.contractorName}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Ngày xảy ra</p>
                    <p>{incident.incidentDate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Giờ xảy ra</p>
                    <p>{incident.incidentTime}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Địa điểm</p>
                    <p>{incident.location}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Đơn vị</p>
                    <p>{incident.department}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Loại sự cố</p>
                    <Badge variant={type.variant}>{type.label}</Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Mức độ</p>
                    <span className={`px-3 py-1 rounded text-sm ${severity.color}`}>
                      {severity.label}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Người báo cáo</p>
                    <p>{incident.reporter}</p>
                  </div>
                </div>
              </Card>

              {incident.isRecurring && (
                <Card className="p-6 bg-red-50 border-red-200">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-red-600 mt-1" />
                    <div className="flex-1">
                      <h4 className="text-red-900 mb-2">⚠️ Sự cố lặp lại</h4>
                      {incident.previousIncidentRef && (
                        <p className="text-sm text-red-700 mb-1">
                          <span className="font-medium">Liên quan đến:</span> {incident.previousIncidentRef}
                        </p>
                      )}
                      {incident.recurringReason && (
                        <p className="text-sm text-red-700">
                          <span className="font-medium">Lý do lặp lại:</span> {incident.recurringReason}
                        </p>
                      )}
                    </div>
                  </div>
                </Card>
              )}

              {incident.incidentType === 'accident' && (
                <Card className="p-6">
                  <h3 className="mb-4">Thông tin tai nạn</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Loại thương tích</p>
                      <p>{incident.injuryType || 'Chưa cập nhật'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Số ngày nghỉ việc</p>
                      <p className="text-2xl text-destructive">{incident.daysLost || 0} ngày</p>
                    </div>
                  </div>
                </Card>
              )}

              {/* Liên kết Hồ sơ Sức khỏe */}
              {incident.healthRecordId && healthRecords && (
                (() => {
                  const linkedHealth = healthRecords.find(h => h.id === incident.healthRecordId);
                  return linkedHealth ? (
                    <Card className="p-6 bg-green-50 border-green-200">
                      <div className="flex items-start gap-3">
                        <HeartPulse className="w-5 h-5 text-green-600 mt-1" />
                        <div className="flex-1">
                          <h4 className="text-green-900 font-semibold mb-2">Liên kết với Hồ sơ Sức khỏe NLĐ</h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                              <p className="text-xs text-green-600">Mã NV</p>
                              <p className="text-sm font-medium text-green-900">{linkedHealth.employeeCode}</p>
                            </div>
                            <div>
                              <p className="text-xs text-green-600">Họ tên</p>
                              <p className="text-sm font-medium text-green-900">{linkedHealth.fullName}</p>
                            </div>
                            <div>
                              <p className="text-xs text-green-600">Bộ phận</p>
                              <p className="text-sm text-green-900">{linkedHealth.department}</p>
                            </div>
                            <div>
                              <p className="text-xs text-green-600">Phân loại SK</p>
                              <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs border ${
                                linkedHealth.latestHealthClass === 'I' ? 'bg-green-100 text-green-700 border-green-200' :
                                linkedHealth.latestHealthClass === 'II' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                                linkedHealth.latestHealthClass === 'III' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                                'bg-red-100 text-red-700 border-red-200'
                              }`}>
                                Loại {linkedHealth.latestHealthClass}
                              </span>
                            </div>
                          </div>
                          {incident.healthClassificationStatus && (
                            <div className="mt-3 flex items-center gap-2">
                              <span className="text-xs text-green-600">Trạng thái phân loại:</span>
                              <span className={`px-2 py-0.5 rounded text-xs ${
                                incident.healthClassificationStatus === 'completed' ? 'bg-green-100 text-green-700' :
                                incident.healthClassificationStatus === 'classified' ? 'bg-blue-100 text-blue-700' :
                                'bg-yellow-100 text-yellow-700'
                              }`}>
                                {incident.healthClassificationStatus === 'pending' ? 'Chờ phân loại' :
                                 incident.healthClassificationStatus === 'classified' ? 'Đã phân loại' :
                                 'Hoàn tất'}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  ) : null;
                })()
              )}

              <Card className="p-6">
                <h3 className="mb-4">Mô tả sự cố</h3>
                <p className="whitespace-pre-wrap">{incident.description}</p>
              </Card>

              <Card className="p-6">
                <h3 className="mb-4">Hành động xử lý tức thời</h3>
                <p className="whitespace-pre-wrap">{incident.immediateActions || 'Chưa có thông tin'}</p>
              </Card>

              <Card className="p-6">
                <h3 className="mb-4">Nhân sự liên quan</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Người liên quan</p>
                    <div className="flex flex-wrap gap-2">
                      {incident.involvedPersonnel.length > 0 ? (
                        incident.involvedPersonnel.map((person, index) => (
                          <div key={index} className="flex items-center gap-2 bg-destructive/10 px-3 py-1 rounded">
                            <Users className="w-4 h-4" />
                            <span>{person}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-muted-foreground">Không có</p>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Nhân chứng</p>
                    <div className="flex flex-wrap gap-2">
                      {incident.witnesses.length > 0 ? (
                        incident.witnesses.map((witness, index) => (
                          <div key={index} className="flex items-center gap-2 bg-muted px-3 py-1 rounded">
                            <Users className="w-4 h-4" />
                            <span>{witness}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-muted-foreground">Không có</p>
                      )}
                    </div>
                  </div>
                </div>
              </Card>

              {incident.rootCause && (
                <Card className="p-6">
                  <h3 className="mb-4">Kết quả điều tra</h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Nguyên nhân gốc rễ</p>
                      <div className="p-4 bg-muted rounded-lg">
                        <p className="whitespace-pre-wrap">{incident.rootCause}</p>
                      </div>
                    </div>
                    {incident.correctiveActions && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Hành động khắc phục</p>
                        <div className="p-4 bg-muted rounded-lg">
                          <p className="whitespace-pre-wrap">{incident.correctiveActions}</p>
                        </div>
                      </div>
                    )}
                    {incident.preventiveActions && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Hành động phòng ngừa</p>
                        <div className="p-4 bg-muted rounded-lg">
                          <p className="whitespace-pre-wrap">{incident.preventiveActions}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              )}
            </div>
          )}

          {activeTab === 'workflow' && (
            <div>
              {incident.incidentType === 'near-miss' ? (
                <NearmissWorkflow
                  incident={incident}
                  onSaveNearmissWorkflow={handleSaveNearmissWorkflow}
                />
              ) : (
                <InvestigationWorkflow
                  incident={incident}
                  onSaveInvestigation={handleSaveInvestigation}
                  onTransferToHealth={handleTransferToHealth}
                />
              )}
            </div>
          )}

          {activeTab === 'investigation' && (
            <div>
              {incident.status === 'new' ? (
                <div className="text-center py-12">
                  <Search className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="mb-2">Chưa bắt đầu RCA</h3>
                  <p className="text-muted-foreground mb-6">
                    Phân tích nguyên nhân gốc rễ (Root Cause Analysis)
                  </p>
                  <Button onClick={handleStartInvestigation}>
                    <Search className="w-4 h-4 mr-2" />
                    Bắt đầu RCA
                  </Button>
                </div>
              ) : (
                <RootCauseAnalysis
                  incidentId={incident.id}
                  onSave={handleSaveRCA}
                />
              )}
            </div>
          )}

          {activeTab === 'health' && (
            <HealthClassificationTab
              incident={incident}
              healthRecords={healthRecords}
              onTransfer={handleTransferToHealth}
              onClassify={handleClassify}
            />
          )}
        </div>

        <div className="sticky bottom-0 bg-background border-t border-border p-6 flex gap-3 justify-between">
          <div>
            {incident.status === 'investigating' && incident.rootCause && onCreateCAPA && (
              <Button variant="outline" onClick={() => onCreateCAPA(incident.id)}>
                <ListTodo className="w-4 h-4 mr-2" />
                Tạo CAPA từ sự cố này
              </Button>
            )}
          </div>
          <div className="flex gap-3">
            {incident.status === 'new' && (
              <Button onClick={handleStartInvestigation}>
                <Search className="w-4 h-4 mr-2" />
                Bắt đầu điều tra
              </Button>
            )}
            {incident.status === 'investigating' && (
              <Button onClick={handleCloseIncident}>
                <CheckCircle className="w-4 h-4 mr-2" />
                Đóng sự cố
              </Button>
            )}
            <Button variant="outline" onClick={onClose}>
              Đóng
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
