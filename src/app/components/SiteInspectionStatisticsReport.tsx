import { useState } from 'react';
import {
  InspectionPlan, Finding, FindingSeverity,
  FindingResolutionLevel, ViolationBehaviorGroup,
  RESOLUTION_LEVEL_LABELS, RESOLUTION_LEVEL_COLORS,
  VIOLATION_BEHAVIOR_LABELS, FINDING_SEVERITY_LABELS, FINDING_SEVERITY_COLORS,
} from './SiteInspectionTypes';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import {
  TrendingUp, TrendingDown, AlertTriangle, CheckCircle, BarChart2,
  RefreshCw, Building2, Users, Target, Activity, Calendar,
} from 'lucide-react';

interface SiteInspectionStatisticsReportProps {
  inspections: InspectionPlan[];
  incidents?: Array<{ id: string; occurredDate: string; category: string; area: string; severity: string }>;
}

// Demo violations data enriched with resolution levels & behavior groups
const DEMO_VIOLATIONS: Array<{
  id: string; area: string; month: number; severity: FindingSeverity;
  resolutionLevel: FindingResolutionLevel; behaviorGroup: ViolationBehaviorGroup;
  isRepeat: boolean; description: string; unit: string;
}> = [
  { id: 'V-001', area: 'PX Sản xuất A', month: 1, severity: 'medium', resolutionLevel: 'department', behaviorGroup: 'ppe', isRepeat: false, description: 'Công nhân không đeo kính bảo hộ khi vận hành máy', unit: 'Phân xưởng SX A' },
  { id: 'V-002', area: 'PX Hóa chất', month: 1, severity: 'high', resolutionLevel: 'management', behaviorGroup: 'chemical', isRepeat: false, description: 'Hóa chất lưu trữ không đúng quy định, không có nhãn đầy đủ', unit: 'Phân xưởng Hóa chất' },
  { id: 'V-003', area: 'Kho nguyên liệu', month: 2, severity: 'low', resolutionLevel: 'on-site', behaviorGroup: 'housekeeping', isRepeat: false, description: 'Hành lang kho bị chắn bởi pallet hàng hóa', unit: 'Kho vận' },
  { id: 'V-004', area: 'PX Sản xuất A', month: 2, severity: 'medium', resolutionLevel: 'department', behaviorGroup: 'ppe', isRepeat: true, description: 'Công nhân không đeo kính bảo hộ (lặp lại - đã phát hiện T1)', unit: 'Phân xưởng SX A' },
  { id: 'V-005', area: 'PX Gia công', month: 2, severity: 'critical', resolutionLevel: 'board', behaviorGroup: 'equipment', isRepeat: false, description: 'Tấm chắn bảo vệ máy tiện bị tháo ra trong quá trình vận hành', unit: 'Phân xưởng Gia công' },
  { id: 'V-006', area: 'Nhà máy chính', month: 3, severity: 'medium', resolutionLevel: 'department', behaviorGroup: 'fire-safety', isRepeat: false, description: 'Bình chữa cháy hết hạn kiểm định', unit: 'Nhà máy chính' },
  { id: 'V-007', area: 'PX Hóa chất', month: 3, severity: 'high', resolutionLevel: 'management', behaviorGroup: 'chemical', isRepeat: true, description: 'Khu vực lưu trữ hóa chất thiếu thông gió (lặp lại)', unit: 'Phân xưởng Hóa chất' },
  { id: 'V-008', area: 'PX Sản xuất A', month: 3, severity: 'low', resolutionLevel: 'on-site', behaviorGroup: 'procedure', isRepeat: false, description: 'Quy trình vận hành không được dán tại máy', unit: 'Phân xưởng SX A' },
  { id: 'V-009', area: 'Kho nguyên liệu', month: 4, severity: 'medium', resolutionLevel: 'department', behaviorGroup: 'housekeeping', isRepeat: true, description: 'Lối đi kho bị chắn (lặp lại lần 2)', unit: 'Kho vận' },
  { id: 'V-010', area: 'PX Gia công', month: 4, severity: 'medium', resolutionLevel: 'department', behaviorGroup: 'ppe', isRepeat: false, description: 'Thiếu dây an toàn khi làm việc trên cao', unit: 'Phân xưởng Gia công' },
  { id: 'V-011', area: 'Nhà máy chính', month: 4, severity: 'low', resolutionLevel: 'on-site', behaviorGroup: 'environmental', isRepeat: false, description: 'Nước thải chưa xử lý rò rỉ nhỏ tại đường ống', unit: 'Nhà máy chính' },
  { id: 'V-012', area: 'PX Sản xuất A', month: 5, severity: 'medium', resolutionLevel: 'department', behaviorGroup: 'equipment', isRepeat: false, description: 'Đèn chiếu sáng vùng làm việc không đủ độ sáng', unit: 'Phân xưởng SX A' },
];

// Demo incident data for correlation
const DEMO_INCIDENTS_BY_MONTH = [
  { month: 1, count: 3, area: 'PX Sản xuất A' },
  { month: 2, count: 2, area: 'PX Sản xuất A' },
  { month: 3, count: 4, area: 'PX Hóa chất' },
  { month: 4, count: 1, area: 'PX Gia công' },
  { month: 5, count: 2, area: 'PX Sản xuất A' },
];

const VIOLATIONS_BY_MONTH = [
  { month: 'T1/26', violations: 2, incidents: 3 },
  { month: 'T2/26', violations: 3, incidents: 2 },
  { month: 'T3/26', violations: 3, incidents: 4 },
  { month: 'T4/26', violations: 3, incidents: 1 },
  { month: 'T5/26', violations: 1, incidents: 2 },
];

// Demo unit evaluation
const UNIT_SCORES = [
  { unit: 'Phân xưởng SX A', base: 100, violations: 4, deductions: 18, bonus: 0, score: 82, grade: 'B' },
  { unit: 'Phân xưởng Hóa chất', base: 100, violations: 2, deductions: 25, bonus: 0, score: 75, grade: 'C' },
  { unit: 'Kho vận', base: 100, violations: 2, deductions: 12, bonus: 0, score: 88, grade: 'B' },
  { unit: 'Nhà máy chính', base: 100, violations: 2, deductions: 8, bonus: 0, score: 92, grade: 'A' },
  { unit: 'Phân xưởng Gia công', base: 100, violations: 2, deductions: 28, bonus: 0, score: 72, grade: 'C' },
];

// Demo annual themes deployment
const ANNUAL_THEMES = [
  { theme: 'Chuyên đề PPE & An toàn cá nhân', months: [1, 4, 7, 10], deployed: [1, 4], findings: 6 },
  { theme: 'Chuyên đề PCCC định kỳ', months: [2, 5, 8, 11], deployed: [2, 5], findings: 3 },
  { theme: 'Chuyên đề An toàn Hóa chất', months: [3, 6], deployed: [3], findings: 4 },
  { theme: 'Chuyên đề An toàn Thiết bị', months: [4, 10], deployed: [4], findings: 3 },
  { theme: 'Kiểm tra tổng hợp đột xuất', months: [2, 5, 8, 11], deployed: [2, 5], findings: 5 },
];

type StatTab = 'violation' | 'unit-score' | 'correlation' | 'themes';

function GradeColor(grade: string) {
  if (grade === 'A') return 'text-green-700 bg-green-100';
  if (grade === 'B') return 'text-blue-700 bg-blue-100';
  if (grade === 'C') return 'text-orange-700 bg-orange-100';
  return 'text-red-700 bg-red-100';
}

export function SiteInspectionStatisticsReport({ inspections, incidents = [] }: SiteInspectionStatisticsReportProps) {
  const [activeTab, setActiveTab] = useState<StatTab>('violation');
  const [filterArea, setFilterArea] = useState('');
  const [filterMonth, setFilterMonth] = useState(0);

  const areas = [...new Set(DEMO_VIOLATIONS.map((v) => v.area))];
  const filteredViolations = DEMO_VIOLATIONS.filter((v) => {
    if (filterArea && v.area !== filterArea) return false;
    if (filterMonth && v.month !== filterMonth) return false;
    return true;
  });

  const repeatCount = filteredViolations.filter((v) => v.isRepeat).length;
  const criticalCount = filteredViolations.filter((v) => v.severity === 'critical' || v.severity === 'high').length;
  const boardLevelCount = filteredViolations.filter((v) => v.resolutionLevel === 'board' || v.resolutionLevel === 'management').length;

  // Group by behavior
  const byBehavior = (Object.keys(VIOLATION_BEHAVIOR_LABELS) as ViolationBehaviorGroup[]).map((bg) => ({
    group: bg,
    label: VIOLATION_BEHAVIOR_LABELS[bg],
    count: filteredViolations.filter((v) => v.behaviorGroup === bg).length,
    repeatCount: filteredViolations.filter((v) => v.behaviorGroup === bg && v.isRepeat).length,
  })).filter((b) => b.count > 0).sort((a, b) => b.count - a.count);

  // Group by area
  const byArea = areas.map((area) => ({
    area,
    count: filteredViolations.filter((v) => v.area === area).length,
    repeatCount: filteredViolations.filter((v) => v.area === area && v.isRepeat).length,
    critical: filteredViolations.filter((v) => v.area === area && (v.severity === 'critical' || v.severity === 'high')).length,
  })).filter((a) => a.count > 0).sort((a, b) => b.count - a.count);

  // Resolution level breakdown
  const byResolution = (['on-site', 'department', 'management', 'board'] as FindingResolutionLevel[]).map((lvl) => ({
    level: lvl,
    label: RESOLUTION_LEVEL_LABELS[lvl],
    count: filteredViolations.filter((v) => v.resolutionLevel === lvl).length,
  }));

  const maxBehaviorCount = Math.max(...byBehavior.map((b) => b.count), 1);
  const maxViolMonthCount = Math.max(...VIOLATIONS_BY_MONTH.map((m) => Math.max(m.violations, m.incidents)), 1);

  const tabs: Array<{ id: StatTab; label: string }> = [
    { id: 'violation', label: 'Phân tích vi phạm' },
    { id: 'unit-score', label: 'Điểm đánh giá đơn vị' },
    { id: 'correlation', label: 'Tương quan Phát hiện–Sự cố' },
    { id: 'themes', label: 'Chuyên đề triển khai' },
  ];

  return (
    <div className="space-y-5">
      {/* Summary KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Tổng vi phạm (YTD)</p>
          <p className="text-3xl mt-1">{DEMO_VIOLATIONS.length}</p>
          <p className="text-xs text-muted-foreground mt-1">{repeatCount} vi phạm lặp lại</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Cao / Nghiêm trọng</p>
          <p className="text-3xl mt-1 text-red-600">{criticalCount}</p>
          <p className="text-xs text-orange-600 mt-1 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />Cần theo dõi sát
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Vi phạm lặp lại</p>
          <p className="text-3xl mt-1 text-orange-600">{repeatCount}</p>
          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
            <RefreshCw className="w-3 h-3" />Khu vực có tái diễn
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Cần cấp quản lý+</p>
          <p className="text-3xl mt-1 text-blue-600">{boardLevelCount}</p>
          <p className="text-xs text-muted-foreground mt-1">Cấp quản lý & lãnh đạo</p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2.5 text-sm border-b-2 transition-colors
              ${activeTab === t.id ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB: Phân tích vi phạm */}
      {activeTab === 'violation' && (
        <div className="space-y-5">
          {/* Filters */}
          <div className="flex gap-3 flex-wrap">
            <select value={filterArea} onChange={(e) => setFilterArea(e.target.value)}
              className="px-3 py-2 border border-border rounded-md bg-background text-sm">
              <option value="">Tất cả khu vực</option>
              {areas.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
            <select value={filterMonth} onChange={(e) => setFilterMonth(Number(e.target.value))}
              className="px-3 py-2 border border-border rounded-md bg-background text-sm">
              <option value={0}>Tất cả tháng</option>
              {[1,2,3,4,5].map((m) => <option key={m} value={m}>Tháng {m}/2026</option>)}
            </select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* By behavior group */}
            <Card className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <Users className="w-5 h-5 text-blue-600" />
                <h4>Vi phạm theo Nhóm hành vi</h4>
              </div>
              <div className="space-y-3">
                {byBehavior.map((b) => (
                  <div key={b.group}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span>{b.label}</span>
                      <div className="flex items-center gap-2">
                        {b.repeatCount > 0 && (
                          <span className="text-xs text-orange-600 flex items-center gap-1">
                            <RefreshCw className="w-3 h-3" />{b.repeatCount} lặp
                          </span>
                        )}
                        <span className="text-primary">{b.count}</span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full transition-all"
                        style={{ width: `${(b.count / maxBehaviorCount) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* By area with repeat flag */}
            <Card className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <Building2 className="w-5 h-5 text-teal-600" />
                <h4>Vi phạm theo Khu vực</h4>
              </div>
              <div className="space-y-3">
                {byArea.map((a) => (
                  <div key={a.area} className={`p-3 rounded-lg border ${a.repeatCount > 0 ? 'border-orange-200 bg-orange-50' : 'border-border bg-background'}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm">{a.area}</p>
                        <div className="flex items-center gap-2 mt-1">
                          {a.repeatCount > 0 && (
                            <span className="text-xs text-orange-600 flex items-center gap-1 bg-orange-100 px-1.5 py-0.5 rounded">
                              <RefreshCw className="w-3 h-3" />{a.repeatCount} lặp lại
                            </span>
                          )}
                          {a.critical > 0 && (
                            <span className="text-xs text-red-600 flex items-center gap-1 bg-red-100 px-1.5 py-0.5 rounded">
                              <AlertTriangle className="w-3 h-3" />{a.critical} cao/nghiêm trọng
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="text-2xl">{a.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Resolution level breakdown */}
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Target className="w-5 h-5 text-purple-600" />
              <h4>Phân cấp mức độ xử lý</h4>
              <p className="text-xs text-muted-foreground ml-2">— Mỗi phát hiện được giao cho cấp xử lý phù hợp</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {byResolution.map((r) => (
                <div key={r.level} className={`p-4 rounded-lg text-center ${RESOLUTION_LEVEL_COLORS[r.level]}`}>
                  <p className="text-3xl">{r.count}</p>
                  <p className="text-xs mt-1">{r.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-3">Mô tả vi phạm</th>
                    <th className="text-left py-2 px-3">Khu vực</th>
                    <th className="text-left py-2 px-3">Nhóm hành vi</th>
                    <th className="text-left py-2 px-3">Mức độ</th>
                    <th className="text-left py-2 px-3">Cấp xử lý</th>
                    <th className="text-center py-2 px-3">Lặp</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredViolations.map((v) => (
                    <tr key={v.id} className={`border-b border-border/50 ${v.isRepeat ? 'bg-orange-50' : ''}`}>
                      <td className="py-2 px-3 text-xs max-w-xs">{v.description}</td>
                      <td className="py-2 px-3 text-xs">{v.area}</td>
                      <td className="py-2 px-3 text-xs">{VIOLATION_BEHAVIOR_LABELS[v.behaviorGroup]}</td>
                      <td className="py-2 px-3">
                        <span className={`text-xs px-1.5 py-0.5 rounded ${FINDING_SEVERITY_COLORS[v.severity]}`}>
                          {FINDING_SEVERITY_LABELS[v.severity]}
                        </span>
                      </td>
                      <td className="py-2 px-3">
                        <span className={`text-xs px-1.5 py-0.5 rounded ${RESOLUTION_LEVEL_COLORS[v.resolutionLevel]}`}>
                          {RESOLUTION_LEVEL_LABELS[v.resolutionLevel]}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-center">
                        {v.isRepeat && <RefreshCw className="w-4 h-4 text-orange-500 mx-auto" />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* TAB: Điểm đánh giá đơn vị */}
      {activeTab === 'unit-score' && (
        <div className="space-y-5">
          <Card className="p-5 bg-blue-50 border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-5 h-5 text-blue-600" />
              <h4 className="text-blue-900">Quy chế đánh giá đơn vị</h4>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div className="bg-white rounded p-3">
                <p className="text-xs text-muted-foreground">Vi phạm thấp</p>
                <p className="text-red-600">−3 điểm/lần</p>
              </div>
              <div className="bg-white rounded p-3">
                <p className="text-xs text-muted-foreground">Vi phạm trung bình</p>
                <p className="text-red-600">−6 điểm/lần</p>
              </div>
              <div className="bg-white rounded p-3">
                <p className="text-xs text-muted-foreground">Vi phạm cao</p>
                <p className="text-red-600">−10 điểm/lần</p>
              </div>
              <div className="bg-white rounded p-3">
                <p className="text-xs text-muted-foreground">Vi phạm nghiêm trọng</p>
                <p className="text-red-600">−20 điểm/lần</p>
              </div>
            </div>
            <div className="flex gap-3 mt-3 text-xs text-blue-700">
              <span>Xếp loại: A (≥90) · B (75–89) · C (60–74) · D (&lt;60)</span>
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-4">
            {UNIT_SCORES.map((u) => (
              <Card key={u.unit} className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4>{u.unit}</h4>
                      <span className={`px-2 py-0.5 rounded text-sm ${GradeColor(u.grade)}`}>
                        Xếp loại {u.grade}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{u.violations} vi phạm</span>
                      <span className="text-red-600">−{u.deductions} điểm</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-3 mt-3">
                      <div className={`h-3 rounded-full transition-all ${u.score >= 90 ? 'bg-green-500' : u.score >= 75 ? 'bg-blue-500' : u.score >= 60 ? 'bg-orange-500' : 'bg-red-500'}`}
                        style={{ width: `${u.score}%` }} />
                    </div>
                  </div>
                  <div className="ml-6 text-right">
                    <p className="text-xs text-muted-foreground">Điểm ATMT</p>
                    <p className={`text-4xl ${u.score >= 90 ? 'text-green-600' : u.score >= 75 ? 'text-blue-600' : u.score >= 60 ? 'text-orange-600' : 'text-red-600'}`}>
                      {u.score}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TAB: Tương quan Phát hiện–Sự cố */}
      {activeTab === 'correlation' && (
        <div className="space-y-5">
          <Card className="p-5 bg-purple-50 border-purple-200">
            <div className="flex items-center gap-2 mb-1">
              <Activity className="w-5 h-5 text-purple-600" />
              <h4 className="text-purple-900">Phân tích tương quan: Phát hiện kiểm tra ↔ Tai nạn/Sự cố</h4>
            </div>
            <p className="text-sm text-purple-700">Khi số phát hiện kiểm tra tăng (kiểm tra hiệu quả hơn), số sự cố thường có xu hướng giảm sau 1–2 tháng — thể hiện tác động tích cực của hoạt động kiểm tra.</p>
          </Card>

          <Card className="p-5">
            <h4 className="mb-4">Biểu đồ so sánh theo tháng (2026)</h4>
            <div className="flex items-end justify-around gap-3 h-48 px-4">
              {VIOLATIONS_BY_MONTH.map((d) => {
                const vH = Math.round((d.violations / maxViolMonthCount) * 140);
                const iH = Math.round((d.incidents / maxViolMonthCount) * 140);
                return (
                  <div key={d.month} className="flex-1 flex flex-col items-center gap-1">
                    <div className="flex items-end gap-1" style={{ height: '140px' }}>
                      <div className="w-6 bg-orange-400 rounded-t" style={{ height: `${vH}px` }}
                        title={`Phát hiện: ${d.violations}`} />
                      <div className="w-6 bg-red-400 rounded-t" style={{ height: `${iH}px` }}
                        title={`Sự cố: ${d.incidents}`} />
                    </div>
                    <span className="text-xs text-muted-foreground">{d.month}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex gap-6 justify-center mt-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-orange-400 inline-block" />Phát hiện vi phạm</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-red-400 inline-block" />Sự cố/TNLĐ</span>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Card className="p-5">
              <h4 className="mb-3">Nhận xét tương quan</h4>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2 p-3 bg-green-50 rounded-lg">
                  <TrendingDown className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-green-800">Tháng 2/2026: Vi phạm tăng (3) → Sự cố giảm (2)</p>
                    <p className="text-xs text-green-600 mt-0.5">Kiểm tra tăng cường → phòng ngừa hiệu quả</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 p-3 bg-red-50 rounded-lg">
                  <TrendingUp className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-red-800">Tháng 3/2026: PX Hóa chất có vi phạm lặp lại → Sự cố tăng (4)</p>
                    <p className="text-xs text-red-600 mt-0.5">Vi phạm không xử lý dứt điểm dẫn đến sự cố</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
                  <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-blue-800">Tháng 4/2026: Vi phạm nghiêm trọng tại PX Gia công → Xử lý cấp lãnh đạo</p>
                    <p className="text-xs text-blue-600 mt-0.5">Biện pháp mạnh → Sự cố tháng 4 giảm xuống 1</p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-5">
              <h4 className="mb-3">Khu vực cần tăng cường kiểm tra</h4>
              <div className="space-y-3">
                {[
                  { area: 'PX Hóa chất', reason: 'Vi phạm lặp lại × 2, sự cố tháng 3 cao', priority: 'Cao', color: 'bg-red-100 text-red-800' },
                  { area: 'PX Gia công', reason: 'Vi phạm nghiêm trọng thiết bị', priority: 'Cao', color: 'bg-red-100 text-red-800' },
                  { area: 'Kho vận', reason: 'Vi phạm 5S lặp lại', priority: 'Trung bình', color: 'bg-orange-100 text-orange-800' },
                ].map((r) => (
                  <div key={r.area} className="flex items-center justify-between p-3 border border-border rounded-lg">
                    <div>
                      <p className="text-sm">{r.area}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{r.reason}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded ${r.color}`}>{r.priority}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB: Chuyên đề triển khai */}
      {activeTab === 'themes' && (
        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-teal-600" />
              <h4>Các chuyên đề kiểm tra năm 2026</h4>
            </div>
            <div className="space-y-4">
              {ANNUAL_THEMES.map((t) => {
                const rate = Math.round((t.deployed.length / t.months.length) * 100);
                return (
                  <div key={t.theme} className="p-4 border border-border rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-sm">{t.theme}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Kế hoạch tháng: {t.months.map((m) => `T${m}`).join(', ')} ·
                          Đã thực hiện: {t.deployed.map((m) => `T${m}`).join(', ')}
                        </p>
                      </div>
                      <div className="text-right ml-4 shrink-0">
                        <p className={`text-sm ${rate === 100 ? 'text-green-600' : rate >= 50 ? 'text-blue-600' : 'text-orange-600'}`}>
                          {rate}% hoàn thành
                        </p>
                        <p className="text-xs text-muted-foreground">{t.findings} phát hiện</p>
                      </div>
                    </div>
                    <div className="flex gap-1 flex-wrap mb-2">
                      {[1,2,3,4,5,6].map((m) => {
                        const planned = t.months.includes(m);
                        const done = t.deployed.includes(m);
                        return (
                          <div key={m} className={`w-8 h-8 rounded flex items-center justify-center text-xs
                            ${done ? 'bg-green-500 text-white' : planned ? 'bg-blue-100 text-blue-700 border border-blue-300' : 'bg-gray-100 text-gray-400'}`}>
                            T{m}
                          </div>
                        );
                      })}
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className={`h-2 rounded-full ${rate === 100 ? 'bg-green-500' : rate >= 50 ? 'bg-blue-500' : 'bg-orange-500'}`}
                        style={{ width: `${rate}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="p-5">
            <h4 className="mb-4">Tổng hợp tháng 5/2026 — Nội dung biện pháp đã triển khai</h4>
            <div className="space-y-2">
              {[
                { bp: 'Kiểm tra sử dụng PPE tại tất cả phân xưởng', status: 'done', findings: 1 },
                { bp: 'Đo kiểm khí tại PX Hóa chất sau sự cố T3', status: 'done', findings: 0 },
                { bp: 'Kiểm tra PCCC định kỳ theo chuyên đề T5', status: 'done', findings: 0 },
                { bp: 'Chuyên đề đột xuất khu vực Kho vận (do vi phạm lặp lại)', status: 'done', findings: 1 },
                { bp: 'Xem xét CAPA còn tồn từ T3-T4', status: 'pending', findings: 0 },
              ].map((item, idx) => (
                <div key={idx} className={`flex items-center justify-between p-3 rounded-lg ${item.status === 'done' ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'}`}>
                  <div className="flex items-center gap-2">
                    {item.status === 'done'
                      ? <CheckCircle className="w-4 h-4 text-green-600 shrink-0" />
                      : <AlertTriangle className="w-4 h-4 text-yellow-600 shrink-0" />}
                    <span className={`text-sm ${item.status === 'done' ? 'text-green-800' : 'text-yellow-800'}`}>{item.bp}</span>
                  </div>
                  {item.findings > 0 && (
                    <span className="text-xs text-orange-600 bg-orange-100 px-2 py-0.5 rounded ml-2 shrink-0">{item.findings} phát hiện</span>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
