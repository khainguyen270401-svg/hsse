// ─── PPE Management Dashboard ─────────────────────────────────────────────────
// Quản lý Trang bị Bảo hộ Lao động (BHLĐ / PPE)

import { useState, useMemo } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  Shield, ShieldAlert, ShieldCheck, PackageOpen,
  AlertTriangle, XCircle, CheckCircle2, Clock, Plus, Search,
  ChevronDown, ChevronUp, Users, Building2, BarChart3,
  RefreshCw, FileText, ArrowRight, ShoppingCart, Boxes,
  TrendingUp, Info, Star, ClipboardCheck, PenLine, RotateCcw,
  Zap, CalendarClock, UserX, Package2, Layers, CalendarDays,
  CheckCheck, TriangleAlert,
} from 'lucide-react';
import {
  PPEIssuance, PPEIssuanceItem,
  PPE_CATALOG, PPE_INVENTORY, SAMPLE_ISSUANCES, PPE_MATRIX, PPE_DEPT_COSTS,
  PPE_CATEGORY_LABELS, PPE_CATEGORY_ICONS, PPE_CATEGORY_COLORS,
  ISSUANCE_STATUS_LABELS, ISSUANCE_STATUS_COLORS,
  ITEM_STATUS_LABELS, ITEM_STATUS_COLORS,
  STOCK_STATUS_LABELS, STOCK_STATUS_COLORS,
  PPECategory,
} from './PPETypes';

type DashTab = 'overview' | 'issuance' | 'matrix' | 'inventory' | 'lifecycle' | 'reports';

const RISK_LEVEL_COLORS = {
  high: 'bg-red-100 text-red-700 border-red-300',
  medium: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  low: 'bg-green-100 text-green-700 border-green-300',
};

function formatVND(amount: number) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(amount);
}

function daysBetween(d1: string, d2: string) {
  return Math.floor((new Date(d2).getTime() - new Date(d1).getTime()) / 86400000);
}
function addMonths(dateStr: string, months: number) {
  const d = new Date(dateStr);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split('T')[0];
}

// ─── Sample: Employees due for periodic issuance ─────────────────────────────
const DUE_FOR_ISSUANCE = [
  {
    empCode: 'NV001', empName: 'Trần Văn B', dept: 'Phân xưởng sản xuất', position: 'Công nhân vận hành máy',
    matrixId: 'MAT-PPE-001',
    dueItems: [
      { ppeId: 'PPE-CAT-005', ppeName: 'Găng tay chống cắt cấp độ 5', category: 'hand' as PPECategory, qty: 2, cycleMonths: 6, lastIssueDate: '2026-01-10', reason: 'due-soon' as const, nextDueDate: '2026-07-10' },
      { ppeId: 'PPE-CAT-010', ppeName: 'Quần áo bảo hộ vải cotton', category: 'body' as PPECategory, qty: 1, cycleMonths: 6, lastIssueDate: '2026-01-10', reason: 'due-soon' as const, nextDueDate: '2026-07-10' },
    ],
  },
  {
    empCode: 'NV004', empName: 'Phạm Thị G', dept: 'Phân xưởng hóa chất', position: 'Công nhân xử lý hóa chất',
    matrixId: 'MAT-PPE-003',
    dueItems: [
      { ppeId: 'PPE-CAT-006', ppeName: 'Găng tay cao su chống hóa chất', category: 'hand' as PPECategory, qty: 2, cycleMonths: 3, lastIssueDate: '2026-01-20', reason: 'expired' as const, nextDueDate: '2026-04-20' },
      { ppeId: 'PPE-CAT-015', ppeName: 'Nút tai chống ồn (disposable)', category: 'hearing' as PPECategory, qty: 10, cycleMonths: 1, lastIssueDate: '2026-01-20', reason: 'expired' as const, nextDueDate: '2026-02-20' },
      { ppeId: 'PPE-CAT-012', ppeName: 'Khẩu trang bụi N95 FFP2', category: 'respiratory' as PPECategory, qty: 10, cycleMonths: 0, lastIssueDate: '2026-01-20', reason: 'expired' as const, nextDueDate: '2026-02-20' },
    ],
  },
  {
    empCode: 'NV006', empName: 'Trần Thị Lan', dept: 'Phân xưởng sản xuất', position: 'Công nhân SX',
    matrixId: 'MAT-PPE-001',
    dueItems: [
      { ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head' as PPECategory, qty: 1, cycleMonths: 36, lastIssueDate: null, reason: 'first-time' as const, nextDueDate: null },
      { ppeId: 'PPE-CAT-002', ppeName: 'Kính bảo hộ trong suốt', category: 'eye-face' as PPECategory, qty: 1, cycleMonths: 12, lastIssueDate: null, reason: 'first-time' as const, nextDueDate: null },
      { ppeId: 'PPE-CAT-005', ppeName: 'Găng tay chống cắt cấp độ 5', category: 'hand' as PPECategory, qty: 2, cycleMonths: 6, lastIssueDate: null, reason: 'first-time' as const, nextDueDate: null },
      { ppeId: 'PPE-CAT-008', ppeName: 'Giày bảo hộ mũi thép S1P', category: 'foot' as PPECategory, qty: 1, cycleMonths: 12, lastIssueDate: null, reason: 'first-time' as const, nextDueDate: null },
      { ppeId: 'PPE-CAT-010', ppeName: 'Quần áo bảo hộ vải cotton', category: 'body' as PPECategory, qty: 1, cycleMonths: 6, lastIssueDate: null, reason: 'first-time' as const, nextDueDate: null },
    ],
  },
  {
    empCode: 'NV008', empName: 'Hoàng Văn Quân', dept: 'Phân xưởng SX B', position: 'Công nhân vận hành',
    matrixId: 'MAT-PPE-001',
    dueItems: [
      { ppeId: 'PPE-CAT-004', ppeName: 'Găng tay vải phủ cao su', category: 'hand' as PPECategory, qty: 3, cycleMonths: 1, lastIssueDate: '2026-03-20', reason: 'expired' as const, nextDueDate: '2026-04-20' },
      { ppeId: 'PPE-CAT-010', ppeName: 'Quần áo bảo hộ vải cotton', category: 'body' as PPECategory, qty: 1, cycleMonths: 6, lastIssueDate: '2025-10-10', reason: 'expired' as const, nextDueDate: '2026-04-10' },
    ],
  },
  {
    empCode: 'NV012', empName: 'Nguyễn Văn Khoa', dept: 'Phòng Kỹ thuật', position: 'Kỹ sư bảo trì',
    matrixId: 'MAT-PPE-005',
    dueItems: [
      { ppeId: 'PPE-CAT-010', ppeName: 'Quần áo bảo hộ vải cotton', category: 'body' as PPECategory, qty: 1, cycleMonths: 6, lastIssueDate: '2026-02-01', reason: 'due-soon' as const, nextDueDate: '2026-08-01' },
    ],
  },
];

// ─── Sample: Resigned employees with PPE to recover ──────────────────────────
interface ResignedEmployeePPE {
  ppeId: string; ppeName: string; category: PPECategory;
  issueDate: string; expiryDate: string; quantity: number; unitCost: number;
  daysUsed: number; lifecycleDays: number; usagePercent: number;
  shouldRecover: boolean;
  recoveryStatus: 'pending' | 'recovered' | 'waived';
  condition?: 'good' | 'worn' | 'damaged';
}
interface ResignedEmployee {
  empCode: string; empName: string; dept: string; position: string;
  resignDate: string; lastWorkingDate: string;
  ppeItems: ResignedEmployeePPE[];
}

const RESIGNED_EMPLOYEES: ResignedEmployee[] = [
  {
    empCode: 'NV011', empName: 'Hoàng Minh Tuấn', dept: 'Phân xưởng sản xuất', position: 'Công nhân vận hành',
    resignDate: '2026-04-15', lastWorkingDate: '2026-04-15',
    ppeItems: [
      {
        ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head',
        issueDate: '2025-06-01', expiryDate: '2028-06-01', quantity: 1, unitCost: 85000,
        daysUsed: daysBetween('2025-06-01', '2026-04-15'), lifecycleDays: 36 * 30, usagePercent: 0,
        shouldRecover: true, recoveryStatus: 'pending',
      },
      {
        ppeId: 'PPE-CAT-005', ppeName: 'Găng tay chống cắt cấp độ 5', category: 'hand',
        issueDate: '2026-01-15', expiryDate: '2026-07-15', quantity: 2, unitCost: 280000,
        daysUsed: daysBetween('2026-01-15', '2026-04-15'), lifecycleDays: 6 * 30, usagePercent: 0,
        shouldRecover: true, recoveryStatus: 'pending',
      },
      {
        ppeId: 'PPE-CAT-008', ppeName: 'Giày bảo hộ mũi thép S1P', category: 'foot',
        issueDate: '2025-06-01', expiryDate: '2026-06-01', quantity: 1, unitCost: 350000,
        daysUsed: daysBetween('2025-06-01', '2026-04-15'), lifecycleDays: 12 * 30, usagePercent: 0,
        shouldRecover: false, recoveryStatus: 'waived',
      },
      {
        ppeId: 'PPE-CAT-014', ppeName: 'Dây an toàn toàn thân', category: 'fall',
        issueDate: '2025-12-01', expiryDate: '2028-12-01', quantity: 1, unitCost: 1800000,
        daysUsed: daysBetween('2025-12-01', '2026-04-15'), lifecycleDays: 36 * 30, usagePercent: 0,
        shouldRecover: true, recoveryStatus: 'pending',
      },
    ].map(item => ({
      ...item,
      usagePercent: Math.round((item.daysUsed / item.lifecycleDays) * 100),
    })),
  },
  {
    empCode: 'NV014', empName: 'Lê Thị Thu', dept: 'Phân xưởng hóa chất', position: 'Công nhân xử lý hóa chất',
    resignDate: '2026-04-20', lastWorkingDate: '2026-04-20',
    ppeItems: [
      {
        ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head',
        issueDate: '2025-10-01', expiryDate: '2028-10-01', quantity: 1, unitCost: 85000,
        daysUsed: daysBetween('2025-10-01', '2026-04-20'), lifecycleDays: 36 * 30, usagePercent: 0,
        shouldRecover: true, recoveryStatus: 'recovered', condition: 'good',
      },
      {
        ppeId: 'PPE-CAT-013', ppeName: 'Mặt nạ phòng hơi độc', category: 'respiratory',
        issueDate: '2025-10-01', expiryDate: '2028-10-01', quantity: 1, unitCost: 1250000,
        daysUsed: daysBetween('2025-10-01', '2026-04-20'), lifecycleDays: 36 * 30, usagePercent: 0,
        shouldRecover: true, recoveryStatus: 'recovered', condition: 'good',
      },
      {
        ppeId: 'PPE-CAT-011', ppeName: 'Áo liền quần chống hóa chất', category: 'body',
        issueDate: '2025-10-01', expiryDate: '2026-10-01', quantity: 1, unitCost: 850000,
        daysUsed: daysBetween('2025-10-01', '2026-04-20'), lifecycleDays: 12 * 30, usagePercent: 0,
        shouldRecover: true, recoveryStatus: 'pending',
      },
      {
        ppeId: 'PPE-CAT-009', ppeName: 'Ủng PVC chống hóa chất', category: 'foot',
        issueDate: '2025-10-01', expiryDate: '2026-10-01', quantity: 1, unitCost: 210000,
        daysUsed: daysBetween('2025-10-01', '2026-04-20'), lifecycleDays: 12 * 30, usagePercent: 0,
        shouldRecover: false, recoveryStatus: 'waived',
      },
    ].map(item => ({
      ...item,
      usagePercent: Math.round((item.daysUsed / item.lifecycleDays) * 100),
    })),
  },
  {
    empCode: 'NV019', empName: 'Bùi Văn Thắng', dept: 'Bộ phận kho vận', position: 'Nhân viên kho',
    resignDate: '2026-04-22', lastWorkingDate: '2026-04-22',
    ppeItems: [
      {
        ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head',
        issueDate: '2025-04-10', expiryDate: '2028-04-10', quantity: 1, unitCost: 85000,
        daysUsed: daysBetween('2025-04-10', '2026-04-22'), lifecycleDays: 36 * 30, usagePercent: 0,
        shouldRecover: true, recoveryStatus: 'pending',
      },
      {
        ppeId: 'PPE-CAT-016', ppeName: 'Áo phản quang cao tầm nhìn', category: 'body',
        issueDate: '2025-04-10', expiryDate: '2026-04-10', quantity: 1, unitCost: 180000,
        daysUsed: daysBetween('2025-04-10', '2026-04-22'), lifecycleDays: 12 * 30, usagePercent: 0,
        shouldRecover: false, recoveryStatus: 'waived',
      },
    ].map(item => ({
      ...item,
      usagePercent: Math.round((item.daysUsed / item.lifecycleDays) * 100),
    })),
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color, urgent }: {
  icon: React.ElementType; label: string; value: string | number; sub?: string; color: string; urgent?: boolean;
}) {
  return (
    <Card className={`p-4 ${urgent ? 'border-red-300' : ''}`}>
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className={`text-2xl leading-tight ${urgent ? 'text-red-600' : 'text-foreground'}`}>{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
        </div>
      </div>
    </Card>
  );
}

// ─── Bulk Issuance Modal ───────────────────────────────────────────────────────
function BulkIssuanceModal({ onClose }: { onClose: () => void }) {
  const [selectedEmps, setSelectedEmps] = useState<Record<string, boolean>>(
    Object.fromEntries(DUE_FOR_ISSUANCE.map((e) => [e.empCode, true]))
  );
  const [confirmed, setConfirmed] = useState(false);

  const toggleEmp = (code: string) =>
    setSelectedEmps((prev) => ({ ...prev, [code]: !prev[code] }));
  const toggleAll = () => {
    const allOn = DUE_FOR_ISSUANCE.every((e) => selectedEmps[e.empCode]);
    setSelectedEmps(Object.fromEntries(DUE_FOR_ISSUANCE.map((e) => [e.empCode, !allOn])));
  };

  const selectedList = DUE_FOR_ISSUANCE.filter((e) => selectedEmps[e.empCode]);
  const totalItems = selectedList.reduce((s, e) => s + e.dueItems.length, 0);
  const totalCost = selectedList.reduce(
    (s, e) =>
      s +
      e.dueItems.reduce((ss, item) => {
        const cat = PPE_CATALOG.find((c) => c.id === item.ppeId);
        return ss + (cat ? cat.unitCost * item.qty : 0);
      }, 0),
    0
  );

  const REASON_LABEL = { expired: '🔴 Đã hết hạn', 'first-time': '🆕 Lần đầu cấp', 'due-soon': '🟡 Sắp đến kỳ' };
  const REASON_COLOR = {
    expired: 'bg-red-100 text-red-700',
    'first-time': 'bg-blue-100 text-blue-700',
    'due-soon': 'bg-yellow-100 text-yellow-700',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <Card className="w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-primary/5">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-primary" />
            <div>
              <h3 className="text-foreground">Cấp phát BHLĐ định kỳ – Hàng loạt</h3>
              <p className="text-xs text-muted-foreground">Hệ thống tự động phát hiện nhân viên đến kỳ cấp phát theo định biên vị trí</p>
            </div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
        </div>

        {!confirmed ? (
          <>
            {/* Info banner */}
            <div className="px-6 pt-4">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700 flex items-start gap-2">
                <Zap className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500" />
                <span>
                  Hệ thống đã đối soát <strong>danh sách nhân viên</strong> với <strong>ma trận định biên BHLĐ theo vị trí</strong> và lịch sử cấp phát để phát hiện {DUE_FOR_ISSUANCE.length} nhân viên cần cấp phát trong kỳ này. Danh sách BHLĐ được điền sẵn từ cấu hình định biên.
                </span>
              </div>
            </div>

            {/* Select all */}
            <div className="px-6 py-3 flex items-center justify-between border-b border-border">
              <button
                onClick={toggleAll}
                className="flex items-center gap-2 text-sm text-foreground hover:text-primary transition-colors"
              >
                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${DUE_FOR_ISSUANCE.every((e) => selectedEmps[e.empCode]) ? 'bg-primary border-primary' : 'border-border'}`}>
                  {DUE_FOR_ISSUANCE.every((e) => selectedEmps[e.empCode]) && <CheckCheck className="w-3 h-3 text-white" />}
                </div>
                Chọn tất cả ({DUE_FOR_ISSUANCE.length} nhân viên)
              </button>
              <span className="text-xs text-muted-foreground">{selectedList.length} đã chọn · {totalItems} phiếu · {formatVND(totalCost)}</span>
            </div>

            {/* Employee list */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {DUE_FOR_ISSUANCE.map((emp) => {
                const checked = selectedEmps[emp.empCode];
                const matrix = PPE_MATRIX.find((m) => m.id === emp.matrixId);
                return (
                  <div
                    key={emp.empCode}
                    className={`rounded-xl border transition-colors ${checked ? 'border-primary bg-primary/3' : 'border-border'}`}
                  >
                    {/* Employee header row */}
                    <div
                      className="flex items-center gap-3 p-3 cursor-pointer"
                      onClick={() => toggleEmp(emp.empCode)}
                    >
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${checked ? 'bg-primary border-primary' : 'border-border'}`}>
                        {checked && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                      </div>
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm flex-shrink-0 ${checked ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                        {emp.empName.charAt(emp.empName.lastIndexOf(' ') + 1)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-foreground">{emp.empName}</span>
                          <span className="font-mono text-xs text-muted-foreground">{emp.empCode}</span>
                          {matrix && (
                            <span className="px-1.5 py-0.5 rounded text-xs bg-muted text-muted-foreground">{matrix.position}</span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{emp.dept}</p>
                      </div>
                      <span className="text-xs text-muted-foreground flex-shrink-0">{emp.dueItems.length} loại BHLĐ</span>
                    </div>

                    {/* PPE items for this employee */}
                    <div className="px-3 pb-3 space-y-1.5">
                      {emp.dueItems.map((item, idx) => {
                        const cat = PPE_CATALOG.find((c) => c.id === item.ppeId);
                        return (
                          <div key={idx} className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs ${checked ? 'bg-background border-border' : 'bg-muted/40 border-transparent'}`}>
                            <span>{PPE_CATEGORY_ICONS[item.category]}</span>
                            <span className="flex-1 text-foreground">{item.ppeName}</span>
                            <span className="text-muted-foreground">SL: {item.qty} {cat?.unit ?? 'cái'}</span>
                            <span className={`px-1.5 py-0.5 rounded ${REASON_COLOR[item.reason]}`}>{REASON_LABEL[item.reason]}</span>
                            {item.lastIssueDate && (
                              <span className="text-muted-foreground">Cấp gần nhất: {item.lastIssueDate}</span>
                            )}
                            {cat && <span className="text-primary">{formatVND(cat.unitCost * item.qty)}</span>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-border flex items-center justify-between bg-muted/10">
              <div className="text-xs text-muted-foreground">
                <span className="text-foreground">{selectedList.length}</span> nhân viên ·
                <span className="text-foreground ml-1">{totalItems}</span> loại BHLĐ ·
                Tổng chi phí: <span className="text-primary">{formatVND(totalCost)}</span>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={onClose}>Hủy</Button>
                <Button
                  onClick={() => setConfirmed(true)}
                  disabled={selectedList.length === 0}
                  className="gap-1"
                >
                  <ArrowRight className="w-4 h-4" /> Xác nhận cấp phát hàng loạt
                </Button>
              </div>
            </div>
          </>
        ) : (
          /* Confirmed state */
          <div className="flex-1 flex flex-col items-center justify-center gap-4 p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCheck className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h4 className="text-foreground mb-1">Đã tạo phiếu cấp phát hàng loạt thành công!</h4>
              <p className="text-sm text-muted-foreground">
                {selectedList.length} phiếu cấp phát đã được tạo cho {totalItems} loại BHLĐ.
                Nhân viên sẽ nhận thông báo để ký xác nhận điện tử.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              {selectedList.map((e) => (
                <span key={e.empCode} className="px-3 py-1.5 rounded-full bg-green-100 text-green-700 text-xs border border-green-200 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> {e.empName}
                </span>
              ))}
            </div>
            <Button onClick={onClose} className="mt-2">Đóng</Button>
          </div>
        )}
      </Card>
    </div>
  );
}

// ─── Recovery Modal ────────────────────────────────────────────────────────────
function RecoveryModal({ employee, onClose }: { employee: ResignedEmployee; onClose: () => void }) {
  const [items, setItems] = useState(employee.ppeItems.map((i) => ({ ...i })));
  const [confirmed, setConfirmed] = useState(false);

  const pending = items.filter((i) => i.shouldRecover && i.recoveryStatus === 'pending');
  const recoverableValue = pending.reduce((s, i) => {
    const usageLeft = Math.max(0, 1 - i.usagePercent / 100);
    return s + i.unitCost * i.quantity * usageLeft;
  }, 0);

  const setCondition = (ppeId: string, cond: 'good' | 'worn' | 'damaged') =>
    setItems((prev) => prev.map((i) => (i.ppeId === ppeId ? { ...i, condition: cond } : i)));
  const setStatus = (ppeId: string, status: 'recovered' | 'waived') =>
    setItems((prev) => prev.map((i) => (i.ppeId === ppeId ? { ...i, recoveryStatus: status } : i)));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center gap-3 bg-red-50">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
            <UserX className="w-5 h-5 text-red-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-foreground">Thu hồi BHLĐ – {employee.empName}</h3>
            <p className="text-xs text-muted-foreground">{employee.empCode} · {employee.dept} · Nghỉ việc: {employee.resignDate}</p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
        </div>

        {!confirmed ? (
          <>
            <div className="px-6 pt-4">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700 flex items-start gap-2">
                <TriangleAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div>
                  Kiểm tra danh sách BHLĐ của nhân viên nghỉ việc. Các trang bị còn trong ngưỡng thu hồi (&lt;50% vòng đời) cần được thu hồi lại.
                  Giá trị thu hồi ước tính: <strong className="text-amber-800">{formatVND(recoverableValue)}</strong>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {items.map((item) => {
                const barColor = item.usagePercent < 30 ? 'bg-green-500' : item.usagePercent < 60 ? 'bg-yellow-400' : item.usagePercent < 85 ? 'bg-orange-400' : 'bg-red-500';
                const residualPct = Math.max(0, 100 - item.usagePercent);
                const residualValue = item.unitCost * item.quantity * (residualPct / 100);

                return (
                  <Card key={item.ppeId} className={`p-4 ${item.shouldRecover && item.recoveryStatus === 'pending' ? 'border-amber-300' : item.recoveryStatus === 'recovered' ? 'border-green-300 bg-green-50/30' : 'border-border opacity-60'}`}>
                    <div className="flex items-start gap-3">
                      <span className="text-2xl flex-shrink-0 mt-0.5">{PPE_CATEGORY_ICONS[item.category]}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1.5">
                          <span className="text-sm text-foreground">{item.ppeName}</span>
                          <span className="text-xs text-muted-foreground">SL: {item.quantity}</span>
                          {!item.shouldRecover && (
                            <span className="px-1.5 py-0.5 rounded text-xs bg-gray-100 text-gray-500">Không thu hồi</span>
                          )}
                          {item.recoveryStatus === 'recovered' && (
                            <span className="px-1.5 py-0.5 rounded text-xs bg-green-100 text-green-700 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Đã thu hồi
                            </span>
                          )}
                        </div>

                        {/* Date info */}
                        <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground mb-2">
                          <div className="flex items-center gap-1">
                            <CalendarDays className="w-3 h-3 text-primary" />
                            <span>Cấp: <span className="text-foreground">{item.issueDate}</span></span>
                          </div>
                          <div className="flex items-center gap-1">
                            <CalendarClock className="w-3 h-3 text-orange-500" />
                            <span>HH: <span className="text-foreground">{item.expiryDate}</span></span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-blue-500" />
                            <span>Đã dùng: <span className="text-foreground">{item.daysUsed} ngày</span></span>
                          </div>
                        </div>

                        {/* Usage bar */}
                        <div className="mb-2">
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="text-muted-foreground">Tỷ lệ sử dụng</span>
                            <span className={`${item.usagePercent < 50 ? 'text-green-600' : item.usagePercent < 80 ? 'text-yellow-600' : 'text-red-600'}`}>
                              {item.usagePercent}% ({item.daysUsed}/{item.lifecycleDays} ngày)
                            </span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-2">
                            <div className={`h-2 rounded-full ${barColor}`} style={{ width: `${Math.min(100, item.usagePercent)}%` }} />
                          </div>
                        </div>

                        {/* Recovery value */}
                        {item.shouldRecover && (
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Giá trị thu hồi ước tính ({residualPct}% còn lại):</span>
                            <span className="text-green-600">{formatVND(residualValue)}</span>
                          </div>
                        )}

                        {/* Actions */}
                        {item.shouldRecover && item.recoveryStatus === 'pending' && (
                          <div className="flex items-center gap-2 mt-3 pt-2 border-t border-border">
                            <span className="text-xs text-muted-foreground">Tình trạng khi thu:</span>
                            {(['good', 'worn', 'damaged'] as const).map((c) => (
                              <button
                                key={c}
                                onClick={() => setCondition(item.ppeId, c)}
                                className={`px-2 py-1 rounded text-xs border transition-colors ${item.condition === c ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/40'}`}
                              >
                                {c === 'good' ? '✅ Tốt' : c === 'worn' ? '🟡 Mòn' : '❌ Hỏng'}
                              </button>
                            ))}
                            <div className="flex gap-1 ml-auto">
                              <Button
                                size="sm"
                                className="h-7 text-xs gap-1"
                                onClick={() => setStatus(item.ppeId, 'recovered')}
                                disabled={!item.condition}
                              >
                                <Package2 className="w-3 h-3" /> Thu hồi
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs gap-1 text-muted-foreground"
                                onClick={() => setStatus(item.ppeId, 'waived')}
                              >
                                Bỏ qua
                              </Button>
                            </div>
                          </div>
                        )}
                        {item.recoveryStatus === 'recovered' && item.condition && (
                          <div className="mt-2 text-xs text-green-600 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            Đã ghi nhận thu hồi · Tình trạng: {item.condition === 'good' ? 'Tốt' : item.condition === 'worn' ? 'Mòn' : 'Hỏng'}
                          </div>
                        )}
                        {!item.shouldRecover && (
                          <p className="text-xs text-muted-foreground mt-1.5">Không thu hồi – sử dụng vượt ngưỡng hoặc đồ tiêu hao</p>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            <div className="px-6 py-4 border-t border-border flex items-center justify-between bg-muted/5">
              <div className="text-xs text-muted-foreground">
                {items.filter((i) => i.recoveryStatus === 'recovered').length}/{items.filter((i) => i.shouldRecover).length} trang bị đã xử lý thu hồi
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={onClose}>Hủy</Button>
                <Button className="gap-1" onClick={() => setConfirmed(true)}>
                  <ClipboardCheck className="w-4 h-4" /> Hoàn tất biên bản thu hồi
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h4 className="text-foreground mb-1">Biên bản thu hồi đã được lưu</h4>
              <p className="text-sm text-muted-foreground">
                {items.filter((i) => i.recoveryStatus === 'recovered').length} trang bị đã được thu hồi từ <strong>{employee.empName}</strong>.
                Tổng giá trị thu hồi: <span className="text-green-600">{formatVND(recoverableValue)}</span>
              </p>
            </div>
            <Button onClick={onClose}>Đóng</Button>
          </div>
        )}
      </Card>
    </div>
  );
}

// ─── New (Single) Issuance Form ────────────────���──────────────────────────────
function NewIssuanceForm({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<'employee' | 'items' | 'confirm'>('employee');
  const [empCode, setEmpCode] = useState('');
  const [empName, setEmpName] = useState('');
  const [dept, setDept] = useState('');
  const [position, setPosition] = useState('');
  const [selectedItems, setSelectedItems] = useState<Record<string, number>>({});
  const [autoFilled, setAutoFilled] = useState(false);

  const EMPLOYEES_QUICK = [
    { code: 'NV006', name: 'Trần Thị Lan', dept: 'Phân xưởng sản xuất', pos: 'Công nhân SX', matrixId: 'MAT-PPE-001' },
    { code: 'NV008', name: 'Hoàng Văn Quân', dept: 'Phân xưởng SX B', pos: 'Công nhân vận hành', matrixId: 'MAT-PPE-001' },
    { code: 'NV010', name: 'Bùi Văn Hải', dept: 'Phân xưởng gia công', pos: 'Vận hành CNC', matrixId: 'MAT-PPE-001' },
    { code: 'NV017', name: 'Bùi Đức Minh', dept: 'Phân xưởng SX A', pos: 'Kỹ thuật viên điện', matrixId: 'MAT-PPE-002' },
    { code: 'NV021', name: 'Nguyễn Hữu Lộc', dept: 'Bộ phận kho vận', pos: 'Lái xe nâng', matrixId: 'MAT-PPE-004' },
  ];

  const autoFillFromMatrix = (matrixId: string) => {
    const matrix = PPE_MATRIX.find((m) => m.id === matrixId);
    if (!matrix) return;
    const items: Record<string, number> = {};
    matrix.requirements.forEach((req) => { if (!req.isOptional) items[req.ppeId] = req.quantity; });
    setSelectedItems(items);
    setAutoFilled(true);
  };

  const totalCost = Object.entries(selectedItems).reduce((sum, [ppeId, qty]) => {
    const item = PPE_CATALOG.find((c) => c.id === ppeId);
    return sum + (item ? item.unitCost * qty : 0);
  }, 0);

  const toggleItem = (ppeId: string) =>
    setSelectedItems((prev) => { const next = { ...prev }; if (next[ppeId]) delete next[ppeId]; else next[ppeId] = 1; return next; });
  const setQty = (ppeId: string, qty: number) => { if (qty < 1) return; setSelectedItems((prev) => ({ ...prev, [ppeId]: qty })); };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-primary/5">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <h3 className="text-foreground">Phiếu Cấp phát BHLĐ mới</h3>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
        </div>
        <div className="px-6 py-3 border-b border-border flex items-center gap-2 text-xs">
          {(['employee', 'items', 'confirm'] as const).map((s, i) => (
            <div key={s} className="flex items-center gap-1.5">
              {i > 0 && <ArrowRight className="w-3 h-3 text-muted-foreground" />}
              <span className={`px-2.5 py-1 rounded-full border ${step === s ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground'}`}>
                {i + 1}. {s === 'employee' ? 'Chọn NV' : s === 'items' ? 'Chọn BHLĐ' : 'Xác nhận'}
              </span>
            </div>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {step === 'employee' && (
            <div className="space-y-4">
              <p className="text-xs text-muted-foreground">Chọn nhân viên – danh sách BHLĐ sẽ được điền tự động theo định biên vị trí:</p>
              <div className="grid grid-cols-1 gap-2">
                {EMPLOYEES_QUICK.map((e) => (
                  <button
                    key={e.code}
                    onClick={() => { setEmpCode(e.code); setEmpName(e.name); setDept(e.dept); setPosition(e.pos); autoFillFromMatrix(e.matrixId); }}
                    className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-colors ${empCode === e.code ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}
                  >
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm flex-shrink-0 ${empCode === e.code ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                      {e.name.charAt(e.name.lastIndexOf(' ') + 1)}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-foreground">{e.name} <span className="text-xs text-muted-foreground">({e.code})</span></p>
                      <p className="text-xs text-muted-foreground">{e.pos} · {e.dept}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {(() => { const m = PPE_MATRIX.find((mx) => mx.id === e.matrixId); return m ? <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">{m.requirements.length} BHLĐ định biên</span> : null; })()}
                      {empCode === e.code && <CheckCircle2 className="w-4 h-4 text-primary" />}
                    </div>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border">
                <div><label className="text-xs text-muted-foreground mb-1 block">Mã NV</label><Input value={empCode} onChange={(e) => setEmpCode(e.target.value)} placeholder="NV..." /></div>
                <div><label className="text-xs text-muted-foreground mb-1 block">Họ tên</label><Input value={empName} onChange={(e) => setEmpName(e.target.value)} placeholder="Tên nhân viên" /></div>
                <div><label className="text-xs text-muted-foreground mb-1 block">Bộ phận</label><Input value={dept} onChange={(e) => setDept(e.target.value)} placeholder="Bộ phận" /></div>
                <div><label className="text-xs text-muted-foreground mb-1 block">Vị trí</label><Input value={position} onChange={(e) => setPosition(e.target.value)} placeholder="Chức danh" /></div>
              </div>
            </div>
          )}
          {step === 'items' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">BHLĐ cấp phát cho <strong>{empName}</strong>:</p>
                {autoFilled && (
                  <span className="px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs flex items-center gap-1">
                    <Zap className="w-3 h-3" /> Đã tự động điền từ định biên
                  </span>
                )}
              </div>
              {(['head', 'eye-face', 'hand', 'foot', 'body', 'respiratory', 'fall', 'hearing'] as const).map((cat) => {
                const items = PPE_CATALOG.filter((c) => c.category === cat);
                if (!items.length) return null;
                return (
                  <div key={cat}>
                    <p className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1">
                      <span>{PPE_CATEGORY_ICONS[cat]}</span> {PPE_CATEGORY_LABELS[cat]}
                    </p>
                    <div className="space-y-1">
                      {items.map((item) => {
                        const selected = !!selectedItems[item.id];
                        const inv = PPE_INVENTORY.find((i) => i.ppeId === item.id);
                        return (
                          <div key={item.id} onClick={() => toggleItem(item.id)}
                            className={`flex items-center gap-3 p-2.5 rounded-lg border cursor-pointer transition-colors ${selected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'}`}
                          >
                            <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${selected ? 'bg-primary border-primary' : 'border-muted-foreground'}`}>
                              {selected && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-foreground">{item.name}</p>
                              <p className="text-xs text-muted-foreground">{formatVND(item.unitCost)}/{item.unit} · {item.lifecycleMonths === 0 ? 'Dùng 1 lần' : `Chu kỳ ${item.lifecycleMonths}T`}</p>
                            </div>
                            {inv && <span className={`text-xs px-1.5 py-0.5 rounded ${STOCK_STATUS_COLORS[inv.stockStatus]}`}>Tồn: {inv.currentStock}</span>}
                            {selected && (
                              <div className="flex items-center gap-1 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                                <button onClick={() => setQty(item.id, (selectedItems[item.id] || 1) - 1)} className="w-6 h-6 rounded border border-border text-xs flex items-center justify-center hover:bg-muted">−</button>
                                <span className="w-8 text-center text-xs">{selectedItems[item.id]}</span>
                                <button onClick={() => setQty(item.id, (selectedItems[item.id] || 1) + 1)} className="w-6 h-6 rounded border border-border text-xs flex items-center justify-center hover:bg-muted">+</button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {step === 'confirm' && (
            <div className="space-y-4">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700 flex items-start gap-2">
                <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>Nhân viên sẽ nhận thông báo để ký xác nhận điện tử từ điện thoại.</span>
              </div>
              <div className="p-3 bg-muted/20 rounded-lg space-y-1 text-sm">
                <p><span className="text-muted-foreground">Nhân viên:</span> <strong>{empName}</strong> ({empCode})</p>
                <p><span className="text-muted-foreground">Bộ phận:</span> {dept}</p>
                <p><span className="text-muted-foreground">Vị trí:</span> {position}</p>
                <p><span className="text-muted-foreground">Ngày cấp:</span> <strong>2026-04-24</strong></p>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Danh sách trang bị:</p>
                {Object.entries(selectedItems).map(([ppeId, qty]) => {
                  const item = PPE_CATALOG.find((c) => c.id === ppeId);
                  if (!item) return null;
                  const expiry = item.lifecycleMonths > 0 ? addMonths('2026-04-24', item.lifecycleMonths) : 'Dùng 1 lần';
                  return (
                    <div key={ppeId} className="flex items-center gap-2 p-2.5 rounded-lg border border-border text-xs">
                      <span>{PPE_CATEGORY_ICONS[item.category]}</span>
                      <div className="flex-1">
                        <p className="text-foreground">{item.name}</p>
                        <p className="text-muted-foreground">Ngày cấp: 2026-04-24 · HH: {expiry}</p>
                      </div>
                      <span className="text-muted-foreground">SL: {qty} {item.unit}</span>
                      <span className="text-primary">{formatVND(item.unitCost * qty)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/20">
                <span className="text-sm">Tổng chi phí:</span>
                <span className="text-primary">{formatVND(totalCost)}</span>
              </div>
            </div>
          )}
        </div>
        <div className="px-6 py-4 border-t border-border flex items-center justify-between">
          <Button variant="outline" onClick={step === 'employee' ? onClose : () => setStep(step === 'confirm' ? 'items' : 'employee')} className="gap-1">
            {step === 'employee' ? 'Hủy' : <><RotateCcw className="w-3.5 h-3.5" /> Quay lại</>}
          </Button>
          <Button
            onClick={() => { if (step === 'employee') setStep('items'); else if (step === 'items') setStep('confirm'); else onClose(); }}
            disabled={step === 'employee' && !empCode}
            className="gap-1"
          >
            {step === 'confirm' ? <><ClipboardCheck className="w-4 h-4" /> Xác nhận & Lưu phiếu</> : <>Tiếp theo <ArrowRight className="w-3.5 h-3.5" /></>}
          </Button>
        </div>
      </Card>
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export function PPEDashboard() {
  const [activeTab, setActiveTab] = useState<DashTab>('overview');
  const [showNewIssuance, setShowNewIssuance] = useState(false);
  const [showBulkIssuance, setShowBulkIssuance] = useState(false);
  const [recoveryEmployee, setRecoveryEmployee] = useState<ResignedEmployee | null>(null);
  const [expandedIssuance, setExpandedIssuance] = useState<string | null>(null);
  const [expandedMatrix, setExpandedMatrix] = useState<string | null>(null);
  const [searchIssuance, setSearchIssuance] = useState('');
  const [statusFilterIssuance, setStatusFilterIssuance] = useState('');
  const [searchInventory, setSearchInventory] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [lifecycleView, setLifecycleView] = useState<'active' | 'resigned'>('active');

  const TABS: { key: DashTab; label: string; icon: React.ElementType }[] = [
    { key: 'overview', label: 'Tổng quan', icon: BarChart3 },
    { key: 'issuance', label: 'Cấp phát BHLĐ', icon: Shield },
    { key: 'matrix', label: 'Định biên BHLĐ', icon: FileText },
    { key: 'inventory', label: 'Tồn kho', icon: Boxes },
    { key: 'lifecycle', label: 'Vòng đời & Cảnh báo', icon: ShieldAlert },
    { key: 'reports', label: 'Báo cáo & Chi phí', icon: TrendingUp },
  ];

  const allItems = useMemo(() => SAMPLE_ISSUANCES.flatMap((iss) => iss.items), []);
  const expiredItems = allItems.filter((i) => i.status === 'expired');
  const expiringSoonItems = allItems.filter((i) => i.status === 'expiring-soon');
  const lowStockItems = PPE_INVENTORY.filter((i) => i.stockStatus === 'low' || i.stockStatus === 'critical' || i.stockStatus === 'out');
  const pendingSignCount = SAMPLE_ISSUANCES.filter((i) => i.status === 'pending-sign').length;
  const totalCostAllTime = SAMPLE_ISSUANCES.reduce((s, i) => s + i.totalCost, 0);
  const pendingRecovery = RESIGNED_EMPLOYEES.flatMap((e) => e.ppeItems.filter((i) => i.shouldRecover && i.recoveryStatus === 'pending')).length;

  const lifecycleAlerts = useMemo(() => {
    const alerts: Array<{ issuance: PPEIssuance; item: PPEIssuanceItem; urgency: 'expired' | 'expiring' }> = [];
    SAMPLE_ISSUANCES.forEach((iss) => {
      iss.items.forEach((item) => {
        if (item.status === 'expired') alerts.push({ issuance: iss, item, urgency: 'expired' });
        else if (item.status === 'expiring-soon') alerts.push({ issuance: iss, item, urgency: 'expiring' });
      });
    });
    return alerts.sort((a, b) => (a.urgency === 'expired' ? -1 : 1));
  }, [allItems]);

  const filteredIssuances = useMemo(() => {
    return SAMPLE_ISSUANCES.filter((iss) => {
      if (searchIssuance) {
        const q = searchIssuance.toLowerCase();
        if (!iss.employeeName.toLowerCase().includes(q) && !iss.employeeCode.toLowerCase().includes(q) && !iss.issuanceCode.toLowerCase().includes(q)) return false;
      }
      if (statusFilterIssuance && iss.status !== statusFilterIssuance) return false;
      return true;
    });
  }, [searchIssuance, statusFilterIssuance]);

  const filteredInventory = useMemo(() => {
    return PPE_INVENTORY.filter((inv) => {
      const item = PPE_CATALOG.find((c) => c.id === inv.ppeId);
      if (!item) return false;
      if (searchInventory && !item.name.toLowerCase().includes(searchInventory.toLowerCase())) return false;
      if (stockFilter && inv.stockStatus !== stockFilter) return false;
      return true;
    });
  }, [searchInventory, stockFilter]);

  return (
    <div className="space-y-5">
      {showNewIssuance && <NewIssuanceForm onClose={() => setShowNewIssuance(false)} />}
      {showBulkIssuance && <BulkIssuanceModal onClose={() => setShowBulkIssuance(false)} />}
      {recoveryEmployee && <RecoveryModal employee={recoveryEmployee} onClose={() => setRecoveryEmployee(null)} />}

      {/* ── Tabs ── */}
      <div className="border-b border-border">
        <div className="flex gap-0.5 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-3 text-sm border-b-2 flex-shrink-0 transition-colors ${activeTab === tab.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {tab.key === 'issuance' && (pendingSignCount > 0 || DUE_FOR_ISSUANCE.length > 0) && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs bg-blue-100 text-blue-700">{DUE_FOR_ISSUANCE.length} định kỳ</span>
              )}
              {tab.key === 'lifecycle' && (expiredItems.length + expiringSoonItems.length + pendingRecovery) > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs bg-red-100 text-red-700">{expiredItems.length + expiringSoonItems.length + pendingRecovery}</span>
              )}
              {tab.key === 'inventory' && lowStockItems.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs bg-orange-100 text-orange-700">{lowStockItems.length}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ══ TỔNG QUAN ══ */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard icon={Users} label="NV đang dùng BHLĐ" value={SAMPLE_ISSUANCES.filter(i => i.status === 'active').length} sub={`${SAMPLE_ISSUANCES.length} phiếu tổng cộng`} color="bg-primary/10 text-primary" />
            <StatCard icon={ShieldAlert} label="Cảnh báo hết hạn" value={expiredItems.length + expiringSoonItems.length} sub={`${expiredItems.length} hết hạn · ${expiringSoonItems.length} sắp hết`} color="bg-red-100 text-red-600" urgent={expiredItems.length > 0} />
            <StatCard icon={PackageOpen} label="Tồn kho cần nhập" value={lowStockItems.length} sub={`${lowStockItems.filter(i => i.stockStatus === 'critical').length} mức nguy hiểm`} color="bg-orange-100 text-orange-600" urgent={lowStockItems.filter(i => i.stockStatus === 'critical').length > 0} />
            <StatCard icon={CalendarClock} label="NV đến kỳ cấp phát" value={DUE_FOR_ISSUANCE.length} sub={`${DUE_FOR_ISSUANCE.reduce((s, e) => s + e.dueItems.length, 0)} loại BHLĐ cần cấp`} color="bg-blue-100 text-blue-600" />
          </div>

          {/* Due for issuance alert */}
          {DUE_FOR_ISSUANCE.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <CalendarClock className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-blue-800 mb-2">
                    <strong>{DUE_FOR_ISSUANCE.length} nhân viên đến kỳ cấp phát BHLĐ định kỳ</strong>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {DUE_FOR_ISSUANCE.map((e) => (
                      <span key={e.empCode} className="px-2 py-1 rounded-full bg-blue-100 text-blue-700 border border-blue-200 text-xs">
                        {e.empName} · {e.dueItems.length} loại
                      </span>
                    ))}
                  </div>
                </div>
                <Button size="sm" className="flex-shrink-0 gap-1 h-8 text-xs" onClick={() => setShowBulkIssuance(true)}>
                  <Layers className="w-3.5 h-3.5" /> Cấp phát hàng loạt
                </Button>
              </div>
            </div>
          )}

          {/* Resigned + recovery alert */}
          {pendingRecovery > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <UserX className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-amber-800 mb-1">
                    <strong>{pendingRecovery} trang bị BHLĐ cần thu hồi</strong> từ {RESIGNED_EMPLOYEES.filter(e => e.ppeItems.some(i => i.shouldRecover && i.recoveryStatus === 'pending')).length} nhân viên đã nghỉ việc
                  </p>
                  <p className="text-xs text-amber-700">Thời gian sử dụng chưa vượt ngưỡng – có thể thu hồi tái sử dụng</p>
                </div>
                <Button size="sm" variant="outline" className="flex-shrink-0 gap-1 h-8 text-xs border-amber-300 text-amber-700 hover:bg-amber-50" onClick={() => { setActiveTab('lifecycle'); setLifecycleView('resigned'); }}>
                  <UserX className="w-3.5 h-3.5" /> Xử lý thu hồi
                </Button>
              </div>
            </div>
          )}

          {/* Alert banner: expired */}
          {expiredItems.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-red-800 mb-2">
                    <strong>Cần thay thế ngay:</strong> {expiredItems.length} trang bị đã hết hạn · {pendingSignCount} phiếu chưa được ký nhận
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {lifecycleAlerts.slice(0, 3).map((a, i) => (
                      <span key={i} className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border ${a.urgency === 'expired' ? 'bg-red-100 text-red-700 border-red-300' : 'bg-yellow-100 text-yellow-700 border-yellow-300'}`}>
                        {a.urgency === 'expired' ? <XCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        {a.issuance.employeeName} · {a.item.ppeName}
                      </span>
                    ))}
                  </div>
                </div>
                <Button size="sm" variant="outline" className="flex-shrink-0 gap-1 border-red-300 text-red-600 h-8 text-xs" onClick={() => setActiveTab('lifecycle')}>
                  <ShieldAlert className="w-3.5 h-3.5" /> Xem cảnh báo
                </Button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card className="p-5">
              <h4 className="text-foreground mb-4 flex items-center gap-2"><Shield className="w-4 h-4 text-primary" /> Phiếu cấp phát gần đây</h4>
              <div className="space-y-2">
                {SAMPLE_ISSUANCES.slice(0, 5).map((iss) => (
                  <div key={iss.id} className="flex items-center gap-3 p-2.5 rounded-lg border border-border hover:bg-muted/20 transition-colors">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0 ${iss.status === 'pending-sign' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                      {iss.employeeName.charAt(iss.employeeName.lastIndexOf(' ') + 1)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground truncate">{iss.employeeName} <span className="text-xs text-muted-foreground">({iss.employeeCode})</span></p>
                      <p className="text-xs text-muted-foreground">{iss.issuanceDate} · {iss.items.length} loại BHLĐ</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`px-2 py-0.5 rounded text-xs ${ISSUANCE_STATUS_COLORS[iss.status]}`}>{ISSUANCE_STATUS_LABELS[iss.status]}</span>
                      <span className="text-xs text-primary">{formatVND(iss.totalCost)}</span>
                    </div>
                  </div>
                ))}
              </div>
              <Button variant="outline" size="sm" className="mt-3 w-full text-xs" onClick={() => setActiveTab('issuance')}>Xem tất cả phiếu →</Button>
            </Card>

            <Card className="p-5">
              <h4 className="text-foreground mb-4 flex items-center gap-2"><ShoppingCart className="w-4 h-4 text-orange-500" /> Tồn kho cần nhập bổ sung</h4>
              <div className="space-y-2">
                {lowStockItems.map((inv) => {
                  const item = PPE_CATALOG.find((c) => c.id === inv.ppeId)!;
                  const pct = Math.round((inv.currentStock / inv.maxStock) * 100);
                  return (
                    <div key={inv.ppeId} className="p-2.5 rounded-lg border border-border">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-1.5"><span>{PPE_CATEGORY_ICONS[item.category]}</span><span className="text-xs text-foreground">{item.name}</span></div>
                        <span className={`px-2 py-0.5 rounded text-xs ${STOCK_STATUS_COLORS[inv.stockStatus]}`}>{STOCK_STATUS_LABELS[inv.stockStatus]}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                          <div className={`h-1.5 rounded-full ${inv.stockStatus === 'critical' ? 'bg-red-500' : 'bg-yellow-400'}`} style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-muted-foreground">{inv.currentStock}/{inv.maxStock}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <Button variant="outline" size="sm" className="mt-3 w-full text-xs" onClick={() => setActiveTab('inventory')}>Xem toàn bộ tồn kho →</Button>
            </Card>
          </div>

          <Card className="p-5">
            <h4 className="text-foreground mb-4 flex items-center gap-2"><Building2 className="w-4 h-4 text-primary" /> Chi phí BHLĐ theo bộ phận (2026)</h4>
            <div className="space-y-2">
              {PPE_DEPT_COSTS.map((d) => {
                const maxCost = Math.max(...PPE_DEPT_COSTS.map((x) => x.total));
                const pct = Math.round((d.total / maxCost) * 100);
                return (
                  <div key={d.dept} className="flex items-center gap-3">
                    <span className="text-xs text-foreground w-44 flex-shrink-0 truncate">{d.dept}</span>
                    <div className="flex-1 bg-gray-100 rounded-full h-2"><div className="bg-primary h-2 rounded-full" style={{ width: `${pct}%` }} /></div>
                    <span className="text-xs text-primary w-24 text-right flex-shrink-0">{formatVND(d.total)}</span>
                    <span className="text-xs text-muted-foreground w-14 text-right flex-shrink-0">{d.employees} NV</span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* ══ CẤP PHÁT BHLĐ ══ */}
      {activeTab === 'issuance' && (
        <div className="space-y-4">
          {/* Bulk issuance banner */}
          {DUE_FOR_ISSUANCE.length > 0 && (
            <div className="p-4 rounded-xl border-2 border-primary/30 bg-primary/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Layers className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-foreground">
                    <strong>{DUE_FOR_ISSUANCE.length} nhân viên</strong> đến kỳ cấp phát BHLĐ định kỳ (hệ thống tự phát hiện từ ma trận định biên & lịch sử cấp phát)
                  </p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {DUE_FOR_ISSUANCE.map((e) => {
                      const expColor = e.dueItems.some(d => d.reason === 'expired') ? 'bg-red-100 text-red-700' : e.dueItems.some(d => d.reason === 'first-time') ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700';
                      return (
                        <span key={e.empCode} className={`text-xs px-2 py-0.5 rounded ${expColor}`}>
                          {e.empName} ({e.dueItems.length} loại)
                        </span>
                      );
                    })}
                  </div>
                </div>
                <Button className="flex-shrink-0 gap-1" onClick={() => setShowBulkIssuance(true)}>
                  <CheckCheck className="w-4 h-4" /> Cấp phát tất cả định kỳ
                </Button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 min-w-44">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm nhân viên, mã phiếu..." className="pl-9" value={searchIssuance} onChange={(e) => setSearchIssuance(e.target.value)} />
            </div>
            <select value={statusFilterIssuance} onChange={(e) => setStatusFilterIssuance(e.target.value)}
              className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary">
              <option value="">Tất cả trạng thái</option>
              <option value="pending-sign">⏳ Chờ ký nhận</option>
              <option value="active">✅ Đang sử dụng</option>
              <option value="returned">↩️ Đã thu hồi</option>
              <option value="lost">❌ Thất lạc</option>
            </select>
            {(searchIssuance || statusFilterIssuance) && (
              <Button variant="outline" size="sm" onClick={() => { setSearchIssuance(''); setStatusFilterIssuance(''); }} className="gap-1 h-9 text-xs">
                <RefreshCw className="w-3 h-3" /> Xóa lọc
              </Button>
            )}
            <Button variant="outline" className="gap-1" onClick={() => setShowNewIssuance(true)}>
              <Plus className="w-4 h-4" /> Cấp phát 1 NV
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">{filteredIssuances.length} phiếu cấp phát</p>

          <div className="space-y-3">
            {filteredIssuances.map((iss) => {
              const isExpanded = expandedIssuance === iss.id;
              const hasAlert = iss.items.some((i) => i.status === 'expired' || i.status === 'expiring-soon');
              return (
                <Card key={iss.id} className={`overflow-hidden ${hasAlert ? 'border-yellow-300' : ''}`}>
                  <div className="p-4 cursor-pointer hover:bg-muted/20 transition-colors" onClick={() => setExpandedIssuance(isExpanded ? null : iss.id)}>
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm flex-shrink-0 ${iss.status === 'pending-sign' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                        {iss.employeeName.charAt(iss.employeeName.lastIndexOf(' ') + 1)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-0.5">
                          <span className="text-sm text-foreground">{iss.employeeName}</span>
                          <span className="font-mono text-xs text-muted-foreground">{iss.employeeCode}</span>
                          <span className={`px-2 py-0.5 rounded text-xs ${ISSUANCE_STATUS_COLORS[iss.status]}`}>{ISSUANCE_STATUS_LABELS[iss.status]}</span>
                          {hasAlert && (
                            <span className="px-2 py-0.5 rounded text-xs bg-yellow-100 text-yellow-700 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" /> Có BHLĐ cần thay thế
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{iss.department} · {iss.position}</p>
                        <div className="flex flex-wrap gap-3 mt-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><FileText className="w-3 h-3" />{iss.issuanceCode}</span>
                          <span className="flex items-center gap-1"><CalendarDays className="w-3 h-3 text-primary" />Ngày cấp: <strong className="text-foreground">{iss.issuanceDate}</strong></span>
                          <span>{iss.items.length} loại BHLĐ</span>
                          <span className="text-primary">{formatVND(iss.totalCost)}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <div className="flex gap-0.5">
                          {iss.items.map((item, i) => (
                            <span key={i} className={`w-2.5 h-2.5 rounded-full ${item.status === 'expired' ? 'bg-red-500' : item.status === 'expiring-soon' ? 'bg-yellow-400' : 'bg-green-500'}`} title={`${item.ppeName}: ${ITEM_STATUS_LABELS[item.status]}`} />
                          ))}
                        </div>
                        {iss.status === 'pending-sign' && (
                          <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-yellow-300 text-yellow-700 hover:bg-yellow-50" onClick={(e) => e.stopPropagation()}>
                            <PenLine className="w-3 h-3" /> Ký nhận
                          </Button>
                        )}
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                      </div>
                    </div>
                  </div>
                  {isExpanded && (
                    <div className="border-t border-border">
                      <div className="p-4 bg-muted/5 space-y-2">
                        <p className="text-xs text-muted-foreground mb-2">Chi tiết trang bị đã cấp phát:</p>
                        {iss.items.map((item, idx) => (
                          <div key={idx} className={`flex items-center gap-3 p-2.5 rounded-lg border text-xs ${item.status === 'expired' ? 'bg-red-50/50 border-red-200' : item.status === 'expiring-soon' ? 'bg-yellow-50/50 border-yellow-200' : 'bg-green-50/30 border-green-200'}`}>
                            <span className="text-base flex-shrink-0">{PPE_CATEGORY_ICONS[item.category]}</span>
                            <div className="flex-1 min-w-0">
                              <p className="text-foreground">{item.ppeName}</p>
                              <div className="flex gap-2 text-muted-foreground mt-0.5">
                                <span className="flex items-center gap-0.5"><CalendarDays className="w-3 h-3 text-primary" />Cấp: <strong className="text-foreground">{item.issueDate}</strong></span>
                                <span>·</span>
                                <span className="flex items-center gap-0.5"><CalendarClock className="w-3 h-3 text-orange-400" />HH: {item.expiryDate}</span>
                                <span>· SL: {item.quantity}</span>
                              </div>
                              {item.notes && <p className="text-red-600 mt-0.5">{item.notes}</p>}
                            </div>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${ITEM_STATUS_COLORS[item.status]}`}>
                              {item.status === 'expired' && <XCircle className="w-3 h-3" />}
                              {item.status === 'expiring-soon' && <Clock className="w-3 h-3" />}
                              {item.status === 'in-use' && <CheckCircle2 className="w-3 h-3" />}
                              {ITEM_STATUS_LABELS[item.status]}
                            </span>
                            <span className="text-primary flex-shrink-0">{formatVND(item.unitCost * item.quantity)}</span>
                          </div>
                        ))}
                        <div className="flex items-center justify-between pt-2 border-t border-border text-xs text-muted-foreground">
                          <span>Cấp bởi: {iss.issuedBy}</span>
                          {iss.signedByEmployee
                            ? <span className="flex items-center gap-1 text-green-600"><CheckCircle2 className="w-3 h-3" />Đã ký nhận ({iss.signedDate})</span>
                            : <span className="flex items-center gap-1 text-yellow-600"><Clock className="w-3 h-3" />Chờ ký xác nhận</span>}
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ══ ĐỊNH BIÊN BHLĐ ══ */}
      {activeTab === 'matrix' && (
        <div className="space-y-4">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700 flex items-start gap-2">
            <Zap className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500" />
            <div>
              <strong>Ma trận Định biên BHLĐ:</strong> Thiết lập định biên PPE theo <em>Vị trí</em> và <em>Khu vực làm việc</em>. Liên kết với HIRA để tự động bổ sung BHLĐ phù hợp theo mức độ rủi ro. Khi chọn nhân viên để cấp phát, danh sách BHLĐ sẽ được điền tự động từ bảng này.
            </div>
          </div>
          <div className="space-y-3">
            {PPE_MATRIX.map((row) => {
              const isExpanded = expandedMatrix === row.id;
              return (
                <Card key={row.id} className="overflow-hidden">
                  <div className="p-4 cursor-pointer hover:bg-muted/20 transition-colors" onClick={() => setExpandedMatrix(isExpanded ? null : row.id)}>
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${row.riskLevel === 'high' ? 'bg-red-100' : row.riskLevel === 'medium' ? 'bg-yellow-100' : 'bg-green-100'}`}>
                        <Shield className={`w-5 h-5 ${row.riskLevel === 'high' ? 'text-red-600' : row.riskLevel === 'medium' ? 'text-yellow-600' : 'text-green-600'}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-0.5">
                          <span className="text-sm text-foreground">{row.position}</span>
                          <span className={`px-2 py-0.5 rounded border text-xs ${RISK_LEVEL_COLORS[row.riskLevel]}`}>
                            {row.riskLevel === 'high' ? '🔴 Rủi ro cao' : row.riskLevel === 'medium' ? '🟡 Trung bình' : '🟢 Thấp'}
                          </span>
                          {row.linkedRiskIds.map((rid) => (
                            <span key={rid} className="px-2 py-0.5 rounded text-xs bg-orange-100 text-orange-600 border border-orange-200 flex items-center gap-0.5">
                              <ShieldAlert className="w-2.5 h-2.5" />{rid}
                            </span>
                          ))}
                        </div>
                        <p className="text-xs text-muted-foreground">{row.department} · {row.workArea}</p>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <div className="flex gap-1">{row.requirements.map((req, i) => (<span key={i} title={`${PPE_CATEGORY_LABELS[req.category]}: ${req.ppeName}`} className="text-base">{PPE_CATEGORY_ICONS[req.category]}</span>))}</div>
                        <span className="text-xs text-muted-foreground">{row.requirements.length} loại</span>
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                      </div>
                    </div>
                  </div>
                  {isExpanded && (
                    <div className="border-t border-border p-4 bg-muted/5 space-y-3">
                      <p className="text-xs text-muted-foreground">Định biên BHLĐ bắt buộc theo vị trí <strong>{row.position}</strong>:</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {row.requirements.map((req, idx) => (
                          <div key={idx} className={`flex items-start gap-2 p-2.5 rounded-lg border text-xs ${req.isOptional ? 'border-dashed border-gray-300 bg-gray-50' : 'border-border bg-background'}`}>
                            <span className="text-base flex-shrink-0">{PPE_CATEGORY_ICONS[req.category]}</span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1 flex-wrap mb-0.5">
                                <span className="text-foreground">{req.ppeName}</span>
                                {req.isOptional && <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">Không bắt buộc</span>}
                                {req.linkedRiskIds?.map((rid) => (<span key={rid} className="px-1 py-0.5 rounded bg-orange-100 text-orange-600 text-xs">{rid}</span>))}
                              </div>
                              <div className="text-muted-foreground space-x-2">
                                <span>SL: {req.quantity} {PPE_CATALOG.find((c) => c.id === req.ppeId)?.unit ?? 'cái'}</span>
                                <span>·</span>
                                <span>Chu kỳ: {req.cycleMonths === 0 ? 'Dùng 1 lần' : `${req.cycleMonths} tháng`}</span>
                              </div>
                              {req.notes && <p className="text-blue-600 mt-0.5">{req.notes}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ══ TỒN KHO ══ */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 min-w-44">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm thiết bị BHLĐ..." className="pl-9" value={searchInventory} onChange={(e) => setSearchInventory(e.target.value)} />
            </div>
            <select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}
              className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary">
              <option value="">Tất cả trạng thái</option>
              <option value="ok">✅ Đủ hàng</option>
              <option value="low">⚠️ Sắp hết</option>
              <option value="critical">🔴 Tồn kho thấp</option>
            </select>
            {(searchInventory || stockFilter) && (
              <Button variant="outline" size="sm" onClick={() => { setSearchInventory(''); setStockFilter(''); }} className="gap-1 h-9 text-xs">
                <RefreshCw className="w-3 h-3" /> Xóa lọc
              </Button>
            )}
            <Button variant="outline" className="gap-1 ml-auto"><Plus className="w-4 h-4" /> Nhập kho</Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredInventory.map((inv) => {
              const item = PPE_CATALOG.find((c) => c.id === inv.ppeId)!;
              if (!item) return null;
              const pct = Math.min(100, Math.round((inv.currentStock / inv.maxStock) * 100));
              const barColor = inv.stockStatus === 'ok' ? 'bg-green-500' : inv.stockStatus === 'low' ? 'bg-yellow-400' : 'bg-red-500';
              return (
                <Card key={inv.ppeId} className={`p-4 ${inv.stockStatus === 'critical' ? 'border-red-300' : inv.stockStatus === 'low' ? 'border-yellow-300' : ''}`}>
                  <div className="flex items-start gap-2 mb-3">
                    <span className="text-2xl flex-shrink-0">{PPE_CATEGORY_ICONS[item.category]}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground leading-snug">{item.name}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className={`px-1.5 py-0.5 rounded text-xs border ${PPE_CATEGORY_COLORS[item.category]}`}>{PPE_CATEGORY_LABELS[item.category]}</span>
                        <span className={`px-1.5 py-0.5 rounded text-xs ${STOCK_STATUS_COLORS[inv.stockStatus]}`}>{STOCK_STATUS_LABELS[inv.stockStatus]}</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-muted-foreground">Tồn kho hiện tại</span>
                      <span className={`${inv.stockStatus === 'ok' ? 'text-green-600' : inv.stockStatus === 'low' ? 'text-yellow-600' : 'text-red-600'}`}>{inv.currentStock} / {inv.maxStock} {item.unit}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className={`h-2 rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex items-center justify-between text-muted-foreground">
                      <span>Tối thiểu: {inv.minStock}</span>
                      <span>Nhập lần cuối: {inv.lastRestockDate}</span>
                    </div>
                    <div className="flex items-center justify-between text-muted-foreground pt-1 border-t border-border/50">
                      <span>Đơn giá: {formatVND(item.unitCost)}</span>
                      <span className="font-mono">{item.code}</span>
                    </div>
                    <p className="text-muted-foreground">{inv.location}</p>
                  </div>
                  {(inv.stockStatus === 'critical' || inv.stockStatus === 'low') && (
                    <Button size="sm" variant="outline" className="w-full mt-3 text-xs gap-1 border-orange-300 text-orange-600 hover:bg-orange-50 h-7">
                      <ShoppingCart className="w-3 h-3" /> Đặt nhập kho
                    </Button>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ══ VÒNG ĐỜI & CẢNH BÁO ══ */}
      {activeTab === 'lifecycle' && (
        <div className="space-y-4">
          {/* Sub-tabs */}
          <div className="flex gap-2">
            <button
              onClick={() => setLifecycleView('active')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm border transition-colors ${lifecycleView === 'active' ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}
            >
              <Shield className="w-4 h-4" />
              Vòng đời BHLĐ đang dùng
              {(expiredItems.length + expiringSoonItems.length) > 0 && (
                <span className={`px-1.5 py-0.5 rounded-full text-xs ${lifecycleView === 'active' ? 'bg-white/20 text-white' : 'bg-red-100 text-red-700'}`}>{expiredItems.length + expiringSoonItems.length}</span>
              )}
            </button>
            <button
              onClick={() => setLifecycleView('resigned')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm border transition-colors ${lifecycleView === 'resigned' ? 'bg-amber-600 text-white border-amber-600' : 'border-border text-muted-foreground hover:text-foreground'}`}
            >
              <UserX className="w-4 h-4" />
              NV nghỉ việc – Thu hồi BHLĐ
              {pendingRecovery > 0 && (
                <span className={`px-1.5 py-0.5 rounded-full text-xs ${lifecycleView === 'resigned' ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-700'}`}>{pendingRecovery} chưa xử lý</span>
              )}
            </button>
          </div>

          {/* ─ View: Active lifecycle ─ */}
          {lifecycleView === 'active' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Card className="p-4 border-red-300 bg-red-50">
                  <div className="flex items-center gap-3">
                    <XCircle className="w-8 h-8 text-red-500 flex-shrink-0" />
                    <div><p className="text-xs text-red-600">Đã hết hạn (cần thay ngay)</p><p className="text-2xl text-red-700">{expiredItems.length}</p></div>
                  </div>
                </Card>
                <Card className="p-4 border-yellow-300 bg-yellow-50">
                  <div className="flex items-center gap-3">
                    <Clock className="w-8 h-8 text-yellow-500 flex-shrink-0" />
                    <div><p className="text-xs text-yellow-700">Sắp hết hạn (&lt;60 ngày)</p><p className="text-2xl text-yellow-700">{expiringSoonItems.length}</p></div>
                  </div>
                </Card>
                <Card className="p-4">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-8 h-8 text-green-500 flex-shrink-0" />
                    <div><p className="text-xs text-muted-foreground">Đang sử dụng bình thường</p><p className="text-2xl text-green-600">{allItems.filter(i => i.status === 'in-use').length}</p></div>
                  </div>
                </Card>
              </div>

              {lifecycleAlerts.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">
                  <ShieldCheck className="w-10 h-10 mx-auto mb-2 text-green-400" />
                  <p>Không có cảnh báo vòng đời nào</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {/* Expired */}
                  {lifecycleAlerts.filter(a => a.urgency === 'expired').length > 0 && (
                    <>
                      <p className="text-xs text-red-600 flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /><strong>Đã hết hạn – Cần thay thế ngay:</strong></p>
                      {lifecycleAlerts.filter(a => a.urgency === 'expired').map((alert, i) => (
                        <Card key={i} className="p-3 border-red-200 bg-red-50/30">
                          <div className="flex items-start gap-3">
                            <span className="text-2xl flex-shrink-0">{PPE_CATEGORY_ICONS[alert.item.category]}</span>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 mb-0.5">
                                <span className="text-sm text-foreground">{alert.issuance.employeeName}</span>
                                <span className="font-mono text-xs text-muted-foreground">{alert.issuance.employeeCode}</span>
                                <span className="px-2 py-0.5 rounded text-xs bg-red-100 text-red-700 border border-red-200 flex items-center gap-1"><XCircle className="w-3 h-3" />Hết hạn</span>
                              </div>
                              <p className="text-xs text-muted-foreground">{alert.issuance.department}</p>
                              <p className="text-xs text-foreground mt-0.5">{alert.item.ppeName}</p>
                              <div className="flex gap-3 text-xs mt-0.5">
                                <span className="flex items-center gap-0.5 text-muted-foreground"><CalendarDays className="w-3 h-3 text-primary" />Cấp: <strong className="text-foreground">{alert.item.issueDate}</strong></span>
                                <span className="flex items-center gap-0.5 text-red-600"><CalendarClock className="w-3 h-3" />HH: {alert.item.expiryDate}</span>
                              </div>
                            </div>
                            <Button size="sm" className="flex-shrink-0 h-8 text-xs gap-1 bg-red-600 hover:bg-red-700" onClick={() => setShowNewIssuance(true)}>
                              <Plus className="w-3 h-3" /> Cấp phát lại
                            </Button>
                          </div>
                        </Card>
                      ))}
                    </>
                  )}
                  {/* Expiring soon */}
                  {lifecycleAlerts.filter(a => a.urgency === 'expiring').length > 0 && (
                    <>
                      <p className="text-xs text-yellow-700 mt-3 flex items-center gap-1"><Clock className="w-3.5 h-3.5" /><strong>Sắp hết hạn – Cần lên kế hoạch thay thế:</strong></p>
                      {lifecycleAlerts.filter(a => a.urgency === 'expiring').map((alert, i) => (
                        <Card key={i} className="p-3 border-yellow-200 bg-yellow-50/30">
                          <div className="flex items-start gap-3">
                            <span className="text-2xl flex-shrink-0">{PPE_CATEGORY_ICONS[alert.item.category]}</span>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 mb-0.5">
                                <span className="text-sm text-foreground">{alert.issuance.employeeName}</span>
                                <span className="font-mono text-xs text-muted-foreground">{alert.issuance.employeeCode}</span>
                                <span className="px-2 py-0.5 rounded text-xs bg-yellow-100 text-yellow-700 border border-yellow-200 flex items-center gap-1"><Clock className="w-3 h-3" />Sắp hết hạn</span>
                              </div>
                              <p className="text-xs text-muted-foreground">{alert.issuance.department}</p>
                              <p className="text-xs text-foreground mt-0.5">{alert.item.ppeName}</p>
                              <div className="flex gap-3 text-xs mt-0.5">
                                <span className="flex items-center gap-0.5 text-muted-foreground"><CalendarDays className="w-3 h-3 text-primary" />Cấp: <strong className="text-foreground">{alert.item.issueDate}</strong></span>
                                <span className="flex items-center gap-0.5 text-yellow-600"><CalendarClock className="w-3 h-3" />HH: {alert.item.expiryDate}</span>
                              </div>
                            </div>
                            <Button size="sm" variant="outline" className="flex-shrink-0 h-8 text-xs gap-1 border-yellow-300 text-yellow-700" onClick={() => setShowBulkIssuance(true)}>
                              <RefreshCw className="w-3 h-3" /> Lên kế hoạch
                            </Button>
                          </div>
                        </Card>
                      ))}
                    </>
                  )}
                </div>
              )}
            </>
          )}

          {/* ─ View: Resigned employees ─ */}
          {lifecycleView === 'resigned' && (
            <div className="space-y-4">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start gap-2">
                <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
                <div>
                  <strong>Quy tắc thu hồi:</strong> Trang bị còn &lt;50% vòng đời sử dụng khi NV nghỉ việc sẽ được đánh dấu <em>cần thu hồi</em>. Bộ phận kho ghi nhận tình trạng thực tế và cập nhật vào biên bản. Đồ tiêu hao (nút tai, khẩu trang...) không thu hồi.
                </div>
              </div>

              {RESIGNED_EMPLOYEES.map((emp) => {
                const pendingCount = emp.ppeItems.filter(i => i.shouldRecover && i.recoveryStatus === 'pending').length;
                const recoveredCount = emp.ppeItems.filter(i => i.recoveryStatus === 'recovered').length;
                const totalRecoverValue = emp.ppeItems
                  .filter(i => i.shouldRecover)
                  .reduce((s, i) => s + i.unitCost * i.quantity * Math.max(0, (1 - i.usagePercent / 100)), 0);

                return (
                  <Card key={emp.empCode} className={`overflow-hidden ${pendingCount > 0 ? 'border-amber-300' : 'border-green-300'}`}>
                    <div className="p-4">
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${pendingCount > 0 ? 'bg-amber-100' : 'bg-green-100'}`}>
                          <UserX className={`w-5 h-5 ${pendingCount > 0 ? 'text-amber-600' : 'text-green-600'}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-0.5">
                            <span className="text-sm text-foreground">{emp.empName}</span>
                            <span className="font-mono text-xs text-muted-foreground">{emp.empCode}</span>
                            {pendingCount > 0
                              ? <span className="px-2 py-0.5 rounded text-xs bg-amber-100 text-amber-700 border border-amber-200 flex items-center gap-1"><TriangleAlert className="w-3 h-3" />{pendingCount} chưa thu hồi</span>
                              : <span className="px-2 py-0.5 rounded text-xs bg-green-100 text-green-700 border border-green-200 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" />Đã xử lý xong</span>
                            }
                          </div>
                          <p className="text-xs text-muted-foreground">{emp.department} · {emp.position}</p>
                          <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><UserX className="w-3 h-3 text-red-400" />Nghỉ việc: <strong className="text-foreground">{emp.resignDate}</strong></span>
                            <span>{emp.ppeItems.length} loại BHLĐ · {recoveredCount} đã thu hồi</span>
                            <span className="text-green-600">Giá trị ≈ {formatVND(totalRecoverValue)}</span>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant={pendingCount > 0 ? 'default' : 'outline'}
                          className={`flex-shrink-0 gap-1 ${pendingCount > 0 ? 'bg-amber-600 hover:bg-amber-700 text-white' : ''}`}
                          onClick={() => setRecoveryEmployee(emp)}
                        >
                          <Package2 className="w-3.5 h-3.5" />
                          {pendingCount > 0 ? 'Xử lý thu hồi' : 'Xem chi tiết'}
                        </Button>
                      </div>

                      {/* Summary row of PPE items */}
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {emp.ppeItems.map((item) => {
                          const barColor = item.usagePercent < 30 ? 'bg-green-500' : item.usagePercent < 60 ? 'bg-yellow-400' : item.usagePercent < 85 ? 'bg-orange-400' : 'bg-red-500';
                          return (
                            <div key={item.ppeId} className={`flex items-start gap-2 p-2 rounded-lg border text-xs ${item.recoveryStatus === 'recovered' ? 'bg-green-50/40 border-green-200' : item.shouldRecover && item.recoveryStatus === 'pending' ? 'bg-amber-50/40 border-amber-200' : 'bg-gray-50 border-gray-200'}`}>
                              <span className="flex-shrink-0 text-base">{PPE_CATEGORY_ICONS[item.category]}</span>
                              <div className="flex-1 min-w-0">
                                <p className="text-foreground truncate">{item.ppeName}</p>
                                <div className="flex gap-1 text-muted-foreground mt-0.5 flex-wrap">
                                  <span className="flex items-center gap-0.5"><CalendarDays className="w-2.5 h-2.5 text-primary" />Cấp: {item.issueDate}</span>
                                </div>
                                <div className="mt-1 flex items-center gap-1.5">
                                  <div className="flex-1 bg-gray-200 rounded-full h-1">
                                    <div className={`h-1 rounded-full ${barColor}`} style={{ width: `${Math.min(100, item.usagePercent)}%` }} />
                                  </div>
                                  <span className={`text-xs ${item.usagePercent < 50 ? 'text-green-600' : 'text-orange-600'}`}>{item.usagePercent}%</span>
                                </div>
                                <p className="text-muted-foreground">{item.daysUsed} ngày / {item.lifecycleDays} ngày</p>
                                {!item.shouldRecover && <p className="text-gray-400">Không thu hồi</p>}
                                {item.recoveryStatus === 'recovered' && (
                                  <p className="text-green-600 flex items-center gap-0.5"><CheckCircle2 className="w-3 h-3" />Thu hồi · {item.condition === 'good' ? 'Tốt' : item.condition === 'worn' ? 'Mòn' : 'Hỏng'}</p>
                                )}
                                {item.shouldRecover && item.recoveryStatus === 'pending' && (
                                  <p className="text-amber-600 flex items-center gap-0.5"><Clock className="w-3 h-3" />Chờ thu hồi</p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ══ BÁO CÁO & CHI PHÍ ══ */}
      {activeTab === 'reports' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Tổng chi phí BHLĐ', value: formatVND(totalCostAllTime), sub: 'Tất cả phiếu cấp phát', color: 'bg-primary/10 text-primary', icon: TrendingUp },
              { label: 'Chi phí Q1/2026', value: formatVND(PPE_DEPT_COSTS.reduce((s, d) => s + d.q1Cost, 0)), sub: 'Jan – Mar 2026', color: 'bg-blue-100 text-blue-600', icon: BarChart3 },
              { label: 'Chi phí Q2/2026', value: formatVND(PPE_DEPT_COSTS.reduce((s, d) => s + d.q2Cost, 0)), sub: 'Apr 2026', color: 'bg-teal-100 text-teal-600', icon: BarChart3 },
              { label: 'Tổng NV được cấp', value: SAMPLE_ISSUANCES.length, sub: `${SAMPLE_ISSUANCES.filter(i => i.status === 'active').length} đang sử dụng`, color: 'bg-green-100 text-green-600', icon: Users },
            ].map((s) => (
              <Card key={s.label} className="p-4">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${s.color}`}><s.icon className="w-5 h-5" /></div>
                  <div><p className="text-xs text-muted-foreground">{s.label}</p><p className="text-lg text-foreground leading-tight">{s.value}</p><p className="text-xs text-muted-foreground">{s.sub}</p></div>
                </div>
              </Card>
            ))}
          </div>

          <Card className="p-5">
            <h4 className="text-foreground mb-4 flex items-center gap-2"><Building2 className="w-4 h-4 text-primary" /> Chi phí BHLĐ theo Bộ phận – Năm 2026</h4>
            <div className="space-y-3">
              {PPE_DEPT_COSTS.sort((a, b) => b.total - a.total).map((d) => {
                const maxCost = Math.max(...PPE_DEPT_COSTS.map((x) => x.total));
                const perPerson = Math.round(d.total / d.employees);
                return (
                  <div key={d.dept}>
                    <div className="flex items-center justify-between mb-1 text-xs">
                      <span className="text-foreground">{d.dept}</span>
                      <div className="flex gap-4 text-muted-foreground">
                        <span>{d.employees} NV</span>
                        <span>TB/NV: {formatVND(perPerson)}</span>
                        <span className="text-primary">{formatVND(d.total)}</span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2.5 flex overflow-hidden">
                      <div className="bg-primary h-2.5" style={{ width: `${Math.round((d.q1Cost / maxCost) * 100)}%` }} title={`Q1: ${formatVND(d.q1Cost)}`} />
                      <div className="bg-teal-400 h-2.5" style={{ width: `${Math.round((d.q2Cost / maxCost) * 100)}%` }} title={`Q2: ${formatVND(d.q2Cost)}`} />
                    </div>
                  </div>
                );
              })}
              <div className="flex gap-4 text-xs text-muted-foreground pt-2">
                <span className="flex items-center gap-1"><span className="w-3 h-2 rounded bg-primary inline-block" />Q1/2026</span>
                <span className="flex items-center gap-1"><span className="w-3 h-2 rounded bg-teal-400 inline-block" />Q2/2026</span>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h4 className="text-foreground mb-4 flex items-center gap-2"><Star className="w-4 h-4 text-primary" /> Top vật tư BHLĐ theo chi phí</h4>
            <div className="space-y-2">
              {[...PPE_CATALOG]
                .map((item) => {
                  const totalQty = SAMPLE_ISSUANCES.flatMap((i) => i.items).filter((i) => i.ppeId === item.id).reduce((s, i) => s + i.quantity, 0);
                  return { item, totalCost: totalQty * item.unitCost, totalQty };
                })
                .filter((x) => x.totalQty > 0)
                .sort((a, b) => b.totalCost - a.totalCost)
                .slice(0, 8)
                .map(({ item, totalCost: tc, totalQty }) => (
                  <div key={item.id} className="flex items-center gap-3 text-xs">
                    <span className="text-base flex-shrink-0">{PPE_CATEGORY_ICONS[item.category]}</span>
                    <span className="flex-1 text-foreground truncate">{item.name}</span>
                    <span className="text-muted-foreground flex-shrink-0">{totalQty} {item.unit}</span>
                    <span className="text-primary flex-shrink-0">{formatVND(tc)}</span>
                  </div>
                ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
