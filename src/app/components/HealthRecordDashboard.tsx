// ─── Health Record & Periodic Exam Planning Dashboard ────────────────────────
// Hồ sơ sức khỏe điện tử & Kế hoạch Khám sức khỏe định kỳ

import { useState, useMemo, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  Heart, Users, CalendarDays, ClipboardCheck, AlertTriangle, CheckCircle2,
  ChevronDown, ChevronUp, Plus, Search, RefreshCw, FileText, Clock,
  Activity, UserCheck, Stethoscope, Building2, BookOpen, BarChart3,
  TrendingUp, TriangleAlert, Info, ArrowRight, CheckCheck, RotateCcw,
  Thermometer, Wind, Zap, Layers, ShieldAlert, UserX, Bell, Download,
  Filter, Eye, Edit2, Paperclip, CircleAlert, BadgeCheck, Timer,
} from 'lucide-react';
import {
  HEALTH_RECORDS as STATIC_HEALTH_RECORDS,
  EXAM_PLANS as STATIC_EXAM_PLANS,
  HEALTH_CLASS_LABELS, HEALTH_CLASS_COLORS,
  EXAM_TYPE_LABELS, PLAN_STATUS_LABELS, PLAN_STATUS_COLORS,
  EXPOSURE_CATEGORY_LABELS, EXPOSURE_CATEGORY_COLORS,
  OCC_DISEASE_STATUS_LABELS, OCC_DISEASE_STATUS_COLORS,
  HealthRecord, HealthExamPlan, HealthClass, PlanStatus,
  INJURY_SEVERITY_LEVEL_LABELS, INJURY_SEVERITY_LEVEL_COLORS,
} from './HealthRecordTypes';

interface HealthRecordDashboardProps {
  healthRecords?: HealthRecord[];
  examPlans?: HealthExamPlan[];
  onExamPlansChange?: (plans: HealthExamPlan[]) => void;
}

type TabKey = 'overview' | 'records' | 'plans' | 'exposure' | 'occ_disease' | 'work_injuries' | 'reports';

function fmtDate(d?: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('vi-VN');
}
function fmtCurrency(n?: number) {
  if (!n) return '—';
  return n.toLocaleString('vi-VN') + ' ₫';
}
function daysUntil(d: string) {
  return Math.floor((new Date(d).getTime() - new Date('2026-04-24').getTime()) / 86400000);
}
function calcAge(dob: string) {
  return 2026 - parseInt(dob.slice(0, 4));
}

// ── Mini badge ────────────────────────────────────────────────────────────────
function HClassBadge({ cls }: { cls: HealthClass }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs ${HEALTH_CLASS_COLORS[cls]}`}>
      <Heart className="w-3 h-3" />{cls}
    </span>
  );
}
function StatusBadge({ status }: { status: PlanStatus }) {
  return (
    <span className={`px-2 py-0.5 rounded text-xs ${PLAN_STATUS_COLORS[status]}`}>
      {PLAN_STATUS_LABELS[status]}
    </span>
  );
}

// ── Section header ────────────────────────────────────────────────────────────
function SH({ icon: Icon, title, color = 'text-primary' }: { icon: React.ElementType; title: string; color?: string }) {
  return (
    <div className={`flex items-center gap-2 pb-2 border-b border-border mb-3 ${color}`}>
      <Icon className="w-4 h-4" /><span className="text-sm">{title}</span>
    </div>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color, urgent }: {
  icon: React.ElementType; label: string; value: string | number; sub?: string; color: string; urgent?: boolean;
}) {
  return (
    <Card className={`p-4 ${urgent ? 'border-red-300' : ''}`}>
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}><Icon className="w-5 h-5" /></div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className={`text-2xl leading-tight ${urgent ? 'text-red-600' : 'text-foreground'}`}>{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
        </div>
      </div>
    </Card>
  );
}

// ── New Exam Plan Modal (simplified wizard) ───────────────────────────────────
function NewPlanModal({
  onClose,
  healthRecords,
}: {
  onClose: () => void;
  healthRecords?: HealthRecord[];
}) {
  const [step, setStep] = useState<1 | 2 | 3 | 'done'>(1);
  // Step 1
  const [planName, setPlanName] = useState('');
  const [planType, setPlanType] = useState('periodic');
  const [year, setYear] = useState('2026');
  const [facility, setFacility] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [budget, setBudget] = useState('');
  const [notes, setNotes] = useState('');
  // Step 2
  const [targetGroups, setTargetGroups] = useState<string[]>([]);
  const [depts, setDepts] = useState<string[]>([]);
  const [selectedEmpIds, setSelectedEmpIds] = useState<Set<string>>(new Set());
  const [empSearch, setEmpSearch] = useState('');
  const [occCatFilter, setOccCatFilter] = useState<string>('all');
  // Step 3
  const [examItems, setExamItems] = useState<string[]>([]);

  const TODAY_MS = new Date('2026-04-24').getTime();
  const TWELVE_MO_MS = new Date('2027-04-24').getTime();

  const DEPT_LIST = ['Phân xưởng sản xuất', 'Bảo trì', 'Kho vận', 'Phòng KCS', 'Văn phòng'];

  const PERIODIC_EXAM_ITEMS = [
    'Khám tổng quát (nội khoa)', 'Đo huyết áp, nhịp tim', 'Xét nghiệm máu toàn phần',
    'Chức năng gan, thận', 'X-quang phổi thẳng', 'Đo thính lực (audiometry)',
    'Đo chức năng hô hấp (FEV1/FVC)', 'Điện tim (ECG)', 'Khám tai mũi họng',
    'Siêu âm ổ bụng', 'Khám phụ khoa (nữ)', 'Đo thị lực',
    'Tổng phân tích nước tiểu', 'Đường huyết lúc đói',
  ];
  const OCC_DISEASE_EXAM_ITEMS = [
    'Đo thính lực thuần âm (Pure Tone Audiometry)', 'Đo thính lực lời',
    'Nhĩ lượng đồ', 'Khám tai mũi họng chuyên sâu',
    'X-quang phổi (đọc theo thang ILO)', 'Đo chức năng hô hấp (FEV1/FVC/DLCO)',
    'Xét nghiệm máu toàn phần (CBC)', 'Chức năng gan (AST/ALT/GGT)',
    'Chức năng thận (Creatinine/BUN)', 'Đo nồng độ chì máu (nếu tiếp xúc Pb)',
    'Đo nồng độ dung môi hữu cơ trong máu', 'Điện não đồ (EEG)',
    'Khám thần kinh chuyên sâu', 'Đo rung não (nếu tiếp xúc rung/chấn động)',
  ];
  const EXAM_ITEM_LIST = planType === 'occ_disease' ? OCC_DISEASE_EXAM_ITEMS : PERIODIC_EXAM_ITEMS;

  const OCC_CAT_LABELS: Record<string, string> = {
    all: 'Tất cả', noise: '🔊 Tiếng ồn', dust: '🌫️ Bụi',
    chemical: '⚗️ Hóa chất', heat: '🌡️ Nhiệt', vibration: '📳 Rung',
    radiation: '☢️ Bức xạ', biological: '🦠 Sinh học',
  };

  const availableOccCats = useMemo(() => {
    const records = healthRecords ?? STATIC_HEALTH_RECORDS;
    const cats = new Set<string>();
    records.forEach(r => r.occExposures.forEach(e => cats.add(e.category)));
    return Array.from(cats);
  }, [healthRecords]);

  // All candidates matching planType – no dept filter (for Step 1 preview)
  const allDueCandidates = useMemo(() => {
    const records = healthRecords ?? STATIC_HEALTH_RECORDS;
    return records.filter(r => {
      if (planType === 'periodic') {
        if (!r.nextExamDue) return true;
        return new Date(r.nextExamDue).getTime() <= TWELVE_MO_MS;
      }
      if (planType === 'occ_disease') return r.occExposures.length > 0;
      return true;
    });
  }, [planType, healthRecords]);

  // Dept-filtered + type-filtered candidates for Step 2
  const deptFilteredCandidates = useMemo(() => {
    const records = healthRecords ?? STATIC_HEALTH_RECORDS;
    return records.filter(r => {
      if (depts.length > 0 && !depts.includes(r.department)) return false;
      if (planType === 'periodic') {
        if (!r.nextExamDue) return true;
        return new Date(r.nextExamDue).getTime() <= TWELVE_MO_MS;
      }
      if (planType === 'occ_disease') {
        if (occCatFilter !== 'all') return r.occExposures.some(e => e.category === occCatFilter);
        return r.occExposures.length > 0;
      }
      return true;
    });
  }, [planType, depts, occCatFilter, healthRecords]);

  // Pre-populate nhân viên khi tạo kế hoạch post_accident (từ workflow TNLĐ)
  useEffect(() => {
    if (planType === 'post_accident') {
      // Lấy danh sách nhân viên có bản ghi TNLĐ pending/classified chưa hoàn tất
      const records = healthRecords ?? STATIC_HEALTH_RECORDS;
      const pendingInjuries = records.filter(r =>
        r.workInjuries.some(wi =>
          wi.healthClassificationStatus === 'pending' || wi.healthClassificationStatus === 'classified'
        )
      );
      if (pendingInjuries.length > 0) {
        setSelectedEmpIds(new Set(pendingInjuries.map(r => r.id)));
      }
    }
  }, [planType, healthRecords]);

  // Auto-select all matching candidates when the filtered list changes
  useEffect(() => {
    setSelectedEmpIds(new Set(deptFilteredCandidates.map(r => r.id)));
  }, [deptFilteredCandidates]);

  const displayedCandidates = empSearch.trim()
    ? deptFilteredCandidates.filter(r =>
        r.fullName.toLowerCase().includes(empSearch.toLowerCase()) ||
        r.employeeCode.toLowerCase().includes(empSearch.toLowerCase())
      )
    : deptFilteredCandidates;

  const overdueCount = deptFilteredCandidates.filter(r =>
    planType === 'periodic' && r.nextExamDue && new Date(r.nextExamDue).getTime() <= TODAY_MS
  ).length;

  const PLAN_TYPE_META: Record<string, { icon: string; criteria: string; badgeColor: string }> = {
    periodic: {
      icon: '📅',
      criteria: 'NLĐ có kỳ KSKĐK đến hạn trong 12 tháng tới (hoặc chưa từng khám)',
      badgeColor: 'border-blue-200 bg-blue-50 text-blue-700',
    },
    occ_disease: {
      icon: '🏥',
      criteria: 'NLĐ có yếu tố tiếp xúc nghề nghiệp cần sàng lọc / theo dõi bệnh nghề nghiệp',
      badgeColor: 'border-orange-200 bg-orange-50 text-orange-700',
    },
    new_hire: {
      icon: '👤',
      criteria: 'NLĐ mới tuyển dụng cần khám sức khỏe đầu vào',
      badgeColor: 'border-green-200 bg-green-50 text-green-700',
    },
    post_accident: {
      icon: '🚑',
      criteria: 'NLĐ sau TNLĐ cần kiểm tra phục hồi sức khỏe',
      badgeColor: 'border-red-200 bg-red-50 text-red-700',
    },
  };
  const meta = PLAN_TYPE_META[planType] ?? PLAN_TYPE_META['periodic'];

  const toggle = (arr: string[], item: string, setArr: (v: string[]) => void) => {
    setArr(arr.includes(item) ? arr.filter(x => x !== item) : [...arr, item]);
  };
  const toggleEmp = (id: string) => {
    setSelectedEmpIds(prev => {
      const s = new Set(prev);
      s.has(id) ? s.delete(id) : s.add(id);
      return s;
    });
  };

  const canNext = step === 1
    ? !!planName && !!facility && !!startDate
    : step === 2
    ? (planType === 'periodic' || planType === 'occ_disease' ? selectedEmpIds.size > 0 : depts.length > 0)
    : examItems.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <Card className="w-full max-w-2xl max-h-[92vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-primary/5 flex-shrink-0">
          <div className="flex items-center gap-3">
            <Stethoscope className="w-5 h-5 text-primary" />
            <div>
              <h3 className="text-foreground">Lập kế hoạch khám sức khỏe</h3>
              <p className="text-xs text-muted-foreground">Kế hoạch KSKĐK/BNN theo nhóm/bộ phận/năm</p>
            </div>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted">✕</button>
        </div>

        {/* Step bar */}
        {step !== 'done' && (
          <div className="px-6 py-3 border-b border-border flex items-center gap-2 bg-muted/5 flex-shrink-0">
            {[
              { n: 1, label: 'Thông tin kế hoạch' },
              { n: 2, label: 'Đối tượng & Bộ phận' },
              { n: 3, label: 'Danh mục khám' },
            ].map((s, i) => (
              <div key={s.n} className="flex items-center gap-1.5 flex-shrink-0">
                {i > 0 && <ArrowRight className="w-3 h-3 text-muted-foreground" />}
                <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition-colors ${step === s.n ? 'bg-primary text-primary-foreground border-primary' : (step as number) > s.n ? 'bg-primary/10 text-primary border-primary/30' : 'bg-muted text-muted-foreground border-border'}`}>
                  {(step as number) > s.n ? <CheckCheck className="w-3 h-3" /> : null}
                  {s.n}. {s.label}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* ── Step 1 ── */}
          {step === 1 && (
            <div className="space-y-4">
              <SH icon={FileText} title="Thông tin kế hoạch" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-xs text-muted-foreground mb-1 block">Tên kế hoạch <span className="text-red-500">*</span></label>
                  <Input value={planName} onChange={e => setPlanName(e.target.value)} placeholder="VD: Kế hoạch KSKĐK năm 2026 – Đợt 1" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Loại khám <span className="text-red-500">*</span></label>
                  <select value={planType} onChange={e => { setPlanType(e.target.value); setExamItems([]); }}
                    className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary">
                    <option value="periodic">📅 Khám sức khỏe định kỳ</option>
                    <option value="occ_disease">🏥 Khám bệnh nghề nghiệp</option>
                    <option value="new_hire">👤 Khám tuyển dụng</option>
                    <option value="post_accident">🚑 Khám sau tai nạn</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Năm thực hiện</label>
                  <select value={year} onChange={e => setYear(e.target.value)}
                    className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary">
                    <option value="2026">2026</option><option value="2027">2027</option>
                  </select>
                </div>
              </div>

              {/* Smart candidate preview for periodic / occ_disease */}
              {(planType === 'periodic' || planType === 'occ_disease') && (
                <div className={`p-3 rounded-xl border text-xs flex items-start gap-3 ${meta.badgeColor}`}>
                  <span className="text-xl flex-shrink-0 mt-0.5">{meta.icon}</span>
                  <div className="flex-1 space-y-1.5">
                    <p className="opacity-80">{meta.criteria}</p>
                    <div className="flex items-center flex-wrap gap-3 mt-1">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        Hệ thống phát hiện <strong>{allDueCandidates.length} NLĐ</strong> phù hợp đối tượng này
                      </span>
                      {planType === 'periodic' && (
                        <span className="flex items-center gap-1">
                          <Timer className="w-3.5 h-3.5" />
                          {(healthRecords ?? STATIC_HEALTH_RECORDS).filter(r => r.nextExamDue && new Date(r.nextExamDue).getTime() <= TODAY_MS).length} NLĐ <strong>đã quá hạn</strong>
                        </span>
                      )}
                      {planType === 'occ_disease' && (
                        <span className="flex items-center gap-1">
                          <ShieldAlert className="w-3.5 h-3.5" />
                          {(healthRecords ?? STATIC_HEALTH_RECORDS).filter(r => r.occDiseases.length > 0).length} NLĐ có BNN đã xác định
                        </span>
                      )}
                    </div>
                    <p className="opacity-60">→ Chọn bộ phận ở Bước 2 để lọc và xem danh sách NLĐ chi tiết.</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-xs text-muted-foreground mb-1 block">Đơn vị y tế thực hiện <span className="text-red-500">*</span></label>
                  <Input value={facility} onChange={e => setFacility(e.target.value)} placeholder="VD: Bệnh viện Đa khoa tỉnh / Trung tâm Y tế lao động" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Ngày bắt đầu <span className="text-red-500">*</span></label>
                  <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Ngày kết thúc</label>
                  <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Dự toán kinh phí (VNĐ)</label>
                  <Input type="number" value={budget} onChange={e => setBudget(e.target.value)} placeholder="VD: 200000000" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Ghi chú</label>
                  <Input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Ghi chú thêm..." />
                </div>
              </div>
            </div>
          )}

          {/* ── Step 2 ── */}
          {step === 2 && (
            <div className="space-y-4">
              <SH icon={Users} title="Đối tượng & Bộ phận tham gia" />

              {/* Dept selection */}
              <div>
                <p className="text-xs text-muted-foreground mb-2">Bộ phận tham gia <span className="text-red-500">*</span></p>
                <div className="grid grid-cols-2 gap-2">
                  {DEPT_LIST.map(d => (
                    <button key={d} onClick={() => toggle(depts, d, setDepts)}
                      className={`p-2.5 rounded-lg border text-xs text-left transition-colors ${depts.includes(d) ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:border-primary/40'}`}>
                      <div className="flex items-center gap-2">
                        {depts.includes(d) ? <CheckCheck className="w-3.5 h-3.5 text-primary" /> : <div className="w-3.5 h-3.5 rounded-sm border border-border" />}
                        {d}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Target groups */}
              <div>
                <p className="text-xs text-muted-foreground mb-2">Nhóm đối tượng ưu tiên</p>
                <div className="grid grid-cols-2 gap-2">
                  {['Toàn bộ CBNV', 'NLĐ tiếp xúc yếu tố có hại', 'NLĐ ≥ 50 tuổi', 'NLĐ có bệnh mãn tính', 'Công nhân ca đêm', 'NLĐ mới tuyển'].map(g => (
                    <button key={g} onClick={() => toggle(targetGroups, g, setTargetGroups)}
                      className={`p-2.5 rounded-lg border text-xs text-left transition-colors ${targetGroups.includes(g) ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:border-primary/40'}`}>
                      <div className="flex items-center gap-2">
                        {targetGroups.includes(g) ? <CheckCheck className="w-3.5 h-3.5 text-primary" /> : <div className="w-3.5 h-3.5 rounded-sm border border-border" />}
                        {g}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* ── Auto employee list (periodic / occ_disease) ── */}
              {(planType === 'periodic' || planType === 'occ_disease') && depts.length > 0 && (
                <div className="space-y-2">
                  {/* Header row */}
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <p className="text-xs text-muted-foreground flex items-center gap-1 flex-wrap">
                      <UserCheck className="w-3.5 h-3.5 text-primary" />
                      Danh sách NLĐ đến kỳ khám (tự động)
                      <span className={`ml-1 px-1.5 py-0.5 rounded border text-xs ${meta.badgeColor}`}>
                        {deptFilteredCandidates.length} phù hợp
                      </span>
                      {planType === 'periodic' && overdueCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 border border-red-200 flex items-center gap-0.5">
                          <TriangleAlert className="w-2.5 h-2.5" />{overdueCount} quá hạn
                        </span>
                      )}
                    </p>
                    <div className="flex gap-1.5">
                      <button onClick={() => setSelectedEmpIds(new Set(deptFilteredCandidates.map(r => r.id)))}
                        className="px-2 py-1 rounded border border-primary/30 bg-primary/5 text-primary text-xs hover:bg-primary/10">
                        Chọn tất cả
                      </button>
                      <button onClick={() => setSelectedEmpIds(new Set())}
                        className="px-2 py-1 rounded border border-border text-muted-foreground text-xs hover:bg-muted/20">
                        Bỏ chọn
                      </button>
                    </div>
                  </div>

                  {/* Exposure category filter (occ_disease only) */}
                  {planType === 'occ_disease' && (
                    <div className="flex flex-wrap gap-1.5">
                      {['all', ...availableOccCats].map(cat => (
                        <button key={cat} onClick={() => setOccCatFilter(cat)}
                          className={`px-2.5 py-1 rounded-full border text-xs transition-colors ${occCatFilter === cat ? 'bg-orange-500 text-white border-orange-500' : 'border-border text-muted-foreground hover:border-orange-400'}`}>
                          {OCC_CAT_LABELS[cat] ?? cat}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Search */}
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <Input
                      value={empSearch}
                      onChange={e => setEmpSearch(e.target.value)}
                      placeholder="Tìm theo tên hoặc mã NV..."
                      className="pl-8 text-xs h-8"
                    />
                  </div>

                  {/* Employee cards */}
                  {deptFilteredCandidates.length === 0 ? (
                    <div className="p-6 text-center text-muted-foreground text-xs rounded-lg border border-border bg-muted/5">
                      Không tìm thấy NLĐ phù hợp trong các bộ phận đã chọn.
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-60 overflow-y-auto pr-0.5">
                      {displayedCandidates.map(r => {
                        const checked = selectedEmpIds.has(r.id);
                        const isOverdue = planType === 'periodic' && r.nextExamDue && new Date(r.nextExamDue).getTime() <= TODAY_MS;
                        const daysLeft = r.nextExamDue
                          ? Math.floor((new Date(r.nextExamDue).getTime() - TODAY_MS) / 86400000)
                          : null;
                        return (
                          <button key={r.id} onClick={() => toggleEmp(r.id)}
                            className={`w-full p-2.5 rounded-xl border text-left transition-all ${checked ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40 bg-background'}`}>
                            <div className="flex items-start gap-2.5">
                              <div className={`mt-0.5 w-4 h-4 rounded border-2 flex-shrink-0 flex items-center justify-center transition-colors ${checked ? 'bg-primary border-primary' : 'border-border'}`}>
                                {checked && <CheckCheck className="w-2.5 h-2.5 text-white" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs text-foreground">{r.fullName}</span>
                                  <span className="text-xs font-mono text-muted-foreground">{r.employeeCode}</span>
                                  <HClassBadge cls={r.latestHealthClass} />
                                  {isOverdue && (
                                    <span className="px-1.5 py-0.5 rounded text-xs bg-red-100 text-red-700 border border-red-200 flex items-center gap-0.5">
                                      <TriangleAlert className="w-2.5 h-2.5" />Quá hạn {Math.abs(daysLeft ?? 0)} ngày
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground mt-0.5">{r.position} · {r.department}</p>

                                {/* Periodic-specific info */}
                                {planType === 'periodic' && (
                                  <div className="flex flex-wrap gap-3 mt-1 text-xs">
                                    {r.nextExamDue && (
                                      <span className={`flex items-center gap-1 ${isOverdue ? 'text-red-600' : 'text-muted-foreground'}`}>
                                        <CalendarDays className="w-3 h-3" />
                                        Kỳ khám: {fmtDate(r.nextExamDue)}
                                        {daysLeft !== null && !isOverdue && <span className="text-blue-600"> (còn {daysLeft} ngày)</span>}
                                      </span>
                                    )}
                                    {r.chronicDiseases && r.chronicDiseases.length > 0 && (
                                      <span className="flex items-center gap-1 text-orange-600">
                                        <AlertTriangle className="w-3 h-3" />{r.chronicDiseases.length} bệnh mãn tính
                                      </span>
                                    )}
                                  </div>
                                )}

                                {/* OCC disease-specific info */}
                                {planType === 'occ_disease' && (
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {r.occExposures.map((exp, ei) => (
                                      <span key={ei} className="px-1.5 py-0.5 rounded bg-orange-50 border border-orange-200 text-orange-700 text-xs">
                                        {OCC_CAT_LABELS[exp.category] ?? exp.category} · {exp.exposureYears}năm
                                      </span>
                                    ))}
                                    {r.occDiseases.length > 0 && (
                                      <span className="px-1.5 py-0.5 rounded bg-red-100 border border-red-200 text-red-700 text-xs flex items-center gap-0.5">
                                        <ShieldAlert className="w-2.5 h-2.5" />{r.occDiseases.length} BNN
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Selection summary */}
                  {selectedEmpIds.size > 0 && (
                    <div className="p-2.5 rounded-lg border border-primary/20 bg-primary/5 text-xs text-primary flex items-center gap-2">
                      <UserCheck className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>Đã chọn <strong>{selectedEmpIds.size} NLĐ</strong> tham gia đợt khám này</span>
                    </div>
                  )}
                </div>
              )}

              {/* Generic summary for other plan types */}
              {planType !== 'periodic' && planType !== 'occ_disease' && depts.length > 0 && (
                <div className="p-3 rounded-lg border border-green-200 bg-green-50/50 text-xs text-green-700 flex items-center gap-2">
                  <Users className="w-4 h-4 flex-shrink-0" />
                  <span>Dự kiến: <strong>~{depts.length * 12} NLĐ</strong> từ {depts.length} bộ phận ({depts.join(', ')})</span>
                </div>
              )}
            </div>
          )}

          {/* ── Step 3 ── */}
          {step === 3 && (
            <div className="space-y-4">
              <SH icon={ClipboardCheck} title="Danh mục nội dung khám" />
              <div className="p-3 rounded-lg border border-blue-200 bg-blue-50 text-xs text-blue-700 flex items-start gap-2">
                <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>
                  {planType === 'occ_disease'
                    ? 'Danh mục khám BNN được đề xuất theo yêu cầu pháp lý và yếu tố tiếp xúc nghề nghiệp.'
                    : 'Chọn các nội dung khám. Hệ thống đề xuất danh mục theo yêu cầu pháp lý và yếu tố nghề nghiệp.'}
                  {selectedEmpIds.size > 0 && ` (${selectedEmpIds.size} NLĐ · ${depts.join(', ') || '—'})`}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {EXAM_ITEM_LIST.map(item => (
                  <button key={item} onClick={() => toggle(examItems, item, setExamItems)}
                    className={`p-2.5 rounded-lg border text-xs text-left transition-colors flex items-center gap-2 ${examItems.includes(item) ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:border-primary/40'}`}>
                    {examItems.includes(item) ? <CheckCheck className="w-3.5 h-3.5 text-primary flex-shrink-0" /> : <div className="w-3.5 h-3.5 rounded-sm border border-border flex-shrink-0" />}
                    {item}
                  </button>
                ))}
              </div>
              {examItems.length > 0 && (
                <div className="p-2 rounded-lg bg-primary/5 border border-primary/20 text-xs text-primary flex items-center gap-2">
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  <span>Đã chọn <strong>{examItems.length}</strong> nội dung khám cho <strong>{selectedEmpIds.size || '—'}</strong> NLĐ</span>
                </div>
              )}
            </div>
          )}

          {/* ── Done ── */}
          {step === 'done' && (
            <div className="flex flex-col items-center justify-center py-12 gap-5 text-center">
              <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCheck className="w-10 h-10 text-green-600" />
              </div>
              <div>
                <h4 className="text-foreground mb-1">Kế hoạch khám sức khỏe đã được tạo!</h4>
                <p className="text-sm text-muted-foreground">{planName || 'Kế hoạch KSKĐK mới'}</p>
                <p className="text-xs text-muted-foreground mt-1">{fmtDate(startDate)} – {fmtDate(endDate)} · {facility}</p>
                <div className="flex items-center justify-center gap-3 mt-3 flex-wrap">
                  <span className="px-2.5 py-1 rounded-full text-xs border border-primary/30 bg-primary/5 text-primary flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />{selectedEmpIds.size} NLĐ trong danh sách
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-xs border border-blue-200 bg-blue-50 text-blue-700 flex items-center gap-1">
                    <ClipboardCheck className="w-3.5 h-3.5" />{examItems.length} nội dung khám
                  </span>
                </div>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={onClose}><RotateCcw className="w-4 h-4 mr-1" />Đóng</Button>
                <Button className="gap-1"><Bell className="w-4 h-4" />Gửi thông báo NLĐ</Button>
              </div>
            </div>
          )}
        </div>

        {step !== 'done' && (
          <div className="px-6 py-4 border-t border-border flex items-center justify-between bg-muted/5 flex-shrink-0">
            <Button variant="outline" onClick={step === 1 ? onClose : () => setStep((step as number - 1) as any)} className="gap-1">
              {step === 1 ? 'Hủy' : <><RotateCcw className="w-3.5 h-3.5" />Quay lại</>}
            </Button>
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground hidden sm:block">Bước {step}/3</span>
              {step === 3
                ? <Button onClick={() => setStep('done')} disabled={!canNext} className="gap-1"><CheckCheck className="w-4 h-4" />Tạo kế hoạch</Button>
                : <Button onClick={() => setStep((step as number + 1) as any)} disabled={!canNext} className="gap-1">Tiếp theo <ArrowRight className="w-3.5 h-3.5" /></Button>
              }
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

// ── Health Record Detail Modal ────────────────────────────────────────────────
function HealthRecordDetail({ record, onClose }: { record: HealthRecord; onClose: () => void }) {
  const [detailTab, setDetailTab] = useState<'overview' | 'history' | 'exposure' | 'injury'>('overview');
  const latest = record.examHistory[0];
  const DTABS = [
    { key: 'overview', label: 'Tổng quan', icon: Activity },
    { key: 'history', label: 'Lịch sử khám', icon: CalendarDays },
    { key: 'exposure', label: 'Tiếp xúc NNN', icon: Wind },
    { key: 'injury', label: 'TNLĐ / BNN', icon: ShieldAlert },
  ] as const;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <Card className="w-full max-w-3xl max-h-[94vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-primary/5 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-xl flex-shrink-0">
              {record.gender === 'male' ? '👨' : '👩'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-foreground">{record.fullName}</h3>
                <HClassBadge cls={record.latestHealthClass} />
                {!record.canWorkCurrentPosition && (
                  <span className="px-2 py-0.5 rounded text-xs bg-red-100 text-red-700 border border-red-200">⚠️ Hạn chế công việc</span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">{record.employeeCode} · {record.position} · {record.department}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted">✕</button>
        </div>

        {/* Sub tabs */}
        <div className="flex gap-0 border-b border-border flex-shrink-0 overflow-x-auto">
          {DTABS.map(t => (
            <button key={t.key} onClick={() => setDetailTab(t.key as any)}
              className={`flex items-center gap-1.5 px-4 py-3 text-xs border-b-2 flex-shrink-0 transition-colors ${detailTab === t.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
              <t.icon className="w-3.5 h-3.5" />{t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* ── Overview ── */}
          {detailTab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                {[
                  { label: 'Mã NV', value: record.employeeCode },
                  { label: 'Số CCCD', value: record.idNumber },
                  { label: 'Năm sinh', value: `${record.dateOfBirth.slice(0, 4)} (${calcAge(record.dateOfBirth)} tuổi)` },
                  { label: 'Giới tính', value: record.gender === 'male' ? 'Nam' : 'Nữ' },
                  { label: 'Nhóm máu', value: record.bloodType || '—' },
                  { label: 'Ngày vào làm', value: fmtDate(record.hireDate) },
                  { label: 'Bộ phận', value: record.department },
                  { label: 'Vị trí công việc', value: record.position },
                  { label: 'Khu vực làm việc', value: record.workArea },
                ].map((f, i) => (
                  <div key={i} className="p-2 rounded-lg border border-border bg-muted/5">
                    <p className="text-muted-foreground mb-0.5">{f.label}</p>
                    <p className="text-foreground">{f.value}</p>
                  </div>
                ))}
              </div>

              {latest && (
                <div>
                  <SH icon={Stethoscope} title="Kết quả khám gần nhất" />
                  <div className="p-4 rounded-xl border border-border bg-muted/5 space-y-2 text-xs">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <HClassBadge cls={latest.healthClass} />
                        <span className="text-muted-foreground">{fmtDate(latest.examDate)} · {EXAM_TYPE_LABELS[latest.examType]}</span>
                      </div>
                      <span className="text-muted-foreground">{latest.facilityName}</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { label: 'Huyết áp', value: latest.bloodPressure },
                        { label: 'Nhịp tim', value: latest.heartRate ? `${latest.heartRate} bpm` : undefined },
                        { label: 'Chiều cao', value: latest.height ? `${latest.height} cm` : undefined },
                        { label: 'Cân nặng', value: latest.weight ? `${latest.weight} kg` : undefined },
                        { label: 'Thị lực', value: latest.vision },
                        { label: 'Thính lực', value: latest.hearing },
                        { label: 'X-quang phổi', value: latest.chestXray },
                        { label: 'Đường huyết', value: latest.bloodTest },
                      ].filter(f => f.value).map((f, i) => (
                        <div key={i} className="p-2 rounded-lg border border-border/50">
                          <p className="text-muted-foreground">{f.label}</p>
                          <p className="text-foreground">{f.value}</p>
                        </div>
                      ))}
                    </div>
                    <div className="p-2.5 rounded-lg bg-primary/5 border border-primary/20">
                      <p className="text-muted-foreground mb-0.5">Kết luận:</p>
                      <p className="text-foreground">{latest.conclusion}</p>
                    </div>
                    {latest.recommendations && (
                      <div className="p-2.5 rounded-lg bg-yellow-50 border border-yellow-200">
                        <p className="text-yellow-700"><strong>Khuyến nghị:</strong> {latest.recommendations}</p>
                      </div>
                    )}
                    {latest.followUpRequired && latest.followUpDate && (
                      <div className="p-2 rounded-lg bg-orange-50 border border-orange-200 flex items-center gap-2 text-orange-700">
                        <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>Cần tái khám: <strong>{fmtDate(latest.followUpDate)}</strong></span>
                      </div>
                    )}
                    <p className="text-muted-foreground">BS phụ trách: {latest.doctorName}</p>
                  </div>
                </div>
              )}

              {record.chronicDiseases && record.chronicDiseases.length > 0 && (
                <div>
                  <SH icon={AlertTriangle} title="Bệnh mãn tính / Tiền sử bệnh lý" color="text-orange-600" />
                  <div className="space-y-1">
                    {record.chronicDiseases.map((d, i) => (
                      <div key={i} className="flex items-center gap-2 p-2 rounded-lg border border-orange-200 bg-orange-50 text-xs text-orange-700">
                        <CircleAlert className="w-3.5 h-3.5 flex-shrink-0" />
                        {d}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {!record.canWorkCurrentPosition && record.restrictedActivities && (
                <div>
                  <SH icon={UserX} title="Hạn chế công việc" color="text-red-600" />
                  <div className="space-y-1">
                    {record.restrictedActivities.map((r, i) => (
                      <div key={i} className="flex items-center gap-2 p-2 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700">
                        <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0" />
                        {r}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <RefreshCw className="w-3.5 h-3.5 text-primary" />
                Đồng bộ HRM: {record.hrmSynced ? <span className="text-green-600">✓ {fmtDate(record.lastSyncDate)}</span> : 'Chưa đồng bộ'}
                <span className="ml-2">· Lần khám kế tiếp: <strong className="text-foreground">{fmtDate(record.nextExamDue)}</strong></span>
              </div>
            </div>
          )}

          {/* ── History ── */}
          {detailTab === 'history' && (
            <div className="space-y-3">
              {record.examHistory.map(ex => (
                <Card key={ex.id} className="p-4 border-border">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Stethoscope className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-sm text-foreground">{fmtDate(ex.examDate)}</span>
                        <span className="px-2 py-0.5 rounded text-xs bg-blue-100 text-blue-700">{EXAM_TYPE_LABELS[ex.examType]}</span>
                        <HClassBadge cls={ex.healthClass} />
                      </div>
                      <p className="text-xs text-muted-foreground">{ex.facilityName} · BS: {ex.doctorName}</p>
                      {ex.bloodPressure && <p className="text-xs text-muted-foreground mt-0.5">HA: {ex.bloodPressure} · Tim: {ex.heartRate} bpm · H: {ex.height}cm · W: {ex.weight}kg</p>}
                      <p className="text-xs text-foreground mt-1 p-2 rounded bg-muted/10 border border-border/50">{ex.conclusion}</p>
                      {ex.recommendations && <p className="text-xs text-yellow-700 mt-1">📋 {ex.recommendations}</p>}
                      {ex.attachments && ex.attachments.length > 0 && (
                        <div className="flex gap-1 mt-1 flex-wrap">
                          {ex.attachments.map((att, i) => (
                            <span key={i} className="flex items-center gap-1 px-2 py-0.5 rounded border border-border bg-muted/10 text-xs text-primary cursor-pointer hover:bg-primary/10">
                              <Paperclip className="w-3 h-3" />{att}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* ── Exposure ── */}
          {detailTab === 'exposure' && (
            <div className="space-y-3">
              {record.occExposures.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground text-sm">Chưa ghi nhận yếu tố tiếp xúc nghề nghiệp</div>
              ) : record.occExposures.map((exp, i) => (
                <Card key={i} className="p-4">
                  <div className="flex items-start gap-3">
                    <span className={`px-2 py-1 rounded border text-xs flex-shrink-0 ${EXPOSURE_CATEGORY_COLORS[exp.category]}`}>
                      {EXPOSURE_CATEGORY_LABELS[exp.category]}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground mb-1">{exp.factor}</p>
                      <div className="grid grid-cols-2 gap-2 text-xs mb-2">
                        <div><span className="text-muted-foreground">Mức độ tiếp xúc:</span> <strong className="text-foreground">{exp.level}</strong></div>
                        <div><span className="text-muted-foreground">Thời gian tiếp xúc:</span> <strong className="text-foreground">{exp.exposureYears} năm</strong></div>
                      </div>
                      <div className="space-y-1 text-xs">
                        <p className="text-muted-foreground">Bệnh nghề nghiệp liên quan:</p>
                        <div className="flex flex-wrap gap-1">
                          {exp.relatedDiseases.map((d, j) => (
                            <span key={j} className="px-2 py-0.5 rounded bg-orange-50 border border-orange-200 text-orange-700">{d}</span>
                          ))}
                        </div>
                        <p className="text-muted-foreground mt-1">Danh mục khám theo dõi:</p>
                        <div className="flex flex-wrap gap-1">
                          {exp.examItems.map((item, j) => (
                            <span key={j} className="px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-700">{item}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* ── Injury / OccDisease ── */}
          {detailTab === 'injury' && (
            <div className="space-y-5">
              {record.occDiseases.length > 0 && (
                <div>
                  <SH icon={ShieldAlert} title="Bệnh nghề nghiệp" color="text-orange-600" />
                  {record.occDiseases.map(od => (
                    <Card key={od.id} className="p-4 border-orange-200 mb-2">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                          <AlertTriangle className="w-4 h-4 text-orange-600" />
                        </div>
                        <div className="flex-1 text-xs">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm text-foreground">{od.diseaseName}</span>
                            <span className="font-mono text-muted-foreground">{od.diseaseCode}</span>
                            <span className={`px-1.5 py-0.5 rounded text-xs ${OCC_DISEASE_STATUS_COLORS[od.status]}`}>{OCC_DISEASE_STATUS_LABELS[od.status]}</span>
                          </div>
                          <p className="text-muted-foreground">Cơ sở chẩn đoán: {od.diagnosisFacility} · Ngày: {fmtDate(od.diagnosisDate)}</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {od.relatedFactors.map((f, i) => <span key={i} className="px-2 py-0.5 rounded bg-orange-50 border border-orange-200 text-orange-700">{f}</span>)}
                          </div>
                          {od.disabilityRate && <p className="mt-1 text-red-600">Tỷ lệ suy giảm KNLĐ: <strong>{od.disabilityRate}%</strong></p>}
                          {od.notes && <p className="mt-1 text-muted-foreground italic">{od.notes}</p>}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {record.workInjuries.length > 0 && (
                <div>
                  <SH icon={AlertTriangle} title="Tai nạn lao động" color="text-red-600" />
                  {record.workInjuries.map(wi => (
                    <Card key={wi.id} className="p-4 border-red-200 mb-2">
                      <div className="flex items-start gap-3 text-xs">
                        <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center flex-shrink-0">
                          <AlertTriangle className="w-4 h-4 text-red-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm text-foreground">{wi.injuryType}</span>
                            <span className={`px-1.5 py-0.5 rounded ${wi.severity === 'serious' ? 'bg-red-100 text-red-700' : wi.severity === 'fatal' ? 'bg-gray-900 text-white' : 'bg-yellow-100 text-yellow-700'}`}>
                              {wi.severity === 'serious' ? 'Nặng' : wi.severity === 'fatal' ? 'Tử vong' : 'Nhẹ'}
                            </span>
                          </div>
                          <p className="text-muted-foreground">Ngày: {fmtDate(wi.injuryDate)} · Sự cố: {wi.incidentRef}</p>
                          <p className="text-muted-foreground">Vị trí bị thương: {wi.bodyParts.join(', ')}</p>
                          <div className="grid grid-cols-3 gap-2 mt-2">
                            <div className="p-2 rounded bg-muted/10 border border-border"><p className="text-muted-foreground">Viện điều trị</p><p className="text-foreground">{wi.hospitalName}</p></div>
                            <div className="p-2 rounded bg-muted/10 border border-border"><p className="text-muted-foreground">Chi phí điều trị</p><p className="text-foreground">{fmtCurrency(wi.treatmentCost)}</p></div>
                            <div className="p-2 rounded bg-muted/10 border border-border"><p className="text-muted-foreground">Ngày nghỉ ốm</p><p className="text-foreground">{wi.sickDays} ngày</p></div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
              {record.occDiseases.length === 0 && record.workInjuries.length === 0 && (
                <div className="p-8 text-center text-muted-foreground text-sm">Chưa có ghi nhận tai nạn lao động hay bệnh nghề nghiệp</div>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-3 border-t border-border flex items-center justify-between flex-shrink-0 bg-muted/5">
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1 text-xs h-8"><Download className="w-3.5 h-3.5" />Xuất hồ sơ PDF</Button>
            <Button variant="outline" size="sm" className="gap-1 text-xs h-8"><Edit2 className="w-3.5 h-3.5" />Chỉnh sửa</Button>
          </div>
          <Button variant="outline" size="sm" onClick={onClose} className="h-8">Đóng</Button>
        </div>
      </Card>
    </div>
  );
}

// ── Plan Detail Modal ──────────────────────────────────────────────────────────
function PlanDetail({ plan, onClose }: { plan: HealthExamPlan; onClose: () => void }) {
  const pct = plan.totalEmployees > 0 ? Math.round((plan.examinedCount / plan.totalEmployees) * 100) : 0;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-primary/5 flex-shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-foreground">{plan.planCode}</h3>
              <StatusBadge status={plan.status} />
            </div>
            <p className="text-xs text-muted-foreground">{plan.planName}</p>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted">✕</button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl border border-border text-center">
              <p className="text-xs text-muted-foreground">Tổng NLĐ</p>
              <p className="text-2xl text-foreground">{plan.totalEmployees}</p>
            </div>
            <div className="p-3 rounded-xl border border-green-200 bg-green-50/20 text-center">
              <p className="text-xs text-muted-foreground">Đã khám</p>
              <p className="text-2xl text-green-600">{plan.examinedCount}</p>
            </div>
            <div className="p-3 rounded-xl border border-border text-center">
              <p className="text-xs text-muted-foreground">Vắng</p>
              <p className="text-2xl text-orange-500">{plan.absentCount}</p>
            </div>
            <div className="p-3 rounded-xl border border-border text-center">
              <p className="text-xs text-muted-foreground">Tỷ lệ hoàn thành</p>
              <p className="text-2xl text-primary">{pct}%</p>
            </div>
          </div>
          {pct > 0 && (
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                <div className="h-3 rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
              </div>
              <span className="text-xs text-muted-foreground">{pct}%</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div><span className="text-muted-foreground">Đơn vị y tế:</span> <span className="text-foreground">{plan.facilityName}</span></div>
            <div><span className="text-muted-foreground">Thời gian:</span> <span className="text-foreground">{fmtDate(plan.scheduledStartDate)} – {fmtDate(plan.scheduledEndDate)}</span></div>
            <div><span className="text-muted-foreground">Dự toán:</span> <span className="text-foreground">{fmtCurrency(plan.budget)}</span></div>
            {plan.actualCost && <div><span className="text-muted-foreground">Thực tế:</span> <span className="text-foreground">{fmtCurrency(plan.actualCost)}</span></div>}
            {plan.approvedBy && <div><span className="text-muted-foreground">Phê duyệt:</span> <span className="text-foreground">{plan.approvedBy} · {fmtDate(plan.approvedDate)}</span></div>}
            <div><span className="text-muted-foreground">Người lập:</span> <span className="text-foreground">{plan.createdBy}</span></div>
          </div>

          <div>
            <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1"><ClipboardCheck className="w-3.5 h-3.5 text-primary" />Danh mục nội dung khám ({plan.examItems.length} nội dung):</p>
            <div className="flex flex-wrap gap-1">
              {plan.examItems.map((item, i) => (
                <span key={i} className="px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-700 text-xs">{item}</span>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1"><Users className="w-3.5 h-3.5 text-primary" />Danh sách NLĐ ({plan.members.length} người):</p>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {plan.members.map((m, i) => (
                <div key={i} className="flex items-center gap-2 p-2 rounded-lg border border-border text-xs hover:bg-muted/10">
                  <span className="text-base">{m.examStatus === 'examined' ? '✅' : '⏳'}</span>
                  <span className="font-mono text-muted-foreground w-14 flex-shrink-0">{m.employeeCode}</span>
                  <span className="flex-1 text-foreground">{m.fullName}</span>
                  <span className="text-muted-foreground">{m.department}</span>
                  {m.healthClass && <HClassBadge cls={m.healthClass} />}
                  {m.examDate && <span className="text-green-600">{fmtDate(m.examDate)}</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Health class distribution (if completed) */}
          {plan.status === 'completed' && plan.examinedCount > 0 && (
            <div>
              <p className="text-xs text-muted-foreground mb-2">Phân loại sức khỏe kết quả đợt khám:</p>
              <div className="flex gap-2">
                {(['I', 'II', 'III', 'IV', 'V'] as HealthClass[]).map(cls => {
                  const cnt = plan.members.filter(m => m.healthClass === cls).length;
                  return cnt > 0 ? (
                    <div key={cls} className={`flex-1 p-2 rounded-lg border text-center text-xs ${HEALTH_CLASS_COLORS[cls]}`}>
                      <p className="mb-0.5">Loại {cls}</p>
                      <p className="text-lg">{cnt}</p>
                    </div>
                  ) : null;
                })}
              </div>
            </div>
          )}

          {plan.notes && (
            <div className="p-3 rounded-lg border border-blue-200 bg-blue-50 text-xs text-blue-700 flex items-start gap-2">
              <Info className="w-4 h-4 flex-shrink-0 mt-0.5" /><span>{plan.notes}</span>
            </div>
          )}
        </div>
        <div className="px-6 py-3 border-t border-border flex gap-2 flex-shrink-0 bg-muted/5">
          <Button variant="outline" size="sm" className="gap-1 text-xs h-8"><Download className="w-3.5 h-3.5" />Xuất báo cáo</Button>
          {plan.status === 'approved' && <Button size="sm" className="gap-1 text-xs h-8"><Bell className="w-3.5 h-3.5" />Gửi thông báo NLĐ</Button>}
          <Button variant="outline" size="sm" onClick={onClose} className="h-8 ml-auto">Đóng</Button>
        </div>
      </Card>
    </div>
  );
}

// ── MAIN DASHBOARD ────────────────────────────────────────────────────────────
export function HealthRecordDashboard({
  healthRecords = STATIC_HEALTH_RECORDS,
  examPlans = STATIC_EXAM_PLANS,
  onExamPlansChange,
}: HealthRecordDashboardProps) {
  const [tab, setTab] = useState<TabKey>('overview');
  const [showNewPlan, setShowNewPlan] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<HealthRecord | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<HealthExamPlan | null>(null);
  const [searchRec, setSearchRec] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [clsFilter, setClsFilter] = useState('');
  const [expandedRecord, setExpandedRecord] = useState<string | null>(null);

  const TABS = [
    { key: 'overview', label: 'Tổng quan', icon: BarChart3 },
    { key: 'records', label: 'Hồ sơ SK cá nhân', icon: Heart },
    { key: 'plans', label: 'Kế hoạch KSKĐK', icon: CalendarDays },
    { key: 'exposure', label: 'Tiếp xúc nghề nghiệp', icon: Wind },
    { key: 'occ_disease', label: 'Bệnh nghề nghiệp', icon: ShieldAlert },
    { key: 'work_injuries', label: 'TNLĐ cần xử lý', icon: AlertTriangle },
    { key: 'reports', label: 'Báo cáo', icon: FileText },
  ] as const;

  const filteredRecords = useMemo(() => healthRecords.filter(r => {
    if (searchRec) {
      const q = searchRec.toLowerCase();
      if (!r.fullName.toLowerCase().includes(q) && !r.employeeCode.toLowerCase().includes(q)) return false;
    }
    if (deptFilter && r.department !== deptFilter) return false;
    if (clsFilter && r.latestHealthClass !== clsFilter) return false;
    return true;
  }), [searchRec, deptFilter, clsFilter]);

  const allOccDiseases = healthRecords.flatMap(r => r.occDiseases.map(od => ({ ...od, record: r })));
  const allInjuries = healthRecords.flatMap(r => r.workInjuries.map(wi => ({ ...wi, record: r })));
  const allExposures = healthRecords.flatMap(r => r.occExposures.map(ex => ({ ...ex, record: r })));

  const needFollowUp = healthRecords.filter(r => r.examHistory[0]?.followUpRequired && r.examHistory[0]?.followUpDate && daysUntil(r.examHistory[0].followUpDate) <= 30);
  const overdueExam = healthRecords.filter(r => r.nextExamDue && daysUntil(r.nextExamDue) < 0);
  const restricted = healthRecords.filter(r => !r.canWorkCurrentPosition);
  const healthClassDist = (['I', 'II', 'III', 'IV', 'V'] as HealthClass[]).map(cls => ({
    cls, count: healthRecords.filter(r => r.latestHealthClass === cls).length,
  }));

  const depts = [...new Set(healthRecords.map(r => r.department))];

  return (
    <div className="space-y-5">
      {showNewPlan && <NewPlanModal onClose={() => setShowNewPlan(false)} healthRecords={healthRecords} />}
      {selectedRecord && <HealthRecordDetail record={selectedRecord} onClose={() => setSelectedRecord(null)} />}
      {selectedPlan && <PlanDetail plan={selectedPlan} onClose={() => setSelectedPlan(null)} />}

      {/* Tabs */}
      <div className="border-b border-border">
        <div className="flex gap-0 overflow-x-auto">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-3 text-sm border-b-2 flex-shrink-0 transition-colors ${tab === t.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
              <t.icon className="w-4 h-4" />{t.label}
              {t.key === 'records' && restricted.length > 0 && <span className="px-1.5 py-0.5 rounded-full text-xs bg-red-100 text-red-700">{restricted.length}</span>}
              {t.key === 'occ_disease' && allOccDiseases.filter(d => d.status === 'confirmed').length > 0 && <span className="px-1.5 py-0.5 rounded-full text-xs bg-orange-100 text-orange-700">{allOccDiseases.filter(d => d.status === 'confirmed').length}</span>}
              {t.key === 'work_injuries' && allInjuries.filter(wi => wi.healthClassificationStatus === 'pending').length > 0 && <span className="px-1.5 py-0.5 rounded-full text-xs bg-blue-100 text-blue-700">{allInjuries.filter(wi => wi.healthClassificationStatus === 'pending').length}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* ══ TỔNG QUAN ══ */}
      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard icon={BarChart3} label="Tổng hồ sơ sức khỏe" value={healthRecords.length} sub="Đã đồng bộ HRM" color="bg-primary/10 text-primary" />
            <StatCard icon={AlertTriangle} label="NLĐ cần tái khám" value={needFollowUp.length} sub="Trong 30 ngày tới" color="bg-orange-100 text-orange-600" urgent={needFollowUp.length > 0} />
            <StatCard icon={UserX} label="Hạn chế công việc" value={restricted.length} sub="Không đủ ĐK vị trí hiện tại" color="bg-red-100 text-red-600" urgent={restricted.length > 0} />
            <StatCard icon={CalendarDays} label="Kế hoạch KSKĐK" value={examPlans.filter(p => p.status === 'approved' || p.status === 'in_progress').length} sub="Đã duyệt / đang thực hiện" color="bg-blue-100 text-blue-600" />
          </div>

          {/* Alerts */}
          {needFollowUp.length > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-orange-800 mb-2"><strong>NLĐ cần tái khám sớm ({needFollowUp.length} người):</strong></p>
                  <div className="flex flex-wrap gap-2">
                    {needFollowUp.map(r => (
                      <button key={r.id} onClick={() => setSelectedRecord(r)} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border bg-orange-100 text-orange-700 border-orange-300 hover:bg-orange-200">
                        <span>{r.fullName}</span>
                        <span className="opacity-70">· {fmtDate(r.examHistory[0]?.followUpDate)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
          {restricted.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <UserX className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-red-800 mb-2"><strong>NLĐ không đủ điều kiện làm việc tại vị trí hiện tại:</strong></p>
                  {restricted.map(r => (
                    <div key={r.id} className="flex items-center gap-2 text-xs text-red-700 mb-1">
                      <span className="font-mono">{r.employeeCode}</span>
                      <span>{r.fullName}</span>
                      <HClassBadge cls={r.latestHealthClass} />
                      <span className="opacity-70">{r.restrictedActivities?.join('; ')}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Health class distribution */}
            <Card className="p-5">
              <h4 className="text-foreground mb-4 flex items-center gap-2"><Heart className="w-4 h-4 text-primary" />Phân loại sức khỏe NLĐ</h4>
              <div className="space-y-3">
                {healthClassDist.filter(d => d.count > 0).map(d => {
                  const pct = Math.round((d.count / healthRecords.length) * 100);
                  return (
                    <div key={d.cls} className="flex items-center gap-3">
                      <span className={`w-20 flex-shrink-0 px-2 py-0.5 rounded border text-xs text-center ${HEALTH_CLASS_COLORS[d.cls]}`}>{HEALTH_CLASS_LABELS[d.cls]}</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                        <div className={`h-3 rounded-full ${d.cls === 'I' ? 'bg-green-500' : d.cls === 'II' ? 'bg-blue-500' : d.cls === 'III' ? 'bg-yellow-500' : d.cls === 'IV' ? 'bg-orange-500' : 'bg-red-500'}`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs text-muted-foreground w-12 text-right">{d.count} NLĐ ({pct}%)</span>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Occupational exposure overview */}
            <Card className="p-5">
              <h4 className="text-foreground mb-4 flex items-center gap-2"><Wind className="w-4 h-4 text-primary" />Tiếp xúc nghề nghiệp theo yếu tố</h4>
              <div className="space-y-2">
                {(['noise', 'dust', 'chemical', 'heat', 'radiation'] as const).map(cat => {
                  const cnt = allExposures.filter(e => e.category === cat).length;
                  if (!cnt) return null;
                  return (
                    <div key={cat} className="flex items-center gap-2 text-xs">
                      <span className={`px-2 py-0.5 rounded border w-36 flex-shrink-0 ${EXPOSURE_CATEGORY_COLORS[cat]}`}>{EXPOSURE_CATEGORY_LABELS[cat]}</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-2">
                        <div className="h-2 rounded-full bg-primary/60" style={{ width: `${Math.round((cnt / allExposures.length) * 100)}%` }} />
                      </div>
                      <span className="text-muted-foreground w-16 text-right">{cnt} NLĐ</span>
                    </div>
                  );
                })}
              </div>
              <Button variant="outline" size="sm" className="w-full mt-3 text-xs" onClick={() => setTab('exposure')}>Xem chi tiết tiếp xúc →</Button>
            </Card>
          </div>

          {/* Latest plans */}
          <Card className="p-5">
            <h4 className="text-foreground mb-4 flex items-center gap-2"><CalendarDays className="w-4 h-4 text-primary" />Kế hoạch KSKĐK gần nhất</h4>
            <div className="space-y-2">
              {examPlans.map(plan => {
                const pct = plan.totalEmployees > 0 ? Math.round((plan.examinedCount / plan.totalEmployees) * 100) : 0;
                return (
                  <div key={plan.id} className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/10 cursor-pointer transition-colors" onClick={() => setSelectedPlan(plan)}>
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Stethoscope className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm text-foreground font-mono">{plan.planCode}</span>
                        <StatusBadge status={plan.status} />
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{plan.planName}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 bg-gray-100 rounded-full h-1.5 max-w-32">
                          <div className="h-1.5 rounded-full bg-primary" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-muted-foreground">{plan.examinedCount}/{plan.totalEmployees} người ({pct}%)</span>
                        <span className="text-xs text-muted-foreground">· {fmtDate(plan.scheduledStartDate)}</span>
                      </div>
                    </div>
                    <Eye className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  </div>
                );
              })}
            </div>
            <Button className="w-full mt-3 gap-1" onClick={() => setShowNewPlan(true)}><Plus className="w-4 h-4" />Lập kế hoạch mới</Button>
          </Card>
        </div>
      )}

      {/* ══ HỒ SƠ SK CÁ NHÂN ══ */}
      {tab === 'records' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 min-w-44">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm mã NV, họ tên..." className="pl-9" value={searchRec} onChange={e => setSearchRec(e.target.value)} />
            </div>
            <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)} className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none">
              <option value="">Tất cả bộ phận</option>
              {depts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={clsFilter} onChange={e => setClsFilter(e.target.value)} className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none">
              <option value="">Tất cả loại SK</option>
              {(['I', 'II', 'III', 'IV', 'V'] as HealthClass[]).map(c => <option key={c} value={c}>{HEALTH_CLASS_LABELS[c]}</option>)}
            </select>
            {(searchRec || deptFilter || clsFilter) && (
              <Button variant="outline" size="sm" onClick={() => { setSearchRec(''); setDeptFilter(''); setClsFilter(''); }} className="gap-1 h-9 text-xs"><RefreshCw className="w-3 h-3" />Xóa lọc</Button>
            )}
            <Button variant="outline" className="gap-1 ml-auto"><Download className="w-4 h-4" />Xuất Excel</Button>
            <Button className="gap-1"><Plus className="w-4 h-4" />Thêm hồ sơ</Button>
          </div>

          <div className="space-y-2">
            {filteredRecords.map(r => {
              const isExp = expandedRecord === r.id;
              const due = r.nextExamDue ? daysUntil(r.nextExamDue) : null;
              return (
                <Card key={r.id} className={`overflow-hidden ${!r.canWorkCurrentPosition ? 'border-red-300' : r.latestHealthClass === 'III' || r.latestHealthClass === 'IV' ? 'border-yellow-300' : ''}`}>
                  <div className="p-4 cursor-pointer hover:bg-muted/10 transition-colors" onClick={() => setExpandedRecord(isExp ? null : r.id)}>
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 text-2xl">
                        {r.gender === 'male' ? '👨' : '👩'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-0.5">
                          <span className="text-sm text-foreground">{r.fullName}</span>
                          <span className="font-mono text-xs text-muted-foreground">{r.employeeCode}</span>
                          <HClassBadge cls={r.latestHealthClass} />
                          {!r.canWorkCurrentPosition && <span className="px-1.5 py-0.5 rounded text-xs bg-red-100 text-red-700 border border-red-200">⚠️ Hạn chế</span>}
                          {r.occDiseases.length > 0 && <span className="px-1.5 py-0.5 rounded text-xs bg-orange-100 text-orange-700">BNN</span>}
                        </div>
                        <p className="text-xs text-muted-foreground">{r.position} · {r.department} · {calcAge(r.dateOfBirth)} tuổi</p>
                        <div className="flex flex-wrap gap-3 mt-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-0.5"><Stethoscope className="w-3 h-3 text-primary" />Lần cuối: {fmtDate(r.latestExamDate)}</span>
                          {due !== null && (
                            <span className={`flex items-center gap-0.5 ${due < 0 ? 'text-red-600' : due <= 30 ? 'text-orange-500' : ''}`}>
                              <CalendarDays className={`w-3 h-3 ${due < 0 ? 'text-red-500' : 'text-primary'}`} />
                              {due < 0 ? `Quá hạn ${Math.abs(due)} ngày` : `Kế tiếp: ${fmtDate(r.nextExamDue)}`}
                            </span>
                          )}
                          <span>{r.occExposures.length} yếu tố tiếp xúc</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={e => { e.stopPropagation(); setSelectedRecord(r); }}>
                          <Eye className="w-3 h-3" />Chi tiết
                        </Button>
                        {isExp ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                      </div>
                    </div>
                  </div>
                  {isExp && (
                    <div className="border-t border-border p-4 bg-muted/5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <p className="text-muted-foreground mb-1 font-medium">Kết quả khám gần nhất</p>
                        {r.examHistory[0] ? (
                          <>
                            <p>HA: {r.examHistory[0].bloodPressure || '—'} · Tim: {r.examHistory[0].heartRate || '—'} bpm</p>
                            <p>Cao: {r.examHistory[0].height || '—'} cm · Nặng: {r.examHistory[0].weight || '—'} kg</p>
                            <p className="mt-1 text-foreground">{r.examHistory[0].conclusion}</p>
                          </>
                        ) : <p className="text-muted-foreground">Chưa có dữ liệu</p>}
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1 font-medium">Tiếp xúc nghề nghiệp</p>
                        {r.occExposures.map((ex, i) => (
                          <div key={i} className="flex items-center gap-1 mb-1">
                            <span className={`px-1.5 py-0.5 rounded border text-xs ${EXPOSURE_CATEGORY_COLORS[ex.category]}`}>{EXPOSURE_CATEGORY_LABELS[ex.category]}</span>
                            <span className="text-muted-foreground truncate">{ex.factor.slice(0, 30)}…</span>
                          </div>
                        ))}
                        {r.occExposures.length === 0 && <p className="text-muted-foreground">Không có yếu tố tiếp xúc</p>}
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1 font-medium">Bệnh mãn tính / BNN</p>
                        {r.chronicDiseases?.map((d, i) => <p key={i} className="text-orange-600 mb-0.5">• {d}</p>)}
                        {r.occDiseases.map((od, i) => (
                          <p key={i} className="text-red-600 mb-0.5">• {od.diseaseName} ({OCC_DISEASE_STATUS_LABELS[od.status]})</p>
                        ))}
                        {!r.chronicDiseases?.length && !r.occDiseases.length && <p className="text-muted-foreground">Không có ghi nhận</p>}
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ══ KẾ HOẠCH KSKĐK ══ */}
      {tab === 'plans' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex gap-2">
              <div className="p-3 rounded-lg border border-green-200 bg-green-50 text-xs text-green-700 flex items-start gap-2">
                <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div>Quản lý kế hoạch KSKĐK theo <strong>nhóm / bộ phận / năm</strong>. Hệ thống tự động nhắc nhở và theo dõi tỷ lệ tham gia. Liên kết kết quả vào hồ sơ sức khỏe cá nhân.</div>
              </div>
            </div>
            <Button className="gap-1 flex-shrink-0" onClick={() => setShowNewPlan(true)}><Plus className="w-4 h-4" />Lập kế hoạch mới</Button>
          </div>

          {examPlans.map(plan => {
            const pct = plan.totalEmployees > 0 ? Math.round((plan.examinedCount / plan.totalEmployees) * 100) : 0;
            const start = daysUntil(plan.scheduledStartDate);
            return (
              <Card key={plan.id} className={`p-5 ${plan.status === 'approved' ? 'border-blue-200' : plan.status === 'in_progress' ? 'border-yellow-200' : plan.status === 'completed' ? 'border-green-200' : ''}`}>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Stethoscope className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-mono text-sm text-foreground">{plan.planCode}</span>
                      <StatusBadge status={plan.status} />
                      <span className="px-2 py-0.5 rounded text-xs bg-blue-50 text-blue-700 border border-blue-200">{plan.year}</span>
                    </div>
                    <p className="text-sm text-foreground mb-1">{plan.planName}</p>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mb-2">
                      <span className="flex items-center gap-0.5"><Building2 className="w-3 h-3 text-primary" />{plan.facilityName}</span>
                      <span className="flex items-center gap-0.5"><CalendarDays className="w-3 h-3 text-primary" />{fmtDate(plan.scheduledStartDate)} – {fmtDate(plan.scheduledEndDate)}</span>
                      {start > 0 && start < 60 && <span className="text-orange-500">Còn {start} ngày</span>}
                      <span><Users className="w-3 h-3 inline text-primary" /> {plan.totalEmployees} NLĐ · {plan.departments.join(', ')}</span>
                    </div>
                    {/* Progress */}
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                        <div className="h-2 rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs text-muted-foreground flex-shrink-0">{plan.examinedCount}/{plan.totalEmployees} ({pct}%)</span>
                    </div>
                    {/* Stats */}
                    {plan.status === 'completed' && (
                      <div className="flex gap-3 text-xs">
                        <span className="text-green-600">✓ {plan.passedCount} đạt</span>
                        <span className="text-red-600">✗ {plan.failedCount} loại III–V</span>
                        <span className="text-orange-500">⊘ {plan.absentCount} vắng</span>
                        {plan.actualCost && <span className="text-muted-foreground">Chi phí thực: {fmtCurrency(plan.actualCost)}</span>}
                      </div>
                    )}
                    {/* Exam items preview */}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {plan.examItems.slice(0, 4).map((item, i) => (
                        <span key={i} className="px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-700 text-xs">{item}</span>
                      ))}
                      {plan.examItems.length > 4 && <span className="px-2 py-0.5 rounded bg-muted/30 border border-border text-muted-foreground text-xs">+{plan.examItems.length - 4} nội dung</span>}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => setSelectedPlan(plan)}>
                      <Eye className="w-3 h-3" />Xem
                    </Button>
                    {plan.status === 'draft' && <Button size="sm" className="h-7 text-xs gap-1"><CheckCheck className="w-3 h-3" />Phê duyệt</Button>}
                    {plan.status === 'approved' && <Button size="sm" className="h-7 text-xs gap-1"><Bell className="w-3 h-3" />Thông báo</Button>}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* ══ TIẾP XÚC NGHỀ NGHIỆP ══ */}
      {tab === 'exposure' && (
        <div className="space-y-5">
          <div className="p-3 rounded-xl border border-blue-200 bg-blue-50 text-xs text-blue-700 flex items-start gap-2">
            <Wind className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div>Theo dõi tiếp xúc yếu tố có hại theo vị trí công việc và khu vực. Dữ liệu liên kết đến kế hoạch khám bệnh nghề nghiệp và đánh giá rủi ro sức khỏe (HIRA).</div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(['noise', 'dust', 'chemical', 'heat', 'radiation', 'vibration'] as const).map(cat => {
              const exposures = allExposures.filter(e => e.category === cat);
              if (!exposures.length) return null;
              return (
                <Card key={cat} className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`px-2 py-1 rounded border text-xs ${EXPOSURE_CATEGORY_COLORS[cat]}`}>{EXPOSURE_CATEGORY_LABELS[cat]}</span>
                    <span className="text-xs text-muted-foreground">{exposures.length} NLĐ</span>
                  </div>
                  <div className="space-y-2">
                    {exposures.map((exp, i) => (
                      <div key={i} className="text-xs p-2 rounded-lg border border-border bg-muted/5">
                        <button className="text-primary hover:underline text-left" onClick={() => setSelectedRecord(exp.record)}>{exp.record.fullName}</button>
                        <p className="text-muted-foreground truncate">{exp.factor}</p>
                        <div className="flex justify-between mt-0.5">
                          <span className="text-foreground">{exp.level}</span>
                          <span className="text-muted-foreground">{exp.exposureYears} năm</span>
                        </div>
                        <div className="flex flex-wrap gap-0.5 mt-1">
                          {exp.relatedDiseases.slice(0, 2).map((d, j) => (
                            <span key={j} className="px-1.5 py-0.5 rounded bg-orange-50 border border-orange-200 text-orange-700 text-xs">{d}</span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Table view */}
          <Card className="p-5">
            <h4 className="text-foreground mb-4 flex items-center gap-2"><Layers className="w-4 h-4 text-primary" />Danh sách NLĐ tiếp xúc yếu tố có hại</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-3 text-muted-foreground">Mã NV / Họ tên</th>
                    <th className="text-left py-2 px-3 text-muted-foreground">Bộ phận</th>
                    <th className="text-left py-2 px-3 text-muted-foreground">Yếu tố tiếp xúc</th>
                    <th className="text-left py-2 px-3 text-muted-foreground">Thời gian</th>
                    <th className="text-left py-2 px-3 text-muted-foreground">Bệnh nghề nghiệp nguy cơ</th>
                    <th className="text-center py-2 px-3 text-muted-foreground">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {allExposures.map((exp, i) => (
                    <tr key={i} className="border-b border-border/50 hover:bg-muted/5">
                      <td className="py-2 px-3">
                        <p className="font-mono text-muted-foreground">{exp.record.employeeCode}</p>
                        <button className="text-foreground hover:text-primary" onClick={() => setSelectedRecord(exp.record)}>{exp.record.fullName}</button>
                      </td>
                      <td className="py-2 px-3 text-muted-foreground">{exp.record.department}</td>
                      <td className="py-2 px-3">
                        <span className={`px-1.5 py-0.5 rounded border text-xs mr-1 ${EXPOSURE_CATEGORY_COLORS[exp.category]}`}>{EXPOSURE_CATEGORY_LABELS[exp.category]}</span>
                        <span className="text-foreground">{exp.factor}</span>
                      </td>
                      <td className="py-2 px-3 text-foreground">{exp.exposureYears} năm<br /><span className="text-muted-foreground">{exp.level}</span></td>
                      <td className="py-2 px-3">
                        {exp.relatedDiseases.map((d, j) => <p key={j} className="text-orange-600">• {d}</p>)}
                      </td>
                      <td className="py-2 px-3 text-center">
                        <Button size="sm" variant="outline" className="h-6 text-xs gap-1 px-2" onClick={() => setSelectedRecord(exp.record)}>
                          <Eye className="w-3 h-3" />Xem
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ══ BỆNH NGHỀ NGHIỆP ══ */}
      {tab === 'occ_disease' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard icon={ShieldAlert} label="Nghi ngờ BNN" value={allOccDiseases.filter(d => d.status === 'suspected').length} sub="Cần khám xác định" color="bg-yellow-100 text-yellow-600" />
            <StatCard icon={AlertTriangle} label="Xác định BNN" value={allOccDiseases.filter(d => d.status === 'confirmed').length} sub="Đã giám định" color="bg-red-100 text-red-600" urgent />
            <StatCard icon={Activity} label="Đang điều trị" value={allOccDiseases.filter(d => d.status === 'under_treatment').length} sub="" color="bg-blue-100 text-blue-600" />
            <StatCard icon={CheckCircle2} label="Đã hồi phục / BT" value={allOccDiseases.filter(d => d.status === 'recovered' || d.status === 'compensated').length} sub="" color="bg-green-100 text-green-600" />
          </div>

          <div className="space-y-3">
            {allOccDiseases.map((od, i) => (
              <Card key={i} className={`p-4 ${od.status === 'confirmed' ? 'border-red-300 bg-red-50/10' : od.status === 'suspected' ? 'border-yellow-300 bg-yellow-50/10' : ''}`}>
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-orange-100 flex items-center justify-center flex-shrink-0">
                    <ShieldAlert className="w-5 h-5 text-orange-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-sm text-foreground">{od.diseaseName}</span>
                      <span className="font-mono text-xs text-muted-foreground">{od.diseaseCode}</span>
                      <span className={`px-2 py-0.5 rounded text-xs ${OCC_DISEASE_STATUS_COLORS[od.status]}`}>{OCC_DISEASE_STATUS_LABELS[od.status]}</span>
                    </div>
                    <button className="text-xs text-primary hover:underline" onClick={() => setSelectedRecord(od.record)}>
                      {od.record.fullName} ({od.record.employeeCode}) · {od.record.position}
                    </button>
                    <p className="text-xs text-muted-foreground mt-0.5">Cơ sở chẩn đoán: {od.diagnosisFacility} · Ngày: {fmtDate(od.diagnosisDate)}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {od.relatedFactors.map((f, j) => (
                        <span key={j} className="px-2 py-0.5 rounded bg-orange-50 border border-orange-200 text-orange-700 text-xs">{f}</span>
                      ))}
                    </div>
                    {od.disabilityRate && (
                      <p className="text-xs text-red-600 mt-1">Tỷ lệ suy giảm KNLĐ: <strong>{od.disabilityRate}%</strong></p>
                    )}
                    {od.notes && <p className="text-xs text-muted-foreground italic mt-1">{od.notes}</p>}
                    {od.legalDocuments && od.legalDocuments.length > 0 && (
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {od.legalDocuments.map((doc, j) => (
                          <span key={j} className="flex items-center gap-1 px-2 py-0.5 rounded border border-border text-xs text-primary cursor-pointer hover:bg-primary/10">
                            <Paperclip className="w-3 h-3" />{doc}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5 flex-shrink-0">
                    <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => setSelectedRecord(od.record)}>
                      <Eye className="w-3 h-3" />Hồ sơ
                    </Button>
                    {od.status === 'suspected' && (
                      <Button size="sm" className="h-7 text-xs gap-1 bg-orange-500 hover:bg-orange-600">
                        <Stethoscope className="w-3 h-3" />Lập lịch khám
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {allOccDiseases.length === 0 && (
            <div className="p-12 text-center text-muted-foreground">
              <ShieldAlert className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Chưa có ghi nhận bệnh nghề nghiệp</p>
            </div>
          )}
        </div>
      )}

      {/* ══ TAI NẠN LAO ĐỘNG CẦN XỬ LÝ ══ */}
      {tab === 'work_injuries' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard icon={AlertTriangle} label="Chờ phân loại" value={allInjuries.filter(wi => wi.healthClassificationStatus === 'pending').length} sub="Cần chuyển dữ liệu" color="bg-blue-100 text-blue-600" />
            <StatCard icon={Activity} label="Đã phân loại" value={allInjuries.filter(wi => wi.healthClassificationStatus === 'classified').length} sub="Chờ khám phục hồi" color="bg-orange-100 text-orange-600" />
            <StatCard icon={CheckCircle2} label="Hoàn tất" value={allInjuries.filter(wi => wi.healthClassificationStatus === 'completed').length} sub="Đã phân loại & khám" color="bg-green-100 text-green-600" />
            <StatCard icon={Users} label="Tổng bản ghi TNLĐ" value={allInjuries.length} sub="Tất cả các vụ TNLĐ" color="bg-primary/10 text-primary" />
          </div>

          <div className="space-y-3">
            {allInjuries
              .filter(wi => wi.healthClassificationStatus === 'pending' || wi.healthClassificationStatus === 'classified')
              .map((wi, i) => {
                const statusColor = wi.healthClassificationStatus === 'pending'
                  ? 'border-blue-300 bg-blue-50/30'
                  : 'border-orange-300 bg-orange-50/30';
                return (
                  <Card key={i} className={`p-4 border-l-4 ${statusColor}`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${wi.healthClassificationStatus === 'pending' ? 'bg-blue-100' : 'bg-orange-100'}`}>
                        <AlertTriangle className={`w-5 h-5 ${wi.healthClassificationStatus === 'pending' ? 'text-blue-600' : 'text-orange-600'}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-medium">{wi.injuryType}</span>
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                            wi.healthClassificationStatus === 'pending'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-orange-100 text-orange-700'
                          }`}>
                            {wi.healthClassificationStatus === 'pending' ? 'Chờ phân loại' : 'Đã chuyển – chờ phân loại'}
                          </span>
                          {wi.injurySeverityLevel && (
                            <span className={`px-2 py-0.5 rounded text-xs border ${INJURY_SEVERITY_LEVEL_COLORS[wi.injurySeverityLevel]}`}>
                              {INJURY_SEVERITY_LEVEL_LABELS[wi.injurySeverityLevel]}
                            </span>
                          )}
                        </div>
                        <button
                          className="text-xs text-primary hover:underline text-left"
                          onClick={() => setSelectedRecord(wi.record)}
                        >
                          {wi.record.fullName} ({wi.record.employeeCode}) · {wi.record.position}
                        </button>
                        <div className="flex flex-wrap gap-4 mt-1 text-xs text-muted-foreground">
                          <span>Sự cố: <strong>{wi.incidentRef}</strong></span>
                          <span>Ngày: {fmtDate(wi.injuryDate)}</span>
                          <span>Số ngày nghỉ: <strong>{wi.sickDays}</strong></span>
                          {wi.hospitalName && <span>Bệnh viện: {wi.hospitalName}</span>}
                        </div>
                        {wi.medicalNotes && (
                          <p className="text-xs text-muted-foreground italic mt-1">Ghi chú: {wi.medicalNotes}</p>
                        )}
                      </div>
                      <div className="flex flex-col gap-1.5 flex-shrink-0">
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => setSelectedRecord(wi.record)}>
                          <Eye className="w-3 h-3" />Hồ sơ
                        </Button>
                        {wi.healthClassificationStatus === 'pending' && (
                          <span className="text-xs text-blue-600 text-center font-medium">→ Đã chuyển</span>
                        )}
                        {wi.healthClassificationStatus === 'classified' && (
                          <span className="text-xs text-orange-600 text-center font-medium">→ Chờ khám</span>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
          </div>

          {allInjuries.filter(wi => wi.healthClassificationStatus === 'pending' || wi.healthClassificationStatus === 'classified').length === 0 && (
            <div className="p-12 text-center text-muted-foreground">
              <CheckCircle2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Không có bản ghi TNLĐ nào cần xử lý</p>
              <p className="text-xs mt-1">Tất cả các vụ tai nạn đã được phân loại và hoàn tất.</p>
            </div>
          )}
        </div>
      )}

      {/* ══ BÁO CÁO ══ */}
      {tab === 'reports' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { icon: Heart, title: 'Báo cáo phân loại SK NLĐ', sub: 'Thống kê loại I-V theo bộ phận, năm', color: 'bg-pink-50 border-pink-200' },
              { icon: Wind, title: 'Báo cáo tiếp xúc nghề nghiệp', sub: 'Danh sách NLĐ, thời gian tiếp xúc', color: 'bg-sky-50 border-sky-200' },
              { icon: ShieldAlert, title: 'Báo cáo bệnh nghề nghiệp', sub: 'Theo TT 15/2016/TT-BYT', color: 'bg-orange-50 border-orange-200' },
              { icon: CalendarDays, title: 'Báo cáo KSKĐK định kỳ', sub: 'Tỷ lệ tham gia, kết quả phân loại', color: 'bg-blue-50 border-blue-200' },
              { icon: AlertTriangle, title: 'Báo cáo tai nạn lao động', sub: 'Chi phí điều trị, ngày nghỉ ốm', color: 'bg-red-50 border-red-200' },
              { icon: TrendingUp, title: 'Xu hướng sức khỏe theo thời gian', sub: 'Theo dõi thay đổi SK theo năm', color: 'bg-green-50 border-green-200' },
            ].map((r, i) => (
              <Card key={i} className={`p-4 ${r.color} cursor-pointer hover:shadow-md transition-shadow`}>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/60 flex items-center justify-center flex-shrink-0">
                    <r.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-foreground">{r.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{r.sub}</p>
                    <div className="flex gap-2 mt-2">
                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1 bg-white/70"><Download className="w-3 h-3" />PDF</Button>
                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1 bg-white/70"><Download className="w-3 h-3" />Excel</Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Card className="p-5">
            <h4 className="text-foreground mb-4 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-primary" />Thống kê tổng hợp sức khỏe NLĐ</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-3 text-muted-foreground">Bộ phận</th>
                    <th className="text-center py-2 px-3 text-muted-foreground">Tổng NLĐ</th>
                    <th className="text-center py-2 px-3 text-green-600">Loại I</th>
                    <th className="text-center py-2 px-3 text-blue-600">Loại II</th>
                    <th className="text-center py-2 px-3 text-yellow-600">Loại III</th>
                    <th className="text-center py-2 px-3 text-orange-600">Loại IV–V</th>
                    <th className="text-center py-2 px-3 text-orange-600">BNN</th>
                    <th className="text-center py-2 px-3 text-red-600">Hạn chế CV</th>
                  </tr>
                </thead>
                <tbody>
                  {depts.map(dept => {
                    const members = healthRecords.filter(r => r.department === dept);
                    return (
                      <tr key={dept} className="border-b border-border/50">
                        <td className="py-2 px-3 text-foreground">{dept}</td>
                        <td className="py-2 px-3 text-center text-foreground">{members.length}</td>
                        <td className="py-2 px-3 text-center text-green-600">{members.filter(r => r.latestHealthClass === 'I').length}</td>
                        <td className="py-2 px-3 text-center text-blue-600">{members.filter(r => r.latestHealthClass === 'II').length}</td>
                        <td className="py-2 px-3 text-center text-yellow-600">{members.filter(r => r.latestHealthClass === 'III').length}</td>
                        <td className="py-2 px-3 text-center text-orange-600">{members.filter(r => ['IV', 'V'].includes(r.latestHealthClass)).length}</td>
                        <td className="py-2 px-3 text-center text-orange-600">{members.filter(r => r.occDiseases.length > 0).length}</td>
                        <td className="py-2 px-3 text-center text-red-600">{members.filter(r => !r.canWorkCurrentPosition).length}</td>
                      </tr>
                    );
                  })}
                  <tr className="border-t-2 border-border bg-muted/10">
                    <td className="py-2 px-3 text-foreground font-medium">Tổng cộng</td>
                    <td className="py-2 px-3 text-center text-foreground font-medium">{healthRecords.length}</td>
                    <td className="py-2 px-3 text-center text-green-600 font-medium">{healthRecords.filter(r => r.latestHealthClass === 'I').length}</td>
                    <td className="py-2 px-3 text-center text-blue-600 font-medium">{healthRecords.filter(r => r.latestHealthClass === 'II').length}</td>
                    <td className="py-2 px-3 text-center text-yellow-600 font-medium">{healthRecords.filter(r => r.latestHealthClass === 'III').length}</td>
                    <td className="py-2 px-3 text-center text-orange-600 font-medium">{healthRecords.filter(r => ['IV', 'V'].includes(r.latestHealthClass)).length}</td>
                    <td className="py-2 px-3 text-center text-orange-600 font-medium">{healthRecords.filter(r => r.occDiseases.length > 0).length}</td>
                    <td className="py-2 px-3 text-center text-red-600 font-medium">{healthRecords.filter(r => !r.canWorkCurrentPosition).length}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
