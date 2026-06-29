// ─── Policy & Compliance Dashboard ─────────────────────────────────────────────
import { useState, useMemo } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import {
  FileBadge2, Search, Plus, Eye, Filter, Download, AlertTriangle,
  CheckCircle2, XCircle, Clock, Shield, RefreshCw, CalendarClock,
  Trash2, Edit, FileText, ListChecks,
} from 'lucide-react';
import {
  License,
  SAMPLE_LICENSES,
  LICENSE_TYPE_LABELS,
  LICENSE_STATUS_LABELS,
  LICENSE_STATUS_COLORS,
  LICENSE_STATUS_BG,
  PRIORITY_LABELS,
  PRIORITY_COLORS,
  SCOPE_LABELS,
  computeDaysLeft,
  computeLicenseStatus,
  computeOverallCompliance,
  countClausesByStatus,
  formatCurrency,
  generateLicenseCode,
  LicenseType,
  LicenseStatus,
  Priority,
  ScopeArea,
  ActivityLogEntry,
  Clause,
  ClauseComplianceStatus,
  CLAUSE_STATUS_LABELS,
  CLAUSE_STATUS_COLORS,
  CLAUSE_STATUS_BG,
  OVERALL_COMPLIANCE_LABELS,
  OVERALL_COMPLIANCE_COLORS,
} from './PolicyTypes';
import { PolicyDetailView } from './PolicyDetailView';
import { PolicyForm } from './PolicyForm';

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

// ─── Warning Card Component ────────────────────────────────────────────────────
function WarningCard({
  license, onView, onEdit
}: {
  license: License;
  onView: (l: License) => void;
  onEdit: (l: License) => void;
}) {
  const daysLeft = computeDaysLeft(license.expDate);
  const isExpired = daysLeft < 0;
  const isExpiring = daysLeft >= 0 && daysLeft <= 30;

  const renewalDaysLeft = license.renewalDate ? computeDaysLeft(license.renewalDate) : null;
  const needsReview = renewalDaysLeft !== null && renewalDaysLeft >= 0 && renewalDaysLeft <= 30;

  const cardStyle = isExpired
    ? 'border-l-red-500 bg-red-50/50'
    : isExpiring
    ? 'border-l-yellow-500 bg-yellow-50/50'
    : 'border-l-orange-500 bg-orange-50/50';

  const iconStyle = isExpired ? 'text-red-600' : isExpiring ? 'text-yellow-600' : 'text-orange-600';

  return (
    <Card className={`p-4 border-l-4 ${cardStyle}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          {isExpired ? (
            <XCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${iconStyle}`} />
          ) : isExpiring ? (
            <Clock className={`w-5 h-5 flex-shrink-0 mt-0.5 ${iconStyle}`} />
          ) : (
            <AlertTriangle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${iconStyle}`} />
          )}
          <div>
            <h4 className="font-medium">{license.name}</h4>
            <p className="text-sm text-muted-foreground">
              {LICENSE_TYPE_LABELS[license.type]} - {license.code}
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-sm">
              <span className="text-muted-foreground">
                Hết hạn: <span className="font-medium">{fmtDate(license.expDate)}</span>
              </span>
              <span className={isExpired ? 'text-red-600 font-medium' : 'text-yellow-600 font-medium'}>
                {isExpired
                  ? `Đã quá ${Math.abs(daysLeft)} ngày`
                  : `Còn ${daysLeft} ngày`}
              </span>
            </div>
            {needsReview && (
              <p className="text-sm text-orange-600 mt-1 font-medium">
                Cần đánh giá lại trước: {fmtDate(license.renewalDate)} (còn {renewalDaysLeft} ngày)
              </p>
            )}
          </div>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <Button size="sm" variant="outline" onClick={() => onView(license)}>
            <Eye className="w-4 h-4 mr-1" />Chi tiết
          </Button>
          <Button size="sm" onClick={() => onEdit(license)}>
            <RefreshCw className="w-4 h-4 mr-1" />Gia hạn
          </Button>
        </div>
      </div>
    </Card>
  );
}

// ─── Warning Tab Component ────────────────────────────────────────────────────
type WarningFilterType = 'all' | 'expired' | 'expiring' | 'review';

function WarningTab({
  licenses, onView, onEdit,
}: {
  licenses: License[];
  onView: (l: License) => void;
  onEdit: (l: License) => void;
}) {
  const [warningFilter, setWarningFilter] = useState<WarningFilterType>('all');

  const warningGroups = useMemo(() => {
    const expired: License[] = [];
    const expiring: License[] = [];
    const review: License[] = [];

    licenses.forEach(l => {
      const daysLeft = computeDaysLeft(l.expDate);
      if (daysLeft < 0) expired.push(l);
      else if (daysLeft <= 30) expiring.push(l);

      if (l.renewalDate) {
        const renewalDaysLeft = computeDaysLeft(l.renewalDate);
        if (renewalDaysLeft >= 0 && renewalDaysLeft <= 30) {
          review.push(l);
        }
      }
    });

    return { expired, expiring, review };
  }, [licenses]);

  const filteredItems = useMemo(() => {
    switch (warningFilter) {
      case 'expired': return warningGroups.expired;
      case 'expiring': return warningGroups.expiring;
      case 'review': return warningGroups.review;
      default:
        return [...warningGroups.expired, ...warningGroups.expiring, ...warningGroups.review];
    }
  }, [warningGroups, warningFilter]);

  const filterButtons: { key: WarningFilterType; label: string; count: number }[] = [
    { key: 'all', label: 'Tất cả', count: warningGroups.expired.length + warningGroups.expiring.length + warningGroups.review.length },
    { key: 'expired', label: 'Quá hạn', count: warningGroups.expired.length },
    { key: 'expiring', label: 'Sắp hết hạn', count: warningGroups.expiring.length },
    { key: 'review', label: 'Cần đánh giá lại', count: warningGroups.review.length },
  ];

  return (
    <div className="space-y-4">
      {/* Sub-filter buttons */}
      <div className="flex gap-2 flex-wrap">
        {filterButtons.map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setWarningFilter(key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              warningFilter === key
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground'
            }`}
          >
            {label}
            <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
              warningFilter === key
                ? 'bg-primary-foreground/20'
                : key === 'expired' ? 'bg-red-100 text-red-700'
                : key === 'expiring' ? 'bg-yellow-100 text-yellow-700'
                : key === 'review' ? 'bg-orange-100 text-orange-700'
                : 'bg-background'
            }`}>
              {count}
            </span>
          </button>
        ))}
      </div>

      {/* Warning cards */}
      {filteredItems.length === 0 ? (
        <Card className="p-8 text-center">
          <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-3" />
          <p className="text-muted-foreground">Không có cảnh báo nào trong danh mục này</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredItems.map(license => (
            <WarningCard
              key={license.id}
              license={license}
              onView={onView}
              onEdit={onEdit}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
interface PolicyDashboardProps {
  onUpdateLicense?: (license: License) => void;
  onDeleteLicense?: (id: string) => void;
}

// ─── Clause Manager Modal ─────────────────────────────────────────────────────
function ClauseManagerModal({
  license,
  onSave,
  onClose,
}: {
  license: License;
  onSave: (clauses: Clause[]) => void;
  onClose: () => void;
}) {
  const [clauses, setClauses] = useState<Clause[]>(license.clauses || []);
  const [editingClause, setEditingClause] = useState<Clause | null>(null);
  const [showForm, setShowForm] = useState(false);

  const handleAddClause = () => {
    setEditingClause({
      id: `CL-${Date.now()}`,
      clauseNumber: '',
      title: '',
      content: '',
      complianceStatus: 'chua_danh_gia',
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    });
    setShowForm(true);
  };

  const handleEditClause = (clause: Clause) => {
    setEditingClause({ ...clause });
    setShowForm(true);
  };

  const handleSaveClause = (clause: Clause) => {
    const existing = clauses.find(c => c.id === clause.id);
    if (existing) {
      setClauses(prev => prev.map(c => c.id === clause.id ? { ...clause, updatedAt: new Date().toISOString().split('T')[0] } : c));
    } else {
      setClauses(prev => [...prev, clause]);
    }
    setShowForm(false);
    setEditingClause(null);
  };

  const handleDeleteClause = (id: string) => {
    if (confirm('Xóa điều khoản này?')) {
      setClauses(prev => prev.filter(c => c.id !== id));
    }
  };

  const handleStatusChange = (clause: Clause, status: ClauseComplianceStatus) => {
    setClauses(prev => prev.map(c =>
      c.id === clause.id
        ? {
            ...c,
            complianceStatus: status,
            evaluationDate: status !== 'chua_danh_gia' ? new Date().toISOString().split('T')[0] : undefined,
            updatedAt: new Date().toISOString().split('T')[0],
          }
        : c
    ));
  };

  const clauseStats = countClausesByStatus(clauses);
  const overallStatus = computeOverallCompliance(clauses);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b bg-muted/30 flex items-center justify-between">
          <div>
            <h3 className="font-semibold flex items-center gap-2">
              <ListChecks className="w-5 h-5 text-primary" />
              Quản lý Điều khoản: {license.code}
            </h3>
            <p className="text-sm text-muted-foreground mt-0.5">{license.name}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className={`px-3 py-1 rounded border text-sm ${OVERALL_COMPLIANCE_COLORS[overallStatus]}`}>
              {OVERALL_COMPLIANCE_LABELS[overallStatus]}
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <XCircle className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Stats bar */}
        <div className="p-3 border-b bg-blue-50 flex items-center gap-6">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            <span className="text-sm">Đạt: <strong className="text-green-600">{clauseStats.dat}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <XCircle className="w-4 h-4 text-red-600" />
            <span className="text-sm">Không đạt: <strong className="text-red-600">{clauseStats.khong_dat}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-500" />
            <span className="text-sm">Chưa đánh giá: <strong className="text-gray-600">{clauseStats.chua_danh_gia}</strong></span>
          </div>
          <div className="ml-auto">
            <Button size="sm" onClick={handleAddClause} className="gap-2">
              <Plus className="w-4 h-4" /> Thêm điều khoản
            </Button>
          </div>
        </div>

        {/* Clause list */}
        <div className="flex-1 overflow-y-auto p-4">
          {clauses.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <ListChecks className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Chưa có điều khoản nào. Click "Thêm điều khoản" để bắt đầu.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {clauses.map(clause => (
                <div key={clause.id} className={`p-4 border rounded-lg ${CLAUSE_STATUS_BG[clause.complianceStatus]}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-sm">{clause.clauseNumber}</span>
                        <span className="font-medium">{clause.title}</span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{clause.content}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        {clause.evaluationDate && (
                          <span>Đánh giá: {fmtDate(clause.evaluationDate)}</span>
                        )}
                        {clause.evaluator && (
                          <span>Người đánh giá: {clause.evaluator}</span>
                        )}
                        {clause.notes && (
                          <span className="italic">"{clause.notes}"</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {/* Status buttons */}
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleStatusChange(clause, 'dat')}
                          className={`p-1.5 rounded ${clause.complianceStatus === 'dat' ? 'bg-green-500 text-white' : 'bg-green-100 text-green-600 hover:bg-green-200'}`}
                          title="Đạt"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleStatusChange(clause, 'khong_dat')}
                          className={`p-1.5 rounded ${clause.complianceStatus === 'khong_dat' ? 'bg-red-500 text-white' : 'bg-red-100 text-red-600 hover:bg-red-200'}`}
                          title="Không đạt"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleStatusChange(clause, 'chua_danh_gia')}
                          className={`p-1.5 rounded ${clause.complianceStatus === 'chua_danh_gia' ? 'bg-gray-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                          title="Chưa đánh giá"
                        >
                          <Clock className="w-4 h-4" />
                        </button>
                      </div>
                      <Button variant="ghost" size="icon" className="w-8 h-8" onClick={() => handleEditClause(clause)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="w-8 h-8 text-red-500" onClick={() => handleDeleteClause(clause.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-muted/30 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Hủy</Button>
          <Button onClick={() => onSave(clauses)}>Lưu thay đổi</Button>
        </div>

        {/* Clause Form Modal */}
        {showForm && editingClause && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
            <Card className="w-full max-w-lg">
              <div className="p-4 border-b bg-muted/30 flex items-center justify-between">
                <h3 className="font-semibold">{clauses.find(c => c.id === editingClause.id) ? 'Sửa điều khoản' : 'Thêm điều khoản mới'}</h3>
                <Button variant="ghost" size="icon" onClick={() => { setShowForm(false); setEditingClause(null); }}>
                  <XCircle className="w-5 h-5" />
                </Button>
              </div>
              <div className="p-4 space-y-4">
                <div>
                  <label className="text-sm font-medium block mb-1">Số điều/khoản *</label>
                  <input
                    className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background"
                    placeholder="VD: Điều 5, Khoản 1.2, Mục a"
                    value={editingClause.clauseNumber}
                    onChange={e => setEditingClause({ ...editingClause, clauseNumber: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Tiêu đề *</label>
                  <input
                    className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background"
                    placeholder="VD: Yêu cầu về phương tiện PCCC"
                    value={editingClause.title}
                    onChange={e => setEditingClause({ ...editingClause, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Nội dung *</label>
                  <textarea
                    className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background min-h-[100px] resize-y"
                    placeholder="Nhập nội dung chi tiết của điều khoản..."
                    value={editingClause.content}
                    onChange={e => setEditingClause({ ...editingClause, content: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Người đánh giá</label>
                  <input
                    className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background"
                    placeholder="Tên người đánh giá"
                    value={editingClause.evaluator || ''}
                    onChange={e => setEditingClause({ ...editingClause, evaluator: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Ghi chú</label>
                  <textarea
                    className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background min-h-[60px] resize-y"
                    placeholder="Ghi chú thêm (nếu có)"
                    value={editingClause.notes || ''}
                    onChange={e => setEditingClause({ ...editingClause, notes: e.target.value })}
                  />
                </div>
              </div>
              <div className="p-4 border-t bg-muted/30 flex justify-end gap-2">
                <Button variant="outline" onClick={() => { setShowForm(false); setEditingClause(null); }}>Hủy</Button>
                <Button
                  onClick={() => handleSaveClause(editingClause)}
                  disabled={!editingClause.clauseNumber || !editingClause.title || !editingClause.content}
                >
                  Lưu
                </Button>
              </div>
            </Card>
          </div>
        )}
      </Card>
    </div>
  );
}

export function PolicyDashboard({ onUpdateLicense, onDeleteLicense }: PolicyDashboardProps) {
  const [licenses, setLicenses] = useState<License[]>(SAMPLE_LICENSES);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<LicenseType | ''>('');
  const [statusFilter, setStatusFilter] = useState<LicenseStatus | ''>('');
  const [selectedLicense, setSelectedLicense] = useState<License | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingLicense, setEditingLicense] = useState<License | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'list' | 'warning'>('list');
  const [showClauseModal, setShowClauseModal] = useState(false);
  const [clauseLicense, setClauseLicense] = useState<License | null>(null);

  // ── Computed stats ────────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    let conHieuLuc = 0, sapHetHan = 0, hetHan = 0, dangCho = 0;
    let clausesDat = 0, clausesViPham = 0, totalClauses = 0;

    licenses.forEach(l => {
      const daysLeft = computeDaysLeft(l.expDate);
      const status = computeLicenseStatus(daysLeft, l.status);
      if (status === 'con_hieu_luc') conHieuLuc++;
      else if (status === 'sap_het_han') sapHetHan++;
      else if (status === 'het_han') hetHan++;
      else if (status === 'dang_cho') dangCho++;

      // Count clauses
      if (l.clauses) {
        l.clauses.forEach(cl => {
          totalClauses++;
          if (cl.complianceStatus === 'dat') clausesDat++;
          else if (cl.complianceStatus === 'khong_dat') clausesViPham++;
        });
      }
    });

    return {
      conHieuLuc, sapHetHan, hetHan, dangCho,
      total: licenses.length,
      clausesDat, clausesViPham, totalClauses
    };
  }, [licenses]);

  // ── Filtered licenses ─────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return licenses.filter(l => {
      if (search) {
        const q = search.toLowerCase();
        if (!l.code.toLowerCase().includes(q) &&
            !l.name.toLowerCase().includes(q) &&
            !(l.licenseNumber?.toLowerCase().includes(q) ?? false)) return false;
      }
      if (typeFilter && l.type !== typeFilter) return false;
      if (statusFilter) {
        const daysLeft = computeDaysLeft(l.expDate);
        const computedStatus = computeLicenseStatus(daysLeft, l.status);
        if (computedStatus !== statusFilter) return false;
      }
      return true;
    });
  }, [licenses, search, typeFilter, statusFilter]);

  // ── Handlers ─────────────────────────────────────────────────────────────────
  const handleAddLicense = (newLicense: Omit<License, 'id' | 'code' | 'daysLeft' | 'activityLog' | 'createdAt'>) => {
    const code = generateLicenseCode(licenses);
    const daysLeft = computeDaysLeft(newLicense.expDate);
    const activityLog: ActivityLogEntry[] = [
      {
        id: `AL-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        action: 'created',
        description: 'Giấy phép được tạo mới',
        performedBy: 'Phòng HSSE',
      },
    ];
    const license: License = {
      ...newLicense,
      id: `L${String(licenses.length + 1).padStart(3, '0')}`,
      code,
      daysLeft,
      activityLog,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setLicenses(prev => [license, ...prev]);
    setShowForm(false);
    onUpdateLicense?.(license);
  };

  const handleUpdateLicense = (updated: License) => {
    setLicenses(prev => prev.map(l => l.id === updated.id ? updated : l));
    setEditingLicense(null);
    setShowForm(false);
    onUpdateLicense?.(updated);
  };

  const handleDeleteLicense = (id: string) => {
    setLicenses(prev => prev.filter(l => l.id !== id));
    setShowDeleteConfirm(null);
    setSelectedLicense(null);
    onDeleteLicense?.(id);
  };

  const handleEdit = (license: License) => {
    setEditingLicense(license);
    setShowForm(true);
  };

  const handleViewDetail = (license: License) => {
    setSelectedLicense(license);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="flex items-center gap-2">
            <FileBadge2 className="w-6 h-6 text-primary" />
            Chính sách & Tuân thủ
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Quản lý giấy phép, kiểm định thiết bị AT nghiêm ngặt
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2 text-sm">
            <Download className="w-4 h-4" />Xuất báo cáo
          </Button>
          <Button className="gap-2 text-sm" onClick={() => { setEditingLicense(null); setShowForm(true); }}>
            <Plus className="w-4 h-4" />Thêm Giấy phép mới
          </Button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard
          icon={CheckCircle2}
          label="Còn hiệu lực"
          value={stats.conHieuLuc}
          sub={`/${stats.total} giấy phép`}
          color="bg-green-100 text-green-600"
          onClick={() => { setStatusFilter('con_hieu_luc'); }}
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
          label="Đang chờ"
          value={stats.dangCho}
          sub="xử lý"
          color="bg-gray-100 text-gray-600"
          onClick={() => { setStatusFilter('dang_cho'); }}
        />
        <StatCard
          icon={ListChecks}
          label="Clauses đạt"
          value={stats.clausesDat}
          sub={`/${stats.totalClauses} điều`}
          color="bg-green-100 text-green-600"
        />
        <StatCard
          icon={AlertTriangle}
          label="Clauses vi phạm"
          value={stats.clausesViPham}
          sub="cần xử lý"
          color="bg-red-100 text-red-600"
          urgent={stats.clausesViPham > 0}
        />
      </div>

      {/* Alert banners */}
      {stats.hetHan > 0 && (
        <div className="p-3 rounded-xl border border-red-300 bg-red-50 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-red-700">
            <strong>{stats.hetHan} giấy phép đã hết hạn</strong> — Cần gia hạn ngay để tránh vi phạm pháp luật.
          </div>
        </div>
      )}
      {stats.sapHetHan > 0 && (
        <div className="p-3 rounded-xl border border-yellow-300 bg-yellow-50 flex items-start gap-3">
          <Clock className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-yellow-700">
            <strong>{stats.sapHetHan} giấy phép sắp hết hạn</strong> — Lên kế hoạch gia hạn trước 30 ngày.
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit">
        <button
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'list'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
          onClick={() => setActiveTab('list')}
        >
          Danh sách
        </button>
        <button
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
            activeTab === 'warning'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
          onClick={() => setActiveTab('warning')}
        >
          <AlertTriangle className="w-4 h-4" />
          Cảnh báo
          {stats.hetHan + stats.sapHetHan > 0 && (
            <span className="bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
              {stats.hetHan + stats.sapHetHan}
            </span>
          )}
        </button>
      </div>

      {/* Content based on active tab */}
      {activeTab === 'list' ? (
        <>
          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-44">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                className="w-full pl-9 pr-3 py-2 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Tìm kiếm theo mã, tên, số GP..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value as LicenseType | '')}
              className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Tất cả loại</option>
              {Object.entries(LICENSE_TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as LicenseStatus | '')}
              className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Tất cả trạng thái</option>
              {Object.entries(LICENSE_STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
            {(typeFilter || statusFilter || search) && (
              <Button variant="ghost" size="sm" onClick={() => { setTypeFilter(''); setStatusFilter(''); setSearch(''); }}>
                <RefreshCw className="w-4 h-4 mr-1" />Reset
              </Button>
            )}
          </div>

          {/* License Table */}
          <Card className="p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left py-3 px-4 font-medium">Mã</th>
                    <th className="text-left py-3 px-4 font-medium">Tên Giấy phép</th>
                    <th className="text-left py-3 px-4 font-medium">Loại</th>
                    <th className="text-left py-3 px-4 font-medium">Đơn vị cấp</th>
                    <th className="text-left py-3 px-4 font-medium">Số GP</th>
                    <th className="text-left py-3 px-4 font-medium">Hết hạn</th>
                    <th className="text-center py-3 px-4 font-medium">Còn lại</th>
                    <th className="text-left py-3 px-4 font-medium">Trạng thái</th>
                    <th className="text-center py-3 px-4 font-medium">Điều khoản</th>
                    <th className="text-center py-3 px-4 font-medium">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="text-center py-8 text-muted-foreground">
                        Không có giấy phép nào phù hợp
                      </td>
                    </tr>
                  ) : (
                    filtered.map(license => {
                      const daysLeft = computeDaysLeft(license.expDate);
                      const computedStatus = computeLicenseStatus(daysLeft, license.status);
                      const isExpired = daysLeft < 0;
                      const isWarning = daysLeft >= 0 && daysLeft <= 30;

                      return (
                        <tr key={license.id} className="border-b hover:bg-muted/30 transition-colors">
                          <td className="py-3 px-4 font-mono text-xs">{license.code}</td>
                          <td className="py-3 px-4 font-medium">{license.name}</td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-xs">
                              {LICENSE_TYPE_LABELS[license.type]}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-muted-foreground">{license.issuer || '—'}</td>
                          <td className="py-3 px-4 font-mono text-xs">{license.licenseNumber || '—'}</td>
                          <td className="py-3 px-4 text-muted-foreground">{fmtDate(license.expDate)}</td>
                          <td className="py-3 px-4 text-center">
                            <span className={`font-bold ${isExpired ? 'text-red-600' : isWarning ? 'text-yellow-600' : 'text-green-600'}`}>
                              {isExpired ? `${Math.abs(daysLeft)} ngày` : `${daysLeft} ngày`}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded border text-xs ${LICENSE_STATUS_COLORS[computedStatus]}`}>
                              {LICENSE_STATUS_LABELS[computedStatus]}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {license.clauses && license.clauses.length > 0 ? (
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold">{license.clauses.length}</span>
                                  <span className="text-xs text-muted-foreground">điều</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  {countClausesByStatus(license.clauses).dat > 0 && (
                                    <span className="flex items-center gap-0.5 text-xs text-green-600">
                                      <CheckCircle2 className="w-3 h-3" />
                                      {countClausesByStatus(license.clauses).dat}
                                    </span>
                                  )}
                                  {countClausesByStatus(license.clauses).khong_dat > 0 && (
                                    <span className="flex items-center gap-0.5 text-xs text-red-600">
                                      <XCircle className="w-3 h-3" />
                                      {countClausesByStatus(license.clauses).khong_dat}
                                    </span>
                                  )}
                                  {countClausesByStatus(license.clauses).chua_danh_gia > 0 && (
                                    <span className="flex items-center gap-0.5 text-xs text-gray-500">
                                      <Clock className="w-3 h-3" />
                                      {countClausesByStatus(license.clauses).chua_danh_gia}
                                    </span>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <span className="text-xs text-muted-foreground">—</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="w-8 h-8"
                                onClick={() => handleViewDetail(license)}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="w-8 h-8 text-blue-600"
                                onClick={() => { setClauseLicense(license); setShowClauseModal(true); }}
                                title="Quản lý điều khoản"
                              >
                                <ListChecks className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="w-8 h-8"
                                onClick={() => handleEdit(license)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="w-8 h-8 text-red-500 hover:text-red-600"
                                onClick={() => setShowDeleteConfirm(license.id)}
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
              Hiển thị {filtered.length} / {licenses.length} giấy phép
            </div>
          </Card>
        </>
      ) : (
        <WarningTab
          licenses={licenses}
          onView={handleViewDetail}
          onEdit={handleEdit}
        />
      )}

      {/* Detail Modal */}
      {selectedLicense && (
        <PolicyDetailView
          license={selectedLicense}
          onClose={() => setSelectedLicense(null)}
          onEdit={handleEdit}
          onDelete={(id) => { setShowDeleteConfirm(id); setSelectedLicense(null); }}
        />
      )}

      {/* Form Modal */}
      {showForm && (
        <PolicyForm
          license={editingLicense}
          onSave={editingLicense ? handleUpdateLicense : handleAddLicense}
          onClose={() => { setShowForm(false); setEditingLicense(null); }}
        />
      )}

      {/* Clause Manager Modal */}
      {showClauseModal && clauseLicense && (
        <ClauseManagerModal
          license={clauseLicense}
          onSave={(clauses) => {
            setLicenses(prev => prev.map(l =>
              l.id === clauseLicense.id ? { ...l, clauses } : l
            ));
            setShowClauseModal(false);
            setClauseLicense(null);
          }}
          onClose={() => { setShowClauseModal(false); setClauseLicense(null); }}
        />
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md p-6">
            <h3 className="text-lg font-semibold mb-2">Xác nhận xóa</h3>
            <p className="text-muted-foreground mb-4">
              Bạn có chắc chắn muốn xóa giấy phép này? Hành động này không thể hoàn tác.
            </p>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowDeleteConfirm(null)}>Hủy</Button>
              <Button variant="destructive" onClick={() => handleDeleteLicense(showDeleteConfirm)}>
                Xóa
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
