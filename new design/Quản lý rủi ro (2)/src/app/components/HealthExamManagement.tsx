// ─── Quản lý Kế hoạch & Lịch sử Khám Sức khỏe NLĐ ──────────────────────────

import { useState, useMemo } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  Stethoscope, Calendar, Users, Plus, Search, Download, Eye,
  ChevronDown, ChevronUp, CheckCircle2, Clock, XCircle, AlertTriangle,
  FileText, Building2, UserCheck, Edit2, Printer, BarChart3, Activity,
  Heart, TrendingUp, TrendingDown, Minus, Filter, RefreshCw, X,
  ArrowRight, Info, CheckCheck, UserX, Paperclip, CalendarDays,
  ClipboardList, Wallet, BookOpen,
} from 'lucide-react';
import {
  EXAM_SESSIONS,
  EXAM_TYPE_LABELS, EXAM_TYPE_COLORS,
  SESSION_STATUS_LABELS, SESSION_STATUS_COLORS,
  HEALTH_CLASS_LABELS, HEALTH_CLASS_COLORS,
  ExamSession, ExamParticipant,
} from './PersonnelTypes';

// ─── Types ────────────────────────────────────────────────────────────────────

type MainTab = 'sessions' | 'history' | 'trend' | 'stats';

// ─── Sample Consolidated History (từ nhiều đợt & NLĐ) ───────────────────────

const CONSOLIDATED_HISTORY = [
  {
    id: 'HR-001', employeeCode: 'NV-001', fullName: 'Nguyễn Văn An',
    department: 'Phân xưởng SX A', position: 'Thợ vận hành', gender: 'male',
    examDate: '2026-03-15', examType: 'periodic' as const,
    sessionCode: 'KSK-2026-DK-001', facilityName: 'BV Đa khoa KCN',
    healthClass: 'II' as const, bloodPressure: '128/82', heartRate: 78,
    height: 168, weight: 72, bmi: 25.5, vision: '8/10', hearing: 'Bình thường',
    glucose: 95, cholesterol: 195,
    conclusion: 'SK loại II – Sức khỏe khá, tăng huyết áp nhẹ cần theo dõi.',
    followUpRequired: true, followUpDate: '2026-09-15',
  },
  {
    id: 'HR-002', employeeCode: 'NV-001', fullName: 'Nguyễn Văn An',
    department: 'Phân xưởng SX A', position: 'Thợ vận hành', gender: 'male',
    examDate: '2026-04-20', examType: 'specialist' as const,
    sessionCode: 'KSK-2026-CK-001', facilityName: 'BV Bệnh nghề nghiệp TP.HCM',
    healthClass: 'II' as const, bloodPressure: '130/84', heartRate: 80,
    height: 168, weight: 72, bmi: 25.5, vision: '8/10', hearing: 'Suy giảm nhẹ bên phải 15dB',
    conclusion: 'Suy giảm thính lực nhẹ bên phải – Do tiếp xúc tiếng ồn. Cần sử dụng nút bịt tai đúng cách.',
    followUpRequired: true, followUpDate: '2026-10-20',
  },
  {
    id: 'HR-003', employeeCode: 'NV-002', fullName: 'Trần Thị Bích',
    department: 'Phòng Kỹ thuật', position: 'Kỹ sư cơ khí', gender: 'female',
    examDate: '2026-03-15', examType: 'periodic' as const,
    sessionCode: 'KSK-2026-DK-001', facilityName: 'BV Đa khoa KCN',
    healthClass: 'I' as const, bloodPressure: '110/70', heartRate: 72,
    height: 160, weight: 52, bmi: 20.3, vision: '10/10', hearing: 'Bình thường',
    glucose: 88, cholesterol: 165,
    conclusion: 'SK loại I – Sức khỏe tốt, không có bệnh lý.',
    followUpRequired: false,
  },
  {
    id: 'HR-004', employeeCode: 'NV-003', fullName: 'Lê Hoàng Cường',
    department: 'Phân xưởng SX B', position: 'Thợ hàn bậc 4', gender: 'male',
    examDate: '2026-03-15', examType: 'periodic' as const,
    sessionCode: 'KSK-2026-DK-001', facilityName: 'BV Đa khoa KCN',
    healthClass: 'III' as const, bloodPressure: '135/88', heartRate: 82,
    height: 170, weight: 80, bmi: 27.7, vision: '7/10', hearing: 'Bình thường',
    glucose: 108, cholesterol: 215,
    conclusion: 'SK loại III – Tăng huyết áp độ 1, thừa cân, đường huyết biên giới.',
    followUpRequired: true, followUpDate: '2026-06-15',
  },
  {
    id: 'HR-005', employeeCode: 'NV-004', fullName: 'Phạm Thị Dung',
    department: 'Phòng HSSE', position: 'Chuyên viên HSSE', gender: 'female',
    examDate: '2026-03-15', examType: 'periodic' as const,
    sessionCode: 'KSK-2026-DK-001', facilityName: 'BV Đa khoa KCN',
    healthClass: 'I' as const, bloodPressure: '112/72', heartRate: 68,
    height: 158, weight: 50, bmi: 20.0, vision: '10/10', hearing: 'Bình thường',
    glucose: 85, cholesterol: 155,
    conclusion: 'SK loại I – Sức khỏe tốt.',
    followUpRequired: false,
  },
  // Historical – 2025
  {
    id: 'HR-006', employeeCode: 'NV-001', fullName: 'Nguyễn Văn An',
    department: 'Phân xưởng SX A', position: 'Thợ vận hành', gender: 'male',
    examDate: '2025-11-10', examType: 'periodic' as const,
    sessionCode: 'KSK-2025-DK-002', facilityName: 'BV Đa khoa KCN',
    healthClass: 'II' as const, bloodPressure: '125/80', heartRate: 76,
    height: 168, weight: 70, bmi: 24.8, vision: '8/10', hearing: 'Bình thường',
    glucose: 92, cholesterol: 188,
    conclusion: 'SK loại II – Sức khỏe khá.',
    followUpRequired: false,
  },
  {
    id: 'HR-007', employeeCode: 'NV-003', fullName: 'Lê Hoàng Cường',
    department: 'Phân xưởng SX B', position: 'Thợ hàn bậc 4', gender: 'male',
    examDate: '2025-11-10', examType: 'periodic' as const,
    sessionCode: 'KSK-2025-DK-002', facilityName: 'BV Đa khoa KCN',
    healthClass: 'II' as const, bloodPressure: '132/85', heartRate: 80,
    height: 170, weight: 78, bmi: 27.0, vision: '8/10', hearing: 'Bình thường',
    glucose: 102, cholesterol: 205,
    conclusion: 'SK loại II – Sức khỏe khá, thừa cân nhẹ.',
    followUpRequired: false,
  },
  // 2024
  {
    id: 'HR-008', employeeCode: 'NV-001', fullName: 'Nguyễn Văn An',
    department: 'Phân xưởng SX A', position: 'Thợ vận hành', gender: 'male',
    examDate: '2024-10-08', examType: 'periodic' as const,
    sessionCode: 'KSK-2024-DK-002', facilityName: 'BV Đa khoa KCN',
    healthClass: 'I' as const, bloodPressure: '118/76', heartRate: 74,
    height: 168, weight: 68, bmi: 24.1, vision: '9/10', hearing: 'Bình thường',
    glucose: 88, cholesterol: 178,
    conclusion: 'SK loại I – Sức khỏe tốt.',
    followUpRequired: false,
  },
];

// ─── Health Trend per employee ────────────────────────────────────────────────

const HEALTH_TRENDS = [
  {
    employeeCode: 'NV-001', fullName: 'Nguyễn Văn An',
    department: 'Phân xưởng SX A', position: 'Thợ vận hành',
    vitals: [
      { examDate: '2024-10-08', examType: 'periodic', healthClass: 'I', bp: '118/76', hr: 74, weight: 68, bmi: 24.1, glucose: 88, chol: 178, session: 'KSK-2024-DK-002' },
      { examDate: '2025-11-10', examType: 'periodic', healthClass: 'II', bp: '125/80', hr: 76, weight: 70, bmi: 24.8, glucose: 92, chol: 188, session: 'KSK-2025-DK-002' },
      { examDate: '2026-03-15', examType: 'periodic', healthClass: 'II', bp: '128/82', hr: 78, weight: 72, bmi: 25.5, glucose: 95, chol: 195, session: 'KSK-2026-DK-001' },
      { examDate: '2026-04-20', examType: 'specialist', healthClass: 'II', bp: '130/84', hr: 80, weight: 72, bmi: 25.5, glucose: null, chol: null, session: 'KSK-2026-CK-001' },
    ],
    alerts: ['Huyết áp tăng dần qua các kỳ', 'Cân nặng tăng 4kg/2 năm', 'Suy giảm thính lực nhẹ phải phát hiện 04/2026'],
  },
  {
    employeeCode: 'NV-003', fullName: 'Lê Hoàng Cường',
    department: 'Phân xưởng SX B', position: 'Thợ hàn bậc 4',
    vitals: [
      { examDate: '2025-11-10', examType: 'periodic', healthClass: 'II', bp: '132/85', hr: 80, weight: 78, bmi: 27.0, glucose: 102, chol: 205, session: 'KSK-2025-DK-002' },
      { examDate: '2026-03-15', examType: 'periodic', healthClass: 'III', bp: '135/88', hr: 82, weight: 80, bmi: 27.7, glucose: 108, chol: 215, session: 'KSK-2026-DK-001' },
    ],
    alerts: ['Huyết áp tăng → Phân loại SK giảm từ II → III', 'Đường huyết biên giới cần kiểm soát chế độ ăn', 'BMI vượt mức thừa cân'],
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtDate(d?: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('vi-VN');
}
function fmtCurrency(v?: number) {
  if (!v) return '—';
  return v.toLocaleString('vi-VN') + ' ₫';
}
function calcAge(dob: string) {
  return 2026 - parseInt(dob.slice(0, 4));
}

function SH({ icon: Icon, title, color = 'text-foreground', right }: {
  icon: React.ElementType; title: string; color?: string; right?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between pb-2 border-b border-border mb-3">
      <div className={`flex items-center gap-2 ${color}`}>
        <Icon className="w-4 h-4" /><span className="text-sm">{title}</span>
      </div>
      {right}
    </div>
  );
}

function ParticipantStatusBadge({ status }: { status: ExamParticipant['status'] }) {
  const cfg = {
    planned: { label: 'Chờ khám', cls: 'bg-blue-100 text-blue-700' },
    examined: { label: 'Đã khám', cls: 'bg-green-100 text-green-700' },
    absent: { label: 'Vắng mặt', cls: 'bg-red-100 text-red-700' },
    rescheduled: { label: 'Dời lịch', cls: 'bg-orange-100 text-orange-700' },
  }[status];
  return <span className={`px-1.5 py-0.5 rounded text-xs ${cfg.cls}`}>{cfg.label}</span>;
}

function TrendArrow({ vals }: { vals: (number | null)[] }) {
  const valid = vals.filter(v => v !== null) as number[];
  if (valid.length < 2) return <Minus className="w-3.5 h-3.5 text-muted-foreground" />;
  const delta = valid[valid.length - 1] - valid[valid.length - 2];
  if (delta > 0) return <TrendingUp className="w-3.5 h-3.5 text-red-500" />;
  if (delta < 0) return <TrendingDown className="w-3.5 h-3.5 text-green-500" />;
  return <Minus className="w-3.5 h-3.5 text-muted-foreground" />;
}

// ─── Main Component ────────────────────────────────────────────────────────────

export function HealthExamManagement() {
  const [mainTab, setMainTab] = useState<MainTab>('sessions');
  const [expandedSession, setExpandedSession] = useState<string | null>(null);
  const [showNewSession, setShowNewSession] = useState(false);
  const [searchSession, setSearchSession] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchHistory, setSearchHistory] = useState('');
  const [histTypeFilter, setHistTypeFilter] = useState('');
  const [expandedTrend, setExpandedTrend] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState(2026);

  const MAIN_TABS = [
    { key: 'sessions' as MainTab, label: 'Kế hoạch & Đợt khám', icon: CalendarDays },
    { key: 'history' as MainTab, label: 'Lịch sử Khám', icon: ClipboardList },
    { key: 'trend' as MainTab, label: 'Theo dõi SK Cá nhân', icon: Activity },
    { key: 'stats' as MainTab, label: 'Thống kê & Báo cáo', icon: BarChart3 },
  ];

  const filteredSessions = useMemo(() => EXAM_SESSIONS.filter(s => {
    if (searchSession) {
      const q = searchSession.toLowerCase();
      if (!s.name.toLowerCase().includes(q) && !s.sessionCode.toLowerCase().includes(q)) return false;
    }
    if (typeFilter && s.examType !== typeFilter) return false;
    if (statusFilter && s.status !== statusFilter) return false;
    return true;
  }), [searchSession, typeFilter, statusFilter]);

  const filteredHistory = useMemo(() => CONSOLIDATED_HISTORY.filter(h => {
    if (searchHistory) {
      const q = searchHistory.toLowerCase();
      if (!h.fullName.toLowerCase().includes(q) && !h.employeeCode.toLowerCase().includes(q)) return false;
    }
    if (histTypeFilter && h.examType !== histTypeFilter) return false;
    return true;
  }), [searchHistory, histTypeFilter]);

  // Stats
  const completedSessions = EXAM_SESSIONS.filter(s => s.status === 'completed');
  const plannedSessions = EXAM_SESSIONS.filter(s => s.status === 'planned');
  const inProgressSessions = EXAM_SESSIONS.filter(s => s.status === 'in_progress');
  const totalExamined = EXAM_SESSIONS.reduce((s, e) => s + e.totalExamined, 0);
  const totalPlanned = EXAM_SESSIONS.reduce((s, e) => s + e.totalPlanned, 0);

  // Health class distribution from history
  const classDistrib: Record<string, number> = {};
  CONSOLIDATED_HISTORY.forEach(h => { classDistrib[h.healthClass] = (classDistrib[h.healthClass] || 0) + 1; });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-foreground flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-primary" />
            Quản lý Kế hoạch & Lịch sử Khám Sức khỏe NLĐ
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">Theo Thông tư 28/2016/TT-BYT | Nghị định 44/2016/NĐ-CP</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8"><Download className="w-3.5 h-3.5" />Xuất báo cáo</Button>
          <Button size="sm" className="gap-1.5 text-xs h-8" onClick={() => { setMainTab('sessions'); setShowNewSession(true); }}>
            <Plus className="w-3.5 h-3.5" />Lập đợt khám mới
          </Button>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-0.5 border-b border-border overflow-x-auto">
        {MAIN_TABS.map(t => (
          <button key={t.key} onClick={() => setMainTab(t.key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-xs border-b-2 flex-shrink-0 transition-colors ${mainTab === t.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            <t.icon className="w-3.5 h-3.5" />{t.label}
          </button>
        ))}
      </div>

      {/* ════════════════════════════════════════════════════════════
          TAB 1 – KẾ HOẠCH & ĐỢT KHÁM
      ════════════════════════════════════════════════════════════ */}
      {mainTab === 'sessions' && (
        <div className="space-y-5">
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0"><CalendarDays className="w-5 h-5 text-primary" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Tổng đợt khám</p>
                  <p className="text-2xl text-foreground">{EXAM_SESSIONS.length}</p>
                  <p className="text-xs text-muted-foreground">{completedSessions.length} hoàn thành</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center flex-shrink-0"><Clock className="w-5 h-5 text-yellow-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Đang tiến hành</p>
                  <p className="text-2xl text-yellow-700">{inProgressSessions.length}</p>
                  <p className="text-xs text-muted-foreground">{plannedSessions.length} kế hoạch</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0"><UserCheck className="w-5 h-5 text-green-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Lượt đã khám</p>
                  <p className="text-2xl text-green-700">{totalExamined}</p>
                  <p className="text-xs text-muted-foreground">/ {totalPlanned} kế hoạch ({Math.round(totalExamined / totalPlanned * 100)}%)</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0"><Wallet className="w-5 h-5 text-blue-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Chi phí 2026</p>
                  <p className="text-lg text-blue-700">
                    {((EXAM_SESSIONS.filter(s => s.periodYear === 2026).reduce((sum, s) => sum + (s.actualCost ?? s.estimatedCost ?? 0), 0)) / 1e6).toFixed(1)}M ₫
                  </p>
                  <p className="text-xs text-muted-foreground">thực tế / ước tính</p>
                </div>
              </div>
            </Card>
          </div>

          {/* New Session Form */}
          {showNewSession && (
            <Card className="p-5 border-primary/40 bg-primary/5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-primary"><CalendarDays className="w-4 h-4" /><span className="text-sm">Lập đợt khám sức khỏe mới</span></div>
                <button onClick={() => setShowNewSession(false)} className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-muted"><X className="w-4 h-4" /></button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                <div className="sm:col-span-2">
                  <label className="text-xs text-muted-foreground block mb-1">Tên đợt khám <span className="text-red-500">*</span></label>
                  <Input placeholder="VD: Khám sức khỏe định kỳ toàn công ty – Đợt 1/2026" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Loại khám <span className="text-red-500">*</span></label>
                  <select className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background">
                    {Object.entries(EXAM_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Kỳ khám</label>
                  <Input placeholder="VD: Đợt 2 – Quý II/2026" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Ngày dự kiến khám <span className="text-red-500">*</span></label>
                  <Input type="date" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Cơ sở y tế <span className="text-red-500">*</span></label>
                  <Input placeholder="Tên bệnh viện / phòng khám" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-muted-foreground block mb-1">Địa chỉ cơ sở y tế</label>
                  <Input placeholder="Số nhà, đường, quận/huyện, tỉnh/thành phố" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Người phụ trách</label>
                  <Input placeholder="Tên + bộ phận" defaultValue="BS. Trần Thị Lan – Phòng Y tế" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Chi phí ước tính (VNĐ)</label>
                  <Input type="number" placeholder="0" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-muted-foreground block mb-1">Ghi chú</label>
                  <Input placeholder="Lưu ý về đối tượng khám, hạng mục đặc biệt..." />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowNewSession(false)}>Hủy</Button>
                <Button size="sm" className="gap-1"><CheckCheck className="w-3.5 h-3.5" />Lưu & Lập danh sách NLĐ</Button>
              </div>
            </Card>
          )}

          {/* Filter */}
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-44">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm đợt khám..." className="pl-9" value={searchSession} onChange={e => setSearchSession(e.target.value)} />
            </div>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
              className="border border-border rounded-md px-3 py-2 text-xs bg-background focus:outline-none">
              <option value="">Tất cả loại khám</option>
              {Object.entries(EXAM_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="border border-border rounded-md px-3 py-2 text-xs bg-background focus:outline-none">
              <option value="">Tất cả trạng thái</option>
              {Object.entries(SESSION_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>

          {/* Session Cards */}
          <div className="space-y-4">
            {filteredSessions.map(session => {
              const isExp = expandedSession === session.id;
              const pct = session.totalPlanned > 0 ? Math.round(session.totalExamined / session.totalPlanned * 100) : 0;
              return (
                <Card key={session.id} className={`overflow-hidden ${session.status === 'in_progress' ? 'border-yellow-300' : session.status === 'planned' ? 'border-dashed border-primary/40' : ''}`}>
                  {/* Card header */}
                  <div className="p-4 cursor-pointer hover:bg-muted/10 transition-colors" onClick={() => setExpandedSession(isExp ? null : session.id)}>
                    <div className="flex items-start gap-3 flex-wrap">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${session.status === 'completed' ? 'bg-green-100' : session.status === 'in_progress' ? 'bg-yellow-100' : 'bg-blue-100'}`}>
                        <Stethoscope className={`w-5 h-5 ${session.status === 'completed' ? 'text-green-600' : session.status === 'in_progress' ? 'text-yellow-600' : 'text-blue-600'}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-0.5">
                          <span className="font-mono text-xs text-primary">{session.sessionCode}</span>
                          <span className={`px-1.5 py-0.5 rounded border text-xs ${EXAM_TYPE_COLORS[session.examType]}`}>{EXAM_TYPE_LABELS[session.examType]}</span>
                          <span className={`px-1.5 py-0.5 rounded border text-xs ${SESSION_STATUS_COLORS[session.status]}`}>{SESSION_STATUS_LABELS[session.status]}</span>
                        </div>
                        <p className="text-sm text-foreground mb-0.5">{session.name}</p>
                        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-0.5"><Calendar className="w-3 h-3" />{fmtDate(session.plannedDate)}</span>
                          <span className="flex items-center gap-0.5"><Building2 className="w-3 h-3" />{session.facilityName}</span>
                          <span className="flex items-center gap-0.5"><Users className="w-3 h-3" />{session.totalExamined}/{session.totalPlanned} NLĐ</span>
                          {session.actualCost && <span className="flex items-center gap-0.5"><Wallet className="w-3 h-3" />{fmtCurrency(session.actualCost)}</span>}
                        </div>
                      </div>
                      <div className="flex-shrink-0 text-right min-w-[80px]">
                        <p className="text-2xl text-foreground">{pct}%</p>
                        <p className="text-xs text-muted-foreground">hoàn thành</p>
                        {/* Mini progress bar */}
                        <div className="h-1.5 bg-muted rounded-full mt-1.5 w-20 ml-auto">
                          <div className={`h-1.5 rounded-full ${session.status === 'completed' ? 'bg-green-500' : session.status === 'in_progress' ? 'bg-yellow-500' : 'bg-blue-400'}`}
                            style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                      {isExp ? <ChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
                    </div>
                  </div>

                  {/* Expanded detail */}
                  {isExp && (
                    <div className="border-t border-border bg-muted/5 p-4 space-y-4">
                      {/* Session info */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                        <div className="p-2 rounded-lg border border-border bg-background">
                          <p className="text-muted-foreground mb-0.5">Kỳ khám</p>
                          <p className="text-foreground">{session.periodLabel}</p>
                        </div>
                        <div className="p-2 rounded-lg border border-border bg-background">
                          <p className="text-muted-foreground mb-0.5">Cơ sở y tế</p>
                          <p className="text-foreground">{session.facilityName}</p>
                          {session.facilityAddress && <p className="text-muted-foreground text-[10px] mt-0.5">{session.facilityAddress}</p>}
                        </div>
                        <div className="p-2 rounded-lg border border-border bg-background">
                          <p className="text-muted-foreground mb-0.5">Người phụ trách</p>
                          <p className="text-foreground">{session.coordinatorName}</p>
                        </div>
                        <div className="p-2 rounded-lg border border-border bg-background">
                          <p className="text-muted-foreground mb-0.5">Ngày dự kiến</p>
                          <p className="text-foreground">{fmtDate(session.plannedDate)}</p>
                        </div>
                        {session.actualDate && (
                          <div className="p-2 rounded-lg border border-border bg-background">
                            <p className="text-muted-foreground mb-0.5">Ngày thực hiện</p>
                            <p className="text-foreground">{fmtDate(session.actualDate)}</p>
                          </div>
                        )}
                        <div className="p-2 rounded-lg border border-border bg-background">
                          <p className="text-muted-foreground mb-0.5">Chi phí</p>
                          <p className="text-foreground">
                            {session.actualCost ? <><span className="text-green-700">{fmtCurrency(session.actualCost)}</span> (thực tế)</> : <><span className="text-muted-foreground">{fmtCurrency(session.estimatedCost)}</span> (ước tính)</>}
                          </p>
                        </div>
                      </div>

                      {session.notes && (
                        <p className="text-xs text-muted-foreground italic p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-700">{session.notes}</p>
                      )}

                      {/* Participants */}
                      {session.participants.length > 0 && (
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-xs text-muted-foreground flex items-center gap-1"><Users className="w-3.5 h-3.5" />Danh sách NLĐ tham gia ({session.participants.length} người hiển thị)</p>
                            <div className="flex gap-1.5">
                              <Button variant="outline" size="sm" className="h-7 text-xs gap-1"><Download className="w-3 h-3" />Xuất Excel</Button>
                              <Button size="sm" className="h-7 text-xs gap-1"><Plus className="w-3 h-3" />Thêm NLĐ</Button>
                            </div>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full text-xs">
                              <thead className="border-b border-border">
                                <tr className="text-muted-foreground text-left">
                                  <th className="py-2 px-2">STT</th>
                                  <th className="py-2 px-2">Mã NV</th>
                                  <th className="py-2 px-2">Họ và tên</th>
                                  <th className="py-2 px-2">Bộ phận</th>
                                  <th className="py-2 px-2">Vị trí</th>
                                  <th className="py-2 px-2">Tuổi</th>
                                  <th className="py-2 px-2">Giới tính</th>
                                  <th className="py-2 px-2 text-center">Trạng thái</th>
                                  <th className="py-2 px-2 text-center">Phân loại SK</th>
                                  <th className="py-2 px-2">Ghi chú</th>
                                </tr>
                              </thead>
                              <tbody>
                                {session.participants.map((p, i) => (
                                  <tr key={p.employeeId} className="border-b border-border/60 hover:bg-muted/10">
                                    <td className="py-2 px-2 text-muted-foreground">{i + 1}</td>
                                    <td className="py-2 px-2 font-mono text-primary">{p.employeeCode}</td>
                                    <td className="py-2 px-2 text-foreground">{p.fullName}</td>
                                    <td className="py-2 px-2 text-muted-foreground">{p.department}</td>
                                    <td className="py-2 px-2 text-muted-foreground">{p.position}</td>
                                    <td className="py-2 px-2 text-muted-foreground">{calcAge(p.dateOfBirth)}</td>
                                    <td className="py-2 px-2 text-muted-foreground">{p.gender === 'male' ? 'Nam' : 'Nữ'}</td>
                                    <td className="py-2 px-2 text-center"><ParticipantStatusBadge status={p.status} /></td>
                                    <td className="py-2 px-2 text-center">
                                      {p.healthClass
                                        ? <span className={`px-2 py-0.5 rounded border text-xs ${HEALTH_CLASS_COLORS[p.healthClass]}`}>{p.healthClass}</span>
                                        : <span className="text-muted-foreground">—</span>}
                                    </td>
                                    <td className="py-2 px-2 text-muted-foreground italic">{p.notes ?? '—'}</td>
                                  </tr>
                                ))}
                                {session.totalPlanned > session.participants.length && (
                                  <tr>
                                    <td colSpan={10} className="py-2 px-2 text-center text-muted-foreground text-[11px]">
                                      ... và {session.totalPlanned - session.participants.length} NLĐ khác (xem đầy đủ khi tải danh sách)
                                    </td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {/* Attachments */}
                      {(session.attachments?.length ?? 0) > 0 && (
                        <div>
                          <p className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1"><Paperclip className="w-3.5 h-3.5" />Hồ sơ đính kèm</p>
                          <div className="flex flex-wrap gap-1.5">
                            {session.attachments!.map((att, i) => (
                              <span key={i} className="flex items-center gap-1 px-2 py-1 rounded border border-border bg-muted/10 text-xs text-primary cursor-pointer hover:bg-primary/10">
                                <FileText className="w-3 h-3" />{att}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="outline" className="gap-1 h-7 text-xs"><Printer className="w-3 h-3" />In danh sách</Button>
                        <Button size="sm" variant="outline" className="gap-1 h-7 text-xs"><Download className="w-3 h-3" />Xuất Excel</Button>
                        {session.status === 'planned' && <Button size="sm" className="gap-1 h-7 text-xs"><Edit2 className="w-3 h-3" />Chỉnh sửa</Button>}
                        {session.status === 'in_progress' && <Button size="sm" className="gap-1 h-7 text-xs bg-green-600 hover:bg-green-700"><UserCheck className="w-3 h-3" />Cập nhật kết quả</Button>}
                        {session.status === 'completed' && <Button size="sm" variant="outline" className="gap-1 h-7 text-xs"><Eye className="w-3 h-3" />Xem báo cáo</Button>}
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════
          TAB 2 – LỊCH SỬ KHÁM
      ════════════════════════════════════════════════════════════ */}
      {mainTab === 'history' && (
        <div className="space-y-5">
          {/* Type filter chips */}
          <div className="flex flex-wrap gap-1.5">
            <button onClick={() => setHistTypeFilter('')}
              className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${!histTypeFilter ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:border-primary/50'}`}>
              Tất cả ({CONSOLIDATED_HISTORY.length})
            </button>
            {Object.entries(EXAM_TYPE_LABELS).map(([k, v]) => {
              const cnt = CONSOLIDATED_HISTORY.filter(h => h.examType === k).length;
              if (!cnt) return null;
              return (
                <button key={k} onClick={() => setHistTypeFilter(k)}
                  className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${histTypeFilter === k ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:border-primary/50'}`}>
                  {v} ({cnt})
                </button>
              );
            })}
          </div>

          {/* Search */}
          <div className="flex gap-2">
            <div className="relative flex-1 min-w-44">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm tên NLĐ, mã nhân viên..." className="pl-9" value={searchHistory} onChange={e => setSearchHistory(e.target.value)} />
            </div>
            <select value={selectedYear} onChange={e => setSelectedYear(+e.target.value)}
              className="border border-border rounded-md px-3 py-2 text-xs bg-background focus:outline-none">
              <option value={2026}>Năm 2026</option>
              <option value={2025}>Năm 2025</option>
              <option value={2024}>Năm 2024</option>
              <option value={0}>Tất cả năm</option>
            </select>
            <Button variant="outline" size="sm" className="gap-1 h-9 text-xs"><Download className="w-3.5 h-3.5" />Xuất</Button>
          </div>

          {/* History table */}
          <Card className="p-5">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="border-b border-border">
                  <tr className="text-muted-foreground text-left">
                    <th className="py-2 px-2">Ngày khám</th>
                    <th className="py-2 px-2">Loại khám</th>
                    <th className="py-2 px-2">Mã NV</th>
                    <th className="py-2 px-2">Họ và tên</th>
                    <th className="py-2 px-2">Bộ phận</th>
                    <th className="py-2 px-2">Đợt khám</th>
                    <th className="py-2 px-2 text-center">SK</th>
                    <th className="py-2 px-2 text-center">HA</th>
                    <th className="py-2 px-2 text-center">BMI</th>
                    <th className="py-2 px-2 text-center">Glucose</th>
                    <th className="py-2 px-2 text-center">Tái khám</th>
                    <th className="py-2 px-2">Cơ sở y tế</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory
                    .filter(h => !selectedYear || new Date(h.examDate).getFullYear() === selectedYear)
                    .sort((a, b) => b.examDate.localeCompare(a.examDate))
                    .map(h => {
                      const bpSystolic = h.bloodPressure ? parseInt(h.bloodPressure.split('/')[0]) : null;
                      const bpWarn = bpSystolic && bpSystolic >= 130;
                      const bmiWarn = h.bmi && h.bmi >= 25;
                      const glucoseWarn = h.glucose && h.glucose >= 100;
                      return (
                        <tr key={h.id} className="border-b border-border/60 hover:bg-muted/10">
                          <td className="py-2 px-2 text-muted-foreground whitespace-nowrap">{fmtDate(h.examDate)}</td>
                          <td className="py-2 px-2">
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] ${EXAM_TYPE_COLORS[h.examType]}`}>{EXAM_TYPE_LABELS[h.examType]}</span>
                          </td>
                          <td className="py-2 px-2 font-mono text-primary">{h.employeeCode}</td>
                          <td className="py-2 px-2 text-foreground whitespace-nowrap">{h.fullName}</td>
                          <td className="py-2 px-2 text-muted-foreground">{h.department}</td>
                          <td className="py-2 px-2 font-mono text-[10px] text-muted-foreground">{h.sessionCode}</td>
                          <td className="py-2 px-2 text-center">
                            <span className={`px-1.5 py-0.5 rounded border text-xs ${HEALTH_CLASS_COLORS[h.healthClass]}`}>{h.healthClass}</span>
                          </td>
                          <td className={`py-2 px-2 text-center ${bpWarn ? 'text-red-600' : 'text-muted-foreground'}`}>{h.bloodPressure ?? '—'}</td>
                          <td className={`py-2 px-2 text-center ${bmiWarn ? 'text-orange-600' : 'text-muted-foreground'}`}>{h.bmi?.toFixed(1) ?? '—'}</td>
                          <td className={`py-2 px-2 text-center ${glucoseWarn ? 'text-orange-600' : 'text-muted-foreground'}`}>{h.glucose ?? '—'}</td>
                          <td className="py-2 px-2 text-center">
                            {h.followUpRequired
                              ? <span className="px-1.5 py-0.5 rounded bg-orange-100 text-orange-700 text-[10px]">⚠️ {fmtDate(h.followUpDate)}</span>
                              : <span className="text-green-600">✓</span>}
                          </td>
                          <td className="py-2 px-2 text-muted-foreground text-[10px]">{h.facilityName}</td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted-foreground mt-2 text-right">
              Hiển thị {filteredHistory.filter(h => !selectedYear || new Date(h.examDate).getFullYear() === selectedYear).length} bản ghi
            </p>
          </Card>

          {/* Legend */}
          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground p-3 rounded-xl border border-border bg-muted/5">
            <span className="text-red-600">⚠ HA ≥ 130/85</span>
            <span className="text-orange-600">⚠ BMI ≥ 25</span>
            <span className="text-orange-600">⚠ Glucose ≥ 100 mg/dL</span>
            <span className="text-foreground ml-auto">Đơn vị: HA (mmHg) | BMI (kg/m²) | Glucose (mg/dL)</span>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════
          TAB 3 – THEO DÕI SK CÁ NHÂN
      ════════════════════════════════════════════════════════════ */}
      {mainTab === 'trend' && (
        <div className="space-y-4">
          <div className="p-3 rounded-xl border border-blue-200 bg-blue-50/50 flex items-start gap-2 text-xs text-blue-700">
            <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <p>Theo dõi lịch sử diễn biến các chỉ số sức khỏe qua các kỳ khám của từng NLĐ. Các mũi tên chỉ chiều hướng thay đổi so với kỳ trước.</p>
          </div>

          {HEALTH_TRENDS.map(trend => {
            const isExp = expandedTrend === trend.employeeCode;
            const latestVital = trend.vitals[trend.vitals.length - 1];
            const latestClass = latestVital.healthClass;
            const prevClass = trend.vitals.length > 1 ? trend.vitals[trend.vitals.length - 2].healthClass : null;
            const classChange = prevClass && prevClass !== latestClass;

            return (
              <Card key={trend.employeeCode} className={`overflow-hidden ${trend.alerts.length > 0 ? 'border-orange-300' : ''}`}>
                <div className="p-4 cursor-pointer hover:bg-muted/10 transition-colors" onClick={() => setExpandedTrend(isExp ? null : trend.employeeCode)}>
                  <div className="flex items-start gap-3 flex-wrap">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 border ${HEALTH_CLASS_COLORS[latestClass]}`}>
                      <span className="text-sm">{latestClass}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <span className="font-mono text-xs text-primary">{trend.employeeCode}</span>
                        <span className="text-sm text-foreground">{trend.fullName}</span>
                        {classChange && (
                          <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-xs flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />SK giảm {prevClass} → {latestClass}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{trend.department} · {trend.position}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{trend.vitals.length} lần khám · Gần nhất: {fmtDate(latestVital.examDate)}</p>
                    </div>
                    <div className="flex-shrink-0">
                      {trend.alerts.length > 0 && (
                        <span className="px-2 py-0.5 rounded bg-orange-100 text-orange-700 text-xs flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />{trend.alerts.length} cảnh báo
                        </span>
                      )}
                    </div>
                    {isExp ? <ChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
                  </div>
                </div>

                {isExp && (
                  <div className="border-t border-border bg-muted/5 p-4 space-y-4">
                    {/* Alerts */}
                    {trend.alerts.length > 0 && (
                      <div className="space-y-1.5">
                        {trend.alerts.map((alert, i) => (
                          <div key={i} className="flex items-center gap-2 p-2 rounded-lg border border-orange-200 bg-orange-50 text-xs text-orange-700">
                            <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />{alert}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Vitals trend table */}
                    <div>
                      <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1"><Activity className="w-3.5 h-3.5" />Lịch sử theo dõi chỉ số sức khỏe qua các kỳ khám</p>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs border border-border rounded-lg overflow-hidden">
                          <thead className="bg-muted/20">
                            <tr className="text-muted-foreground">
                              <th className="text-left py-2 px-3">Kỳ khám</th>
                              <th className="text-center py-2 px-3">Loại</th>
                              <th className="text-center py-2 px-3">SK</th>
                              <th className="text-center py-2 px-3">Huyết áp</th>
                              <th className="text-center py-2 px-3">Nhịp tim</th>
                              <th className="text-center py-2 px-3">Cân nặng (kg)</th>
                              <th className="text-center py-2 px-3">BMI</th>
                              <th className="text-center py-2 px-3">Glucose (mg/dL)</th>
                              <th className="text-center py-2 px-3">Cholesterol</th>
                              <th className="text-left py-2 px-3">Đợt khám</th>
                            </tr>
                          </thead>
                          <tbody>
                            {trend.vitals.map((v, i) => {
                              const prev = i > 0 ? trend.vitals[i - 1] : null;
                              const bpSys = parseInt(v.bp.split('/')[0]);
                              return (
                                <tr key={i} className={`border-t border-border ${i === trend.vitals.length - 1 ? 'bg-primary/5' : ''}`}>
                                  <td className="py-2 px-3 text-muted-foreground whitespace-nowrap">{fmtDate(v.examDate)}</td>
                                  <td className="py-2 px-3 text-center">
                                    <span className={`px-1.5 py-0.5 rounded border text-[10px] ${EXAM_TYPE_COLORS[v.examType as keyof typeof EXAM_TYPE_COLORS]}`}>{EXAM_TYPE_LABELS[v.examType as keyof typeof EXAM_TYPE_LABELS]?.split(' ')[1] ?? v.examType}</span>
                                  </td>
                                  <td className="py-2 px-3 text-center">
                                    <div className="flex items-center justify-center gap-1">
                                      <span className={`px-1.5 py-0.5 rounded border text-xs ${HEALTH_CLASS_COLORS[v.healthClass]}`}>{v.healthClass}</span>
                                      {prev && prev.healthClass !== v.healthClass && (
                                        <span className="text-[10px] text-red-500">↓</span>
                                      )}
                                    </div>
                                  </td>
                                  <td className={`py-2 px-3 text-center ${bpSys >= 130 ? 'text-red-600' : bpSys >= 120 ? 'text-orange-500' : 'text-foreground'}`}>
                                    <div className="flex items-center justify-center gap-1">
                                      {v.bp}
                                      {prev && <TrendArrow vals={[parseInt(prev.bp.split('/')[0]), bpSys]} />}
                                    </div>
                                  </td>
                                  <td className="py-2 px-3 text-center text-muted-foreground">
                                    <div className="flex items-center justify-center gap-1">
                                      {v.hr}
                                      {prev && <TrendArrow vals={[prev.hr, v.hr]} />}
                                    </div>
                                  </td>
                                  <td className="py-2 px-3 text-center text-muted-foreground">
                                    <div className="flex items-center justify-center gap-1">
                                      {v.weight}
                                      {prev && <TrendArrow vals={[prev.weight, v.weight]} />}
                                    </div>
                                  </td>
                                  <td className={`py-2 px-3 text-center ${v.bmi >= 25 ? 'text-orange-500' : 'text-foreground'}`}>
                                    <div className="flex items-center justify-center gap-1">
                                      {v.bmi.toFixed(1)}
                                      {prev && <TrendArrow vals={[prev.bmi, v.bmi]} />}
                                    </div>
                                  </td>
                                  <td className={`py-2 px-3 text-center ${v.glucose && v.glucose >= 100 ? 'text-orange-500' : 'text-muted-foreground'}`}>
                                    {v.glucose ?? '—'}
                                    {prev?.glucose && v.glucose && <TrendArrow vals={[prev.glucose, v.glucose]} />}
                                  </td>
                                  <td className={`py-2 px-3 text-center ${v.chol && v.chol >= 200 ? 'text-orange-500' : 'text-muted-foreground'}`}>
                                    {v.chol ?? '—'}
                                    {prev?.chol && v.chol && <TrendArrow vals={[prev.chol, v.chol]} />}
                                  </td>
                                  <td className="py-2 px-3 font-mono text-[10px] text-muted-foreground">{v.session}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-1.5 text-right">
                        🔴 HA tâm thu ≥ 130 | 🟠 BMI ≥ 25 | 🟠 Glucose ≥ 100 | 🟠 Cholesterol ≥ 200
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1"><Eye className="w-3 h-3" />Xem hồ sơ đầy đủ</Button>
                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1"><Download className="w-3 h-3" />Xuất PDF</Button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════
          TAB 4 – THỐNG KÊ & BÁO CÁO
      ════════════════════════════════════════════════════════════ */}
      {mainTab === 'stats' && (
        <div className="space-y-5">
          {/* Stat cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Card className="p-4">
              <SH icon={Stethoscope} title="Theo loại khám" color="text-primary" />
              <div className="space-y-2">
                {Object.entries(EXAM_TYPE_LABELS).map(([k, v]) => {
                  const cnt = CONSOLIDATED_HISTORY.filter(h => h.examType === k).length;
                  return cnt > 0 ? (
                    <div key={k} className="flex items-center justify-between text-xs">
                      <span className={`px-1.5 py-0.5 rounded border ${EXAM_TYPE_COLORS[k as keyof typeof EXAM_TYPE_COLORS]}`}>{v}</span>
                      <span className="text-foreground">{cnt} lần</span>
                    </div>
                  ) : null;
                })}
              </div>
            </Card>

            <Card className="p-4">
              <SH icon={Heart} title="Phân loại sức khỏe" color="text-red-600" />
              <div className="space-y-2">
                {['I', 'II', 'III', 'IV', 'V'].map(cls => {
                  const cnt = classDistrib[cls] ?? 0;
                  const pct = CONSOLIDATED_HISTORY.length > 0 ? Math.round(cnt / CONSOLIDATED_HISTORY.length * 100) : 0;
                  return cnt > 0 ? (
                    <div key={cls}>
                      <div className="flex justify-between text-xs mb-0.5">
                        <span className={`px-1.5 py-0.5 rounded border ${HEALTH_CLASS_COLORS[cls]}`}>{HEALTH_CLASS_LABELS[cls]}</span>
                        <span className="text-muted-foreground">{cnt} ({pct}%)</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full">
                        <div className={`h-1.5 rounded-full ${cls === 'I' ? 'bg-green-500' : cls === 'II' ? 'bg-blue-500' : cls === 'III' ? 'bg-yellow-500' : 'bg-red-500'}`}
                          style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  ) : null;
                })}
              </div>
            </Card>

            <Card className="p-4">
              <SH icon={CalendarDays} title="Tỷ lệ hoàn thành đợt khám" color="text-green-600" />
              <div className="space-y-3">
                {EXAM_SESSIONS.slice(0, 4).map(s => {
                  const pct = s.totalPlanned > 0 ? Math.round(s.totalExamined / s.totalPlanned * 100) : 0;
                  return (
                    <div key={s.id}>
                      <div className="flex justify-between text-xs mb-0.5">
                        <span className="text-muted-foreground truncate mr-2">{s.sessionCode}</span>
                        <span className="text-foreground flex-shrink-0">{pct}%</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full">
                        <div className={`h-1.5 rounded-full ${s.status === 'completed' ? 'bg-green-500' : s.status === 'in_progress' ? 'bg-yellow-500' : 'bg-blue-400'}`}
                          style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Annual summary */}
          <Card className="p-5">
            <SH icon={BookOpen} title="Tổng hợp báo cáo khám sức khỏe định kỳ năm 2026" right={
              <Button variant="outline" size="sm" className="gap-1 text-xs h-7"><Download className="w-3 h-3" />Xuất BC</Button>
            } />
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="border-b border-border text-muted-foreground">
                  <tr>
                    <th className="text-left py-2 px-2">Đợt khám</th>
                    <th className="text-left py-2 px-2">Loại khám</th>
                    <th className="text-right py-2 px-2">Kế hoạch</th>
                    <th className="text-right py-2 px-2">Đã khám</th>
                    <th className="text-right py-2 px-2">Vắng</th>
                    <th className="text-right py-2 px-2">Tỷ lệ</th>
                    <th className="text-right py-2 px-2">Chi phí</th>
                    <th className="text-center py-2 px-2">Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {EXAM_SESSIONS.map(s => (
                    <tr key={s.id} className="border-b border-border/60">
                      <td className="py-2 px-2">
                        <p className="text-foreground">{s.sessionCode}</p>
                        <p className="text-muted-foreground text-[10px]">{s.periodLabel}</p>
                      </td>
                      <td className="py-2 px-2">
                        <span className={`px-1.5 py-0.5 rounded border text-[10px] ${EXAM_TYPE_COLORS[s.examType]}`}>{EXAM_TYPE_LABELS[s.examType]}</span>
                      </td>
                      <td className="py-2 px-2 text-right text-muted-foreground">{s.totalPlanned}</td>
                      <td className="py-2 px-2 text-right text-green-600">{s.totalExamined}</td>
                      <td className="py-2 px-2 text-right text-red-500">{s.totalAbsent}</td>
                      <td className="py-2 px-2 text-right text-foreground">
                        {s.totalPlanned > 0 ? Math.round(s.totalExamined / s.totalPlanned * 100) : 0}%
                      </td>
                      <td className="py-2 px-2 text-right text-muted-foreground">
                        {fmtCurrency(s.actualCost ?? s.estimatedCost)}
                        {!s.actualCost && <span className="text-[9px] text-muted-foreground"> (ước)</span>}
                      </td>
                      <td className="py-2 px-2 text-center">
                        <span className={`px-1.5 py-0.5 rounded border text-[10px] ${SESSION_STATUS_COLORS[s.status]}`}>{SESSION_STATUS_LABELS[s.status]}</span>
                      </td>
                    </tr>
                  ))}
                  <tr className="border-t-2 border-border bg-muted/10">
                    <td colSpan={2} className="py-2 px-2 text-sm text-right">Tổng cộng:</td>
                    <td className="py-2 px-2 text-right text-sm">{totalPlanned}</td>
                    <td className="py-2 px-2 text-right text-sm text-green-600">{totalExamined}</td>
                    <td className="py-2 px-2 text-right text-sm text-red-500">{EXAM_SESSIONS.reduce((s, e) => s + e.totalAbsent, 0)}</td>
                    <td className="py-2 px-2 text-right text-sm">{Math.round(totalExamined / totalPlanned * 100)}%</td>
                    <td className="py-2 px-2 text-right text-sm">
                      {fmtCurrency(EXAM_SESSIONS.reduce((s, e) => s + (e.actualCost ?? e.estimatedCost ?? 0), 0))}
                    </td>
                    <td />
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>

          {/* Recommendations */}
          <Card className="p-5">
            <SH icon={AlertTriangle} title="NLĐ cần theo dõi / tái khám" color="text-orange-600" />
            <div className="space-y-2">
              {CONSOLIDATED_HISTORY.filter(h => h.followUpRequired).map(h => (
                <div key={h.id} className="flex items-center gap-3 p-3 rounded-xl border border-orange-200 bg-orange-50/30">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 border ${HEALTH_CLASS_COLORS[h.healthClass]}`}>
                    <span className="text-xs">{h.healthClass}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm text-foreground">{h.fullName}</span>
                      <span className="font-mono text-xs text-muted-foreground">{h.employeeCode}</span>
                      <span className={`px-1.5 py-0.5 rounded border text-[10px] ${EXAM_TYPE_COLORS[h.examType]}`}>{EXAM_TYPE_LABELS[h.examType]}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{h.department} · Kỳ tái khám: <strong className="text-orange-600">{fmtDate(h.followUpDate)}</strong></p>
                  </div>
                  <Button size="sm" variant="outline" className="h-7 text-xs gap-1 flex-shrink-0">
                    <ArrowRight className="w-3 h-3" />Lên lịch
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
