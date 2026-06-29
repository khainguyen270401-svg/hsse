// ─── HSSE Contract Dashboard ────────────────────────────────────────────────────────
import { useState, useMemo } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import {
  FileText, Search, Plus, Eye, Filter, Download, AlertTriangle,
  CheckCircle2, XCircle, Clock, RefreshCw, CalendarClock,
  Trash2, Edit, Building2, Users, Receipt, PieChart, Star,
} from 'lucide-react';
import {
  HSSEContract,
  SAMPLE_CONTRACTS,
  CONTRACT_TYPE_LABELS,
  CONTRACT_STATUS_LABELS,
  CONTRACT_STATUS_COLORS,
  PRIORITY_LABELS,
  SCOPE_LABELS,
  computeDaysLeft,
  computeContractStatus,
  formatCurrency,
  formatCurrencyShort,
  generateContractCode,
  ContractType,
  ContractStatus,
  Priority,
  ScopeArea,
  HistoryLogEntry,
  ContractorRating,
  CONTRACTOR_RATING_LABELS,
  CONTRACTOR_RATING_COLORS,
  getRemainingAmount,
  getPaymentPercentage,
} from './HSSEContractTypes';
import { HSSEContractDetailView } from './HSSEContractDetailView';
import { HSSEContractForm } from './HSSEContractForm';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmtDate(d?: string) {
  if (!d || d === '—') return '—';
  return new Date(d).toLocaleDateString('vi-VN');
}

// ─── Stat Card Component ───────────────────────────────────────────────────────
function StatCard({
  icon: Icon, label, value, sub, color, urgent, onClick,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
  urgent?: boolean;
  onClick?: () => void;
}) {
  return (
    <Card
      className={`p-4 cursor-pointer hover:shadow-md transition-shadow ${urgent ? 'border-red-300' : ''}`}
      onClick={onClick}
    >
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

// ─── Main Component ───────────────────────────────────────────────────────────
interface HSSEContractDashboardProps {
  onUpdateContract?: (contract: HSSEContract) => void;
  onDeleteContract?: (id: string) => void;
}

// ─── Original Document Modal ────────────────────────────────────────────────────
function OriginalDocModal({
  contract,
  onClose,
}: {
  contract: HSSEContract;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-lg">
        <div className="p-4 border-b bg-muted/30 flex items-center justify-between">
          <h3 className="font-semibold flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Ban cuung & Dieu khoan
          </h3>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <XCircle className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-4 space-y-4">
          {/* Thong tin hop dong */}
          <div className="p-3 bg-muted rounded-lg">
            <p className="font-medium">{contract.code} - {contract.name}</p>
            <p className="text-sm text-muted-foreground">{contract.contractor}</p>
          </div>

          {/* Trang thai ban cuung */}
          <div className="p-3 bg-muted rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <h4 className="font-medium">Ban cuung</h4>
            </div>
            <div className="flex items-center gap-2">
              {contract.isOriginalDocReceived ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span className="text-green-700 font-medium">Da nhan ban cuung</span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-red-600" />
                  <span className="text-red-700 font-medium">Chua nhan ban cuung</span>
                </>
              )}
            </div>
            {contract.originalDocLocation && (
              <p className="text-sm text-muted-foreground mt-2">
                Noi luu: <strong>{contract.originalDocLocation}</strong>
              </p>
            )}
          </div>

          {/* Dieu khoan HD */}
          <div>
            <h4 className="font-medium mb-2">Dieu khoan hop dong</h4>
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm whitespace-pre-wrap">
                {contract.contractTerms || 'Khong co dieu khoan nao duoc ghi nhan.'}
              </p>
            </div>
          </div>

          {/* Tai lieu dinh kem */}
          {contract.attachments && contract.attachments.length > 0 && (
            <div>
              <h4 className="font-medium mb-2">Tai lieu dinh kem ({contract.attachments.length})</h4>
              <ul className="space-y-2">
                {contract.attachments.map(att => (
                  <li key={att.id} className="flex items-center gap-2 p-2 bg-muted rounded">
                    <FileText className="w-4 h-4 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{att.name}</p>
                      <p className="text-xs text-muted-foreground">{fmtDate(att.uploadedAt)} - {att.uploadedBy}</p>
                    </div>
                    <span className="text-xs px-2 py-0.5 bg-background rounded uppercase">{att.type}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="p-4 border-t bg-muted/30 flex justify-end">
          <Button variant="outline" onClick={onClose}>Dong</Button>
        </div>
      </Card>
    </div>
  );
}

// ─── Contractor Rating Modal ────────────────────────────────────────────────────
function ContractorRatingModal({
  contract,
  onSave,
  onClose,
}: {
  contract: HSSEContract;
  onSave: (rating: ContractorRating) => void;
  onClose: () => void;
}) {
  const [rating, setRating] = useState<ContractorRating>(contract.contractorRating || 'trung_binh');
  const [notes, setNotes] = useState('');

  const ratingOptions: { value: ContractorRating; label: string; color: string }[] = [
    { value: 'tot', label: 'Tot', color: 'bg-green-100 border-green-300 hover:bg-green-200' },
    { value: 'kha', label: 'Kha', color: 'bg-blue-100 border-blue-300 hover:bg-blue-200' },
    { value: 'trung_binh', label: 'Trung binh', color: 'bg-yellow-100 border-yellow-300 hover:bg-yellow-200' },
    { value: 'yeu', label: 'Yeu', color: 'bg-red-100 border-red-300 hover:bg-red-200' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <div className="p-4 border-b bg-muted/30 flex items-center justify-between">
          <h3 className="font-semibold flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-500" />
            Danh gia Nha thau
          </h3>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <XCircle className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-4 space-y-4">
          {/* Thong tin nha thau */}
          <div className="p-3 bg-muted rounded-lg">
            <p className="font-medium">{contract.contractor}</p>
            <p className="text-sm text-muted-foreground">{contract.code} - {contract.name}</p>
          </div>

          {/* Xep loai */}
          <div>
            <label className="text-sm font-medium block mb-2">Xep loai</label>
            <div className="grid grid-cols-4 gap-2">
              {ratingOptions.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setRating(opt.value)}
                  className={`p-2 rounded-lg border text-center transition-colors ${
                    rating === opt.value
                      ? `${opt.color} border-2 font-semibold`
                      : 'bg-muted hover:bg-muted/80'
                  }`}
                >
                  <Star className={`w-5 h-5 mx-auto mb-1 ${rating === opt.value ? 'text-amber-500' : ''}`} />
                  <span className="text-sm">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Ghi chu */}
          <div>
            <label className="text-sm font-medium block mb-2">Ghi chu (neu co)</label>
            <textarea
              className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background min-h-[80px] resize-y"
              placeholder="Nhap ghi chu danh gia..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </div>
        </div>

        <div className="p-4 border-t bg-muted/30 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Huy</Button>
          <Button onClick={() => onSave(rating)}>
            <Star className="w-4 h-4 mr-2" />
            Luu danh gia
          </Button>
        </div>
      </Card>
    </div>
  );
}

export function HSSEContractDashboard({ onUpdateContract, onDeleteContract }: HSSEContractDashboardProps) {
  const [contracts, setContracts] = useState<HSSEContract[]>(SAMPLE_CONTRACTS);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<ContractType | ''>('');
  const [statusFilter, setStatusFilter] = useState<ContractStatus | ''>('');
  const [selectedContract, setSelectedContract] = useState<HSSEContract | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingContract, setEditingContract] = useState<HSSEContract | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [showOriginalDocModal, setShowOriginalDocModal] = useState(false);
  const [originalDocContract, setOriginalDocContract] = useState<HSSEContract | null>(null);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [ratingContract, setRatingContract] = useState<HSSEContract | null>(null);

  // ── Modal handlers ────────────────────────────────────────────────────────────
  const handleOpenOriginalDoc = (contract: HSSEContract) => {
    setOriginalDocContract(contract);
    setShowOriginalDocModal(true);
  };

  const handleOpenRating = (contract: HSSEContract) => {
    setRatingContract(contract);
    setShowRatingModal(true);
  };

  const handleSaveRating = (rating: ContractorRating) => {
    if (ratingContract) {
      setContracts(prev => prev.map(c =>
        c.id === ratingContract.id
          ? { ...c, contractorRating: rating, lastEvaluationDate: new Date().toISOString().split('T')[0] }
          : c
      ));
    }
    setShowRatingModal(false);
    setRatingContract(null);
  };

  // ── Computed stats ────────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    let dangHieuLuc = 0, sapHetHan = 0, hetHan = 0, dangDamPhan = 0;
    let totalValue = 0;
    let totalPaid = 0;
    const uniqueContractors = new Set<string>();
    const scopeCount: Record<string, number> = {};
    const typeCount: Record<string, number> = {};
    const ratingDistribution = { tot: 0, kha: 0, trung_binh: 0, yeu: 0 };

    contracts.forEach(c => {
      const daysLeft = computeDaysLeft(c.endDate);
      const status = computeContractStatus(daysLeft, c.status);
      if (status === 'dang_hieu_luc') dangHieuLuc++;
      else if (status === 'sap_het_han') sapHetHan++;
      else if (status === 'het_han') hetHan++;
      else if (status === 'dang_damphan') dangDamPhan++;
      if (c.value) totalValue += c.value;
      if (c.paidAmount) totalPaid += c.paidAmount;
      if (c.contractor) uniqueContractors.add(c.contractor);

      // Count ratings
      if (c.contractorRating === 'tot') ratingDistribution.tot++;
      else if (c.contractorRating === 'kha') ratingDistribution.kha++;
      else if (c.contractorRating === 'trung_binh') ratingDistribution.trung_binh++;
      else if (c.contractorRating === 'yeu') ratingDistribution.yeu++;

      c.scope.forEach(s => {
        scopeCount[s] = (scopeCount[s] || 0) + 1;
      });
      typeCount[c.type] = (typeCount[c.type] || 0) + 1;
    });
    return {
      dangHieuLuc, sapHetHan, hetHan, dangDamPhan,
      totalValue, totalPaid, total: contracts.length,
      totalContractors: uniqueContractors.size,
      activeContractors: contracts.filter(c => computeDaysLeft(c.endDate) > 0).reduce((acc, c) => { acc.add(c.contractor); return acc; }, new Set<string>()).size,
      ratedContractors: ratingDistribution.tot + ratingDistribution.kha + ratingDistribution.trung_binh + ratingDistribution.yeu,
      ratingDistribution,
      scopeCount, typeCount
    };
  }, [contracts]);

  // ── Filtered contracts ───────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return contracts.filter(c => {
      if (search) {
        const q = search.toLowerCase();
        if (!c.code.toLowerCase().includes(q) &&
            !c.name.toLowerCase().includes(q) &&
            !c.contractor.toLowerCase().includes(q)) return false;
      }
      if (typeFilter && c.type !== typeFilter) return false;
      if (statusFilter) {
        const daysLeft = computeDaysLeft(c.endDate);
        const computedStatus = computeContractStatus(daysLeft, c.status);
        if (computedStatus !== statusFilter) return false;
      }
      return true;
    });
  }, [contracts, search, typeFilter, statusFilter]);

  // ── Handlers ─────────────────────────────────────────────────────────────────
  const handleAddContract = (newContract: Omit<HSSEContract, 'id' | 'code' | 'daysLeft' | 'historyLog' | 'createdAt'>) => {
    const code = generateContractCode(contracts);
    const daysLeft = computeDaysLeft(newContract.endDate);
    const historyLog: HistoryLogEntry[] = [
      {
        id: `HL-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        action: 'signed',
        description: 'Hợp đồng được tạo mới',
        performedBy: 'Phòng HSSE',
      },
    ];
    const contract: HSSEContract = {
      ...newContract,
      id: `C${String(contracts.length + 1).padStart(3, '0')}`,
      code,
      daysLeft,
      historyLog,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setContracts(prev => [contract, ...prev]);
    setShowForm(false);
    onUpdateContract?.(contract);
  };

  const handleUpdateContract = (updated: HSSEContract) => {
    setContracts(prev => prev.map(c => c.id === updated.id ? updated : c));
    setEditingContract(null);
    setShowForm(false);
    onUpdateContract?.(updated);
  };

  const handleDeleteContract = (id: string) => {
    setContracts(prev => prev.filter(c => c.id !== id));
    setShowDeleteConfirm(null);
    setSelectedContract(null);
    onDeleteContract?.(id);
  };

  const handleEdit = (contract: HSSEContract) => {
    setEditingContract(contract);
    setShowForm(true);
  };

  const handleViewDetail = (contract: HSSEContract) => {
    setSelectedContract(contract);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="flex items-center gap-2">
            <FileText className="w-6 h-6 text-primary" />
            Hợp đồng HSSE
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Quản lý hợp đồng về môi trường, PCCC, y tế, ATLĐ
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2 text-sm">
            <Download className="w-4 h-4" />Xuất báo cáo
          </Button>
          <Button className="gap-2 text-sm" onClick={() => { setEditingContract(null); setShowForm(true); }}>
            <Plus className="w-4 h-4" />Thêm Hợp đồng mới
          </Button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        <StatCard
          icon={CheckCircle2}
          label="Đang hiệu lực"
          value={stats.dangHieuLuc}
          sub={`/${stats.total} hợp đồng`}
          color="bg-green-100 text-green-600"
          onClick={() => { setStatusFilter('dang_hieu_luc'); }}
        />
        <StatCard
          icon={Clock}
          label="Sắp hết hạn"
          value={stats.sapHetHan}
          sub="trong 30 ngày"
          color="bg-yellow-100 text-yellow-600"
          urgent={stats.sapHetHan > 0}
          onClick={() => { setStatusFilter('sap_het_han'); }}
        />
        <StatCard
          icon={XCircle}
          label="Đã hết hạn"
          value={stats.hetHan}
          sub="cần gia hạn"
          color="bg-red-100 text-red-600"
          urgent={stats.hetHan > 0}
          onClick={() => { setStatusFilter('het_han'); }}
        />
        <StatCard
          icon={CalendarClock}
          label="Đang đàm phán"
          value={stats.dangDamPhan}
          sub="xử lý"
          color="bg-blue-100 text-blue-600"
          onClick={() => { setStatusFilter('dang_damphan'); }}
        />
        <StatCard
          icon={Users}
          label="Nhà thầu"
          value={stats.totalContractors}
          sub="nhà thầu"
          color="bg-indigo-100 text-indigo-600"
        />
        <StatCard
          icon={Building2}
          label="Tổng giá trị"
          value={formatCurrencyShort(stats.totalValue)}
          sub="VNĐ"
          color="bg-purple-100 text-purple-600"
        />
        <StatCard
          icon={Receipt}
          label="Đã thanh toán"
          value={formatCurrencyShort(stats.totalPaid)}
          sub={stats.totalValue > 0 ? `${Math.round((stats.totalPaid / stats.totalValue) * 100)}%` : '0%'}
          color="bg-emerald-100 text-emerald-600"
        />
        <StatCard
          icon={PieChart}
          label="Tổng Hợp đồng"
          value={stats.total}
          sub="hợp đồng"
          color="bg-cyan-100 text-cyan-600"
        />
      </div>

      {/* Alert banners */}
      {stats.hetHan > 0 && (
        <div className="p-3 rounded-xl border border-red-300 bg-red-50 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-red-700">
            <strong>{stats.hetHan} hợp đồng đã hết hạn</strong> — Cần gia hạn hoặc ký hợp đồng mới.
          </div>
        </div>
      )}
      {stats.sapHetHan > 0 && (
        <div className="p-3 rounded-xl border border-yellow-300 bg-yellow-50 flex items-start gap-3">
          <Clock className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-yellow-700">
            <strong>{stats.sapHetHan} hợp đồng sắp hết hạn</strong> — Lên kế hoạch gia hạn trước 30 ngày.
          </div>
        </div>
      )}

      {/* Scope & Type Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Scope Distribution */}
        <Card className="p-4">
          <h3 className="font-semibold text-sm text-muted-foreground mb-3">Phân bổ theo Mảng công việc</h3>
          <div className="space-y-2">
            {Object.entries(stats.scopeCount).length > 0 ? (
              Object.entries(stats.scopeCount).map(([scope, count]) => {
                const percentage = Math.round((count / stats.total) * 100);
                return (
                  <div key={scope} className="flex items-center gap-3">
                    <span className="text-xs w-28 truncate">{SCOPE_LABELS[scope as ScopeArea] || scope}</span>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium w-16 text-right">{count} HĐ ({percentage}%)</span>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-muted-foreground">Chưa có dữ liệu</p>
            )}
          </div>
        </Card>

        {/* Type Distribution */}
        <Card className="p-4">
          <h3 className="font-semibold text-sm text-muted-foreground mb-3">Phân bổ theo Loại hợp đồng</h3>
          <div className="space-y-2">
            {Object.entries(stats.typeCount).length > 0 ? (
              Object.entries(stats.typeCount).map(([type, count]) => {
                const percentage = Math.round((count / stats.total) * 100);
                return (
                  <div key={type} className="flex items-center gap-3">
                    <span className="text-xs w-28 truncate">{CONTRACT_TYPE_LABELS[type as ContractType] || type}</span>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-purple-500 h-2 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium w-16 text-right">{count} HĐ ({percentage}%)</span>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-muted-foreground">Chưa có dữ liệu</p>
            )}
          </div>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-44">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            className="w-full pl-9 pr-3 py-2 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="Tìm kiếm theo mã, tên, nhà thầu..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          value={typeFilter}
          onChange={e => setTypeFilter(e.target.value as ContractType | '')}
          className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">Tất cả loại</option>
          {Object.entries(CONTRACT_TYPE_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as ContractStatus | '')}
          className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">Tất cả trạng thái</option>
          {Object.entries(CONTRACT_STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        {(typeFilter || statusFilter || search) && (
          <Button variant="ghost" size="sm" onClick={() => { setTypeFilter(''); setStatusFilter(''); setSearch(''); }}>
            <RefreshCw className="w-4 h-4 mr-1" />Reset
          </Button>
        )}
      </div>

      {/* Contract Table */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left py-3 px-4 font-medium">Mã HĐ</th>
                <th className="text-left py-3 px-4 font-medium">Tên Hợp đồng</th>
                <th className="text-left py-3 px-4 font-medium">Loại</th>
                <th className="text-left py-3 px-4 font-medium">Nhà thầu</th>
                <th className="text-right py-3 px-4 font-medium">Giá trị</th>
                <th className="text-left py-3 px-4 font-medium">Ngày ký</th>
                <th className="text-left py-3 px-4 font-medium">Hết hạn</th>
                <th className="text-center py-3 px-4 font-medium">Còn lại</th>
                <th className="text-left py-3 px-4 font-medium">Trạng thái</th>
                <th className="text-center py-3 px-4 font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-8 text-muted-foreground">
                    Không có hợp đồng nào phù hợp
                  </td>
                </tr>
              ) : (
                filtered.map(contract => {
                  const daysLeft = computeDaysLeft(contract.endDate);
                  const computedStatus = computeContractStatus(daysLeft, contract.status);
                  const isExpired = daysLeft < 0;
                  const isWarning = daysLeft >= 0 && daysLeft <= 30;

                  return (
                    <tr key={contract.id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="py-3 px-4 font-mono text-xs">{contract.code}</td>
                      <td className="py-3 px-4 font-medium">{contract.name}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-xs">
                          {CONTRACT_TYPE_LABELS[contract.type]}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground max-w-[200px] truncate">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 flex-shrink-0" />
                          <div>
                            <span className="block">{contract.contractor}</span>
                            {contract.contractorRating && (
                              <span className={`inline-block mt-1 px-2 py-0.5 rounded border text-xs ${CONTRACTOR_RATING_COLORS[contract.contractorRating]}`}>
                                {CONTRACTOR_RATING_LABELS[contract.contractorRating]}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-medium">
                        {contract.value ? formatCurrency(contract.value) : '—'}
                        {contract.paidAmount !== undefined && contract.value && contract.value > 0 && (
                          <div className="mt-1">
                            <div className="w-20 h-1.5 bg-gray-200 rounded-full overflow-hidden inline-block">
                              <div
                                className="h-full bg-green-500 rounded-full"
                                style={{ width: `${Math.min(100, Math.round((contract.paidAmount / contract.value) * 100))}%` }}
                              />
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5">
                              {formatCurrencyShort(contract.paidAmount)}/{formatCurrencyShort(contract.value)}
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">{fmtDate(contract.signDate)}</td>
                      <td className="py-3 px-4 text-muted-foreground">{fmtDate(contract.endDate)}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`font-bold ${isExpired ? 'text-red-600' : isWarning ? 'text-yellow-600' : 'text-green-600'}`}>
                          {isExpired ? `${Math.abs(daysLeft)} ngày` : `${daysLeft} ngày`}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded border text-xs ${CONTRACT_STATUS_COLORS[computedStatus]}`}>
                          {CONTRACT_STATUS_LABELS[computedStatus]}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-8 h-8"
                            onClick={() => handleViewDetail(contract)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-8 h-8"
                            onClick={() => handleEdit(contract)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-8 h-8 text-amber-600"
                            onClick={() => handleOpenOriginalDoc(contract)}
                            title="Xem ban cuung/dieu khoan"
                          >
                            <FileText className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-8 h-8 text-purple-600"
                            onClick={() => handleOpenRating(contract)}
                            title="Danh gia nha thau"
                          >
                            <Star className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-8 h-8 text-red-500 hover:text-red-600"
                            onClick={() => setShowDeleteConfirm(contract.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="p-3 border-t text-xs text-muted-foreground">
          Hiển thị {filtered.length} / {contracts.length} hợp đồng
        </div>
      </Card>

      {/* Detail Modal */}
      {selectedContract && (
        <HSSEContractDetailView
          contract={selectedContract}
          allContracts={contracts}
          onClose={() => setSelectedContract(null)}
          onEdit={handleEdit}
          onDelete={(id) => { setShowDeleteConfirm(id); setSelectedContract(null); }}
        />
      )}

      {/* Form Modal */}
      {showForm && (
        <HSSEContractForm
          contract={editingContract}
          onSave={editingContract ? handleUpdateContract : handleAddContract}
          onClose={() => { setShowForm(false); setEditingContract(null); }}
        />
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md p-6">
            <h3 className="text-lg font-semibold mb-2">Xac nhan xoa</h3>
            <p className="text-muted-foreground mb-4">
              Ban co chac chan muon xoa hop dong nay? Hanh dong nay khong the hoan tac.
            </p>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowDeleteConfirm(null)}>Huy</Button>
              <Button variant="destructive" onClick={() => handleDeleteContract(showDeleteConfirm)}>
                Xoa
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Original Document Modal */}
      {showOriginalDocModal && originalDocContract && (
        <OriginalDocModal
          contract={originalDocContract}
          onClose={() => { setShowOriginalDocModal(false); setOriginalDocContract(null); }}
        />
      )}

      {/* Contractor Rating Modal */}
      {showRatingModal && ratingContract && (
        <ContractorRatingModal
          contract={ratingContract}
          onSave={handleSaveRating}
          onClose={() => { setShowRatingModal(false); setRatingContract(null); }}
        />
      )}
    </div>
  );
}
