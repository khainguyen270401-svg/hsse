// ─── Kê khai nộp phí BVMT đối với khí thải ────────────────────────────────
// Decree 08/2022/NĐ-CP | Thông tư 02/2022/TT-BTC

import { useState, useMemo } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  Receipt, Calculator, FileText, FolderOpen, Plus, Download, Eye,
  Edit2, CheckCircle2, Clock, XCircle, AlertTriangle, ChevronDown, ChevronUp,
  Printer, Send, TriangleAlert, RefreshCw, Paperclip, Info, Building2,
  CalendarDays, Hash, Wind, Flame, Factory, Zap, BarChart3, ArrowRight,
  DollarSign, Upload, CheckCheck, FileCheck2, X, Search, Bell,
} from 'lucide-react';
import { MONITORING_RECORDS } from './EnvMonitoringTypes';

// ─── Types ──────────────────────────────────────────────────────────────────

type FeeTab = 'overview' | 'calculate' | 'declaration' | 'documents';

type Quarter = 'Q1' | 'Q2' | 'Q3' | 'Q4';
type DeclarationStatus = 'draft' | 'submitted' | 'received' | 'paid' | 'late';

interface EmissionSource {
  id: string;
  code: string;
  name: string;
  location: string;
  fuelType: string;
  capacity: string;
  // Kết quả quan trắc (liên kết từ CSDL)
  qtPointId?: string;
  qtPointCode?: string;
  // Thông số khí thải (từ quan trắc)
  flowRate: number;        // lưu lượng khí thải m³/h
  pollutants: {
    name: string;
    code: string;
    concentration: number; // mg/m³ (từ QT)
    qtSource: 'auto' | 'manual';
    qtDate?: string;
    limitValue: number;    // mg/m³ – QCVN
    feeRate: number;       // VNĐ/kg – mức phí đơn vị
  }[];
  // Thời gian hoạt động
  operatingHours: Record<Quarter, number>;
  isExempt: boolean;
  exemptReason?: string;
}

interface FeeDeclaration {
  id: string;
  declarationCode: string;
  year: number;
  quarter: Quarter;
  period: string;
  status: DeclarationStatus;
  preparedBy: string;
  preparedDate: string;
  submittedDate?: string;
  receivedDate?: string;
  receiptNumber?: string;
  paidDate?: string;
  totalFee: number;
  penaltyFee?: number;
  totalPayable: number;
  paymentDeadline: string;
  taxAuthorityCode: string;
  taxAuthorityName: string;
  notes?: string;
  attachments: string[];
  sources: string[]; // source ids included
}

// ─── Constants ───────────────────────────────────────────────────────────────

const QUARTER_LABELS: Record<Quarter, string> = {
  Q1: 'Quý I (Tháng 1–3)',
  Q2: 'Quý II (Tháng 4–6)',
  Q3: 'Quý III (Tháng 7–9)',
  Q4: 'Quý IV (Tháng 10–12)',
};

const DECLARATION_STATUS_LABELS: Record<DeclarationStatus, string> = {
  draft: 'Bản nháp',
  submitted: 'Đã nộp hồ sơ',
  received: 'CQT đã tiếp nhận',
  paid: 'Đã nộp phí',
  late: 'Nộp trễ hạn',
};
const DECLARATION_STATUS_COLORS: Record<DeclarationStatus, string> = {
  draft: 'bg-gray-100 text-gray-600 border-gray-200',
  submitted: 'bg-blue-100 text-blue-700 border-blue-200',
  received: 'bg-cyan-100 text-cyan-700 border-cyan-200',
  paid: 'bg-green-100 text-green-700 border-green-200',
  late: 'bg-red-100 text-red-700 border-red-200',
};

// Mức phí đơn vị (VNĐ/tấn) – theo Thông tư 02/2022/TT-BTC
const FEE_RATES: Record<string, { label: string; rate: number; unit: string }> = {
  SO2: { label: 'SO₂', rate: 10_000_000, unit: 'đồng/tấn' },
  NOx: { label: 'NOₓ (NO₂)', rate: 10_000_000, unit: 'đồng/tấn' },
  CO: { label: 'CO', rate: 4_000_000, unit: 'đồng/tấn' },
  DUST: { label: 'Bụi tổng (TSP)', rate: 10_000_000, unit: 'đồng/tấn' },
  HCl: { label: 'HCl', rate: 10_000_000, unit: 'đồng/tấn' },
  HF: { label: 'HF', rate: 10_000_000, unit: 'đồng/tấn' },
  VOC: { label: 'VOC (hữu cơ bay hơi)', rate: 5_000_000, unit: 'đồng/tấn' },
};

const MIN_FEE_PER_QUARTER = 1_000_000; // 1 triệu/quý

// ─── Sample Data ─────────────────────────────────────────────────────────────

const EMISSION_SOURCES: EmissionSource[] = [
  {
    id: 'ES-001',
    code: 'NK-01',
    name: 'Lò hơi công nghiệp số 1 (LH-01)',
    location: 'Phân xưởng sản xuất A – Ống khói cao 25m',
    fuelType: 'Dầu DO (Diesel)',
    capacity: '5 tấn hơi/h',
    qtPointId: 'QT-KT-001',
    qtPointCode: 'QT-KT-001',
    flowRate: 12_500,
    pollutants: [
      { name: 'SO₂', code: 'SO2', concentration: 420, qtSource: 'auto', qtDate: '2026-04-10', limitValue: 500, feeRate: 10_000_000 },
      { name: 'NOₓ', code: 'NOx', concentration: 680, qtSource: 'auto', qtDate: '2026-04-10', limitValue: 850, feeRate: 10_000_000 },
      { name: 'Bụi tổng', code: 'DUST', concentration: 145, qtSource: 'manual', qtDate: '2026-04-10', limitValue: 200, feeRate: 10_000_000 },
      { name: 'CO', code: 'CO', concentration: 580, qtSource: 'auto', qtDate: '2026-04-10', limitValue: 1000, feeRate: 4_000_000 },
    ],
    operatingHours: { Q1: 1080, Q2: 1320, Q3: 1440, Q4: 1200 },
    isExempt: false,
  },
  {
    id: 'ES-002',
    code: 'NK-02',
    name: 'Lò hơi công nghiệp số 2 (LH-02)',
    location: 'Phân xưởng sản xuất B – Ống khói cao 20m',
    fuelType: 'Than đá (Bituminous)',
    capacity: '3 tấn hơi/h',
    qtPointId: 'QT-KT-002',
    qtPointCode: 'QT-KT-002',
    flowRate: 8_200,
    pollutants: [
      { name: 'SO₂', code: 'SO2', concentration: 380, qtSource: 'manual', qtDate: '2026-04-08', limitValue: 500, feeRate: 10_000_000 },
      { name: 'NOₓ', code: 'NOx', concentration: 520, qtSource: 'manual', qtDate: '2026-04-08', limitValue: 850, feeRate: 10_000_000 },
      { name: 'Bụi tổng', code: 'DUST', concentration: 85, qtSource: 'auto', qtDate: '2026-04-08', limitValue: 200, feeRate: 10_000_000 },
    ],
    operatingHours: { Q1: 720, Q2: 880, Q3: 960, Q4: 800 },
    isExempt: false,
  },
  {
    id: 'ES-003',
    code: 'NK-03',
    name: 'Máy phát điện dự phòng (MF-01)',
    location: 'Trạm điện – Ống thoát khí bên hông',
    fuelType: 'Dầu DO',
    capacity: '500 kVA',
    flowRate: 2_800,
    pollutants: [
      { name: 'SO₂', code: 'SO2', concentration: 95, qtSource: 'manual', qtDate: '2026-03-15', limitValue: 500, feeRate: 10_000_000 },
      { name: 'Bụi tổng', code: 'DUST', concentration: 28, qtSource: 'manual', qtDate: '2026-03-15', limitValue: 200, feeRate: 10_000_000 },
    ],
    operatingHours: { Q1: 48, Q2: 24, Q3: 36, Q4: 60 },
    isExempt: true,
    exemptReason: 'Thời gian hoạt động < 500h/năm → miễn phí (Điều 4, TT 02/2022)',
  },
  {
    id: 'ES-004',
    code: 'NK-04',
    name: 'Dây chuyền sơn phủ (DC-SP)',
    location: 'Phân xưởng hoàn thiện',
    fuelType: 'Điện (hơi dung môi)',
    capacity: '200 m²/h',
    flowRate: 15_000,
    pollutants: [
      { name: 'VOC', code: 'VOC', concentration: 35, qtSource: 'manual', qtDate: '2026-04-12', limitValue: 50, feeRate: 5_000_000 },
      { name: 'Bụi sơn', code: 'DUST', concentration: 18, qtSource: 'manual', qtDate: '2026-04-12', limitValue: 200, feeRate: 10_000_000 },
    ],
    operatingHours: { Q1: 520, Q2: 600, Q3: 640, Q4: 560 },
    isExempt: false,
  },
];

const DECLARATIONS: FeeDeclaration[] = [
  {
    id: 'FD-2026-Q1',
    declarationCode: 'PBVMT-KT-2026-Q1',
    year: 2026,
    quarter: 'Q1',
    period: 'Quý I năm 2026 (01/01 – 31/03/2026)',
    status: 'paid',
    preparedBy: 'Phòng HSSE',
    preparedDate: '2026-04-05',
    submittedDate: '2026-04-10',
    receivedDate: '2026-04-10',
    receiptNumber: 'PTN-2026-0042',
    paidDate: '2026-04-18',
    totalFee: 52_450_000,
    totalPayable: 52_450_000,
    paymentDeadline: '2026-04-30',
    taxAuthorityCode: '0700001',
    taxAuthorityName: 'Chi cục Thuế Khu công nghiệp',
    attachments: ['ToKhai_PBVMT_KT_Q1_2026.pdf', 'KQ_QT_Q1_2026.pdf', 'BC_TGHDKT_Q1.xlsx', 'PhieuTiepNhan_Q1.pdf', 'GiayNopTien_Q1.pdf'],
    sources: ['ES-001', 'ES-002', 'ES-004'],
    notes: 'Đã nộp đúng hạn.',
  },
  {
    id: 'FD-2025-Q4',
    declarationCode: 'PBVMT-KT-2025-Q4',
    year: 2025,
    quarter: 'Q4',
    period: 'Quý IV năm 2025 (01/10 – 31/12/2025)',
    status: 'paid',
    preparedBy: 'Phòng HSSE',
    preparedDate: '2026-01-08',
    submittedDate: '2026-01-15',
    receivedDate: '2026-01-15',
    receiptNumber: 'PTN-2026-0008',
    paidDate: '2026-01-25',
    totalFee: 48_900_000,
    totalPayable: 48_900_000,
    paymentDeadline: '2026-01-31',
    taxAuthorityCode: '0700001',
    taxAuthorityName: 'Chi cục Thuế Khu công nghiệp',
    attachments: ['ToKhai_PBVMT_KT_Q4_2025.pdf', 'KQ_QT_Q4_2025.pdf'],
    sources: ['ES-001', 'ES-002', 'ES-004'],
  },
  {
    id: 'FD-2026-Q2',
    declarationCode: 'PBVMT-KT-2026-Q2',
    year: 2026,
    quarter: 'Q2',
    period: 'Quý II năm 2026 (01/04 – 30/06/2026)',
    status: 'draft',
    preparedBy: 'Phòng HSSE',
    preparedDate: '2026-04-22',
    totalFee: 0,
    totalPayable: 0,
    paymentDeadline: '2026-07-31',
    taxAuthorityCode: '0700001',
    taxAuthorityName: 'Chi cục Thuế Khu công nghiệp',
    attachments: [],
    sources: ['ES-001', 'ES-002', 'ES-004'],
    notes: 'Đang tính toán – chờ kết quả QT đầy đủ.',
  },
];

const RELATED_DOCS = [
  { id: 'D-001', type: 'fee_notice', name: 'Thông báo nộp phí BVMT khí thải Quý I/2026', date: '2026-04-05', issuer: 'Chi cục Thuế KCN', file: 'TB_NopPhi_KT_Q1_2026.pdf', status: 'received' },
  { id: 'D-002', type: 'receipt', name: 'Phiếu tiếp nhận hồ sơ khai phí Quý I/2026', date: '2026-04-10', issuer: 'Chi cục Thuế KCN', file: 'PTN_HoSo_KT_Q1_2026.pdf', status: 'received' },
  { id: 'D-003', type: 'payment', name: 'Giấy nộp tiền phí BVMT khí thải Q1/2026', date: '2026-04-18', issuer: 'Vietcombank CN KCN', file: 'GiayNopTien_Q1_2026.pdf', status: 'completed' },
  { id: 'D-004', type: 'declaration', name: 'Tờ khai nộp phí BVMT khí thải Quý IV/2025', date: '2026-01-15', issuer: 'Nội bộ', file: 'ToKhai_PBVMT_KT_Q4_2025.pdf', status: 'submitted' },
  { id: 'D-005', type: 'regulation', name: 'Thông tư 02/2022/TT-BTC – Mức phí BVMT đối với khí thải', date: '2022-01-10', issuer: 'Bộ Tài chính', file: 'TT02_2022_TT-BTC.pdf', status: 'archived' },
  { id: 'D-006', type: 'regulation', name: 'Nghị định 08/2022/NĐ-CP – BVMT đối với khí thải', date: '2022-01-10', issuer: 'Chính phủ', file: 'ND08_2022_NĐ-CP.pdf', status: 'archived' },
  { id: 'D-007', type: 'fee_notice', name: 'Thông báo nộp phí BVMT khí thải Quý IV/2025', date: '2026-01-08', issuer: 'Chi cục Thuế KCN', file: 'TB_NopPhi_KT_Q4_2025.pdf', status: 'received' },
];

const DOC_TYPE_LABELS: Record<string, string> = {
  fee_notice: '📋 Thông báo nộp phí',
  receipt: '📄 Phiếu tiếp nhận',
  payment: '💰 Giấy nộp tiền',
  declaration: '📑 Tờ khai',
  regulation: '📜 Văn bản pháp luật',
};

// ─── Fee Calculator ────────────────────────────────────────────────────────────

// Helper: map Quarter to months
const QUARTER_MONTHS: Record<Quarter, number[]> = {
  Q1: [1, 2, 3], Q2: [4, 5, 6], Q3: [7, 8, 9], Q4: [10, 11, 12],
};

// Helper: get monitoring records for a point within a quarter
function getQTRecordsForQuarter(qtPointCode: string, year: number, quarter: Quarter) {
  if (!qtPointCode) return [];
  const months = QUARTER_MONTHS[quarter];
  return MONITORING_RECORDS.filter(r => {
    if (r.pointCode !== qtPointCode) return false;
    const date = new Date(r.measuredDate);
    return date.getFullYear() === year && months.includes(date.getMonth() + 1);
  });
}

// Helper: compute average concentration for a pollutant from QT records
function getAverageConcentration(qtPointCode: string, parameterCode: string, year: number, quarter: Quarter): number | null {
  if (!qtPointCode) return null;
  const records = getQTRecordsForQuarter(qtPointCode, year, quarter);
  if (records.length === 0) return null;
  const values: number[] = [];
  records.forEach(r => {
    r.parameters.forEach(p => {
      if (p.parameterId === parameterCode) values.push(p.measuredValue);
    });
  });
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function calcSourceFee(source: EmissionSource, year: number, quarter: Quarter): {
  pollutantFees: { name: string; mass: number; fee: number; qtRecords: number; avgConc: number | null; qtSource: 'auto' | 'manual'; qtDate: string | null; }[];
  total: number;
} {
  if (source.isExempt) return { pollutantFees: [], total: 0 };
  const hours = source.operatingHours[quarter];
  const pollutantFees = source.pollutants.map(p => {
    const avgConc = source.qtPointCode ? getAverageConcentration(source.qtPointCode, p.code, year, quarter) : null;
    const concentration = avgConc ?? p.concentration;
    const qtRecords = source.qtPointCode ? getQTRecordsForQuarter(source.qtPointCode, year, quarter).length : 0;
    const massKg = (concentration / 1e6) * source.flowRate * hours;
    const massTon = massKg / 1000;
    const fee = massTon * p.feeRate;
    const qtSource: 'auto' | 'manual' = avgConc !== null ? 'auto' : p.qtSource;
    const qtDate = avgConc !== null ? `${quarter}/${year}` : (p.qtDate ?? null);
    return { name: p.name, mass: massTon, fee, qtRecords, avgConc, qtSource, qtDate };
  });
  const total = Math.max(MIN_FEE_PER_QUARTER, pollutantFees.reduce((s, p) => s + p.fee, 0));
  return { pollutantFees, total };
}

function fmtCurrency(v: number) {
  return v.toLocaleString('vi-VN') + ' ₫';
}
function fmtNum(v: number, d = 4) {
  return v.toFixed(d);
}
function fmtDate(d?: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('vi-VN');
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: DeclarationStatus }) {
  const icons: Record<DeclarationStatus, React.ElementType> = {
    draft: Edit2, submitted: Send, received: CheckCircle2, paid: CheckCheck, late: AlertTriangle,
  };
  const Icon = icons[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs ${DECLARATION_STATUS_COLORS[status]}`}>
      <Icon className="w-3 h-3" />{DECLARATION_STATUS_LABELS[status]}
    </span>
  );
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

// ─── Main Component ────────────────────────────────────────────────────────────

export function EnvFeeDeclaration() {
  const [feeTab, setFeeTab] = useState<FeeTab>('overview');
  const [selectedQuarter, setSelectedQuarter] = useState<Quarter>('Q2');
  const [selectedYear, setSelectedYear] = useState(2026);
  const [expandedSource, setExpandedSource] = useState<string | null>(null);
  const [expandedDecl, setExpandedDecl] = useState<string | null>(null);
  const [showNewDecl, setShowNewDecl] = useState(false);
  const [docFilter, setDocFilter] = useState('');
  const [editingHours, setEditingHours] = useState<Record<string, Record<Quarter, number>>>({});

  // ── Derived data ──────────────────────────────────────────────────────────
  const activeSources = EMISSION_SOURCES.filter(s => !s.isExempt);
  const exemptSources = EMISSION_SOURCES.filter(s => s.isExempt);

  const feeBySource = useMemo(() => {
    return EMISSION_SOURCES.map(s => ({
      source: s,
      ...calcSourceFee(s, selectedYear, selectedQuarter),
    }));
  }, [selectedYear, selectedQuarter]);

  const totalQuarterFee = useMemo(() =>
    feeBySource.filter(f => !f.source.isExempt).reduce((s, f) => s + f.total, 0),
    [feeBySource]);

  const totalPaidYear = DECLARATIONS.filter(d => d.status === 'paid' && d.year === selectedYear)
    .reduce((s, d) => s + d.totalPayable, 0);

  const pendingDecl = DECLARATIONS.filter(d => d.status === 'draft' || d.status === 'submitted' || d.status === 'late');

  const filteredDocs = useMemo(() => {
    if (!docFilter) return RELATED_DOCS;
    const q = docFilter.toLowerCase();
    return RELATED_DOCS.filter(d => d.name.toLowerCase().includes(q) || DOC_TYPE_LABELS[d.type]?.toLowerCase().includes(q));
  }, [docFilter]);

  const FEE_TABS: { key: FeeTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { key: 'overview', label: 'Tổng quan', icon: BarChart3 },
    { key: 'calculate', label: 'Tính phí KT', icon: Calculator },
    { key: 'declaration', label: 'Tờ khai & Quản lý', icon: Receipt, badge: pendingDecl.length || undefined },
    { key: 'documents', label: 'Hồ sơ & Văn bản', icon: FolderOpen },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-foreground flex items-center gap-2">
            <Receipt className="w-5 h-5 text-primary" />
            Kê khai nộp phí BVMT đối với khí thải
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">Theo Nghị định 08/2022/NĐ-CP | Thông tư 02/2022/TT-BTC</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8">
            <Download className="w-3.5 h-3.5" />Xuất báo cáo
          </Button>
          <Button size="sm" className="gap-1.5 text-xs h-8" onClick={() => { setFeeTab('declaration'); setShowNewDecl(true); }}>
            <Plus className="w-3.5 h-3.5" />Tạo tờ khai mới
          </Button>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-0.5 border-b border-border overflow-x-auto">
        {FEE_TABS.map(t => (
          <button key={t.key} onClick={() => setFeeTab(t.key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-xs border-b-2 flex-shrink-0 transition-colors ${feeTab === t.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            <t.icon className="w-3.5 h-3.5" />{t.label}
            {t.badge ? <span className="w-4 h-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center">{t.badge}</span> : null}
          </button>
        ))}
      </div>

      {/* ════════════════════════════════════════════════════════════
          TAB 1 – TỔNG QUAN
      ════════════════════════════════════════════════════════════ */}
      {feeTab === 'overview' && (
        <div className="space-y-5">
          {/* Alert */}
          {pendingDecl.some(d => d.status === 'late') && (
            <div className="p-3 rounded-xl border border-red-200 bg-red-50 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-red-700"><strong>Có tờ khai nộp phí quá hạn!</strong> Vui lòng xử lý ngay để tránh phát sinh tiền chậm nộp (0.03%/ngày).</p>
            </div>
          )}

          {/* Stat cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0"><Factory className="w-5 h-5 text-primary" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Nguồn thải chịu phí</p>
                  <p className="text-2xl text-foreground">{activeSources.length}</p>
                  <p className="text-xs text-muted-foreground">{exemptSources.length} miễn phí</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0"><Receipt className="w-5 h-5 text-blue-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Tổng đã nộp {selectedYear}</p>
                  <p className="text-lg text-blue-700">{(totalPaidYear / 1e6).toFixed(1)}M ₫</p>
                  <p className="text-xs text-muted-foreground">{DECLARATIONS.filter(d => d.status === 'paid' && d.year === selectedYear).length} kỳ đã thanh toán</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center flex-shrink-0"><Clock className="w-5 h-5 text-yellow-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Tờ khai đang xử lý</p>
                  <p className="text-2xl text-yellow-700">{pendingDecl.length}</p>
                  <p className="text-xs text-muted-foreground">Chờ hoàn thiện / nộp</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0"><CheckCheck className="w-5 h-5 text-green-600" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Ước tính phí Q2/2026</p>
                  <p className="text-lg text-green-700">{(totalQuarterFee / 1e6).toFixed(1)}M ₫</p>
                  <p className="text-xs text-muted-foreground">Hạn nộp: 31/07/2026</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Timeline of declarations */}
          <Card className="p-5">
            <SH icon={CalendarDays} title="Lịch sử kê khai theo kỳ" right={
              <select value={selectedYear} onChange={e => setSelectedYear(+e.target.value)}
                className="border border-border rounded-md px-2 py-1 text-xs bg-background focus:outline-none">
                <option value={2026}>Năm 2026</option>
                <option value={2025}>Năm 2025</option>
              </select>
            } />
            <div className="space-y-2">
              {DECLARATIONS.filter(d => d.year === selectedYear || (d.year === 2025 && selectedYear === 2026)).map(d => (
                <div key={d.id}
                  className={`p-3.5 rounded-xl border flex items-center gap-3 flex-wrap ${d.status === 'late' ? 'border-red-200 bg-red-50/20' : d.status === 'draft' ? 'border-dashed border-border' : 'border-border'}`}>
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 text-sm ${d.status === 'paid' ? 'bg-green-100 text-green-700' : d.status === 'draft' ? 'bg-gray-100 text-gray-500' : 'bg-blue-100 text-blue-700'}`}>
                    {d.quarter}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm text-foreground">{d.period}</span>
                      <StatusBadge status={d.status} />
                    </div>
                    <div className="flex flex-wrap gap-3 mt-0.5 text-xs text-muted-foreground">
                      <span>Mã: <span className="font-mono">{d.declarationCode}</span></span>
                      {d.paidDate && <span>Đã nộp: <strong className="text-green-600">{fmtDate(d.paidDate)}</strong></span>}
                      {d.totalPayable > 0 && <span>Số tiền: <strong className="text-foreground">{fmtCurrency(d.totalPayable)}</strong></span>}
                      {d.receiptNumber && <span>Phiếu: {d.receiptNumber}</span>}
                    </div>
                  </div>
                  <div className="flex gap-1.5 flex-shrink-0">
                    <Button size="sm" variant="ghost" className="h-7 text-xs gap-1" onClick={() => { setFeeTab('declaration'); setExpandedDecl(d.id); }}>
                      <Eye className="w-3 h-3" />Xem
                    </Button>
                    {d.status === 'draft' && (
                      <Button size="sm" className="h-7 text-xs gap-1" onClick={() => { setFeeTab('calculate'); }}>
                        <Calculator className="w-3 h-3" />Tính phí
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Fee rate reference */}
          <Card className="p-5">
            <SH icon={Info} title="Mức phí đơn vị áp dụng – Thông tư 02/2022/TT-BTC" color="text-blue-600" />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {Object.entries(FEE_RATES).map(([code, { label, rate, unit }]) => (
                <div key={code} className="p-2.5 rounded-lg border border-border bg-muted/5 text-xs">
                  <p className="text-foreground mb-0.5">{label}</p>
                  <p className="text-primary">{(rate / 1e6).toFixed(0)} triệu {unit}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-3 p-2.5 rounded-lg bg-blue-50 border border-blue-200">
              💡 <strong>Lưu ý:</strong> Mức phí tối thiểu mỗi nguồn thải: <strong>1.000.000 đồng/quý</strong>.
              Nguồn thải có thời gian hoạt động &lt;500h/năm được miễn phí theo Điều 4, TT 02/2022/TT-BTC.
            </p>
          </Card>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════
          TAB 2 – TÍNH PHÍ KHÍ THẢI
      ════════════════════════════════════════════════════════════ */}
      {feeTab === 'calculate' && (
        <div className="space-y-5">
          {/* Quarter selector */}
          <Card className="p-4">
            <div className="flex flex-wrap items-center gap-3">
              <Wind className="w-4 h-4 text-primary flex-shrink-0" />
              <span className="text-sm text-foreground">Tính phí cho kỳ:</span>
              <div className="flex gap-1.5 flex-wrap">
                {(['Q1', 'Q2', 'Q3', 'Q4'] as Quarter[]).map(q => (
                  <button key={q} onClick={() => setSelectedQuarter(q)}
                    className={`px-3 py-1 rounded-full text-xs border transition-colors ${selectedQuarter === q ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:border-primary/50'}`}>
                    {q} {selectedYear}
                  </button>
                ))}
              </div>
              <select value={selectedYear} onChange={e => setSelectedYear(+e.target.value)}
                className="border border-border rounded-md px-2 py-1 text-xs bg-background focus:outline-none ml-auto">
                <option value={2026}>Năm 2026</option>
                <option value={2025}>Năm 2025</option>
              </select>
            </div>
          </Card>

          {/* Info banner */}
          <div className="p-3 rounded-xl border border-sky-200 bg-sky-50/50 flex items-start gap-2 text-xs text-sky-700">
            <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div>
              <strong>Công thức tính phí:</strong> Phí (đồng) = Σ [C<sub>i</sub> (mg/m³) × Q (m³/h) × T (h) × F<sub>i</sub> (đồng/kg) / 10⁶]
              <br />Trong đó: <strong>C</strong> = Nồng độ chất ô nhiễm (từ QT) | <strong>Q</strong> = Lưu lượng khí thải | <strong>T</strong> = Thời gian hoạt động kỳ | <strong>F</strong> = Mức phí đơn vị
            </div>
          </div>

          {/* Emission sources */}
          {EMISSION_SOURCES.map(source => {
            const feeData = feeBySource.find(f => f.source.id === source.id)!;
            const isExpanded = expandedSource === source.id;
            const hours = editingHours[source.id]?.[selectedQuarter] ?? source.operatingHours[selectedQuarter];

            return (
              <Card key={source.id} className={`overflow-hidden ${source.isExempt ? 'opacity-70 border-dashed' : ''}`}>
                <div className="p-4 cursor-pointer hover:bg-muted/10 transition-colors" onClick={() => setExpandedSource(isExpanded ? null : source.id)}>
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-base flex-shrink-0 ${source.isExempt ? 'bg-gray-100 text-gray-400' : 'bg-orange-100 text-orange-600'}`}>
                      {source.isExempt ? '⛔' : '🏭'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <span className="font-mono text-xs text-primary">{source.code}</span>
                        <span className="text-sm text-foreground">{source.name}</span>
                        {source.isExempt && <span className="px-1.5 py-0.5 rounded text-xs bg-gray-100 text-gray-500 border border-gray-200">Miễn phí</span>}
                        {source.qtPointCode && <span className="px-1.5 py-0.5 rounded text-xs bg-blue-100 text-blue-700 border border-blue-200 flex items-center gap-0.5"><BarChart3 className="w-3 h-3" />Liên kết: {source.qtPointCode}</span>}
                      </div>
                      <p className="text-xs text-muted-foreground">{source.location} · {source.fuelType} · {source.capacity}</p>
                      {source.isExempt && <p className="text-xs text-orange-600 mt-0.5">{source.exemptReason}</p>}
                    </div>
                    <div className="text-right flex-shrink-0">
                      {source.isExempt ? (
                        <p className="text-sm text-gray-400">Miễn phí</p>
                      ) : (
                        <>
                          <p className="text-lg text-primary">{fmtCurrency(feeData.total)}</p>
                          <p className="text-xs text-muted-foreground">{QUARTER_LABELS[selectedQuarter].split(' ')[0]}</p>
                        </>
                      )}
                    </div>
                    <div className="flex-shrink-0 ml-1">
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-border p-4 bg-muted/5 space-y-4">
                    {/* Operating hours */}
                    <div>
                      <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />Thời gian hoạt động (giờ) – {QUARTER_LABELS[selectedQuarter]}</p>
                      <div className="flex items-center gap-2">
                        <div className="relative w-40">
                          <Input
                            type="number"
                            value={hours}
                            onChange={e => setEditingHours(prev => ({
                              ...prev,
                              [source.id]: { ...source.operatingHours, ...prev[source.id], [selectedQuarter]: +e.target.value }
                            }))}
                            className="h-8 text-sm font-mono pr-10"
                          />
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">giờ</span>
                        </div>
                        <span className="text-xs text-muted-foreground">= {(hours / 24).toFixed(1)} ngày hoạt động</span>
                        <span className={`text-xs px-2 py-0.5 rounded ${hours >= 500 ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                          {(hours / 24 / 90 * 100).toFixed(0)}% công suất quý
                        </span>
                        <Button variant="outline" size="sm" className="h-7 text-xs gap-1 ml-auto">
                          <Upload className="w-3 h-3" />Nhập từ báo cáo vận hành
                        </Button>
                      </div>
                    </div>

                    {/* Pollutant table */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs text-muted-foreground flex items-center gap-1.5"><Wind className="w-3.5 h-3.5" />Kết quả quan trắc & Tính phí theo chất ô nhiễm</p>
                        <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
                          <RefreshCw className="w-3 h-3" />Cập nhật từ CSDL QT
                        </Button>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs border border-border rounded-lg overflow-hidden">
                          <thead className="bg-muted/10">
                            <tr>
                              <th className="text-left py-2 px-3 text-muted-foreground">Chất ô nhiễm</th>
                              <th className="text-right py-2 px-3 text-muted-foreground">C đo được (mg/m³)</th>
                              <th className="text-right py-2 px-3 text-muted-foreground">Giới hạn (mg/m³)</th>
                              <th className="text-right py-2 px-3 text-muted-foreground">Lưu lượng (m³/h)</th>
                              <th className="text-right py-2 px-3 text-muted-foreground">Thời gian (h)</th>
                              <th className="text-right py-2 px-3 text-muted-foreground">Khối lượng (tấn)</th>
                              <th className="text-right py-2 px-3 text-muted-foreground">Mức phí (đ/tấn)</th>
                              <th className="text-right py-2 px-3 text-foreground">Thành tiền</th>
                              <th className="text-center py-2 px-3 text-muted-foreground">Nguồn</th>
                            </tr>
                          </thead>
                          <tbody>
                            {feeData.pollutantFees.map((pf, i) => {
                              const pct = pf.avgConc !== null
                                ? (pf.avgConc / source.pollutants[i].limitValue) * 100
                                : (source.pollutants[i].concentration / source.pollutants[i].limitValue) * 100;
                              return (
                                <tr key={i} className={`border-t border-border ${pct > 80 ? 'bg-yellow-50/30' : ''}`}>
                                  <td className="py-2 px-3 text-foreground">{pf.name}</td>
                                  <td className="py-2 px-3 text-right">
                                    {pf.avgConc !== null ? (
                                      <span className={`px-1.5 py-0.5 rounded ${pct > 100 ? 'bg-red-100 text-red-700' : pct > 80 ? 'bg-yellow-100 text-yellow-700' : 'bg-green-50 text-green-700 border border-green-200'}`}>
                                        {pf.avgConc.toFixed(1)} <span className="text-[10px] font-normal">(TB QT)</span>
                                      </span>
                                    ) : (
                                      <span className={`px-1.5 py-0.5 rounded ${pct > 100 ? 'bg-red-100 text-red-700' : pct > 80 ? 'bg-yellow-100 text-yellow-700' : 'text-foreground'}`}>
                                        {source.pollutants[i].concentration.toLocaleString()}
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-2 px-3 text-right text-muted-foreground">{source.pollutants[i].limitValue.toLocaleString()}</td>
                                  <td className="py-2 px-3 text-right text-muted-foreground">{source.flowRate.toLocaleString()}</td>
                                  <td className="py-2 px-3 text-right text-muted-foreground">{hours.toLocaleString()}</td>
                                  <td className="py-2 px-3 text-right text-foreground">{fmtNum(pf.mass, 4)}</td>
                                  <td className="py-2 px-3 text-right text-muted-foreground">{(source.pollutants[i].feeRate / 1e6).toFixed(0)}M</td>
                                  <td className="py-2 px-3 text-right text-primary">{(pf.fee / 1e6).toFixed(2)}M ₫</td>
                                  <td className="py-2 px-3 text-center">
                                    {pf.avgConc !== null ? (
                                      <div className="flex flex-col items-center">
                                        <span className="px-1.5 py-0.5 rounded bg-green-100 text-green-700 text-[10px]">
                                          🤖 QT thực tế
                                        </span>
                                        <span className="text-[10px] text-muted-foreground mt-0.5">{pf.qtRecords} bản ghi</span>
                                      </div>
                                    ) : (
                                      <div className="flex flex-col items-center">
                                        <span className={`px-1.5 py-0.5 rounded ${pf.qtSource === 'auto' ? 'bg-gray-100 text-gray-600' : 'bg-gray-50 text-gray-400'} text-[10px]`}>
                                          {pf.qtSource === 'auto' ? '🤖 Mặc định' : '✍️ Thủ công'}
                                        </span>
                                        {pf.qtDate && <span className="text-[10px] text-muted-foreground mt-0.5">{pf.qtDate}</span>}
                                      </div>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                            <tr className="border-t-2 border-border bg-primary/5">
                              <td colSpan={7} className="py-2 px-3 text-right text-sm">Tổng cộng nguồn {source.code}:</td>
                              <td className="py-2 px-3 text-right text-sm text-primary">{fmtCurrency(feeData.total)}</td>
                              <td />
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}

          {/* Summary */}
          <Card className="p-5 border-primary/30 bg-primary/5">
            <SH icon={Calculator} title={`Tổng hợp phí khí thải – ${QUARTER_LABELS[selectedQuarter]}`} color="text-primary" />
            <div className="space-y-2 mb-4">
              {feeBySource.filter(f => !f.source.isExempt).map(f => (
                <div key={f.source.id} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{f.source.code} – {f.source.name.split('(')[0]}</span>
                  <span className="text-foreground">{fmtCurrency(f.total)}</span>
                </div>
              ))}
              <div className="flex items-center justify-between text-sm text-muted-foreground pt-1 border-t border-border">
                <span>Nguồn được miễn phí ({exemptSources.length} nguồn)</span>
                <span>0 ₫</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-primary text-primary-foreground">
              <span className="text-sm">Tổng phí BVMT đối với khí thải</span>
              <span className="text-xl">{fmtCurrency(totalQuarterFee)}</span>
            </div>
            <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
              <span>Hạn nộp phí: <strong>cuối tháng 7/{selectedYear}</strong> (30 ngày sau khi kết thúc kỳ)</span>
              <Button size="sm" className="gap-1.5 h-8 text-xs" onClick={() => setFeeTab('declaration')}>
                <FileText className="w-3.5 h-3.5" />Tạo tờ khai
              </Button>
            </div>
          </Card>

          {/* Operating time report */}
          <Card className="p-5">
            <SH icon={Clock} title="Báo cáo thời gian hoạt động hệ thống bụi, khí thải" color="text-orange-600" right={
              <Button variant="outline" size="sm" className="gap-1 text-xs h-7"><Download className="w-3 h-3" />Xuất Excel</Button>
            } />
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="text-left py-2 px-3">Nguồn thải</th>
                    <th className="text-center py-2 px-3">Quý I (h)</th>
                    <th className="text-center py-2 px-3">Quý II (h)</th>
                    <th className="text-center py-2 px-3">Quý III (h)</th>
                    <th className="text-center py-2 px-3">Quý IV (h)</th>
                    <th className="text-center py-2 px-3">Tổng năm (h)</th>
                    <th className="text-center py-2 px-3">Miễn phí</th>
                  </tr>
                </thead>
                <tbody>
                  {EMISSION_SOURCES.map(s => {
                    const totalH = Object.values(s.operatingHours).reduce((a, b) => a + b, 0);
                    return (
                      <tr key={s.id} className={`border-b border-border ${s.isExempt ? 'text-muted-foreground' : ''}`}>
                        <td className="py-2 px-3">
                          <p className="text-foreground">{s.code}</p>
                          <p className="text-muted-foreground text-[10px]">{s.name.split('(')[0]}</p>
                        </td>
                        {(['Q1', 'Q2', 'Q3', 'Q4'] as Quarter[]).map(q => (
                          <td key={q} className={`py-2 px-3 text-center ${selectedQuarter === q ? 'bg-primary/5 text-primary' : ''}`}>
                            {s.operatingHours[q].toLocaleString()}
                          </td>
                        ))}
                        <td className="py-2 px-3 text-center text-foreground">{totalH.toLocaleString()}</td>
                        <td className="py-2 px-3 text-center">
                          {s.isExempt
                            ? <span className="px-1.5 py-0.5 rounded bg-green-100 text-green-700">Được miễn</span>
                            : <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">Tính phí</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════
          TAB 3 – TỜ KHAI & QUẢN LÝ
      ════════════════════════════════════════════════════════════ */}
      {feeTab === 'declaration' && (
        <div className="space-y-5">
          {/* New Declaration Form */}
          {showNewDecl && (
            <Card className="p-5 border-primary/40 bg-primary/5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-primary">
                  <Receipt className="w-4 h-4" />
                  <span className="text-sm">Tạo Tờ khai nộp phí BVMT đối với khí thải – {selectedQuarter}/{selectedYear}</span>
                </div>
                <button onClick={() => setShowNewDecl(false)} className="w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted"><X className="w-4 h-4" /></button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Kỳ tính phí <span className="text-red-500">*</span></label>
                  <div className="flex gap-2">
                    <select className="flex-1 border border-border rounded-md px-3 py-2 text-sm bg-background">
                      <option>Quý II/2026 (01/04–30/06/2026)</option>
                      <option>Quý III/2026</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Cơ quan thuế tiếp nhận <span className="text-red-500">*</span></label>
                  <Input defaultValue="Chi cục Thuế Khu công nghiệp" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Người lập tờ khai</label>
                  <Input defaultValue="Phòng HSSE – Nguyễn Văn An" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Ngày lập</label>
                  <Input type="date" defaultValue="2026-07-05" />
                </div>
              </div>

              {/* Source selection */}
              <div className="mb-4">
                <p className="text-xs text-muted-foreground mb-2">Nguồn thải đưa vào tờ khai:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {EMISSION_SOURCES.map(s => (
                    <label key={s.id} className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer hover:bg-muted/10 transition-colors ${s.isExempt ? 'border-dashed opacity-60' : 'border-border'}`}>
                      <input type="checkbox" defaultChecked={!s.isExempt} className="rounded" />
                      <div className="min-w-0">
                        <p className="text-xs text-foreground">{s.code} – {s.name.split('(')[0]}</p>
                        <p className="text-[10px] text-muted-foreground">{s.isExempt ? '⛔ Miễn phí' : `Phí ước tính: ${fmtCurrency(feeBySource.find(f => f.source.id === s.id)?.total ?? 0)}`}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Calculated total */}
              <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-between mb-4">
                <div className="text-xs text-primary">
                  <p>Tổng phí BVMT đối với khí thải (ước tính)</p>
                  <p className="text-muted-foreground">Phụ phí / phạt chậm nộp: 0 ₫ (nộp đúng hạn)</p>
                </div>
                <div className="text-right">
                  <p className="text-xl text-primary">{fmtCurrency(totalQuarterFee)}</p>
                  <p className="text-xs text-muted-foreground">Hạn nộp: 31/07/{selectedYear}</p>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowNewDecl(false)}>Hủy</Button>
                <Button variant="outline" size="sm" className="gap-1"><Printer className="w-3.5 h-3.5" />Xem trước & In</Button>
                <Button size="sm" className="gap-1"><FileCheck2 className="w-3.5 h-3.5" />Lưu & Tạo tờ khai</Button>
              </div>
            </Card>
          )}

          {/* Declaration Form Preview (read-only style for existing ones) */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-foreground">Quản lý hồ sơ tờ khai ({DECLARATIONS.length} kỳ)</p>
            <Button size="sm" className="gap-1.5 text-xs h-8" onClick={() => setShowNewDecl(true)}>
              <Plus className="w-3.5 h-3.5" />Tạo tờ khai mới
            </Button>
          </div>

          <div className="space-y-4">
            {DECLARATIONS.map(d => {
              const isExp = expandedDecl === d.id;
              const srcList = EMISSION_SOURCES.filter(s => d.sources.includes(s.id));
              return (
                <Card key={d.id} className={`overflow-hidden ${d.status === 'late' ? 'border-red-300' : d.status === 'draft' ? 'border-dashed' : ''}`}>
                  {/* Header */}
                  <div className="p-4 cursor-pointer hover:bg-muted/10 transition-colors" onClick={() => setExpandedDecl(isExp ? null : d.id)}>
                    <div className="flex items-start gap-3 flex-wrap">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-sm border ${d.status === 'paid' ? 'bg-green-100 border-green-200 text-green-700' : d.status === 'draft' ? 'bg-gray-100 border-gray-200 text-gray-500' : 'bg-blue-100 border-blue-200 text-blue-700'}`}>
                        <Receipt className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-0.5">
                          <span className="font-mono text-xs text-primary">{d.declarationCode}</span>
                          <StatusBadge status={d.status} />
                        </div>
                        <p className="text-sm text-foreground">{d.period}</p>
                        <div className="flex flex-wrap gap-3 mt-0.5 text-xs text-muted-foreground">
                          <span>Người lập: {d.preparedBy} ({fmtDate(d.preparedDate)})</span>
                          {d.submittedDate && <span>Nộp CQT: {fmtDate(d.submittedDate)}</span>}
                          {d.receiptNumber && <span>Phiếu TN: {d.receiptNumber}</span>}
                          {d.paidDate && <span className="text-green-600">Đã nộp phí: {fmtDate(d.paidDate)}</span>}
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-xl text-foreground">{d.totalPayable > 0 ? fmtCurrency(d.totalPayable) : '—'}</p>
                        <p className="text-xs text-muted-foreground">Hạn: {fmtDate(d.paymentDeadline)}</p>
                      </div>
                      {isExp ? <ChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
                    </div>
                  </div>

                  {/* Expanded detail */}
                  {isExp && (
                    <div className="border-t border-border p-4 bg-muted/5 space-y-4">
                      {/* Declaration body (tờ khai mẫu) */}
                      <div className="p-4 rounded-xl border border-border bg-background">
                        <div className="text-center mb-4">
                          <p className="text-xs text-muted-foreground uppercase tracking-wider">CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                          <p className="text-xs text-muted-foreground">Độc lập – Tự do – Hạnh phúc</p>
                          <p className="text-sm mt-2 text-foreground">TỜ KHAI NỘP PHÍ BẢO VỆ MÔI TRƯỜNG ĐỐI VỚI KHÍ THẢI</p>
                          <p className="text-xs text-muted-foreground">(Theo Thông tư số 02/2022/TT-BTC ngày 11/01/2022 của Bộ Tài chính)</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                          <div className="p-2 rounded bg-muted/10 border border-border">
                            <p className="text-muted-foreground">Kỳ tính phí</p>
                            <p className="text-foreground">{d.period}</p>
                          </div>
                          <div className="p-2 rounded bg-muted/10 border border-border">
                            <p className="text-muted-foreground">Cơ quan thuế</p>
                            <p className="text-foreground">{d.taxAuthorityName}</p>
                          </div>
                          <div className="p-2 rounded bg-muted/10 border border-border">
                            <p className="text-muted-foreground">Tổ chức nộp phí</p>
                            <p className="text-foreground">Công ty TNHH ABC Manufacturing</p>
                          </div>
                          <div className="p-2 rounded bg-muted/10 border border-border">
                            <p className="text-muted-foreground">Mã số thuế</p>
                            <p className="font-mono text-foreground">0123456789</p>
                          </div>
                        </div>
                        <table className="w-full text-xs border border-border rounded overflow-hidden">
                          <thead className="bg-muted/20">
                            <tr>
                              <th className="text-left py-2 px-2 text-muted-foreground">STT</th>
                              <th className="text-left py-2 px-2 text-muted-foreground">Nguồn thải</th>
                              <th className="text-left py-2 px-2 text-muted-foreground">Loại nhiên liệu</th>
                              <th className="text-right py-2 px-2 text-muted-foreground">T.gian HĐ (h)</th>
                              <th className="text-right py-2 px-2 text-muted-foreground">Số tiền phí (đồng)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {srcList.map((s, i) => {
                              const fee = feeBySource.find(f => f.source.id === s.id)?.total ?? 0;
                              return (
                                <tr key={s.id} className="border-t border-border">
                                  <td className="py-1.5 px-2 text-muted-foreground">{i + 1}</td>
                                  <td className="py-1.5 px-2 text-foreground">{s.code} – {s.name.split('(')[0]}</td>
                                  <td className="py-1.5 px-2 text-muted-foreground">{s.fuelType}</td>
                                  <td className="py-1.5 px-2 text-right">{s.operatingHours[d.quarter]?.toLocaleString() ?? '—'}</td>
                                  <td className="py-1.5 px-2 text-right text-primary">{d.totalPayable > 0 ? (fee).toLocaleString('vi-VN') : 'Đang tính'}</td>
                                </tr>
                              );
                            })}
                            <tr className="border-t-2 border-border bg-primary/5">
                              <td colSpan={4} className="py-2 px-2 text-right text-sm">TỔNG SỐ TIỀN PHÍ PHẢI NỘP:</td>
                              <td className="py-2 px-2 text-right text-sm text-primary">{d.totalPayable > 0 ? fmtCurrency(d.totalPayable) : '—'}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      {/* Attachments */}
                      {d.attachments.length > 0 && (
                        <div>
                          <p className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1"><Paperclip className="w-3.5 h-3.5" />Hồ sơ đính kèm ({d.attachments.length} file)</p>
                          <div className="flex flex-wrap gap-1.5">
                            {d.attachments.map((att, i) => (
                              <span key={i} className="flex items-center gap-1 px-2 py-1 rounded border border-border bg-muted/10 text-xs text-primary cursor-pointer hover:bg-primary/10">
                                <FileText className="w-3 h-3" />{att}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {d.notes && <p className="text-xs text-muted-foreground italic p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-700">{d.notes}</p>}

                      {/* Actions */}
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="outline" className="gap-1 h-7 text-xs"><Printer className="w-3 h-3" />In tờ khai</Button>
                        <Button size="sm" variant="outline" className="gap-1 h-7 text-xs"><Download className="w-3 h-3" />Xuất PDF</Button>
                        {d.status === 'draft' && <Button size="sm" className="gap-1 h-7 text-xs"><Send className="w-3 h-3" />Nộp hồ sơ CQT</Button>}
                        {d.status === 'submitted' && <Button size="sm" className="gap-1 h-7 text-xs bg-green-600 hover:bg-green-700"><DollarSign className="w-3 h-3" />Xác nhận đã nộp phí</Button>}
                        {d.status === 'received' && <Button size="sm" className="gap-1 h-7 text-xs bg-green-600 hover:bg-green-700"><CheckCheck className="w-3 h-3" />Đánh dấu đã thanh toán</Button>}
                        {(d.status === 'draft') && <Button size="sm" variant="outline" className="gap-1 h-7 text-xs"><Edit2 className="w-3 h-3" />Chỉnh sửa</Button>}
                        <Button size="sm" variant="outline" className="gap-1 h-7 text-xs"><Bell className="w-3 h-3" />Ghi chú</Button>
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
          TAB 4 – HỒ SƠ & VĂN BẢN
      ════════════════════════════════════════════════════════════ */}
      {feeTab === 'documents' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 min-w-44">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm tên văn bản, loại hồ sơ..." className="pl-9" value={docFilter} onChange={e => setDocFilter(e.target.value)} />
            </div>
            <Button size="sm" className="gap-1.5 text-xs h-9"><Plus className="w-3.5 h-3.5" />Thêm văn bản</Button>
          </div>

          {/* Category count */}
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(DOC_TYPE_LABELS).map(([type, label]) => {
              const cnt = RELATED_DOCS.filter(d => d.type === type).length;
              return cnt > 0 ? (
                <span key={type} className="px-2.5 py-1 rounded-full text-xs border border-border bg-muted/10 text-muted-foreground">
                  {label} ({cnt})
                </span>
              ) : null;
            })}
          </div>

          <div className="space-y-2">
            {filteredDocs.map(doc => (
              <Card key={doc.id} className="p-3.5 flex items-start gap-3 hover:bg-muted/10 transition-colors">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 text-base">
                  {doc.type === 'fee_notice' ? '📋' : doc.type === 'receipt' ? '📄' : doc.type === 'payment' ? '💰' : doc.type === 'declaration' ? '📑' : '📜'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <p className="text-sm text-foreground">{doc.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{DOC_TYPE_LABELS[doc.type]} · {doc.issuer} · {fmtDate(doc.date)}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-xs flex-shrink-0 ${doc.status === 'completed' ? 'bg-green-100 text-green-700' : doc.status === 'received' || doc.status === 'submitted' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                      {doc.status === 'completed' ? '✓ Hoàn thành' : doc.status === 'received' ? '📥 Đã nhận' : doc.status === 'submitted' ? '📤 Đã nộp' : '📁 Lưu trữ'}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1.5 flex-shrink-0">
                  <button className="flex items-center gap-1 px-2 py-1 rounded border border-border bg-muted/10 text-xs text-primary cursor-pointer hover:bg-primary/10">
                    <Eye className="w-3 h-3" />Xem
                  </button>
                  <button className="flex items-center gap-1 px-2 py-1 rounded border border-border bg-muted/10 text-xs text-muted-foreground cursor-pointer hover:bg-muted/30">
                    <Download className="w-3 h-3" />Tải
                  </button>
                </div>
              </Card>
            ))}
          </div>

          {/* Legal reference */}
          <Card className="p-5">
            <SH icon={Info} title="Căn cứ pháp lý áp dụng" color="text-blue-600" />
            <div className="space-y-2 text-xs">
              {[
                { ref: 'Nghị định 08/2022/NĐ-CP', content: 'Quy định chi tiết một số điều của Luật BVMT, bao gồm phí BVMT đối với khí thải' },
                { ref: 'Thông tư 02/2022/TT-BTC', content: 'Hướng dẫn thực hiện một số điều của Luật phí và lệ phí – mức phí BVMT đối với khí thải' },
                { ref: 'QCVN 19:2009/BTNMT', content: 'Quy chuẩn kỹ thuật quốc gia về khí thải công nghiệp đối với bụi và các chất vô cơ' },
                { ref: 'QCVN 20:2009/BTNMT', content: 'Quy chuẩn kỹ thuật quốc gia về khí thải công nghiệp đối với một số chất hữu cơ' },
              ].map((r, i) => (
                <div key={i} className="p-2.5 rounded-lg border border-border hover:border-primary/30 transition-colors cursor-pointer">
                  <p className="text-primary">{r.ref}</p>
                  <p className="text-muted-foreground mt-0.5">{r.content}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
