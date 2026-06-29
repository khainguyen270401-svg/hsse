import { useState } from 'react';
import {
  AnnualInspectionPlan, MonthlyInspectionPlan,
  InspectionTheme, InspectionType,
  INSPECTION_THEME_LABELS, INSPECTION_TYPE_LABELS,
} from './SiteInspectionTypes';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  Calendar, Plus, CheckCircle, Clock, AlertTriangle, TrendingUp,
  Filter, ChevronDown, ChevronUp, Layers, GitBranch, BarChart2,
  FileText, Activity, Building2,
} from 'lucide-react';

// Demo data
const ANNUAL_PLAN_2026: AnnualInspectionPlan = {
  id: 'ANP-2026',
  planCode: 'KH-KTGS-2026',
  year: 2026,
  title: 'Kế hoạch Kiểm tra Giám sát An toàn Môi trường năm 2026',
  objectives: 'Đánh giá toàn diện mức độ tuân thủ ATMT tại tất cả đơn vị; Phát hiện và xử lý kịp thời các nguy cơ; Nâng cao ý thức ATMT.',
  preparedBy: 'Nguyễn Văn An - Trưởng phòng ATMT',
  approvedBy: 'Giám đốc Nhà máy',
  approvedDate: '2025-12-20',
  status: 'approved',
  totalPlannedInspections: 48,
  monthlyAllocations: [
    { month: 1, plannedCount: 4, themes: ['safety', 'general'], targetAreas: ['PX Sản xuất A', 'Kho nguyên liệu'], inspectionTypes: ['periodic', 'spot-check'], notes: 'Kiểm tra đầu năm' },
    { month: 2, plannedCount: 3, themes: ['fire-prevention'], targetAreas: ['Nhà máy chính', 'PX Hóa chất'], inspectionTypes: ['periodic', 'theme'] },
    { month: 3, plannedCount: 4, themes: ['environment', 'safety'], targetAreas: ['PX Hóa chất', 'PX Gia công'], inspectionTypes: ['periodic', 'theme'] },
    { month: 4, plannedCount: 5, themes: ['safety', 'general'], targetAreas: ['PX Sản xuất A', 'PX Gia công', 'Kho'], inspectionTypes: ['periodic', 'spot-check', 'theme'] },
    { month: 5, plannedCount: 4, themes: ['safety', 'fire-prevention'], targetAreas: ['Tất cả đơn vị'], inspectionTypes: ['periodic', 'spot-check'] },
    { month: 6, plannedCount: 5, themes: ['environment', 'safety'], targetAreas: ['PX Hóa chất', 'Xử lý nước thải'], inspectionTypes: ['periodic', 'theme'], notes: 'Kiểm tra môi trường 6 tháng đầu năm' },
    { month: 7, plannedCount: 4, themes: ['safety'], targetAreas: ['PX Sản xuất A', 'PX Gia công'], inspectionTypes: ['periodic', 'spot-check'] },
    { month: 8, plannedCount: 3, themes: ['fire-prevention', 'general'], targetAreas: ['Nhà máy chính', 'Kho'], inspectionTypes: ['periodic', 'theme'] },
    { month: 9, plannedCount: 4, themes: ['safety', 'environment'], targetAreas: ['Tất cả đơn vị'], inspectionTypes: ['periodic'] },
    { month: 10, plannedCount: 5, themes: ['safety', 'general'], targetAreas: ['PX Sản xuất A', 'PX Gia công', 'Kho'], inspectionTypes: ['periodic', 'spot-check', 'theme'] },
    { month: 11, plannedCount: 3, themes: ['fire-prevention', 'safety'], targetAreas: ['Nhà máy chính'], inspectionTypes: ['periodic', 'theme'] },
    { month: 12, plannedCount: 4, themes: ['safety', 'general'], targetAreas: ['Tất cả đơn vị'], inspectionTypes: ['periodic'], notes: 'Tổng kết cuối năm' },
  ],
  annualThemes: [
    { theme: 'Chuyên đề PPE & An toàn cá nhân', plannedMonth: [1, 4, 7, 10], description: 'Tập trung kiểm tra việc sử dụng và duy trì BHLĐ' },
    { theme: 'Chuyên đề PCCC', plannedMonth: [2, 5, 8, 11], description: 'Kiểm tra hệ thống và thiết bị PCCC định kỳ' },
    { theme: 'Chuyên đề An toàn Hóa chất & Môi trường', plannedMonth: [3, 6, 9], description: 'Kiểm tra lưu trữ, sử dụng hóa chất và xả thải' },
    { theme: 'Chuyên đề An toàn Thiết bị', plannedMonth: [4, 10], description: 'Kiểm tra kiểm định, bảo dưỡng máy móc' },
    { theme: 'Kiểm tra đột xuất theo rủi ro', plannedMonth: [1,2,3,4,5,6,7,8,9,10,11,12], description: 'Phát sinh theo kết quả ĐGRR và sự cố' },
  ],
  riskBasedRecommendations: [
    { area: 'PX Hóa chất', riskLevel: 'Cao (≥15)', recommendedFrequency: 'Hàng tháng', basis: 'ĐGRR HIRA-2026-HC-001, rủi ro hóa chất cao' },
    { area: 'PX Gia công', riskLevel: 'Cao (≥12)', recommendedFrequency: 'Hàng tháng', basis: 'Rủi ro thiết bị cao, sự cố T4/2025' },
    { area: 'PX Sản xuất A', riskLevel: 'Trung bình (8-12)', recommendedFrequency: '2 tuần/lần', basis: 'Vi phạm PPE tái diễn nhiều nhất' },
  ],
  incidentBasedRecommendations: [
    { area: 'PX Hóa chất', incidentCount: 4, recommendedFocus: 'Kiểm soát hóa chất, thông gió, PPE chuyên dụng' },
    { area: 'PX Sản xuất A', incidentCount: 3, recommendedFocus: 'An toàn máy móc, PPE' },
    { area: 'PX Gia công', incidentCount: 2, recommendedFocus: 'An toàn thiết bị nâng hạ' },
  ],
};

const MONTHLY_PLAN_MAY_2026: MonthlyInspectionPlan = {
  id: 'MNP-2026-05',
  planCode: 'KH-T5-2026',
  year: 2026,
  month: 5,
  title: 'Kế hoạch Kiểm tra Giám sát Tháng 5/2026',
  annualPlanId: 'ANP-2026',
  annualPlanCode: 'KH-KTGS-2026',
  status: 'approved',
  preparedBy: 'Nguyễn Văn An',
  approvedBy: 'Giám đốc Nhà máy',
  approvedDate: '2026-04-28',
  inspectionItems: [
    { id: 'mi1', title: 'Kiểm tra định kỳ PPE - PX Sản xuất A', theme: 'safety', inspectionType: 'periodic', targetArea: 'PX Sản xuất A', targetDepartment: 'Phân xưởng SX A', scheduledDate: '2026-05-06', leadInspector: 'Trần Thị Bích', fromAnnualPlan: true, status: 'completed', inspectionId: 'INSP-001' },
    { id: 'mi2', title: 'Kiểm tra PCCC định kỳ tháng 5', theme: 'fire-prevention', inspectionType: 'periodic', targetArea: 'Nhà máy chính', targetDepartment: 'Toàn nhà máy', scheduledDate: '2026-05-12', leadInspector: 'Lê Văn Cường', fromAnnualPlan: true, status: 'completed', inspectionId: 'INSP-002' },
    { id: 'mi3', title: 'Kiểm tra đột xuất PX Hóa chất (do vi phạm lặp lại)', theme: 'environment', inspectionType: 'spot-check', targetArea: 'PX Hóa chất', targetDepartment: 'Phân xưởng Hóa chất', scheduledDate: '2026-05-15', leadInspector: 'Nguyễn Văn An', fromAnnualPlan: false, additionBasis: 'Vi phạm lặp lại T3/2026 — đề xuất từ phân hệ ĐGRR', linkedRiskId: 'RISK-HC-001', status: 'completed' },
    { id: 'mi4', title: 'Kiểm tra kho vận (5S)', theme: 'general', inspectionType: 'spot-check', targetArea: 'Kho nguyên liệu', targetDepartment: 'Kho vận', scheduledDate: '2026-05-20', leadInspector: 'Trần Thị Bích', fromAnnualPlan: false, additionBasis: 'Vi phạm 5S lặp lại T4 — đề xuất từ phân hệ sự cố', linkedIncidentId: 'INC-2026-04-003', status: 'completed' },
    { id: 'mi5', title: 'Kiểm tra định kỳ PX Gia công', theme: 'safety', inspectionType: 'periodic', targetArea: 'PX Gia công', targetDepartment: 'Phân xưởng Gia công', scheduledDate: '2026-05-27', leadInspector: 'Lê Văn Cường', fromAnnualPlan: true, status: 'planned' },
  ],
  previousMonthCAPASummary: {
    totalCapa: 8,
    closedCapa: 5,
    overdueCapa: 2,
  },
};

type PlanTab = 'annual' | 'monthly';

function MonthBox({ month, allocation, isCurrentMonth }: {
  month: number;
  allocation: AnnualInspectionPlan['monthlyAllocations'][0];
  isCurrentMonth: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const completedThisMonth = month <= 5; // Demo: T1-T5 đã qua

  return (
    <div className={`border rounded-lg overflow-hidden ${isCurrentMonth ? 'border-primary shadow-md' : 'border-border'}`}>
      <div
        className={`flex items-center justify-between p-3 cursor-pointer hover:bg-muted/30 transition-colors
          ${completedThisMonth ? 'bg-green-50' : isCurrentMonth ? 'bg-primary/5' : 'bg-background'}`}
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-2">
          <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs
            ${completedThisMonth ? 'bg-green-500 text-white' : isCurrentMonth ? 'bg-primary text-primary-foreground' : 'bg-gray-100 text-gray-600'}`}>
            {month}
          </span>
          <div>
            <p className="text-sm">Tháng {month}/2026</p>
            <p className="text-xs text-muted-foreground">{allocation.plannedCount} kế hoạch</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            {allocation.themes.map((t) => (
              <span key={t} className="text-xs px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">{INSPECTION_THEME_LABELS[t].split(' ')[0]}</span>
            ))}
          </div>
          {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </div>
      </div>
      {expanded && (
        <div className="p-3 border-t border-border space-y-2 bg-background">
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Loại kiểm tra</p>
              <p>{allocation.inspectionTypes.map((t) => INSPECTION_TYPE_LABELS[t]).join(', ')}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Khu vực mục tiêu</p>
              <p>{allocation.targetAreas.join(', ')}</p>
            </div>
          </div>
          {allocation.notes && (
            <p className="text-xs text-muted-foreground italic">{allocation.notes}</p>
          )}
        </div>
      )}
    </div>
  );
}

export function SiteInspectionAnnualPlan() {
  const [activeTab, setActiveTab] = useState<PlanTab>('annual');
  const [showMonthlyFor, setShowMonthlyFor] = useState<number>(5);

  const plan = ANNUAL_PLAN_2026;
  const monthlyPlan = MONTHLY_PLAN_MAY_2026;

  const fromAnnualItems = monthlyPlan.inspectionItems.filter((i) => i.fromAnnualPlan);
  const additionalItems = monthlyPlan.inspectionItems.filter((i) => !i.fromAnnualPlan);
  const completedMonthly = monthlyPlan.inspectionItems.filter((i) => i.status === 'completed').length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3>Kế hoạch Kiểm tra Hiện trường</h3>
          <p className="text-sm text-muted-foreground mt-0.5">Năm 2026 — Tổng {plan.totalPlannedInspections} cuộc</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Plus className="w-4 h-4 mr-1" />KH năm mới
          </Button>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-1" />KH tháng mới
          </Button>
        </div>
      </div>

      {/* Tab switch */}
      <div className="flex gap-1 bg-muted rounded-lg p-1">
        <button onClick={() => setActiveTab('annual')}
          className={`flex-1 py-2 rounded-md text-sm transition-colors flex items-center justify-center gap-2
            ${activeTab === 'annual' ? 'bg-background shadow text-foreground' : 'text-muted-foreground'}`}>
          <Calendar className="w-4 h-4" />Kế hoạch năm 2026
        </button>
        <button onClick={() => setActiveTab('monthly')}
          className={`flex-1 py-2 rounded-md text-sm transition-colors flex items-center justify-center gap-2
            ${activeTab === 'monthly' ? 'bg-background shadow text-foreground' : 'text-muted-foreground'}`}>
          <Layers className="w-4 h-4" />Kế hoạch tháng 5/2026
        </button>
      </div>

      {/* ANNUAL PLAN tab */}
      {activeTab === 'annual' && (
        <div className="space-y-5">
          {/* Plan info */}
          <Card className="p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h4>{plan.title}</h4>
                <p className="text-xs text-muted-foreground mt-0.5">{plan.planCode} · Phê duyệt: {plan.approvedDate}</p>
              </div>
              <span className="text-xs px-2 py-1 rounded bg-green-100 text-green-800">Đã phê duyệt</span>
            </div>
            <p className="text-sm text-muted-foreground">{plan.objectives}</p>
          </Card>

          {/* Data-driven recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <Activity className="w-5 h-5 text-red-500" />
                <h4>Đề xuất từ phân hệ Sự cố/TNLĐ</h4>
              </div>
              <div className="space-y-3">
                {plan.incidentBasedRecommendations.map((r) => (
                  <div key={r.area} className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <Building2 className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm">{r.area}</p>
                      <p className="text-xs text-red-700">{r.incidentCount} sự cố — Cần tập trung: {r.recommendedFocus}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <BarChart2 className="w-5 h-5 text-orange-500" />
                <h4>Đề xuất từ phân hệ ĐGRR</h4>
              </div>
              <div className="space-y-3">
                {plan.riskBasedRecommendations.map((r) => (
                  <div key={r.area} className="flex items-start gap-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                    <AlertTriangle className="w-4 h-4 text-orange-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm">{r.area} — {r.riskLevel}</p>
                      <p className="text-xs text-orange-700">Tần suất đề xuất: {r.recommendedFrequency}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{r.basis}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Monthly allocation grid */}
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-blue-600" />
              <h4>Phân bổ theo tháng</h4>
              <p className="text-xs text-muted-foreground ml-2">Nhấn để xem chi tiết mỗi tháng</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {plan.monthlyAllocations.map((alloc) => (
                <MonthBox key={alloc.month} month={alloc.month} allocation={alloc} isCurrentMonth={alloc.month === 5} />
              ))}
            </div>
          </Card>

          {/* Annual themes */}
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <GitBranch className="w-5 h-5 text-purple-600" />
              <h4>Các chuyên đề kiểm tra năm 2026</h4>
            </div>
            <div className="space-y-3">
              {plan.annualThemes.map((t) => (
                <div key={t.theme} className="p-4 border border-border rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-sm">{t.theme}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{t.description}</p>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0 ml-2">
                      {t.plannedMonth.length} lần/năm
                    </span>
                  </div>
                  <div className="flex gap-1 flex-wrap">
                    {[1,2,3,4,5,6,7,8,9,10,11,12].map((m) => (
                      <div key={m} className={`w-7 h-7 rounded flex items-center justify-center text-xs
                        ${t.plannedMonth.includes(m)
                          ? m <= 5 ? 'bg-green-500 text-white' : 'bg-blue-100 text-blue-700 border border-blue-300'
                          : 'bg-gray-100 text-gray-400'}`}>
                        {m}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* MONTHLY PLAN tab */}
      {activeTab === 'monthly' && (
        <div className="space-y-5">
          {/* Plan header */}
          <Card className="p-5 bg-primary/5 border-primary/20">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h4>{monthlyPlan.title}</h4>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {monthlyPlan.planCode} · Căn cứ: {monthlyPlan.annualPlanCode}
                </p>
              </div>
              <span className="text-xs px-2 py-1 rounded bg-green-100 text-green-800">Đã phê duyệt</span>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-3">
              <div className="text-center">
                <p className="text-2xl">{monthlyPlan.inspectionItems.length}</p>
                <p className="text-xs text-muted-foreground">Tổng kế hoạch</p>
              </div>
              <div className="text-center">
                <p className="text-2xl text-green-600">{completedMonthly}</p>
                <p className="text-xs text-muted-foreground">Đã hoàn thành</p>
              </div>
              <div className="text-center">
                <p className="text-2xl text-orange-600">{monthlyPlan.inspectionItems.length - completedMonthly}</p>
                <p className="text-xs text-muted-foreground">Còn lại</p>
              </div>
            </div>
          </Card>

          {/* CAPA tracking from previous month */}
          {monthlyPlan.previousMonthCAPASummary && (
            <Card className="p-4 bg-yellow-50 border-yellow-200">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-yellow-600" />
                <h4 className="text-yellow-900">CAPA tháng trước (T4/2026) cần theo dõi</h4>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-xl">{monthlyPlan.previousMonthCAPASummary.totalCapa}</p>
                  <p className="text-xs text-muted-foreground">Tổng CAPA</p>
                </div>
                <div>
                  <p className="text-xl text-green-600">{monthlyPlan.previousMonthCAPASummary.closedCapa}</p>
                  <p className="text-xs text-muted-foreground">Đã đóng</p>
                </div>
                <div>
                  <p className="text-xl text-red-600">{monthlyPlan.previousMonthCAPASummary.overdueCapa}</p>
                  <p className="text-xs text-muted-foreground">Quá hạn</p>
                </div>
              </div>
            </Card>
          )}

          {/* From annual plan */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-blue-600" />
              <h4>Từ Kế hoạch năm ({fromAnnualItems.length} cuộc)</h4>
            </div>
            <div className="space-y-3">
              {fromAnnualItems.map((item) => (
                <Card key={item.id} className={`p-4 border-l-4 ${item.status === 'completed' ? 'border-l-green-500' : item.status === 'cancelled' ? 'border-l-red-500' : 'border-l-blue-500'}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        {item.status === 'completed'
                          ? <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                          : <Clock className="w-4 h-4 text-blue-500 shrink-0" />}
                        <p className="text-sm">{item.title}</p>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <span className="text-xs text-muted-foreground">{item.scheduledDate}</span>
                        <Badge variant="outline" className="text-xs">{INSPECTION_THEME_LABELS[item.theme]}</Badge>
                        <Badge variant="outline" className="text-xs">{INSPECTION_TYPE_LABELS[item.inspectionType]}</Badge>
                        <span className="text-xs text-muted-foreground">{item.targetArea}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">Phụ trách: {item.leadInspector}</p>
                    </div>
                    <span className={`text-xs px-1.5 py-0.5 rounded ml-2 shrink-0
                      ${item.status === 'completed' ? 'bg-green-100 text-green-800'
                      : item.status === 'cancelled' ? 'bg-red-100 text-red-800'
                      : 'bg-blue-100 text-blue-800'}`}>
                      {item.status === 'completed' ? 'Hoàn thành' : item.status === 'cancelled' ? 'Hủy' : 'Kế hoạch'}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Additional items */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Plus className="w-4 h-4 text-orange-600" />
              <h4>Bổ sung ngoài kế hoạch năm ({additionalItems.length} cuộc)</h4>
              <p className="text-xs text-muted-foreground ml-1">— Căn cứ phân hệ Sự cố & ĐGRR</p>
            </div>
            <div className="space-y-3">
              {additionalItems.map((item) => (
                <Card key={item.id} className="p-4 border-l-4 border-l-orange-400 bg-orange-50/50">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        {item.status === 'completed'
                          ? <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                          : <Clock className="w-4 h-4 text-orange-500 shrink-0" />}
                        <p className="text-sm">{item.title}</p>
                      </div>
                      {item.additionBasis && (
                        <div className="mt-2 p-2 bg-orange-100 border border-orange-200 rounded text-xs text-orange-800">
                          <span className="font-medium">Căn cứ bổ sung:</span> {item.additionBasis}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-2 mt-2">
                        <span className="text-xs text-muted-foreground">{item.scheduledDate}</span>
                        <Badge variant="outline" className="text-xs border-orange-300 text-orange-700">{INSPECTION_TYPE_LABELS[item.inspectionType]}</Badge>
                        <span className="text-xs text-muted-foreground">{item.targetArea}</span>
                      </div>
                    </div>
                    <span className={`text-xs px-1.5 py-0.5 rounded ml-2 shrink-0
                      ${item.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}`}>
                      {item.status === 'completed' ? 'Hoàn thành' : 'Kế hoạch'}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Progress */}
          <Card className="p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm">Tiến độ thực hiện tháng 5/2026</p>
              <p className="text-sm">{completedMonthly}/{monthlyPlan.inspectionItems.length}</p>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-3">
              <div className="bg-green-500 h-3 rounded-full transition-all"
                style={{ width: `${Math.round((completedMonthly / monthlyPlan.inspectionItems.length) * 100)}%` }} />
            </div>
            <p className="text-xs text-muted-foreground mt-2 text-center">
              {Math.round((completedMonthly / monthlyPlan.inspectionItems.length) * 100)}% hoàn thành
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}
