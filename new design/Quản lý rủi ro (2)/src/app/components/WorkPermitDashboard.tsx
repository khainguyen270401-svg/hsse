import { useState } from 'react';
import { WorkPermit, PERMIT_TYPES, PERMIT_STATUS_LABELS } from './WorkPermitTypes';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Eye, FileText, CheckCircle, Clock, XCircle, AlertTriangle, Building2, Wrench, Smartphone } from 'lucide-react';

interface WorkPermitDashboardProps {
  permits: WorkPermit[];
  onViewPermit: (permit: WorkPermit) => void;
}

export function WorkPermitDashboard({ permits, onViewPermit }: WorkPermitDashboardProps) {
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterIssuer, setFilterIssuer] = useState('');

  const getPermitTypeLabel = (type: WorkPermit['permitType']) =>
    PERMIT_TYPES.find((t) => t.value === type)?.label || type;

  // Statistics
  const activePermits = permits.filter((p) => p.status === 'active').length;
  const pendingApproval = permits.filter((p) => p.status === 'pending-approval').length;
  const fieldPhase = permits.filter((p) => ['field-setup', 'field-ready'].includes(p.status)).length;
  const expiringSoon = permits.filter((p) => {
    if (!['active', 'field-ready'].includes(p.status)) return false;
    const hours = (new Date(p.validTo).getTime() - Date.now()) / 3600000;
    return hours > 0 && hours <= 24;
  }).length;
  const closedToday = permits.filter((p) => {
    if (p.status !== 'closed' || !p.closedDate) return false;
    return new Date(p.closedDate).toDateString() === new Date().toDateString();
  }).length;

  const internalCount = permits.filter((p) => p.issuerType === 'internal').length;
  const contractorCount = permits.filter((p) => p.issuerType === 'contractor').length;
  const cmmsCount = permits.filter((p) => p.sourceType === 'cmms').length;

  const filtered = permits.filter((p) => {
    if (filterType && p.permitType !== filterType) return false;
    if (filterStatus && p.status !== filterStatus) return false;
    if (filterIssuer && p.issuerType !== filterIssuer) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* KPI row 1 */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Đang thi công</p>
          <p className="text-2xl mt-1">{activePermits}</p>
          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mt-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
          </div>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Chờ phê duyệt</p>
          <p className="text-2xl mt-1">{pendingApproval}</p>
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mt-2">
            <Clock className="w-4 h-4 text-blue-600" />
          </div>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Đang xác nhận hiện trường</p>
          <p className="text-2xl mt-1">{fieldPhase}</p>
          <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center mt-2">
            <Smartphone className="w-4 h-4 text-teal-600" />
          </div>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Sắp hết hạn (24h)</p>
          <p className="text-2xl mt-1">{expiringSoon}</p>
          <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center mt-2">
            <AlertTriangle className="w-4 h-4 text-yellow-600" />
          </div>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Đóng hôm nay</p>
          <p className="text-2xl mt-1">{closedToday}</p>
          <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center mt-2">
            <FileText className="w-4 h-4 text-gray-600" />
          </div>
        </Card>
      </div>

      {/* KPI row 2: by type */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {PERMIT_TYPES.slice(0, 4).map((type) => (
          <Card key={type.value} className="p-4">
            <p className="text-sm text-muted-foreground mb-1">{type.icon} {type.label}</p>
            <p className="text-3xl">{permits.filter((p) => p.permitType === type.value).length}</p>
          </Card>
        ))}
      </div>

      {/* Source & issuer stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Nội bộ</p>
              <p className="text-xl">{internalCount}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
              <Building2 className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Nhà thầu</p>
              <p className="text-xl">{contractorCount}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
              <Wrench className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Từ CMMS</p>
              <p className="text-xl">{cmmsCount}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Table */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <h3>Danh sách giấy phép làm việc</h3>
          <div className="flex gap-2 flex-wrap">
            <select
              value={filterIssuer}
              onChange={(e) => setFilterIssuer(e.target.value)}
              className="px-3 py-2 border border-border rounded-md bg-background text-sm"
            >
              <option value="">Nội bộ + Nhà thầu</option>
              <option value="internal">Nội bộ</option>
              <option value="contractor">Nhà thầu</option>
            </select>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 border border-border rounded-md bg-background text-sm"
            >
              <option value="">Tất cả loại</option>
              {PERMIT_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.icon} {type.label}
                </option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-border rounded-md bg-background text-sm"
            >
              <option value="">Tất cả trạng thái</option>
              {Object.entries(PERMIT_STATUS_LABELS).map(([key, val]) => (
                <option key={key} value={key}>{val.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-3 text-sm">Số GP</th>
                <th className="text-left py-3 px-3 text-sm">Loại</th>
                <th className="text-left py-3 px-3 text-sm">Công việc</th>
                <th className="text-left py-3 px-3 text-sm">Địa điểm</th>
                <th className="text-left py-3 px-3 text-sm">Đơn vị</th>
                <th className="text-left py-3 px-3 text-sm">Hiệu lực</th>
                <th className="text-center py-3 px-3 text-sm">NLĐ</th>
                <th className="text-left py-3 px-3 text-sm">Trạng thái</th>
                <th className="text-center py-3 px-3 text-sm"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-8 text-muted-foreground">
                    Chưa có giấy phép làm việc nào
                  </td>
                </tr>
              ) : (
                filtered.map((permit) => {
                  const statusInfo = PERMIT_STATUS_LABELS[permit.status];
                  const isExpiringSoon =
                    ['active', 'field-ready'].includes(permit.status) &&
                    (new Date(permit.validTo).getTime() - Date.now()) < 86400000;

                  return (
                    <tr key={permit.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                      <td className="py-3 px-3">
                        <div className="text-sm text-primary">{permit.permitNumber}</div>
                        {permit.sourceType === 'cmms' && (
                          <div className="flex items-center gap-1 mt-0.5">
                            <Wrench className="w-3 h-3 text-purple-500" />
                            <span className="text-xs text-purple-600">{permit.cmmsWorkOrderCode}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <Badge variant="outline" className="text-xs">{getPermitTypeLabel(permit.permitType)}</Badge>
                      </td>
                      <td className="py-3 px-3 max-w-xs">
                        <div className="truncate text-sm">{permit.workDescription}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-sm">{permit.location}</div>
                        <div className="text-xs text-muted-foreground">{permit.area}</div>
                      </td>
                      <td className="py-3 px-3">
                        {permit.issuerType === 'contractor' ? (
                          <div className="flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5 text-orange-500" />
                            <span className="text-xs text-orange-700">{permit.contractorName || 'Nhà thầu'}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-blue-700">Nội bộ</span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-xs">
                          <div>{new Date(permit.validFrom).toLocaleDateString('vi-VN')}</div>
                          <div className="text-muted-foreground">→ {new Date(permit.validTo).toLocaleDateString('vi-VN')}</div>
                          {isExpiringSoon && (
                            <div className="flex items-center gap-1 text-red-600 mt-0.5">
                              <AlertTriangle className="w-3 h-3" />
                              <span>Sắp hết hạn</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center text-sm">{permit.workers.length}</td>
                      <td className="py-3 px-3">
                        <span className={`text-xs px-2 py-0.5 rounded ${statusInfo.color}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <Button size="sm" variant="ghost" onClick={() => onViewPermit(permit)}>
                          <Eye className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
