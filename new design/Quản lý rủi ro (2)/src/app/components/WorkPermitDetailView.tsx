import { useState } from 'react';
import type { FC } from 'react';
import { WorkPermit, PERMIT_TYPES, PERMIT_STATUS_LABELS } from './WorkPermitTypes';
import { WorkPermitApprovalFlow } from './WorkPermitApprovalFlow';
import { WorkPermitFieldConfirmation } from './WorkPermitFieldConfirmation';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  X, CheckCircle, XCircle, Send, Lock, AlertTriangle, Users, Shield, Clock,
  Info, GitBranch, Smartphone, Building2, Wrench,
} from 'lucide-react';

interface WorkPermitDetailViewProps {
  permit: WorkPermit;
  onClose: () => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onClosePermit?: (id: string) => void;
  onUpdatePermit?: (id: string, updates: Partial<WorkPermit>) => void;
}

type DetailTab = 'info' | 'flow' | 'field';

const TABS: Array<{ id: DetailTab; label: string; icon: FC<{ className?: string }> }> = [
  { id: 'info', label: 'Thông tin chung', icon: Info },
  { id: 'flow', label: 'Luồng phê duyệt', icon: GitBranch },
  { id: 'field', label: 'Xác nhận hiện trường', icon: Smartphone },
];

export function WorkPermitDetailView({
  permit: initialPermit,
  onClose,
  onApprove,
  onReject,
  onClosePermit,
  onUpdatePermit,
}: WorkPermitDetailViewProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('info');
  const [permit, setPermit] = useState<WorkPermit>(initialPermit);

  const handleFieldUpdate = (permitId: string, updates: Partial<WorkPermit>) => {
    const updated = { ...permit, ...updates };
    if (updates.fieldConfirmation) {
      updated.fieldConfirmation = { ...permit.fieldConfirmation, ...updates.fieldConfirmation } as WorkPermit['fieldConfirmation'];
    }
    setPermit(updated);
    onUpdatePermit?.(permitId, updates);
  };

  const status = PERMIT_STATUS_LABELS[permit.status];
  const permitType = PERMIT_TYPES.find((t) => t.value === permit.permitType);
  const workersWithoutTraining = permit.workers.filter((w) => !w.hasRequiredTraining);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-background rounded-lg shadow-lg max-w-6xl w-full max-h-[90vh] flex flex-col">

        {/* Header */}
        <div className="border-b border-border p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center text-2xl">
              {permitType?.icon}
            </div>
            <div>
              <h2 className="flex items-center gap-2">
                Giấy phép làm việc
                {permit.issuerType === 'contractor' && (
                  <Building2 className="w-4 h-4 text-orange-500" title="Nhà thầu" />
                )}
                {permit.sourceType === 'cmms' && (
                  <Wrench className="w-4 h-4 text-purple-500" title="Từ CMMS" />
                )}
              </h2>
              <p className="text-sm text-muted-foreground">
                {permit.permitNumber} | {permitType?.label}
                {permit.cmmsWorkOrderCode && (
                  <span className="ml-2 text-purple-600">WO: {permit.cmmsWorkOrderCode}</span>
                )}
              </p>
            </div>
            <span className={`px-3 py-1 rounded text-sm ${status.color}`}>{status.label}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Tabs */}
        <div className="border-b border-border px-5 flex gap-0 shrink-0">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm border-b-2 transition-colors
                  ${activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'}`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {tab.id === 'field' && ['approved', 'field-setup', 'field-ready', 'active', 'pending-close'].includes(permit.status) && (
                  <span className="w-2 h-2 bg-teal-500 rounded-full animate-pulse" />
                )}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">

          {/* Training warning — only on info tab */}
          {activeTab === 'info' && workersWithoutTraining.length > 0 && (
            <Card className="p-4 bg-red-50 border-red-200">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                <div>
                  <h4 className="text-red-900">Cảnh báo: Nhân viên chưa đủ chứng chỉ</h4>
                  <p className="text-sm text-red-700 mt-1">
                    Có {workersWithoutTraining.length} người chưa hoàn thành đào tạo bắt buộc
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* TAB: Thông tin chung */}
          {activeTab === 'info' && (
            <div className="space-y-5">
              <Card className="p-5">
                <h3 className="mb-4">Thông tin giấy phép</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Số giấy phép</p>
                    <p className="text-primary">{permit.permitNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Loại</p>
                    <Badge variant="outline">{permitType?.label}</Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Loại đơn vị</p>
                    <div className="flex items-center gap-1.5">
                      {permit.issuerType === 'contractor'
                        ? <><Building2 className="w-4 h-4 text-orange-500" /><span className="text-sm">Nhà thầu</span></>
                        : <><Users className="w-4 h-4 text-blue-500" /><span className="text-sm">Nội bộ</span></>}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Nguồn phát sinh</p>
                    <div className="flex items-center gap-1.5">
                      {permit.sourceType === 'cmms'
                        ? <><Wrench className="w-4 h-4 text-purple-500" /><span className="text-sm">CMMS ({permit.cmmsWorkOrderCode})</span></>
                        : <span className="text-sm">Thủ công</span>}
                    </div>
                  </div>
                  {permit.contractorName && (
                    <div className="md:col-span-2">
                      <p className="text-sm text-muted-foreground mb-1">Nhà thầu</p>
                      <p>{permit.contractorName} ({permit.contractorCode})</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Địa điểm</p>
                    <p>{permit.location}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Khu vực</p>
                    <p>{permit.area}</p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-sm text-muted-foreground mb-1">Hiệu lực từ</p>
                    <p>{new Date(permit.validFrom).toLocaleString('vi-VN')}</p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-sm text-muted-foreground mb-1">Đến</p>
                    <p>{new Date(permit.validTo).toLocaleString('vi-VN')}</p>
                  </div>
                </div>
              </Card>

              <Card className="p-5">
                <h3 className="mb-3">Mô tả công việc</h3>
                <p className="whitespace-pre-wrap text-sm">{permit.workDescription}</p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Users className="w-5 h-5" />
                  <h3>Danh sách người lao động ({permit.workers.length})</h3>
                </div>
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 px-3 text-sm">Mã NV</th>
                      <th className="text-left py-2 px-3 text-sm">Họ tên</th>
                      <th className="text-left py-2 px-3 text-sm">Vị trí</th>
                      <th className="text-left py-2 px-3 text-sm">Đào tạo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {permit.workers.map((worker, idx) => (
                      <tr key={idx} className="border-b border-border">
                        <td className="py-2 px-3 text-sm">{worker.employeeCode}</td>
                        <td className="py-2 px-3 text-sm">{worker.fullName}</td>
                        <td className="py-2 px-3 text-sm">{worker.position}</td>
                        <td className="py-2 px-3">
                          {worker.hasRequiredTraining ? (
                            <div className="flex items-center gap-1 text-green-700">
                              <CheckCircle className="w-4 h-4" />
                              <span className="text-sm">Đủ điều kiện</span>
                            </div>
                          ) : (
                            <div>
                              <div className="flex items-center gap-1 text-red-700">
                                <AlertTriangle className="w-4 h-4" />
                                <span className="text-sm">Thiếu chứng chỉ</span>
                              </div>
                              {worker.missingTrainings && (
                                <p className="text-xs text-red-600 mt-0.5">Cần: {worker.missingTrainings.join(', ')}</p>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>

              <Card className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="w-5 h-5 text-orange-600" />
                  <h3>Biện pháp an toàn & PPE</h3>
                </div>
                {permit.linkedRiskAssessment && (
                  <div className="p-3 bg-blue-50 rounded-lg mb-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm text-blue-900">Liên kết ĐGRR (JSA/HIRA)</p>
                      <p className="text-primary mt-0.5">{permit.linkedRiskAssessment.riskCode}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-blue-700">Điểm rủi ro</p>
                      <p className="text-xl text-blue-900">{permit.linkedRiskAssessment.riskScore}</p>
                    </div>
                  </div>
                )}
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Biện pháp an toàn</p>
                    <ul className="list-disc list-inside space-y-1">
                      {permit.safetyMeasures.map((m, i) => (
                        <li key={i} className="text-sm">{m}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">BHLĐ (PPE)</p>
                    <div className="flex flex-wrap gap-2">
                      {permit.requiredPPE.map((ppe, i) => (
                        <Badge key={i} variant="outline">{ppe}</Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {permit.jsaAttached
                      ? <><CheckCircle className="w-4 h-4 text-green-600" /><span className="text-sm text-green-700">JSA đã đính kèm</span></>
                      : <><XCircle className="w-4 h-4 text-red-600" /><span className="text-sm text-red-700">Chưa có JSA</span></>}
                  </div>
                </div>
              </Card>

              {permit.status === 'closed' && (
                <Card className="p-5">
                  <h3 className="mb-4">Thông tin đóng GPLV</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Người đóng</p>
                      <p>{permit.closedBy}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Ngày đóng</p>
                      <p>{permit.closedDate && new Date(permit.closedDate).toLocaleString('vi-VN')}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Ngày hoàn thành</p>
                      <p>{permit.workCompletedDate && new Date(permit.workCompletedDate).toLocaleString('vi-VN')}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Sự cố xảy ra</p>
                      {permit.incidentsOccurred
                        ? <Badge variant="destructive">Có</Badge>
                        : <Badge variant="default">Không</Badge>}
                    </div>
                    {permit.fieldConfirmation?.fieldMinutesAttached && (
                      <div className="col-span-2">
                        <p className="text-sm text-muted-foreground mb-1">Biên bản hiện trường</p>
                        <div className="flex items-center gap-2 text-green-700">
                          <CheckCircle className="w-4 h-4" />
                          <span className="text-sm">{permit.fieldConfirmation.fieldMinutesFileUrl}</span>
                        </div>
                      </div>
                    )}
                    {permit.remarks && (
                      <div className="col-span-2">
                        <p className="text-sm text-muted-foreground mb-1">Ghi chú</p>
                        <p className="text-sm whitespace-pre-wrap">{permit.remarks}</p>
                      </div>
                    )}
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* TAB: Luồng phê duyệt */}
          {activeTab === 'flow' && (
            <WorkPermitApprovalFlow permit={permit} />
          )}

          {/* TAB: Xác nhận hiện trường */}
          {activeTab === 'field' && (
            <WorkPermitFieldConfirmation
              permit={permit}
              onUpdateFieldConfirmation={handleFieldUpdate}
            />
          )}
        </div>

        {/* Footer actions */}
        <div className="border-t border-border p-5 flex gap-3 justify-between shrink-0">
          <div>
            {permit.status === 'active' && onClosePermit && (
              <Button variant="outline" onClick={() => onClosePermit(permit.id)}>
                <Lock className="w-4 h-4 mr-2" />
                Đóng giấy phép
              </Button>
            )}
          </div>
          <div className="flex gap-3">
            {permit.status === 'pending-approval' && onApprove && onReject && (
              <>
                <Button variant="destructive" onClick={() => onReject(permit.id)}>
                  <XCircle className="w-4 h-4 mr-2" />
                  Từ chối
                </Button>
                <Button onClick={() => onApprove(permit.id)}>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Phê duyệt chủ trương
                </Button>
              </>
            )}
            {permit.status === 'draft' && (
              <Button>
                <Send className="w-4 h-4 mr-2" />
                Trình phê duyệt
              </Button>
            )}
            {permit.status === 'approved' && (
              <Button className="bg-teal-600 hover:bg-teal-700"
                onClick={() => {
                  handleFieldUpdate(permit.id, {
                    status: 'field-setup',
                    fieldConfirmation: {
                      bm12ChecklistItems: [],
                      workerAcknowledgments: [],
                      fieldMinutesAttached: false,
                    },
                  });
                  setActiveTab('field');
                }}>
                <Smartphone className="w-4 h-4 mr-2" />
                Bắt đầu xác nhận hiện trường
              </Button>
            )}
            <Button variant="outline" onClick={onClose}>
              <Clock className="w-4 h-4 mr-2" />
              Đóng
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
