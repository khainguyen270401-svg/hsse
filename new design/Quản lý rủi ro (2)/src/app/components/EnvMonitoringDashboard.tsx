// ─── Environmental Monitoring Dashboard ─────────────────────────────────────
// Quan trắc Môi trường

import { useState, useMemo } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer, AreaChart, Area,
} from 'recharts';
import {
  AlertTriangle, CheckCircle2, XCircle, Clock, Plus, Search,
  ChevronDown, ChevronUp, BarChart3, FileText, CalendarDays,
  ArrowRight, RefreshCw, Info, Bell, Activity, Waves,
  Wind, Zap, ClipboardCheck, Cpu, BookOpen, CalendarClock,
  TrendingUp, TriangleAlert, CheckCheck,
  RotateCcw, Building2, FlaskConical, Wifi, Radio,
  Thermometer, Droplets, CloudSun, Paperclip, Image, UserCheck,
  Hash, Upload, Timer, Gauge, MapPin, Tag, Users,
  CalendarRange, FileCheck2, ShieldCheck, PenLine, Receipt,
} from 'lucide-react';
import {
  MONITORING_POINTS, MONITORING_RECORDS, MONITORING_SCHEDULE, ENV_PERMITS,
  getParam,
  POINT_TYPE_LABELS, POINT_TYPE_ICONS, POINT_TYPE_COLORS,
  COMPLIANCE_LABELS, COMPLIANCE_COLORS,
  SOURCE_LABELS, SOURCE_COLORS,
  MonitoringPoint, ComplianceStatus,
  TREND_SO2, TREND_NOx, TREND_NOISE_SX, TREND_COD, TREND_BOD,
  MonitoringPointType,
} from './EnvMonitoringTypes';
import { EnvFeeDeclaration } from './EnvFeeDeclaration';

type DashTab = 'overview' | 'points' | 'entry' | 'trends' | 'schedule' | 'compliance' | 'fee';
type WizardStep = 'general' | 'timing' | 'params' | 'attachments' | 'done';

function formatDate(d: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('vi-VN');
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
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

// ─── Compliance Badge ─────────────────────────────────────────────────────────
function CompBadge({ status }: { status: ComplianceStatus }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs ${COMPLIANCE_COLORS[status]}`}>
      {status === 'exceed' && <XCircle className="w-3 h-3" />}
      {status === 'warning' && <TriangleAlert className="w-3 h-3" />}
      {status === 'pass' && <CheckCircle2 className="w-3 h-3" />}
      {status === 'pending' && <Clock className="w-3 h-3" />}
      {COMPLIANCE_LABELS[status]}
    </span>
  );
}

// ─── Field wrapper ────────────────────────────────────────────────────────────
function Field({ label, required, children, className = '' }: { label: string; required?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="text-xs text-muted-foreground mb-1 block">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}
function Sel({ value, onChange, children }: { value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary">
      {children}
    </select>
  );
}
function SecHead({ icon: Icon, title, color = 'text-primary' }: { icon: React.ElementType; title: string; color?: string }) {
  return (
    <div className={`flex items-center gap-2 pb-2 border-b border-border mb-3 ${color}`}>
      <Icon className="w-4 h-4" /><span className="text-sm">{title}</span>
    </div>
  );
}
function AttachList({ files, onAdd, onRemove }: { files: string[]; onAdd: (f: string) => void; onRemove: (i: number) => void }) {
  const mock = ['Phieu_phan_tich_PTN_2026-04-24.pdf', 'Bien_ban_lay_mau_so12.docx', 'Bao_cao_KQ_QT_Q2-2026.xlsx'];
  return (
    <div className="space-y-2">
      {files.map((f, i) => (
        <div key={i} className="flex items-center gap-2 p-2 rounded-lg border border-border bg-muted/10 text-xs">
          <FileText className="w-3.5 h-3.5 text-primary flex-shrink-0" />
          <span className="flex-1 text-foreground truncate">{f}</span>
          <button onClick={() => onRemove(i)} className="text-muted-foreground hover:text-red-500 flex-shrink-0">✕</button>
        </div>
      ))}
      <div className="flex gap-2">
        <select className="flex-1 border border-dashed border-border rounded-md px-3 py-2 text-xs bg-background text-muted-foreground"
          onChange={e => { if (e.target.value) { onAdd(e.target.value); e.target.value = ''; } }} defaultValue="">
          <option value="">+ Chọn file đính kèm (mẫu)...</option>
          {mock.filter(f => !files.includes(f)).map(f => <option key={f} value={f}>{f}</option>)}
        </select>
        <Button variant="outline" size="sm" className="gap-1 text-xs h-9 flex-shrink-0"><Upload className="w-3 h-3" />Tải lên</Button>
      </div>
    </div>
  );
}

// ─── New Entry Form – 4-step wizard ──────────────────────────────────────────
function NewEntryForm({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<WizardStep>('general');

  // Step 1 – Thông tin chung
  const [recordCode, setRecordCode] = useState('QT-2026-' + String(Date.now()).slice(-5));
  const [campaignName, setCampaignName] = useState('');
  const [monitorType, setMonitorType] = useState('');
  const [selectedPoint, setSelectedPoint] = useState<MonitoringPoint | null>(null);
  const [specificLocation, setSpecificLocation] = useState('');
  const [executingUnit, setExecutingUnit] = useState('');
  const [method, setMethod] = useState('lab');
  const [labName, setLabName] = useState('');
  const [labCert, setLabCert] = useState('');
  const [cycle, setCycle] = useState('quarterly');

  // Step 2 – Thời gian & Điều kiện
  const [sampleDate, setSampleDate] = useState('2026-04-24');
  const [sampleTime, setSampleTime] = useState('08:00');
  const [recordDate, setRecordDate] = useState('2026-04-24');
  const [recordTime, setRecordTime] = useState('09:30');
  const [shift, setShift] = useState('');
  const [sampleCode, setSampleCode] = useState('');
  const [temperature, setTemperature] = useState('');
  const [humidity, setHumidity] = useState('');
  const [pressure, setPressure] = useState('');
  const [windSpeed, setWindSpeed] = useState('');
  const [weather, setWeather] = useState('');
  const [notes, setNotes] = useState('');

  // Step 3 – Kết quả thông số
  const [paramValues, setParamValues] = useState<Record<string, string>>({});

  // Step 4 – Đính kèm & Hệ thống
  const [attachments, setAttachments] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [dataSource, setDataSource] = useState('lab');
  const [recordStatus, setRecordStatus] = useState('draft');
  const [enteredBy, setEnteredBy] = useState('Nguyễn Văn Hùng');
  const [enteredAt] = useState('2026-04-24 09:30');
  const [approver, setApprover] = useState('');
  const [approvalNotes, setApprovalNotes] = useState('');

  const pointParams = selectedPoint
    ? selectedPoint.parameters.map(pid => getParam(pid)).filter(Boolean)
    : [];

  const getComp = (pid: string, val: string): ComplianceStatus => {
    const p = getParam(pid);
    if (!p || !val) return 'pending';
    const n = parseFloat(val);
    if (isNaN(n)) return 'pending';
    if (n > p.limitValue) return 'exceed';
    if (n > p.limitValue * p.warningAt) return 'warning';
    return 'pass';
  };

  const comps = pointParams.map(p => p ? getComp(p.id, paramValues[p.id] || '') : ('pending' as ComplianceStatus));
  const exceedCnt = comps.filter(c => c === 'exceed').length;
  const warnCnt = comps.filter(c => c === 'warning').length;
  const passCnt = comps.filter(c => c === 'pass').length;
  const overallComp: ComplianceStatus = exceedCnt > 0 ? 'exceed' : warnCnt > 0 ? 'warning' : passCnt > 0 ? 'pass' : 'pending';

  const filteredPts = monitorType
    ? MONITORING_POINTS.filter(p => p.status === 'active' && p.type === monitorType)
    : MONITORING_POINTS.filter(p => p.status === 'active');

  const canNext: Record<WizardStep, boolean> = {
    general: !!selectedPoint && !!executingUnit,
    timing: !!sampleDate && !!sampleTime,
    params: pointParams.filter(p => p?.isRequired).every(p => p && !!paramValues[p.id]),
    attachments: !!enteredBy,
    done: true,
  };

  const ORDER: WizardStep[] = ['general', 'timing', 'params', 'attachments', 'done'];
  const idx = ORDER.indexOf(step);
  const next = () => { const n = ORDER[idx + 1]; if (n) setStep(n); };
  const prev = () => { const p = ORDER[idx - 1]; if (p) setStep(p); };

  const STEP_META = [
    { key: 'general', label: 'Thông tin chung', icon: Tag },
    { key: 'timing', label: 'Thời gian & Điều kiện', icon: Timer },
    { key: 'params', label: 'Kết quả thông số', icon: FlaskConical },
    { key: 'attachments', label: 'Đính kèm & Hệ thống', icon: FileCheck2 },
  ] as const;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <Card className="w-full max-w-3xl max-h-[94vh] overflow-hidden flex flex-col shadow-2xl">

        {/* ── Header ── */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-primary/5 flex-shrink-0">
          <div className="flex items-center gap-3">
            <Activity className="w-5 h-5 text-primary" />
            <div>
              <h3 className="text-foreground">Nhập kết quả quan trắc môi trường</h3>
              <p className="text-xs text-muted-foreground">Mã phiếu: <span className="font-mono text-primary">{recordCode}</span></p>
            </div>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground">✕</button>
        </div>

        {/* ── Step bar ── */}
        {step !== 'done' && (
          <div className="px-6 py-3 border-b border-border flex items-center gap-1 overflow-x-auto flex-shrink-0 bg-muted/5">
            {STEP_META.map((s, i) => {
              const done = idx > i;
              const active = step === s.key;
              return (
                <div key={s.key} className="flex items-center gap-1 flex-shrink-0">
                  {i > 0 && <div className={`w-5 h-px ${done ? 'bg-primary' : 'bg-border'}`} />}
                  <button
                    onClick={() => done && setStep(s.key)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition-colors ${active ? 'bg-primary text-primary-foreground border-primary' : done ? 'bg-primary/10 text-primary border-primary/30 cursor-pointer' : 'bg-muted text-muted-foreground border-border cursor-default'}`}
                  >
                    {done ? <CheckCheck className="w-3 h-3" /> : <s.icon className="w-3 h-3" />}
                    <span className="hidden sm:inline">{i + 1}. {s.label}</span>
                    <span className="sm:hidden">{i + 1}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* ── Body ── */}
        <div className="flex-1 overflow-y-auto px-6 py-5">

          {/* ══ STEP 1: Thông tin chung ══ */}
          {step === 'general' && (
            <div className="space-y-5">
              <SecHead icon={Hash} title="Thông tin định danh" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Mã kết quả quan trắc" required className="sm:col-span-2">
                  <div className="flex gap-2">
                    <Input value={recordCode} onChange={e => setRecordCode(e.target.value)} className="font-mono flex-1" />
                    <Button variant="outline" size="sm" className="flex-shrink-0 gap-1 text-xs h-9" onClick={() => setRecordCode('QT-2026-' + String(Date.now()).slice(-5))}>
                      <RotateCcw className="w-3 h-3" />Tự sinh
                    </Button>
                  </div>
                </Field>
                <Field label="Tên đợt quan trắc" className="sm:col-span-2">
                  <Input value={campaignName} onChange={e => setCampaignName(e.target.value)} placeholder="VD: Quan trắc định kỳ Quý 2/2026 – Đợt 1" />
                </Field>
              </div>

              <SecHead icon={Radio} title="Loại & Điểm quan trắc" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Loại quan trắc" required>
                  <Sel value={monitorType} onChange={v => { setMonitorType(v); setSelectedPoint(null); }}>
                    <option value="">— Chọn loại —</option>
                    <option value="air">🏭 Khí thải</option>
                    <option value="water">💧 Nước thải</option>
                    <option value="groundwater">🌊 Nước ngầm</option>
                    <option value="noise">🔊 Tiếng ồn</option>
                    <option value="dust">🌫️ Bụi</option>
                    <option value="vibration">📳 Độ rung</option>
                  </Sel>
                </Field>
                <Field label="Chu kỳ quan trắc">
                  <Sel value={cycle} onChange={setCycle}>
                    <option value="daily">Hàng ngày</option>
                    <option value="weekly">Hàng tuần</option>
                    <option value="monthly">Hàng tháng</option>
                    <option value="quarterly">Hàng quý</option>
                    <option value="biannual">6 tháng/lần</option>
                    <option value="yearly">Hàng năm</option>
                  </Sel>
                </Field>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-2">
                  Chọn điểm quan trắc{monitorType ? ` – ${POINT_TYPE_LABELS[monitorType as MonitoringPointType]}` : ''} <span className="text-red-500">*</span>
                </p>
                {!monitorType && (
                  <div className="p-3 rounded-lg border border-dashed border-border text-xs text-muted-foreground text-center">
                    Vui lòng chọn loại quan trắc để lọc danh sách điểm
                  </div>
                )}
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {filteredPts.map(pt => (
                    <button key={pt.id}
                      onClick={() => { setSelectedPoint(pt); setSpecificLocation(pt.location); setExecutingUnit(pt.responsibleUnit); }}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-colors ${selectedPoint?.id === pt.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}
                    >
                      <span className="text-xl flex-shrink-0">{POINT_TYPE_ICONS[pt.type]}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm text-foreground font-mono">{pt.code}</span>
                          <span className={`px-1.5 py-0.5 rounded border text-xs ${POINT_TYPE_COLORS[pt.type]}`}>{POINT_TYPE_LABELS[pt.type]}</span>
                          <CompBadge status={pt.complianceStatus} />
                        </div>
                        <p className="text-xs text-foreground truncate">{pt.name}</p>
                        <p className="text-xs text-muted-foreground">{pt.area} · {pt.parameters.length} thông số · KH: {formatDate(pt.nextMeasDate)}</p>
                      </div>
                      {selectedPoint?.id === pt.id && <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />}
                    </button>
                  ))}
                  {filteredPts.length === 0 && monitorType && (
                    <div className="p-3 rounded-lg border border-dashed border-border text-xs text-muted-foreground text-center">
                      Không tìm thấy điểm quan trắc loại này
                    </div>
                  )}
                </div>
              </div>

              <SecHead icon={Building2} title="Đơn vị & Phương pháp thực hiện" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Khu vực / Vị trí cụ thể" required className="sm:col-span-2">
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <Input value={specificLocation} onChange={e => setSpecificLocation(e.target.value)}
                      placeholder="VD: Ống khói số 1, cao 20m, hướng Đông-Bắc..." className="pl-8" />
                  </div>
                </Field>
                <Field label="Đơn vị thực hiện quan trắc" required>
                  <Input value={executingUnit} onChange={e => setExecutingUnit(e.target.value)} placeholder="VD: Trung tâm QTMT Phía Nam" />
                </Field>
                <Field label="Phương pháp quan trắc" required>
                  <Sel value={method} onChange={setMethod}>
                    <option value="lab">🔬 Phòng thí nghiệm</option>
                    <option value="manual">📋 Thủ công (đo tại chỗ)</option>
                    <option value="sensor">📡 Cảm biến tự động</option>
                    <option value="api">🌐 API / IoT</option>
                  </Sel>
                </Field>
                {method === 'lab' && (
                  <>
                    <Field label="Tên đơn vị phân tích">
                      <Input value={labName} onChange={e => setLabName(e.target.value)} placeholder="VD: PTN Môi trường VILAS-045" />
                    </Field>
                    <Field label="Số chứng chỉ VILAS / MRA">
                      <Input value={labCert} onChange={e => setLabCert(e.target.value)} placeholder="VD: VILAS 045" />
                    </Field>
                  </>
                )}
              </div>
            </div>
          )}

          {/* ══ STEP 2: Thời gian & Điều kiện ══ */}
          {step === 'timing' && (
            <div className="space-y-5">
              <SecHead icon={CalendarRange} title="Thời gian quan trắc" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Thời gian lấy mẫu – Ngày" required>
                  <Input type="date" value={sampleDate} onChange={e => setSampleDate(e.target.value)} />
                </Field>
                <Field label="Thời gian lấy mẫu – Giờ" required>
                  <Input type="time" value={sampleTime} onChange={e => setSampleTime(e.target.value)} />
                </Field>
                <Field label="Thời gian đo / Ghi nhận – Ngày">
                  <Input type="date" value={recordDate} onChange={e => setRecordDate(e.target.value)} />
                </Field>
                <Field label="Thời gian đo / Ghi nhận – Giờ">
                  <Input type="time" value={recordTime} onChange={e => setRecordTime(e.target.value)} />
                </Field>
                <Field label="Ca đo (nếu có)">
                  <Sel value={shift} onChange={setShift}>
                    <option value="">— Không áp dụng —</option>
                    <option value="ca1">Ca 1 (06:00 – 14:00)</option>
                    <option value="ca2">Ca 2 (14:00 – 22:00)</option>
                    <option value="ca3">Ca 3 (22:00 – 06:00)</option>
                    <option value="hanh_chinh">Hành chính (07:30 – 16:30)</option>
                  </Sel>
                </Field>
                <Field label="Mã số mẫu / Nhãn mẫu">
                  <Input value={sampleCode} onChange={e => setSampleCode(e.target.value)} placeholder="VD: MAUT-KT001-Q2-001" />
                </Field>
              </div>

              <SecHead icon={CloudSun} title="Điều kiện môi trường khi đo" color="text-sky-600" />
              <div className="p-3 rounded-xl border border-sky-200 bg-sky-50/30 text-xs text-sky-700 flex items-start gap-2">
                <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>Điều kiện môi trường ảnh hưởng đến độ chính xác của kết quả, đặc biệt với khí thải và tiếng ồn. Ghi nhận đầy đủ để đảm bảo tính pháp lý của báo cáo quan trắc.</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <Field label="Nhiệt độ (°C)">
                  <div className="relative">
                    <Thermometer className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-orange-400" />
                    <Input type="number" step="0.1" placeholder="VD: 32.5" value={temperature} onChange={e => setTemperature(e.target.value)} className="pl-8" />
                  </div>
                </Field>
                <Field label="Độ ẩm tương đối (%)">
                  <div className="relative">
                    <Droplets className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-blue-400" />
                    <Input type="number" step="0.1" placeholder="VD: 75" value={humidity} onChange={e => setHumidity(e.target.value)} className="pl-8" />
                  </div>
                </Field>
                <Field label="Áp suất khí quyển (mbar)">
                  <div className="relative">
                    <Gauge className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-purple-400" />
                    <Input type="number" step="0.1" placeholder="VD: 1013.2" value={pressure} onChange={e => setPressure(e.target.value)} className="pl-8" />
                  </div>
                </Field>
                <Field label="Tốc độ gió (m/s)">
                  <div className="relative">
                    <Wind className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-teal-400" />
                    <Input type="number" step="0.1" placeholder="VD: 2.4" value={windSpeed} onChange={e => setWindSpeed(e.target.value)} className="pl-8" />
                  </div>
                </Field>
                <Field label="Điều kiện thời tiết" className="sm:col-span-2">
                  <Sel value={weather} onChange={setWeather}>
                    <option value="">— Chọn điều kiện —</option>
                    <option value="sunny">☀️ Nắng, trời quang</option>
                    <option value="partly_cloudy">⛅ Có mây nhẹ</option>
                    <option value="cloudy">☁️ Nhiều mây</option>
                    <option value="light_rain">🌦️ Mưa nhỏ</option>
                    <option value="rain">🌧️ Mưa</option>
                    <option value="foggy">🌫️ Sương mù</option>
                  </Sel>
                </Field>
              </div>

              <SecHead icon={PenLine} title="Ghi chú chung" />
              <textarea value={notes} onChange={e => setNotes(e.target.value)}
                placeholder="Ghi chú về điều kiện quan trắc, bất thường trong quá trình lấy mẫu, hoặc thông tin bổ sung khác..."
                className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary min-h-20 resize-none"
              />
            </div>
          )}

          {/* ══ STEP 3: Kết quả thông số ══ */}
          {step === 'params' && selectedPoint && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl border border-border bg-muted/10 flex items-start gap-3">
                <span className="text-2xl flex-shrink-0">{POINT_TYPE_ICONS[selectedPoint.type]}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm text-foreground">{selectedPoint.code}</span>
                    <span className={`px-1.5 py-0.5 rounded border text-xs ${POINT_TYPE_COLORS[selectedPoint.type]}`}>{POINT_TYPE_LABELS[selectedPoint.type]}</span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{selectedPoint.name}</p>
                  <p className="text-xs text-primary mt-0.5">{selectedPoint.qcvnRef}</p>
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0 text-xs">
                  <span className="text-green-600">{passCnt} đạt</span>
                  {warnCnt > 0 && <span className="text-yellow-600">{warnCnt} cảnh báo</span>}
                  {exceedCnt > 0 && <span className="text-red-600">{exceedCnt} vượt</span>}
                </div>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-700 flex items-start gap-2">
                <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>Hệ thống đánh giá tuân thủ <strong>tự động</strong> theo <strong>{selectedPoint.qcvnRef}</strong>. Trường <span className="text-red-500">*</span> là bắt buộc.</span>
              </div>

              {pointParams.map(param => {
                if (!param) return null;
                const val = paramValues[param.id] || '';
                const comp = val ? getComp(param.id, val) : null;
                const pct = val && !isNaN(parseFloat(val)) ? Math.min(120, Math.round((parseFloat(val) / param.limitValue) * 100)) : 0;
                const barC = comp === 'exceed' ? 'bg-red-500' : comp === 'warning' ? 'bg-yellow-400' : comp === 'pass' ? 'bg-green-500' : 'bg-gray-200';
                return (
                  <div key={param.id} className={`p-4 rounded-xl border transition-colors ${comp === 'exceed' ? 'border-red-300 bg-red-50/30' : comp === 'warning' ? 'border-yellow-300 bg-yellow-50/30' : comp === 'pass' ? 'border-green-300 bg-green-50/20' : 'border-border'}`}>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-sm text-foreground">{param.name}</span>
                      <span className="text-xs text-muted-foreground">— {param.nameVi}</span>
                      {param.isRequired && <span className="text-xs text-red-500">*Bắt buộc</span>}
                      {comp && <CompBadge status={comp as ComplianceStatus} />}
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">
                      {param.qcvnRef} · Giới hạn: <strong className="text-foreground">{param.limitValue} {param.unit}</strong> · Cảnh báo ≥ <strong className="text-yellow-600">{Math.round(param.limitValue * param.warningAt * 10) / 10} {param.unit}</strong>
                    </p>
                    <p className="text-xs text-muted-foreground mb-2">Phương pháp: {param.measureMethod}</p>
                    <div className="flex items-center gap-3">
                      <Input type="number" step="0.01" placeholder="Nhập giá trị đo"
                        value={val} onChange={e => setParamValues(prev => ({ ...prev, [param.id]: e.target.value }))}
                        className={`w-44 ${comp === 'exceed' ? 'border-red-400' : comp === 'warning' ? 'border-yellow-400' : ''}`}
                      />
                      <span className="text-sm text-muted-foreground flex-shrink-0">{param.unit}</span>
                    </div>
                    {val && pct > 0 && (
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                          <div className={`h-2 rounded-full transition-all ${barC}`} style={{ width: `${Math.min(100, pct)}%` }} />
                        </div>
                        <span className={`text-xs flex-shrink-0 ${comp === 'exceed' ? 'text-red-600' : comp === 'warning' ? 'text-yellow-600' : 'text-green-600'}`}>{pct}% ngưỡng</span>
                      </div>
                    )}
                  </div>
                );
              })}

              {exceedCnt > 0 && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
                  <TriangleAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span><strong>Cảnh báo:</strong> {exceedCnt} thông số vượt giới hạn QCVN. Sau khi lưu hệ thống sẽ tạo cảnh báo và đề xuất lập CAPA.</span>
                </div>
              )}
            </div>
          )}

          {/* ══ STEP 4: Đính kèm & Hệ thống ══ */}
          {step === 'attachments' && (
            <div className="space-y-5">
              <SecHead icon={Paperclip} title="File đính kèm (biên bản, phiếu phân tích, PDF/Excel)" />
              <AttachList
                files={attachments}
                onAdd={f => setAttachments(prev => [...prev, f])}
                onRemove={i => setAttachments(prev => prev.filter((_, j) => j !== i))}
              />

              <SecHead icon={Image} title="Hình ảnh hiện trường" />
              <div className="space-y-2">
                {images.map((img, i) => (
                  <div key={i} className="flex items-center gap-2 p-2 rounded-lg border border-border bg-muted/10 text-xs">
                    <Image className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                    <span className="flex-1 text-foreground truncate">{img}</span>
                    <button onClick={() => setImages(prev => prev.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-red-500">✕</button>
                  </div>
                ))}
                <Button variant="outline" className="w-full gap-2 border-dashed text-xs h-9"
                  onClick={() => setImages(prev => [...prev, `Anh_HT_${sampleDate}_${String(Date.now()).slice(-4)}.jpg`])}>
                  <Upload className="w-3.5 h-3.5" />Thêm hình ảnh hiện trường
                </Button>
              </div>

              <SecHead icon={Cpu} title="Thông tin hệ thống & Phê duyệt" color="text-violet-600" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Nguồn dữ liệu" required>
                  <Sel value={dataSource} onChange={setDataSource}>
                    <option value="manual">📋 Nhập tay</option>
                    <option value="lab">🔬 Phòng thí nghiệm</option>
                    <option value="sensor">📡 Cảm biến IoT tự động</option>
                    <option value="api">🌐 Tích hợp API</option>
                  </Sel>
                </Field>
                <Field label="Trạng thái bản ghi" required>
                  <Sel value={recordStatus} onChange={setRecordStatus}>
                    <option value="draft">📝 Nháp</option>
                    <option value="confirmed">✅ Đã xác nhận</option>
                    <option value="approved">🏆 Đã phê duyệt</option>
                  </Sel>
                </Field>
                <Field label="Người nhập liệu" required>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <Input value={enteredBy} onChange={e => setEnteredBy(e.target.value)} className="pl-8" />
                  </div>
                </Field>
                <Field label="Thời gian nhập">
                  <Input value={enteredAt} disabled className="bg-muted/10 text-muted-foreground" />
                </Field>
                {(recordStatus === 'confirmed' || recordStatus === 'approved') && (
                  <>
                    <Field label="Người xác nhận / Phê duyệt" required>
                      <div className="relative">
                        <UserCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-primary" />
                        <Input value={approver} onChange={e => setApprover(e.target.value)} placeholder="Tên người xác nhận / duyệt" className="pl-8" />
                      </div>
                    </Field>
                    <Field label="Ghi chú phê duyệt">
                      <Input value={approvalNotes} onChange={e => setApprovalNotes(e.target.value)} placeholder="Nhận xét của người duyệt (tuỳ chọn)" />
                    </Field>
                  </>
                )}
              </div>

              {/* Tóm tắt */}
              <SecHead icon={ClipboardCheck} title="Tóm tắt trước khi lưu" />
              <div className="rounded-xl border border-border p-4 space-y-2 text-xs bg-muted/5">
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                  <div><span className="text-muted-foreground">Mã phiếu:</span> <span className="font-mono text-foreground">{recordCode}</span></div>
                  <div><span className="text-muted-foreground">Đợt QT:</span> <span className="text-foreground">{campaignName || '—'}</span></div>
                  <div><span className="text-muted-foreground">Điểm QT:</span> <span className="text-foreground">{selectedPoint?.code || '—'}</span></div>
                  <div><span className="text-muted-foreground">Loại:</span> <span className="text-foreground">{monitorType ? POINT_TYPE_LABELS[monitorType as MonitoringPointType] : '—'}</span></div>
                  <div><span className="text-muted-foreground">Ngày lấy mẫu:</span> <span className="text-foreground">{sampleDate} {sampleTime}</span></div>
                  <div><span className="text-muted-foreground">Đơn vị TH:</span> <span className="text-foreground">{executingUnit || '—'}</span></div>
                  {temperature && <div><span className="text-muted-foreground">Nhiệt độ:</span> <span className="text-foreground">{temperature}°C · {humidity && `ĐA: ${humidity}%`}</span></div>}
                  {weather && <div><span className="text-muted-foreground">Thời tiết:</span> <span className="text-foreground">{weather}</span></div>}
                  <div>
                    <span className="text-muted-foreground">Kết quả: </span>
                    <span className="text-green-600">{passCnt} đạt</span>
                    {warnCnt > 0 && <span className="text-yellow-600 ml-1">{warnCnt} CB</span>}
                    {exceedCnt > 0 && <span className="text-red-600 ml-1">{exceedCnt} vượt</span>}
                  </div>
                  <div><span className="text-muted-foreground">Đính kèm:</span> <span className="text-foreground">{attachments.length} file · {images.length} ảnh</span></div>
                  <div><span className="text-muted-foreground">Trạng thái:</span>
                    <span className={`ml-1 px-1.5 py-0.5 rounded text-xs ${recordStatus === 'approved' ? 'bg-green-100 text-green-700' : recordStatus === 'confirmed' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                      {recordStatus === 'approved' ? '🏆 Đã phê duyệt' : recordStatus === 'confirmed' ? '✅ Đã xác nhận' : '📝 Nháp'}
                    </span>
                  </div>
                </div>
                {exceedCnt > 0 && (
                  <div className="mt-2 p-2 rounded-lg bg-red-50 border border-red-200 text-red-700 flex items-center gap-2">
                    <TriangleAlert className="w-3.5 h-3.5 flex-shrink-0" />
                    <span><strong>{exceedCnt} thông số vượt ngưỡng QCVN</strong> – hệ thống sẽ tạo cảnh báo tự động sau khi lưu</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ══ DONE ══ */}
          {step === 'done' && (
            <div className="flex flex-col items-center justify-center py-12 gap-5 text-center">
              <div className={`w-20 h-20 rounded-full flex items-center justify-center ${exceedCnt > 0 ? 'bg-red-100' : warnCnt > 0 ? 'bg-yellow-100' : 'bg-green-100'}`}>
                {exceedCnt > 0 ? <AlertTriangle className="w-10 h-10 text-red-600" />
                  : warnCnt > 0 ? <TriangleAlert className="w-10 h-10 text-yellow-600" />
                  : <CheckCheck className="w-10 h-10 text-green-600" />}
              </div>
              <div>
                <h4 className="text-foreground mb-1">{exceedCnt > 0 ? 'Kết quả đã lưu – Có thông số vượt ngưỡng!' : 'Kết quả quan trắc đã được lưu thành công!'}</h4>
                <p className="text-sm text-muted-foreground">Mã phiếu: <span className="font-mono text-primary">{recordCode}</span></p>
                {campaignName && <p className="text-xs text-muted-foreground mt-0.5">{campaignName}</p>}
              </div>
              <CompBadge status={overallComp} />
              <p className="text-xs text-muted-foreground">{passCnt} đạt · {warnCnt} cảnh báo · {exceedCnt} vượt ngưỡng</p>
              {exceedCnt > 0 && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 max-w-sm text-left flex items-start gap-2">
                  <TriangleAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong>Hành động cần thực hiện:</strong>
                    <ul className="mt-1 space-y-0.5 list-disc list-inside">
                      <li>Thông báo đến Trưởng phòng ATMT</li>
                      <li>Lập CAPA khắc phục nguồn ô nhiễm</li>
                      <li>Báo cáo cơ quan quản lý nhà nước (nếu cần)</li>
                    </ul>
                  </div>
                </div>
              )}
              <div className="flex gap-3 flex-wrap justify-center">
                <Button variant="outline" onClick={onClose}><RotateCcw className="w-4 h-4 mr-1" />Đóng</Button>
                {exceedCnt > 0 && <Button className="gap-1 bg-red-600 hover:bg-red-700"><FileText className="w-4 h-4" />Lập CAPA</Button>}
                <Button className="gap-1" onClick={() => {
                  setStep('general'); setRecordCode('QT-2026-' + String(Date.now()).slice(-5));
                  setCampaignName(''); setMonitorType(''); setSelectedPoint(null); setParamValues({});
                  setAttachments([]); setImages([]);
                }}><Plus className="w-4 h-4" />Nhập phiếu mới</Button>
              </div>
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        {step !== 'done' && (
          <div className="px-6 py-4 border-t border-border flex items-center justify-between flex-shrink-0 bg-muted/5">
            <Button variant="outline" onClick={step === 'general' ? onClose : prev} className="gap-1">
              {step === 'general' ? 'Hủy' : <><RotateCcw className="w-3.5 h-3.5" />Quay lại</>}
            </Button>
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground hidden sm:block">Bước {idx + 1} / 4</span>
              {step === 'attachments'
                ? <Button onClick={next} disabled={!canNext[step]} className="gap-1"><ShieldCheck className="w-4 h-4" />Lưu kết quả quan trắc</Button>
                : <Button onClick={next} disabled={!canNext[step]} className="gap-1">Tiếp theo <ArrowRight className="w-3.5 h-3.5" /></Button>
              }
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

// ─── Chart tooltip ─────────────────────────────────────────────────────────
function CustomTooltip({ active, payload, label, unit, limit }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-background border border-border rounded-lg p-2 text-xs shadow-md">
      <p className="text-muted-foreground mb-1">{label}</p>
      {payload
        .filter((p: any) => p.dataKey !== undefined && p.type !== 'none')
        .map((p: any, i: number) => (
          <p key={`tooltip-${String(p.dataKey)}-${i}`} style={{ color: p.color }}>{p.name}: <strong>{p.value} {unit}</strong></p>
        ))}
      <p className="text-orange-500 mt-0.5">Giới hạn QCVN: {limit} {unit}</p>
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export function EnvMonitoringDashboard() {
  const [activeTab, setActiveTab] = useState<DashTab>('overview');
  const [showEntry, setShowEntry] = useState(false);
  const [expandedRecord, setExpandedRecord] = useState<string | null>(null);
  const [expandedPoint, setExpandedPoint] = useState<string | null>(null);
  const [searchPoints, setSearchPoints] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [compFilter, setCompFilter] = useState('');
  const [searchRecords, setSearchRecords] = useState('');
  const [trendPoint, setTrendPoint] = useState<'air' | 'water' | 'noise'>('air');

  const TABS: { key: DashTab; label: string; icon: React.ElementType }[] = [
    { key: 'overview', label: 'Tổng quan', icon: BarChart3 },
    { key: 'points', label: 'Điểm Quan trắc', icon: Radio },
    { key: 'entry', label: 'Nhập Kết quả', icon: FlaskConical },
    { key: 'trends', label: 'Lịch sử & Xu hướng', icon: TrendingUp },
    { key: 'schedule', label: 'Kế hoạch', icon: CalendarDays },
    { key: 'compliance', label: 'Báo cáo Tuân thủ', icon: ClipboardCheck },
    { key: 'fee', label: 'Phí Khí thải', icon: Receipt },
  ];

  const exceedPoints = MONITORING_POINTS.filter(p => p.complianceStatus === 'exceed');
  const warningPoints = MONITORING_POINTS.filter(p => p.complianceStatus === 'warning');
  const overdueSchedule = MONITORING_SCHEDULE.filter(s => s.status === 'overdue');
  const latestRecords = [...MONITORING_RECORDS].sort((a, b) => b.measuredDate.localeCompare(a.measuredDate)).slice(0, 8);

  const filteredPoints = useMemo(() => MONITORING_POINTS.filter(pt => {
    if (searchPoints) {
      const q = searchPoints.toLowerCase();
      if (!pt.name.toLowerCase().includes(q) && !pt.code.toLowerCase().includes(q)) return false;
    }
    if (typeFilter && pt.type !== typeFilter) return false;
    if (compFilter && pt.complianceStatus !== compFilter) return false;
    return true;
  }), [searchPoints, typeFilter, compFilter]);

  const filteredRecords = useMemo(() => MONITORING_RECORDS.filter(r => {
    if (searchRecords) {
      const q = searchRecords.toLowerCase();
      if (!r.pointName.toLowerCase().includes(q) && !r.recordCode.toLowerCase().includes(q)) return false;
    }
    return true;
  }), [searchRecords]);

  const pointComplianceSummary = useMemo(() => {
    return MONITORING_POINTS.map(pt => {
      const recs = MONITORING_RECORDS.filter(r => r.pointId === pt.id).sort((a, b) => b.measuredDate.localeCompare(a.measuredDate));
      const latest = recs[0];
      return { pt, latest, totalRecords: recs.length, exceedCount: recs.filter(r => r.overallCompliance === 'exceed').length };
    });
  }, []);

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    MONITORING_POINTS.forEach(p => { counts[p.type] = (counts[p.type] || 0) + 1; });
    return counts;
  }, []);

  const PERMIT_STATUS = ENV_PERMITS.map(p => {
    const daysLeft = Math.floor((new Date(p.expiryDate).getTime() - new Date('2026-04-24').getTime()) / 86400000);
    return { ...p, daysLeft };
  });

  return (
    <div className="space-y-5">
      {showEntry && <NewEntryForm onClose={() => setShowEntry(false)} />}

      {/* Tabs */}
      <div className="border-b border-border">
        <div className="flex gap-0.5 overflow-x-auto">
          {TABS.map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-3 text-sm border-b-2 flex-shrink-0 transition-colors ${activeTab === tab.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {tab.key === 'overview' && exceedPoints.length > 0 && <span className="px-1.5 py-0.5 rounded-full text-xs bg-red-100 text-red-700">{exceedPoints.length}</span>}
              {tab.key === 'schedule' && overdueSchedule.length > 0 && <span className="px-1.5 py-0.5 rounded-full text-xs bg-orange-100 text-orange-700">{overdueSchedule.length}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* ══ TỔNG QUAN ══ */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard icon={Radio} label="Tổng điểm quan trắc" value={MONITORING_POINTS.filter(p => p.status === 'active').length} sub={`${Object.keys(typeCounts).length} loại môi trường`} color="bg-primary/10 text-primary" />
            <StatCard icon={XCircle} label="Vượt ngưỡng QCVN" value={exceedPoints.length} sub="Cần xử lý khẩn cấp" color="bg-red-100 text-red-600" urgent={exceedPoints.length > 0} />
            <StatCard icon={TriangleAlert} label="Cảnh báo tiệm cận" value={warningPoints.length} sub="Cần theo dõi chặt" color="bg-yellow-100 text-yellow-600" />
            <StatCard icon={CalendarClock} label="Lịch quan trắc quá hạn" value={overdueSchedule.length} sub="Cần thực hiện ngay" color="bg-orange-100 text-orange-600" urgent={overdueSchedule.length > 0} />
          </div>

          {exceedPoints.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-red-800 mb-2"><strong>Cảnh báo vượt ngưỡng QCVN:</strong> {exceedPoints.length} điểm quan trắc có kết quả vượt tiêu chuẩn</p>
                  <div className="flex flex-wrap gap-2">
                    {exceedPoints.map(pt => (
                      <span key={pt.id} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border bg-red-100 text-red-700 border-red-300">
                        <span>{POINT_TYPE_ICONS[pt.type]}</span>{pt.code} – {POINT_TYPE_LABELS[pt.type]}
                      </span>
                    ))}
                  </div>
                </div>
                <Button size="sm" variant="outline" className="flex-shrink-0 gap-1 border-red-300 text-red-600 h-8 text-xs" onClick={() => setActiveTab('compliance')}>
                  <ClipboardCheck className="w-3.5 h-3.5" />Xem báo cáo
                </Button>
              </div>
            </div>
          )}

          {overdueSchedule.length > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <CalendarClock className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-orange-800 mb-1"><strong>{overdueSchedule.length} lịch quan trắc đã quá hạn</strong></p>
                  {overdueSchedule.map(s => (
                    <div key={s.id} className="text-xs text-orange-700 flex items-center gap-2 mt-1">
                      <span>{POINT_TYPE_ICONS[s.pointType]}</span>
                      <strong>{s.pointCode}</strong> – {s.pointName} · KH: {formatDate(s.scheduledDate)} · {s.assignedTo}
                    </div>
                  ))}
                </div>
                <Button size="sm" className="flex-shrink-0 gap-1 h-8 text-xs" onClick={() => setShowEntry(true)}>
                  <Plus className="w-3 h-3" />Nhập ngay
                </Button>
              </div>
            </div>
          )}

          {PERMIT_STATUS.filter(p => p.daysLeft <= 365).map(p => (
            <div key={p.id} className={`rounded-xl p-4 border flex items-start gap-3 ${p.daysLeft <= 180 ? 'bg-yellow-50 border-yellow-200' : 'bg-blue-50 border-blue-200'}`}>
              <FileText className={`w-5 h-5 flex-shrink-0 mt-0.5 ${p.daysLeft <= 180 ? 'text-yellow-600' : 'text-blue-500'}`} />
              <div className="flex-1">
                <p className={`text-sm ${p.daysLeft <= 180 ? 'text-yellow-800' : 'text-blue-800'}`}>
                  <strong>Giấy phép môi trường sắp hết hạn:</strong> {p.permitNumber} – {p.permitType}
                </p>
                <p className="text-xs text-muted-foreground">Hết hạn: {formatDate(p.expiryDate)} · Còn <strong>{p.daysLeft} ngày</strong> · {p.issuedBy}</p>
              </div>
            </div>
          ))}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card className="p-5">
              <h4 className="text-foreground mb-4 flex items-center gap-2"><Activity className="w-4 h-4 text-primary" />Tổng hợp theo loại điểm quan trắc</h4>
              <div className="space-y-3">
                {(Object.entries(typeCounts) as [MonitoringPointType, number][]).map(([type, count]) => {
                  const pts = MONITORING_POINTS.filter(p => p.type === type);
                  const excCnt = pts.filter(p => p.complianceStatus === 'exceed').length;
                  const wrnCnt = pts.filter(p => p.complianceStatus === 'warning').length;
                  return (
                    <div key={type} className="flex items-center gap-3">
                      <span className="text-xl flex-shrink-0">{POINT_TYPE_ICONS[type]}</span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm text-foreground">{POINT_TYPE_LABELS[type]}</span>
                          <div className="flex gap-1">
                            {excCnt > 0 && <span className="px-1.5 py-0.5 rounded text-xs bg-red-100 text-red-700">{excCnt} vượt</span>}
                            {wrnCnt > 0 && <span className="px-1.5 py-0.5 rounded text-xs bg-yellow-100 text-yellow-700">{wrnCnt} cảnh báo</span>}
                            {excCnt === 0 && wrnCnt === 0 && <span className="px-1.5 py-0.5 rounded text-xs bg-green-100 text-green-700">Đạt</span>}
                          </div>
                        </div>
                        <div className="flex gap-1">
                          {pts.map(pt => (
                            <div key={pt.id} title={`${pt.code}: ${COMPLIANCE_LABELS[pt.complianceStatus]}`}
                              className={`flex-1 h-2 rounded-full ${pt.complianceStatus === 'exceed' ? 'bg-red-500' : pt.complianceStatus === 'warning' ? 'bg-yellow-400' : 'bg-green-400'}`}
                            />
                          ))}
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground flex-shrink-0">{count} điểm</span>
                    </div>
                  );
                })}
              </div>
              <Button variant="outline" size="sm" className="w-full mt-3 text-xs" onClick={() => setActiveTab('points')}>Xem tất cả điểm →</Button>
            </Card>

            <Card className="p-5">
              <h4 className="text-foreground mb-4 flex items-center gap-2"><FlaskConical className="w-4 h-4 text-primary" />Kết quả quan trắc gần nhất</h4>
              <div className="space-y-2">
                {latestRecords.slice(0, 6).map(rec => (
                  <div key={rec.id} className="flex items-center gap-2 p-2 rounded-lg border border-border hover:bg-muted/10 transition-colors text-xs">
                    <span className="text-base flex-shrink-0">{POINT_TYPE_ICONS[rec.pointType]}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-foreground truncate">{rec.pointCode}</p>
                      <p className="text-muted-foreground">{formatDate(rec.measuredDate)} · {rec.passCount}✓ {rec.warningCount > 0 ? `${rec.warningCount}⚠️` : ''} {rec.exceedCount > 0 ? `${rec.exceedCount}❌` : ''}</p>
                    </div>
                    <CompBadge status={rec.overallCompliance} />
                  </div>
                ))}
              </div>
              <Button variant="outline" size="sm" className="w-full mt-3 text-xs" onClick={() => setActiveTab('entry')}>Xem lịch sử kết quả →</Button>
            </Card>
          </div>

          <Card className="p-5">
            <h4 className="text-foreground mb-1 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-red-500" />Xu hướng tiếng ồn khu sản xuất (QT-TN-001) – liên tục vượt QCVN</h4>
            <p className="text-xs text-muted-foreground mb-4">Mức ồn tăng dần qua các quý. Cần triển khai biện pháp kiểm soát tiếng ồn.</p>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={TREND_NOISE_SX} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                <YAxis domain={[60, 85]} tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip unit="dB(A)" limit={70} />} />
                <ReferenceLine key="noise-overview-limit" name="noise-overview-limit" y={70} stroke="#ef4444" strokeDasharray="6 3" label={{ value: 'Giới hạn 70 dB(A)', position: 'right', fontSize: 11, fill: '#ef4444' }} />
                <Area id="noise-overview" type="monotone" dataKey="value" name="Tiếng ồn dB(A)" stroke="#ef4444" fill="#fee2e2" strokeWidth={2} dot={{ r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}

      {/* ══ ĐIỂM QUAN TRẮC ══ */}
      {activeTab === 'points' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 min-w-44">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm mã điểm, tên điểm..." className="pl-9" value={searchPoints} onChange={e => setSearchPoints(e.target.value)} />
            </div>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none">
              <option value="">Tất cả loại</option>
              {Object.entries(POINT_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{POINT_TYPE_ICONS[k as MonitoringPointType]} {v}</option>)}
            </select>
            <select value={compFilter} onChange={e => setCompFilter(e.target.value)} className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none">
              <option value="">Tất cả trạng thái</option>
              <option value="exceed">🔴 Vượt ngưỡng</option>
              <option value="warning">🟡 Cảnh báo</option>
              <option value="pass">✅ Đạt QCVN</option>
            </select>
            {(searchPoints || typeFilter || compFilter) && (
              <Button variant="outline" size="sm" onClick={() => { setSearchPoints(''); setTypeFilter(''); setCompFilter(''); }} className="gap-1 h-9 text-xs"><RefreshCw className="w-3 h-3" />Xóa lọc</Button>
            )}
            <Button className="gap-1 ml-auto"><Plus className="w-4 h-4" />Thêm điểm</Button>
          </div>

          <div className="space-y-3">
            {filteredPoints.map(pt => {
              const isExp = expandedPoint === pt.id;
              const ptRecs = MONITORING_RECORDS.filter(r => r.pointId === pt.id).sort((a, b) => b.measuredDate.localeCompare(a.measuredDate));
              const latest = ptRecs[0];
              const permit = ENV_PERMITS.find(p => p.id === pt.permitRef);
              return (
                <Card key={pt.id} className={`overflow-hidden ${pt.complianceStatus === 'exceed' ? 'border-red-300' : pt.complianceStatus === 'warning' ? 'border-yellow-300' : ''}`}>
                  <div className="p-4 cursor-pointer hover:bg-muted/10 transition-colors" onClick={() => setExpandedPoint(isExp ? null : pt.id)}>
                    <div className="flex items-start gap-3">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-2xl border ${POINT_TYPE_COLORS[pt.type]}`}>{POINT_TYPE_ICONS[pt.type]}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-0.5">
                          <span className="font-mono text-sm text-foreground">{pt.code}</span>
                          <span className={`px-1.5 py-0.5 rounded border text-xs ${POINT_TYPE_COLORS[pt.type]}`}>{POINT_TYPE_LABELS[pt.type]}</span>
                          <CompBadge status={pt.complianceStatus} />
                          {pt.dataSource === 'sensor' && <span className="px-1.5 py-0.5 rounded text-xs bg-green-100 text-green-700 flex items-center gap-1"><Wifi className="w-3 h-3" />Cảm biến</span>}
                        </div>
                        <p className="text-sm text-foreground">{pt.name}</p>
                        <p className="text-xs text-muted-foreground">{pt.location} · {pt.area}</p>
                        <div className="flex flex-wrap gap-3 mt-1 text-xs text-muted-foreground">
                          <span>{pt.parameters.length} thông số</span>
                          <span>·</span>
                          <span>{pt.qcvnRef}</span>
                          <span>·</span>
                          <span className="flex items-center gap-0.5"><CalendarDays className="w-3 h-3 text-primary" />Lần cuối: {pt.lastMeasDate ? formatDate(pt.lastMeasDate) : '—'}</span>
                          <span className="flex items-center gap-0.5"><CalendarClock className={`w-3 h-3 ${new Date(pt.nextMeasDate) < new Date('2026-04-24') ? 'text-red-500' : 'text-orange-400'}`} />Kế hoạch: <strong className={new Date(pt.nextMeasDate) < new Date('2026-04-24') ? 'text-red-600' : 'text-foreground'}>{formatDate(pt.nextMeasDate)}</strong></span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={e => { e.stopPropagation(); setShowEntry(true); }}>
                          <Plus className="w-3 h-3" />Nhập KQ
                        </Button>
                        {isExp ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                      </div>
                    </div>
                  </div>
                  {isExp && (
                    <div className="border-t border-border p-4 bg-muted/5 space-y-4">
                      <div>
                        <p className="text-xs text-muted-foreground mb-2">Thông số quan trắc:</p>
                        <div className="flex flex-wrap gap-2">
                          {pt.parameters.map(pid => {
                            const param = getParam(pid);
                            if (!param) return null;
                            const latestVal = latest?.parameters.find(p => p.parameterId === pid);
                            return (
                              <div key={pid} className={`px-3 py-2 rounded-lg border text-xs ${latestVal ? (latestVal.compliance === 'exceed' ? 'border-red-200 bg-red-50' : latestVal.compliance === 'warning' ? 'border-yellow-200 bg-yellow-50' : 'border-green-200 bg-green-50') : 'border-border bg-muted/20'}`}>
                                <div className="flex items-center gap-1 mb-0.5">
                                  <span className="text-foreground">{param.name}</span>
                                  {latestVal && <CompBadge status={latestVal.compliance} />}
                                </div>
                                <p className="text-muted-foreground">{param.nameVi}</p>
                                {latestVal && <p className="mt-0.5 text-foreground"><strong>{latestVal.measuredValue}</strong> / {latestVal.limitValue} {param.unit}</p>}
                                <p className="text-muted-foreground">{param.qcvnRef}</p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      {latest && (
                        <div className="p-3 rounded-lg border border-border text-xs">
                          <p className="text-muted-foreground mb-1 flex items-center gap-1"><FlaskConical className="w-3 h-3" />Gần nhất: <strong className="text-foreground">{latest.recordCode}</strong> · {formatDate(latest.measuredDate)}</p>
                          <div className="flex gap-3 text-muted-foreground">
                            <span className="text-green-600">{latest.passCount} đạt</span>
                            {latest.warningCount > 0 && <span className="text-yellow-600">{latest.warningCount} cảnh báo</span>}
                            {latest.exceedCount > 0 && <span className="text-red-600">{latest.exceedCount} vượt</span>}
                            <span>· {SOURCE_LABELS[latest.dataSource]}</span>
                            {latest.labName && <><span>·</span><span>{latest.labName}</span></>}
                          </div>
                          {latest.notes && <p className="mt-1 text-foreground italic">"{latest.notes}"</p>}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-2 text-xs">
                        {permit && <span className="flex items-center gap-1 px-2 py-1 rounded bg-muted/40 border border-border text-muted-foreground"><FileText className="w-3 h-3 text-primary" />{permit.permitNumber} · HH: {formatDate(permit.expiryDate)}</span>}
                        {pt.sensorCode && <span className="flex items-center gap-1 px-2 py-1 rounded bg-green-50 border border-green-200 text-green-700"><Wifi className="w-3 h-3" />{pt.sensorCode}</span>}
                        <span className="flex items-center gap-1 px-2 py-1 rounded bg-muted/40 border border-border text-muted-foreground"><Building2 className="w-3 h-3 text-primary" />{pt.responsibleUnit}</span>
                        <span className="flex items-center gap-1 px-2 py-1 rounded bg-muted/40 border border-border text-muted-foreground"><RefreshCw className="w-3 h-3 text-blue-500" />{pt.frequencyLabel}</span>
                      </div>
                      {pt.notes && <p className="text-xs text-orange-600 flex items-center gap-1"><Info className="w-3 h-3" />{pt.notes}</p>}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ══ NHẬP KẾT QUẢ ══ */}
      {activeTab === 'entry' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 min-w-44">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm mã phiếu, tên điểm..." className="pl-9" value={searchRecords} onChange={e => setSearchRecords(e.target.value)} />
            </div>
            {searchRecords && <Button variant="outline" size="sm" onClick={() => setSearchRecords('')} className="gap-1 h-9 text-xs"><RefreshCw className="w-3 h-3" />Xóa</Button>}
            <div className="ml-auto flex gap-2">
              <Button variant="outline" className="gap-1"><BookOpen className="w-4 h-4" />Import Excel</Button>
              <Button className="gap-1" onClick={() => setShowEntry(true)}><Plus className="w-4 h-4" />Nhập mới</Button>
            </div>
          </div>
          <div className="p-3 rounded-xl border border-blue-200 bg-blue-50 flex items-start gap-2 text-xs text-blue-700">
            <Cpu className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500" />
            <div><strong>Tích hợp IoT/API tự động:</strong> {MONITORING_POINTS.filter(p => p.dataSource === 'sensor' || p.dataSource === 'api').length} điểm đã kết nối cảm biến ({MONITORING_POINTS.filter(p => p.sensorCode).map(p => p.sensorCode).join(', ')}). Dữ liệu cập nhật theo thời gian thực.</div>
          </div>
          <div className="space-y-3">
            {filteredRecords.map(rec => {
              const isExp = expandedRecord === rec.id;
              return (
                <Card key={rec.id} className={`overflow-hidden ${rec.overallCompliance === 'exceed' ? 'border-red-300' : rec.overallCompliance === 'warning' ? 'border-yellow-300' : ''}`}>
                  <div className="p-4 cursor-pointer hover:bg-muted/10" onClick={() => setExpandedRecord(isExp ? null : rec.id)}>
                    <div className="flex items-start gap-3">
                      <span className="text-2xl flex-shrink-0 mt-0.5">{POINT_TYPE_ICONS[rec.pointType]}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-0.5">
                          <span className="font-mono text-xs text-muted-foreground">{rec.recordCode}</span>
                          <CompBadge status={rec.overallCompliance} />
                          <span className={`px-1.5 py-0.5 rounded text-xs ${SOURCE_COLORS[rec.dataSource]}`}>{SOURCE_LABELS[rec.dataSource]}</span>
                        </div>
                        <p className="text-sm text-foreground">{rec.pointName}</p>
                        <div className="flex flex-wrap gap-3 mt-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-0.5"><CalendarDays className="w-3 h-3 text-primary" />{formatDate(rec.measuredDate)} {rec.measuredTime}</span>
                          <span>{rec.measuredBy}</span>
                          {rec.labName && <><span>·</span><span>{rec.labName}</span></>}
                          <span>·</span>
                          <span className="text-green-600">{rec.passCount} đạt</span>
                          {rec.warningCount > 0 && <span className="text-yellow-600">{rec.warningCount} cảnh báo</span>}
                          {rec.exceedCount > 0 && <span className="text-red-600">{rec.exceedCount} vượt</span>}
                        </div>
                      </div>
                      {isExp ? <ChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
                    </div>
                  </div>
                  {isExp && (
                    <div className="border-t border-border p-4 bg-muted/5">
                      <div className="space-y-2 mb-3">
                        {rec.parameters.map((param, i) => {
                          const pct = Math.min(100, Math.round((param.measuredValue / param.limitValue) * 100));
                          const bc = param.compliance === 'exceed' ? 'bg-red-500' : param.compliance === 'warning' ? 'bg-yellow-400' : 'bg-green-500';
                          return (
                            <div key={i} className={`p-2.5 rounded-lg border text-xs ${param.compliance === 'exceed' ? 'bg-red-50 border-red-200' : param.compliance === 'warning' ? 'bg-yellow-50 border-yellow-200' : 'bg-green-50/30 border-green-200'}`}>
                              <div className="flex items-center justify-between mb-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-foreground">{param.parameterName}</span>
                                  <CompBadge status={param.compliance} />
                                </div>
                                <span className="text-foreground"><strong>{param.measuredValue}</strong> / {param.limitValue} {param.unit}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                                  <div className={`h-1.5 rounded-full ${bc}`} style={{ width: `${pct}%` }} />
                                </div>
                                <span className="text-muted-foreground">{pct}%</span>
                              </div>
                              <p className="text-muted-foreground mt-0.5">{param.qcvnRef}</p>
                            </div>
                          );
                        })}
                      </div>
                      {rec.notes && <p className="text-xs text-foreground italic p-2 bg-blue-50 rounded-lg border border-blue-200">{rec.notes}</p>}
                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                        {rec.sampleId && <span>Mã mẫu: {rec.sampleId}</span>}
                        {rec.reportRef && <span>Báo cáo: {rec.reportRef}</span>}
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ══ LỊCH SỬ & XU HƯỚNG ══ */}
      {activeTab === 'trends' && (
        <div className="space-y-5">
          <div className="flex gap-2 flex-wrap">
            {(['air', 'water', 'noise'] as const).map(t => (
              <button key={t} onClick={() => setTrendPoint(t)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm transition-colors ${trendPoint === t ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}
              >
                <span>{POINT_TYPE_ICONS[t]}</span>{POINT_TYPE_LABELS[t]}
              </button>
            ))}
          </div>

          {trendPoint === 'air' && (
            <div className="space-y-5">
              <div className="p-3 bg-sky-50 border border-sky-200 rounded-xl text-xs text-sky-700 flex items-start gap-2">
                <Wind className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div>Xu hướng khí thải lò hơi theo quý – so sánh với <strong>QCVN 19:2009/BTNMT cột B</strong>.</div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <Card className="p-4">
                  <h4 className="text-foreground mb-1 text-sm flex items-center gap-2"><Wind className="w-4 h-4 text-sky-500" />SO₂ – Lò hơi số 1 (QT-KT-001)</h4>
                  <p className="text-xs text-muted-foreground mb-3">Giới hạn QCVN: 500 mg/Nm³</p>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={TREND_SO2} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 600]} tick={{ fontSize: 11 }} />
                      <Tooltip content={<CustomTooltip unit="mg/Nm³" limit={500} />} />
                      <ReferenceLine key="so2-limit" name="so2-limit" y={500} stroke="#ef4444" strokeDasharray="6 3" />
                      <ReferenceLine key="so2-warn" name="so2-warn" y={400} stroke="#f59e0b" strokeDasharray="4 2" />
                      <Line type="monotone" dataKey="value" name="SO₂" stroke="#0284c7" strokeWidth={2} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </Card>
                <Card className="p-4">
                  <h4 className="text-foreground mb-1 text-sm flex items-center gap-2"><Wind className="w-4 h-4 text-sky-500" />NOₓ – Lò hơi số 1 (QT-KT-001)</h4>
                  <p className="text-xs text-muted-foreground mb-3">Giới hạn QCVN: 850 mg/Nm³</p>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={TREND_NOx} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 1000]} tick={{ fontSize: 11 }} />
                      <Tooltip content={<CustomTooltip unit="mg/Nm³" limit={850} />} />
                      <ReferenceLine key="nox-limit" name="nox-limit" y={850} stroke="#ef4444" strokeDasharray="6 3" />
                      <Line type="monotone" dataKey="value" name="NOₓ" stroke="#7c3aed" strokeWidth={2} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </Card>
              </div>
            </div>
          )}

          {trendPoint === 'water' && (
            <div className="space-y-5">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700 flex items-start gap-2">
                <Waves className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div>Xu hướng nước thải đầu ra (QT-NT-001) theo tháng – <strong>QCVN 40:2011/BTNMT cột B</strong>.</div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <Card className="p-4">
                  <h4 className="text-foreground mb-1 text-sm flex items-center gap-2"><Waves className="w-4 h-4 text-blue-500" />COD – Nước thải đầu ra</h4>
                  <p className="text-xs text-muted-foreground mb-3">Giới hạn QCVN 40: 150 mg/L</p>
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={TREND_COD} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 180]} tick={{ fontSize: 11 }} />
                      <Tooltip content={<CustomTooltip unit="mg/L" limit={150} />} />
                      <ReferenceLine key="cod-limit" name="cod-limit" y={150} stroke="#ef4444" strokeDasharray="6 3" />
                      <Area type="monotone" dataKey="value" name="COD" stroke="#0369a1" fill="#bfdbfe" strokeWidth={2} dot={{ r: 4 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </Card>
                <Card className="p-4">
                  <h4 className="text-foreground mb-1 text-sm flex items-center gap-2"><Waves className="w-4 h-4 text-blue-500" />BOD₅ – Nước thải đầu ra</h4>
                  <p className="text-xs text-muted-foreground mb-3">Giới hạn QCVN 40: 50 mg/L</p>
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={TREND_BOD} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 60]} tick={{ fontSize: 11 }} />
                      <Tooltip content={<CustomTooltip unit="mg/L" limit={50} />} />
                      <ReferenceLine key="bod-limit" name="bod-limit" y={50} stroke="#ef4444" strokeDasharray="6 3" />
                      <Area type="monotone" dataKey="value" name="BOD₅" stroke="#0e7490" fill="#a5f3fc" strokeWidth={2} dot={{ r: 4 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </Card>
              </div>
            </div>
          )}

          {trendPoint === 'noise' && (
            <div className="space-y-5">
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div><strong>CẢNH BÁO LIÊN TỤC:</strong> Tiếng ồn khu SX (QT-TN-001) vượt QCVN 26:2010/BTNMT (70 dB(A)) trong 4 quý liên tiếp và có xu hướng tăng.</div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <Card className="p-4">
                  <h4 className="text-foreground mb-1 text-sm">🔊 Tiếng ồn Khu sản xuất (QT-TN-001)</h4>
                  <p className="text-xs text-red-600 mb-3">⚠️ Vượt ngưỡng liên tục – Giới hạn: 70 dB(A)</p>
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={TREND_NOISE_SX} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                      <YAxis domain={[60, 85]} tick={{ fontSize: 11 }} />
                      <Tooltip content={<CustomTooltip unit="dB(A)" limit={70} />} />
                      <ReferenceLine key="noise-trends-limit" name="noise-trends-limit" y={70} stroke="#ef4444" strokeDasharray="6 3" label={{ value: 'Giới hạn 70', position: 'right', fontSize: 10, fill: '#ef4444' }} />
                      <Area id="noise-trends" type="monotone" dataKey="value" name="Tiếng ồn Leq" stroke="#dc2626" fill="#fee2e2" strokeWidth={2} dot={{ r: 4 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </Card>
                <Card className="p-4">
                  <h4 className="text-foreground mb-3 text-sm">Đề xuất biện pháp kiểm soát tiếng ồn</h4>
                  <div className="space-y-2 text-xs">
                    {[
                      { priority: 'Khẩn cấp', action: 'Lắp đặt tấm cách âm quanh máy ép P-01 và P-02', deadline: '2026-05-15', status: 'Đang triển khai' },
                      { priority: 'Cao', action: 'Yêu cầu công nhân đeo nút tai (PPE) tại khu vực SX', deadline: '2026-04-30', status: 'Đã thực hiện' },
                      { priority: 'Cao', action: 'Kiểm tra bảo trì định kỳ máy móc giảm thiểu rung ồn', deadline: '2026-05-10', status: 'Kế hoạch' },
                      { priority: 'Trung bình', action: 'Xây dựng phòng điều khiển cách ly tiếng ồn', deadline: '2026-07-01', status: 'Kế hoạch' },
                    ].map((item, i) => (
                      <div key={i} className="flex items-start gap-2 p-2 rounded-lg border border-border">
                        <span className={`px-1.5 py-0.5 rounded flex-shrink-0 ${item.priority === 'Khẩn cấp' ? 'bg-red-100 text-red-700' : item.priority === 'Cao' ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'}`}>{item.priority}</span>
                        <div className="flex-1"><p className="text-foreground">{item.action}</p><p className="text-muted-foreground">Deadline: {item.deadline}</p></div>
                        <span className={`text-xs flex-shrink-0 ${item.status === 'Đã thực hiện' ? 'text-green-600' : item.status === 'Đang triển khai' ? 'text-blue-600' : 'text-muted-foreground'}`}>{item.status}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ══ KẾ HOẠCH ══ */}
      {activeTab === 'schedule' && (
        <div className="space-y-4">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700 flex items-start gap-2">
            <Zap className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500" />
            <div>Lịch kế hoạch tự động theo tần suất thực hiện, liên kết với yêu cầu giấy phép môi trường. Hệ thống gửi nhắc nhở trước 30 ngày.</div>
          </div>

          {MONITORING_SCHEDULE.filter(s => s.status === 'overdue').length > 0 && (
            <div>
              <p className="text-xs text-red-600 mb-2 flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /><strong>Đã quá hạn – Cần thực hiện ngay:</strong></p>
              {MONITORING_SCHEDULE.filter(s => s.status === 'overdue').map(s => (
                <Card key={s.id} className="p-4 border-red-300 bg-red-50/20 mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl flex-shrink-0">{POINT_TYPE_ICONS[s.pointType]}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-mono text-sm text-foreground">{s.pointCode}</span>
                        <span className="px-2 py-0.5 rounded text-xs bg-red-100 text-red-700 border border-red-200">⚠️ Quá hạn</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{s.pointName}</p>
                      <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                        <span className="text-red-600">KH: <strong>{formatDate(s.scheduledDate)}</strong></span>
                        <span>{s.assignedTo} · {s.frequencyLabel}</span>
                      </div>
                      {s.notes && <p className="text-xs text-orange-600 mt-1">{s.notes}</p>}
                    </div>
                    <Button size="sm" className="gap-1 flex-shrink-0 bg-red-600 hover:bg-red-700" onClick={() => setShowEntry(true)}>
                      <Plus className="w-3 h-3" />Nhập ngay
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}

          <p className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="w-3.5 h-3.5" /><strong>Kế hoạch sắp tới:</strong></p>
          <div className="space-y-2">
            {MONITORING_SCHEDULE.filter(s => s.status === 'upcoming').map(s => {
              const daysUntil = Math.floor((new Date(s.scheduledDate).getTime() - new Date('2026-04-24').getTime()) / 86400000);
              return (
                <Card key={s.id} className={`p-4 ${daysUntil <= 30 ? 'border-orange-200' : ''}`}>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl flex-shrink-0">{POINT_TYPE_ICONS[s.pointType]}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <span className="font-mono text-sm text-foreground">{s.pointCode}</span>
                        <span className={`px-1.5 py-0.5 rounded border text-xs ${POINT_TYPE_COLORS[s.pointType]}`}>{POINT_TYPE_LABELS[s.pointType]}</span>
                        {daysUntil <= 30 && <span className="px-1.5 py-0.5 rounded text-xs bg-orange-100 text-orange-700">Còn {daysUntil} ngày</span>}
                      </div>
                      <p className="text-xs text-muted-foreground">{s.pointName}</p>
                      <div className="flex flex-wrap gap-3 mt-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-0.5"><CalendarDays className="w-3 h-3 text-primary" />Dự kiến: <strong className="text-foreground">{formatDate(s.scheduledDate)}</strong></span>
                        <span>{s.assignedTo} · {s.responsibleUnit}</span>
                        <span>{s.frequencyLabel}</span>
                        {s.permitRef && <span className="flex items-center gap-0.5"><FileText className="w-3 h-3 text-primary" />{s.permitRef}</span>}
                      </div>
                      {s.notes && <p className="text-xs text-blue-600 mt-1 flex items-center gap-1"><Info className="w-3 h-3" />{s.notes}</p>}
                    </div>
                    <Button size="sm" variant="outline" className="gap-1 flex-shrink-0 h-7 text-xs"><Bell className="w-3 h-3" />Nhắc</Button>
                  </div>
                </Card>
              );
            })}
          </div>

          <h4 className="text-foreground flex items-center gap-2 mt-4"><FileText className="w-4 h-4 text-primary" />Giấy phép môi trường liên quan</h4>
          {ENV_PERMITS.map(p => {
            const dl = Math.floor((new Date(p.expiryDate).getTime() - new Date('2026-04-24').getTime()) / 86400000);
            return (
              <Card key={p.id} className={`p-4 ${dl <= 180 ? 'border-yellow-300 bg-yellow-50' : ''}`}>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0"><FileText className="w-5 h-5 text-primary" /></div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm text-foreground">{p.permitNumber}</span>
                      {dl <= 180 && <span className="px-2 py-0.5 rounded text-xs bg-yellow-100 text-yellow-700">Còn {dl} ngày</span>}
                    </div>
                    <p className="text-xs text-muted-foreground">{p.permitType} · {p.issuedBy}</p>
                    <p className="text-xs text-muted-foreground">HH: {formatDate(p.expiryDate)}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {p.linkedPointIds.map(pid => {
                        const pt = MONITORING_POINTS.find(m => m.id === pid);
                        return pt ? <span key={pid} className={`px-1.5 py-0.5 rounded border text-xs ${POINT_TYPE_COLORS[pt.type]}`}>{pt.code}</span> : null;
                      })}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* ══ BÁO CÁO TUÂN THỦ ══ */}
      {activeTab === 'compliance' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="p-4"><div className="flex items-center gap-2 mb-1"><CheckCircle2 className="w-5 h-5 text-green-500" /><span className="text-xs text-muted-foreground">Đạt QCVN</span></div><p className="text-2xl text-green-600">{MONITORING_POINTS.filter(p => p.complianceStatus === 'pass').length}</p><p className="text-xs text-muted-foreground">/{MONITORING_POINTS.length} điểm</p></Card>
            <Card className="p-4 border-yellow-200"><div className="flex items-center gap-2 mb-1"><TriangleAlert className="w-5 h-5 text-yellow-500" /><span className="text-xs text-muted-foreground">Cảnh báo</span></div><p className="text-2xl text-yellow-600">{MONITORING_POINTS.filter(p => p.complianceStatus === 'warning').length}</p><p className="text-xs text-muted-foreground">Tiệm cận giới hạn</p></Card>
            <Card className="p-4 border-red-200"><div className="flex items-center gap-2 mb-1"><XCircle className="w-5 h-5 text-red-500" /><span className="text-xs text-muted-foreground">Vượt ngưỡng</span></div><p className="text-2xl text-red-600">{MONITORING_POINTS.filter(p => p.complianceStatus === 'exceed').length}</p><p className="text-xs text-muted-foreground">Cần xử lý khẩn</p></Card>
            <Card className="p-4"><div className="flex items-center gap-2 mb-1"><FileText className="w-5 h-5 text-primary" /><span className="text-xs text-muted-foreground">Bản ghi QT</span></div><p className="text-2xl text-foreground">{MONITORING_RECORDS.length}</p><p className="text-xs text-muted-foreground">Tổng số kết quả</p></Card>
          </div>

          <Card className="p-5">
            <h4 className="text-foreground mb-4 flex items-center gap-2"><ClipboardCheck className="w-4 h-4 text-primary" />Ma trận Tuân thủ – Kết quả quan trắc mới nhất</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-3 text-muted-foreground w-12">Loại</th>
                    <th className="text-left py-2 px-3 text-muted-foreground">Mã điểm / Tên điểm</th>
                    <th className="text-left py-2 px-3 text-muted-foreground">QCVN áp dụng</th>
                    <th className="text-center py-2 px-3 text-muted-foreground">Ngày QT</th>
                    <th className="text-center py-2 px-3 text-muted-foreground">Kết quả</th>
                    <th className="text-center py-2 px-3 text-muted-foreground">Số lần QT</th>
                    <th className="text-center py-2 px-3 text-muted-foreground">Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {pointComplianceSummary.map(({ pt, latest, totalRecords, exceedCount }) => (
                    <tr key={pt.id} className={`border-b border-border/50 ${pt.complianceStatus === 'exceed' ? 'bg-red-50/30' : pt.complianceStatus === 'warning' ? 'bg-yellow-50/30' : ''}`}>
                      <td className="py-2.5 px-3 text-center text-lg">{POINT_TYPE_ICONS[pt.type]}</td>
                      <td className="py-2.5 px-3"><p className="text-foreground font-mono">{pt.code}</p><p className="text-muted-foreground text-xs truncate max-w-48">{pt.name}</p></td>
                      <td className="py-2.5 px-3 text-muted-foreground">{pt.qcvnRef}</td>
                      <td className="py-2.5 px-3 text-center">{pt.lastMeasDate ? formatDate(pt.lastMeasDate) : '—'}</td>
                      <td className="py-2.5 px-3 text-center">
                        {latest ? (
                          <span className="flex items-center justify-center gap-1">
                            <span className="text-green-600">{latest.passCount}✓</span>
                            {latest.warningCount > 0 && <span className="text-yellow-600">{latest.warningCount}⚠</span>}
                            {latest.exceedCount > 0 && <span className="text-red-600">{latest.exceedCount}✗</span>}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-center">{totalRecords} lần {exceedCount > 0 && <span className="text-red-500">({exceedCount} vượt)</span>}</td>
                      <td className="py-2.5 px-3 text-center"><CompBadge status={pt.complianceStatus} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {exceedPoints.length > 0 && (
            <Card className="p-5 border-red-300">
              <h4 className="text-foreground mb-4 flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-red-500" />Chi tiết thông số vượt ngưỡng QCVN</h4>
              <div className="space-y-3">
                {MONITORING_RECORDS.filter(r => r.overallCompliance === 'exceed').map(rec => (
                  <div key={rec.id} className="p-3 rounded-lg border border-red-200 bg-red-50/20">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg">{POINT_TYPE_ICONS[rec.pointType]}</span>
                      <span className="text-sm text-foreground">{rec.pointCode}</span>
                      <span className="text-xs text-muted-foreground">{formatDate(rec.measuredDate)}</span>
                      <CompBadge status="exceed" />
                    </div>
                    {rec.parameters.filter(p => p.compliance === 'exceed').map((p, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs mb-1">
                        <span className="text-red-600"><XCircle className="w-3 h-3 inline mr-0.5" />{p.parameterName}:</span>
                        <span className="text-red-700"><strong>{p.measuredValue}</strong> {p.unit} ≥ giới hạn {p.limitValue} {p.unit}</span>
                        <span className="text-red-500">({Math.round((p.measuredValue / p.limitValue) * 100)}%)</span>
                      </div>
                    ))}
                    {rec.notes && <p className="text-xs text-orange-700 mt-2 p-2 bg-orange-50 rounded border border-orange-200">{rec.notes}</p>}
                    <div className="mt-2 flex gap-2">
                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-red-300 text-red-600"><FileText className="w-3 h-3" />Lập CAPA</Button>
                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1"><Bell className="w-3 h-3" />Gửi báo cáo Sở TNMT</Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <Card className="p-5">
            <h4 className="text-foreground mb-3 flex items-center gap-2"><FileText className="w-4 h-4 text-primary" />Xuất báo cáo tuân thủ</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              {[
                { label: 'Báo cáo Quan trắc Quý II/2026', sub: 'Tổng hợp kết quả theo GPMT' },
                { label: 'Báo cáo Môi trường năm 2026', sub: 'Theo Nghị định 08/2022/NĐ-CP' },
                { label: 'Kế hoạch Bảo vệ Môi trường', sub: 'Lịch quan trắc 2026-2027' },
              ].map((r, i) => (
                <div key={i} className="p-3 rounded-lg border border-border hover:border-primary/40 transition-colors cursor-pointer">
                  <p className="text-foreground">{r.label}</p>
                  <p className="text-muted-foreground mt-0.5">{r.sub}</p>
                  <Button size="sm" variant="outline" className="mt-2 h-7 text-xs gap-1 w-full"><FileText className="w-3 h-3" />Xuất PDF</Button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ══ PHÍ KHÍ THẢI ══ */}
      {activeTab === 'fee' && (
        <EnvFeeDeclaration />
      )}
    </div>
  );
}
