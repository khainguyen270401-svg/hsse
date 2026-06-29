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
  Wrench, Cog, Lock, Eye, AlertOctagon, Settings,
  CalendarPlus, FileBarChart, ClipboardList, Save,
  Video, Download, Printer, X,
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
  // Task 1: Reports
  WWTP_STATION_REPORTS, REPORT_STATUS_LABELS, REPORT_STATUS_COLORS, ReportPeriod, ReportStatus, WWTPStationReport,
  // Task 2: Operation/Incidents
  WWTP_INCIDENTS, INCIDENT_STATUS_LABELS, INCIDENT_STATUS_COLORS, SEVERITY_LABELS, SEVERITY_COLORS,
  INCIDENT_CATEGORY_LABELS, IncidentSeverity, IncidentCategory, IncidentStatus, WWTPIncident, CorrectiveAction,
  // Task 3: Equipment
  WWTP_EQUIPMENT, EQUIPMENT_TYPE_LABELS, EQUIPMENT_STATUS_LABELS, EQUIPMENT_STATUS_COLORS, EquipmentStatus, WWTPEquipment,
  // Task 4: Seals
  SEALS, SEAL_STATUS_LABELS, SEAL_STATUS_COLORS, SEAL_LOCATION_LABELS, SealStatus, Seal,
  // Task 5: Emission
  EMISSION_EVENTS, EmissionEvent, EmissionEventType, EmissionSeverity, EmissionStatus,
} from './EnvMonitoringTypes';
import { EnvFeeDeclaration } from './EnvFeeDeclaration';

type DashTab = 'overview' | 'points' | 'entry' | 'trends' | 'schedule' | 'compliance' | 'fee' | 'reports' | 'operation' | 'equipment' | 'seals' | 'emission';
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
    { key: 'compliance', label: 'Tuân thủ', icon: ClipboardCheck },
    { key: 'fee', label: 'Phí Khí thải', icon: Receipt },
    { key: 'reports', label: 'BC QTTĐ', icon: FileBarChart },
    { key: 'operation', label: 'Vận hành', icon: Settings },
    { key: 'equipment', label: 'Thiết bị', icon: Cog },
    { key: 'seals', label: 'Tem niêm phong', icon: ShieldCheck },
    { key: 'emission', label: 'Khói/Bụi', icon: Wind },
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

      {/* ══ TASK 1: BÁO CÁO QUẢN LÝ TRẠM QTTĐ ══ */}
      {activeTab === 'reports' && (
        <WWTPReportsSection />
      )}

      {/* ══ TASK 2: VẬN HÀNH, BẢO TRÌ, KHẮC PHỤC SỰ CỐ ══ */}
      {activeTab === 'operation' && (
        <WWTOperationSection />
      )}

      {/* ══ TASK 3: QUẢN LÝ THAY THẾ THIẾT BỊ ══ */}
      {activeTab === 'equipment' && (
        <EquipmentSection />
      )}

      {/* ══ TASK 4: QUẢN LÝ TEM NIÊM PHONG ══ */}
      {activeTab === 'seals' && (
        <SealSection />
      )}

      {/* ══ TASK 5: GIÁM SÁT PHÁT TÁN KHÓI BỤI ══ */}
      {activeTab === 'emission' && (
        <EmissionMonitoringSection />
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// TASK 1: WWTP REPORTS SECTION
// Báo cáo công tác Quản lý trạm QTTĐ
// ═══════════════════════════════════════════════════════════════════════════════

function WWTPReportsSection() {
  const [filterPeriod, setFilterPeriod] = useState<ReportPeriod | ''>('');
  const [filterStatus, setFilterStatus] = useState<ReportStatus | ''>('');
  const [filterStation, setFilterStation] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedReport, setSelectedReport] = useState<WWTPStationReport | null>(null);

  const filteredReports = useMemo(() => WWTP_STATION_REPORTS.filter(r => {
    if (filterPeriod && r.period !== filterPeriod) return false;
    if (filterStatus && r.status !== filterStatus) return false;
    if (filterStation && !r.stationName.toLowerCase().includes(filterStation.toLowerCase())) return false;
    return true;
  }).sort((a, b) => b.generatedDate.localeCompare(a.generatedDate)), [filterPeriod, filterStatus, filterStation]);

  const stats = useMemo(() => ({
    total: WWTP_STATION_REPORTS.length,
    draft: WWTP_STATION_REPORTS.filter(r => r.status === 'draft').length,
    submitted: WWTP_STATION_REPORTS.filter(r => r.status === 'submitted').length,
    approved: WWTP_STATION_REPORTS.filter(r => r.status === 'approved').length,
  }), []);

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={FileText} label="Tổng báo cáo" value={stats.total} color="bg-primary/10 text-primary" />
        <StatCard icon={PenLine} label="Nháp" value={stats.draft} color="bg-gray-100 text-gray-600" />
        <StatCard icon={Clock} label="Đã trình" value={stats.submitted} color="bg-blue-100 text-blue-600" />
        <StatCard icon={CheckCircle2} label="Đã duyệt" value={stats.approved} color="bg-green-100 text-green-600" />
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap gap-3 items-end">
          <Field label="Loại báo cáo">
            <Sel value={filterPeriod} onChange={v => setFilterPeriod(v as ReportPeriod | '')}>
              <option value="">Tất cả</option>
              <option value="monthly">Tháng</option>
              <option value="quarterly">Quý</option>
              <option value="yearly">Năm</option>
            </Sel>
          </Field>
          <Field label="Trạng thái">
            <Sel value={filterStatus} onChange={v => setFilterStatus(v as ReportStatus | '')}>
              <option value="">Tất cả</option>
              <option value="draft">Nháp</option>
              <option value="submitted">Đã trình</option>
              <option value="approved">Đã duyệt</option>
            </Sel>
          </Field>
          <Field label="Tìm trạm">
            <Input placeholder="Tên trạm..." value={filterStation} onChange={e => setFilterStation(e.target.value)} className="w-48" />
          </Field>
          <Button onClick={() => setShowForm(true)} className="gap-2"><Plus className="w-4 h-4" />Tạo báo cáo</Button>
        </div>
      </Card>

      {/* Report List */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b">
              <tr>
                <th className="text-left p-3 font-medium">Mã báo cáo</th>
                <th className="text-left p-3 font-medium">Kỳ báo cáo</th>
                <th className="text-left p-3 font-medium">Trạm</th>
                <th className="text-left p-3 font-medium">Ngày lập</th>
                <th className="text-left p-3 font-medium">Người lập</th>
                <th className="text-left p-3 font-medium">Tuân thủ</th>
                <th className="text-left p-3 font-medium">Trạng thái</th>
                <th className="text-left p-3 font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.map(report => {
                const point = MONITORING_POINTS.find(p => p.id === report.stationId);
                return (
                  <tr key={report.id} className="border-b hover:bg-muted/20">
                    <td className="p-3 font-medium">{report.reportCode}</td>
                    <td className="p-3">
                      <span className="text-xs px-2 py-1 rounded border bg-muted/50">{report.periodLabel}</span>
                    </td>
                    <td className="p-3 max-w-xs">
                      <div className="truncate" title={report.stationName}>{report.stationName}</div>
                    </td>
                    <td className="p-3">{formatDate(report.generatedDate)}</td>
                    <td className="p-3">{report.generatedBy}</td>
                    <td className="p-3">
                      <div className="flex gap-2 text-xs">
                        <span className="text-green-600">{report.summary.passCount} đạt</span>
                        {report.summary.warningCount > 0 && <span className="text-yellow-600">{report.summary.warningCount} CB</span>}
                        {report.summary.exceedCount > 0 && <span className="text-red-600">{report.summary.exceedCount} vượt</span>}
                      </div>
                    </td>
                    <td className="p-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${REPORT_STATUS_COLORS[report.status]}`}>
                        {REPORT_STATUS_LABELS[report.status]}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => setSelectedReport(report)}>
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                        {report.status === 'draft' && (
                          <Button size="sm" variant="outline" className="h-7 px-2 text-xs">Trình duyệt</Button>
                        )}
                        {report.status === 'submitted' && (
                          <Button size="sm" variant="outline" className="h-7 px-2 text-xs">Duyệt</Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredReports.length === 0 && (
                <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">Không có báo cáo nào</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Report Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelectedReport(null)}>
          <div className="bg-background rounded-xl max-w-3xl w-full max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="sticky top-0 bg-background border-b p-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold">{selectedReport.reportCode}</h3>
                <p className="text-sm text-muted-foreground">{selectedReport.periodLabel} – {selectedReport.stationName}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSelectedReport(null)}>Đóng</Button>
            </div>
            <div className="p-5 space-y-5">
              {/* Header Info */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <p className="text-muted-foreground">Ngày lập</p>
                  <p className="font-medium">{formatDate(selectedReport.generatedDate)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">Người lập</p>
                  <p className="font-medium">{selectedReport.generatedBy}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">Trạng thái</p>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${REPORT_STATUS_COLORS[selectedReport.status]}`}>
                    {REPORT_STATUS_LABELS[selectedReport.status]}
                  </span>
                </div>
                {selectedReport.approvedBy && (
                  <div className="space-y-1">
                    <p className="text-muted-foreground">Người duyệt</p>
                    <p className="font-medium">{selectedReport.approvedBy} – {formatDate(selectedReport.approvedDate!)}</p>
                  </div>
                )}
              </div>

              {/* Summary */}
              <div>
                <SecHead icon={BarChart3} title="Tổng hợp kết quả" />
                <div className="grid grid-cols-4 gap-3 mb-4">
                  <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-center">
                    <p className="text-2xl font-bold text-green-700">{selectedReport.summary.passCount}</p>
                    <p className="text-xs text-green-600">Đạt QCVN</p>
                  </div>
                  <div className="p-3 rounded-lg bg-yellow-50 border border-yellow-200 text-center">
                    <p className="text-2xl font-bold text-yellow-700">{selectedReport.summary.warningCount}</p>
                    <p className="text-xs text-yellow-600">Cảnh báo</p>
                  </div>
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-center">
                    <p className="text-2xl font-bold text-red-700">{selectedReport.summary.exceedCount}</p>
                    <p className="text-xs text-red-600">Vượt ngưỡng</p>
                  </div>
                  <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-center">
                    <p className="text-2xl font-bold text-blue-700">{selectedReport.summary.complianceRate}%</p>
                    <p className="text-xs text-blue-600">Tỷ lệ tuân thủ</p>
                  </div>
                </div>
              </div>

              {/* Parameter Summary */}
              <div>
                <SecHead icon={Activity} title="Tổng hợp theo thông số" />
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 border-b">
                    <tr>
                      <th className="text-left p-2">Thông số</th>
                      <th className="text-center p-2">Min</th>
                      <th className="text-center p-2">Max</th>
                      <th className="text-center p-2">Trung bình</th>
                      <th className="text-center p-2">QCVN</th>
                      <th className="text-center p-2">Đạt</th>
                      <th className="text-center p-2">Vượt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedReport.parameterSummary.map(p => (
                      <tr key={p.parameterId} className="border-b">
                        <td className="p-2 font-medium">{p.parameterName} ({p.unit})</td>
                        <td className="p-2 text-center">{p.min}</td>
                        <td className="p-2 text-center">{p.max}</td>
                        <td className="p-2 text-center font-medium">{p.avg}</td>
                        <td className="p-2 text-center text-muted-foreground">{p.limitValue}</td>
                        <td className="p-2 text-center text-green-600">{p.passCount}</td>
                        <td className="p-2 text-center text-red-600">{p.exceedCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Notes */}
              {selectedReport.notes && (
                <div>
                  <SecHead icon={Info} title="Ghi chú" />
                  <p className="text-sm p-3 bg-muted/30 rounded-lg">{selectedReport.notes}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 justify-end pt-4 border-t">
                <Button variant="outline" className="gap-2"><FileText className="w-4 h-4" />Xuất PDF</Button>
                {selectedReport.status === 'draft' && <Button className="gap-2"><Send className="w-4 h-4" />Trình duyệt</Button>}
                {selectedReport.status === 'submitted' && <Button className="gap-2"><CheckCircle2 className="w-4 h-4" />Duyệt báo cáo</Button>}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Report Form Modal */}
      {showForm && <CreateReportForm onClose={() => setShowForm(false)} />}
    </div>
  );
}

function CreateReportForm({ onClose }: { onClose: () => void }) {
  const [period, setPeriod] = useState<ReportPeriod>('monthly');
  const [stationId, setStationId] = useState('');
  const [reportMonth, setReportMonth] = useState('2026-05');
  const [reportQuarter, setReportQuarter] = useState('2');
  const [reportYear, setReportYear] = useState('2026');

  const station = MONITORING_POINTS.find(p => p.id === stationId);
  const periodLabel = period === 'monthly' ? `${reportMonth}` : period === 'quarterly' ? `Quý ${reportQuarter}/${reportYear}` : `Năm ${reportYear}`;

  const handleCreate = () => {
    alert(`Tạo báo cáo: ${periodLabel} cho ${station?.name || 'trạm đã chọn'}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-background rounded-xl max-w-lg w-full">
        <div className="border-b p-4 flex items-center justify-between">
          <h3 className="font-semibold">Tạo báo cáo QTTĐ</h3>
          <Button variant="ghost" size="sm" onClick={onClose}>Đóng</Button>
        </div>
        <div className="p-5 space-y-4">
          <Field label="Loại báo cáo" required>
            <Sel value={period} onChange={v => setPeriod(v as ReportPeriod)}>
              <option value="monthly">Báo cáo tháng</option>
              <option value="quarterly">Báo cáo quý</option>
              <option value="yearly">Báo cáo năm</option>
            </Sel>
          </Field>

          {period === 'monthly' && (
            <Field label="Tháng/Năm" required>
              <Input type="month" value={reportMonth} onChange={e => setReportMonth(e.target.value)} />
            </Field>
          )}
          {period === 'quarterly' && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Quý" required>
                <Sel value={reportQuarter} onChange={v => setReportQuarter(v)}>
                  <option value="1">Quý 1</option>
                  <option value="2">Quý 2</option>
                  <option value="3">Quý 3</option>
                  <option value="4">Quý 4</option>
                </Sel>
              </Field>
              <Field label="Năm" required>
                <Input type="number" value={reportYear} onChange={e => setReportYear(e.target.value)} />
              </Field>
            </div>
          )}
          {period === 'yearly' && (
            <Field label="Năm" required>
              <Input type="number" value={reportYear} onChange={e => setReportYear(e.target.value)} />
            </Field>
          )}

          <Field label="Trạm quan trắc" required>
            <Sel value={stationId} onChange={v => setStationId(v)}>
              <option value="">-- Chọn trạm --</option>
              {MONITORING_POINTS.map(p => (
                <option key={p.id} value={p.id}>{p.code} – {p.name}</option>
              ))}
            </Sel>
          </Field>

          {station && (
            <div className="p-3 rounded-lg bg-muted/30 text-sm space-y-1">
              <p><strong>Loại:</strong> {POINT_TYPE_LABELS[station.type]}</p>
              <p><strong>Thông số:</strong> {station.parameters.map(pid => getParam(pid)?.nameVi || pid).join(', ')}</p>
              <p><strong>GP tham chiếu:</strong> {station.permitNumber || '—'}</p>
            </div>
          )}
        </div>
        <div className="border-t p-4 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Hủy</Button>
          <Button onClick={handleCreate} disabled={!stationId}>Tạo báo cáo</Button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// TASK 2: WWTP OPERATION SECTION
// Quản lý vận hành, bảo trì, khắc phục sự cố
// ═══════════════════════════════════════════════════════════════════════════════

type OpSubTab = 'incidents' | 'maintenance' | 'logbook';

function WWTOperationSection() {
  const [subTab, setSubTab] = useState<OpSubTab>('incidents');
  const [filterSeverity, setFilterSeverity] = useState<IncidentSeverity | ''>('');
  const [filterStatus, setFilterStatus] = useState<IncidentStatus | ''>('');
  const [selectedIncident, setSelectedIncident] = useState<WWTPIncident | null>(null);
  const [showNewIncident, setShowNewIncident] = useState(false);

  const filteredIncidents = useMemo(() => WWTP_INCIDENTS.filter(i => {
    if (filterSeverity && i.severity !== filterSeverity) return false;
    if (filterStatus && i.status !== filterStatus) return false;
    return true;
  }).sort((a, b) => b.reportedDate.localeCompare(a.reportedDate)), [filterSeverity, filterStatus]);

  const stats = useMemo(() => ({
    total: WWTP_INCIDENTS.length,
    active: WWTP_INCIDENTS.filter(i => ['reported', 'classified', 'planned'].includes(i.status)).length,
    completed: WWTP_INCIDENTS.filter(i => i.status === 'completed').length,
    archived: WWTP_INCIDENTS.filter(i => i.status === 'archived').length,
  }), []);

  const incidentSteps: IncidentStatus[] = ['reported', 'classified', 'planned', 'completed', 'archived'];

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={AlertOctagon} label="Tổng sự cố" value={stats.total} color="bg-primary/10 text-primary" />
        <StatCard icon={Wrench} label="Đang xử lý" value={stats.active} color="bg-orange-100 text-orange-600" />
        <StatCard icon={CheckCircle2} label="Đã hoàn thành" value={stats.completed} color="bg-green-100 text-green-600" />
        <StatCard icon={FileCheck2} label="Đã lưu hồ sơ" value={stats.archived} color="bg-purple-100 text-purple-600" />
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-2 border-b pb-0">
        {([
          { key: 'incidents' as OpSubTab, label: 'Sự cố', icon: AlertOctagon },
          { key: 'maintenance' as OpSubTab, label: 'Bảo trì định kỳ', icon: Wrench },
          { key: 'logbook' as OpSubTab, label: 'Nhật ký vận hành', icon: ClipboardList },
        ]).map(tab => (
          <button key={tab.key} onClick={() => setSubTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm border-b-2 -mb-px transition-colors ${subTab === tab.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            <tab.icon className="w-4 h-4" />{tab.label}
          </button>
        ))}
      </div>

      {subTab === 'incidents' && (
        <div className="space-y-4">
          {/* Filters & Actions */}
          <Card className="p-4">
            <div className="flex flex-wrap gap-3 items-end">
              <Field label="Mức độ">
                <Sel value={filterSeverity} onChange={v => setFilterSeverity(v as IncidentSeverity | '')}>
                  <option value="">Tất cả</option>
                  <option value="critical">Nghiêm trọng</option>
                  <option value="major">Lớn</option>
                  <option value="minor">Nhỏ</option>
                </Sel>
              </Field>
              <Field label="Trạng thái">
                <Sel value={filterStatus} onChange={v => setFilterStatus(v as IncidentStatus | '')}>
                  <option value="">Tất cả</option>
                  <option value="reported">Đã ghi nhận</option>
                  <option value="classified">Đã phân loại</option>
                  <option value="planned">Đã có BP</option>
                  <option value="completed">Hoàn thành</option>
                  <option value="archived">Lưu hồ sơ</option>
                </Sel>
              </Field>
              <Button onClick={() => setShowNewIncident(true)} className="gap-2"><Plus className="w-4 h-4" />Ghi nhận sự cố</Button>
            </div>
          </Card>

          {/* Incident List */}
          <div className="space-y-3">
            {filteredIncidents.map(incident => (
              <Card key={incident.id} className="p-4 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedIncident(incident)}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${SEVERITY_COLORS[incident.severity]}`}>
                        {SEVERITY_LABELS[incident.severity]}
                      </span>
                      <span className="text-xs text-muted-foreground font-mono">{incident.incidentCode}</span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${INCIDENT_STATUS_COLORS[incident.status]}`}>
                        {INCIDENT_STATUS_LABELS[incident.status]}
                      </span>
                    </div>
                    <h4 className="font-medium text-sm">{incident.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{incident.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <span>{formatDate(incident.reportedDate)} {incident.reportedTime}</span>
                      <span>{incident.reportedBy}</span>
                      <span>{INCIDENT_CATEGORY_LABELS[incident.category]}</span>
                    </div>
                  </div>
                </div>

                {/* Workflow Steps Indicator */}
                <div className="mt-4">
                  <div className="flex items-center gap-1">
                    {incidentSteps.map((step, idx) => {
                      const isActive = incidentSteps.indexOf(incident.status) >= idx;
                      const isCurrent = incident.status === step;
                      return (
                        <div key={step} className="flex items-center">
                          <div className={`flex flex-col items-center ${isActive ? '' : 'opacity-40'}`}>
                            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium ${isCurrent ? 'bg-primary text-primary-foreground' : isActive ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'}`}>
                              {idx + 1}
                            </div>
                            <span className="text-[10px] mt-0.5 text-center max-w-[60px] leading-tight">{INCIDENT_STATUS_LABELS[step]}</span>
                          </div>
                          {idx < incidentSteps.length - 1 && (
                            <div className={`h-0.5 flex-1 min-w-4 ${isActive ? 'bg-primary/30' : 'bg-muted'}`} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Corrective Actions Summary */}
                {incident.correctiveActions.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {incident.correctiveActions.map(ca => (
                      <span key={ca.id} className={`text-xs px-2 py-1 rounded border ${
                        ca.status === 'completed' ? 'bg-green-50 text-green-700 border-green-200' :
                        ca.status === 'in_progress' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                        'bg-gray-50 text-gray-600 border-gray-200'
                      }`}>
                        {ca.status === 'completed' && <CheckCircle2 className="w-3 h-3 inline mr-1" />}
                        {ca.status === 'in_progress' && <Clock className="w-3 h-3 inline mr-1" />}
                        {ca.description.slice(0, 40)}{ca.description.length > 40 ? '...' : ''}
                      </span>
                    ))}
                  </div>
                )}
              </Card>
            ))}
            {filteredIncidents.length === 0 && (
              <Card className="p-8 text-center text-muted-foreground">
                <AlertOctagon className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p>Không có sự cố nào</p>
              </Card>
            )}
          </div>
        </div>
      )}

      {subTab === 'maintenance' && (
        <Card className="p-6 text-center text-muted-foreground">
          <Wrench className="w-10 h-10 mx-auto mb-2 opacity-50" />
          <p>Lịch bảo trì định kỳ cho các thiết bị XLNT</p>
          <p className="text-xs mt-1">Liên kết với module Thiết bị (tab Thiết bị)</p>
        </Card>
      )}

      {subTab === 'logbook' && (
        <Card className="p-6 text-center text-muted-foreground">
          <ClipboardList className="w-10 h-10 mx-auto mb-2 opacity-50" />
          <p>Nhật ký vận hành XLNT hàng ngày</p>
          <p className="text-xs mt-1">Ghi chép các thông số: lưu lượng, pH, DO, bùn活性...</p>
        </Card>
      )}

      {/* Incident Detail Modal */}
      {selectedIncident && (
        <IncidentDetailModal incident={selectedIncident} onClose={() => setSelectedIncident(null)} />
      )}

      {/* New Incident Modal */}
      {showNewIncident && <NewIncidentForm onClose={() => setShowNewIncident(false)} />}
    </div>
  );
}

function IncidentDetailModal({ incident, onClose }: { incident: WWTPIncident; onClose: () => void }) {
  const [currentStep, setCurrentStep] = useState<IncidentStatus>(incident.status);
  const [activeTab, setActiveTab] = useState<'info' | 'actions' | 'history'>('info');

  const steps: IncidentStatus[] = ['reported', 'classified', 'planned', 'completed', 'archived'];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-background rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="border-b p-4 flex items-center justify-between flex-shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold">{incident.incidentCode}</h3>
              <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${INCIDENT_STATUS_COLORS[currentStep]}`}>
                {INCIDENT_STATUS_LABELS[currentStep]}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{incident.title}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>Đóng</Button>
        </div>

        {/* Workflow Steps */}
        <div className="border-b px-4 py-3 bg-muted/20">
          <div className="flex items-center gap-1 max-w-2xl mx-auto">
            {steps.map((step, idx) => {
              const stepIdx = steps.indexOf(currentStep);
              const isDone = idx < stepIdx;
              const isActive = idx === stepIdx;
              return (
                <div key={step} className="flex items-center flex-1">
                  <button onClick={() => setCurrentStep(step)} disabled={idx > stepIdx}
                    className={`flex flex-col items-center flex-1 ${isActive ? '' : isDone ? 'opacity-70' : 'opacity-40'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-1 ${
                      isActive ? 'bg-primary text-primary-foreground' :
                      isDone ? 'bg-green-500 text-white' : 'bg-muted text-muted-foreground'
                    }`}>
                      {isDone ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                    </div>
                    <span className="text-[10px] text-center leading-tight">{INCIDENT_STATUS_LABELS[step]}</span>
                  </button>
                  {idx < steps.length - 1 && (
                    <div className={`h-0.5 flex-1 mx-1 ${isDone ? 'bg-green-400' : 'bg-muted'}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Tabs */}
          <div className="flex border-b px-4">
            {(['info', 'actions', 'history'] as const).map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-sm border-b-2 ${activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}>
                {tab === 'info' ? 'Thông tin' : tab === 'actions' ? 'Hành động' : 'Lịch sử'}
              </button>
            ))}
          </div>

          <div className="p-5">
            {activeTab === 'info' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1">
                    <p className="text-muted-foreground">Ngày giờ báo cáo</p>
                    <p className="font-medium">{formatDate(incident.reportedDate)} {incident.reportedTime}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-muted-foreground">Người báo cáo</p>
                    <p className="font-medium">{incident.reportedBy} – {incident.reportedByDept}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-muted-foreground">Mức độ</p>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${SEVERITY_COLORS[incident.severity]}`}>
                      {SEVERITY_LABELS[incident.severity]}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-muted-foreground">Loại sự cố</p>
                    <p className="font-medium">{INCIDENT_CATEGORY_LABELS[incident.category]}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-muted-foreground">Vị trí</p>
                    <p className="font-medium">{incident.location}</p>
                  </div>
                  {incident.rootCause && (
                    <div className="space-y-1">
                      <p className="text-muted-foreground">Nguyên nhân gốc rễ</p>
                      <p className="font-medium">{incident.rootCause}</p>
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-muted-foreground text-sm mb-1">Mô tả</p>
                  <p className="text-sm p-3 bg-muted/30 rounded-lg">{incident.description}</p>
                </div>
                {incident.completionNotes && (
                  <div>
                    <p className="text-muted-foreground text-sm mb-1">Kết quả hoàn thành</p>
                    <p className="text-sm p-3 bg-green-50 rounded-lg border border-green-200">{incident.completionNotes}</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'actions' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Danh sách hành động khắc phục</h4>
                  <Button size="sm" variant="outline" className="gap-1 h-8"><Plus className="w-3 h-3" />Thêm</Button>
                </div>
                {incident.correctiveActions.map(ca => (
                  <Card key={ca.id} className={`p-3 border-l-4 ${
                    ca.status === 'completed' ? 'border-l-green-500 bg-green-50/50' :
                    ca.status === 'in_progress' ? 'border-l-orange-500 bg-orange-50/50' :
                    'border-l-gray-300'
                  }`}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{ca.description}</p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                          <span>{ca.assignedDept}</span>
                          <span>Deadline: {formatDate(ca.dueDate)}</span>
                        </div>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded border ${
                        ca.status === 'completed' ? 'bg-green-100 text-green-700 border-green-300' :
                        ca.status === 'in_progress' ? 'bg-orange-100 text-orange-700 border-orange-300' :
                        'bg-gray-100 text-gray-600 border-gray-300'
                      }`}>
                        {ca.status === 'completed' ? 'Hoàn thành' : ca.status === 'in_progress' ? 'Đang thực hiện' : 'Chờ'}
                      </span>
                    </div>
                    {ca.completedDate && (
                      <p className="text-xs text-green-600 mt-1">Hoàn thành: {formatDate(ca.completedDate)} bởi {ca.completedBy}</p>
                    )}
                  </Card>
                ))}
                {incident.correctiveActions.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">Chưa có hành động khắc phục</p>
                )}
              </div>
            )}

            {activeTab === 'history' && (
              <div className="space-y-2">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5" />
                  <div>
                    <p className="text-sm font-medium">Sự cố được ghi nhận</p>
                    <p className="text-xs text-muted-foreground">{formatDate(incident.reportedDate)} {incident.reportedTime} – {incident.reportedBy}</p>
                  </div>
                </div>
                {incident.classifiedDate && (
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5" />
                    <div>
                      <p className="text-sm font-medium">Phân loại sự cố</p>
                      <p className="text-xs text-muted-foreground">{formatDate(incident.classifiedDate)} – {incident.classifiedBy}</p>
                      {incident.rootCause && <p className="text-xs mt-0.5">Nguyên nhân: {incident.rootCause}</p>}
                    </div>
                  </div>
                )}
                {incident.completedDate && (
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5" />
                    <div>
                      <p className="text-sm font-medium">Hoàn thành</p>
                      <p className="text-xs text-muted-foreground">{formatDate(incident.completedDate)} – {incident.completedBy}</p>
                      {incident.effectivenessRating && (
                        <p className="text-xs mt-0.5">Đánh giá hiệu quả: {'★'.repeat(incident.effectivenessRating)}{'☆'.repeat(5 - incident.effectivenessRating)}</p>
                      )}
                    </div>
                  </div>
                )}
                {incident.archivedDate && (
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-purple-500 mt-1.5" />
                    <div>
                      <p className="text-sm font-medium">Lưu hồ sơ</p>
                      <p className="text-xs text-muted-foreground">{formatDate(incident.archivedDate)} – {incident.archivedBy}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t p-4 flex justify-end gap-3 flex-shrink-0">
          <Button variant="outline" onClick={onClose}>Đóng</Button>
          {currentStep === 'reported' && <Button className="gap-2"><Tag className="w-4 h-4" />Phân loại sự cố</Button>}
          {currentStep === 'classified' && <Button className="gap-2"><Wrench className="w-4 h-4" />Lập BP khắc phục</Button>}
          {currentStep === 'planned' && <Button className="gap-2"><CheckCircle2 className="w-4 h-4" />Xác nhận hoàn thành</Button>}
          {currentStep === 'completed' && <Button className="gap-2"><FileCheck2 className="w-4 h-4" />Lưu hồ sơ</Button>}
        </div>
      </div>
    </div>
  );
}

function NewIncidentForm({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [severity, setSeverity] = useState<IncidentSeverity>('minor');
  const [category, setCategory] = useState<IncidentCategory>('equipment');
  const [reportedBy, setReportedBy] = useState('');
  const [reportedDept, setReportedDept] = useState('');

  const handleSubmit = () => {
    alert(`Đã ghi nhận sự cố: ${title}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-background rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="border-b p-4 flex items-center justify-between">
          <h3 className="font-semibold">Ghi nhận sự cố mới</h3>
          <Button variant="ghost" size="sm" onClick={onClose}>Đóng</Button>
        </div>
        <div className="p-5 space-y-4">
          <Field label="Tiêu đề sự cố" required>
            <Input placeholder="Mô tả ngắn gọn sự cố..." value={title} onChange={e => setTitle(e.target.value)} />
          </Field>
          <Field label="Mô tả chi tiết" required>
            <textarea className="w-full border border-border rounded-md px-3 py-2 text-sm h-24" placeholder="Mô tả chi tiết sự cố, thời gian, nguyên nhân ban đầu..."
              value={description} onChange={e => setDescription(e.target.value)} />
          </Field>
          <Field label="Vị trí" required>
            <Input placeholder="Nơi xảy ra sự cố..." value={location} onChange={e => setLocation(e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Mức độ" required>
              <Sel value={severity} onChange={v => setSeverity(v as IncidentSeverity)}>
                <option value="minor">Nhỏ</option>
                <option value="major">Lớn</option>
                <option value="critical">Nghiêm trọng</option>
              </Sel>
            </Field>
            <Field label="Loại sự cố" required>
              <Sel value={category} onChange={v => setCategory(v as IncidentCategory)}>
                <option value="equipment">Thiết bị</option>
                <option value="process">Quy trình</option>
                <option value="sensor">Cảm biến</option>
                <option value="regulatory">Quy định</option>
                <option value="environmental">Môi trường</option>
              </Sel>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Người báo cáo" required>
              <Input placeholder="Họ tên..." value={reportedBy} onChange={e => setReportedBy(e.target.value)} />
            </Field>
            <Field label="Đơn vị" required>
              <Input placeholder="Phòng ban..." value={reportedDept} onChange={e => setReportedDept(e.target.value)} />
            </Field>
          </div>
        </div>
        <div className="border-t p-4 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Hủy</Button>
          <Button onClick={handleSubmit} disabled={!title || !description || !location}>Ghi nhận sự cố</Button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// TASK 3: EQUIPMENT SECTION
// Quản lý công tác thay thế thiết bị
// ═══════════════════════════════════════════════════════════════════════════════

function EquipmentSection() {
  const [filterType, setFilterType] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<EquipmentStatus | ''>('');
  const [selectedEquipment, setSelectedEquipment] = useState<WWTPEquipment | null>(null);
  const [searchEq, setSearchEq] = useState('');

  const filteredEquipment = useMemo(() => WWTP_EQUIPMENT.filter(eq => {
    if (filterType && eq.type !== filterType) return false;
    if (filterStatus && eq.currentStatus !== filterStatus) return false;
    if (searchEq && !eq.name.toLowerCase().includes(searchEq.toLowerCase()) && !eq.equipmentCode.toLowerCase().includes(searchEq.toLowerCase())) return false;
    return true;
  }), [filterType, filterStatus, searchEq]);

  const stats = useMemo(() => ({
    total: WWTP_EQUIPMENT.length,
    operational: WWTP_EQUIPMENT.filter(e => e.currentStatus === 'operational').length,
    degraded: WWTP_EQUIPMENT.filter(e => e.currentStatus === 'degraded').length,
    maintenance: WWTP_EQUIPMENT.filter(e => e.currentStatus === 'maintenance').length,
  }), []);

  const getLifespanProgress = (eq: WWTPEquipment) => {
    const installed = new Date(eq.installedDate).getTime();
    const now = new Date('2026-05-27').getTime();
    const monthsPassed = (now - installed) / (1000 * 60 * 60 * 24 * 30);
    const progress = (monthsPassed / eq.expectedLifespanMonths) * 100;
    return Math.min(progress, 100);
  };

  const getLifespanColor = (progress: number) => {
    if (progress >= 90) return 'bg-red-500';
    if (progress >= 75) return 'bg-orange-500';
    if (progress >= 50) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={Cog} label="Tổng thiết bị" value={stats.total} color="bg-primary/10 text-primary" />
        <StatCard icon={CheckCircle2} label="Hoạt động tốt" value={stats.operational} color="bg-green-100 text-green-600" />
        <StatCard icon={TriangleAlert} label="Suy giảm" value={stats.degraded} color="bg-yellow-100 text-yellow-600" />
        <StatCard icon={Wrench} label="Đang bảo trì" value={stats.maintenance} color="bg-blue-100 text-blue-600" />
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap gap-3 items-end">
          <Field label="Loại thiết bị">
            <Sel value={filterType} onChange={v => setFilterType(v)}>
              <option value="">Tất cả</option>
              <option value="pump">Bơm</option>
              <option value="sensor">Cảm biến</option>
              <option value="blower">Máy thổi khí</option>
              <option value="aerator">Máy sục khí</option>
              <option value="uv_lamp">Đèn UV</option>
              <option value="membrane">Màng lọc</option>
              <option value="valve">Van</option>
              <option value="motor">Động cơ</option>
            </Sel>
          </Field>
          <Field label="Trạng thái">
            <Sel value={filterStatus} onChange={v => setFilterStatus(v as EquipmentStatus | '')}>
              <option value="">Tất cả</option>
              <option value="operational">Hoạt động tốt</option>
              <option value="degraded">Suy giảm</option>
              <option value="failed">Hỏng</option>
              <option value="maintenance">Đang bảo trì</option>
              <option value="replaced">Đã thay thế</option>
            </Sel>
          </Field>
          <Field label="Tìm kiếm">
            <Input placeholder="Mã, tên thiết bị..." value={searchEq} onChange={e => setSearchEq(e.target.value)} className="w-48" />
          </Field>
          <Button variant="outline" className="gap-2"><Plus className="w-4 h-4" />Đăng ký thiết bị mới</Button>
        </div>
      </Card>

      {/* Equipment List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredEquipment.map(eq => {
          const progress = getLifespanProgress(eq);
          const monthsLeft = Math.max(0, eq.expectedLifespanMonths - (progress / 100 * eq.expectedLifespanMonths));
          return (
            <Card key={eq.id} className="p-4 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedEquipment(eq)}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">{eq.equipmentCode}</span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${EQUIPMENT_STATUS_COLORS[eq.currentStatus]}`}>
                      {EQUIPMENT_STATUS_LABELS[eq.currentStatus]}
                    </span>
                  </div>
                  <h4 className="font-medium text-sm mt-1">{eq.name}</h4>
                </div>
                <span className="text-xs px-2 py-0.5 rounded border bg-muted/50">{EQUIPMENT_TYPE_LABELS[eq.type]}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                <MapPin className="w-3 h-3" />
                <span className="truncate">{eq.location}</span>
              </div>

              {/* Lifespan Bar */}
              <div className="mb-2">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>Tuổi thọ</span>
                  <span>{Math.round(progress)}% ({Math.round(monthsLeft)} tháng còn lại)</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className={`h-full ${getLifespanColor(progress)} transition-all`} style={{ width: `${progress}%` }} />
                </div>
              </div>

              {/* Next Maintenance */}
              {eq.nextMaintenanceDate && (
                <div className="flex items-center gap-2 text-xs">
                  <CalendarClock className="w-3 h-3 text-muted-foreground" />
                  <span>BD tiếp: {formatDate(eq.nextMaintenanceDate)}</span>
                </div>
              )}

              {/* Replacement History Count */}
              {eq.replacementHistory.length > 0 && (
                <div className="flex items-center gap-2 text-xs mt-1">
                  <RotateCcw className="w-3 h-3 text-muted-foreground" />
                  <span>{eq.replacementHistory.length} lần thay thế</span>
                </div>
              )}
            </Card>
          );
        })}
        {filteredEquipment.length === 0 && (
          <div className="col-span-2 text-center py-8 text-muted-foreground">
            <Cog className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p>Không có thiết bị nào</p>
          </div>
        )}
      </div>

      {/* Equipment Detail Modal */}
      {selectedEquipment && (
        <EquipmentDetailModal equipment={selectedEquipment} onClose={() => setSelectedEquipment(null)} />
      )}
    </div>
  );
}

function EquipmentDetailModal({ equipment, onClose }: { equipment: WWTPEquipment; onClose: () => void }) {
  const installed = new Date(equipment.installedDate).getTime();
  const now = new Date('2026-05-27').getTime();
  const monthsPassed = Math.round((now - installed) / (1000 * 60 * 60 * 24 * 30));
  const progress = Math.min((monthsPassed / equipment.expectedLifespanMonths) * 100, 100);
  const monthsLeft = Math.max(0, equipment.expectedLifespanMonths - monthsPassed);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-background rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto">
        <div className="border-b p-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold">{equipment.equipmentCode}</h3>
              <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${EQUIPMENT_STATUS_COLORS[equipment.currentStatus]}`}>
                {EQUIPMENT_STATUS_LABELS[equipment.currentStatus]}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{equipment.name}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>Đóng</Button>
        </div>
        <div className="p-5 space-y-5">
          {/* Info */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
              <p className="text-muted-foreground">Loại thiết bị</p>
              <p className="font-medium">{EQUIPMENT_TYPE_LABELS[equipment.type]}</p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground">Vị trí</p>
              <p className="font-medium">{equipment.location}</p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground">Ngày lắp đặt</p>
              <p className="font-medium">{formatDate(equipment.installedDate)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground">Tuổi thọ dự kiến</p>
              <p className="font-medium">{equipment.expectedLifespanMonths} tháng</p>
            </div>
            {equipment.warrantyExpiry && (
              <div className="space-y-1">
                <p className="text-muted-foreground">Hết bảo hành</p>
                <p className="font-medium">{formatDate(equipment.warrantyExpiry)}</p>
              </div>
            )}
            {equipment.nextMaintenanceDate && (
              <div className="space-y-1">
                <p className="text-muted-foreground">Bảo trì tiếp theo</p>
                <p className="font-medium">{formatDate(equipment.nextMaintenanceDate)}</p>
              </div>
            )}
          </div>

          {/* Current Parameters */}
          {equipment.currentParameters && Object.keys(equipment.currentParameters).length > 0 && (
            <div>
              <SecHead icon={Gauge} title="Thông số vận hành hiện tại" />
              <div className="grid grid-cols-3 gap-3">
                {equipment.currentParameters.flowRate && (
                  <div className="p-3 rounded-lg bg-muted/30 text-center">
                    <p className="text-xs text-muted-foreground">Lưu lượng</p>
                    <p className="text-lg font-bold">{equipment.currentParameters.flowRate}%</p>
                  </div>
                )}
                {equipment.currentParameters.efficiency && (
                  <div className="p-3 rounded-lg bg-muted/30 text-center">
                    <p className="text-xs text-muted-foreground">Hiệu suất</p>
                    <p className="text-lg font-bold">{equipment.currentParameters.efficiency}%</p>
                  </div>
                )}
                {equipment.currentParameters.operatingHours && (
                  <div className="p-3 rounded-lg bg-muted/30 text-center">
                    <p className="text-xs text-muted-foreground">Giờ vận hành</p>
                    <p className="text-lg font-bold">{equipment.currentParameters.operatingHours.toLocaleString()}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Replacement History */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <SecHead icon={RotateCcw} title="Lịch sử thay thế" />
              <Button size="sm" variant="outline" className="gap-1 h-7"><Plus className="w-3 h-3" />Yêu cầu thay thế</Button>
            </div>
            {equipment.replacementHistory.length > 0 ? (
              <div className="space-y-3">
                {equipment.replacementHistory.map(rp => (
                  <Card key={rp.id} className="p-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-medium">{rp.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatDate(rp.replacedDate)} – {rp.replacedBy}
                          {rp.reason && <span> – {rp.reason === 'wear' ? 'Hao mòn' : rp.reason === 'failure' ? 'Hỏng' : rp.reason === 'upgrade' ? 'Nâng cấp' : rp.reason === 'mandatory' ? 'Bắt buộc' : 'Drift cảm biến'}</span>}
                        </p>
                      </div>
                      {rp.cost && <span className="text-sm font-medium">{rp.cost.toLocaleString()} đ</span>}
                    </div>
                    {rp.warrantyEnd && (
                      <p className="text-xs text-muted-foreground mt-1">Bảo hành đến: {formatDate(rp.warrantyEnd)}</p>
                    )}
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">Chưa có lịch sử thay thế</p>
            )}
          </div>

          {/* Notes */}
          {equipment.notes && (
            <div>
              <SecHead icon={Info} title="Ghi chú" />
              <p className="text-sm p-3 bg-muted/30 rounded-lg">{equipment.notes}</p>
            </div>
          )}
        </div>
        <div className="border-t p-4 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Đóng</Button>
          <Button variant="outline" className="gap-2"><AlertTriangle className="w-4 h-4" />Báo cáo hỏng</Button>
          <Button className="gap-2"><RotateCcw className="w-4 h-4" />Yêu cầu thay thế</Button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// TASK 4: SEAL SECTION
// Quản lý Tem niêm phong
// ═══════════════════════════════════════════════════════════════════════════════

function SealSection() {
  const [filterStatus, setFilterStatus] = useState<SealStatus | ''>('');
  const [filterLocation, setFilterLocation] = useState<string>('');
  const [selectedSeal, setSelectedSeal] = useState<Seal | null>(null);
  const [showNewSeal, setShowNewSeal] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'kanban'>('cards');

  const filteredSeals = useMemo(() => SEALS.filter(s => {
    if (filterStatus && s.status !== filterStatus) return false;
    if (filterLocation && s.location !== filterLocation) return false;
    return true;
  }).sort((a, b) => b.installedDate.localeCompare(a.installedDate)), [filterStatus, filterLocation]);

  const stats = useMemo(() => ({
    total: SEALS.length,
    active: SEALS.filter(s => s.status === 'active').length,
    opened: SEALS.filter(s => s.status === 'opened').length,
    broken: SEALS.filter(s => s.status === 'broken').length,
    expired: SEALS.filter(s => s.status === 'expired').length,
  }), []);

  const getStatusIcon = (status: SealStatus) => {
    switch (status) {
      case 'active': return <Lock className="w-4 h-4 text-green-600" />;
      case 'opened': return <Eye className="w-4 h-4 text-gray-600" />;
      case 'broken': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'expired': return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'void': return <XCircle className="w-4 h-4 text-purple-600" />;
    }
  };

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatCard icon={ShieldCheck} label="Tổng tem" value={stats.total} color="bg-primary/10 text-primary" />
        <StatCard icon={Lock} label="Đã niêm phong" value={stats.active} color="bg-green-100 text-green-600" />
        <StatCard icon={Eye} label="Đã mở" value={stats.opened} color="bg-gray-100 text-gray-600" />
        <StatCard icon={AlertTriangle} label="Hỏng/Tamper" value={stats.broken} color="bg-red-100 text-red-600" />
        <StatCard icon={Clock} label="Hết hạn" value={stats.expired} color="bg-yellow-100 text-yellow-600" />
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap gap-3 items-end">
          <Field label="Trạng thái">
            <Sel value={filterStatus} onChange={v => setFilterStatus(v as SealStatus | '')}>
              <option value="">Tất cả</option>
              <option value="active">Đã niêm phong</option>
              <option value="opened">Đã mở</option>
              <option value="broken">Hỏng/Tamper</option>
              <option value="expired">Hết hạn</option>
              <option value="void">Hủy bỏ</option>
            </Sel>
          </Field>
          <Field label="Vị trí">
            <Sel value={filterLocation} onChange={v => setFilterLocation(v)}>
              <option value="">Tất cả</option>
              <option value="sampling_point">Điểm lấy mẫu</option>
              <option value="equipment_access">Cửa truy cập thiết bị</option>
              <option value="instrument_cabinet">Tủ điều khiển</option>
              <option value="waste_container">Bồn chứa chất thải</option>
              <option value="chemical_storage">Kho hóa chất</option>
            </Sel>
          </Field>
          <div className="flex gap-1 border rounded-md">
            <button onClick={() => setViewMode('cards')}
              className={`px-3 py-2 text-sm ${viewMode === 'cards' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>
              <FileText className="w-4 h-4" />
            </button>
            <button onClick={() => setViewMode('kanban')}
              className={`px-3 py-2 text-sm ${viewMode === 'kanban' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>
              <BarChart3 className="w-4 h-4" />
            </button>
          </div>
          <Button onClick={() => setShowNewSeal(true)} className="gap-2 ml-auto"><Plus className="w-4 h-4" />Đăng ký tem mới</Button>
        </div>
      </Card>

      {/* Cards View */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredSeals.map(seal => (
            <Card key={seal.id} className="p-4 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedSeal(seal)}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  {getStatusIcon(seal.status)}
                  <span className="font-mono text-xs font-medium">{seal.sealNumber}</span>
                </div>
                <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${SEAL_STATUS_COLORS[seal.status]}`}>
                  {SEAL_STATUS_LABELS[seal.status]}
                </span>
              </div>
              <h4 className="text-sm font-medium mb-1">{seal.locationLabel}</h4>
              <p className="text-xs text-muted-foreground mb-2">{SEAL_LOCATION_LABELS[seal.location]}</p>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Lắp: {formatDate(seal.installedDate)}</span>
                {seal.expiryDate && <span>Hết hạn: {formatDate(seal.expiryDate)}</span>}
              </div>
              {seal.inspectionHistory.length > 0 && (
                <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                  <CalendarCheck className="w-3 h-3" />
                  <span>{seal.inspectionHistory.length} lần kiểm tra</span>
                </div>
              )}
            </Card>
          ))}
          {filteredSeals.length === 0 && (
            <div className="col-span-3 text-center py-8 text-muted-foreground">
              <ShieldCheck className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p>Không có tem nào</p>
            </div>
          )}
        </div>
      )}

      {/* Kanban View */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-5 gap-3 overflow-x-auto">
          {(['active', 'opened', 'broken', 'expired', 'void'] as SealStatus[]).map(status => {
            const statusSeals = filteredSeals.filter(s => s.status === status);
            return (
              <div key={status} className="flex flex-col gap-2">
                <div className="flex items-center gap-2 p-2 rounded-lg bg-muted/50">
                  {getStatusIcon(status)}
                  <span className="text-sm font-medium">{SEAL_STATUS_LABELS[status]}</span>
                  <span className="ml-auto text-xs font-bold">{statusSeals.length}</span>
                </div>
                <div className="space-y-2 min-h-32">
                  {statusSeals.map(seal => (
                    <Card key={seal.id} className="p-3 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelectedSeal(seal)}>
                      <p className="font-mono text-xs font-medium">{seal.sealNumber}</p>
                      <p className="text-xs mt-1 line-clamp-2">{seal.locationLabel}</p>
                      {seal.inspectionHistory.length > 0 && (
                        <p className="text-[10px] text-muted-foreground mt-1">{seal.inspectionHistory.length} kiểm tra</p>
                      )}
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Seal Detail Modal */}
      {selectedSeal && (
        <SealDetailModal seal={selectedSeal} onClose={() => setSelectedSeal(null)} />
      )}

      {/* New Seal Modal */}
      {showNewSeal && <NewSealForm onClose={() => setShowNewSeal(false)} />}
    </div>
  );
}

function SealDetailModal({ seal, onClose }: { seal: Seal; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-background rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto">
        <div className="border-b p-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold">{seal.sealNumber}</h3>
              <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs ${SEAL_STATUS_COLORS[seal.status]}`}>
                {SEAL_STATUS_LABELS[seal.status]}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{seal.locationLabel}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>Đóng</Button>
        </div>
        <div className="p-5 space-y-5">
          {/* Info */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
              <p className="text-muted-foreground">Loại vị trí</p>
              <p className="font-medium">{SEAL_LOCATION_LABELS[seal.location]}</p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground">Ngày lắp</p>
              <p className="font-medium">{formatDate(seal.installedDate)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground">Người lắp</p>
              <p className="font-medium">{seal.installedBy}</p>
            </div>
            {seal.expiryDate && (
              <div className="space-y-1">
                <p className="text-muted-foreground">Ngày hết hạn</p>
                <p className="font-medium">{formatDate(seal.expiryDate)}</p>
              </div>
            )}
            {seal.openDate && (
              <>
                <div className="space-y-1">
                  <p className="text-muted-foreground">Ngày mở</p>
                  <p className="font-medium">{formatDate(seal.openDate)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">Người mở</p>
                  <p className="font-medium">{seal.openedBy}</p>
                </div>
                <div className="space-y-1 col-span-2">
                  <p className="text-muted-foreground">Lý do mở</p>
                  <p className="font-medium">{seal.openReason}</p>
                </div>
              </>
            )}
          </div>

          {/* Inspection History */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <SecHead icon={CalendarCheck} title="Lịch sử kiểm tra" />
              <Button size="sm" variant="outline" className="gap-1 h-7"><CalendarPlus className="w-3 h-3" />Kiểm tra mới</Button>
            </div>
            {seal.inspectionHistory.length > 0 ? (
              <div className="space-y-2">
                {seal.inspectionHistory.map(ins => (
                  <div key={ins.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                    <div className={`w-2 h-2 rounded-full mt-1.5 ${ins.result === 'intact' ? 'bg-green-500' : ins.result === 'tampered' ? 'bg-red-500' : 'bg-orange-500'}`} />
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">{formatDate(ins.inspectionDate)}</span>
                        <span className="text-xs text-muted-foreground">{ins.inspectedBy}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Kết quả: {ins.result === 'intact' ? 'Nguyên vẹn' : ins.result === 'tampered' ? 'Có dấu hiệu can thiệp' : 'Hư hỏng'}
                      </p>
                      {ins.notes && <p className="text-xs mt-1">{ins.notes}</p>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">Chưa có lịch sử kiểm tra</p>
            )}
          </div>

          {/* Notes */}
          {seal.notes && (
            <div>
              <SecHead icon={Info} title="Ghi chú" />
              <p className="text-sm p-3 bg-muted/30 rounded-lg">{seal.notes}</p>
            </div>
          )}
        </div>
        <div className="border-t p-4 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Đóng</Button>
          {seal.status === 'active' && (
            <Button variant="outline" className="gap-2"><Eye className="w-4 h-4" />Mở niêm phong</Button>
          )}
          <Button className="gap-2"><CalendarPlus className="w-4 h-4" />Kiểm tra</Button>
        </div>
      </div>
    </div>
  );
}

function NewSealForm({ onClose }: { onClose: () => void }) {
  const [sealNumber, setSealNumber] = useState('');
  const [location, setLocation] = useState<SealLocation>('sampling_point');
  const [locationLabel, setLocationLabel] = useState('');
  const [installedBy, setInstalledBy] = useState('');
  const [expiryDate, setExpiryDate] = useState('');

  const handleSubmit = () => {
    alert(`Đã đăng ký tem: ${sealNumber}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-background rounded-xl max-w-lg w-full">
        <div className="border-b p-4 flex items-center justify-between">
          <h3 className="font-semibold">Đăng ký tem niêm phong mới</h3>
          <Button variant="ghost" size="sm" onClick={onClose}>Đóng</Button>
        </div>
        <div className="p-5 space-y-4">
          <Field label="Số tem" required>
            <Input placeholder="VD: TM-QTNT-003" value={sealNumber} onChange={e => setSealNumber(e.target.value)} />
          </Field>
          <Field label="Loại vị trí" required>
            <Sel value={location} onChange={v => setLocation(v as SealLocation)}>
              <option value="sampling_point">Điểm lấy mẫu</option>
              <option value="equipment_access">Cửa truy cập thiết bị</option>
              <option value="instrument_cabinet">Tủ điều khiển</option>
              <option value="waste_container">Bồn chứa chất thải</option>
              <option value="chemical_storage">Kho hóa chất</option>
            </Sel>
          </Field>
          <Field label="Mô tả vị trí" required>
            <Input placeholder="VD: Cống lấy mẫu đầu ra – QT-NT-001" value={locationLabel} onChange={e => setLocationLabel(e.target.value)} />
          </Field>
          <Field label="Người lắp tem" required>
            <Input placeholder="Họ tên..." value={installedBy} onChange={e => setInstalledBy(e.target.value)} />
          </Field>
          <Field label="Ngày hết hạn">
            <Input type="date" value={expiryDate} onChange={e => setExpiryDate(e.target.value)} />
          </Field>
        </div>
        <div className="border-t p-4 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Hủy</Button>
          <Button onClick={handleSubmit} disabled={!sealNumber || !locationLabel || !installedBy}>Đăng ký</Button>
        </div>
      </div>
    </div>
  );
}

// Missing icon helper
function CalendarCheck({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2"/>
      <line x1="16" x2="16" y1="2" y2="6"/>
      <line x1="8" x2="8" y1="2" y2="6"/>
      <line x1="3" x2="21" y1="10" y2="10"/>
      <path d="m9 16 2 2 4-4"/>
    </svg>
  );
}

function Send({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m22 2-7 20-4-9-9-4Z"/>
      <path d="M22 2 11 13"/>
    </svg>
  );
}

// ─── TASK 5: EMISSION MONITORING SECTION ───────────────────────────────────────

type EmissionTab = 'monitor' | 'report' | 'config';

const EMISSION_TYPE_LABELS: Record<EmissionEventType, string> = {
  smoke: 'Khói', dust: 'Bụi', fugitive: 'Phát tán', odor: 'Mùi', other: 'Khác',
};
const EMISSION_TYPE_COLORS: Record<EmissionEventType, string> = {
  smoke: 'bg-gray-200 text-gray-700',
  dust: 'bg-yellow-100 text-yellow-700',
  fugitive: 'bg-orange-100 text-orange-700',
  odor: 'bg-purple-100 text-purple-700',
  other: 'bg-slate-100 text-slate-600',
};
const SEVERITY_LABELS_E: Record<EmissionSeverity, string> = {
  low: 'Thấp', medium: 'Trung bình', high: 'Cao', critical: 'Nghiêm trọng',
};
const SEVERITY_COLORS_E: Record<EmissionSeverity, string> = {
  low: 'bg-green-100 text-green-700 border-green-200',
  medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  high: 'bg-orange-100 text-orange-700 border-orange-200',
  critical: 'bg-red-100 text-red-700 border-red-200',
};
const STATUS_LABELS_E: Record<EmissionStatus, string> = {
  detected: 'Phát hiện', investigating: 'Đang điều tra', resolved: 'Đã giải quyết', reported: 'Đã báo cáo CQ',
};
const STATUS_COLORS_E: Record<EmissionStatus, string> = {
  detected: 'bg-red-100 text-red-700 border-red-200',
  investigating: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  resolved: 'bg-green-100 text-green-700 border-green-200',
  reported: 'bg-blue-100 text-blue-700 border-blue-200',
};
const COMPLIANCE_IMPACT_LABELS: Record<string, string> = {
  none: 'Không ảnh hưởng', minor: 'Ảnh hưởng nhỏ', major: 'Ảnh hưởng lớn', critical: 'Ảnh hưởng nghiêm trọng',
};
const COMPLIANCE_IMPACT_COLORS: Record<string, string> = {
  none: 'text-green-600', minor: 'text-yellow-600', major: 'text-orange-600', critical: 'text-red-600',
};

function EmissionBadge({ type }: { type: EmissionEventType }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${EMISSION_TYPE_COLORS[type]}`}>
      {EMISSION_TYPE_LABELS[type]}
    </span>
  );
}

function SeverityBadge({ severity }: { severity: EmissionSeverity }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs font-medium ${SEVERITY_COLORS_E[severity]}`}>
      {SEVERITY_LABELS_E[severity]}
    </span>
  );
}

function EmissionStatusBadge({ status }: { status: EmissionStatus }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs font-medium ${STATUS_COLORS_E[status]}`}>
      {STATUS_LABELS_E[status]}
    </span>
  );
}

function EmissionCard({ event, onClick }: { event: EmissionEvent; onClick: () => void }) {
  return (
    <div className="border border-border rounded-xl p-4 hover:bg-muted/10 cursor-pointer transition-colors" onClick={onClick}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <span className="font-mono text-xs text-primary">{event.eventCode}</span>
          <p className="text-sm text-foreground mt-0.5">{event.sourceLocation}</p>
        </div>
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <EmissionBadge type={event.emissionType} />
          <SeverityBadge severity={event.severity} />
        </div>
      </div>
      <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{event.description}</p>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{new Date(event.detectedAt).toLocaleDateString('vi-VN')}</span>
          <span>{event.detectedAtTime}</span>
        </div>
        <EmissionStatusBadge status={event.status} />
      </div>
      {event.attachments.length > 0 && (
        <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
          <span>{event.attachments.filter(a => a.type === 'image').length} ảnh</span>
          {event.attachments.some(a => a.type === 'video') && <span>{event.attachments.filter(a => a.type === 'video').length} video</span>}
        </div>
      )}
    </div>
  );
}

function EmissionDetailModal({ event, onClose }: { event: EmissionEvent; onClose: () => void }) {
  const timelineEntries = [
    event.investigatedAt ? { label: 'Điều tra', date: event.investigatedAt, person: event.investigatedBy ?? '' } : null,
    event.resolvedAt ? { label: 'Giải quyết', date: event.resolvedAt, person: event.resolvedBy ?? '' } : null,
    event.reportedDate ? { label: 'Báo cáo CQ', date: event.reportedDate, person: event.reportedToAuthority ?? '' } : null,
  ].filter((e): e is { label: string; date: string; person: string } => e !== null);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="bg-background rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="sticky top-0 bg-background border-b p-5 flex items-start justify-between gap-3 z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-sm text-primary">{event.eventCode}</span>
              <EmissionBadge type={event.emissionType} />
              <SeverityBadge severity={event.severity} />
              <EmissionStatusBadge status={event.status} />
            </div>
            <h2 className="text-foreground font-semibold">{event.sourceLocation}</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Phát hiện: {new Date(event.detectedAt).toLocaleDateString('vi-VN')} lúc {event.detectedAtTime}
            </p>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <Button size="sm" variant="outline" className="gap-1"><Printer className="w-3.5 h-3.5" />In báo cáo</Button>
            <Button variant="ghost" size="sm" onClick={onClose}><X className="w-4 h-4" /></Button>
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* Description */}
          <div className="p-4 rounded-xl border border-border bg-muted/5">
            <p className="text-xs text-muted-foreground mb-1">Mô tả sự kiện</p>
            <p className="text-sm text-foreground">{event.description}</p>
            {event.cause && (
              <>
                <p className="text-xs text-muted-foreground mt-3 mb-1">Nguyên nhân</p>
                <p className="text-sm text-foreground">{event.cause}</p>
              </>
            )}
          </div>

          {/* Weather conditions */}
          {(event.windDirection || event.windSpeed || event.temperature || event.humidity) && (
            <div>
              <h3 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <Wind className="w-4 h-4 text-sky-500" />Điều kiện thời tiết lúc xảy ra
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {event.windDirection && (
                  <div className="p-3 rounded-lg border border-border text-center">
                    <p className="text-xs text-muted-foreground">Hướng gió</p>
                    <p className="text-sm font-medium text-foreground">{event.windDirection}</p>
                  </div>
                )}
                {event.windSpeed && (
                  <div className="p-3 rounded-lg border border-border text-center">
                    <p className="text-xs text-muted-foreground">Tốc độ gió</p>
                    <p className="text-sm font-medium text-foreground">{event.windSpeed}</p>
                  </div>
                )}
                {event.temperature && (
                  <div className="p-3 rounded-lg border border-border text-center">
                    <p className="text-xs text-muted-foreground">Nhiệt độ</p>
                    <p className="text-sm font-medium text-foreground">{event.temperature}</p>
                  </div>
                )}
                {event.humidity && (
                  <div className="p-3 rounded-lg border border-border text-center">
                    <p className="text-xs text-muted-foreground">Độ ẩm</p>
                    <p className="text-sm font-medium text-foreground">{event.humidity}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Duration & Impact */}
          <div className="flex flex-wrap gap-3">
            <div className="flex-1 min-w-32 p-3 rounded-lg border border-border">
              <p className="text-xs text-muted-foreground">Thời gian kéo dài</p>
              <p className="text-sm font-medium text-foreground">{event.duration}</p>
            </div>
            {event.complianceImpact && (
              <div className="flex-1 min-w-32 p-3 rounded-lg border border-border">
                <p className="text-xs text-muted-foreground">Ảnh hưởng tuân thủ</p>
                <p className={`text-sm font-semibold ${COMPLIANCE_IMPACT_COLORS[event.complianceImpact]}`}>
                  {COMPLIANCE_IMPACT_LABELS[event.complianceImpact]}
                </p>
              </div>
            )}
            {event.witnesses && event.witnesses.length > 0 && (
              <div className="flex-1 min-w-32 p-3 rounded-lg border border-border">
                <p className="text-xs text-muted-foreground">Người chứng kiến</p>
                <p className="text-sm text-foreground">{event.witnesses.join(', ')}</p>
              </div>
            )}
          </div>

          {/* Timeline */}
          <div>
            <h3 className="text-sm font-medium text-foreground mb-3">Tiến trình xử lý</h3>
            <div className="relative">
              <div className="absolute left-3 top-0 bottom-0 w-px bg-border" />
              <div className="space-y-3">
                {/* Step 1: Phát hiện */}
                <div className="flex items-start gap-3 pl-8 relative">
                  <div className="absolute left-1.5 w-3 h-3 rounded-full bg-primary border-2 border-background z-10" />
                  <div className="flex-1">
                    <span className="text-sm font-medium text-foreground">Phát hiện</span>
                    <p className="text-xs text-muted-foreground">
                      {new Date(event.detectedAt).toLocaleDateString('vi-VN')} lúc {event.detectedAtTime} - {event.reportedBy}
                    </p>
                  </div>
                </div>
                {/* Additional steps */}
                {timelineEntries.map((step, i) => (
                  <div key={i} className="flex items-start gap-3 pl-8 relative">
                    <div className="absolute left-1.5 w-3 h-3 rounded-full bg-primary border-2 border-background z-10" />
                    <div className="flex-1">
                      <span className="text-sm font-medium text-foreground">{step.label}</span>
                      <p className="text-xs text-muted-foreground">
                        {new Date(step.date).toLocaleDateString('vi-VN')}{step.person ? ` - ${step.person}` : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Attachments */}
          {event.attachments.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                <Paperclip className="w-4 h-4" />Hình ảnh / Video đính kèm ({event.attachments.length})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {event.attachments.map(att => (
                  <div key={att.id} className="rounded-xl border border-border overflow-hidden">
                    {att.type === 'image' ? (
                      <div className="aspect-video bg-muted flex items-center justify-center">
                        <div className="text-center text-muted-foreground">
                          <Image className="w-8 h-8 mx-auto mb-1" />
                          <p className="text-xs">{att.name}</p>
                        </div>
                      </div>
                    ) : att.type === 'video' ? (
                      <div className="aspect-video bg-muted flex items-center justify-center">
                        <div className="text-center text-muted-foreground">
                          <Video className="w-8 h-8 mx-auto mb-1" />
                          <p className="text-xs">{att.name}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 bg-muted flex items-center gap-2">
                        <FileText className="w-5 h-5 text-muted-foreground" />
                        <p className="text-xs text-muted-foreground truncate">{att.name}</p>
                      </div>
                    )}
                    <div className="p-2 bg-muted/5">
                      <p className="text-xs text-muted-foreground truncate">{att.uploadedBy}</p>
                      <p className="text-[10px] text-muted-foreground">{att.uploadedAt}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Corrective actions */}
          {event.correctiveActions && event.correctiveActions.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600" />Hành động khắc phục
              </h3>
              <ul className="space-y-1.5">
                {event.correctiveActions.map((action, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                    <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                    {action}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Resolution notes */}
          {event.resolutionNotes && (
            <div className="p-4 rounded-xl bg-green-50 border border-green-200">
              <p className="text-xs text-green-600 mb-1 font-medium">Kết luận / Ghi chú giải quyết</p>
              <p className="text-sm text-green-800">{event.resolutionNotes}</p>
            </div>
          )}

          {/* Report to authority */}
          {event.reportedToAuthority && (
            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
              <p className="text-xs text-blue-600 mb-1 font-medium">Đã báo cáo cơ quan</p>
              <p className="text-sm text-blue-800">{event.reportedToAuthority}</p>
              {event.reportedDate && <p className="text-xs text-blue-600 mt-1">Ngày báo cáo: {new Date(event.reportedDate).toLocaleDateString('vi-VN')}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function NewEventForm({ onClose, onSave }: { onClose: () => void; onSave: (e: EmissionEvent) => void }) {
  const [eventType, setEventType] = useState<EmissionEventType>('smoke');
  const [severity, setSeverity] = useState<EmissionSeverity>('medium');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('');
  const [windDir, setWindDir] = useState('');
  const [windSpeed, setWindSpeed] = useState('');
  const [temp, setTemp] = useState('');
  const [humidity, setHumidity] = useState('');
  const [reportedBy, setReportedBy] = useState('');
  const [reportedByDept, setReportedByDept] = useState('');
  const [eventDate, setEventDate] = useState(new Date().toISOString().split('T')[0]);
  const [eventTime, setEventTime] = useState(new Date().toTimeString().slice(0, 5));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newEvent: EmissionEvent = {
      id: `EE-${Date.now()}`,
      eventCode: `PTKB-${new Date().getFullYear()}-${String(EMISSION_EVENTS.length + 1).padStart(3, '0')}`,
      detectedAt: eventDate,
      detectedAtTime: eventTime,
      sourceLocation: location,
      emissionType: eventType,
      severity,
      status: 'detected',
      description,
      duration: duration || 'Chưa xác định',
      windDirection: windDir || undefined,
      windSpeed: windSpeed || undefined,
      temperature: temp || undefined,
      humidity: humidity || undefined,
      reportedBy: reportedBy || 'Không xác định',
      reportedByDept: reportedByDept || 'Không xác định',
      attachments: [],
      correctiveActions: [],
    };
    onSave(newEvent);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="bg-background rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-background border-b p-4 flex items-center justify-between z-10">
          <h3 className="font-semibold text-foreground">Ghi nhận sự kiện phát tán mới</h3>
          <Button variant="ghost" size="sm" onClick={onClose}><X className="w-4 h-4" /></Button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Ngày phát hiện <span className="text-red-500">*</span></label>
              <Input type="date" value={eventDate} onChange={e => setEventDate(e.target.value)} required />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Giờ phát hiện <span className="text-red-500">*</span></label>
              <Input type="time" value={eventTime} onChange={e => setEventTime(e.target.value)} required />
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="text-xs text-muted-foreground block mb-1">Vị trí nguồn phát <span className="text-red-500">*</span></label>
            <Input placeholder="VD: Ống khói Lò hơi số 1 - Nhà máy 1" value={location} onChange={e => setLocation(e.target.value)} required />
          </div>

          {/* Type & Severity */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Loại phát tán <span className="text-red-500">*</span></label>
              <select className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background" value={eventType} onChange={e => setEventType(e.target.value as EmissionEventType)}>
                <option value="smoke">Khói</option>
                <option value="dust">Bụi</option>
                <option value="fugitive">Phát tán</option>
                <option value="odor">Mùi</option>
                <option value="other">Khác</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Mức độ <span className="text-red-500">*</span></label>
              <select className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background" value={severity} onChange={e => setSeverity(e.target.value as EmissionSeverity)}>
                <option value="low">Thấp</option>
                <option value="medium">Trung bình</option>
                <option value="high">Cao</option>
                <option value="critical">Nghiêm trọng</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs text-muted-foreground block mb-1">Mô tả chi tiết <span className="text-red-500">*</span></label>
            <textarea className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background min-h-24 resize-y" placeholder="Mô tả chi tiết sự kiện..." value={description} onChange={e => setDescription(e.target.value)} required />
          </div>

          {/* Duration */}
          <div>
            <label className="text-xs text-muted-foreground block mb-1">Thời gian kéo dài</label>
            <Input placeholder="VD: 30 phút, 2 giờ" value={duration} onChange={e => setDuration(e.target.value)} />
          </div>

          {/* Weather */}
          <div>
            <label className="text-xs text-muted-foreground block mb-1">Điều kiện thời tiết</label>
            <div className="grid grid-cols-4 gap-2">
              <div>
                <label className="text-[10px] text-muted-foreground block mb-0.5">Hướng gió</label>
                <Input placeholder="VD: Bắc" value={windDir} onChange={e => setWindDir(e.target.value)} className="h-8 text-xs" />
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground block mb-0.5">Tốc độ gió</label>
                <Input placeholder="VD: 3.2 m/s" value={windSpeed} onChange={e => setWindSpeed(e.target.value)} className="h-8 text-xs" />
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground block mb-0.5">Nhiệt độ</label>
                <Input placeholder="VD: 31°C" value={temp} onChange={e => setTemp(e.target.value)} className="h-8 text-xs" />
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground block mb-0.5">Độ ẩm</label>
                <Input placeholder="VD: 78%" value={humidity} onChange={e => setHumidity(e.target.value)} className="h-8 text-xs" />
              </div>
            </div>
          </div>

          {/* Reporter */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Người báo cáo <span className="text-red-500">*</span></label>
              <Input placeholder="Họ và tên" value={reportedBy} onChange={e => setReportedBy(e.target.value)} required />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Đơn vị</label>
              <Input placeholder="VD: Tổ vận hành" value={reportedByDept} onChange={e => setReportedByDept(e.target.value)} />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>Hủy</Button>
            <Button type="submit" size="sm" className="gap-1"><CheckCircle2 className="w-3.5 h-3.5" />Ghi nhận sự kiện</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EmissionMonitoringSection() {
  const [emissionTab, setEmissionTab] = useState<EmissionTab>('monitor');
  const [selectedEvent, setSelectedEvent] = useState<EmissionEvent | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [filterType, setFilterType] = useState<EmissionEventType | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<EmissionStatus | 'all'>('all');
  const [filterSeverity, setFilterSeverity] = useState<EmissionSeverity | 'all'>('all');
  const [filterYear, setFilterYear] = useState(new Date().getFullYear());
  const [filterMonth, setFilterMonth] = useState<number | 'all'>('all');
  const [reportPeriod, setReportPeriod] = useState<'month' | 'quarter' | 'year'>('month');
  const [reportYear, setReportYear] = useState(new Date().getFullYear());
  const [reportMonth, setReportMonth] = useState(new Date().getMonth() + 1);
  const [reportQuarter, setReportQuarter] = useState<1 | 2 | 3 | 4>(Math.ceil((new Date().getMonth() + 1) / 3) as 1 | 2 | 3 | 4);
  const [events, setEvents] = useState<EmissionEvent[]>(EMISSION_EVENTS);

  const handleNewEvent = (e: EmissionEvent) => {
    setEvents(prev => [e, ...prev]);
  };

  const filteredEvents = useMemo(() => {
    return events.filter(ev => {
      if (filterType !== 'all' && ev.emissionType !== filterType) return false;
      if (filterStatus !== 'all' && ev.status !== filterStatus) return false;
      if (filterSeverity !== 'all' && ev.severity !== filterSeverity) return false;
      const evYear = new Date(ev.detectedAt).getFullYear();
      if (evYear !== filterYear) return false;
      if (filterMonth !== 'all') {
        const evMonth = new Date(ev.detectedAt).getMonth() + 1;
        if (evMonth !== filterMonth) return false;
      }
      return true;
    });
  }, [events, filterType, filterStatus, filterSeverity, filterYear, filterMonth]);

  const reportEvents = useMemo(() => {
    return events.filter(ev => {
      const evDate = new Date(ev.detectedAt);
      if (evDate.getFullYear() !== reportYear) return false;
      if (reportPeriod === 'month') return evDate.getMonth() + 1 === reportMonth;
      if (reportPeriod === 'quarter') {
        const q = Math.ceil((evDate.getMonth() + 1) / 3);
        return q === reportQuarter;
      }
      return true;
    });
  }, [events, reportPeriod, reportYear, reportMonth, reportQuarter]);

  const stats = useMemo(() => ({
    total: events.length,
    detected: events.filter(e => e.status === 'detected').length,
    investigating: events.filter(e => e.status === 'investigating').length,
    resolved: events.filter(e => e.status === 'resolved').length,
    reported: events.filter(e => e.status === 'reported').length,
    critical: events.filter(e => e.severity === 'critical').length,
  }), [events]);

  const months = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
  const years = [2024, 2025, 2026];

  const ETABS: { key: EmissionTab; label: string; icon: React.ElementType }[] = [
    { key: 'monitor', label: 'Theo dõi', icon: Eye },
    { key: 'report', label: 'Báo cáo', icon: FileBarChart },
    { key: 'config', label: 'Cấu hình', icon: Settings },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-foreground flex items-center gap-2">
            <Wind className="w-5 h-5 text-primary" />
            Giám sát phát tán khói bụi
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">Theo dõi, ghi nhận và báo cáo sự kiện phát tán khói, bụi</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8">
            <Download className="w-3.5 h-3.5" />Xuất báo cáo
          </Button>
          <Button size="sm" className="gap-1.5 text-xs h-8" onClick={() => setShowNewForm(true)}>
            <Plus className="w-3.5 h-3.5" />Ghi nhận sự kiện
          </Button>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-0.5 border-b border-border overflow-x-auto">
        {ETABS.map(t => (
          <button key={t.key} onClick={() => setEmissionTab(t.key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-xs border-b-2 flex-shrink-0 transition-colors ${emissionTab === t.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            <t.icon className="w-3.5 h-3.5" />{t.label}
          </button>
        ))}
      </div>

      {/* ══ SUB-TAB: THEO DOI ══ */}
      {emissionTab === 'monitor' && (
        <div className="space-y-5">
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0"><AlertTriangle className="w-5 h-5 text-primary" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Tổng sự kiện</p>
                  <p className="text-2xl text-foreground">{stats.total}</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0"><AlertTriangle className="w-5 h-5 text-red-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Đang xử lý</p>
                  <p className="text-2xl text-red-700">{stats.detected + stats.investigating}</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0"><CheckCircle2 className="w-5 h-5 text-green-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Đã giải quyết</p>
                  <p className="text-2xl text-green-700">{stats.resolved}</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0"><Send className="w-5 h-5 text-blue-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Đã báo cáo CQ</p>
                  <p className="text-2xl text-blue-700">{stats.reported}</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Filters */}
          <Card className="p-4">
            <div className="flex flex-wrap gap-3 items-end">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Năm</label>
                <select className="border border-border rounded-md px-2 py-1.5 text-xs bg-background" value={filterYear} onChange={e => setFilterYear(+e.target.value)}>
                  {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Tháng</label>
                <select className="border border-border rounded-md px-2 py-1.5 text-xs bg-background" value={filterMonth} onChange={e => setFilterMonth(e.target.value === 'all' ? 'all' : +e.target.value)}>
                  <option value="all">Tất cả</option>
                  {months.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Loại</label>
                <select className="border border-border rounded-md px-2 py-1.5 text-xs bg-background" value={filterType} onChange={e => setFilterType(e.target.value as EmissionEventType | 'all')}>
                  <option value="all">Tất cả</option>
                  <option value="smoke">Khói</option>
                  <option value="dust">Bụi</option>
                  <option value="fugitive">Phát tán</option>
                  <option value="odor">Mùi</option>
                  <option value="other">Khác</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Mức độ</label>
                <select className="border border-border rounded-md px-2 py-1.5 text-xs bg-background" value={filterSeverity} onChange={e => setFilterSeverity(e.target.value as EmissionSeverity | 'all')}>
                  <option value="all">Tất cả</option>
                  <option value="low">Thấp</option>
                  <option value="medium">Trung bình</option>
                  <option value="high">Cao</option>
                  <option value="critical">Nghiêm trọng</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Trạng thái</label>
                <select className="border border-border rounded-md px-2 py-1.5 text-xs bg-background" value={filterStatus} onChange={e => setFilterStatus(e.target.value as EmissionStatus | 'all')}>
                  <option value="all">Tất cả</option>
                  <option value="detected">Phát hiện</option>
                  <option value="investigating">Đang điều tra</option>
                  <option value="resolved">Đã giải quyết</option>
                  <option value="reported">Đã báo cáo CQ</option>
                </select>
              </div>
            </div>
          </Card>

          {/* Event list */}
          <div>
            <p className="text-xs text-muted-foreground mb-2">Hiển thị {filteredEvents.length} sự kiện</p>
            {filteredEvents.length === 0 ? (
              <Card className="p-10 text-center">
                <Wind className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Không có sự kiện nào phù hợp với bộ lọc</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredEvents.map(ev => (
                  <EmissionCard key={ev.id} event={ev} onClick={() => setSelectedEvent(ev)} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══ SUB-TAB: BAO CAO ══ */}
      {emissionTab === 'report' && (
        <div className="space-y-5">
          <Card className="p-4">
            <div className="flex flex-wrap gap-3 items-end">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Kỳ báo cáo</label>
                <div className="flex gap-1.5">
                  {(['month', 'quarter', 'year'] as const).map(p => (
                    <button key={p} onClick={() => setReportPeriod(p)}
                      className={`px-3 py-1.5 rounded-md text-xs border transition-colors ${reportPeriod === p ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:border-primary/50'}`}>
                      {p === 'month' ? 'Tháng' : p === 'quarter' ? 'Quý' : 'Năm'}
                    </button>
                  ))}
                </div>
              </div>
              {reportPeriod === 'month' && (
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Tháng</label>
                  <select className="border border-border rounded-md px-2 py-1.5 text-xs bg-background" value={reportMonth} onChange={e => setReportMonth(+e.target.value)}>
                    {months.map((m, i) => <option key={i} value={i + 1}>{m} {reportYear}</option>)}
                  </select>
                </div>
              )}
              {reportPeriod === 'quarter' && (
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Quý</label>
                  <select className="border border-border rounded-md px-2 py-1.5 text-xs bg-background" value={reportQuarter} onChange={e => setReportQuarter(+e.target.value as 1 | 2 | 3 | 4)}>
                    <option value={1}>Quý I</option>
                    <option value={2}>Quý II</option>
                    <option value={3}>Quý III</option>
                    <option value={4}>Quý IV</option>
                  </select>
                </div>
              )}
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Năm</label>
                <select className="border border-border rounded-md px-2 py-1.5 text-xs bg-background" value={reportYear} onChange={e => setReportYear(+e.target.value)}>
                  {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <Button size="sm" className="gap-1.5 h-8 text-xs" onClick={() => {}}>
                <Download className="w-3.5 h-3.5" />Xuất PDF
              </Button>
            </div>
          </Card>

          {/* Report summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Tổng sự kiện', value: reportEvents.length, color: 'text-foreground' },
              { label: 'Khói', value: reportEvents.filter(e => e.emissionType === 'smoke').length, color: 'text-gray-700' },
              { label: 'Bụi', value: reportEvents.filter(e => e.emissionType === 'dust').length, color: 'text-yellow-700' },
              { label: 'Phát tán', value: reportEvents.filter(e => e.emissionType === 'fugitive').length, color: 'text-orange-700' },
            ].map((item, i) => (
              <Card key={i} className="p-4 text-center">
                <p className="text-2xl font-bold text-foreground">{item.value}</p>
                <p className="text-xs text-muted-foreground">{item.label}</p>
              </Card>
            ))}
          </div>

          {/* Report table */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium text-foreground">
                Chi tiết sự kiện trong kỳ
              </h4>
              <span className="text-xs text-muted-foreground">{reportEvents.length} sự kiện</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="text-left py-2 px-2">Mã</th>
                    <th className="text-left py-2 px-2">Ngày</th>
                    <th className="text-left py-2 px-2">Vị trí</th>
                    <th className="text-center py-2 px-2">Loại</th>
                    <th className="text-center py-2 px-2">Mức độ</th>
                    <th className="text-center py-2 px-2">Trạng thái</th>
                    <th className="text-center py-2 px-2">Ảnh/Video</th>
                  </tr>
                </thead>
                <tbody>
                  {reportEvents.map(ev => (
                    <tr key={ev.id} className="border-b border-border hover:bg-muted/10">
                      <td className="py-2 px-2 font-mono text-primary">{ev.eventCode}</td>
                      <td className="py-2 px-2 text-muted-foreground">{new Date(ev.detectedAt).toLocaleDateString('vi-VN')}</td>
                      <td className="py-2 px-2 text-foreground max-w-48 truncate">{ev.sourceLocation}</td>
                      <td className="py-2 px-2 text-center"><EmissionBadge type={ev.emissionType} /></td>
                      <td className="py-2 px-2 text-center"><SeverityBadge severity={ev.severity} /></td>
                      <td className="py-2 px-2 text-center"><EmissionStatusBadge status={ev.status} /></td>
                      <td className="py-2 px-2 text-center text-muted-foreground">
                        {ev.attachments.length > 0 ? `${ev.attachments.filter(a => a.type === 'image').length} ảnh` : '-'}
                      </td>
                    </tr>
                  ))}
                  {reportEvents.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-muted-foreground">Không có sự kiện trong kỳ này</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ══ SUB-TAB: CAU HINH ══ */}
      {emissionTab === 'config' && (
        <div className="space-y-5">
          <Card className="p-5">
            <h4 className="text-sm font-medium text-foreground mb-4 flex items-center gap-2">
              <Settings className="w-4 h-4" />Cài đặt cảnh báo
            </h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                <div>
                  <p className="text-sm text-foreground">Ngưỡng cảnh báo khói đen</p>
                  <p className="text-xs text-muted-foreground">Cảnh báo khi phát hiện khói đen từ ống khói</p>
                </div>
                <select className="border border-border rounded-md px-2 py-1.5 text-xs bg-background">
                  <option>Bật</option>
                  <option>Tắt</option>
                </select>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                <div>
                  <p className="text-sm text-foreground">Thông báo qua email</p>
                  <p className="text-xs text-muted-foreground">Gửi email khi có sự kiện mới</p>
                </div>
                <select className="border border-border rounded-md px-2 py-1.5 text-xs bg-background">
                  <option>Tắt</option>
                  <option>Bật</option>
                </select>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                <div>
                  <p className="text-sm text-foreground">Báo cáo tự động hàng tháng</p>
                  <p className="text-xs text-muted-foreground">Gửi báo cáo cho lãnh đạo mỗi tháng</p>
                </div>
                <select className="border border-border rounded-md px-2 py-1.5 text-xs bg-background">
                  <option>Tắt</option>
                  <option>Bật</option>
                </select>
              </div>
            </div>
          </Card>
          <Card className="p-5">
            <h4 className="text-sm font-medium text-foreground mb-4 flex items-center gap-2">
              <MapPin className="w-4 h-4" />Vị trí giám sát
            </h4>
            <div className="space-y-2">
              {['Ống khói Lò hơi số 1', 'Ống khói Lò hơi số 2', 'Khu vực nạp than', 'Công đoạn nẹp sơn', 'Kho thành phẩm'].map((loc, i) => (
                <div key={i} className="flex items-center gap-2 p-2.5 rounded-lg border border-border">
                  <div className="w-6 h-6 rounded bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-3 h-3 text-primary" />
                  </div>
                  <span className="text-sm text-foreground">{loc}</span>
                  <span className="ml-auto text-xs text-muted-foreground">Đang giám sát</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Modals */}
      {selectedEvent && (
        <EmissionDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      )}
      {showNewForm && (
        <NewEventForm onClose={() => setShowNewForm(false)} onSave={handleNewEvent} />
      )}
    </div>
  );
}

