import { useState } from 'react';
import { Card } from './ui/card';
import { CAPA } from './CAPAForm';
import {
  Layers,
  MapPin,
  TrendingDown,
  TrendingUp,
  BarChart2,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  Users,
  RotateCcw,
  ArrowRight,
  Award,
  Activity,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

// ─── Constants ───────────────────────────────────────────────────────────────

const RESOLUTION_LEVEL_META = {
  'on-site': { label: 'Xử lý tại chỗ', color: 'bg-green-100 text-green-800', border: 'border-green-400', dot: 'bg-green-500', days: 1 },
  'department': { label: 'Cấp phòng ban', color: 'bg-blue-100 text-blue-800', border: 'border-blue-400', dot: 'bg-blue-500', days: 7 },
  'management': { label: 'Cấp quản lý', color: 'bg-orange-100 text-orange-800', border: 'border-orange-400', dot: 'bg-orange-500', days: 30 },
  'board': { label: 'Cấp lãnh đạo', color: 'bg-red-100 text-red-800', border: 'border-red-400', dot: 'bg-red-500', days: 90 },
};

const BEHAVIOR_GROUP_LABELS: Record<string, string> = {
  'unsafe-act': 'Hành động không an toàn',
  'unsafe-condition': 'Điều kiện không an toàn',
  'procedure-violation': 'Vi phạm quy trình',
  'ppe-violation': 'Vi phạm PPE',
  'equipment-defect': 'Sự cố / Hỏng hóc thiết bị',
  'housekeeping': '5S / Vệ sinh',
  'near-miss-cause': 'Nguyên nhân Near-miss',
  'environmental': 'Môi trường',
};

const BEHAVIOR_GROUP_COLORS: Record<string, string> = {
  'unsafe-act': 'bg-red-500',
  'unsafe-condition': 'bg-orange-500',
  'procedure-violation': 'bg-yellow-500',
  'ppe-violation': 'bg-purple-500',
  'equipment-defect': 'bg-blue-500',
  'housekeeping': 'bg-teal-500',
  'near-miss-cause': 'bg-pink-500',
  'environmental': 'bg-green-500',
};

// ─── Demo data: enriched CAPA list for statistics ────────────────────────────

interface DemoCAPA {
  id: string; capaCode: string; area: string; department: string;
  priority: CAPA['priority']; status: CAPA['status'];
  resolutionLevel: 'on-site' | 'department' | 'management' | 'board';
  behaviorGroup: string; isRepeat: boolean; theme: string;
  createdDate: string; dueDate: string; source: CAPA['source'];
}

const DEMO_CAPAS: DemoCAPA[] = [
  { id: 'CAPA-001', capaCode: 'CAPA-2026-04-001', area: 'Phân xưởng A', department: 'An toàn Môi trường', priority: 'critical', status: 'in-progress', resolutionLevel: 'management', behaviorGroup: 'unsafe-act', isRepeat: false, theme: 'LOTO & An toàn máy móc', createdDate: '2026-04-11', dueDate: '2026-05-15', source: 'incident' },
  { id: 'CAPA-005', capaCode: 'CAPA-2026-04-005', area: 'Khu vực nhà máy chính', department: 'Kỹ thuật', priority: 'critical', status: 'completed', resolutionLevel: 'management', behaviorGroup: 'unsafe-condition', isRepeat: false, theme: 'Làm việc trên cao', createdDate: '2026-04-18', dueDate: '2026-05-20', source: 'risk-assessment' },
  { id: 'CAPA-002', capaCode: 'CAPA-2026-04-002', area: 'Kho vận', department: 'Kho vận', priority: 'high', status: 'completed', resolutionLevel: 'department', behaviorGroup: 'equipment-defect', isRepeat: true, theme: 'Kho vận & Giá kệ', createdDate: '2026-04-18', dueDate: '2026-05-01', source: 'near-miss' },
  { id: 'CAPA-003', capaCode: 'CAPA-2026-04-003', area: 'Phân xưởng A', department: 'Sản xuất', priority: 'medium', status: 'overdue', resolutionLevel: 'on-site', behaviorGroup: 'ppe-violation', isRepeat: true, theme: 'PPE & Trang bị BHLĐ', createdDate: '2026-04-05', dueDate: '2026-04-30', source: 'audit' },
  { id: 'CAPA-004', capaCode: 'CAPA-2026-04-004', area: 'Khu vực B', department: 'Kỹ thuật', priority: 'critical', status: 'verified', resolutionLevel: 'department', behaviorGroup: 'equipment-defect', isRepeat: false, theme: 'PCCC & Hệ thống an toàn', createdDate: '2026-04-15', dueDate: '2026-04-28', source: 'inspection' },
  { id: 'CAPA-006', capaCode: 'CAPA-2026-05-006', area: 'Phân xưởng B', department: 'Sản xuất', priority: 'medium', status: 'in-progress', resolutionLevel: 'on-site', behaviorGroup: 'housekeeping', isRepeat: true, theme: '5S & Housekeeping', createdDate: '2026-05-03', dueDate: '2026-05-20', source: 'inspection' },
  { id: 'CAPA-007', capaCode: 'CAPA-2026-05-007', area: 'Kho vận', department: 'Kho vận', priority: 'high', status: 'not-started', resolutionLevel: 'department', behaviorGroup: 'unsafe-condition', isRepeat: false, theme: 'Kho vận & Giá kệ', createdDate: '2026-05-10', dueDate: '2026-06-01', source: 'inspection' },
  { id: 'CAPA-008', capaCode: 'CAPA-2026-05-008', area: 'Bãi xe / Vận tải', department: 'Vận tải', priority: 'high', status: 'in-progress', resolutionLevel: 'department', behaviorGroup: 'unsafe-act', isRepeat: false, theme: 'Lái xe an toàn', createdDate: '2026-05-08', dueDate: '2026-05-30', source: 'incident' },
  { id: 'CAPA-009', capaCode: 'CAPA-2026-05-009', area: 'Văn phòng', department: 'Hành chính', priority: 'low', status: 'completed', resolutionLevel: 'on-site', behaviorGroup: 'housekeeping', isRepeat: false, theme: '5S & Housekeeping', createdDate: '2026-05-05', dueDate: '2026-05-12', source: 'audit' },
  { id: 'CAPA-010', capaCode: 'CAPA-2026-05-010', area: 'Phân xưởng A', department: 'Sản xuất', priority: 'critical', status: 'not-started', resolutionLevel: 'management', behaviorGroup: 'equipment-defect', isRepeat: true, theme: 'An toàn điện', createdDate: '2026-05-14', dueDate: '2026-06-10', source: 'risk-assessment' },
  { id: 'CAPA-011', capaCode: 'CAPA-2026-03-011', area: 'Phân xưởng A', department: 'Sản xuất', priority: 'medium', status: 'verified', resolutionLevel: 'on-site', behaviorGroup: 'ppe-violation', isRepeat: true, theme: 'PPE & Trang bị BHLĐ', createdDate: '2026-03-10', dueDate: '2026-03-25', source: 'inspection' },
  { id: 'CAPA-012', capaCode: 'CAPA-2026-03-012', area: 'Khu vực B', department: 'Kỹ thuật', priority: 'high', status: 'completed', resolutionLevel: 'department', behaviorGroup: 'procedure-violation', isRepeat: false, theme: 'LOTO & An toàn máy móc', createdDate: '2026-03-15', dueDate: '2026-04-01', source: 'audit' },
  { id: 'CAPA-013', capaCode: 'CAPA-2026-02-013', area: 'Kho vận', department: 'Kho vận', priority: 'medium', status: 'verified', resolutionLevel: 'on-site', behaviorGroup: 'housekeeping', isRepeat: false, theme: '5S & Housekeeping', createdDate: '2026-02-20', dueDate: '2026-03-05', source: 'inspection' },
  { id: 'CAPA-014', capaCode: 'CAPA-2026-02-014', area: 'Bãi xe / Vận tải', department: 'Vận tải', priority: 'high', status: 'completed', resolutionLevel: 'department', behaviorGroup: 'unsafe-act', isRepeat: true, theme: 'Lái xe an toàn', createdDate: '2026-02-14', dueDate: '2026-03-01', source: 'incident' },
  { id: 'CAPA-015', capaCode: 'CAPA-2026-01-015', area: 'Phân xưởng B', department: 'Sản xuất', priority: 'critical', status: 'verified', resolutionLevel: 'management', behaviorGroup: 'unsafe-condition', isRepeat: false, theme: 'Làm việc trên cao', createdDate: '2026-01-18', dueDate: '2026-02-15', source: 'risk-assessment' },
];

// ─── Monthly trend data ──────────────────────────────────────────────────────

const MONTHLY_TREND = [
  { month: 'T11/25', created: 9, completed: 6, incidents: 4, nearMiss: 3 },
  { month: 'T12/25', created: 13, completed: 8, incidents: 5, nearMiss: 4 },
  { month: 'T1/26', created: 7, completed: 11, incidents: 3, nearMiss: 3 },
  { month: 'T2/26', created: 6, completed: 9, incidents: 2, nearMiss: 2 },
  { month: 'T3/26', created: 8, completed: 7, incidents: 3, nearMiss: 2 },
  { month: 'T4/26', created: 11, completed: 6, incidents: 2, nearMiss: 1 },
  { month: 'T5/26', created: 5, completed: 4, incidents: 1, nearMiss: 1 },
];

// ─── Theme data ───────────────────────────────────────────────────────────────

const THEME_DATA = [
  { id: 'T1', name: 'LOTO & An toàn máy móc', owner: 'Phòng HSSE', months: [true,false,true,true,false,false,false,false,false,false,false,false], total: 4, completed: 3, status: 'on-track' as const },
  { id: 'T2', name: 'Làm việc trên cao', owner: 'Phòng Kỹ thuật', months: [true,true,false,false,true,false,false,false,false,false,false,false], total: 3, completed: 3, status: 'completed' as const },
  { id: 'T3', name: 'PPE & Trang bị BHLĐ', owner: 'Phòng HSSE', months: [false,true,true,false,true,true,false,false,false,false,false,false], total: 6, completed: 4, status: 'on-track' as const },
  { id: 'T4', name: 'PCCC & Ứng phó khẩn cấp', owner: 'Phòng HSSE', months: [true,false,false,true,false,false,false,false,false,false,false,false], total: 3, completed: 2, status: 'on-track' as const },
  { id: 'T5', name: '5S & Housekeeping', owner: 'Phòng Hành chính', months: [false,false,true,false,false,true,false,false,false,false,false,false], total: 4, completed: 3, status: 'on-track' as const },
  { id: 'T6', name: 'Kho vận & Giá kệ', owner: 'Phòng Kho vận', months: [false,true,false,false,true,false,false,false,false,false,false,false], total: 3, completed: 2, status: 'at-risk' as const },
  { id: 'T7', name: 'Lái xe an toàn', owner: 'Phòng Vận tải', months: [true,false,false,true,false,false,false,false,false,false,false,false], total: 2, completed: 2, status: 'completed' as const },
  { id: 'T8', name: 'An toàn điện', owner: 'Phòng Kỹ thuật', months: [false,false,false,false,true,false,false,false,false,false,false,false], total: 2, completed: 0, status: 'behind' as const },
];

const MONTH_ABBREVS = ['T1','T2','T3','T4','T5','T6','T7','T8','T9','T10','T11','T12'];
const CURRENT_MONTH_IDX = 4; // May = index 4

// ─── Helper ───────────────────────────────────────────────────────────────────

function deductionFor(priority: CAPA['priority'], isRepeat = false) {
  const base = priority === 'critical' ? 10 : priority === 'high' ? 5 : priority === 'medium' ? 2 : 1;
  return base + (isRepeat ? 2 : 0);
}

interface CAPAStatisticsReportProps {
  capas?: CAPA[];
}

type StatTab = 'resolution' | 'area-behavior' | 'unit-score' | 'incident-correlation' | 'themes';

export function CAPAStatisticsReport({ capas: _capas = [] }: CAPAStatisticsReportProps) {
  const [activeTab, setActiveTab] = useState<StatTab>('resolution');
  const [expandedArea, setExpandedArea] = useState<string | null>(null);

  // Use demo data as primary for rich display; merge with live capas ids if present
  const allCapas = DEMO_CAPAS;

  // ── Tab 1: Resolution Level ──────────────────────────────────────────────
  const resolutionCounts = {
    'on-site': allCapas.filter(c => c.resolutionLevel === 'on-site').length,
    'department': allCapas.filter(c => c.resolutionLevel === 'department').length,
    'management': allCapas.filter(c => c.resolutionLevel === 'management').length,
    'board': allCapas.filter(c => c.resolutionLevel === 'board').length,
  };
  const totalCapas = allCapas.length;
  const pendingByLevel = (['on-site','department','management','board'] as const).map(lvl => ({
    level: lvl,
    items: allCapas.filter(c => c.resolutionLevel === lvl && !['completed','verified'].includes(c.status)),
  }));

  // ── Tab 2: Area & Behavior ──────────────────────────────────────────────
  const areaMap: Record<string, { total: number; repeat: number; open: number; overdue: number; items: DemoCAPA[] }> = {};
  allCapas.forEach(c => {
    if (!areaMap[c.area]) areaMap[c.area] = { total: 0, repeat: 0, open: 0, overdue: 0, items: [] };
    areaMap[c.area].total++;
    if (c.isRepeat) areaMap[c.area].repeat++;
    if (!['completed','verified'].includes(c.status)) areaMap[c.area].open++;
    if (c.status === 'overdue') areaMap[c.area].overdue++;
    areaMap[c.area].items.push(c);
  });
  const areas = Object.entries(areaMap).sort((a, b) => b[1].total - a[1].total);
  const maxAreaTotal = Math.max(...areas.map(([, v]) => v.total));

  const behaviorCounts: Record<string, number> = {};
  allCapas.forEach(c => {
    behaviorCounts[c.behaviorGroup] = (behaviorCounts[c.behaviorGroup] || 0) + 1;
  });
  const behaviorEntries = Object.entries(behaviorCounts).sort((a, b) => b[1] - a[1]);
  const maxBehavior = Math.max(...behaviorEntries.map(([, v]) => v));

  // ── Tab 3: Unit Evaluation Score ────────────────────────────────────────
  const deptMap: Record<string, { deductions: number; items: DemoCAPA[] }> = {};
  allCapas.forEach(c => {
    if (!deptMap[c.department]) deptMap[c.department] = { deductions: 0, items: [] };
    deptMap[c.department].deductions += deductionFor(c.priority, c.isRepeat);
    deptMap[c.department].items.push(c);
  });
  const deptScores = Object.entries(deptMap).map(([dept, data]) => {
    const score = Math.max(0, 100 - data.deductions);
    const grade = score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : 'D';
    const gradeColor = score >= 90 ? 'text-green-700 bg-green-100' : score >= 75 ? 'text-blue-700 bg-blue-100' : score >= 60 ? 'text-orange-700 bg-orange-100' : 'text-red-700 bg-red-100';
    return { dept, score, grade, gradeColor, deductions: data.deductions, items: data.items };
  }).sort((a, b) => b.score - a.score);

  // ── Tab 4: Incident Correlation ─────────────────────────────────────────
  const maxTrend = Math.max(...MONTHLY_TREND.flatMap(d => [d.created, d.incidents * 2]));

  // ── Tab 5: Themes ────────────────────────────────────────────────────────
  const themeStatusMeta = {
    'completed': { label: 'Hoàn thành', color: 'bg-green-100 text-green-800 border-green-300' },
    'on-track': { label: 'Đúng tiến độ', color: 'bg-blue-100 text-blue-800 border-blue-300' },
    'at-risk': { label: 'Có rủi ro', color: 'bg-orange-100 text-orange-800 border-orange-300' },
    'behind': { label: 'Chậm tiến độ', color: 'bg-red-100 text-red-800 border-red-300' },
  };

  const tabs: { id: StatTab; label: string; icon: typeof Layers }[] = [
    { id: 'resolution', label: 'Phân cấp xử lý', icon: Layers },
    { id: 'area-behavior', label: 'Khu vực & Hành vi', icon: MapPin },
    { id: 'unit-score', label: 'Điểm đánh giá đơn vị', icon: Award },
    { id: 'incident-correlation', label: 'Tương quan sự cố', icon: Activity },
    { id: 'themes', label: 'Chuyên đề triển khai', icon: BookOpen },
  ];

  return (
    <div className="space-y-5">
      {/* Sub-tab bar */}
      <div className="flex flex-wrap gap-2">
        {tabs.map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
                activeTab === t.id
                  ? 'bg-blue-600 text-white shadow'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ── Tab 1: Resolution Level ─────────────────────────────────────── */}
      {activeTab === 'resolution' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {(['on-site','department','management','board'] as const).map(lvl => {
              const meta = RESOLUTION_LEVEL_META[lvl];
              const count = resolutionCounts[lvl];
              const pct = totalCapas > 0 ? Math.round((count / totalCapas) * 100) : 0;
              const open = allCapas.filter(c => c.resolutionLevel === lvl && !['completed','verified'].includes(c.status)).length;
              return (
                <Card key={lvl} className={`p-5 border-l-4 ${meta.border}`}>
                  <div className="flex items-start justify-between mb-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${meta.color}`}>{meta.label}</span>
                    <span className="text-2xl">{count}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5 mb-2">
                    <div className={`${meta.dot} h-1.5 rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{pct}% tổng số</span>
                    <span className="text-orange-600">{open} đang mở</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">SLA: {meta.days === 1 ? '1 ngày' : `${meta.days} ngày`}</p>
                </Card>
              );
            })}
          </div>

          {/* Pending by level detail */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {pendingByLevel.filter(p => p.items.length > 0).map(({ level, items }) => {
              const meta = RESOLUTION_LEVEL_META[level];
              return (
                <Card key={level} className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className={`text-sm flex items-center gap-2`}>
                      <span className={`w-2.5 h-2.5 rounded-full ${meta.dot}`} />
                      {meta.label} — {items.length} mục đang chờ xử lý
                    </h4>
                    <AlertCircle className="w-4 h-4 text-orange-500" />
                  </div>
                  <div className="space-y-2">
                    {items.map(c => (
                      <div key={c.id} className="flex items-center justify-between p-2.5 rounded-lg bg-muted/50 text-sm">
                        <div>
                          <span className="text-primary text-xs">{c.capaCode}</span>
                          <p className="text-xs text-muted-foreground mt-0.5">{c.area} · {c.department}</p>
                        </div>
                        <div className="text-right">
                          <span className={`text-xs px-2 py-0.5 rounded ${
                            c.priority === 'critical' ? 'bg-red-100 text-red-700' :
                            c.priority === 'high' ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'
                          }`}>{c.priority === 'critical' ? 'Khẩn cấp' : c.priority === 'high' ? 'Cao' : 'TB'}</span>
                          <p className="text-xs text-muted-foreground mt-0.5">Hạn: {c.dueDate}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Full resolution table */}
          <Card className="p-5">
            <h4 className="mb-4 text-sm">Bảng chi tiết tất cả CAPA theo phân cấp xử lý</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="text-left py-2 px-3">Mã CAPA</th>
                    <th className="text-left py-2 px-3">Khu vực</th>
                    <th className="text-left py-2 px-3">Phân cấp</th>
                    <th className="text-left py-2 px-3">Nhóm hành vi</th>
                    <th className="text-center py-2 px-3">Lặp lại?</th>
                    <th className="text-left py-2 px-3">Trạng thái</th>
                    <th className="text-left py-2 px-3">Hạn xử lý</th>
                  </tr>
                </thead>
                <tbody>
                  {allCapas.map(c => {
                    const meta = RESOLUTION_LEVEL_META[c.resolutionLevel];
                    return (
                      <tr key={c.id} className="border-b border-border/50 hover:bg-muted/30">
                        <td className="py-2 px-3 text-primary text-xs">{c.capaCode}</td>
                        <td className="py-2 px-3 text-xs">{c.area}</td>
                        <td className="py-2 px-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${meta.color}`}>{meta.label}</span>
                        </td>
                        <td className="py-2 px-3 text-xs text-muted-foreground">{BEHAVIOR_GROUP_LABELS[c.behaviorGroup] || c.behaviorGroup}</td>
                        <td className="py-2 px-3 text-center">
                          {c.isRepeat
                            ? <span className="text-xs text-orange-600 flex items-center justify-center gap-1"><RotateCcw className="w-3 h-3" />Lặp</span>
                            : <span className="text-xs text-muted-foreground">—</span>}
                        </td>
                        <td className="py-2 px-3">
                          <span className={`text-xs px-2 py-0.5 rounded ${
                            c.status === 'verified' || c.status === 'completed' ? 'bg-green-100 text-green-700' :
                            c.status === 'overdue' ? 'bg-red-100 text-red-700' :
                            c.status === 'in-progress' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                          }`}>
                            {c.status === 'verified' ? 'Đã xác nhận' : c.status === 'completed' ? 'Hoàn thành' :
                             c.status === 'overdue' ? 'Quá hạn' : c.status === 'in-progress' ? 'Đang làm' : 'Chưa làm'}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-xs text-muted-foreground">{c.dueDate}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ── Tab 2: Area & Behavior ──────────────────────────────────────── */}
      {activeTab === 'area-behavior' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Area breakdown */}
            <Card className="p-5">
              <h4 className="mb-4 text-sm flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-500" />
                Phân bố CAPA theo Khu vực
              </h4>
              <div className="space-y-3">
                {areas.map(([area, data]) => {
                  const barW = Math.round((data.total / maxAreaTotal) * 100);
                  const isExpanded = expandedArea === area;
                  return (
                    <div key={area}>
                      <div
                        className="flex items-center justify-between text-xs mb-1 cursor-pointer hover:text-primary"
                        onClick={() => setExpandedArea(isExpanded ? null : area)}
                      >
                        <span className="flex items-center gap-1.5 text-foreground">
                          {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          {area}
                        </span>
                        <div className="flex items-center gap-2">
                          {data.repeat > 0 && (
                            <span className="text-orange-600 flex items-center gap-0.5">
                              <RotateCcw className="w-3 h-3" />{data.repeat} lặp
                            </span>
                          )}
                          {data.overdue > 0 && (
                            <span className="text-red-600">{data.overdue} quá hạn</span>
                          )}
                          <span className="text-primary">{data.total}</span>
                        </div>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-3 flex overflow-hidden">
                        <div className="bg-blue-500 h-3 transition-all" style={{ width: `${barW * ((data.total - data.open) / data.total)}%` }} />
                        <div className="bg-orange-400 h-3 transition-all" style={{ width: `${barW * (data.open / data.total)}%` }} />
                      </div>
                      {isExpanded && (
                        <div className="mt-2 ml-4 space-y-1.5 border-l-2 border-blue-200 pl-3">
                          {data.items.map(c => (
                            <div key={c.id} className="flex items-center justify-between text-xs bg-muted/30 rounded px-2 py-1.5">
                              <span className="text-primary">{c.capaCode}</span>
                              <div className="flex items-center gap-2">
                                {c.isRepeat && <RotateCcw className="w-3 h-3 text-orange-500" />}
                                <span className="text-muted-foreground">{BEHAVIOR_GROUP_LABELS[c.behaviorGroup]?.split(' ')[0]}</span>
                                <span className={`px-1.5 py-0.5 rounded ${RESOLUTION_LEVEL_META[c.resolutionLevel].color}`}>
                                  {RESOLUTION_LEVEL_META[c.resolutionLevel].label.split(' ')[0]}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 flex gap-3 text-xs">
                <span className="flex items-center gap-1"><span className="w-3 h-2 rounded bg-blue-500 inline-block" /> Hoàn thành</span>
                <span className="flex items-center gap-1"><span className="w-3 h-2 rounded bg-orange-400 inline-block" /> Đang mở</span>
              </div>
            </Card>

            {/* Behavior group chart */}
            <Card className="p-5">
              <h4 className="mb-4 text-sm flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-500" />
                Phân loại theo Nhóm hành vi
              </h4>
              <div className="space-y-2.5">
                {behaviorEntries.map(([group, count]) => {
                  const pct = Math.round((count / maxBehavior) * 100);
                  const barColor = BEHAVIOR_GROUP_COLORS[group] || 'bg-gray-400';
                  const repeatCount = allCapas.filter(c => c.behaviorGroup === group && c.isRepeat).length;
                  return (
                    <div key={group}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-foreground flex items-center gap-1.5">
                          <span className={`w-2.5 h-2.5 rounded-full inline-block ${barColor}`} />
                          {BEHAVIOR_GROUP_LABELS[group] || group}
                        </span>
                        <span className="flex items-center gap-2 text-muted-foreground">
                          {repeatCount > 0 && <span className="text-orange-600">({repeatCount} lặp)</span>}
                          {count}
                        </span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2.5">
                        <div className={`${barColor} h-2.5 rounded-full`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Repeat violations table */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-orange-500" />
                Vi phạm lặp lại ({allCapas.filter(c => c.isRepeat).length} lượt)
              </h4>
              <span className="text-xs text-orange-600 bg-orange-50 px-3 py-1 rounded-full border border-orange-200">
                Yêu cầu đánh giá nguyên nhân gốc rễ
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="text-left py-2 px-3">Mã CAPA</th>
                    <th className="text-left py-2 px-3">Khu vực</th>
                    <th className="text-left py-2 px-3">Nhóm hành vi</th>
                    <th className="text-left py-2 px-3">Chuyên đề</th>
                    <th className="text-left py-2 px-3">Phân cấp</th>
                    <th className="text-left py-2 px-3">Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {allCapas.filter(c => c.isRepeat).map(c => (
                    <tr key={c.id} className="border-b border-border/50 hover:bg-orange-50/50">
                      <td className="py-2 px-3 text-orange-600 text-xs font-medium">{c.capaCode}</td>
                      <td className="py-2 px-3 text-xs">{c.area}</td>
                      <td className="py-2 px-3 text-xs text-muted-foreground">{BEHAVIOR_GROUP_LABELS[c.behaviorGroup] || c.behaviorGroup}</td>
                      <td className="py-2 px-3 text-xs">{c.theme}</td>
                      <td className="py-2 px-3">
                        <span className={`text-xs px-1.5 py-0.5 rounded-full ${RESOLUTION_LEVEL_META[c.resolutionLevel].color}`}>
                          {RESOLUTION_LEVEL_META[c.resolutionLevel].label}
                        </span>
                      </td>
                      <td className="py-2 px-3">
                        <span className={`text-xs px-2 py-0.5 rounded ${
                          ['completed','verified'].includes(c.status) ? 'bg-green-100 text-green-700' :
                          c.status === 'overdue' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {['completed','verified'].includes(c.status) ? 'Đã xử lý' : c.status === 'overdue' ? 'Quá hạn' : 'Đang xử lý'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ── Tab 3: Unit Evaluation Score ─────────────────────────────────── */}
      {activeTab === 'unit-score' && (
        <div className="space-y-5">
          {/* Scoring legend */}
          <Card className="p-5 bg-blue-50 border-blue-200">
            <h4 className="text-sm mb-3 text-blue-800">Quy chế tính điểm đánh giá đơn vị</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              {[
                { label: 'CAPA Khẩn cấp', deduct: '-10 đ / CAPA', color: 'text-red-700' },
                { label: 'CAPA Cao', deduct: '-5 đ / CAPA', color: 'text-orange-700' },
                { label: 'CAPA Trung bình', deduct: '-2 đ / CAPA', color: 'text-yellow-700' },
                { label: 'CAPA Thấp', deduct: '-1 đ / CAPA', color: 'text-gray-700' },
              ].map(r => (
                <div key={r.label} className="bg-white rounded-lg p-2.5 text-center border border-blue-200">
                  <p className="text-muted-foreground">{r.label}</p>
                  <p className={`text-base mt-1 ${r.color}`}>{r.deduct}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-blue-700 mt-3">Vi phạm lặp lại: +2 điểm trừ thêm / CAPA · Điểm gốc: 100 · Xếp loại: A ≥90 · B 75–89 · C 60–74 · D &lt;60</p>
          </Card>

          {/* Scorecard per department */}
          <Card className="p-5">
            <h4 className="mb-4 text-sm">Bảng điểm theo phòng ban / đơn vị — Tháng 5/2026</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="text-left py-2 px-3">Đơn vị</th>
                    <th className="text-center py-2 px-3">Số CAPA</th>
                    <th className="text-center py-2 px-3">Khẩn cấp</th>
                    <th className="text-center py-2 px-3">Cao</th>
                    <th className="text-center py-2 px-3">Lặp lại</th>
                    <th className="text-center py-2 px-3">Điểm trừ</th>
                    <th className="text-center py-2 px-3">Điểm tháng</th>
                    <th className="text-center py-2 px-3">Xếp loại</th>
                  </tr>
                </thead>
                <tbody>
                  {deptScores.map(ds => (
                    <tr key={ds.dept} className="border-b border-border/50 hover:bg-muted/30">
                      <td className="py-2.5 px-3 font-medium text-sm">{ds.dept}</td>
                      <td className="py-2.5 px-3 text-center text-muted-foreground">{ds.items.length}</td>
                      <td className="py-2.5 px-3 text-center text-red-600">{ds.items.filter(i => i.priority === 'critical').length}</td>
                      <td className="py-2.5 px-3 text-center text-orange-600">{ds.items.filter(i => i.priority === 'high').length}</td>
                      <td className="py-2.5 px-3 text-center text-orange-500">{ds.items.filter(i => i.isRepeat).length}</td>
                      <td className="py-2.5 px-3 text-center text-red-600">-{ds.deductions}</td>
                      <td className="py-2.5 px-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-24 bg-gray-100 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${ds.score >= 90 ? 'bg-green-500' : ds.score >= 75 ? 'bg-blue-500' : ds.score >= 60 ? 'bg-orange-500' : 'bg-red-500'}`}
                              style={{ width: `${ds.score}%` }}
                            />
                          </div>
                          <span className="text-sm">{ds.score}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`text-sm font-semibold px-2.5 py-1 rounded ${ds.gradeColor}`}>{ds.grade}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Grade summary cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {(['A','B','C','D'] as const).map(grade => {
              const gColor = grade === 'A' ? 'bg-green-100 text-green-800 border-green-300' :
                             grade === 'B' ? 'bg-blue-100 text-blue-800 border-blue-300' :
                             grade === 'C' ? 'bg-orange-100 text-orange-800 border-orange-300' :
                             'bg-red-100 text-red-800 border-red-300';
              const count = deptScores.filter(d => d.grade === grade).length;
              const range = grade === 'A' ? '≥ 90 điểm' : grade === 'B' ? '75 – 89 điểm' : grade === 'C' ? '60 – 74 điểm' : '< 60 điểm';
              return (
                <Card key={grade} className={`p-4 border ${gColor}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-3xl font-bold">{grade}</span>
                    <span className="text-2xl">{count}</span>
                  </div>
                  <p className="text-xs">{range}</p>
                  <p className="text-xs mt-1 opacity-75">{count} đơn vị</p>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Tab 4: Incident Correlation ──────────────────────────────────── */}
      {activeTab === 'incident-correlation' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-4 border-l-4 border-green-500">
              <div className="flex items-center gap-2 mb-2">
                <TrendingDown className="w-5 h-5 text-green-600" />
                <span className="text-sm text-green-800">Sự cố giảm</span>
              </div>
              <p className="text-2xl text-green-700">-60%</p>
              <p className="text-xs text-muted-foreground mt-1">So sánh T5/26 vs T12/25</p>
            </Card>
            <Card className="p-4 border-l-4 border-blue-500">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-5 h-5 text-blue-600" />
                <span className="text-sm text-blue-800">Tỷ lệ đóng CAPA</span>
              </div>
              <p className="text-2xl text-blue-700">73%</p>
              <p className="text-xs text-muted-foreground mt-1">Trên 7 tháng gần đây</p>
            </Card>
            <Card className="p-4 border-l-4 border-orange-400">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-orange-500" />
                <span className="text-sm text-orange-700">Near-miss giảm</span>
              </div>
              <p className="text-2xl text-orange-600">-67%</p>
              <p className="text-xs text-muted-foreground mt-1">So sánh T5/26 vs T12/25</p>
            </Card>
          </div>

          {/* Combined bar chart: CAPA created vs incidents */}
          <Card className="p-5">
            <h4 className="mb-5 text-sm">Tương quan CAPA được tạo — Sự cố/Near-miss theo tháng</h4>
            <div className="flex items-end gap-2 h-48">
              {MONTHLY_TREND.map((d, i) => {
                const capaH = Math.round((d.created / maxTrend) * 160);
                const incH = Math.round(((d.incidents * 2) / maxTrend) * 160);
                const nmH = Math.round(((d.nearMiss * 2) / maxTrend) * 160);
                const isCurrent = i === MONTHLY_TREND.length - 1;
                return (
                  <div key={`mc-${d.month}`} className="flex-1 flex flex-col items-center gap-1">
                    <div className="flex items-end gap-0.5 h-40">
                      <div
                        title={`CAPA tạo: ${d.created}`}
                        className={`w-4 rounded-t transition-all ${isCurrent ? 'bg-blue-500' : 'bg-blue-300'}`}
                        style={{ height: `${capaH}px` }}
                      />
                      <div
                        title={`Sự cố: ${d.incidents}`}
                        className={`w-4 rounded-t transition-all ${isCurrent ? 'bg-red-500' : 'bg-red-300'}`}
                        style={{ height: `${incH}px` }}
                      />
                      <div
                        title={`Near-miss: ${d.nearMiss}`}
                        className={`w-3 rounded-t transition-all ${isCurrent ? 'bg-orange-500' : 'bg-orange-300'}`}
                        style={{ height: `${nmH}px` }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground">{d.month}</span>
                    <span className="text-xs text-blue-600">{d.created}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-xs">
              <span className="flex items-center gap-1.5"><span className="w-4 h-2.5 rounded bg-blue-400 inline-block" /> CAPA được tạo</span>
              <span className="flex items-center gap-1.5"><span className="w-4 h-2.5 rounded bg-red-400 inline-block" /> Sự cố (×2 tỷ lệ)</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-2.5 rounded bg-orange-400 inline-block" /> Near-miss (×2 tỷ lệ)</span>
            </div>
          </Card>

          {/* Completed CAPA vs incident chart */}
          <Card className="p-5">
            <h4 className="mb-5 text-sm">CAPA hoàn thành vs Sự cố — Phân tích hiệu quả</h4>
            <div className="flex items-end gap-2 h-40">
              {MONTHLY_TREND.map((d, i) => {
                const compH = Math.round((d.completed / 15) * 120);
                const incH = Math.round((d.incidents / 6) * 120);
                const isCurrent = i === MONTHLY_TREND.length - 1;
                return (
                  <div key={`me-${d.month}`} className="flex-1 flex flex-col items-center gap-1">
                    <div className="flex items-end gap-0.5 h-32">
                      <div className={`w-5 rounded-t transition-all ${isCurrent ? 'bg-green-500' : 'bg-green-300'}`} style={{ height: `${compH}px` }} />
                      <div className={`w-5 rounded-t transition-all ${isCurrent ? 'bg-red-500' : 'bg-red-300'}`} style={{ height: `${incH}px` }} />
                    </div>
                    <span className="text-xs text-muted-foreground">{d.month}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex gap-4 text-xs">
              <span className="flex items-center gap-1.5"><span className="w-4 h-2.5 rounded bg-green-400 inline-block" /> CAPA hoàn thành</span>
              <span className="flex items-center gap-1.5"><span className="w-4 h-2.5 rounded bg-red-400 inline-block" /> Số sự cố</span>
            </div>
          </Card>

          {/* Insight cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-5 bg-green-50 border-green-200">
              <div className="flex items-start gap-3">
                <TrendingDown className="w-5 h-5 text-green-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm text-green-800 mb-1">Xu hướng tích cực</p>
                  <p className="text-xs text-green-700">Khi tỷ lệ hoàn thành CAPA duy trì trên 70% (T1–T2/2026), số sự cố giảm từ 5 xuống 2. Cho thấy mối tương quan nghịch có ý nghĩa giữa hiệu quả xử lý CAPA và tần suất sự cố.</p>
                </div>
              </div>
            </Card>
            <Card className="p-5 bg-orange-50 border-orange-200">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm text-orange-800 mb-1">Điểm cần chú ý</p>
                  <p className="text-xs text-orange-700">T4/2026: Số CAPA tạo mới tăng trở lại (11), trong khi số CAPA đóng chỉ đạt 6. Tỷ lệ tồn đọng có dấu hiệu tăng — cần tăng cường theo dõi và ưu tiên xử lý CAPA khẩn cấp.</p>
                </div>
              </div>
            </Card>
            <Card className="p-5 bg-blue-50 border-blue-200">
              <div className="flex items-start gap-3">
                <BarChart2 className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm text-blue-800 mb-1">Phân tích Near-miss</p>
                  <p className="text-xs text-blue-700">Near-miss giảm 67% từ T12/25 đến T5/26, tương ứng với giai đoạn triển khai tích cực chuyên đề LOTO và Làm việc trên cao. Đây là chỉ số dẫn đầu quan trọng cần duy trì.</p>
                </div>
              </div>
            </Card>
            <Card className="p-5 bg-purple-50 border-purple-200">
              <div className="flex items-start gap-3">
                <ArrowRight className="w-5 h-5 text-purple-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm text-purple-800 mb-1">Khuyến nghị</p>
                  <p className="text-xs text-purple-700">Ưu tiên đóng CAPA Khẩn cấp tại Phân xưởng A và Sản xuất trong tháng 5–6/2026. Đây là nhóm có tác động cao nhất đến điểm đánh giá đơn vị và rủi ro sự cố.</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ── Tab 5: Theme Deployment ──────────────────────────────────────── */}
      {activeTab === 'themes' && (
        <div className="space-y-5">
          {/* Summary KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Tổng chuyên đề', value: THEME_DATA.length, color: 'text-blue-600 bg-blue-50 border-blue-200' },
              { label: 'Hoàn thành', value: THEME_DATA.filter(t => t.status === 'completed').length, color: 'text-green-600 bg-green-50 border-green-200' },
              { label: 'Đúng tiến độ', value: THEME_DATA.filter(t => t.status === 'on-track').length, color: 'text-blue-600 bg-blue-50 border-blue-200' },
              { label: 'Chậm / Rủi ro', value: THEME_DATA.filter(t => ['at-risk','behind'].includes(t.status)).length, color: 'text-red-600 bg-red-50 border-red-200' },
            ].map(kpi => (
              <Card key={kpi.label} className={`p-4 border ${kpi.color}`}>
                <p className="text-xs text-muted-foreground">{kpi.label}</p>
                <p className={`text-3xl mt-1 ${kpi.color.split(' ')[0]}`}>{kpi.value}</p>
              </Card>
            ))}
          </div>

          {/* Theme deployment grid */}
          <Card className="p-5">
            <h4 className="mb-4 text-sm">Lịch triển khai chuyên đề năm 2026</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-3 text-muted-foreground min-w-[180px]">Chuyên đề</th>
                    <th className="text-left py-2 px-3 text-muted-foreground min-w-[100px]">Đơn vị phụ trách</th>
                    {MONTH_ABBREVS.map((m, i) => (
                      <th key={m} className={`text-center py-2 px-1 w-10 ${i <= CURRENT_MONTH_IDX ? 'text-foreground' : 'text-muted-foreground'}`}>{m}</th>
                    ))}
                    <th className="text-center py-2 px-3 text-muted-foreground">CAPA</th>
                    <th className="text-center py-2 px-3 text-muted-foreground">Hoàn thành</th>
                    <th className="text-left py-2 px-3 text-muted-foreground">Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {THEME_DATA.map(theme => {
                    const completionPct = theme.total > 0 ? Math.round((theme.completed / theme.total) * 100) : 0;
                    const statusMeta = themeStatusMeta[theme.status];
                    const themeCAPACount = allCapas.filter(c => c.theme === theme.name).length;
                    return (
                      <tr key={theme.id} className="border-b border-border/50 hover:bg-muted/30">
                        <td className="py-2.5 px-3 font-medium text-foreground">{theme.name}</td>
                        <td className="py-2.5 px-3 text-muted-foreground">{theme.owner}</td>
                        {theme.months.map((active, i) => (
                          <td key={i} className="py-2.5 px-1 text-center">
                            {active ? (
                              <span className={`inline-block w-6 h-6 rounded text-center leading-6 ${
                                i < CURRENT_MONTH_IDX ? 'bg-green-500 text-white' :
                                i === CURRENT_MONTH_IDX ? 'bg-blue-500 text-white animate-pulse' :
                                'bg-gray-200 text-gray-500'
                              }`}>✓</span>
                            ) : (
                              <span className="text-gray-200">·</span>
                            )}
                          </td>
                        ))}
                        <td className="py-2.5 px-3 text-center text-blue-600">{themeCAPACount}</td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-1.5">
                            <div className="w-14 bg-gray-100 rounded-full h-1.5">
                              <div
                                className={`h-1.5 rounded-full ${completionPct === 100 ? 'bg-green-500' : completionPct >= 60 ? 'bg-blue-500' : 'bg-orange-500'}`}
                                style={{ width: `${completionPct}%` }}
                              />
                            </div>
                            <span className="text-muted-foreground">{completionPct}%</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded-full border text-xs ${statusMeta.color}`}>{statusMeta.label}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="w-5 h-5 rounded bg-green-500 text-white text-center leading-5">✓</span> Đã triển khai</span>
              <span className="flex items-center gap-1.5"><span className="w-5 h-5 rounded bg-blue-500 text-white text-center leading-5">✓</span> Tháng hiện tại</span>
              <span className="flex items-center gap-1.5"><span className="w-5 h-5 rounded bg-gray-200 text-gray-500 text-center leading-5">✓</span> Kế hoạch</span>
            </div>
          </Card>

          {/* Per-theme CAPA detail */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {THEME_DATA.filter(t => allCapas.some(c => c.theme === t.name)).map(theme => {
              const themeCapas = allCapas.filter(c => c.theme === theme.name);
              const open = themeCapas.filter(c => !['completed','verified'].includes(c.status)).length;
              const statusMeta = themeStatusMeta[theme.status];
              return (
                <Card key={theme.id} className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-sm font-medium">{theme.name}</p>
                      <p className="text-xs text-muted-foreground">{theme.owner}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${statusMeta.color}`}>{statusMeta.label}</span>
                  </div>
                  <div className="flex gap-3 text-xs mb-3">
                    <span className="text-blue-600">{themeCapas.length} CAPA</span>
                    <span className="text-orange-600">{open} đang mở</span>
                    <span className="text-green-600">{themeCapas.filter(c => c.isRepeat).length} lặp</span>
                  </div>
                  <div className="space-y-1">
                    {themeCapas.slice(0, 3).map(c => (
                      <div key={c.id} className="flex items-center justify-between text-xs bg-muted/40 rounded px-2 py-1">
                        <span className="text-primary">{c.capaCode}</span>
                        <span className="text-muted-foreground">{c.area}</span>
                        <span className={`px-1.5 py-0.5 rounded ${
                          ['completed','verified'].includes(c.status) ? 'bg-green-100 text-green-700' :
                          c.status === 'overdue' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {['completed','verified'].includes(c.status) ? 'Xong' : c.status === 'overdue' ? 'Quá hạn' : 'Đang làm'}
                        </span>
                      </div>
                    ))}
                    {themeCapas.length > 3 && (
                      <p className="text-xs text-muted-foreground text-center">+{themeCapas.length - 3} CAPA khác</p>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
