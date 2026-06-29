import { useState } from 'react';
import { Incident } from './IncidentForm';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  AlertTriangle, Eye, TrendingDown, Users, Clock, CheckCircle2,
  BarChart3, DollarSign, Heart, Wrench, Factory, FileText,
  XCircle, ExternalLink, ShieldAlert, TrendingUp,
} from 'lucide-react';

interface IncidentDashboardProps {
  incidents: Incident[];
  onViewIncident: (incident: Incident) => void;
  totalEmployees?: number;
  totalHoursWorked?: number;
}

function formatVND(amount: number) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(amount);
}

interface CorrectiveMeasure {
  id: string;
  incidentId: string;
  incidentCode: string;
  actionType: 'immediate' | 'corrective' | 'preventive';
  description: string;
  assignedTo: string;
  department: string;
  dueDate: string;
  completedDate?: string;
  status: 'pending' | 'in-progress' | 'completed' | 'overdue';
  completion: number;
}

const CORRECTIVE_MEASURES: CorrectiveMeasure[] = [
  { id: 'CM-001', incidentId: 'INC-001', incidentCode: 'INC-2026-04-001', actionType: 'immediate', description: 'Dừng máy và cách ly khu vực, sơ cứu nạn nhân, đưa đi bệnh viện', assignedTo: 'Giám sát SX', department: 'Phân xưởng SX', dueDate: '2026-04-10', completedDate: '2026-04-10', status: 'completed', completion: 100 },
  { id: 'CM-002', incidentId: 'INC-001', incidentCode: 'INC-2026-04-001', actionType: 'corrective', description: 'Xây dựng và triển khai quy trình LOTO cho tất cả thiết bị máy móc', assignedTo: 'Trưởng phòng ATMT', department: 'An toàn Môi trường', dueDate: '2026-05-15', status: 'in-progress', completion: 65 },
  { id: 'CM-003', incidentId: 'INC-001', incidentCode: 'INC-2026-04-001', actionType: 'corrective', description: 'Đào tạo lại toàn bộ công nhân vận hành về an toàn máy móc và LOTO', assignedTo: 'Phòng Đào tạo', department: 'Nhân sự', dueDate: '2026-05-20', status: 'in-progress', completion: 40 },
  { id: 'CM-004', incidentId: 'INC-001', incidentCode: 'INC-2026-04-001', actionType: 'preventive', description: 'Lắp đặt nút dừng khẩn cấp bổ sung và bộ che chắn bảo vệ trên toàn bộ dây chuyền', assignedTo: 'Trưởng phòng Kỹ thuật', department: 'Kỹ thuật', dueDate: '2026-06-01', status: 'pending', completion: 0 },
  { id: 'CM-005', incidentId: 'INC-002', incidentCode: 'INC-2026-04-002', actionType: 'immediate', description: 'Phong tỏa và kiểm tra toàn bộ hệ thống giá kệ trong kho, gia cố các vị trí yếu', assignedTo: 'Giám sát kho', department: 'Kho vận', dueDate: '2026-04-25', completedDate: '2026-04-23', status: 'completed', completion: 100 },
  { id: 'CM-006', incidentId: 'INC-002', incidentCode: 'INC-2026-04-002', actionType: 'preventive', description: 'Lập và thực hiện lịch kiểm tra định kỳ hàng tháng cho toàn bộ hệ thống giá kệ', assignedTo: 'Trưởng kho', department: 'Kho vận', dueDate: '2026-05-01', completedDate: '2026-04-28', status: 'completed', completion: 100 },
  { id: 'CM-007', incidentId: 'INC-003', incidentCode: 'INC-2026-04-003', actionType: 'immediate', description: 'Sơ tán, phong tỏa khu vực, kích hoạt đội ứng cứu sự cố hóa chất', assignedTo: 'Đội ATMT', department: 'An toàn Môi trường', dueDate: '2026-04-20', completedDate: '2026-04-20', status: 'completed', completion: 100 },
  { id: 'CM-008', incidentId: 'INC-003', incidentCode: 'INC-2026-04-003', actionType: 'corrective', description: 'Sửa chữa và kiểm định lại bồn chứa hóa chất bị rò rỉ', assignedTo: 'Đội bảo trì', department: 'Kỹ thuật', dueDate: '2026-05-10', status: 'in-progress', completion: 75 },
  { id: 'CM-009', incidentId: 'INC-003', incidentCode: 'INC-2026-04-003', actionType: 'corrective', description: 'Dọn dẹp, khử độc khu vực bị ô nhiễm hóa chất và kiểm tra môi trường', assignedTo: 'Đơn vị môi trường', department: 'An toàn Môi trường', dueDate: '2026-05-01', completedDate: '2026-04-30', status: 'completed', completion: 100 },
  { id: 'CM-010', incidentId: 'INC-003', incidentCode: 'INC-2026-04-003', actionType: 'preventive', description: 'Lắp đặt hệ thống cảm biến phát hiện rò rỉ hóa chất tự động, cảnh báo sớm', assignedTo: 'Trưởng phòng Kỹ thuật', department: 'Kỹ thuật', dueDate: '2026-07-15', status: 'pending', completion: 0 },
  { id: 'CM-011', incidentId: 'INC-003', incidentCode: 'INC-2026-04-003', actionType: 'preventive', description: 'Rà soát và kiểm định toàn bộ bồn chứa hóa chất trong nhà máy', assignedTo: 'Đơn vị kiểm định', department: 'Kỹ thuật', dueDate: '2026-06-30', status: 'pending', completion: 0 },
];

const CM_ACTION_LABELS: Record<CorrectiveMeasure['actionType'], string> = {
  immediate: 'Khẩn cấp',
  corrective: 'Khắc phục',
  preventive: 'Phòng ngừa',
};

const CM_ACTION_COLORS: Record<CorrectiveMeasure['actionType'], string> = {
  immediate: 'bg-red-100 text-red-700',
  corrective: 'bg-blue-100 text-blue-700',
  preventive: 'bg-green-100 text-green-700',
};

const CM_STATUS_LABELS: Record<CorrectiveMeasure['status'], string> = {
  pending: 'Chờ thực hiện',
  'in-progress': 'Đang thực hiện',
  completed: 'Hoàn thành',
  overdue: 'Quá hạn',
};

export function IncidentDashboard({ incidents, onViewIncident, totalEmployees = 1000, totalHoursWorked = 2000000 }: IncidentDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'cost-report'>('overview');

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

  const LTIR = ((lostTimeInjuries * 200000) / totalHoursWorked).toFixed(2);
  const totalRecordable = accidents.length;
  const TRIR = ((totalRecordable * 200000) / totalHoursWorked).toFixed(2);
  const severityRate = ((totalDaysLost * 200000) / totalHoursWorked).toFixed(2);

  return (
    <div className="space-y-5">
      {/* Tab bar */}
      <div className="flex gap-1 p-1 bg-muted/40 rounded-xl">
        <button onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${activeTab === 'overview' ? 'bg-background text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
          <BarChart3 className="w-3.5 h-3.5" /> Tổng quan
        </button>
        <button onClick={() => setActiveTab('cost-report')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${activeTab === 'cost-report' ? 'bg-background text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
          <DollarSign className="w-3.5 h-3.5" /> Chi phí thiệt hại & Biện pháp KP
        </button>
      </div>

      {/* ══ TAB: TỔNG QUAN ══ */}
      {activeTab === 'overview' && (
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
                            <Button size="sm" variant="ghost" onClick={() => onViewIncident(incident)}>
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
      )}

      {/* ══ TAB: CHI PHÍ THIỆT HẠI & BIỆN PHÁP KHẮC PHỤC ══ */}
      {activeTab === 'cost-report' && (() => {
        const incidentsWithCost = incidents.filter(i => i.costStatus !== undefined);
        const totalDamage = incidents.reduce((s, i) => s + (i.damageCost ?? 0), 0);
        const totalMedical = incidents.reduce((s, i) => s + (i.medicalCost ?? 0), 0);
        const totalComp = incidents.reduce((s, i) => s + (i.compensationAmount ?? 0), 0);
        const totalAllowance = incidents.reduce((s, i) => s + (i.allowanceAmount ?? 0), 0);
        const totalRepair = incidents.reduce((s, i) => s + (i.repairCost ?? 0), 0);
        const totalProduction = incidents.reduce((s, i) => s + (i.productionLoss ?? 0), 0);
        const totalOther = incidents.reduce((s, i) => s + (i.otherCost ?? 0), 0);
        const grandTotal = totalDamage + totalMedical + totalComp + totalAllowance + totalRepair + totalProduction + totalOther;

        const cmCompleted = CORRECTIVE_MEASURES.filter(c => c.status === 'completed').length;
        const cmInProgress = CORRECTIVE_MEASURES.filter(c => c.status === 'in-progress').length;
        const cmPending = CORRECTIVE_MEASURES.filter(c => c.status === 'pending').length;
        const cmOverdue = CORRECTIVE_MEASURES.filter(c => c.status === 'overdue').length;
        const cmCompletionRate = CORRECTIVE_MEASURES.length > 0 ? Math.round((cmCompleted / CORRECTIVE_MEASURES.length) * 100) : 0;

        const costCategories = [
          { label: 'Thiệt hại tài sản/thiết bị', value: totalDamage, icon: Factory, color: 'bg-red-500' },
          { label: 'Chi phí y tế & điều trị', value: totalMedical, icon: Heart, color: 'bg-pink-500' },
          { label: 'Bồi thường TNLĐ', value: totalComp, icon: DollarSign, color: 'bg-orange-500' },
          { label: 'Trợ cấp (ốm đau, TNLĐ)', value: totalAllowance, icon: Users, color: 'bg-amber-400' },
          { label: 'Chi phí sửa chữa & khắc phục', value: totalRepair, icon: Wrench, color: 'bg-blue-500' },
          { label: 'Thiệt hại dừng sản xuất', value: totalProduction, icon: TrendingDown, color: 'bg-purple-500' },
          { label: 'Chi phí khác', value: totalOther, icon: FileText, color: 'bg-gray-400' },
        ];
        const maxCatValue = Math.max(...costCategories.map(c => c.value), 1);

        return (
          <div className="space-y-5">
            {/* QKSK integration notice */}
            <div className="flex items-start gap-3 p-4 rounded-xl border border-blue-200 bg-blue-50/30">
              <ExternalLink className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <span className="font-medium">Liên kết Phân hệ QKSK:</span> Chi phí y tế, bồi thường và trợ cấp TNLĐ được quản lý chi tiết tại <strong>Phân hệ Quản lý Sức khỏe (QKSK)</strong> — Hồ sơ sức khỏe người lao động và Quản lý tai nạn lao động.
                Dữ liệu ở đây phản ánh chi phí phát sinh từ sự cố và được đồng bộ với hồ sơ y tế.
              </div>
            </div>

            {/* Summary stat cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { icon: ShieldAlert, label: 'Tổng thiệt hại & chi phí', value: grandTotal, sub: `${incidentsWithCost.length}/${incidents.length} sự cố có dữ liệu`, color: 'bg-red-100 text-red-600' },
                { icon: Heart, label: 'Chi phí y tế & điều trị', value: totalMedical, sub: 'Theo hồ sơ QKSK', color: 'bg-pink-100 text-pink-600' },
                { icon: DollarSign, label: 'Bồi thường & Trợ cấp TNLĐ', value: totalComp + totalAllowance, sub: 'Theo quy định pháp luật', color: 'bg-orange-100 text-orange-600' },
                { icon: Wrench, label: 'Khắc phục & Sửa chữa', value: totalRepair + totalDamage, sub: 'Tài sản + sửa chữa', color: 'bg-blue-100 text-blue-600' },
              ].map(({ icon: Icon, label, value, sub, color }) => (
                <Card key={label} className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="text-lg text-foreground leading-tight">{value > 0 ? formatVND(value) : '—'}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Cost by incident table */}
            <Card className="overflow-hidden">
              <div className="p-4 border-b border-border flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                <h4 className="text-foreground">Bảng chi phí thiệt hại, bồi thường theo sự cố</h4>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-muted/30 border-b border-border">
                    <tr>
                      <th className="text-left py-2.5 px-3 text-muted-foreground">Mã sự cố</th>
                      <th className="text-left py-2.5 px-3 text-muted-foreground">Loại / Mức độ</th>
                      <th className="text-right py-2.5 px-3 text-muted-foreground">TH Tài sản</th>
                      <th className="text-right py-2.5 px-3 text-muted-foreground">Chi phí YT</th>
                      <th className="text-right py-2.5 px-3 text-muted-foreground">Bồi thường</th>
                      <th className="text-right py-2.5 px-3 text-muted-foreground">Trợ cấp</th>
                      <th className="text-right py-2.5 px-3 text-muted-foreground">Sửa chữa</th>
                      <th className="text-right py-2.5 px-3 text-muted-foreground">Dừng SX</th>
                      <th className="text-right py-2.5 px-3 text-muted-foreground">Tổng cộng</th>
                      <th className="text-center py-2.5 px-3 text-muted-foreground">Trạng thái CP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {incidents.map((inc) => {
                      const rowTotal = (inc.damageCost ?? 0) + (inc.medicalCost ?? 0) + (inc.compensationAmount ?? 0) + (inc.allowanceAmount ?? 0) + (inc.repairCost ?? 0) + (inc.productionLoss ?? 0) + (inc.otherCost ?? 0);
                      const severity = getSeverityBadge(inc.severity);
                      const type = getTypeBadge(inc.incidentType);
                      const costStatusMap = {
                        actual: { label: 'Thực tế', cls: 'bg-green-100 text-green-700' },
                        partial: { label: 'Một phần', cls: 'bg-yellow-100 text-yellow-700' },
                        estimated: { label: 'Ước tính', cls: 'bg-blue-100 text-blue-700' },
                      };
                      const csBadge = inc.costStatus ? costStatusMap[inc.costStatus] : null;
                      return (
                        <tr key={inc.id} className="hover:bg-muted/20">
                          <td className="py-2.5 px-3">
                            <p className="text-primary font-mono">{inc.incidentCode}</p>
                            <p className="text-muted-foreground">{inc.incidentDate}</p>
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="flex flex-col gap-1">
                              <Badge variant={type.variant} className="text-xs w-fit">{type.label}</Badge>
                              <span className={`text-xs px-1.5 py-0.5 rounded w-fit ${severity.color}`}>{severity.label}</span>
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-right text-foreground">{inc.damageCost !== undefined ? formatVND(inc.damageCost) : <span className="text-muted-foreground">—</span>}</td>
                          <td className="py-2.5 px-3 text-right text-pink-600">{inc.medicalCost !== undefined ? formatVND(inc.medicalCost) : <span className="text-muted-foreground">—</span>}</td>
                          <td className="py-2.5 px-3 text-right text-orange-600">{inc.compensationAmount !== undefined ? formatVND(inc.compensationAmount) : <span className="text-muted-foreground">—</span>}</td>
                          <td className="py-2.5 px-3 text-right text-amber-600">{inc.allowanceAmount !== undefined ? formatVND(inc.allowanceAmount) : <span className="text-muted-foreground">—</span>}</td>
                          <td className="py-2.5 px-3 text-right text-blue-600">{inc.repairCost !== undefined ? formatVND(inc.repairCost) : <span className="text-muted-foreground">—</span>}</td>
                          <td className="py-2.5 px-3 text-right text-purple-600">{inc.productionLoss !== undefined ? formatVND(inc.productionLoss) : <span className="text-muted-foreground">—</span>}</td>
                          <td className="py-2.5 px-3 text-right text-foreground">{rowTotal > 0 ? <strong>{formatVND(rowTotal)}</strong> : <span className="text-muted-foreground">—</span>}</td>
                          <td className="py-2.5 px-3 text-center">
                            {csBadge
                              ? <span className={`px-2 py-0.5 rounded text-xs ${csBadge.cls}`}>{csBadge.label}</span>
                              : <span className="text-muted-foreground text-xs">Chưa ghi</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot className="bg-muted/20 border-t-2 border-border">
                    <tr>
                      <td colSpan={2} className="py-2.5 px-3 text-muted-foreground text-xs">Tổng cộng</td>
                      <td className="py-2.5 px-3 text-right text-xs text-foreground">{formatVND(totalDamage)}</td>
                      <td className="py-2.5 px-3 text-right text-xs text-pink-600">{formatVND(totalMedical)}</td>
                      <td className="py-2.5 px-3 text-right text-xs text-orange-600">{formatVND(totalComp)}</td>
                      <td className="py-2.5 px-3 text-right text-xs text-amber-600">{formatVND(totalAllowance)}</td>
                      <td className="py-2.5 px-3 text-right text-xs text-blue-600">{formatVND(totalRepair)}</td>
                      <td className="py-2.5 px-3 text-right text-xs text-purple-600">{formatVND(totalProduction)}</td>
                      <td className="py-2.5 px-3 text-right text-xs"><strong>{formatVND(grandTotal)}</strong></td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>
            </Card>

            {/* Cost category breakdown bar chart */}
            <Card className="p-5">
              <h4 className="text-foreground mb-4 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" /> Phân tích chi phí theo danh mục</h4>
              <div className="space-y-3">
                {costCategories.map(({ label, value, color }) => (
                  <div key={label} className="flex items-center gap-3 text-xs">
                    <span className="text-foreground w-48 flex-shrink-0">{label}</span>
                    <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                      <div
                        className={`h-3 rounded-full transition-all ${color}`}
                        style={{ width: `${maxCatValue > 0 ? Math.max(value > 0 ? 2 : 0, Math.round((value / maxCatValue) * 100)) : 0}%` }}
                      />
                    </div>
                    <span className="text-foreground w-32 text-right flex-shrink-0">{value > 0 ? formatVND(value) : '—'}</span>
                    <span className="text-muted-foreground w-10 text-right flex-shrink-0">{grandTotal > 0 ? `${Math.round((value / grandTotal) * 100)}%` : '—'}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-3 border-t border-border">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Tổng chi phí thiệt hại & bồi thường</span>
                  <strong className="text-foreground">{formatVND(grandTotal)}</strong>
                </div>
                <p className="text-xs text-muted-foreground mt-1">* Bao gồm chi phí ước tính và chi phí thực tế đã xác nhận</p>
              </div>
            </Card>

            {/* Corrective measures section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-foreground flex items-center gap-2"><Wrench className="w-4 h-4 text-primary" /> Theo dõi Biện pháp Khắc phục & Phòng ngừa</h4>
                <div className="flex gap-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 inline-block" /> Hoàn thành: {cmCompleted}</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500 inline-block" /> Đang TH: {cmInProgress}</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-gray-400 inline-block" /> Chờ: {cmPending}</span>
                  {cmOverdue > 0 && <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> Quá hạn: {cmOverdue}</span>}
                </div>
              </div>

              {/* Overall progress */}
              <Card className="p-4">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-sm text-foreground">Tiến độ thực hiện biện pháp KP tổng thể</span>
                  <span className={`text-sm ml-auto ${cmCompletionRate >= 80 ? 'text-green-600' : cmCompletionRate >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>{cmCompletionRate}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden flex">
                  <div className="bg-green-500 h-3 transition-all" style={{ width: `${CORRECTIVE_MEASURES.length > 0 ? (cmCompleted / CORRECTIVE_MEASURES.length) * 100 : 0}%` }} />
                  <div className="bg-blue-400 h-3 transition-all" style={{ width: `${CORRECTIVE_MEASURES.length > 0 ? (cmInProgress / CORRECTIVE_MEASURES.length) * 100 : 0}%` }} />
                  <div className="bg-gray-300 h-3 transition-all" style={{ width: `${CORRECTIVE_MEASURES.length > 0 ? (cmPending / CORRECTIVE_MEASURES.length) * 100 : 0}%` }} />
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">{cmCompleted}/{CORRECTIVE_MEASURES.length} biện pháp hoàn thành · {cmInProgress} đang thực hiện · {cmPending} chờ triển khai</p>
              </Card>

              {/* Per-incident corrective measures */}
              {incidents.filter(inc => CORRECTIVE_MEASURES.some(cm => cm.incidentId === inc.id)).map((inc) => {
                const cms = CORRECTIVE_MEASURES.filter(cm => cm.incidentId === inc.id);
                const completedCms = cms.filter(c => c.status === 'completed').length;
                const incRate = cms.length > 0 ? Math.round((completedCms / cms.length) * 100) : 0;
                const severity = getSeverityBadge(inc.severity);
                return (
                  <Card key={inc.id} className="overflow-hidden">
                    <div className="p-3 bg-muted/20 border-b border-border flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono text-primary">{inc.incidentCode}</span>
                        <span className="text-xs text-muted-foreground">{inc.incidentDate}</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded ${severity.color}`}>{severity.label}</span>
                        <span className="text-xs text-foreground truncate max-w-[260px]">{inc.description.substring(0, 55)}…</span>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-xs text-muted-foreground">{completedCms}/{cms.length} hoàn thành</span>
                        <div className="w-16 bg-gray-100 rounded-full h-1.5">
                          <div className={`h-1.5 rounded-full ${incRate >= 80 ? 'bg-green-500' : incRate >= 50 ? 'bg-yellow-400' : 'bg-red-400'}`} style={{ width: `${incRate}%` }} />
                        </div>
                        <span className={`text-xs ${incRate >= 80 ? 'text-green-600' : incRate >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>{incRate}%</span>
                      </div>
                    </div>
                    <div className="divide-y divide-border">
                      {cms.map((cm) => (
                        <div key={cm.id} className="flex items-center gap-3 p-3 hover:bg-muted/10">
                          <span className={`px-1.5 py-0.5 rounded text-xs flex-shrink-0 ${CM_ACTION_COLORS[cm.actionType]}`}>{CM_ACTION_LABELS[cm.actionType]}</span>
                          <p className="flex-1 text-xs text-foreground">{cm.description}</p>
                          <div className="flex items-center gap-3 flex-shrink-0">
                            <div className="hidden sm:block text-right">
                              <p className="text-xs text-muted-foreground">{cm.assignedTo}</p>
                              <p className="text-xs text-muted-foreground">{cm.department}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-muted-foreground">Hạn: {cm.dueDate}</p>
                              {cm.completedDate && <p className="text-xs text-green-600">✓ {cm.completedDate}</p>}
                            </div>
                            <div className="flex flex-col items-end gap-1 w-20">
                              <div className="w-full bg-gray-100 rounded-full h-1.5">
                                <div
                                  className={`h-1.5 rounded-full ${cm.status === 'completed' ? 'bg-green-500' : cm.status === 'in-progress' ? 'bg-blue-400' : cm.status === 'overdue' ? 'bg-red-500' : 'bg-gray-300'}`}
                                  style={{ width: `${cm.completion}%` }}
                                />
                              </div>
                              <span className={`text-xs ${cm.status === 'completed' ? 'text-green-600' : cm.status === 'in-progress' ? 'text-blue-600' : cm.status === 'overdue' ? 'text-red-600' : 'text-muted-foreground'}`}>
                                {CM_STATUS_LABELS[cm.status]}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                );
              })}
            </div>

            {/* No-cost incidents notice */}
            {incidents.filter(i => !i.costStatus).length > 0 && (
              <Card className="p-4 border-dashed border-muted-foreground/30">
                <div className="flex items-start gap-3">
                  <XCircle className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div className="text-xs text-muted-foreground">
                    <span className="text-foreground">{incidents.filter(i => !i.costStatus).length} sự cố</span> chưa được ghi nhận chi phí thiệt hại. Cần cập nhật để hoàn thiện báo cáo thống kê chi phí.
                  </div>
                </div>
              </Card>
            )}
          </div>
        );
      })()}
    </div>
  );
}
