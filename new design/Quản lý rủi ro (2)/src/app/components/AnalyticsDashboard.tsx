// ─── HSSE Analytics & Trend Forecast Dashboard ───────────────────────────────
import { useState } from 'react';
import { Card } from './ui/card';
import {
  TrendingUp, TrendingDown, Minus, AlertTriangle, BarChart3, Activity,
  Target, Zap, Clock, Calendar, Award, ChevronUp, ChevronDown,
  Shield, GraduationCap, FileText, Search, CheckSquare, HardHat,
  Leaf, HeartPulse, XCircle, CheckCircle2, Info, RefreshCw,
  ArrowRight, Users, Building2, MapPin, TriangleAlert,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
type Period = 'q1' | 'q2ytd' | 'ytd' | '12m';
type AnalyticsTab = 'overview' | 'incidents' | 'capa' | 'training' | 'alerts';

// ─── Static Data ──────────────────────────────────────────────────────────────
const MONTHS = ['T1', 'T2', 'T3', 'T4', 'T5'];
const MONTHS_FULL = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5'];

const MONTHLY = {
  incidents:     [3, 2, 4, 1, 2],
  nearMiss:      [5, 7, 4, 8, 6],
  capaOpen:      [8, 7, 9, 6, 7],
  capaClosedPct: [72, 68, 75, 71, 78],
  trainingPct:   [68, 71, 74, 76, 78],
  permitsIssued: [24, 31, 28, 35, 29],
  complianceScore:[79, 78, 81, 80, 82],
  ltifr:         [0.91, 0.88, 0.95, 0.85, 0.82],
};

const INCIDENT_TYPES = [
  { type: 'Ngã / Trượt / Té', count: 5, pct: 42, color: 'bg-orange-500' },
  { type: 'Hóa chất', count: 2, pct: 17, color: 'bg-purple-500' },
  { type: 'Thiết bị / Máy móc', count: 2, pct: 17, color: 'bg-blue-500' },
  { type: 'Điện', count: 2, pct: 17, color: 'bg-yellow-500' },
  { type: 'Khác', count: 1, pct: 8, color: 'bg-gray-400' },
];

const AREA_PERFORMANCE = [
  { area: 'PX Hóa chất', incidents: 1, compliance: 91, capaOverdue: 0, ltifr: 0.0, trend: 'up', risk: 'low' },
  { area: 'PX Sản xuất B', incidents: 2, compliance: 82, capaOverdue: 1, ltifr: 0.48, trend: 'stable', risk: 'medium' },
  { area: 'Bảo trì', incidents: 2, compliance: 79, capaOverdue: 2, ltifr: 0.62, trend: 'stable', risk: 'medium' },
  { area: 'PX Sản xuất A', incidents: 4, compliance: 73, capaOverdue: 3, ltifr: 1.02, trend: 'down', risk: 'high' },
  { area: 'Kho vận', incidents: 3, compliance: 68, capaOverdue: 4, ltifr: 1.35, trend: 'down', risk: 'high' },
];

const ROOT_CAUSES = [
  { cause: 'Không tuân thủ PPE / BHLĐ', count: 8, modules: ['Kiểm tra', 'Sự cố'], color: 'bg-red-500' },
  { cause: 'Thiếu đào tạo / tái đào tạo định kỳ', count: 6, modules: ['Đào tạo', 'Sự cố'], color: 'bg-orange-500' },
  { cause: 'Không kiểm tra thiết bị trước ca làm việc', count: 5, modules: ['Kiểm tra', 'CAPA'], color: 'bg-yellow-500' },
  { cause: 'Quy trình an toàn chưa đầy đủ / lỗi thời', count: 4, modules: ['Rủi ro', 'CAPA'], color: 'bg-blue-500' },
  { cause: 'Giám sát hiện trường không đủ', count: 3, modules: ['Kiểm tra', 'Sự cố'], color: 'bg-purple-500' },
  { cause: 'Điều kiện môi trường / thời tiết', count: 2, modules: ['Sự cố', 'Môi trường'], color: 'bg-green-500' },
];

const CONTRACTOR_RISK = [
  { name: 'An Phát', code: 'NT-001', rating: 'A', score: 92, incidents: 0, missingCerts: 2, trend: 'stable', risk: 'low' },
  { name: 'Cơ điện MN', code: 'NT-002', rating: 'B', score: 78, incidents: 1, missingCerts: 3, trend: 'stable', risk: 'medium' },
  { name: 'CK Tiến Phát', code: 'NT-006', rating: 'B', score: 71, incidents: 0, missingCerts: 1, trend: 'up', risk: 'low' },
  { name: 'BĐ Đông SG', code: 'NT-003', rating: 'C', score: 62, incidents: 1, missingCerts: 4, trend: 'down', risk: 'high' },
  { name: 'Vệ sinh Sạch', code: 'NT-004', rating: 'D', score: 45, incidents: 2, missingCerts: 9, trend: 'down', risk: 'critical' },
  { name: 'Điện Phú Thịnh', code: 'NT-005', rating: 'F', score: 32, incidents: 1, missingCerts: 10, trend: 'down', risk: 'critical' },
];

const TRAINING_BY_DEPT = [
  { dept: 'Phòng HSSE', completion: 100, trainees: 8, expiring: 0 },
  { dept: 'PX Hóa chất', completion: 95, trainees: 22, expiring: 1 },
  { dept: 'Bảo trì', completion: 88, trainees: 18, expiring: 3 },
  { dept: 'PX Sản xuất B', completion: 82, trainees: 35, expiring: 4 },
  { dept: 'PX Sản xuất A', completion: 75, trainees: 42, expiring: 6 },
  { dept: 'Kho vận', completion: 61, trainees: 20, expiring: 5 },
];

const EARLY_WARNINGS = [
  { level: 'red', module: 'Nhà thầu', title: 'NT Vệ sinh Sạch: Đình chỉ – 9 chứng chỉ thiếu', detail: 'Tất cả nhân sự chưa có ATLD, HAZMAT, PPE training. Không đủ điều kiện thi công.', action: 'Yêu cầu nộp kế hoạch đào tạo trong 7 ngày' },
  { level: 'red', module: 'Sự cố', title: 'PX Sản xuất A: LTIFR = 1.02 — Vượt ngưỡng mục tiêu', detail: '4 sự cố YTD, 3 CAPA quá hạn. Tần suất tăng so với cùng kỳ 2025.', action: 'Lên kế hoạch kiểm tra đột xuất và họp HSSE khẩn' },
  { level: 'orange', module: 'CAPA', title: 'Kho vận: 4 CAPA quá hạn — lặp lại lần 3', detail: 'Vấn đề PPE và giá kệ tái diễn. CAPA-003, CAPA-007 quá hạn >14 ngày.', action: 'Báo cáo leo thang lên GĐ Sản xuất' },
  { level: 'orange', module: 'Thiết bị', title: '3 máy móc tại PX A hết hạn kiểm định kỹ thuật', detail: 'Máy ép #4, #7 và cẩu xưởng #2 chưa được kiểm định theo kế hoạch Q2/2026.', action: 'Liên hệ đơn vị kiểm định trước 15/06/2026' },
  { level: 'yellow', module: 'Đào tạo', title: '8 chứng chỉ nhân sự nhà thầu hết hạn trước 01/07', detail: 'Bao gồm LOTO, Làm việc trên cao, Sơ cấp cứu (các nhà thầu NT-002, NT-003).', action: 'Thông báo yêu cầu gia hạn tới các nhà thầu' },
  { level: 'yellow', module: 'Sức khỏe', title: '5 NLĐ khu vực hóa chất đến hạn khám định kỳ', detail: 'Chưa lên lịch khám sức khỏe Q2/2026. Theo quy định TT32/2021 phải thực hiện trong 30 ngày.', action: 'Lên lịch khám và thông báo trước 15/06' },
  { level: 'yellow', module: 'Môi trường', title: 'Kết quả quan trắc bụi PM2.5 tháng 5 vượt 92% ngưỡng', detail: 'Phân xưởng SX A: 46 µg/m³ (ngưỡng 50). Xu hướng tăng 3 tháng liên tiếp.', action: 'Kiểm tra hệ thống thông gió và hút bụi' },
];

const COMPLIANCE_MODULES = [
  { name: 'Quản lý Rủi ro', score: 88, target: 90, weight: 15, trend: 'up', icon: Target },
  { name: 'Quản lý Sự cố', score: 84, target: 85, weight: 15, trend: 'stable', icon: AlertTriangle },
  { name: 'CAPA & Khắc phục', score: 71, target: 85, weight: 15, trend: 'up', icon: CheckSquare },
  { name: 'Đào tạo & Chứng chỉ', score: 78, target: 90, weight: 15, trend: 'up', icon: GraduationCap },
  { name: 'Giấy phép Làm việc', score: 94, target: 95, weight: 10, trend: 'stable', icon: FileText },
  { name: 'Kiểm tra Hiện trường', score: 82, target: 85, weight: 10, trend: 'up', icon: Search },
  { name: 'Nhà thầu HSSE', score: 68, target: 80, weight: 10, trend: 'down', icon: HardHat },
  { name: 'Quan trắc Môi trường', score: 91, target: 95, weight: 5, trend: 'stable', icon: Leaf },
  { name: 'Sức khỏe Nghề nghiệp', score: 79, target: 85, weight: 5, trend: 'stable', icon: HeartPulse },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function TrendIcon({ trend, size = 'sm' }: { trend: 'up' | 'down' | 'stable'; size?: 'sm' | 'lg' }) {
  const cls = size === 'lg' ? 'w-5 h-5' : 'w-3.5 h-3.5';
  if (trend === 'up') return <TrendingUp className={`${cls} text-green-500`} />;
  if (trend === 'down') return <TrendingDown className={`${cls} text-red-500`} />;
  return <Minus className={`${cls} text-gray-400`} />;
}

function RiskBadge({ risk }: { risk: string }) {
  const map: Record<string, string> = {
    low: 'bg-green-100 text-green-700', medium: 'bg-yellow-100 text-yellow-700',
    high: 'bg-orange-100 text-orange-700', critical: 'bg-red-100 text-red-700',
  };
  const label: Record<string, string> = {
    low: 'Thấp', medium: 'TB', high: 'Cao', critical: 'Nghiêm trọng',
  };
  return <span className={`px-1.5 py-0.5 rounded text-[10px] ${map[risk] || 'bg-gray-100 text-gray-500'}`}>{label[risk] || risk}</span>;
}

function MiniBar({ value, max = 100, color }: { value: number; max?: number; color: string }) {
  return (
    <div className="w-full bg-gray-100 rounded-full h-1.5">
      <div className={`h-1.5 rounded-full ${color}`} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
    </div>
  );
}

// ─── KPI Card ────────────────────────────────────────────────────────────────
function KpiCard({ icon: Icon, label, value, unit, delta, deltaLabel, deltaGood, color, sub }: {
  icon: React.ElementType; label: string; value: string | number; unit?: string;
  delta?: string; deltaLabel?: string; deltaGood?: boolean; color: string; sub?: string;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
          <Icon className="w-4.5 h-4.5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-muted-foreground leading-tight">{label}</p>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-2xl text-foreground leading-tight">{value}</span>
            {unit && <span className="text-xs text-muted-foreground">{unit}</span>}
          </div>
          {delta && (
            <div className={`flex items-center gap-1 mt-0.5 text-[10px] ${deltaGood ? 'text-green-600' : 'text-red-600'}`}>
              {deltaGood ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
              <span>{delta} {deltaLabel}</span>
            </div>
          )}
          {sub && <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>}
        </div>
      </div>
    </Card>
  );
}

// ─── Monthly Bar Chart ────────────────────────────────────────────────────────
function MonthlyBarChart({ data, label, color, maxVal, unit = '' }: {
  data: number[]; label: string; color: string; maxVal: number; unit?: string;
}) {
  return (
    <div>
      <p className="text-xs text-muted-foreground mb-3">{label}</p>
      <div className="flex items-end gap-1.5 h-28">
        {data.map((v, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <span className="text-[10px] text-muted-foreground">{v}{unit}</span>
            <div className="w-full rounded-t-sm flex items-end" style={{ height: '72px' }}>
              <div
                className={`w-full rounded-t-sm ${color}`}
                style={{ height: `${Math.max(4, (v / maxVal) * 72)}px` }}
              />
            </div>
            <span className="text-[10px] text-muted-foreground">{MONTHS[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function AnalyticsDashboard() {
  const [activeTab, setActiveTab] = useState<AnalyticsTab>('overview');
  const [timePeriod, setTimePeriod] = useState<Period>('ytd');

  const totalIncidents = MONTHLY.incidents.reduce((s, v) => s + v, 0);
  const totalNearMiss = MONTHLY.nearMiss.reduce((s, v) => s + v, 0);
  const latestLTIFR = MONTHLY.ltifr[MONTHLY.ltifr.length - 1];
  const latestTraining = MONTHLY.trainingPct[MONTHLY.trainingPct.length - 1];
  const latestCAPAClosure = MONTHLY.capaClosedPct[MONTHLY.capaClosedPct.length - 1];
  const latestCompliance = MONTHLY.complianceScore[MONTHLY.complianceScore.length - 1];
  const redAlerts = EARLY_WARNINGS.filter(w => w.level === 'red').length;
  const orangeAlerts = EARLY_WARNINGS.filter(w => w.level === 'orange').length;
  const yellowAlerts = EARLY_WARNINGS.filter(w => w.level === 'yellow').length;

  const tabs: { key: AnalyticsTab; label: string; icon: React.ElementType }[] = [
    { key: 'overview', label: 'Tổng quan', icon: BarChart3 },
    { key: 'incidents', label: 'Sự cố & Rủi ro', icon: AlertTriangle },
    { key: 'capa', label: 'CAPA & Tuân thủ', icon: CheckSquare },
    { key: 'training', label: 'Đào tạo & Nhà thầu', icon: GraduationCap },
    { key: 'alerts', label: `Cảnh báo sớm (${redAlerts + orangeAlerts + yellowAlerts})`, icon: Zap },
  ];

  return (
    <div className="space-y-5">
      {/* ── Header ── */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="flex items-center gap-2">
            <Activity className="w-6 h-6 text-primary" />
            Dashboard Phân tích Xu hướng & Dự báo HSSE
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Tổng hợp dữ liệu xuyên suốt 12 phân hệ · Cập nhật: 29/05/2026 08:00
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {([
            { key: 'q1', label: 'Q1/2026' },
            { key: 'q2ytd', label: 'Q2 (đến nay)' },
            { key: 'ytd', label: '2026 YTD' },
            { key: '12m', label: '12 tháng' },
          ] as { key: Period; label: string }[]).map(p => (
            <button
              key={p.key}
              onClick={() => setTimePeriod(p.key)}
              className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${timePeriod === p.key ? 'bg-primary text-white border-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}
            >
              {p.label}
            </button>
          ))}
          <button className="px-3 py-1.5 rounded-lg text-xs border border-border text-muted-foreground hover:text-foreground flex items-center gap-1">
            <RefreshCw className="w-3 h-3" />Làm mới
          </button>
        </div>
      </div>

      {/* ── Alert Banner ── */}
      {(redAlerts > 0 || orangeAlerts > 0) && (
        <div className="flex items-start gap-3 p-3 rounded-xl border border-red-300 bg-red-50/60">
          <Zap className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm text-red-700">
              <strong>Cảnh báo hoạt động:</strong>{' '}
              {redAlerts > 0 && <span className="mr-2">{redAlerts} cảnh báo đỏ cần xử lý ngay</span>}
              {orangeAlerts > 0 && <span className="mr-2">{orangeAlerts} cảnh báo cam cần theo dõi</span>}
              {yellowAlerts > 0 && <span>{yellowAlerts} cảnh báo vàng</span>}
            </p>
          </div>
          <button onClick={() => setActiveTab('alerts')} className="text-xs text-red-700 underline flex-shrink-0">Xem chi tiết</button>
        </div>
      )}

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <KpiCard icon={AlertTriangle} label="Tổng sự cố YTD" value={totalIncidents}
          delta="-2" deltaLabel="so cùng kỳ" deltaGood={true}
          color="bg-red-100 text-red-600" sub={`${totalNearMiss} near-miss`} />
        <KpiCard icon={Activity} label="LTIFR (tháng 5)" value={latestLTIFR.toFixed(2)}
          delta="-0.09" deltaLabel="so T4" deltaGood={true}
          color="bg-orange-100 text-orange-600" sub="Mục tiêu < 1.0" />
        <KpiCard icon={CheckSquare} label="CAPA đúng hạn" value={latestCAPAClosure} unit="%"
          delta="+7%" deltaLabel="so T4" deltaGood={true}
          color="bg-blue-100 text-blue-600" sub="Mục tiêu 85%" />
        <KpiCard icon={GraduationCap} label="Hoàn thành đào tạo" value={latestTraining} unit="%"
          delta="+2%" deltaLabel="so T4" deltaGood={true}
          color="bg-green-100 text-green-600" sub="Mục tiêu 90%" />
        <KpiCard icon={FileText} label="GPLV đúng quy trình" value={94} unit="%"
          delta="+1%" deltaLabel="so T4" deltaGood={true}
          color="bg-purple-100 text-purple-600" sub="Mục tiêu 95%" />
        <KpiCard icon={Target} label="Điểm tuân thủ HSSE" value={latestCompliance}
          delta="+2" deltaLabel="so T4" deltaGood={true}
          color="bg-primary/10 text-primary" sub="/100 điểm" />
      </div>

      {/* ── Tab Bar ── */}
      <div className="flex gap-0.5 border-b border-border overflow-x-auto">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-xs border-b-2 flex-shrink-0 transition-colors ${activeTab === t.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
          >
            <t.icon className="w-3.5 h-3.5" />{t.label}
          </button>
        ))}
      </div>

      {/* ════════════ TAB: OVERVIEW ════════════ */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          {/* Performance index chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card className="p-5">
              <h4 className="text-sm text-foreground mb-1 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-primary" />Xu hướng sự cố & near-miss 2026
              </h4>
              <p className="text-xs text-muted-foreground mb-4">So sánh số sự cố và near-miss ghi nhận hàng tháng</p>
              <div className="space-y-4">
                <MonthlyBarChart data={MONTHLY.incidents} label="Sự cố thực tế" color="bg-red-400" maxVal={6} />
                <MonthlyBarChart data={MONTHLY.nearMiss} label="Near-miss / Tình huống nguy hiểm" color="bg-yellow-400" maxVal={10} />
              </div>
            </Card>

            <Card className="p-5">
              <h4 className="text-sm text-foreground mb-1 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />Chỉ số hiệu quả HSSE tổng hợp
              </h4>
              <p className="text-xs text-muted-foreground mb-4">Điểm tuân thủ tổng hợp (0–100) và tỷ lệ CAPA đúng hạn</p>
              <div className="space-y-4">
                <MonthlyBarChart data={MONTHLY.complianceScore} label="Điểm tuân thủ HSSE /100" color="bg-primary/70" maxVal={100} />
                <MonthlyBarChart data={MONTHLY.capaClosedPct} label="Tỷ lệ CAPA đóng đúng hạn (%)" color="bg-blue-400" maxVal={100} unit="%" />
              </div>
            </Card>
          </div>

          {/* Module compliance table */}
          <Card className="p-5">
            <h4 className="text-sm text-foreground mb-1 flex items-center gap-2">
              <Award className="w-4 h-4 text-primary" />Điểm tuân thủ theo từng phân hệ
            </h4>
            <p className="text-xs text-muted-foreground mb-4">So sánh điểm đạt thực tế với mục tiêu theo trọng số — Tháng 5/2026</p>
            <div className="space-y-2">
              {COMPLIANCE_MODULES.map(m => {
                const gap = m.score - m.target;
                const Icon = m.icon;
                return (
                  <div key={m.name} className="flex items-center gap-3 py-1">
                    <Icon className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                    <span className="text-xs text-foreground w-44 flex-shrink-0">{m.name}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="flex-1 relative h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-2 rounded-full ${m.score >= m.target ? 'bg-green-500' : m.score >= m.target - 10 ? 'bg-yellow-400' : 'bg-red-400'}`}
                            style={{ width: `${m.score}%` }}
                          />
                          <div className="absolute top-0 h-2 w-0.5 bg-blue-400/80" style={{ left: `${m.target}%` }} />
                        </div>
                        <span className={`text-xs w-10 text-right flex-shrink-0 ${m.score >= m.target ? 'text-green-600' : 'text-red-600'}`}>{m.score}/100</span>
                        <span className="text-[10px] text-muted-foreground w-16 flex-shrink-0">MT: {m.target}</span>
                        <TrendIcon trend={m.trend} />
                        {gap < 0 && <span className="text-[10px] text-red-600 flex-shrink-0">{gap}</span>}
                        {gap >= 0 && <span className="text-[10px] text-green-600 flex-shrink-0">+{gap}</span>}
                      </div>
                    </div>
                    <span className="text-[10px] text-muted-foreground flex-shrink-0 w-14 text-right">TT: {m.weight}%</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 pt-3 border-t border-border flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><div className="w-3 h-1.5 rounded bg-blue-400/80 inline-block" />Đường mục tiêu</span>
              <span className="flex items-center gap-1.5"><div className="w-3 h-1.5 rounded bg-green-500 inline-block" />Đạt mục tiêu</span>
              <span className="flex items-center gap-1.5"><div className="w-3 h-1.5 rounded bg-yellow-400 inline-block" />Gần đạt (–10)</span>
              <span className="flex items-center gap-1.5"><div className="w-3 h-1.5 rounded bg-red-400 inline-block" />Cần cải thiện</span>
            </div>
          </Card>

          {/* Prediction / Forecast */}
          <Card className="p-5 border-primary/20 bg-primary/5">
            <h4 className="text-sm text-foreground mb-1 flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />Dự báo xu hướng — Tháng 6/2026
            </h4>
            <p className="text-xs text-muted-foreground mb-4">Dự báo dựa trên xu hướng 5 tháng đầu năm và dữ liệu cùng kỳ 2025</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: 'Sự cố dự báo T6', value: '1–3', color: 'text-orange-600', icon: AlertTriangle, note: 'Giảm nếu xử lý CAPA tồn đọng' },
                { label: 'LTIFR dự báo T6', value: '0.76–0.85', color: 'text-green-600', icon: Activity, note: 'Xu hướng cải thiện nhẹ' },
                { label: 'CAPA đúng hạn T6', value: '80–85%', color: 'text-blue-600', icon: CheckSquare, note: 'Tăng nếu leo thang Kho vận' },
                { label: 'Đào tạo HT T6', value: '80–82%', color: 'text-green-600', icon: GraduationCap, note: 'Tiếp tục xu hướng tăng' },
              ].map(f => {
                const FIcon = f.icon;
                return (
                  <div key={f.label} className="p-3 rounded-xl bg-white/60 border border-primary/10">
                    <div className="flex items-center gap-2 mb-1">
                      <FIcon className={`w-4 h-4 ${f.color} flex-shrink-0`} />
                      <p className="text-xs text-muted-foreground">{f.label}</p>
                    </div>
                    <p className={`text-lg ${f.color}`}>{f.value}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{f.note}</p>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
              <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>Dự báo mang tính tham khảo dựa trên hồi quy tuyến tính 5 tháng + điều chỉnh theo yếu tố mùa vụ và kế hoạch triển khai các CAPA đang chờ xử lý.</span>
            </div>
          </Card>
        </div>
      )}

      {/* ════════════ TAB: INCIDENTS ════════════ */}
      {activeTab === 'incidents' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Incident type distribution */}
            <Card className="p-5">
              <h4 className="text-sm text-foreground mb-4 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-orange-500" />Phân bổ sự cố theo loại — YTD 2026
              </h4>
              <div className="space-y-3">
                {INCIDENT_TYPES.map(t => (
                  <div key={t.type}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-foreground">{t.type}</span>
                      <span className="text-muted-foreground">{t.count} vụ ({t.pct}%)</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-2 rounded-full ${t.color}`} style={{ width: `${t.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-3 border-t border-border grid grid-cols-3 gap-2 text-xs">
                <div className="p-2 bg-muted/20 rounded-lg text-center">
                  <p className="text-2xl text-foreground">{totalIncidents}</p>
                  <p className="text-muted-foreground">Tổng sự cố</p>
                </div>
                <div className="p-2 bg-yellow-50/50 rounded-lg text-center">
                  <p className="text-2xl text-yellow-600">{totalNearMiss}</p>
                  <p className="text-muted-foreground">Near-miss</p>
                </div>
                <div className="p-2 bg-red-50/50 rounded-lg text-center">
                  <p className="text-2xl text-red-600">1</p>
                  <p className="text-muted-foreground">Tử vong</p>
                </div>
              </div>
            </Card>

            {/* Near-miss vs actual ratio */}
            <Card className="p-5">
              <h4 className="text-sm text-foreground mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-500" />Tỷ lệ Near-miss / Sự cố thực tế
              </h4>
              <div className="space-y-3">
                {MONTHS_FULL.map((m, i) => {
                  const total = MONTHLY.incidents[i] + MONTHLY.nearMiss[i];
                  const incPct = Math.round(MONTHLY.incidents[i] / total * 100);
                  const nmPct = 100 - incPct;
                  return (
                    <div key={m}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-foreground">{m}</span>
                        <span className="text-muted-foreground">{MONTHLY.incidents[i]} SV · {MONTHLY.nearMiss[i]} NM</span>
                      </div>
                      <div className="h-3 bg-gray-100 rounded-full overflow-hidden flex">
                        <div className="bg-red-400 rounded-l-full" style={{ width: `${incPct}%` }} />
                        <div className="bg-yellow-300 rounded-r-full" style={{ width: `${nmPct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-red-400" />Sự cố thực tế</span>
                <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-yellow-300" />Near-miss</span>
              </div>
              <div className="mt-3 pt-3 border-t border-border text-xs text-muted-foreground flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span>Tỷ lệ NM/SV 2.5:1 (mục tiêu ≥ 3:1) — cần khuyến khích báo cáo near-miss nhiều hơn để nâng văn hóa HSSE.</span>
              </div>
            </Card>
          </div>

          {/* Area comparison */}
          <Card className="p-5">
            <h4 className="text-sm text-foreground mb-1 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />So sánh hiệu quả HSSE theo khu vực / đơn vị
            </h4>
            <p className="text-xs text-muted-foreground mb-4">Xếp hạng theo điểm tuân thủ — 2026 YTD</p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="border-b border-border text-muted-foreground">
                  <tr>
                    <th className="text-left py-2 px-2">Khu vực / Đơn vị</th>
                    <th className="text-center py-2 px-2">Sự cố YTD</th>
                    <th className="text-center py-2 px-2">LTIFR</th>
                    <th className="text-center py-2 px-2">Tuân thủ</th>
                    <th className="text-center py-2 px-2">CAPA quá hạn</th>
                    <th className="text-center py-2 px-2">Xu hướng</th>
                    <th className="text-center py-2 px-2">Đánh giá</th>
                  </tr>
                </thead>
                <tbody>
                  {AREA_PERFORMANCE.sort((a, b) => b.compliance - a.compliance).map(a => (
                    <tr key={a.area} className="border-b border-border/50 hover:bg-muted/10">
                      <td className="py-2.5 px-2 text-foreground">{a.area}</td>
                      <td className="py-2.5 px-2 text-center">
                        <span className={a.incidents >= 3 ? 'text-red-600' : a.incidents > 0 ? 'text-orange-600' : 'text-green-600'}>
                          {a.incidents}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        <span className={a.ltifr > 1 ? 'text-red-600' : a.ltifr > 0.5 ? 'text-yellow-600' : 'text-green-600'}>
                          {a.ltifr.toFixed(2)}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        <div className="flex items-center gap-1.5">
                          <MiniBar value={a.compliance} color={a.compliance >= 85 ? 'bg-green-500' : a.compliance >= 70 ? 'bg-yellow-400' : 'bg-red-400'} />
                          <span className={a.compliance >= 85 ? 'text-green-600' : a.compliance >= 70 ? 'text-yellow-600' : 'text-red-600'}>{a.compliance}%</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        {a.capaOverdue > 0 ? (
                          <span className={`${a.capaOverdue >= 3 ? 'text-red-600' : 'text-orange-600'}`}>{a.capaOverdue} CAPA</span>
                        ) : <span className="text-green-600">—</span>}
                      </td>
                      <td className="py-2.5 px-2 text-center"><TrendIcon trend={a.trend} /></td>
                      <td className="py-2.5 px-2 text-center"><RiskBadge risk={a.risk} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* LTIFR trend */}
          <Card className="p-5">
            <h4 className="text-sm text-foreground mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />Xu hướng LTIFR theo tháng
            </h4>
            <MonthlyBarChart data={MONTHLY.ltifr.map(v => Math.round(v * 100))} label="LTIFR × 100" color="bg-orange-400" maxVal={120} unit="" />
            <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
              <Info className="w-3.5 h-3.5 flex-shrink-0" />
              <span>LTIFR = (Số LTI × 1,000,000) / Tổng giờ-người làm việc. Mục tiêu năm 2026: &lt; 1.0. Tháng 5: 0.82 ✓</span>
            </div>
          </Card>
        </div>
      )}

      {/* ════════════ TAB: CAPA & COMPLIANCE ════════════ */}
      {activeTab === 'capa' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* CAPA closure rate */}
            <Card className="p-5">
              <h4 className="text-sm text-foreground mb-4 flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-blue-500" />Tỷ lệ đóng CAPA đúng hạn theo tháng
              </h4>
              <MonthlyBarChart data={MONTHLY.capaClosedPct} label="% CAPA đóng đúng hạn" color="bg-blue-400" maxVal={100} unit="%" />
              <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                <div className="p-2.5 bg-muted/20 rounded-lg text-center">
                  <p className="text-lg text-foreground">37</p>
                  <p className="text-muted-foreground">Tổng CAPA YTD</p>
                </div>
                <div className="p-2.5 bg-green-50/50 rounded-lg text-center">
                  <p className="text-lg text-green-600">26</p>
                  <p className="text-muted-foreground">Đã đóng đúng hạn</p>
                </div>
                <div className="p-2.5 bg-red-50/50 rounded-lg text-center">
                  <p className="text-lg text-red-600">7</p>
                  <p className="text-muted-foreground">Đang quá hạn</p>
                </div>
              </div>
            </Card>

            {/* CAPA by department */}
            <Card className="p-5">
              <h4 className="text-sm text-foreground mb-4 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-primary" />CAPA quá hạn theo bộ phận
              </h4>
              <div className="space-y-3">
                {[
                  { dept: 'Kho vận', overdue: 4, total: 8, color: 'bg-red-400' },
                  { dept: 'PX Sản xuất A', overdue: 3, total: 11, color: 'bg-orange-400' },
                  { dept: 'Bảo trì', overdue: 2, total: 7, color: 'bg-yellow-400' },
                  { dept: 'PX Sản xuất B', overdue: 1, total: 6, color: 'bg-yellow-300' },
                  { dept: 'PX Hóa chất', overdue: 0, total: 5, color: 'bg-green-400' },
                ].map(d => (
                  <div key={d.dept}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-foreground">{d.dept}</span>
                      <span className={d.overdue > 0 ? 'text-red-600' : 'text-green-600'}>
                        {d.overdue}/{d.total} quá hạn
                      </span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-2 rounded-full ${d.color}`} style={{ width: `${(d.overdue / d.total) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Root cause repeat analysis */}
          <Card className="p-5">
            <h4 className="text-sm text-foreground mb-1 flex items-center gap-2">
              <Search className="w-4 h-4 text-primary" />Phân tích nguyên nhân lặp lại xuyên phân hệ
            </h4>
            <p className="text-xs text-muted-foreground mb-4">Các nguyên nhân gốc rễ xuất hiện nhiều lần trong dữ liệu Sự cố, CAPA và Kiểm tra — 2026 YTD</p>
            <div className="space-y-3">
              {ROOT_CAUSES.map((rc, i) => (
                <div key={rc.cause} className="p-3 rounded-xl border border-border bg-muted/10">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs flex-shrink-0 mt-0.5">{i + 1}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
                        <span className="text-sm text-foreground">{rc.cause}</span>
                        <span className={`px-2 py-0.5 rounded text-xs text-white flex-shrink-0 ${rc.color}`}>Xuất hiện {rc.count} lần</span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground mb-2">
                        <span>Phân hệ liên quan:</span>
                        {rc.modules.map(m => (
                          <span key={m} className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground">{m}</span>
                        ))}
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-2 rounded-full ${rc.color}`} style={{ width: `${(rc.count / ROOT_CAUSES[0].count) * 100}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 p-3 rounded-xl bg-blue-50/50 border border-blue-200 text-xs text-blue-700 flex items-start gap-2">
              <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span><strong>Khuyến nghị:</strong> Ưu tiên giải quyết 2 nguyên nhân hàng đầu (PPE & Đào tạo) vì chiếm 14/28 trường hợp. Xây dựng chương trình đào tạo thường xuyên và tăng tần suất kiểm tra PPE trước ca.</span>
            </div>
          </Card>

          {/* Inspection findings */}
          <Card className="p-5">
            <h4 className="text-sm text-foreground mb-4 flex items-center gap-2">
              <Search className="w-4 h-4 text-primary" />Phát hiện từ kiểm tra hiện trường — Phân loại
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Vi phạm PPE', count: 18, color: 'text-red-600 bg-red-50 border-red-200' },
                { label: 'Thiết bị không an toàn', count: 12, color: 'text-orange-600 bg-orange-50 border-orange-200' },
                { label: 'Housekeeping / 5S', count: 10, color: 'text-yellow-600 bg-yellow-50 border-yellow-200' },
                { label: 'GPLV không đúng quy trình', count: 5, color: 'text-blue-600 bg-blue-50 border-blue-200' },
                { label: 'Hóa chất lưu trữ sai', count: 4, color: 'text-purple-600 bg-purple-50 border-purple-200' },
                { label: 'Lối thoát hiểm bị cản', count: 3, color: 'text-red-600 bg-red-50 border-red-200' },
                { label: 'PCCC không đạt', count: 3, color: 'text-orange-600 bg-orange-50 border-orange-200' },
                { label: 'Biển cảnh báo thiếu', count: 7, color: 'text-gray-600 bg-gray-50 border-gray-200' },
              ].map(f => (
                <div key={f.label} className={`p-3 rounded-xl border text-center ${f.color}`}>
                  <p className="text-2xl">{f.count}</p>
                  <p className="text-xs mt-0.5 leading-tight">{f.label}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ════════════ TAB: TRAINING & CONTRACTOR ════════════ */}
      {activeTab === 'training' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Training trend */}
            <Card className="p-5">
              <h4 className="text-sm text-foreground mb-4 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-green-500" />Tỷ lệ hoàn thành đào tạo theo tháng
              </h4>
              <MonthlyBarChart data={MONTHLY.trainingPct} label="% hoàn thành đào tạo bắt buộc" color="bg-green-400" maxVal={100} unit="%" />
              <div className="mt-4 pt-3 border-t border-border text-xs text-muted-foreground flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span>Xu hướng tăng đều 68% → 78%. Mục tiêu cuối năm 2026: 90%. Cần tăng tốc 1.5%/tháng.</span>
              </div>
            </Card>

            {/* Training by dept */}
            <Card className="p-5">
              <h4 className="text-sm text-foreground mb-4 flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />Tỷ lệ đào tạo theo bộ phận — Tháng 5/2026
              </h4>
              <div className="space-y-3">
                {TRAINING_BY_DEPT.map(d => (
                  <div key={d.dept}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-foreground">{d.dept}</span>
                      <div className="flex items-center gap-2">
                        {d.expiring > 0 && <span className="text-yellow-600">{d.expiring} HH</span>}
                        <span className={d.completion >= 90 ? 'text-green-600' : d.completion >= 75 ? 'text-yellow-600' : 'text-red-600'}>{d.completion}%</span>
                      </div>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-2 rounded-full ${d.completion >= 90 ? 'bg-green-500' : d.completion >= 75 ? 'bg-yellow-400' : 'bg-red-400'}`}
                        style={{ width: `${d.completion}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 p-2 bg-yellow-50/50 rounded-lg text-xs text-yellow-700 border border-yellow-100 flex items-start gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span>Kho vận (61%) và PX Sản xuất A (75%) thấp hơn mục tiêu. Ưu tiên lên lịch đào tạo trong tháng 6.</span>
              </div>
            </Card>
          </div>

          {/* Contractor HSSE ranking */}
          <Card className="p-5">
            <h4 className="text-sm text-foreground mb-1 flex items-center gap-2">
              <HardHat className="w-4 h-4 text-primary" />Xếp hạng hiệu quả HSSE nhà thầu
            </h4>
            <p className="text-xs text-muted-foreground mb-4">So sánh điểm HSSE, sự cố và tình trạng chứng chỉ — 2026 YTD</p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="border-b border-border text-muted-foreground">
                  <tr>
                    <th className="text-left py-2 px-2">Nhà thầu</th>
                    <th className="text-center py-2 px-2">Rating</th>
                    <th className="text-center py-2 px-2">Điểm HSSE</th>
                    <th className="text-center py-2 px-2">Sự cố YTD</th>
                    <th className="text-center py-2 px-2">Chứng chỉ thiếu</th>
                    <th className="text-center py-2 px-2">Xu hướng</th>
                    <th className="text-center py-2 px-2">Rủi ro</th>
                  </tr>
                </thead>
                <tbody>
                  {CONTRACTOR_RISK.map(c => (
                    <tr key={c.code} className={`border-b border-border/50 hover:bg-muted/10 ${c.risk === 'critical' ? 'bg-red-50/30' : ''}`}>
                      <td className="py-2.5 px-2">
                        <p className="text-foreground">{c.name}</p>
                        <p className="text-muted-foreground font-mono text-[10px]">{c.code}</p>
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        <span className={`px-2 py-0.5 rounded text-xs border ${
                          c.rating === 'A' ? 'bg-green-100 text-green-700 border-green-300' :
                          c.rating === 'B' ? 'bg-blue-100 text-blue-700 border-blue-300' :
                          c.rating === 'C' ? 'bg-yellow-100 text-yellow-700 border-yellow-300' :
                          c.rating === 'D' ? 'bg-orange-100 text-orange-700 border-orange-300' :
                          'bg-red-100 text-red-700 border-red-300'
                        }`}>{c.rating}</span>
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        <div className="flex items-center gap-1.5">
                          <MiniBar value={c.score} color={c.score >= 70 ? 'bg-green-500' : c.score >= 55 ? 'bg-yellow-400' : 'bg-red-400'} />
                          <span className={c.score >= 70 ? 'text-green-600' : c.score >= 55 ? 'text-yellow-600' : 'text-red-600'}>{c.score}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        <span className={c.incidents > 0 ? 'text-orange-600' : 'text-green-600'}>{c.incidents}</span>
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        <span className={c.missingCerts > 3 ? 'text-red-600' : c.missingCerts > 0 ? 'text-orange-600' : 'text-green-600'}>
                          {c.missingCerts > 0 ? `${c.missingCerts} thiếu` : 'Đủ'}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-center"><TrendIcon trend={c.trend} /></td>
                      <td className="py-2.5 px-2 text-center"><RiskBadge risk={c.risk} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Legal compliance */}
          <Card className="p-5">
            <h4 className="text-sm text-foreground mb-4 flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary" />Tuân thủ pháp lý HSSE — Trạng thái tháng 5/2026
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { law: 'Luật ATVSLĐ 2015', status: 'compliant', detail: 'Đủ điều kiện hoạt động', lastCheck: '15/03/2026' },
                { law: 'Nghị định 44/2016 (kiểm định)', status: 'warning', detail: '3 thiết bị hết hạn kiểm định', lastCheck: '01/04/2026' },
                { law: 'TT32/2021 (khám SK định kỳ)', status: 'warning', detail: '5 NLĐ chưa khám Q2/2026', lastCheck: '20/05/2026' },
                { law: 'NĐ 08/2022 (BVMT)', status: 'compliant', detail: 'Quan trắc đúng kỳ', lastCheck: '10/05/2026' },
                { law: 'Thông tư 04/2014 (PCCC)', status: 'compliant', detail: 'Kiểm tra định kỳ đạt', lastCheck: '05/04/2026' },
                { law: 'NĐ 44/2013 (huấn luyện AT)', status: 'warning', detail: 'Kho vận chưa đủ giờ đào tạo', lastCheck: '15/05/2026' },
              ].map(l => (
                <div key={l.law} className={`p-3 rounded-xl border text-xs ${l.status === 'compliant' ? 'border-green-200 bg-green-50/30' : 'border-yellow-200 bg-yellow-50/30'}`}>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className="text-foreground text-xs leading-tight">{l.law}</span>
                    {l.status === 'compliant'
                      ? <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                      : <AlertTriangle className="w-4 h-4 text-yellow-500 flex-shrink-0" />}
                  </div>
                  <p className={l.status === 'compliant' ? 'text-green-700' : 'text-yellow-700'}>{l.detail}</p>
                  <p className="text-muted-foreground mt-1">Kiểm tra lần cuối: {l.lastCheck}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ════════════ TAB: EARLY WARNINGS ════════════ */}
      {activeTab === 'alerts' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl border border-red-300 bg-red-50/60 text-center">
              <p className="text-3xl text-red-600">{redAlerts}</p>
              <p className="text-xs text-red-700 mt-0.5">Cảnh báo đỏ — Xử lý ngay</p>
            </div>
            <div className="p-3 rounded-xl border border-orange-300 bg-orange-50/60 text-center">
              <p className="text-3xl text-orange-600">{orangeAlerts}</p>
              <p className="text-xs text-orange-700 mt-0.5">Cảnh báo cam — Theo dõi chặt</p>
            </div>
            <div className="p-3 rounded-xl border border-yellow-300 bg-yellow-50/60 text-center">
              <p className="text-3xl text-yellow-600">{yellowAlerts}</p>
              <p className="text-xs text-yellow-700 mt-0.5">Cảnh báo vàng — Lên kế hoạch</p>
            </div>
          </div>

          {/* Warning cards */}
          <div className="space-y-3">
            {EARLY_WARNINGS.map((w, i) => (
              <Card key={i} className={`overflow-hidden border-l-4 ${w.level === 'red' ? 'border-l-red-500 bg-red-50/20' : w.level === 'orange' ? 'border-l-orange-500 bg-orange-50/20' : 'border-l-yellow-400 bg-yellow-50/20'}`}>
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${w.level === 'red' ? 'bg-red-100 text-red-600' : w.level === 'orange' ? 'bg-orange-100 text-orange-600' : 'bg-yellow-100 text-yellow-600'}`}>
                      {w.level === 'red' ? <XCircle className="w-4 h-4" /> : <TriangleAlert className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 flex-wrap mb-1">
                        <div>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded mr-2 ${w.level === 'red' ? 'bg-red-100 text-red-700' : w.level === 'orange' ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'}`}>{w.module}</span>
                          <span className="text-sm text-foreground">{w.title}</span>
                        </div>
                        <span className={`text-[10px] px-2 py-0.5 rounded border flex-shrink-0 ${w.level === 'red' ? 'bg-red-100 text-red-700 border-red-300' : w.level === 'orange' ? 'bg-orange-100 text-orange-700 border-orange-300' : 'bg-yellow-100 text-yellow-700 border-yellow-200'}`}>
                          {w.level === 'red' ? 'Ngay lập tức' : w.level === 'orange' ? 'Trong 7 ngày' : 'Trong 30 ngày'}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">{w.detail}</p>
                      <div className={`flex items-start gap-1.5 text-xs p-2 rounded-lg ${w.level === 'red' ? 'bg-red-50/60 text-red-700' : w.level === 'orange' ? 'bg-orange-50/60 text-orange-700' : 'bg-yellow-50/60 text-yellow-700'}`}>
                        <ArrowRight className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                        <span><strong>Hành động:</strong> {w.action}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Summary note */}
          <Card className="p-4 border-primary/20 bg-primary/5">
            <div className="flex items-start gap-2 text-xs text-muted-foreground">
              <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-primary" />
              <div className="space-y-1">
                <p><strong className="text-foreground">Về cơ chế cảnh báo sớm:</strong> Hệ thống tự động tổng hợp dữ liệu từ tất cả phân hệ và kích hoạt cảnh báo khi phát hiện dấu hiệu nguy cơ như: LTIFR vượt ngưỡng, CAPA tồn đọng nhiều kỳ, chứng chỉ sắp hết hạn, kiểm định thiết bị quá hạn, vi phạm lặp lại &gt; 2 lần.</p>
                <p>Cảnh báo được phân cấp theo màu và thời hạn xử lý. Cảnh báo đỏ tự động gửi email/thông báo đến Trưởng phòng HSSE và quản lý liên quan.</p>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
