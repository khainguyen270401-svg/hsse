// ─── Operation & Expiry Alert Dashboard ─────────────────────────────────────────
import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CalendarClock,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Filter,
  Link2,
  Search,
  Settings,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';

export type AlertTargetType =
  | 'legal_document'
  | 'license'
  | 'inspection_certificate'
  | 'contract'
  | 'capa'
  | 'periodic_report';

export type EffectiveStatus = 'valid' | 'expiring_soon' | 'expired' | 'unknown';
export type AlertWorkflowStatus = 'new' | 'seen' | 'in_progress' | 'completed' | 'dismissed';

interface HsseAlert {
  id: string;
  targetType: AlertTargetType;
  targetId: string;
  targetCode: string;
  targetName: string;
  dueDate?: string;
  warningThresholdDays: number;
  responsibleUnit: string;
  responsiblePerson?: string;
  relatedCapaId?: string;
  alertStatus: AlertWorkflowStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

const TARGET_TYPE_LABELS: Record<AlertTargetType, string> = {
  legal_document: 'Văn bản pháp lý',
  license: 'Giấy phép',
  inspection_certificate: 'Kiểm định thiết bị',
  contract: 'Hợp đồng HSSE',
  capa: 'CAPA',
  periodic_report: 'Báo cáo định kỳ',
};

const EFFECTIVE_STATUS_LABELS: Record<EffectiveStatus, string> = {
  valid: 'Còn hạn',
  expiring_soon: 'Sắp hết hạn',
  expired: 'Hết hạn',
  unknown: 'Chưa có hạn',
};

const EFFECTIVE_STATUS_COLORS: Record<EffectiveStatus, string> = {
  valid: 'bg-green-100 text-green-700 border-green-200',
  expiring_soon: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  expired: 'bg-red-100 text-red-700 border-red-200',
  unknown: 'bg-gray-100 text-gray-600 border-gray-200',
};

const ALERT_STATUS_LABELS: Record<AlertWorkflowStatus, string> = {
  new: 'Mới',
  seen: 'Đã xem',
  in_progress: 'Đang xử lý',
  completed: 'Hoàn tất',
  dismissed: 'Bỏ qua',
};

const ALERT_STATUS_COLORS: Record<AlertWorkflowStatus, string> = {
  new: 'bg-blue-100 text-blue-700 border-blue-200',
  seen: 'bg-slate-100 text-slate-700 border-slate-200',
  in_progress: 'bg-orange-100 text-orange-700 border-orange-200',
  completed: 'bg-green-100 text-green-700 border-green-200',
  dismissed: 'bg-gray-100 text-gray-600 border-gray-200',
};

const DEFAULT_THRESHOLDS: Record<AlertTargetType, number[]> = {
  legal_document: [30],
  license: [90, 60, 30],
  inspection_certificate: [30],
  contract: [90, 60, 30],
  capa: [7],
  periodic_report: [15, 7],
};

const SAMPLE_ALERTS: HsseAlert[] = [
  {
    id: 'ALERT-001',
    targetType: 'inspection_certificate',
    targetId: 'IC005',
    targetCode: 'HSKD-005',
    targetName: 'Xe nâng hàng 3 tấn',
    dueDate: '2026-02-01',
    warningThresholdDays: 30,
    responsibleUnit: 'Phòng HSSE',
    responsiblePerson: 'Nguyễn Văn Hùng',
    alertStatus: 'new',
    notes: 'Thiết bị sắp đến hạn kiểm định.',
    createdAt: '2026-01-02',
    updatedAt: '2026-01-02',
  },
  {
    id: 'ALERT-002',
    targetType: 'license',
    targetId: 'LIC-ENV-001',
    targetCode: 'GPMT-001',
    targetName: 'Giấy phép môi trường Nhà máy 1',
    dueDate: '2026-03-30',
    warningThresholdDays: 90,
    responsibleUnit: 'Phòng Môi trường',
    responsiblePerson: 'Trần Thị Mai',
    alertStatus: 'in_progress',
    notes: 'Đã liên hệ cơ quan cấp phép để chuẩn bị hồ sơ gia hạn.',
    createdAt: '2026-01-01',
    updatedAt: '2026-01-10',
  },
  {
    id: 'ALERT-003',
    targetType: 'legal_document',
    targetId: 'LD-001',
    targetCode: 'VBPL-001',
    targetName: 'Quy định nội bộ về báo cáo định kỳ môi trường',
    dueDate: '2026-01-15',
    warningThresholdDays: 30,
    responsibleUnit: 'Phòng HSSE',
    alertStatus: 'completed',
    notes: 'Đã cập nhật văn bản thay thế.',
    createdAt: '2025-12-20',
    updatedAt: '2026-01-05',
  },
  {
    id: 'ALERT-004',
    targetType: 'contract',
    targetId: 'CTR-002',
    targetCode: 'HD-HSSE-002',
    targetName: 'Hợp đồng quan trắc môi trường định kỳ',
    dueDate: '2026-04-15',
    warningThresholdDays: 90,
    responsibleUnit: 'Phòng Mua hàng',
    responsiblePerson: 'Lê Minh Anh',
    alertStatus: 'seen',
    notes: 'Cần rà soát khối lượng và chuẩn bị gia hạn.',
    createdAt: '2026-01-15',
    updatedAt: '2026-01-16',
  },
  {
    id: 'ALERT-005',
    targetType: 'capa',
    targetId: 'CAPA-009',
    targetCode: 'CAPA-009',
    targetName: 'Khắc phục điểm không phù hợp PCCC',
    dueDate: '2026-01-05',
    warningThresholdDays: 7,
    responsibleUnit: 'Ban Quản lý Nhà máy',
    responsiblePerson: 'Phạm Văn Bình',
    relatedCapaId: 'CAPA-009',
    alertStatus: 'in_progress',
    notes: 'CAPA đã quá hạn, cần cập nhật tiến độ.',
    createdAt: '2025-12-29',
    updatedAt: '2026-01-06',
  },
];

function todayIso() {
  return new Date().toISOString().split('T')[0];
}

function fmtDate(d?: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('vi-VN');
}

function computeDaysLeft(dueDate?: string): number | undefined {
  if (!dueDate) return undefined;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  return Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function computeEffectiveStatus(daysLeft?: number, warningThresholdDays = 30): EffectiveStatus {
  if (daysLeft === undefined) return 'unknown';
  if (daysLeft < 0) return 'expired';
  if (daysLeft <= warningThresholdDays) return 'expiring_soon';
  return 'valid';
}

function StatusBadge({ status }: { status: EffectiveStatus }) {
  return (
    <span className={`inline-flex items-center px-2 py-1 rounded border text-xs ${EFFECTIVE_STATUS_COLORS[status]}`}>
      {EFFECTIVE_STATUS_LABELS[status]}
    </span>
  );
}

function WorkflowBadge({ status }: { status: AlertWorkflowStatus }) {
  return (
    <span className={`inline-flex items-center px-2 py-1 rounded border text-xs ${ALERT_STATUS_COLORS[status]}`}>
      {ALERT_STATUS_LABELS[status]}
    </span>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  sub,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  color: string;
  sub?: string;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-2xl leading-tight">{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
        </div>
      </div>
    </Card>
  );
}

export function OperationAlertDashboard() {
  const [alerts, setAlerts] = useState<HsseAlert[]>(SAMPLE_ALERTS);
  const [search, setSearch] = useState('');
  const [targetFilter, setTargetFilter] = useState<AlertTargetType | ''>('');
  const [effectiveFilter, setEffectiveFilter] = useState<EffectiveStatus | ''>('');
  const [workflowFilter, setWorkflowFilter] = useState<AlertWorkflowStatus | ''>('');
  const [selectedAlert, setSelectedAlert] = useState<HsseAlert | null>(null);

  const enrichedAlerts = useMemo(() => alerts.map(alert => {
    const daysLeft = computeDaysLeft(alert.dueDate);
    const effectiveStatus = computeEffectiveStatus(daysLeft, alert.warningThresholdDays);
    return { ...alert, daysLeft, effectiveStatus };
  }), [alerts]);

  const filtered = useMemo(() => enrichedAlerts.filter(alert => {
    if (targetFilter && alert.targetType !== targetFilter) return false;
    if (effectiveFilter && alert.effectiveStatus !== effectiveFilter) return false;
    if (workflowFilter && alert.alertStatus !== workflowFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      if (
        !alert.targetCode.toLowerCase().includes(q) &&
        !alert.targetName.toLowerCase().includes(q) &&
        !alert.responsibleUnit.toLowerCase().includes(q)
      ) return false;
    }
    return true;
  }), [enrichedAlerts, effectiveFilter, search, targetFilter, workflowFilter]);

  const openAlerts = enrichedAlerts.filter(a => !['completed', 'dismissed'].includes(a.alertStatus)).length;
  const expiringSoon = enrichedAlerts.filter(a => a.effectiveStatus === 'expiring_soon').length;
  const expired = enrichedAlerts.filter(a => a.effectiveStatus === 'expired').length;
  const completed = enrichedAlerts.filter(a => a.alertStatus === 'completed').length;
  const dueIn7 = enrichedAlerts.filter(a => a.daysLeft !== undefined && a.daysLeft >= 0 && a.daysLeft <= 7).length;
  const dueIn30 = enrichedAlerts.filter(a => a.daysLeft !== undefined && a.daysLeft >= 0 && a.daysLeft <= 30).length;

  const updateAlertStatus = (id: string, status: AlertWorkflowStatus) => {
    setAlerts(prev => prev.map(alert => alert.id === id ? {
      ...alert,
      alertStatus: status,
      updatedAt: todayIso(),
    } : alert));
    setSelectedAlert(prev => prev && prev.id === id ? { ...prev, alertStatus: status, updatedAt: todayIso() } : prev);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" />
            Vận hành & Cảnh báo hiệu lực
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Theo dõi ngày hiện tại hệ thống, ngưỡng cảnh báo trước X ngày và trạng thái hiệu lực của văn bản, giấy phép, kiểm định, hợp đồng, CAPA.
          </p>
        </div>
        <div className="text-right text-sm">
          <p className="text-muted-foreground">Ngày hiện tại hệ thống</p>
          <p className="font-semibold">{fmtDate(todayIso())}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard icon={Bell} label="Cảnh báo đang mở" value={openAlerts} color="bg-blue-100 text-blue-700" />
        <StatCard icon={Clock} label="Trong 7 ngày" value={dueIn7} color="bg-orange-100 text-orange-700" />
        <StatCard icon={CalendarClock} label="Trong 30 ngày" value={dueIn30} color="bg-yellow-100 text-yellow-700" />
        <StatCard icon={AlertTriangle} label="Sắp hết hạn" value={expiringSoon} color="bg-amber-100 text-amber-700" />
        <StatCard icon={XCircle} label="Đã quá hạn" value={expired} color="bg-red-100 text-red-700" />
        <StatCard icon={CheckCircle2} label="Hoàn tất" value={completed} color="bg-green-100 text-green-700" />
      </div>

      <Card className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <Settings className="w-4 h-4 text-primary" />
          <h3 className="font-semibold">Cấu hình ngưỡng cảnh báo mặc định</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          {Object.entries(DEFAULT_THRESHOLDS).map(([type, milestones]) => (
            <div key={type} className="p-3 rounded-lg border bg-muted/20">
              <p className="text-xs text-muted-foreground">{TARGET_TYPE_LABELS[type as AlertTargetType]}</p>
              <p className="font-semibold text-sm mt-1">{milestones.join(' / ')} ngày</p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="p-4 border-b bg-muted/30 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Danh sách cảnh báo & nhắc việc
            </h3>
            <span className="text-xs text-muted-foreground">Hiển thị {filtered.length} / {alerts.length} cảnh báo</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Tìm mã, tên hồ sơ, đơn vị..."
                className="pl-9"
              />
            </div>
            <select
              value={targetFilter}
              onChange={e => setTargetFilter(e.target.value as AlertTargetType | '')}
              className="border border-border rounded-md px-3 py-2 text-sm bg-background"
            >
              <option value="">Tất cả loại hồ sơ</option>
              {Object.entries(TARGET_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            <select
              value={effectiveFilter}
              onChange={e => setEffectiveFilter(e.target.value as EffectiveStatus | '')}
              className="border border-border rounded-md px-3 py-2 text-sm bg-background"
            >
              <option value="">Tất cả trạng thái hiệu lực</option>
              {Object.entries(EFFECTIVE_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            <select
              value={workflowFilter}
              onChange={e => setWorkflowFilter(e.target.value as AlertWorkflowStatus | '')}
              className="border border-border rounded-md px-3 py-2 text-sm bg-background"
            >
              <option value="">Tất cả trạng thái xử lý</option>
              {Object.entries(ALERT_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/20 border-b">
              <tr>
                <th className="text-left py-3 px-4 font-medium">Loại hồ sơ</th>
                <th className="text-left py-3 px-4 font-medium">Mã/Tên hồ sơ</th>
                <th className="text-left py-3 px-4 font-medium">Ngày đến hạn</th>
                <th className="text-center py-3 px-4 font-medium">Số ngày</th>
                <th className="text-left py-3 px-4 font-medium">Hiệu lực</th>
                <th className="text-left py-3 px-4 font-medium">Phụ trách</th>
                <th className="text-left py-3 px-4 font-medium">Xử lý</th>
                <th className="text-center py-3 px-4 font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(alert => (
                <tr key={alert.id} className={`border-b hover:bg-muted/30 ${alert.effectiveStatus === 'expired' ? 'bg-red-50/50' : alert.effectiveStatus === 'expiring_soon' ? 'bg-yellow-50/50' : ''}`}>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      {alert.targetType === 'inspection_certificate' ? <ShieldCheck className="w-4 h-4 text-primary" /> : <FileText className="w-4 h-4 text-primary" />}
                      <span>{TARGET_TYPE_LABELS[alert.targetType]}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-mono text-xs text-primary">{alert.targetCode}</div>
                    <div className="font-medium">{alert.targetName}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div>{fmtDate(alert.dueDate)}</div>
                    <div className="text-xs text-muted-foreground">Ngưỡng: {alert.warningThresholdDays} ngày</div>
                  </td>
                  <td className="py-3 px-4 text-center">
                    {alert.daysLeft === undefined ? '—' : alert.daysLeft < 0 ? `${Math.abs(alert.daysLeft)} ngày quá hạn` : `${alert.daysLeft} ngày`}
                  </td>
                  <td className="py-3 px-4"><StatusBadge status={alert.effectiveStatus} /></td>
                  <td className="py-3 px-4">
                    <div>{alert.responsibleUnit}</div>
                    {alert.responsiblePerson && <div className="text-xs text-muted-foreground">{alert.responsiblePerson}</div>}
                  </td>
                  <td className="py-3 px-4"><WorkflowBadge status={alert.alertStatus} /></td>
                  <td className="py-3 px-4 text-center">
                    <Button variant="ghost" size="icon" onClick={() => setSelectedAlert(alert)}>
                      <Eye className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {selectedAlert && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b bg-muted/30 flex items-center justify-between">
              <h3 className="font-semibold flex items-center gap-2">
                <Bell className="w-5 h-5 text-primary" />
                Chi tiết cảnh báo: {selectedAlert.targetCode}
              </h3>
              <Button variant="ghost" size="icon" onClick={() => setSelectedAlert(null)}>
                <XCircle className="w-5 h-5" />
              </Button>
            </div>
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs">Loại hồ sơ</p>
                  <p className="font-medium">{TARGET_TYPE_LABELS[selectedAlert.targetType]}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Mã hồ sơ</p>
                  <p className="font-mono font-medium">{selectedAlert.targetCode}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-muted-foreground text-xs">Tên hồ sơ</p>
                  <p className="font-medium">{selectedAlert.targetName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Ngày đến hạn</p>
                  <p>{fmtDate(selectedAlert.dueDate)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Ngưỡng cảnh báo</p>
                  <p>{selectedAlert.warningThresholdDays} ngày</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Đơn vị phụ trách</p>
                  <p>{selectedAlert.responsibleUnit}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Người phụ trách</p>
                  <p>{selectedAlert.responsiblePerson || '—'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">CAPA liên quan</p>
                  <p>{selectedAlert.relatedCapaId || '—'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Cập nhật gần nhất</p>
                  <p>{fmtDate(selectedAlert.updatedAt)}</p>
                </div>
              </div>

              <div className="p-3 rounded-lg border bg-muted/20">
                <p className="text-xs text-muted-foreground mb-1">Ghi chú xử lý</p>
                <p className="text-sm">{selectedAlert.notes || '—'}</p>
              </div>

              <div className="flex flex-wrap gap-2 justify-end">
                <Button variant="outline" onClick={() => updateAlertStatus(selectedAlert.id, 'seen')}>Đã xem</Button>
                <Button variant="outline" onClick={() => updateAlertStatus(selectedAlert.id, 'in_progress')}>Đang xử lý</Button>
                <Button onClick={() => updateAlertStatus(selectedAlert.id, 'completed')}>Hoàn tất</Button>
                <Button variant="outline" className="gap-1">
                  <Link2 className="w-4 h-4" />
                  Mở hồ sơ gốc
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
