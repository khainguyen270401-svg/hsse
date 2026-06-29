import { useState, useMemo, Fragment } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import {
  Table2,
  Zap,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowRight,
  BarChart3,
  Users,
  Filter,
  ChevronDown,
  ChevronUp,
  Link2,
} from 'lucide-react';
import {
  TRAINING_MATRIX,
  AUTO_PLAN_ITEMS,
  THEME_LABELS,
  CYCLE_SHORT,
  COURSE_CATEGORY_COLORS,
  COURSE_CATEGORY_LABELS,
  AUTO_PLAN_REASON_LABELS,
  AUTO_PLAN_REASON_COLORS,
  AutoPlanItem,
  TrainingMatrixRow,
} from './TrainingTypes';

type MatrixSubTab = 'matrix' | 'autoplan' | 'hira';

// All unique themes across the matrix
const ALL_THEMES = [
  'safety-general',
  'fire-prevention',
  'electrical',
  'height-work',
  'chemical',
  'loto',
  'confined-space',
  'forklift',
  'warehouse',
  'contractor-safety',
] as const;

const THEME_SHORT: Record<string, string> = {
  'safety-general': 'AT Nhóm 3',
  'fire-prevention': 'PCCC',
  electrical: 'AT Điện',
  'height-work': 'Trên cao',
  chemical: 'Hóa chất',
  loto: 'LOTO',
  'confined-space': 'KG hạn chế',
  forklift: 'Xe nâng',
  warehouse: 'Kho vận',
  'contractor-safety': 'Nhà thầu',
};

const THEME_ICONS: Record<string, string> = {
  'safety-general': '⚙️',
  'fire-prevention': '🔥',
  electrical: '⚡',
  'height-work': '🧗',
  chemical: '🧪',
  loto: '🔒',
  'confined-space': '🕳️',
  forklift: '🏗️',
  warehouse: '📦',
  'contractor-safety': '👷',
};

const RISK_COLORS: Record<string, string> = {
  high: 'bg-red-100 text-red-700 border-red-300',
  medium: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  low: 'bg-green-100 text-green-700 border-green-300',
};

const RISK_LABELS: Record<string, string> = {
  high: 'Rủi ro cao',
  medium: 'Rủi ro trung bình',
  low: 'Rủi ro thấp',
};

// HIRA links: which risks trigger which training requirements
const HIRA_LINKS = [
  {
    riskId: 'RISK-001',
    activity: 'Bảo trì thiết bị điện cao thế',
    riskScore: 15,
    riskLevel: 'Cao',
    area: 'Phân xưởng sản xuất A',
    triggeredCourses: [
      { theme: 'electrical', courseName: 'An toàn điện – Nhóm 4', courseId: 'TRN-004' },
      { theme: 'loto', courseName: 'LOTO – Khóa cách ly năng lượng', courseId: 'TRN-005' },
    ],
    affectedPositions: ['Kỹ thuật viên bảo trì', 'Kỹ sư bảo trì'],
    status: 'active',
  },
  {
    riskId: 'RISK-002',
    activity: 'Làm việc trên cao – Bảo trì mái nhà',
    riskScore: 20,
    riskLevel: 'Rất cao',
    area: 'Khu vực nhà máy chính',
    triggeredCourses: [
      { theme: 'height-work', courseName: 'Làm việc trên cao – Chống ngã & Cứu hộ', courseId: 'TRN-003' },
    ],
    affectedPositions: ['Kỹ thuật viên bảo trì', 'Kỹ sư bảo trì', 'Tổ trưởng bảo dưỡng'],
    status: 'active',
  },
  {
    riskId: 'RISK-003',
    activity: 'Vận hành máy cắt kim loại',
    riskScore: 8,
    riskLevel: 'Trung bình',
    area: 'Phân xưởng gia công',
    triggeredCourses: [
      { theme: 'loto', courseName: 'LOTO – Khóa cách ly năng lượng', courseId: 'TRN-005' },
      { theme: 'safety-general', courseName: 'An toàn lao động Nhóm 3', courseId: 'TRN-001' },
    ],
    affectedPositions: ['Công nhân vận hành máy móc', 'Công nhân SX'],
    status: 'completed',
  },
  {
    riskId: 'RISK-004',
    activity: 'Xử lý hóa chất ăn mòn',
    riskScore: 12,
    riskLevel: 'Cao',
    area: 'Phân xưởng hóa chất',
    triggeredCourses: [
      { theme: 'chemical', courseName: 'An toàn hóa chất – Nhóm 5', courseId: 'TRN-007' },
    ],
    affectedPositions: ['Công nhân xử lý hóa chất', 'Kỹ sư hóa chất'],
    status: 'active',
  },
];

function PriorityBadge({ priority }: { priority: 'critical' | 'high' | 'medium' }) {
  const map = {
    critical: { cls: 'bg-red-500 text-white', label: '🔴 Khẩn cấp' },
    high: { cls: 'bg-orange-100 text-orange-700 border border-orange-300', label: '🟠 Cao' },
    medium: { cls: 'bg-yellow-100 text-yellow-700 border border-yellow-300', label: '🟡 Trung bình' },
  };
  const { cls, label } = map[priority];
  return <span className={`px-2 py-0.5 rounded text-xs ${cls}`}>{label}</span>;
}

function MatrixCell({ req }: { req?: { cycle: string; category: string; legalGroup?: string; linkedRiskIds?: string[] } | null }) {
  if (!req) return <td className="px-2 py-2 text-center text-muted-foreground/20 border-r border-border/30">—</td>;
  const isLegal = req.category === 'legal';
  const hasRisk = req.linkedRiskIds && req.linkedRiskIds.length > 0;
  return (
    <td className="px-2 py-2 text-center border-r border-border/30">
      <div className={`inline-flex flex-col items-center gap-0.5 px-2 py-1 rounded text-xs ${isLegal ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'}`}>
        <span className="font-mono">{CYCLE_SHORT[req.cycle as keyof typeof CYCLE_SHORT] ?? req.cycle}</span>
        {hasRisk && <span title="Liên kết HIRA"><ShieldAlert className="w-2.5 h-2.5 text-orange-500" /></span>}
      </div>
    </td>
  );
}

export function TrainingMatrixView({ onViewCourse }: { onViewCourse?: (courseId: string) => void }) {
  const [subTab, setSubTab] = useState<MatrixSubTab>('matrix');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [reasonFilter, setReasonFilter] = useState('');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  // Themes that actually appear in the matrix
  const usedThemes = useMemo(() => {
    const set = new Set<string>();
    TRAINING_MATRIX.forEach((row) => row.requirements.forEach((r) => set.add(r.courseTheme)));
    return ALL_THEMES.filter((t) => set.has(t));
  }, []);

  const filteredAutoItems = useMemo(() => {
    return AUTO_PLAN_ITEMS.filter((item) => {
      if (priorityFilter && item.priority !== priorityFilter) return false;
      if (reasonFilter && item.reason !== reasonFilter) return false;
      return true;
    });
  }, [priorityFilter, reasonFilter]);

  const criticalCount = AUTO_PLAN_ITEMS.filter((i) => i.priority === 'critical').length;
  const highCount = AUTO_PLAN_ITEMS.filter((i) => i.priority === 'high').length;

  const SUBTABS = [
    { key: 'matrix' as MatrixSubTab, label: 'Ma trận đào tạo', icon: Table2 },
    { key: 'autoplan' as MatrixSubTab, label: `Kế hoạch tự động (${AUTO_PLAN_ITEMS.length})`, icon: Zap },
    { key: 'hira' as MatrixSubTab, label: 'Liên kết HIRA', icon: ShieldAlert },
  ];

  return (
    <div className="space-y-4">
      {/* Sub-tab bar */}
      <div className="flex gap-1 border-b border-border">
        {SUBTABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setSubTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm border-b-2 flex-shrink-0 transition-colors ${
              subTab === tab.key
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* ══ MA TRẬN ══ */}
      {subTab === 'matrix' && (
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700">
            <Table2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div>
              <strong>Ma trận đào tạo</strong>: Hệ thống tự động đối soát <em>Vị trí (HRM)</em> + <em>Mối nguy (HIRA)</em> + <em>Ma trận</em> để xác định đúng người, đúng khóa, đúng chu kỳ.
              <span className="ml-2"><span className="text-blue-500">■</span> Pháp luật bắt buộc</span>
              <span className="ml-2"><span className="text-purple-500">■</span> Đào tạo nội bộ</span>
              <span className="ml-1.5"><ShieldAlert className="w-3 h-3 inline text-orange-500" /> = Gắn HIRA</span>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-xs min-w-[900px]">
              <thead>
                <tr className="bg-muted/40 border-b border-border">
                  <th className="text-left px-4 py-3 text-muted-foreground w-48 sticky left-0 bg-muted/40">Vị trí / Bộ phận</th>
                  <th className="px-2 py-2 text-muted-foreground w-20">Rủi ro</th>
                  {usedThemes.map((t) => (
                    <th key={t} className="px-2 py-2 text-center text-muted-foreground border-l border-border/30 w-24">
                      <span title={THEME_LABELS[t as keyof typeof THEME_LABELS]}>
                        {THEME_ICONS[t] ?? '📚'} {THEME_SHORT[t] ?? t}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {TRAINING_MATRIX.map((row) => {
                  const reqMap: Record<string, (typeof row.requirements)[0]> = {};
                  row.requirements.forEach((r) => { reqMap[r.courseTheme] = r; });
                  const isExpanded = expandedRow === row.id;
                  return (
                    <Fragment key={row.id}>
                      <tr
                        className="hover:bg-muted/20 cursor-pointer"
                        onClick={() => setExpandedRow(isExpanded ? null : row.id)}
                      >
                        <td className="px-4 py-3 sticky left-0 bg-background border-r border-border/30">
                          <div className="flex items-center gap-2">
                            {isExpanded ? <ChevronUp className="w-3 h-3 text-muted-foreground" /> : <ChevronDown className="w-3 h-3 text-muted-foreground" />}
                            <div>
                              <p className="text-foreground">{row.position}</p>
                              <p className="text-muted-foreground text-xs mt-0.5">{row.department}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-2 py-3 text-center">
                          <span className={`px-1.5 py-0.5 rounded text-xs border ${RISK_COLORS[row.riskLevel]}`}>
                            {row.riskLevel === 'high' ? '🔴' : row.riskLevel === 'medium' ? '🟡' : '🟢'}
                          </span>
                        </td>
                        {usedThemes.map((t) => (
                          <MatrixCell key={t} req={reqMap[t] ?? null} />
                        ))}
                      </tr>
                      {isExpanded && (
                        <tr className="bg-muted/5">
                          <td colSpan={usedThemes.length + 2} className="px-6 py-3">
                            <div className="space-y-2">
                              <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                                <Users className="w-3 h-3" /> Các khóa đào tạo bắt buộc của vị trí <strong>{row.position}</strong>:
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {row.requirements.map((req, i) => (
                                  <div key={i} className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs ${COURSE_CATEGORY_COLORS[req.category]}`}>
                                    <span>{THEME_ICONS[req.courseTheme] ?? '📚'}</span>
                                    <div>
                                      <p>{req.courseName}</p>
                                      <p className="opacity-70">{COURSE_CATEGORY_LABELS[req.category]} · Chu kỳ: {CYCLE_SHORT[req.cycle]}</p>
                                    </div>
                                    {req.linkedRiskIds?.map((rid) => (
                                      <span key={rid} className="px-1.5 py-0.5 rounded bg-orange-100 text-orange-600 border border-orange-300 text-xs flex items-center gap-1">
                                        <ShieldAlert className="w-2.5 h-2.5" /> {rid}
                                      </span>
                                    ))}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
            {Object.entries(RISK_LABELS).map(([k, v]) => (
              <span key={k} className={`px-2 py-0.5 rounded border ${RISK_COLORS[k]}`}>{v}</span>
            ))}
            <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700">■ Pháp luật AT</span>
            <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700">■ Nội bộ</span>
            <span className="px-2 py-0.5 rounded bg-orange-50 text-orange-600">■ Nhà thầu</span>
          </div>
        </div>
      )}

      {/* ══ KẾ HOẠCH TỰ ĐỘNG ══ */}
      {subTab === 'autoplan' && (
        <div className="space-y-4">
          {/* Header info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Card className="p-4 border-red-200 bg-red-50">
              <div className="flex items-center gap-3">
                <XCircle className="w-8 h-8 text-red-500 flex-shrink-0" />
                <div>
                  <p className="text-xs text-red-600">Khẩn cấp (cần xử lý ngay)</p>
                  <p className="text-2xl text-red-700">{criticalCount}</p>
                </div>
              </div>
            </Card>
            <Card className="p-4 border-orange-200 bg-orange-50">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-8 h-8 text-orange-500 flex-shrink-0" />
                <div>
                  <p className="text-xs text-orange-600">Ưu tiên cao</p>
                  <p className="text-2xl text-orange-700">{highCount}</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <Zap className="w-8 h-8 text-primary flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Tổng cần đào tạo</p>
                  <p className="text-2xl text-foreground">{AUTO_PLAN_ITEMS.length}</p>
                </div>
              </div>
            </Card>
          </div>

          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700 flex items-start gap-2">
            <Zap className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>
              Danh sách được <strong>tự động tạo</strong> bởi hệ thống dựa trên: <strong>Ma trận đào tạo</strong> (vị trí → khóa bắt buộc) + <strong>HRM</strong> (ngày gia nhập, vị trí hiện tại) + <strong>HIRA</strong> (mối nguy khu vực làm việc) + <strong>Trạng thái chứng chỉ</strong> hiện có.
            </span>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2 items-center">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="border border-border rounded-md px-3 py-1.5 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Tất cả mức ưu tiên</option>
              <option value="critical">🔴 Khẩn cấp</option>
              <option value="high">🟠 Cao</option>
              <option value="medium">🟡 Trung bình</option>
            </select>
            <select
              value={reasonFilter}
              onChange={(e) => setReasonFilter(e.target.value)}
              className="border border-border rounded-md px-3 py-1.5 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Tất cả lý do</option>
              <option value="cert-expired">Chứng chỉ hết hạn</option>
              <option value="cert-expiring">Sắp hết hạn</option>
              <option value="risk-triggered">Mối nguy HIRA</option>
              <option value="first-time">Chưa từng đào tạo</option>
              <option value="new-employee">Nhân viên mới</option>
            </select>
            {(priorityFilter || reasonFilter) && (
              <Button variant="outline" size="sm" onClick={() => { setPriorityFilter(''); setReasonFilter(''); }} className="h-8 text-xs gap-1">
                <Filter className="w-3 h-3" /> Xóa lọc
              </Button>
            )}
            <span className="text-xs text-muted-foreground ml-auto">{filteredAutoItems.length} mục</span>
          </div>

          {/* Auto-plan list */}
          <div className="space-y-2">
            {filteredAutoItems.map((item) => (
              <Card key={item.id} className={`p-4 ${item.priority === 'critical' ? 'border-red-200 bg-red-50/30' : item.priority === 'high' ? 'border-orange-200 bg-orange-50/20' : ''}`}>
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <PriorityBadge priority={item.priority} />
                      <span className={`px-2 py-0.5 rounded text-xs border ${AUTO_PLAN_REASON_COLORS[item.reason]}`}>
                        {AUTO_PLAN_REASON_LABELS[item.reason]}
                      </span>
                      {item.linkedRiskId && (
                        <span className="px-2 py-0.5 rounded text-xs bg-orange-100 text-orange-700 border border-orange-300 flex items-center gap-1">
                          <ShieldAlert className="w-3 h-3" /> {item.linkedRiskId} · Điểm {item.linkedRiskScore}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Học viên</p>
                        <p className="text-sm text-foreground">{item.fullName} <span className="text-xs text-muted-foreground">({item.employeeCode})</span></p>
                        <p className="text-xs text-muted-foreground">{item.position} · {item.department}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground self-center flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Khóa đào tạo cần thực hiện</p>
                        <p className="text-sm text-foreground flex items-center gap-1">
                          {THEME_ICONS[item.courseTheme] ?? '📚'} {item.requiredCourse}
                        </p>
                        {item.currentCertExpiry && (
                          <p className={`text-xs mt-0.5 ${(item.daysUntilExpiry ?? 0) < 0 ? 'text-red-600' : 'text-yellow-600'}`}>
                            {(item.daysUntilExpiry ?? 0) < 0
                              ? `Hết hạn từ ${item.currentCertExpiry} (${Math.abs(item.daysUntilExpiry!)} ngày trước)`
                              : `Hết hạn ${item.currentCertExpiry} (còn ${item.daysUntilExpiry} ngày)`}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  {item.suggestedCourseId && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-shrink-0 h-8 text-xs gap-1"
                      onClick={() => onViewCourse?.(item.suggestedCourseId!)}
                    >
                      Xem khóa học <ArrowRight className="w-3 h-3" />
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ══ LIÊN KẾT HIRA ══ */}
      {subTab === 'hira' && (
        <div className="space-y-4">
          <div className="p-3 bg-orange-50 border border-orange-200 rounded-xl text-xs text-orange-700 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>
              Khi một vị trí được xác định có <strong>mối nguy cụ thể từ đánh giá rủi ro (HIRA)</strong>, hệ thống tự động gán thêm các khóa đào tạo tương ứng vào kế hoạch của nhân viên ở vị trí đó — đảm bảo họ có đủ năng lực phòng ngừa rủi ro.
            </span>
          </div>

          <div className="space-y-4">
            {HIRA_LINKS.map((link) => (
              <Card key={link.riskId} className="overflow-hidden">
                <div className={`px-4 py-3 border-b border-border flex items-center gap-3 ${link.riskScore >= 16 ? 'bg-red-50' : link.riskScore >= 10 ? 'bg-orange-50' : 'bg-yellow-50'}`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${link.riskScore >= 16 ? 'bg-red-100 text-red-700' : link.riskScore >= 10 ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs text-muted-foreground">{link.riskId}</span>
                      <span className={`px-2 py-0.5 rounded text-xs ${link.riskScore >= 16 ? 'bg-red-100 text-red-700' : link.riskScore >= 10 ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        Điểm rủi ro: {link.riskScore} – {link.riskLevel}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-xs ${link.status === 'active' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                        {link.status === 'active' ? 'Đang hiệu lực' : 'Đã xử lý'}
                      </span>
                    </div>
                    <p className="text-sm text-foreground mt-0.5">{link.activity}</p>
                    <p className="text-xs text-muted-foreground">{link.area}</p>
                  </div>
                </div>

                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Triggered courses */}
                  <div>
                    <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                      <Link2 className="w-3 h-3" /> Khóa đào tạo được kích hoạt:
                    </p>
                    <div className="space-y-1.5">
                      {link.triggeredCourses.map((course) => (
                        <div key={course.courseId} className="flex items-center gap-2 p-2 rounded-lg bg-blue-50 border border-blue-200">
                          <span className="text-sm">{THEME_ICONS[course.theme] ?? '📚'}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-blue-700">{course.courseName}</p>
                            <p className="text-xs text-blue-500 font-mono">{course.courseId}</p>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-6 px-2 text-xs border-blue-300 text-blue-600"
                            onClick={() => onViewCourse?.(course.courseId)}
                          >
                            Xem
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Affected positions */}
                  <div>
                    <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                      <Users className="w-3 h-3" /> Vị trí bị ảnh hưởng (phải hoàn thành đào tạo):
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {link.affectedPositions.map((pos) => (
                        <span key={pos} className="px-2 py-1 rounded-md bg-muted text-xs text-foreground border border-border">
                          👷 {pos}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Summary */}
          <Card className="p-4 bg-muted/20">
            <h4 className="text-sm text-foreground mb-3 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" /> Tóm tắt tác động HIRA → Đào tạo
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
              <div className="p-3 rounded-lg bg-background border border-border">
                <p className="text-xl text-foreground">{HIRA_LINKS.length}</p>
                <p className="text-muted-foreground">Rủi ro liên kết</p>
              </div>
              <div className="p-3 rounded-lg bg-background border border-border">
                <p className="text-xl text-foreground">{HIRA_LINKS.reduce((acc, l) => acc + l.triggeredCourses.length, 0)}</p>
                <p className="text-muted-foreground">Khóa được kích hoạt</p>
              </div>
              <div className="p-3 rounded-lg bg-background border border-border">
                <p className="text-xl text-red-600">{HIRA_LINKS.filter((l) => l.status === 'active').length}</p>
                <p className="text-muted-foreground">Đang hiệu lực</p>
              </div>
              <div className="p-3 rounded-lg bg-background border border-border">
                <p className="text-xl text-green-600">{HIRA_LINKS.filter((l) => l.status === 'completed').length}</p>
                <p className="text-muted-foreground">Đã xử lý</p>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}