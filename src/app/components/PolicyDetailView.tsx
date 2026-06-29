// ─── Policy Detail View ──────────────────────────────────────────────────────────
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  X, Edit, Trash2, Calendar, Building2, FileBadge2, AlertTriangle,
  CheckCircle2, Clock, XCircle, Shield, History, Bell,
} from 'lucide-react';
import {
  License,
  LICENSE_TYPE_LABELS,
  LICENSE_STATUS_LABELS,
  LICENSE_STATUS_COLORS,
  LICENSE_STATUS_BG,
  PRIORITY_LABELS,
  PRIORITY_COLORS,
  SCOPE_LABELS,
  computeDaysLeft,
  computeLicenseStatus,
  formatCurrency,
} from './PolicyTypes';

interface PolicyDetailViewProps {
  license: License;
  onClose: () => void;
  onEdit: (license: License) => void;
  onDelete: (id: string) => void;
}

function fmtDate(d?: string) {
  if (!d || d === '—') return '—';
  return new Date(d).toLocaleDateString('vi-VN');
}

export function PolicyDetailView({ license, onClose, onEdit, onDelete }: PolicyDetailViewProps) {
  const daysLeft = computeDaysLeft(license.expDate);
  const computedStatus = computeLicenseStatus(daysLeft, license.status);
  const isExpired = daysLeft < 0;
  const isWarning = daysLeft >= 0 && daysLeft <= 30;

  const statusConfig = {
    con_hieu_luc: { icon: CheckCircle2, bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
    sap_het_han: { icon: Clock, bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' },
    het_han: { icon: XCircle, bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
    dang_cho: { icon: Clock, bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200' },
  };

  const config = statusConfig[computedStatus];
  const StatusIcon = config.icon;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${config.bg}`}>
              <StatusIcon className={`w-5 h-5 ${config.text}`} />
            </div>
            <div>
              <h2 className="text-lg font-semibold">{license.name}</h2>
              <p className="text-xs text-muted-foreground font-mono">{license.code}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Status Cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className={`p-4 rounded-lg border ${config.bg} ${config.border}`}>
              <p className="text-xs text-muted-foreground mb-1">Trạng thái</p>
              <p className={`font-semibold ${config.text}`}>
                {LICENSE_STATUS_LABELS[computedStatus]}
              </p>
            </div>
            <div className="p-4 rounded-lg border bg-blue-50 border-blue-200">
              <p className="text-xs text-muted-foreground mb-1">Ngày hết hạn</p>
              <p className="font-semibold text-blue-700">{fmtDate(license.expDate)}</p>
            </div>
            <div className={`p-4 rounded-lg border ${isExpired ? 'bg-red-50 border-red-200' : isWarning ? 'bg-yellow-50 border-yellow-200' : 'bg-green-50 border-green-200'}`}>
              <p className="text-xs text-muted-foreground mb-1">Còn lại</p>
              <p className={`font-semibold ${isExpired ? 'text-red-700' : isWarning ? 'text-yellow-700' : 'text-green-700'}`}>
                {isExpired ? `${Math.abs(daysLeft)} ngày (Hết hạn)` : `${daysLeft} ngày`}
              </p>
            </div>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-2 gap-4">
            {/* Column 1 */}
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                Thông tin Giấy phép
              </h3>
              <div className="space-y-2">
                <InfoRow label="Loại giấy phép" value={LICENSE_TYPE_LABELS[license.type]} />
                <InfoRow label="Số giấy phép" value={license.licenseNumber || '—'} />
                <InfoRow label="Đơn vị cấp" value={license.issuer || '—'} />
                <InfoRow label="Ngày cấp" value={fmtDate(license.issueDate)} />
                <InfoRow label="Ngày gia hạn tiếp" value={fmtDate(license.renewalDate)} />
                <InfoRow
                  label="Mức ưu tiên"
                  value={
                    <span className={`px-2 py-0.5 rounded text-xs ${PRIORITY_COLORS[license.priority]}`}>
                      {PRIORITY_LABELS[license.priority]}
                    </span>
                  }
                />
                {license.fee !== undefined && (
                  <InfoRow label="Phí" value={formatCurrency(license.fee)} />
                )}
              </div>
            </div>

            {/* Column 2 */}
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                Phạm vi & Mô tả
              </h3>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Phạm vi áp dụng</p>
                  <div className="flex flex-wrap gap-1">
                    {license.scope.length > 0 ? (
                      license.scope.map((s, i) => (
                        <span key={i} className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-xs">
                          {SCOPE_LABELS[s]}
                        </span>
                      ))
                    ) : (
                      <span className="text-muted-foreground text-xs">—</span>
                    )}
                  </div>
                </div>
                <InfoRow label="Ngày tạo" value={fmtDate(license.createdAt)} />
              </div>
              {license.description && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Mô tả</p>
                  <p className="text-sm">{license.description}</p>
                </div>
              )}
              {license.requirements && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Yêu cầu thực hiện</p>
                  <p className="text-sm">{license.requirements}</p>
                </div>
              )}
            </div>
          </div>

          {/* Timeline Activity Log */}
          {license.activityLog && license.activityLog.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                <History className="w-4 h-4" />Nhật ký hoạt động
              </h3>
              <div className="space-y-2 pl-2">
                {license.activityLog.map((log, index) => (
                  <div key={log.id} className="flex gap-3 items-start">
                    <div className="relative">
                      <div className={`w-2 h-2 rounded-full mt-2 ${
                        log.action === 'created' ? 'bg-green-500' :
                        log.action === 'expired' ? 'bg-red-500' :
                        log.action === 'renewed' ? 'bg-blue-500' :
                        log.action === 'reminder' ? 'bg-yellow-500' :
                        'bg-gray-400'
                      }`} />
                      {index < license.activityLog!.length - 1 && (
                        <div className="absolute top-3 left-1 w-px h-full bg-border" />
                      )}
                    </div>
                    <div className="flex-1 pb-3">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">{log.description}</p>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {fmtDate(log.date)}
                        </span>
                        {log.performedBy && (
                          <span className="flex items-center gap-1">
                            <Shield className="w-3 h-3" />
                            {log.performedBy}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between p-4 border-t bg-muted/30">
          <Button variant="outline" className="gap-2">
            <Bell className="w-4 h-4" />Đặt nhắc nhở
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2" onClick={() => onEdit(license)}>
              <Edit className="w-4 h-4" />Sửa
            </Button>
            <Button variant="destructive" className="gap-2" onClick={() => onDelete(license.id)}>
              <Trash2 className="w-4 h-4" />Xóa
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between items-start">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium text-right">{value}</p>
    </div>
  );
}
