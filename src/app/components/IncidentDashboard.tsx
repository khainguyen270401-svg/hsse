import { Incident } from './IncidentForm';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { AlertTriangle, Eye, TrendingDown, Users, Clock, CheckCircle2 } from 'lucide-react';
import type { HealthRecord } from './HealthRecordTypes';

interface IncidentDashboardProps {
  incidents: Incident[];
  onViewIncident: (incident: Incident) => void;
  totalEmployees?: number;
  totalHoursWorked?: number;
  healthRecords?: HealthRecord[];
}

export function IncidentDashboard({ incidents, onViewIncident, totalEmployees = 1000, totalHoursWorked = 2000000, healthRecords = [] }: IncidentDashboardProps) {
  const getSeverityBadge = (severity: Incident['severity']) => {
    const severityMap = {
      minor: { label: 'Nhẹ', variant: 'secondary' as const, color: 'bg-green-100 text-green-800' },
      moderate: { label: 'Trung bình', variant: 'secondary' as const, color: 'bg-yellow-100 text-yellow-800' },
      serious: { label: 'Nghiêm trọng', variant: 'destructive' as const, color: 'bg-orange-100 text-orange-800' },
      critical: { label: 'Rất nghiêm trọng', variant: 'destructive' as const, color: 'bg-red-100 text-red-800' },
      fatal: { label: 'Tử vong', variant: 'destructive' as const, color: 'bg-red-600 text-white' },
    };
    return severityMap[severity];
  };

  const getTypeBadge = (type: Incident['incidentType']) => {
    const typeMap = {
      accident: { label: 'Tai nạn', variant: 'destructive' as const },
      'near-miss': { label: 'Near-miss', variant: 'secondary' as const },
      'unsafe-act': { label: 'Hành vi KAT', variant: 'outline' as const },
      'unsafe-condition': { label: 'Điều kiện KAT', variant: 'outline' as const },
      incident: { label: 'Sự cố', variant: 'default' as const },
    };
    return typeMap[type];
  };

  const getStatusBadge = (status: Incident['status']) => {
    const statusMap = {
      new: { label: 'Mới', variant: 'secondary' as const, icon: Clock },
      investigating: { label: 'Đang xử lý', variant: 'default' as const, icon: Users },
      closed: { label: 'Đã đóng', variant: 'outline' as const, icon: CheckCircle2 },
    };
    return statusMap[status];
  };

  // Calculate safety metrics
  const accidents = incidents.filter((i) => i.incidentType === 'accident');
  const nearMisses = incidents.filter((i) => i.incidentType === 'near-miss');
  const unsafeActs = incidents.filter((i) => i.incidentType === 'unsafe-act');
  const unsafeConditions = incidents.filter((i) => i.incidentType === 'unsafe-condition');

  const lostTimeInjuries = accidents.filter((i) => (i.daysLost || 0) > 0).length;
  const totalDaysLost = accidents.reduce((sum, i) => sum + (i.daysLost || 0), 0);

  // LTIR: Lost Time Injury Rate = (Lost Time Injuries × 200,000) / Total Hours Worked
  const LTIR = ((lostTimeInjuries * 200000) / totalHoursWorked).toFixed(2);

  // TRIR: Total Recordable Incident Rate = (Total Recordable Incidents × 200,000) / Total Hours Worked
  const totalRecordable = accidents.length;
  const TRIR = ((totalRecordable * 200000) / totalHoursWorked).toFixed(2);

  // Severity Rate = (Total Days Lost × 200,000) / Total Hours Worked
  const severityRate = ((totalDaysLost * 200000) / totalHoursWorked).toFixed(2);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">LTIR</p>
              <p className="text-2xl mt-1">{LTIR}</p>
              <p className="text-xs text-muted-foreground mt-1">Lost Time Injury Rate</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">TRIR</p>
              <p className="text-2xl mt-1">{TRIR}</p>
              <p className="text-xs text-muted-foreground mt-1">Total Recordable Incident Rate</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Severity Rate</p>
              <p className="text-2xl mt-1">{severityRate}</p>
              <p className="text-xs text-muted-foreground mt-1">Mức độ nghiêm trọng</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Tổng ngày nghỉ</p>
              <p className="text-2xl mt-1">{totalDaysLost}</p>
              <p className="text-xs text-muted-foreground mt-1">Days Lost</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-sm text-muted-foreground mb-1">Tai nạn lao động</p>
          <p className="text-3xl">{accidents.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground mb-1">Near-miss</p>
          <p className="text-3xl">{nearMisses.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground mb-1">Hành vi không an toàn</p>
          <p className="text-3xl">{unsafeActs.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground mb-1">Điều kiện không an toàn</p>
          <p className="text-3xl">{unsafeConditions.length}</p>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3>Danh sách sự cố</h3>
          <div className="flex gap-2">
            <select className="px-3 py-2 border border-border rounded-md bg-background text-sm">
              <option value="">Tất cả loại</option>
              <option value="accident">Tai nạn</option>
              <option value="near-miss">Near-miss</option>
              <option value="unsafe-act">Hành vi KAT</option>
              <option value="unsafe-condition">Điều kiện KAT</option>
            </select>
            <select className="px-3 py-2 border border-border rounded-md bg-background text-sm">
              <option value="">Tất cả trạng thái</option>
              <option value="new">Mới</option>
              <option value="investigating">Đang xử lý</option>
              <option value="closed">Đã đóng</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4">Mã sự cố</th>
                <th className="text-left py-3 px-4">Ngày/Giờ</th>
                <th className="text-left py-3 px-4">Địa điểm</th>
                <th className="text-left py-3 px-4">Loại</th>
                <th className="text-left py-3 px-4">Mức độ</th>
                <th className="text-left py-3 px-4">Mô tả</th>
                <th className="text-left py-3 px-4">Người báo cáo</th>
                <th className="text-left py-3 px-4">Trạng thái</th>
                <th className="text-center py-3 px-4">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {incidents.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-8 text-muted-foreground">
                    Chưa có sự cố nào được ghi nhận
                  </td>
                </tr>
              ) : (
                incidents.map((incident) => {
                  const severity = getSeverityBadge(incident.severity);
                  const type = getTypeBadge(incident.incidentType);
                  const status = getStatusBadge(incident.status);
                  const StatusIcon = status.icon;

                  return (
                    <tr key={incident.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                      <td className="py-3 px-4">
                        <span className="text-sm text-primary">{incident.incidentCode}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm">
                          <div>{incident.incidentDate}</div>
                          <div className="text-muted-foreground">{incident.incidentTime}</div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm">{incident.location}</span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={type.variant}>{type.label}</Badge>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2 py-1 rounded ${severity.color}`}>
                          {severity.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        <div className="truncate text-sm">{incident.description}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm">{incident.reporter}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <StatusIcon className="w-4 h-4" />
                          <Badge variant={status.variant}>{status.label}</Badge>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onViewIncident(incident)}
                        >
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
