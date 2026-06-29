// ─── Medical Supply & Expense Dashboard ─────────────────────────────────────────

import { useState, useMemo } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import {
  Package, AlertTriangle, TrendingUp, DollarSign, ShoppingCart,
  ArrowDownToLine, ArrowUpFromLine, Plus, Search, RefreshCw,
  Clock, ChevronDown, ChevronUp, Calendar, Filter, Info,
  CheckCircle2, XCircle, ArrowRight, Pill, ClipboardList,
  BarChart3, AlertCircle, Timer,
} from 'lucide-react';
import {
  MEDICAL_SUPPLIES,
  MEDICAL_SUPPLIERS,
  SUPPLY_TRANSACTIONS,
  MEDICAL_EXPENSES,
  PURCHASE_PROPOSALS,
  SUPPLY_CATEGORY_LABELS,
  SUPPLY_CATEGORY_COLORS,
  TRANSACTION_TYPE_LABELS,
  TRANSACTION_TYPE_COLORS,
  EXPENSE_TYPE_LABELS,
  EXPENSE_TYPE_COLORS,
  PAYMENT_SOURCE_LABELS,
  PURCHASE_STATUS_LABELS,
  PURCHASE_STATUS_COLORS,
  type MedicalSupply,
  type SupplyTransaction,
  type MedicalExpense,
  type MedicalSupplier,
  type PurchaseProposal,
  type TransactionType,
  type ExpenseType,
} from './MedicalSupplyTypes';
import {
  daysUntil,
  getExpiringSoon,
  getLowStock,
  totalStockValue,
  applyTransaction,
  groupExpensesByType,
  groupExpensesByMonth,
  totalExpenses,
  totalReimbursed,
  filterTransactions,
  filterExpenses,
  fmtCurrency,
  fmtDate,
  createPurchaseProposal,
  updateProposalStatus,
} from '../services/MedicalSupplyService';
import { SupplyTransactionModal } from './SupplyTransactionModal';

interface MedicalSupplyDashboardProps {
  supplies?: MedicalSupply[];
  transactions?: SupplyTransaction[];
  expenses?: MedicalExpense[];
  onSuppliesChange?: (s: MedicalSupply[]) => void;
  onTransactionsChange?: (t: SupplyTransaction[]) => void;
  onExpensesChange?: (e: MedicalExpense[]) => void;
}

type TabKey = 'inventory' | 'journal' | 'expenses' | 'alerts' | 'purchases';

// ─── Helpers ────────────────────────────────────────────────────────────────────

function statusOf(s: MedicalSupply) {
  const days = daysUntil(s.expiryDate);
  if (days <= 0) return 'expired';
  if (days <= 30) return 'expiring';
  if (s.quantity <= s.minStock * 0.5) return 'critical';
  if (s.quantity <= s.minStock) return 'low';
  return 'ok';
}

function StatusBadge({ s }: { s: MedicalSupply }) {
  const st = statusOf(s);
  if (st === 'expired') return <Badge className="bg-red-100 text-red-700 border-red-200 text-xs">Đã hết hạn</Badge>;
  if (st === 'expiring') return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200 text-xs">Sắp hết hạn</Badge>;
  if (st === 'critical') return <Badge className="bg-red-100 text-red-700 border-red-200 text-xs">Nguy cấp</Badge>;
  if (st === 'low') return <Badge className="bg-orange-100 text-orange-700 border-orange-200 text-xs">Thấp</Badge>;
  return <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">Bình thường</Badge>;
}

function StatCard({
  icon: Icon, label, value, sub, color, urgent,
}: {
  icon: React.ElementType; label: string; value: string | number;
  sub?: string; color: string; urgent?: boolean;
}) {
  return (
    <Card className={`p-4 ${urgent ? 'border-red-300 bg-red-50' : ''}`}>
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className={`text-xl font-bold ${urgent ? 'text-red-600' : ''}`}>{value}</p>
          {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
        </div>
      </div>
    </Card>
  );
}

// ─── Bar chart (CSS-only) ──────────────────────────────────────────────────────

function SimpleBarChart({ data, max }: { data: Array<{ label: string; value: number }>; max: number }) {
  if (!data.length) return <p className="text-sm text-muted-foreground text-center py-4">Không có dữ liệu</p>;
  return (
    <div className="space-y-2">
      {data.map((d) => (
        <div key={d.label} className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground w-16 shrink-0 text-right">{d.label}</span>
          <div className="flex-1 h-5 bg-muted rounded overflow-hidden">
            <div
              className="h-full bg-primary rounded transition-all"
              style={{ width: max > 0 ? `${(d.value / max) * 100}%` : '0%', minWidth: d.value > 0 ? '4px' : '0' }}
            />
          </div>
          <span className="text-xs font-medium w-28 shrink-0">{fmtCurrency(d.value)}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Main Dashboard ────────────────────────────────────────────────────────────

export function MedicalSupplyDashboard({
  supplies: externalSupplies,
  transactions: externalTransactions,
  expenses: externalExpenses,
  onSuppliesChange,
  onTransactionsChange,
  onExpensesChange,
}: MedicalSupplyDashboardProps) {
  const [supplies] = useState<MedicalSupply[]>(
    externalSupplies ?? MEDICAL_SUPPLIES
  );
  const [transactions, setTransactions] = useState<SupplyTransaction[]>(
    externalTransactions ?? SUPPLY_TRANSACTIONS
  );
  const [expenses, setExpenses] = useState<MedicalExpense[]>(
    externalExpenses ?? MEDICAL_EXPENSES
  );
  const [proposals] = useState<PurchaseProposal[]>(PURCHASE_PROPOSALS);
  const [suppliers] = useState<MedicalSupplier[]>(MEDICAL_SUPPLIERS);

  const [activeTab, setActiveTab] = useState<TabKey>('inventory');
  const [txModal, setTxModal] = useState<'import' | 'export' | null>(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<TransactionType | ''>('');
  const [filterExpenseType, setFilterExpenseType] = useState<ExpenseType | ''>('');
  const [txFrom, setTxFrom] = useState('');
  const [txTo, setTxTo] = useState('');
  const [expFrom, setExpFrom] = useState('');
  const [expTo, setExpTo] = useState('');
  const [proposalQty, setProposalQty] = useState<Record<string, number>>({});

  // ── Computed ──────────────────────────────────────────────────────────────────

  const expiring = useMemo(() => getExpiringSoon(supplies), [supplies]);
  const lowStock = useMemo(() => getLowStock(supplies), [supplies]);
  const totalValue = useMemo(() => totalStockValue(supplies), [supplies]);
  const expByType = useMemo(() => groupExpensesByType(expenses), [expenses]);
  const expByMonth = useMemo(() => groupExpensesByMonth(expenses), [expenses]);
  const totalCost = useMemo(() => totalExpenses(expenses), [expenses]);
  const totalRefunded = useMemo(() => totalReimbursed(expenses), [expenses]);

  const filteredTxs = useMemo(() =>
    filterTransactions(transactions, {
      type: filterType || undefined,
      fromDate: txFrom || undefined,
      toDate: txTo || undefined,
      search: search || undefined,
    }),
    [transactions, filterType, txFrom, txTo, search]
  );

  const filteredExps = useMemo(() =>
    filterExpenses(expenses, {
      type: filterExpenseType || undefined,
      fromDate: expFrom || undefined,
      toDate: expTo || undefined,
    }),
    [expenses, filterExpenseType, expFrom, expTo]
  );

  // ── Handlers ─────────────────────────────────────────────────────────────────

  const handleSaveTx = (tx: SupplyTransaction) => {
    setTransactions((prev) => [tx, ...prev]);
    onTransactionsChange?.([tx, ...transactions]);
    if (tx.type === 'import' || tx.type === 'export') {
      const updated = applyTransaction(supplies, tx);
      onSuppliesChange?.(updated);
    }
  };

  const handleApprove = (id: string) => {
    // In real app would call service
  };

  const handleCreateProposal = (s: MedicalSupply) => {
    const qty = proposalQty[s.id] || s.minStock;
    const proposal = createPurchaseProposal(s, qty, 'BS. Trần Thị Lan', 'Tồn kho thấp hơn mức tối thiểu');
    // Would add to proposals state
  };

  const getSupplier = (id: string) => suppliers.find((s) => s.id === id);

  // ── Tab nav ─────────────────────────────────────────────────────────────────

  const tabs: Array<{ key: TabKey; label: string; icon: React.ElementType; badge?: number }> = [
    { key: 'inventory', label: 'Tồn kho', icon: Package },
    { key: 'journal', label: 'Nhật ký', icon: ClipboardList, badge: transactions.length },
    { key: 'expenses', label: 'Chi phí Y tế', icon: DollarSign, badge: expenses.length },
    { key: 'alerts', label: 'Cảnh báo', icon: AlertTriangle, badge: expiring.length + lowStock.length },
    { key: 'purchases', label: 'Mua sắm', icon: ShoppingCart, badge: proposals.filter(p => p.status === 'pending').length },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* ── Page header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Pill className="w-7 h-7 text-purple-600" />
            Vật tư & Chi phí Y tế
          </h1>
          <p className="text-sm text-muted-foreground">
            Quản lý vật tư y tế, theo dõi chi phí và đề xuất mua sắm
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="gap-2 bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
            onClick={() => setTxModal('import')}
          >
            <ArrowDownToLine className="w-4 h-4" />
            Nhập kho
          </Button>
          <Button
            variant="outline"
            className="gap-2 bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100"
            onClick={() => setTxModal('export')}
          >
            <ArrowUpFromLine className="w-4 h-4" />
            Xuất kho
          </Button>
        </div>
      </div>

      {/* ── Stats bar ── */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard icon={Package} label="Tổng vật tư" value={supplies.length} color="bg-blue-100 text-blue-600" />
        <StatCard
          icon={DollarSign} label="Giá trị tồn kho"
          value={fmtCurrency(totalValue)} color="bg-purple-100 text-purple-600"
        />
        <StatCard
          icon={AlertTriangle} label="Sắp hết hạn"
          value={expiring.length} color={expiring.length > 0 ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'}
          urgent={expiring.length > 0}
        />
        <StatCard
          icon={Package} label="Sắp hết tồn"
          value={lowStock.length} color={lowStock.length > 0 ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-600'}
          urgent={lowStock.length > 0}
        />
        <StatCard
          icon={TrendingUp} label="Chi phí Y tế"
          value={fmtCurrency(totalCost)} sub={`Đã hoàn: ${fmtCurrency(totalRefunded)}`}
          color="bg-teal-100 text-teal-600"
        />
      </div>

      {/* ── Tabs ── */}
      <div className="border-b">
        <div className="flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                activeTab === tab.key
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                  tab.key === 'alerts' && tab.badge > 0
                    ? 'bg-red-100 text-red-600'
                    : 'bg-muted text-muted-foreground'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ── Tab: Tồn kho ── */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          {/* Search + filter */}
          <div className="flex gap-3 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Tìm kiếm vật tư..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          {/* Table */}
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">Mã</th>
                    <th className="px-4 py-3 text-left font-medium">Tên vật tư</th>
                    <th className="px-4 py-3 text-left font-medium">Loại</th>
                    <th className="px-4 py-3 text-right font-medium">Tồn</th>
                    <th className="px-4 py-3 text-right font-medium">Đơn vị</th>
                    <th className="px-4 py-3 text-left font-medium">Hạn sử dụng</th>
                    <th className="px-4 py-3 text-left font-medium">Vị trí</th>
                    <th className="px-4 py-3 text-left font-medium">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {supplies
                    .filter((s) =>
                      !search ||
                      s.name.toLowerCase().includes(search.toLowerCase()) ||
                      s.code.toLowerCase().includes(search.toLowerCase())
                    )
                    .map((s) => {
                      const sup = getSupplier(s.supplierId);
                      return (
                        <tr key={s.id} className="hover:bg-muted/30">
                          <td className="px-4 py-3 font-mono text-xs">{s.code}</td>
                          <td className="px-4 py-3">
                            <div>
                              <p className="font-medium">{s.name}</p>
                              <p className="text-xs text-muted-foreground">{sup?.name}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 rounded border text-xs ${SUPPLY_CATEGORY_COLORS[s.category]}`}>
                              {SUPPLY_CATEGORY_LABELS[s.category]}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right font-semibold">{s.quantity}</td>
                          <td className="px-4 py-3 text-right text-muted-foreground">{s.unit}</td>
                          <td className="px-4 py-3">
                            <span className={daysUntil(s.expiryDate) <= 30 ? 'text-red-600 font-medium' : ''}>
                              {s.expiryDate}
                            </span>
                            <span className="text-xs text-muted-foreground ml-1">
                              ({daysUntil(s.expiryDate)}d)
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-muted-foreground">{s.storageLocation}</td>
                          <td className="px-4 py-3">
                            <StatusBadge s={s} />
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

      {/* ── Tab: Nhật ký ── */}
      {activeTab === 'journal' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap gap-3 items-end">
            <div>
              <label className="text-xs text-muted-foreground">Loại giao dịch</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as TransactionType | '')}
                className="mt-1 w-full border rounded px-2 py-1.5 text-sm bg-background"
              >
                <option value="">Tất cả</option>
                <option value="import">Nhập kho</option>
                <option value="export">Xuất kho</option>
                <option value="adjust">Điều chỉnh</option>
                <option value="expired">Hết hạn</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Từ ngày</label>
              <Input type="date" value={txFrom} onChange={(e) => setTxFrom(e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Đến ngày</label>
              <Input type="date" value={txTo} onChange={(e) => setTxTo(e.target.value)} className="mt-1" />
            </div>
            <div className="flex-1">
              <label className="text-xs text-muted-foreground">Tìm kiếm</label>
              <Input
                placeholder="Vật tư, người thực hiện..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>

          {/* Table */}
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">Ngày</th>
                    <th className="px-4 py-3 text-left font-medium">Loại</th>
                    <th className="px-4 py-3 text-left font-medium">Vật tư</th>
                    <th className="px-4 py-3 text-right font-medium">SL</th>
                    <th className="px-4 py-3 text-right font-medium">Đơn giá</th>
                    <th className="px-4 py-3 text-right font-medium">Thành tiền</th>
                    <th className="px-4 py-3 text-left font-medium">Người thực hiện</th>
                    <th className="px-4 py-3 text-left font-medium">Ghi chú</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredTxs.map((tx) => (
                    <tr key={tx.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 whitespace-nowrap">{tx.date}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded border text-xs ${TRANSACTION_TYPE_COLORS[tx.type]}`}>
                          {TRANSACTION_TYPE_LABELS[tx.type]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-medium">{tx.supplyName}</p>
                          <p className="text-xs text-muted-foreground">{tx.supplyCode}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-medium">{tx.quantity}</td>
                      <td className="px-4 py-3 text-right text-muted-foreground">{fmtCurrency(tx.unitPrice)}</td>
                      <td className="px-4 py-3 text-right font-semibold text-primary">{fmtCurrency(tx.totalPrice)}</td>
                      <td className="px-4 py-3 text-xs">{tx.issuedBy}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{tx.notes || '—'}</td>
                    </tr>
                  ))}
                  {filteredTxs.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                        Không có giao dịch nào phù hợp
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ── Tab: Chi phí Y tế ── */}
      {activeTab === 'expenses' && (
        <div className="space-y-4">
          {/* Charts row */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-primary" />
                Chi phí theo loại hình
              </h3>
              <SimpleBarChart
                data={Object.entries(expByType).map(([type, val]) => ({
                  label: EXPENSE_TYPE_LABELS[type as ExpenseType],
                  value: val,
                }))}
                max={Math.max(...Object.values(expByType), 1)}
              />
            </Card>
            <Card className="p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                Chi phí theo tháng (6 tháng gần nhất)
              </h3>
              <SimpleBarChart
                data={expByMonth.map((m) => ({ label: m.month, value: m.total }))}
                max={Math.max(...expByMonth.map((m) => m.total), 1)}
              />
            </Card>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 items-end">
            <div>
              <label className="text-xs text-muted-foreground">Loại chi phí</label>
              <select
                value={filterExpenseType}
                onChange={(e) => setFilterExpenseType(e.target.value as ExpenseType | '')}
                className="mt-1 w-full border rounded px-2 py-1.5 text-sm bg-background"
              >
                <option value="">Tất cả</option>
                <option value="exam">Khám sức khỏe</option>
                <option value="treatment">Điều trị</option>
                <option value="medicine">Thuốc</option>
                <option value="workInjury">TNLĐ</option>
                <option value="other">Khác</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Từ ngày</label>
              <Input type="date" value={expFrom} onChange={(e) => setExpFrom(e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Đến ngày</label>
              <Input type="date" value={expTo} onChange={(e) => setExpTo(e.target.value)} className="mt-1" />
            </div>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {(Object.entries(expByType) as [ExpenseType, number][]).map(([type, val]) => (
              <Card key={type} className="p-3">
                <p className="text-xs text-muted-foreground">{EXPENSE_TYPE_LABELS[type]}</p>
                <p className="text-sm font-bold">{fmtCurrency(val)}</p>
              </Card>
            ))}
          </div>

          {/* Table */}
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">Ngày</th>
                    <th className="px-4 py-3 text-left font-medium">Loại</th>
                    <th className="px-4 py-3 text-left font-medium">Mô tả</th>
                    <th className="px-4 py-3 text-left font-medium">NLĐ</th>
                    <th className="px-4 py-3 text-left font-medium">Cơ sở</th>
                    <th className="px-4 py-3 text-right font-medium">Số tiền</th>
                    <th className="px-4 py-3 text-left font-medium">Nguồn chi</th>
                    <th className="px-4 py-3 text-right font-medium">Đã hoàn</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredExps.map((e) => (
                    <tr key={e.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 whitespace-nowrap">{e.date}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded border text-xs ${EXPENSE_TYPE_COLORS[e.expenseType]}`}>
                          {EXPENSE_TYPE_LABELS[e.expenseType]}
                        </span>
                      </td>
                      <td className="px-4 py-3 max-w-xs">
                        <p className="truncate">{e.description}</p>
                        {e.incidentRef && (
                          <p className="text-xs text-muted-foreground">TNLĐ: {e.incidentRef}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs">{e.employeeName || '—'}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{e.facility}</td>
                      <td className="px-4 py-3 text-right font-semibold text-primary">{fmtCurrency(e.amount)}</td>
                      <td className="px-4 py-3 text-xs">{PAYMENT_SOURCE_LABELS[e.paymentSource]}</td>
                      <td className="px-4 py-3 text-right text-green-600">{fmtCurrency(e.reimbursed)}</td>
                    </tr>
                  ))}
                  {filteredExps.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                        Không có chi phí nào phù hợp
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ── Tab: Cảnh báo ── */}
      {activeTab === 'alerts' && (
        <div className="space-y-6">
          {/* Sắp hết hạn */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Clock className="w-5 h-5 text-yellow-600" />
              Vật tư sắp hết hạn ({expiring.length})
            </h3>
            {expiring.length === 0 ? (
              <Card className="p-6 text-center text-muted-foreground">
                <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-500" />
                Tất cả vật tư còn hạn sử dụng tốt
              </Card>
            ) : (
              <div className="space-y-2">
                {expiring.map((s) => (
                  <Card key={s.id} className="p-4 border-yellow-200 bg-yellow-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 text-yellow-600 shrink-0" />
                        <div>
                          <p className="font-medium">{s.name}</p>
                          <p className="text-xs text-muted-foreground">{s.code} · {s.storageLocation}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-red-600">
                          Hết hạn: {s.expiryDate}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Còn {daysUntil(s.expiryDate)} ngày · Tồn: {s.quantity} {s.unit}
                        </p>
                      </div>
                    </div>
                    {s.notes && (
                      <p className="mt-2 text-xs text-yellow-700 bg-yellow-100 rounded px-2 py-1">
                        {s.notes}
                      </p>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Sắp hết tồn */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Package className="w-5 h-5 text-orange-600" />
              Vật tư sắp hết tồn ({lowStock.length})
            </h3>
            {lowStock.length === 0 ? (
              <Card className="p-6 text-center text-muted-foreground">
                <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-500" />
                Tất cả vật tư có tồn kho đạt mức tối thiểu
              </Card>
            ) : (
              <div className="space-y-2">
                {lowStock.map((s) => (
                  <Card key={s.id} className="p-4 border-orange-200 bg-orange-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Package className="w-5 h-5 text-orange-600 shrink-0" />
                        <div>
                          <p className="font-medium">{s.name}</p>
                          <p className="text-xs text-muted-foreground">{s.code} · {s.supplierId}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold">
                          <span className="text-orange-600">{s.quantity}</span>
                          <span className="text-muted-foreground"> / {s.minStock} {s.unit}</span>
                        </p>
                        <p className="text-xs text-muted-foreground">Mức tối thiểu: {s.minStock}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <Input
                        type="number"
                        min={1}
                        placeholder="Số lượng đề xuất"
                        className="w-40 text-sm"
                        value={proposalQty[s.id] || ''}
                        onChange={(e) => setProposalQty({ ...proposalQty, [s.id]: parseInt(e.target.value) || 0 })}
                      />
                      <Button
                        size="sm"
                        className="gap-1"
                        onClick={() => handleCreateProposal(s)}
                      >
                        <ShoppingCart className="w-3 h-3" />
                        Đề xuất mua
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Tab: Mua sắm ── */}
      {activeTab === 'purchases' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Đề xuất mua sắm vật tư y tế</h3>
            <Badge className="bg-yellow-100 text-yellow-700">
              {proposals.filter((p) => p.status === 'pending').length} chờ duyệt
            </Badge>
          </div>

          {/* Tổng quan */}
          <div className="grid md:grid-cols-4 gap-3">
            {(['pending', 'approved', 'ordered', 'received'] as const).map((st) => {
              const count = proposals.filter((p) => p.status === st).length;
              const total = proposals.filter((p) => p.status === st).reduce((s, p) => s + p.totalAmount, 0);
              return (
                <Card key={st} className="p-3">
                  <p className="text-xs text-muted-foreground">{PURCHASE_STATUS_LABELS[st]}</p>
                  <p className="text-lg font-bold">{count}</p>
                  <p className="text-xs text-muted-foreground">{fmtCurrency(total)}</p>
                </Card>
              );
            })}
          </div>

          {/* Proposals table */}
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">Mã đề xuất</th>
                    <th className="px-4 py-3 text-left font-medium">Vật tư</th>
                    <th className="px-4 py-3 text-right font-medium">Tồn kho</th>
                    <th className="px-4 py-3 text-right font-medium">SL đề xuất</th>
                    <th className="px-4 py-3 text-right font-medium">Ước tính</th>
                    <th className="px-4 py-3 text-left font-medium">Lý do</th>
                    <th className="px-4 py-3 text-left font-medium">Trạng thái</th>
                    <th className="px-4 py-3 text-left font-medium">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {proposals.map((p) => (
                    <tr key={p.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 font-mono text-xs">{p.proposalCode}</td>
                      <td className="px-4 py-3">{p.supplyName}</td>
                      <td className="px-4 py-3 text-right text-orange-600 font-medium">{p.currentStock}</td>
                      <td className="px-4 py-3 text-right font-semibold">{p.proposedQuantity}</td>
                      <td className="px-4 py-3 text-right font-semibold text-primary">{fmtCurrency(p.totalAmount)}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground max-w-xs">
                        <p className="truncate">{p.reason}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded border text-xs ${PURCHASE_STATUS_COLORS[p.status]}`}>
                          {PURCHASE_STATUS_LABELS[p.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {p.status === 'pending' ? (
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs gap-1"
                              onClick={() => handleApprove(p.id)}
                            >
                              <CheckCircle2 className="w-3 h-3 text-green-600" />
                              Duyệt
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 w-7 p-0"
                            >
                              <XCircle className="w-3 h-3 text-red-500" />
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            {p.approvedBy && `bởi ${p.approvedBy}`}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {proposals.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                        Chưa có đề xuất mua sắm nào
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ── Modals ── */}
      {txModal && (
        <SupplyTransactionModal
          type={txModal}
          supplies={supplies}
          onSave={handleSaveTx}
          onClose={() => setTxModal(null)}
        />
      )}
    </div>
  );
}
