import { useState } from 'react';
import { CAPA } from './CAPAForm';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Eye, AlertCircle, CheckCircle2, Clock, TrendingUp, ListTodo, BarChart2 } from 'lucide-react';
import { CAPAStatisticsReport } from './CAPAStatisticsReport';
import type { HealthRecord } from './HealthRecordTypes';

type DashTab = 'list' | 'statistics';

interface CAPADashboardProps {
  capas: CAPA[];
  onViewCAPA: (capa: CAPA) => void;
  healthRecords?: HealthRecord[];
}

export function CAPADashboard({ capas, onViewCAPA, healthRecords = [] }: CAPADashboardProps) {
  const [dashTab, setDashTab] = useState<DashTab>('list');
  const getPriorityBadge = (priority: CAPA['priority']) => {
    const priorityMap = {
      low: { label: 'Thấp', color: 'bg-green-100 text-green-800', variant: 'secondary' as const },
      medium: { label: 'Trung bình', color: 'bg-yellow-100 text-yellow-800', variant: 'secondary' as const },
      high: { label: 'Cao', color: 'bg-orange-100 text-orange-800', variant: 'destructive' as const },
      critical: { label: 'Khẩn cấp', color: 'bg-red-600 text-white', variant: 'destructive' as const },
    };
    return priorityMap[priority];
  };

  const getStatusBadge = (status: CAPA['status']) => {
    const statusMap = {
      'not-started': { label: 'Chưa làm', variant: 'outline' as const, icon: ListTodo },
      'in-progress': { label: 'Đang làm', variant: 'default' as const, icon: TrendingUp },
      'completed': { label: 'Hoàn thành', variant: 'secondary' as const, icon: CheckCircle2 },
      'overdue': { label: 'Quá hạn', variant: 'destructive' as const, icon: AlertCircle },
      'verified': { label: 'Đã xác nhận', variant: 'default' as const, icon: CheckCircle2 },
    };
    return statusMap[status];
  };

  const getSourceLabel = (source: CAPA['source']) => {
    const sourceMap = {
      incident: 'Sự cố',
      'near-miss': 'Near-miss',
      audit: 'Audit',
      inspection: 'Kiểm tra',
      'risk-assessment': 'Đánh giá rủi ro',
      health: 'Sức khỏe NLĐ',
      other: 'Khác',
    };
    return sourceMap[source];
  };

  const getActionTypeLabel = (type: CAPA['actionType']) => {
    const typeMap = {
      corrective: 'Khắc phục',
      preventive: 'Phòng ngừa',
      both: 'Cả hai',
    };
    return typeMap[type];
  };

  // Calculate statistics
  const notStarted = capas.filter((c) => c.status === 'not-started').length;
  const inProgress = capas.filter((c) => c.status === 'in-progress').length;
  const completed = capas.filter((c) => c.status === 'completed').length;
  const overdue = capas.filter((c) => c.status === 'overdue').length;
  const verified = capas.filter((c) => c.status === 'verified').length;

  const totalCAPAs = capas.length;
  const completionRate = totalCAPAs > 0 ? Math.round(((completed + verified) / totalCAPAs) * 100) : 0;
  const overdueRate = totalCAPAs > 0 ? Math.round((overdue / totalCAPAs) * 100) : 0;

  const criticalCAPAs = capas.filter((c) => c.priority === 'critical').length;
  const highCAPAs = capas.filter((c) => c.priority === 'high').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Chưa làm</p>
              <p className="text-2xl mt-1">{notStarted}</p>
            </div>
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
              <ListTodo className="w-6 h-6 text-gray-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Đang làm</p>
              <p className="text-2xl mt-1">{inProgress}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Hoàn thành</p>
              <p className="text-2xl mt-1">{completed}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Quá hạn</p>
              <p className="text-2xl mt-1">{overdue}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Đã xác nhận</p>
              <p className="text-2xl mt-1">{verified}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-sm text-muted-foreground mb-1">Tổng số CAPA</p>
          <p className="text-3xl">{totalCAPAs}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground mb-1">Tỷ lệ hoàn thành</p>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl">{completionRate}%</p>
            <div className="flex-1">
              <div className="w-full bg-muted rounded-full h-2 mt-2">
                <div
                  className="bg-green-600 h-2 rounded-full transition-all"
                  style={{ width: `${completionRate}%` }}
                ></div>
              </div>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground mb-1">CAPA ưu tiên cao</p>
          <p className="text-3xl text-orange-600">{highCAPAs}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground mb-1">CAPA khẩn cấp</p>
          <p className="text-3xl text-red-600">{criticalCAPAs}</p>
        </Card>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-2">
        <button
          onClick={() => setDashTab('list')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
            dashTab === 'list' ? 'bg-blue-600 text-white shadow' : 'bg-muted text-muted-foreground hover:bg-muted/80'
          }`}
        >
          <ListTodo className="w-4 h-4" />
          Danh sách CAPA
        </button>
        <button
          onClick={() => setDashTab('statistics')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
            dashTab === 'statistics' ? 'bg-blue-600 text-white shadow' : 'bg-muted text-muted-foreground hover:bg-muted/80'
          }`}
        >
          <BarChart2 className="w-4 h-4" />
          Báo cáo Thống kê
        </button>
      </div>

      {dashTab === 'statistics' && <CAPAStatisticsReport capas={capas} />}

      {dashTab === 'list' && <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3>Danh sách CAPA</h3>
          <div className="flex gap-2">
            <select className="px-3 py-2 border border-border rounded-md bg-background text-sm">
              <option value="">Tất cả trạng thái</option>
              <option value="not-started">Chưa làm</option>
              <option value="in-progress">Đang làm</option>
              <option value="completed">Hoàn thành</option>
              <option value="overdue">Quá hạn</option>
              <option value="verified">Đã xác nhận</option>
            </select>
            <select className="px-3 py-2 border border-border rounded-md bg-background text-sm">
              <option value="">Tất cả ưu tiên</option>
              <option value="critical">Khẩn cấp</option>
              <option value="high">Cao</option>
              <option value="medium">Trung bình</option>
              <option value="low">Thấp</option>
            </select>
            <select className="px-3 py-2 border border-border rounded-md bg-background text-sm">
              <option value="">Tất cả nguồn</option>
              <option value="incident">Sự cố</option>
              <option value="near-miss">Near-miss</option>
              <option value="audit">Audit</option>
              <option value="inspection">Kiểm tra</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4">Mã CAPA</th>
                <th className="text-left py-3 px-4">Nguồn</th>
                <th className="text-left py-3 px-4">Vấn đề</th>
                <th className="text-left py-3 px-4">Loại</th>
                <th className="text-left py-3 px-4">Người chịu trách nhiệm</th>
                <th className="text-left py-3 px-4">Thời hạn</th>
                <th className="text-center py-3 px-4">Tiến độ</th>
                <th className="text-left py-3 px-4">Ưu tiên</th>
                <th className="text-left py-3 px-4">Trạng thái</th>
                <th className="text-center py-3 px-4">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {capas.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-8 text-muted-foreground">
                    Chưa có CAPA nào được tạo
                  </td>
                </tr>
              ) : (
                capas.map((capa) => {
                  const priority = getPriorityBadge(capa.priority);
                  const status = getStatusBadge(capa.status);
                  const StatusIcon = status.icon;
                  const isOverdue = capa.status === 'overdue' || (capa.status !== 'completed' && capa.status !== 'verified' && new Date(capa.dueDate) < new Date());

                  return (
                    <tr key={capa.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                      <td className="py-3 px-4">
                        <span className="text-sm text-primary">{capa.capaCode}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm">
                          <div>{getSourceLabel(capa.source)}</div>
                          {capa.sourceReference && (
                            <div className="text-xs text-muted-foreground">{capa.sourceReference}</div>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        <div className="truncate text-sm">{capa.problemDescription}</div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="outline">{getActionTypeLabel(capa.actionType)}</Badge>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm">{capa.assignedTo}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm">
                          <div className={isOverdue ? 'text-red-600' : ''}>{capa.dueDate}</div>
                          {isOverdue && (
                            <div className="text-xs text-red-600 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Quá hạn
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-col items-center gap-1">
                          <div className="w-full bg-muted rounded-full h-2">
                            <div
                              className={`h-2 rounded-full transition-all ${
                                capa.progress === 100 ? 'bg-green-600' : 'bg-blue-600'
                              }`}
                              style={{ width: `${capa.progress}%` }}
                            ></div>
                          </div>
                          <span className="text-xs text-muted-foreground">{capa.progress}%</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2 py-1 rounded ${priority.color}`}>
                          {priority.label}
                        </span>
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
                          onClick={() => onViewCAPA(capa)}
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
      </Card>}
    </div>
  );
}
