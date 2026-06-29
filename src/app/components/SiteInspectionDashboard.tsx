import { useState } from 'react';
import {
  ClipboardCheck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  TrendingUp,
  MapPin,
  Calendar,
  User,
  Search,
  Filter,
  Eye,
  PlayCircle,
  BarChart2,
  Smartphone,
  Layers,
} from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import {
  InspectionPlan,
  InspectionStatus,
  INSPECTION_STATUS_LABELS,
  INSPECTION_STATUS_COLORS,
  INSPECTION_THEME_LABELS,
  INSPECTION_TYPE_LABELS,
} from './SiteInspectionTypes';
import { SiteInspectionStatisticsReport } from './SiteInspectionStatisticsReport';
import { SiteInspectionMobileAudit } from './SiteInspectionMobileAudit';
import { SiteInspectionAnnualPlan } from './SiteInspectionAnnualPlan';

interface SiteInspectionDashboardProps {
  inspections: InspectionPlan[];
  onViewInspection: (inspection: InspectionPlan) => void;
  onExecuteInspection: (inspection: InspectionPlan) => void;
}

type DashTab = 'overview' | 'statistics' | 'mobile-audit' | 'annual-plan';

const complianceTrendData = [
  { month: 'T11/25', rate: 72 },
  { month: 'T12/25', rate: 75 },
  { month: 'T1/26', rate: 78 },
  { month: 'T2/26', rate: 80 },
  { month: 'T3/26', rate: 77 },
  { month: 'T4/26', rate: 82 },
];

const complianceByAreaData = [
  { area: 'PX Sản xuất A', rate: 85, inspections: 4 },
  { area: 'PX Hóa chất', rate: 68, inspections: 3 },
  { area: 'Kho nguyên liệu', rate: 78, inspections: 5 },
  { area: 'Nhà máy chính', rate: 90, inspections: 3 },
  { area: 'PX Gia công', rate: 73, inspections: 2 },
];

const findingsByCategoryData = [
  { name: 'Phù hợp', value: 67, color: 'bg-green-500', textColor: 'text-green-700', borderColor: 'border-green-300' },
  { name: 'Không phù hợp', value: 18, color: 'bg-red-500', textColor: 'text-red-700', borderColor: 'border-red-300' },
  { name: 'Nguy cơ', value: 9, color: 'bg-orange-500', textColor: 'text-orange-700', borderColor: 'border-orange-300' },
  { name: 'Không áp dụng', value: 6, color: 'bg-slate-400', textColor: 'text-slate-600', borderColor: 'border-slate-300' },
];

const findingsByTypeData = [
  { type: 'PPE', nc: 8, hazard: 3 },
  { type: 'Máy móc', nc: 5, hazard: 4 },
  { type: 'An toàn điện', nc: 3, hazard: 2 },
  { type: 'PCCC', nc: 6, hazard: 1 },
  { type: 'Môi trường', nc: 4, hazard: 2 },
];

const STATUS_FILTER_OPTIONS: (InspectionStatus | 'all')[] = [
  'all',
  'draft',
  'pending-approval',
  'approved',
  'in-progress',
  'completed',
];

// Pure CSS bar chart helper
function BarGroup({ nc, hazard, maxVal }: { nc: number; hazard: number; maxVal: number }) {
  return (
    <div className="flex items-end gap-0.5 h-16">
      <div
        className="w-4 bg-red-400 rounded-t transition-all"
        style={{ height: `${(nc / maxVal) * 100}%` }}
        title={`Không phù hợp: ${nc}`}
      />
      <div
        className="w-4 bg-orange-400 rounded-t transition-all"
        style={{ height: `${(hazard / maxVal) * 100}%` }}
        title={`Nguy cơ: ${hazard}`}
      />
    </div>
  );
}

export function SiteInspectionDashboard({
  inspections,
  onViewInspection,
  onExecuteInspection,
}: SiteInspectionDashboardProps) {
  const [dashTab, setDashTab] = useState<DashTab>('overview');
  const [filterStatus, setFilterStatus] = useState<InspectionStatus | 'all'>('all');
  const [searchText, setSearchText] = useState('');
  const [mobileAuditInspection, setMobileAuditInspection] = useState<InspectionPlan | null>(null);

  const totalInspections = inspections.length;
  const completedInspections = inspections.filter((i) => i.status === 'completed').length;
  const pendingApproval = inspections.filter((i) => i.status === 'pending-approval').length;
  const approvedReady = inspections.filter((i) => i.status === 'approved').length;

  const completedWithResults = inspections.filter(
    (i) => i.status === 'completed' && i.result
  );
  const avgComplianceRate =
    completedWithResults.length > 0
      ? Math.round(
          completedWithResults.reduce((sum, i) => sum + (i.result?.complianceRate ?? 0), 0) /
            completedWithResults.length
        )
      : 0;

  const totalFindings = completedWithResults.reduce(
    (sum, i) => sum + (i.result?.nonCompliantItems ?? 0) + (i.result?.hazardItems ?? 0),
    0
  );

  const capaFromInspections = completedWithResults.reduce((sum, i) => {
    return (
      sum +
      (i.result?.findings?.filter((f) => f.capaCreated).length ?? 0)
    );
  }, 0);

  const filtered = inspections.filter((i) => {
    const matchesStatus = filterStatus === 'all' || i.status === filterStatus;
    const matchesSearch =
      !searchText ||
      i.title.toLowerCase().includes(searchText.toLowerCase()) ||
      i.area.toLowerCase().includes(searchText.toLowerCase()) ||
      i.leadInspector.toLowerCase().includes(searchText.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const trendMin = Math.min(...complianceTrendData.map((d) => d.rate)) - 5;
  const trendMax = Math.max(...complianceTrendData.map((d) => d.rate)) + 5;
  const findingsMaxVal = Math.max(...findingsByTypeData.map((d) => d.nc + d.hazard));
  const totalFindingsPct = findingsByCategoryData.reduce((s, d) => s + d.value, 0);

  return (
    <div className="space-y-5">
      {/* Tab navigation */}
      <div className="flex gap-1 border-b border-border">
        {[
          { id: 'overview' as DashTab, label: 'Tổng quan', icon: ClipboardCheck },
          { id: 'statistics' as DashTab, label: 'Thống kê vi phạm', icon: BarChart2 },
          { id: 'mobile-audit' as DashTab, label: 'Audit di động', icon: Smartphone },
          { id: 'annual-plan' as DashTab, label: 'Kế hoạch năm/tháng', icon: Layers },
        ].map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setDashTab(id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm border-b-2 transition-colors
              ${dashTab === id ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Statistics tab */}
      {dashTab === 'statistics' && (
        <SiteInspectionStatisticsReport inspections={inspections} />
      )}

      {/* Mobile audit tab */}
      {dashTab === 'mobile-audit' && (
        <div className="space-y-4">
          {!mobileAuditInspection ? (
            <div className="space-y-4">
              <Card className="p-4 bg-teal-50 border-teal-200">
                <div className="flex items-center gap-2 mb-1">
                  <Smartphone className="w-5 h-5 text-teal-600" />
                  <h4 className="text-teal-900">Audit hiện trường bằng ứng dụng di động</h4>
                </div>
                <p className="text-sm text-teal-700">Chọn kế hoạch kiểm tra đã được phê duyệt để bắt đầu audit tại hiện trường. Tính năng cho phép đính kèm ảnh trực tiếp từ thiết bị di động.</p>
              </Card>
              <h4>Chọn kế hoạch để thực hiện Audit di động</h4>
              <div className="space-y-3">
                {inspections.filter((i) => ['approved', 'in-progress'].includes(i.status)).map((insp) => (
                  <Card key={insp.id} className="p-4 hover:border-primary transition-colors cursor-pointer"
                    onClick={() => setMobileAuditInspection(insp)}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm">{insp.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {insp.area} · {insp.scheduledDate}
                        </p>
                      </div>
                      <Button size="sm" className="bg-teal-600 hover:bg-teal-700">
                        <Smartphone className="w-3.5 h-3.5 mr-1" />Bắt đầu
                      </Button>
                    </div>
                  </Card>
                ))}
                {inspections.filter((i) => ['approved', 'in-progress'].includes(i.status)).length === 0 && (
                  <Card className="p-8 text-center">
                    <Clock className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-30" />
                    <p className="text-muted-foreground">Không có kế hoạch kiểm tra nào đang chờ thực hiện</p>
                    <p className="text-xs text-muted-foreground mt-1">Sử dụng kế hoạch kiểm tra đầu tiên để demo</p>
                    {inspections[0] && (
                      <Button className="mt-3" size="sm" onClick={() => setMobileAuditInspection(inspections[0])}>
                        Demo với: {inspections[0].planCode}
                      </Button>
                    )}
                  </Card>
                )}
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Button variant="outline" size="sm" onClick={() => setMobileAuditInspection(null)}>
                  ← Quay lại
                </Button>
                <p className="text-sm text-muted-foreground">{mobileAuditInspection.planCode}</p>
              </div>
              <SiteInspectionMobileAudit
                inspection={mobileAuditInspection}
                onComplete={() => setMobileAuditInspection(null)}
              />
            </div>
          )}
        </div>
      )}

      {/* Annual plan tab */}
      {dashTab === 'annual-plan' && (
        <SiteInspectionAnnualPlan />
      )}

      {/* Overview tab — existing content */}
      {dashTab === 'overview' && <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-muted-foreground text-sm">Tổng kế hoạch</p>
              <p className="text-3xl mt-1 text-foreground">{totalInspections}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {completedInspections} đã hoàn thành
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <ClipboardCheck className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-muted-foreground text-sm">Tỷ lệ tuân thủ TB</p>
              <p className="text-3xl mt-1 text-foreground">{avgComplianceRate}%</p>
              <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                +5% so với tháng trước
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-muted-foreground text-sm">Chờ phê duyệt</p>
              <p className="text-3xl mt-1 text-foreground">{pendingApproval}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {approvedReady} sẵn sàng thực hiện
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-muted-foreground text-sm">Phát hiện & CAPA</p>
              <p className="text-3xl mt-1 text-foreground">{totalFindings}</p>
              <p className="text-xs text-orange-600 mt-1 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                {capaFromInspections} CAPA đã tạo
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Compliance Trend – pure CSS sparkline */}
        <Card className="p-5 lg:col-span-2">
          <h3 className="mb-4 text-foreground">Xu hướng Tuân thủ An toàn (6 tháng)</h3>
          <div className="flex items-end gap-2 h-36 px-2">
            {complianceTrendData.map((d, i) => {
              const heightPct = ((d.rate - trendMin) / (trendMax - trendMin)) * 100;
              const isLast = i === complianceTrendData.length - 1;
              return (
                <div key={`trend-${d.month}`} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs text-primary">{d.rate}%</span>
                  <div className="w-full flex items-end justify-center" style={{ height: '80px' }}>
                    <div
                      className={`w-full rounded-t transition-all ${isLast ? 'bg-blue-500' : 'bg-blue-300'}`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">{d.month}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
            <TrendingUp className="w-3.5 h-3.5 text-green-500" />
            Tỷ lệ tuân thủ cải thiện từ 72% → 82% trong 6 tháng
          </div>
        </Card>

        {/* Findings Distribution – donut simulation */}
        <Card className="p-5">
          <h3 className="mb-4 text-foreground">Phân loại Kết quả Kiểm tra</h3>
          <div className="space-y-2.5">
            {findingsByCategoryData.map((d) => {
              const pct = Math.round((d.value / totalFindingsPct) * 100);
              return (
                <div key={`finding-cat-${d.name}`}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className={`flex items-center gap-1.5 ${d.textColor}`}>
                      <span className={`w-2.5 h-2.5 rounded-full inline-block ${d.color}`} />
                      {d.name}
                    </span>
                    <span className="text-muted-foreground">{d.value} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className={`${d.color} h-2 rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground mt-3 text-center">
            Tổng: {totalFindingsPct} hạng mục đã kiểm tra
          </p>
        </Card>
      </div>

      {/* Compliance by Area & Findings by Type */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h3 className="mb-4 text-foreground">Tuân thủ theo Khu vực</h3>
          <div className="space-y-3">
            {complianceByAreaData.map((d) => {
              const barColor = d.rate >= 85 ? 'bg-green-500' : d.rate >= 75 ? 'bg-blue-500' : 'bg-orange-500';
              const textColor = d.rate >= 85 ? 'text-green-600' : d.rate >= 75 ? 'text-blue-600' : 'text-orange-600';
              return (
                <div key={`area-${d.area}`}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-foreground">{d.area}</span>
                    <span className={textColor}>{d.rate}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div className={`${barColor} h-2.5 rounded-full transition-all`} style={{ width: `${d.rate}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex gap-3 text-xs">
            <span className="flex items-center gap-1 text-green-600"><span className="w-2 h-2 rounded-full bg-green-500 inline-block" /> ≥85%</span>
            <span className="flex items-center gap-1 text-blue-600"><span className="w-2 h-2 rounded-full bg-blue-500 inline-block" /> 75–84%</span>
            <span className="flex items-center gap-1 text-orange-600"><span className="w-2 h-2 rounded-full bg-orange-500 inline-block" /> &lt;75%</span>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="mb-4 text-foreground">Phát hiện theo Loại hạng mục</h3>
          <div className="flex items-end justify-around gap-2 h-36 px-2">
            {findingsByTypeData.map((d) => {
              const ncH = Math.round((d.nc / findingsMaxVal) * 80);
              const hzH = Math.round((d.hazard / findingsMaxVal) * 80);
              return (
                <div key={`type-${d.type}`} className="flex-1 flex flex-col items-center gap-1">
                  <div className="flex items-end gap-0.5" style={{ height: '80px' }}>
                    <div className="w-3.5 bg-red-400 rounded-t" style={{ height: `${ncH}px` }} title={`Không phù hợp: ${d.nc}`} />
                    <div className="w-3.5 bg-orange-400 rounded-t" style={{ height: `${hzH}px` }} title={`Nguy cơ: ${d.hazard}`} />
                  </div>
                  <span className="text-xs text-muted-foreground text-center leading-tight">{d.type}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex gap-4 justify-center text-xs">
            <span className="flex items-center gap-1 text-red-600"><span className="w-2.5 h-2.5 rounded bg-red-400 inline-block" /> Không phù hợp</span>
            <span className="flex items-center gap-1 text-orange-600"><span className="w-2.5 h-2.5 rounded bg-orange-400 inline-block" /> Nguy cơ</span>
          </div>
        </Card>
      </div>

      {/* Inspection Table */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-foreground">Danh sách Kế hoạch Kiểm tra</h3>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Tìm kiếm..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="pl-9 pr-3 py-2 border border-border rounded-md text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary w-52"
              />
            </div>
            <div className="flex items-center gap-1 border border-border rounded-md overflow-hidden">
              <Filter className="w-4 h-4 text-muted-foreground ml-2" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as InspectionStatus | 'all')}
                className="text-sm py-2 pr-2 bg-background focus:outline-none"
              >
                <option value="all">Tất cả trạng thái</option>
                {STATUS_FILTER_OPTIONS.slice(1).map((s) => (
                  <option key={s} value={s}>
                    {INSPECTION_STATUS_LABELS[s as InspectionStatus]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-muted-foreground">Mã KH</th>
                <th className="text-left py-3 px-4 text-muted-foreground">Tên kế hoạch</th>
                <th className="text-left py-3 px-4 text-muted-foreground">Loại</th>
                <th className="text-left py-3 px-4 text-muted-foreground">Khu vực</th>
                <th className="text-left py-3 px-4 text-muted-foreground">Ngày dự kiến</th>
                <th className="text-left py-3 px-4 text-muted-foreground">Người phụ trách</th>
                <th className="text-left py-3 px-4 text-muted-foreground">Tuân thủ</th>
                <th className="text-left py-3 px-4 text-muted-foreground">Trạng thái</th>
                <th className="text-left py-3 px-4 text-muted-foreground">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((inspection) => (
                <tr
                  key={inspection.id}
                  className="border-b border-border/50 hover:bg-muted/30 transition-colors"
                >
                  <td className="py-3 px-4 text-primary">{inspection.planCode}</td>
                  <td className="py-3 px-4">
                    <p className="text-foreground">{inspection.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {INSPECTION_THEME_LABELS[inspection.theme]}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">
                    {INSPECTION_TYPE_LABELS[inspection.inspectionType]}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <MapPin className="w-3.5 h-3.5" />
                      {inspection.area}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Calendar className="w-3.5 h-3.5" />
                      {inspection.scheduledDate}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <User className="w-3.5 h-3.5" />
                      {inspection.leadInspector}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    {inspection.result ? (
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 rounded-full h-1.5">
                          <div
                            className={`h-1.5 rounded-full ${
                              inspection.result.complianceRate >= 85
                                ? 'bg-green-500'
                                : inspection.result.complianceRate >= 70
                                ? 'bg-yellow-500'
                                : 'bg-red-500'
                            }`}
                            style={{ width: `${inspection.result.complianceRate}%` }}
                          />
                        </div>
                        <span
                          className={`text-xs ${
                            inspection.result.complianceRate >= 85
                              ? 'text-green-600'
                              : inspection.result.complianceRate >= 70
                              ? 'text-yellow-600'
                              : 'text-red-600'
                          }`}
                        >
                          {inspection.result.complianceRate}%
                        </span>
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-xs">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                        INSPECTION_STATUS_COLORS[inspection.status]
                      }`}
                    >
                      {INSPECTION_STATUS_LABELS[inspection.status]}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onViewInspection(inspection)}
                        className="h-8 px-2"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                      {inspection.status === 'approved' && (
                        <Button
                          size="sm"
                          onClick={() => onExecuteInspection(inspection)}
                          className="h-8 px-2 text-xs gap-1"
                        >
                          <PlayCircle className="w-3.5 h-3.5" />
                          Thực hiện
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-muted-foreground">
              <ClipboardCheck className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>Không tìm thấy kế hoạch kiểm tra nào</p>
            </div>
          )}
        </div>
      </Card>
    </div>}
    </div>
  );
}