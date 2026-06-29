import { Incident, IncidentScope, IncidentCategory } from './IncidentForm';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { TrendingUp, TrendingDown, BarChart3, PieChart, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

interface IncidentStatisticsReportProps {
  incidents: Incident[];
}

export function IncidentStatisticsReport({ incidents }: IncidentStatisticsReportProps) {
  // Thống kê theo phạm vi
  const internalIncidents = incidents.filter((i) => i.scope === 'internal');
  const contractorIncidents = incidents.filter((i) => i.scope === 'contractor');

  // Thống kê theo phân loại
  const categoryCounts = incidents.reduce((acc, inc) => {
    acc[inc.category] = (acc[inc.category] || 0) + 1;
    return acc;
  }, {} as Record<IncidentCategory, number>);

  const categoryLabels: Record<IncidentCategory, string> = {
    environment: 'Môi trường',
    fire_safety: 'PCCC',
    occupational_safety: 'An toàn lao động',
    security: 'An ninh',
    other: 'Khác',
  };

  // Thống kê sự cố lặp lại
  const recurringIncidents = incidents.filter((i) => i.isRecurring);

  // Thống kê trạng thái điều tra
  const newIncidents = incidents.filter((i) => i.status === 'new');
  const investigatingIncidents = incidents.filter((i) => i.status === 'investigating');
  const closedIncidents = incidents.filter((i) => i.status === 'closed');

  // Thống kê TNLĐ theo mức độ
  const accidents = incidents.filter((i) => i.incidentType === 'accident');
  const accidentsBySeverity = accidents.reduce((acc, inc) => {
    const level = inc.injurySeverityLevel || 'unknown';
    acc[level] = (acc[level] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Thống kê Nearmiss
  const nearmissIncidents = incidents.filter((i) => i.incidentType === 'near-miss');
  const safetyNearmiss = nearmissIncidents.filter((i) => i.nearmissType === 'safety');
  const techNearmiss = nearmissIncidents.filter((i) => i.nearmissType === 'technology_equipment');

  // Thống kê biện pháp khắc phục
  const incidentsWithCorrectiveActions = incidents.filter(
    (i) => i.correctiveActions && i.correctiveActions.length > 0
  );

  // Tỷ lệ hoàn thành
  const completionRate = incidents.length > 0 ? (closedIncidents.length / incidents.length) * 100 : 0;

  // Tỷ lệ sự cố lặp lại
  const recurringRate = incidents.length > 0 ? (recurringIncidents.length / incidents.length) * 100 : 0;

  // Các sự cố chưa xác định đội điều tra (cần chờ phân loại từ module sức khỏe)
  const pendingClassification = accidents.filter((i) => !i.injurySeverityLevel);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Tổng sự cố</p>
              <p className="text-3xl mt-1">{incidents.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Đã đóng</p>
              <p className="text-3xl mt-1">{closedIncidents.length}</p>
              <p className="text-xs text-green-600 mt-1">{completionRate.toFixed(1)}% hoàn thành</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Đang xử lý</p>
              <p className="text-3xl mt-1">{investigatingIncidents.length}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Sự cố lặp lại</p>
              <p className="text-3xl mt-1">{recurringIncidents.length}</p>
              <p className="text-xs text-destructive mt-1">{recurringRate.toFixed(1)}% lặp lại</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="mb-4 flex items-center gap-2">
            <PieChart className="w-5 h-5" />
            Thống kê theo Phạm vi
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-muted rounded">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-blue-500 rounded-full" />
                <span>Nội bộ</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">{internalIncidents.length}</span>
                <span className="text-sm text-muted-foreground">
                  ({((internalIncidents.length / incidents.length) * 100).toFixed(0)}%)
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-muted rounded">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-orange-500 rounded-full" />
                <span>Nhà thầu</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">{contractorIncidents.length}</span>
                <span className="text-sm text-muted-foreground">
                  ({((contractorIncidents.length / incidents.length) * 100).toFixed(0)}%)
                </span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Thống kê theo Phân loại
          </h3>
          <div className="space-y-3">
            {Object.entries(categoryCounts).map(([category, count]) => (
              <div key={category} className="flex items-center justify-between">
                <span className="text-sm">{categoryLabels[category as IncidentCategory]}</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-muted rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-primary h-full"
                      style={{ width: `${(count / incidents.length) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm w-12 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="mb-4">Tai nạn lao động theo Mức độ</h3>
          <div className="space-y-3">
            {Object.entries(accidentsBySeverity).map(([level, count]) => {
              const labels: Record<string, { label: string; color: string }> = {
                minor: { label: 'Nhẹ', color: 'bg-green-500' },
                level_1: { label: 'Nặng cấp 1', color: 'bg-yellow-500' },
                level_2: { label: 'Nặng cấp 2', color: 'bg-orange-500' },
                level_3: { label: 'Nặng cấp 3', color: 'bg-red-500' },
                fatal: { label: 'Nghiêm trọng/Tử vong', color: 'bg-red-800' },
                unknown: { label: 'Chưa phân loại', color: 'bg-gray-400' },
              };
              const info = labels[level] || labels.unknown;

              return (
                <div key={level} className="flex items-center justify-between p-3 bg-muted rounded">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 ${info.color} rounded-full`} />
                    <span className="text-sm">{info.label}</span>
                  </div>
                  <span className="text-lg">{count}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 p-3 bg-muted rounded">
            <p className="text-sm">
              <span className="font-medium">Tổng TNLĐ:</span> {accidents.length}
            </p>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="mb-4">Nearmiss</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-muted rounded">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-orange-500 rounded-full" />
                <span className="text-sm">Nearmiss An toàn</span>
              </div>
              <span className="text-lg">{safetyNearmiss.length}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-muted rounded">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-blue-500 rounded-full" />
                <span className="text-sm">Nearmiss Công nghệ/Thiết bị</span>
              </div>
              <span className="text-lg">{techNearmiss.length}</span>
            </div>
            <div className="mt-4 p-3 bg-muted rounded">
              <p className="text-sm">
                <span className="font-medium">Tổng Nearmiss:</span> {nearmissIncidents.length}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Biện pháp khắc phục */}
      <Card className="p-6">
        <h3 className="mb-4">Biện pháp khắc phục</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-muted rounded">
            <p className="text-sm text-muted-foreground">Đã có biện pháp</p>
            <p className="text-3xl mt-2">{incidentsWithCorrectiveActions.length}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {((incidentsWithCorrectiveActions.length / incidents.length) * 100).toFixed(0)}% sự cố
            </p>
          </div>
          <div className="p-4 bg-muted rounded">
            <p className="text-sm text-muted-foreground">Chưa có biện pháp</p>
            <p className="text-3xl mt-2">{incidents.length - incidentsWithCorrectiveActions.length}</p>
          </div>
          <div className="p-4 bg-muted rounded">
            <p className="text-sm text-muted-foreground">Tỷ lệ thực hiện</p>
            <p className="text-3xl mt-2">
              {((incidentsWithCorrectiveActions.length / incidents.length) * 100).toFixed(0)}%
            </p>
          </div>
        </div>
      </Card>

      {/* Cảnh báo */}
      {pendingClassification.length > 0 && (
        <Card className="p-6 bg-yellow-50 border-yellow-200">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-600 mt-1" />
            <div>
              <h4 className="text-yellow-900 mb-2">Cần phân loại mức độ TNLĐ</h4>
              <p className="text-sm text-yellow-700 mb-3">
                Có {pendingClassification.length} tai nạn lao động đang chờ module Sức khỏe phân loại mức độ thương tích
                để xác định đầu mối điều tra.
              </p>
              <div className="space-y-2">
                {pendingClassification.map((inc) => (
                  <div key={inc.id} className="flex items-center gap-2 text-sm">
                    <Badge variant="outline">{inc.incidentCode}</Badge>
                    <span className="text-yellow-800">{inc.description.substring(0, 60)}...</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Sự cố lặp lại */}
      {recurringIncidents.length > 0 && (
        <Card className="p-6 bg-red-50 border-red-200">
          <div className="flex items-start gap-3">
            <TrendingUp className="w-5 h-5 text-red-600 mt-1" />
            <div className="flex-1">
              <h4 className="text-red-900 mb-2">Sự cố lặp lại cần ưu tiên xử lý</h4>
              <p className="text-sm text-red-700 mb-3">
                {recurringIncidents.length} sự cố lặp lại ({recurringRate.toFixed(1)}% tổng số sự cố) - Cần rà soát
                biện pháp phòng ngừa
              </p>
              <div className="space-y-2">
                {recurringIncidents.slice(0, 5).map((inc) => (
                  <div key={inc.id} className="p-3 bg-white rounded border border-red-200">
                    <div className="flex items-center justify-between mb-1">
                      <Badge variant="destructive">{inc.incidentCode}</Badge>
                      {inc.previousIncidentRef && (
                        <span className="text-xs text-red-700">Liên quan: {inc.previousIncidentRef}</span>
                      )}
                    </div>
                    <p className="text-sm text-red-900">{inc.description.substring(0, 80)}...</p>
                    {inc.recurringReason && (
                      <p className="text-xs text-red-700 mt-1">Lý do lặp: {inc.recurringReason}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
