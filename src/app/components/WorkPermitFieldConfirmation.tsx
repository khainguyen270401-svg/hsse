import { useState } from 'react';
import type { FC } from 'react';
import { WorkPermit, DEFAULT_BM12_CHECKLIST, PERMIT_STATUS_LABELS } from './WorkPermitTypes';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  CheckCircle, Clock, Smartphone, MapPin, Users, ClipboardList,
  Shield, Upload, Lock, AlertTriangle, UserCheck, CheckSquare, Square,
} from 'lucide-react';

interface WorkPermitFieldConfirmationProps {
  permit: WorkPermit;
  onUpdateFieldConfirmation?: (permitId: string, updates: Partial<WorkPermit>) => void;
}

type FieldTab = 'bm12' | 'workers' | 'supervisor-open' | 'supervisor-close' | 'minutes';

const FIELD_STEPS: Array<{ id: FieldTab; label: string; icon: FC<{ className?: string }> }> = [
  { id: 'bm12', label: 'BM.12 Checklist', icon: ClipboardList },
  { id: 'workers', label: 'NLĐ xác nhận', icon: Users },
  { id: 'supervisor-open', label: 'GS xác nhận mở', icon: UserCheck },
  { id: 'supervisor-close', label: 'GS xác nhận đóng', icon: Lock },
  { id: 'minutes', label: 'BB hiện trường', icon: Upload },
];

function StepIndicator({ steps, current, permit }: {
  steps: typeof FIELD_STEPS;
  current: FieldTab;
  permit: WorkPermit;
}) {
  const fc = permit.fieldConfirmation;

  const isDone = (id: FieldTab) => {
    if (!fc) return false;
    switch (id) {
      case 'bm12': return !!fc.bm12CompletedAt;
      case 'workers': return fc.workerAcknowledgments.length >= permit.workers.length;
      case 'supervisor-open': return !!fc.preWorkSupervisorCheck?.confirmed;
      case 'supervisor-close': return !!fc.closeSupervisorCheck?.confirmed;
      case 'minutes': return fc.fieldMinutesAttached;
    }
  };

  return (
    <div className="flex items-center gap-1 flex-wrap">
      {steps.map((step, idx) => {
        const done = isDone(step.id);
        const active = step.id === current;
        const Icon = step.icon;
        return (
          <div key={step.id} className="flex items-center">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs cursor-pointer transition-colors
              ${done ? 'bg-green-100 text-green-800' : active ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'}`}>
              {done ? <CheckCircle className="w-3 h-3" /> : <Icon className="w-3 h-3" />}
              <span className="hidden sm:inline">{step.label}</span>
              <span className="sm:hidden">{idx + 1}</span>
            </div>
            {idx < steps.length - 1 && <div className="w-4 h-px bg-border mx-1" />}
          </div>
        );
      })}
    </div>
  );
}

function MobileHeader({ permit }: { permit: WorkPermit }) {
  return (
    <div className="bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-xl p-4 mb-4">
      <div className="flex items-center gap-2 mb-2">
        <Smartphone className="w-5 h-5 opacity-80" />
        <span className="text-sm opacity-80">Ứng dụng Di động HSSE — Xác nhận Hiện trường</span>
      </div>
      <div className="flex items-center gap-2">
        <MapPin className="w-4 h-4 opacity-80" />
        <div>
          <p className="text-sm">{permit.location} — {permit.area}</p>
          <p className="text-xs opacity-70 mt-0.5">{permit.permitNumber}</p>
        </div>
        <div className="ml-auto">
          <span className={`text-xs px-2 py-0.5 rounded ${PERMIT_STATUS_LABELS[permit.status].color}`}>
            {PERMIT_STATUS_LABELS[permit.status].label}
          </span>
        </div>
      </div>
    </div>
  );
}

function BM12Tab({ permit, onUpdate }: {
  permit: WorkPermit;
  onUpdate?: (updates: Partial<WorkPermit>) => void;
}) {
  const fc = permit.fieldConfirmation;
  const existingItems = fc?.bm12ChecklistItems?.length
    ? fc.bm12ChecklistItems
    : DEFAULT_BM12_CHECKLIST.map((item) => ({ item, checked: false }));

  const [items, setItems] = useState(existingItems);
  const allChecked = items.every((i) => i.checked);
  const alreadyDone = !!fc?.bm12CompletedAt;

  const toggle = (idx: number) => {
    if (alreadyDone) return;
    setItems(items.map((i, n) => n === idx ? { ...i, checked: !i.checked } : i));
  };

  const handleConfirm = () => {
    if (!onUpdate) return;
    const now = new Date().toISOString();
    onUpdate({
      status: 'field-setup',
      fieldConfirmation: {
        ...fc,
        bm12ChecklistItems: items,
        bm12CompletedAt: now,
        bm12CompletedBy: 'Giám sát hiện trường (Mobile)',
        workerAcknowledgments: fc?.workerAcknowledgments || [],
        fieldMinutesAttached: fc?.fieldMinutesAttached || false,
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <ClipboardList className="w-5 h-5 text-teal-600" />
        <h4>Biểu mẫu BM.12 — Kiểm tra điều kiện hiện trường</h4>
        {alreadyDone && (
          <Badge className="ml-auto bg-green-100 text-green-800 text-xs">
            Đã hoàn thành {new Date(fc!.bm12CompletedAt!).toLocaleString('vi-VN')}
          </Badge>
        )}
      </div>

      <div className="space-y-2">
        {items.map((item, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors
              ${item.checked ? 'bg-green-50 border-green-200' : 'bg-background border-border hover:bg-muted/30'}`}
            onClick={() => toggle(idx)}
          >
            {item.checked
              ? <CheckSquare className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
              : <Square className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />}
            <span className={`text-sm ${item.checked ? 'text-green-800' : ''}`}>{item.item}</span>
          </div>
        ))}
      </div>

      {!alreadyDone && (
        <div className="pt-2">
          {!allChecked && (
            <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg mb-3 text-sm text-yellow-800">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Vui lòng tích đầy đủ tất cả mục trước khi xác nhận
            </div>
          )}
          <Button onClick={handleConfirm} disabled={!allChecked} className="w-full">
            <CheckCircle className="w-4 h-4 mr-2" />
            Xác nhận hoàn thành BM.12
          </Button>
        </div>
      )}
    </div>
  );
}

function WorkersAcknowledgmentTab({ permit, onUpdate }: {
  permit: WorkPermit;
  onUpdate?: (updates: Partial<WorkPermit>) => void;
}) {
  const fc = permit.fieldConfirmation;
  const acknowledged = fc?.workerAcknowledgments || [];

  const handleAcknowledge = (employeeId: string, name: string, code: string) => {
    if (!onUpdate) return;
    const now = new Date().toISOString();
    const newAck = {
      employeeId,
      employeeCode: code,
      fullName: name,
      acknowledgedAt: now,
      method: 'app' as const,
    };
    const updated = [...acknowledged.filter((a) => a.employeeId !== employeeId), newAck];
    onUpdate({
      fieldConfirmation: {
        ...fc,
        bm12ChecklistItems: fc?.bm12ChecklistItems || [],
        workerAcknowledgments: updated,
        fieldMinutesAttached: fc?.fieldMinutesAttached || false,
      },
    });
  };

  const allAcknowledged = permit.workers.every((w) =>
    acknowledged.some((a) => a.employeeId === w.employeeId)
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Users className="w-5 h-5 text-blue-600" />
        <h4>Người lao động xác nhận tham gia</h4>
        <Badge className={`ml-auto text-xs ${allAcknowledged ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
          {acknowledged.length}/{permit.workers.length} đã xác nhận
        </Badge>
      </div>

      <div className="space-y-3">
        {permit.workers.map((worker) => {
          const ack = acknowledged.find((a) => a.employeeId === worker.employeeId);
          return (
            <div key={worker.employeeId}
              className={`p-4 rounded-lg border ${ack ? 'bg-green-50 border-green-200' : 'bg-background border-border'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm">{worker.fullName}</p>
                  <p className="text-xs text-muted-foreground">{worker.employeeCode} — {worker.position}</p>
                  {ack && (
                    <p className="text-xs text-green-700 mt-1 flex items-center gap-1">
                      <Smartphone className="w-3 h-3" />
                      Xác nhận qua App: {new Date(ack.acknowledgedAt).toLocaleString('vi-VN')}
                    </p>
                  )}
                </div>
                {ack ? (
                  <CheckCircle className="w-8 h-8 text-green-500" />
                ) : (
                  <Button size="sm" variant="outline" onClick={() => handleAcknowledge(worker.employeeId, worker.fullName, worker.employeeCode)}>
                    Xác nhận
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {allAcknowledged && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-sm text-green-800">
          <CheckCircle className="w-4 h-4" />
          Tất cả người lao động đã xác nhận tham gia
        </div>
      )}
    </div>
  );
}

function SupervisorCheckTab({ permit, mode, onUpdate }: {
  permit: WorkPermit;
  mode: 'open' | 'close';
  onUpdate?: (updates: Partial<WorkPermit>) => void;
}) {
  const fc = permit.fieldConfirmation;
  const existing = mode === 'open' ? fc?.preWorkSupervisorCheck : fc?.closeSupervisorCheck;
  const [remarks, setRemarks] = useState(existing?.remarks || '');
  const allWorkersAcknowledged = (fc?.workerAcknowledgments?.length || 0) >= permit.workers.length;
  const bm12Done = !!fc?.bm12CompletedAt;

  const canOpen = mode === 'open' ? (bm12Done && allWorkersAcknowledged) : !!fc?.preWorkSupervisorCheck?.confirmed;

  const handleConfirm = () => {
    if (!onUpdate) return;
    const now = new Date().toISOString();
    const check = {
      supervisorId: 'SUP-001',
      supervisorName: 'Giám sát Hiện trường (Mobile)',
      checkedAt: now,
      remarks,
      confirmed: true,
      location: permit.location,
      deviceId: 'MOBILE-APP',
    };

    if (mode === 'open') {
      onUpdate({
        status: 'field-ready',
        fieldConfirmation: { ...fc!, preWorkSupervisorCheck: check },
      });
    } else {
      onUpdate({
        status: 'pending-close',
        fieldConfirmation: { ...fc!, closeSupervisorCheck: check },
      });
    }
  };

  const title = mode === 'open'
    ? 'Giám sát xác nhận đủ điều kiện thi công'
    : 'Giám sát xác nhận đóng phiếu';
  const subtitle = mode === 'open'
    ? 'Kiểm tra trực tiếp tại hiện trường trước khi bắt đầu công việc'
    : 'Kiểm tra kết thúc công việc, đảm bảo khu vực an toàn';

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Shield className="w-5 h-5 text-teal-600" />
        <div>
          <h4>{title}</h4>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
        {existing?.confirmed && (
          <Badge className="ml-auto bg-green-100 text-green-800 text-xs shrink-0">
            Đã xác nhận
          </Badge>
        )}
      </div>

      {!canOpen && (
        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-2 text-sm text-yellow-800">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {mode === 'open'
            ? 'Cần hoàn thành BM.12 và xác nhận NLĐ trước'
            : 'Cần giám sát xác nhận mở GPLV trước'}
        </div>
      )}

      {existing?.confirmed ? (
        <div className="space-y-2">
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <p className="text-sm text-green-800">{existing.supervisorName}</p>
            </div>
            <p className="text-xs text-green-700">{new Date(existing.checkedAt).toLocaleString('vi-VN')}</p>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <Smartphone className="w-3 h-3" />
              Xác nhận qua ứng dụng di động · {existing.location}
            </p>
            {existing.remarks && <p className="text-sm mt-2 italic">"{existing.remarks}"</p>}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-2">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-blue-800">Vị trí hiện tại: {permit.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-blue-800">{new Date().toLocaleString('vi-VN')}</span>
            </div>
          </div>

          <div>
            <p className="text-sm mb-2">Nhận xét / Ghi chú của giám sát</p>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Nhập nhận xét sau khi kiểm tra hiện trường..."
              className="w-full px-3 py-2 border border-border rounded-md bg-background text-sm min-h-[80px]"
            />
          </div>

          <Button onClick={handleConfirm} disabled={!canOpen} className="w-full">
            <Shield className="w-4 h-4 mr-2" />
            {mode === 'open' ? 'Xác nhận đủ điều kiện thi công' : 'Xác nhận đóng GPLV'}
          </Button>
        </div>
      )}
    </div>
  );
}

function FieldMinutesTab({ permit, onUpdate }: {
  permit: WorkPermit;
  onUpdate?: (updates: Partial<WorkPermit>) => void;
}) {
  const fc = permit.fieldConfirmation;
  const closeCheckDone = !!fc?.closeSupervisorCheck?.confirmed;

  const handleAttach = () => {
    if (!onUpdate) return;
    const now = new Date().toISOString();
    onUpdate({
      status: 'closed',
      closedDate: now,
      closedBy: 'Giám sát Hiện trường (Mobile)',
      workCompletedDate: now,
      incidentsOccurred: false,
      fieldConfirmation: {
        ...fc!,
        fieldMinutesAttached: true,
        fieldMinutesFileUrl: 'BB_hien_truong_' + permit.permitNumber + '.pdf',
        fieldMinutesUploadedAt: now,
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Upload className="w-5 h-5 text-purple-600" />
        <div>
          <h4>Đính kèm Biên bản hiện trường</h4>
          <p className="text-xs text-muted-foreground">Tải lên BB hiện trường để đóng GPLV chính thức</p>
        </div>
      </div>

      {!closeCheckDone && (
        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-2 text-sm text-yellow-800">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          Cần giám sát xác nhận đóng phiếu trước
        </div>
      )}

      {fc?.fieldMinutesAttached ? (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <p className="text-sm text-green-800">Biên bản hiện trường đã đính kèm</p>
          </div>
          <p className="text-xs text-muted-foreground">{fc.fieldMinutesFileUrl}</p>
          {fc.fieldMinutesUploadedAt && (
            <p className="text-xs text-green-700 mt-1">
              {new Date(fc.fieldMinutesUploadedAt).toLocaleString('vi-VN')}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="border-2 border-dashed border-border rounded-xl p-8 text-center bg-muted/20">
            <Upload className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
            <p className="text-sm text-muted-foreground mb-1">Chụp ảnh hoặc tải lên biên bản hiện trường</p>
            <p className="text-xs text-muted-foreground">Hỗ trợ: PDF, Hình ảnh (JPG/PNG)</p>
          </div>

          <Button onClick={handleAttach} disabled={!closeCheckDone} className="w-full bg-purple-600 hover:bg-purple-700">
            <Upload className="w-4 h-4 mr-2" />
            Đính kèm và Đóng GPLV
          </Button>
        </div>
      )}
    </div>
  );
}

export function WorkPermitFieldConfirmation({ permit, onUpdateFieldConfirmation }: WorkPermitFieldConfirmationProps) {
  const [activeTab, setActiveTab] = useState<FieldTab>('bm12');

  const handleUpdate = (updates: Partial<WorkPermit>) => {
    onUpdateFieldConfirmation?.(permit.id, updates);
  };

  const canAccessField = ['approved', 'field-setup', 'field-ready', 'active', 'pending-close', 'closed'].includes(permit.status);

  if (!canAccessField) {
    return (
      <Card className="p-6 text-center">
        <Clock className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
        <p className="text-muted-foreground">
          Chưa thể xác nhận hiện trường. GPLV cần được phê duyệt chủ trương trước.
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          Trạng thái hiện tại: {PERMIT_STATUS_LABELS[permit.status].label}
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <MobileHeader permit={permit} />

      {/* Step progress */}
      <StepIndicator steps={FIELD_STEPS} current={activeTab} permit={permit} />

      {/* Tab navigation */}
      <div className="flex gap-1 flex-wrap border-b border-border pb-2">
        {FIELD_STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <button
              key={step.id}
              onClick={() => setActiveTab(step.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-t text-xs transition-colors
                ${activeTab === step.id ? 'bg-background border border-b-background border-border text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Icon className="w-3.5 h-3.5" />
              {step.label}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <Card className="p-5">
        {activeTab === 'bm12' && (
          <BM12Tab permit={permit} onUpdate={handleUpdate} />
        )}
        {activeTab === 'workers' && (
          <WorkersAcknowledgmentTab permit={permit} onUpdate={handleUpdate} />
        )}
        {activeTab === 'supervisor-open' && (
          <SupervisorCheckTab permit={permit} mode="open" onUpdate={handleUpdate} />
        )}
        {activeTab === 'supervisor-close' && (
          <SupervisorCheckTab permit={permit} mode="close" onUpdate={handleUpdate} />
        )}
        {activeTab === 'minutes' && (
          <FieldMinutesTab permit={permit} onUpdate={handleUpdate} />
        )}
      </Card>
    </div>
  );
}
