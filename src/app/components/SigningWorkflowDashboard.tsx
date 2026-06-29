// ─── Electronic Signing Workflow Dashboard ───────────────────────────────────
import { useState, useMemo } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import {
  FileSignature, Clock, CheckCircle2, XCircle, AlertTriangle,
  Search, Plus, Eye, Download, Archive, BarChart3, Bell, Filter,
  ChevronRight, Users, Paperclip, CalendarClock, Shield, Link2,
  TriangleAlert, Inbox, FolderOpen, Activity, Hourglass, RefreshCw,
  TrendingUp, CheckCheck, FileLock2, FileText, FileSpreadsheet,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
  SAMPLE_DOCUMENTS, DocumentRecord, DocumentStatus,
  DOC_TYPE_LABELS, DOC_TYPE_COLORS, DOC_STATUS_LABELS, DOC_STATUS_COLORS,
  SIGNER_ROLE_LABELS, signingProgress, nextPendingSigner, daysUntilDeadline, fmtTs,
} from './SigningWorkflowTypes';
import { SigningWorkflowDetail } from './SigningWorkflowDetail';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmtDate(d?: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('vi-VN');
}

// ─── Signing Progress Bar ─────────────────────────────────────────────────────
function SigningProgressBar({ doc }: { doc: DocumentRecord }) {
  const { signed, total, pct } = signingProgress(doc);
  const barColor = doc.status === 'completed' ? 'bg-green-500' :
    doc.status === 'rejected' ? 'bg-red-500' :
    doc.status === 'expired' ? 'bg-gray-400' :
    pct >= 50 ? 'bg-blue-500' : 'bg-yellow-400';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
        <div className={`h-1.5 rounded-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-muted-foreground flex-shrink-0">{signed}/{total}</span>
    </div>
  );
}

// ─── Signer Chain Visual ──────────────────────────────────────────────────────
function SignerChain({ doc }: { doc: DocumentRecord }) {
  return (
    <div className="flex items-center gap-1 flex-wrap">
      {doc.signers.map((s, i) => (
        <div key={s.id} className="flex items-center gap-1">
          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] border-2 flex-shrink-0 ${
            s.status === 'signed' ? 'bg-green-100 border-green-400 text-green-700' :
            s.status === 'rejected' ? 'bg-red-100 border-red-400 text-red-700' :
            s.status === 'pending' ? 'bg-yellow-100 border-yellow-400 text-yellow-700 animate-pulse' :
            'bg-gray-100 border-gray-300 text-gray-400'
          }`} title={`${s.name} – ${SIGNER_ROLE_LABELS[s.role]}`}>
            {s.status === 'signed' ? '✓' : s.status === 'rejected' ? '✕' : s.order}
          </div>
          {i < doc.signers.length - 1 && doc.workflowType === 'sequential' && (
            <ChevronRight className="w-3 h-3 text-muted-foreground/50 flex-shrink-0" />
          )}
          {i < doc.signers.length - 1 && doc.workflowType === 'parallel' && (
            <span className="text-[10px] text-muted-foreground mx-0.5">‖</span>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Document Card ────────────────────────────────────────────────────────────
function DocCard({ doc, onView }: { doc: DocumentRecord; onView: () => void }) {
  const { pct } = signingProgress(doc);
  const nextSigner = nextPendingSigner(doc);
  const daysLeft = daysUntilDeadline(doc.deadline);
  const isUrgent = daysLeft <= 3 && doc.status !== 'completed' && doc.status !== 'rejected';

  return (
    <Card className={`p-4 hover:shadow-md transition-shadow cursor-pointer ${
      doc.status === 'rejected' ? 'border-red-200 bg-red-50/20' :
      doc.status === 'completed' ? 'border-green-200 bg-green-50/20' :
      doc.status === 'expired' ? 'border-gray-200' :
      isUrgent ? 'border-orange-200 bg-orange-50/20' : ''
    }`} onClick={onView}>
      <div className="flex items-start gap-3">
        {/* Doc type icon */}
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
          doc.status === 'completed' ? 'bg-green-100' :
          doc.status === 'rejected' ? 'bg-red-100' :
          'bg-primary/10'
        }`}>
          {doc.status === 'completed' ? <FileLock2 className="w-5 h-5 text-green-600" /> :
           doc.status === 'rejected' ? <XCircle className="w-5 h-5 text-red-600" /> :
           <FileSignature className="w-5 h-5 text-primary" />}
        </div>

        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-start justify-between gap-2 mb-1">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                <span className="font-mono text-xs text-primary">{doc.docCode}</span>
                <span className={`px-1.5 py-0.5 rounded border text-[10px] ${DOC_TYPE_COLORS[doc.docType]}`}>
                  {DOC_TYPE_LABELS[doc.docType]}
                </span>
                <span className={`px-1.5 py-0.5 rounded border text-[10px] ${DOC_STATUS_COLORS[doc.status]}`}>
                  {DOC_STATUS_LABELS[doc.status]}
                </span>
              </div>
              <p className="text-sm text-foreground line-clamp-2">{doc.title}</p>
            </div>
          </div>

          {/* Links */}
          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground mb-2">
            {doc.incidentRef && (
              <span className="flex items-center gap-0.5 text-blue-600"><Link2 className="w-3 h-3" />{doc.incidentRef.code}</span>
            )}
            {doc.contractorRef && (
              <span className="flex items-center gap-0.5 text-purple-600"><Shield className="w-3 h-3" />{doc.contractorRef.code}</span>
            )}
            <span><CalendarClock className="w-3 h-3 inline mr-0.5" />Hạn: {fmtDate(doc.deadline)}</span>
            {doc.attachments.length > 0 && (
              <span className="flex items-center gap-0.5"><Paperclip className="w-3 h-3" />{doc.attachments.length} file</span>
            )}
          </div>

          {/* Progress */}
          <div className="mb-2">
            <SigningProgressBar doc={doc} />
          </div>

          {/* Signer chain */}
          <SignerChain doc={doc} />

          {/* Next signer or status */}
          {nextSigner && (
            <p className="text-xs text-yellow-600 mt-1.5 flex items-center gap-1">
              <Clock className="w-3 h-3" />Đang chờ: <strong>{nextSigner.name}</strong> – {SIGNER_ROLE_LABELS[nextSigner.role]}
            </p>
          )}
          {doc.status === 'rejected' && doc.rejectedReason && (
            <p className="text-xs text-red-600 mt-1.5 flex items-start gap-1 line-clamp-1">
              <XCircle className="w-3 h-3 flex-shrink-0 mt-0.5" />{doc.rejectedReason}
            </p>
          )}
        </div>

        {/* Urgency badge + action */}
        <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
          {isUrgent && (
            <span className="px-1.5 py-0.5 rounded bg-orange-100 text-orange-700 text-[10px] flex items-center gap-0.5">
              <TriangleAlert className="w-2.5 h-2.5" />{daysLeft <= 0 ? 'Hết hạn' : `${daysLeft}d`}
            </span>
          )}
          {doc.status === 'completed' && (
            <span className="px-1.5 py-0.5 rounded bg-green-100 text-green-700 text-[10px]">Đã khóa</span>
          )}
          <Button size="sm" variant={doc.status === 'pending' || doc.status === 'in_progress' ? 'default' : 'outline'}
            className="h-7 text-xs gap-1" onClick={e => { e.stopPropagation(); onView(); }}>
            {(doc.status === 'pending' || doc.status === 'in_progress') ? (
              <><FileSignature className="w-3 h-3" />Ký</>
            ) : (
              <><Eye className="w-3 h-3" />Xem</>
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
type MainTab = 'workflow' | 'storage' | 'validity' | 'report';
type WorkflowSubTab = 'all' | 'need_sign' | 'in_progress' | 'completed' | 'rejected';
type DateRangeOption = 'this_month' | 'this_quarter' | 'this_year' | 'all';

export function SigningWorkflowDashboard() {
  const [mainTab, setMainTab] = useState<MainTab>('workflow');
  const [wfSubTab, setWfSubTab] = useState<WorkflowSubTab>('all');
  const [selectedDoc, setSelectedDoc] = useState<DocumentRecord | null>(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const docs = SAMPLE_DOCUMENTS;

  // Stats
  const stats = useMemo(() => {
    const pending = docs.filter(d => d.status === 'pending').length;
    const inProgress = docs.filter(d => d.status === 'in_progress').length;
    const completed = docs.filter(d => d.status === 'completed').length;
    const rejected = docs.filter(d => d.status === 'rejected').length;
    const expired = docs.filter(d => d.status === 'expired').length;
    const urgentDocs = docs.filter(d => {
      const days = daysUntilDeadline(d.deadline);
      return days <= 3 && d.status !== 'completed' && d.status !== 'rejected';
    }).length;
    // On-time rate
    const doneOrRejected = docs.filter(d => d.status === 'completed' || d.status === 'rejected');
    const onTime = doneOrRejected.filter(d => {
      const deadline = new Date(d.deadline).getTime();
      const completed = d.completedAt ? new Date(d.completedAt).getTime() : Infinity;
      return completed <= deadline;
    }).length;
    const onTimePct = doneOrRejected.length > 0 ? Math.round((onTime / doneOrRejected.length) * 100) : 100;
    return { pending, inProgress, completed, rejected, expired, urgentDocs, onTimePct };
  }, [docs]);

  // Extended stats for reporting
  const completionRate = docs.length > 0
    ? Math.round((stats.completed / docs.length) * 100)
    : 0;

  const avgProcessingDays = useMemo(() => {
    const completed = docs.filter(d => d.status === 'completed' && d.completedAt);
    if (completed.length === 0) return 0;
    const totalDays = completed.reduce((sum, d) => {
      const start = new Date(d.createdAt).getTime();
      const end = new Date(d.completedAt!).getTime();
      return sum + (end - start) / (1000 * 60 * 60 * 24);
    }, 0);
    return Math.round((totalDays / completed.length) * 10) / 10;
  }, [docs]);

  const overdueCount = docs.filter(d => {
    const days = daysUntilDeadline(d.deadline);
    return days < 0 && d.status !== 'completed' && d.status !== 'rejected';
  }).length;

  // Monthly data for charts
  const monthlyData = useMemo(() => {
    const months = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];
    const currentYear = new Date().getFullYear();
    return months.map((name, idx) => {
      const monthDocs = docs.filter(d => {
        const date = new Date(d.createdAt);
        return date.getMonth() === idx && date.getFullYear() === currentYear;
      });
      return {
        name,
        total: monthDocs.length,
        completed: monthDocs.filter(d => d.status === 'completed').length,
        inProgress: monthDocs.filter(d => d.status === 'in_progress' || d.status === 'pending').length,
        rejected: monthDocs.filter(d => d.status === 'rejected').length,
      };
    });
  }, [docs]);

  // Pie chart data by document type
  const typeDistributionData = useMemo(() => {
    return Object.entries(DOC_TYPE_LABELS).map(([type, label]) => {
      const typeDocs = docs.filter(d => d.docType === type);
      return {
        name: label,
        value: typeDocs.length,
        completed: typeDocs.filter(d => d.status === 'completed').length,
      };
    }).filter(d => d.value > 0);
  }, [docs]);

  // Date range filter state
  const [dateRange, setDateRange] = useState<DateRangeOption>('this_month');

  // Filtered docs by date range
  const filteredByDateRangeDocs = useMemo(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    const currentQuarter = Math.floor(currentMonth / 3);

    return docs.filter(d => {
      const docDate = new Date(d.createdAt);
      switch (dateRange) {
        case 'this_month':
          return docDate.getMonth() === currentMonth && docDate.getFullYear() === currentYear;
        case 'this_quarter':
          const docQuarter = Math.floor(docDate.getMonth() / 3);
          return docQuarter === currentQuarter && docDate.getFullYear() === currentYear;
        case 'this_year':
          return docDate.getFullYear() === currentYear;
        case 'all':
        default:
          return true;
      }
    });
  }, [docs, dateRange]);

  // Filtered docs for workflow tab
  const wfDocs = useMemo(() => {
    let list = docs;
    if (wfSubTab === 'need_sign') list = docs.filter(d => d.status === 'pending' || (d.status === 'in_progress' && d.signers.some(s => s.status === 'pending')));
    else if (wfSubTab === 'in_progress') list = docs.filter(d => d.status === 'in_progress');
    else if (wfSubTab === 'completed') list = docs.filter(d => d.status === 'completed');
    else if (wfSubTab === 'rejected') list = docs.filter(d => d.status === 'rejected');
    return list;
  }, [docs, wfSubTab]);

  // Filtered for storage
  const storageDocs = useMemo(() => {
    return docs.filter(d => {
      if (search) {
        const q = search.toLowerCase();
        if (!d.title.toLowerCase().includes(q) && !d.docCode.toLowerCase().includes(q)) return false;
      }
      if (filterType && d.docType !== filterType) return false;
      return true;
    });
  }, [docs, search, filterType]);

  // Validity risk docs
  const validityRiskDocs = useMemo(() => {
    return docs.filter(d => {
      const days = daysUntilDeadline(d.deadline);
      return (days <= 7 && d.status !== 'completed' && d.status !== 'rejected') || d.status === 'expired';
    }).sort((a, b) => daysUntilDeadline(a.deadline) - daysUntilDeadline(b.deadline));
  }, [docs]);

  const MAIN_TABS = [
    { key: 'workflow' as MainTab, label: 'Workflow Trình ký', icon: FileSignature },
    { key: 'storage' as MainTab, label: 'Lưu trữ Tài liệu', icon: Archive },
    { key: 'validity' as MainTab, label: 'Theo dõi Hiệu lực', icon: Activity },
    { key: 'report' as MainTab, label: 'Báo cáo', icon: BarChart3 },
  ];
  const WF_SUBTABS: { key: WorkflowSubTab; label: string; count?: number }[] = [
    { key: 'all', label: 'Tất cả', count: docs.length },
    { key: 'need_sign', label: 'Cần ký', count: stats.pending + stats.inProgress },
    { key: 'in_progress', label: 'Đang ký', count: stats.inProgress },
    { key: 'completed', label: 'Hoàn tất', count: stats.completed },
    { key: 'rejected', label: 'Từ chối', count: stats.rejected },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="flex items-center gap-2">
            <FileSignature className="w-6 h-6 text-primary" />
            Workflow Trình ký Điện tử – Biên bản Sự việc
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Tạo · Ký số / Ký tay điện tử · Lưu trữ · Theo dõi hiệu lực biên bản
          </p>
        </div>
        <Button onClick={() => setShowCreateForm(true)} className="gap-2 text-sm">
          <Plus className="w-4 h-4" />Tạo biên bản mới
        </Button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {[
          { label: 'Tổng biên bản', value: docs.length, icon: FileText, color: 'bg-primary/10 text-primary', onClick: () => { setMainTab('workflow'); setWfSubTab('all'); } },
          { label: 'Chờ ký', value: stats.pending, icon: Inbox, color: 'bg-blue-100 text-blue-600', onClick: () => { setMainTab('workflow'); setWfSubTab('need_sign'); } },
          { label: 'Đang ký', value: stats.inProgress, icon: Clock, color: 'bg-yellow-100 text-yellow-600', onClick: () => { setMainTab('workflow'); setWfSubTab('in_progress'); } },
          { label: 'Hoàn tất', value: stats.completed, icon: CheckCheck, color: 'bg-green-100 text-green-600', onClick: () => { setMainTab('workflow'); setWfSubTab('completed'); } },
          { label: 'Từ chối', value: stats.rejected, icon: XCircle, color: 'bg-red-100 text-red-600', onClick: () => { setMainTab('workflow'); setWfSubTab('rejected'); } },
          { label: 'Khẩn cấp', value: stats.urgentDocs, icon: TriangleAlert, color: stats.urgentDocs > 0 ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-500', onClick: () => setMainTab('validity') },
          { label: 'Ký đúng hạn', value: `${stats.onTimePct}%`, icon: TrendingUp, color: 'bg-teal-100 text-teal-600', onClick: () => setMainTab('validity') },
        ].map((s, i) => (
          <Card key={i} className="p-3.5 cursor-pointer hover:shadow-md transition-shadow" onClick={s.onClick}>
            <div className="flex items-start gap-2.5">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${s.color}`}>
                <s.icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-xl text-foreground leading-tight">{s.value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Alert – urgent */}
      {stats.urgentDocs > 0 && (
        <div className="p-3 rounded-xl border border-orange-300 bg-orange-50 flex items-start gap-3">
          <Bell className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-orange-700">
            <strong>{stats.urgentDocs} biên bản sắp quá hạn (≤ 3 ngày).</strong> Cần nhắc và đôn đốc ký ngay.
            {validityRiskDocs.slice(0, 2).map(d => (
              <span key={d.id} className="ml-1 px-1.5 py-0.5 rounded bg-orange-200 text-orange-800 text-[10px]">{d.docCode}</span>
            ))}
          </p>
        </div>
      )}

      {/* Main tabs */}
      <div className="flex gap-0.5 border-b border-border">
        {MAIN_TABS.map(t => (
          <button key={t.key} onClick={() => setMainTab(t.key)}
            className={`flex items-center gap-1.5 px-5 py-3 text-sm border-b-2 transition-colors ${mainTab === t.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            <t.icon className="w-4 h-4" />{t.label}
          </button>
        ))}
      </div>

      {/* ════════════════════════════════════════
          TAB 1 – WORKFLOW TRÌNH KÝ
      ════════════════════════════════════════ */}
      {mainTab === 'workflow' && (
        <div className="space-y-4">
          {/* Sub-tabs */}
          <div className="flex gap-1 overflow-x-auto pb-0.5">
            {WF_SUBTABS.map(st => (
              <button key={st.key} onClick={() => setWfSubTab(st.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs flex-shrink-0 transition-colors border ${wfSubTab === st.key ? 'bg-primary text-white border-primary' : 'bg-background text-muted-foreground border-border hover:border-primary/50'}`}>
                {st.label}{st.count !== undefined && <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${wfSubTab === st.key ? 'bg-white/30' : 'bg-muted'}`}>{st.count}</span>}
              </button>
            ))}
          </div>

          {/* Document list */}
          <div className="space-y-3">
            {wfDocs.length === 0 ? (
              <div className="py-14 text-center text-muted-foreground">
                <FileSignature className="w-14 h-14 mx-auto mb-3 opacity-20" />
                <p className="text-sm">Không có biên bản nào trong danh mục này.</p>
              </div>
            ) : wfDocs.map(doc => (
              <DocCard key={doc.id} doc={doc} onView={() => setSelectedDoc(doc)} />
            ))}
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════
          TAB 2 – LƯU TRỮ TÀI LIỆU
      ════════════════════════════════════════ */}
      {mainTab === 'storage' && (
        <div className="space-y-4">
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Tổng lưu trữ', value: docs.length, color: 'bg-primary/10 text-primary' },
              { label: 'Đã hoàn tất & khóa', value: docs.filter(d => d.status === 'completed').length, color: 'bg-green-100 text-green-700' },
              { label: 'Đang xử lý', value: docs.filter(d => d.status === 'in_progress' || d.status === 'pending').length, color: 'bg-yellow-100 text-yellow-700' },
              { label: 'Từ chối / Lỗi', value: docs.filter(d => d.status === 'rejected' || d.status === 'expired').length, color: 'bg-red-100 text-red-700' },
            ].map((s, i) => (
              <div key={i} className={`p-3 rounded-xl text-center border border-border ${s.color} bg-opacity-30`}>
                <p className="text-2xl">{s.value}</p>
                <p className="text-xs mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-44">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Tìm theo mã, tiêu đề..."
                className="w-full pl-9 pr-3 py-2 border border-border rounded-md text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <select value={filterType} onChange={e => setFilterType(e.target.value)}
              className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary">
              <option value="">Tất cả loại biên bản</option>
              {Object.entries(DOC_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>

          {/* Table */}
          <Card className="p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/20 text-xs text-muted-foreground">
                  <tr>
                    <th className="text-left py-3 px-4">Biên bản</th>
                    <th className="text-left py-3 px-3">Loại</th>
                    <th className="text-center py-3 px-3">Ký tiến độ</th>
                    <th className="text-center py-3 px-3">Trạng thái</th>
                    <th className="text-center py-3 px-3">Hạn ký</th>
                    <th className="text-center py-3 px-3">Liên kết</th>
                    <th className="text-center py-3 px-3">File</th>
                    <th className="py-3 px-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {storageDocs.map(doc => {
                    const { signed, total } = signingProgress(doc);
                    return (
                      <tr key={doc.id} className="border-b border-border/60 hover:bg-muted/10 cursor-pointer" onClick={() => setSelectedDoc(doc)}>
                        <td className="py-3 px-4">
                          <p className="font-mono text-xs text-primary mb-0.5">{doc.docCode}</p>
                          <p className="text-xs text-foreground line-clamp-1 max-w-[240px]">{doc.title}</p>
                          <p className="text-[10px] text-muted-foreground">{fmtDate(doc.createdAt)} · {doc.createdBy}</p>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-1.5 py-0.5 rounded border text-[10px] ${DOC_TYPE_COLORS[doc.docType]}`}>
                            {DOC_TYPE_LABELS[doc.docType]}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center text-xs">
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-foreground">{signed}/{total}</span>
                            <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div className={`h-1.5 rounded-full ${doc.status === 'completed' ? 'bg-green-500' : doc.status === 'rejected' ? 'bg-red-500' : 'bg-blue-500'}`}
                                style={{ width: `${total > 0 ? (signed / total) * 100 : 0}%` }} />
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className={`px-2 py-0.5 rounded border text-xs ${DOC_STATUS_COLORS[doc.status]}`}>{DOC_STATUS_LABELS[doc.status]}</span>
                        </td>
                        <td className="py-3 px-3 text-center text-xs">
                          {(() => {
                            const days = daysUntilDeadline(doc.deadline);
                            if (doc.status === 'completed') return <span className="text-green-600">{fmtDate(doc.completedAt)}</span>;
                            if (days < 0) return <span className="text-red-600">Quá {Math.abs(days)}d</span>;
                            if (days <= 3) return <span className="text-orange-600">{days}d còn lại</span>;
                            return <span className="text-muted-foreground">{fmtDate(doc.deadline)}</span>;
                          })()}
                        </td>
                        <td className="py-3 px-3 text-center text-xs text-muted-foreground">
                          {doc.incidentRef && <span className="px-1 py-0.5 rounded bg-blue-50 text-blue-600 text-[10px] block">{doc.incidentRef.code}</span>}
                          {doc.contractorRef && <span className="px-1 py-0.5 rounded bg-purple-50 text-purple-600 text-[10px] block">{doc.contractorRef.code}</span>}
                        </td>
                        <td className="py-3 px-3 text-center text-xs">
                          {doc.attachments.length > 0 ? (
                            <span className="flex items-center justify-center gap-0.5 text-muted-foreground">
                              <Paperclip className="w-3 h-3" />{doc.attachments.length}
                            </span>
                          ) : '—'}
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex gap-1">
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={e => { e.stopPropagation(); setSelectedDoc(doc); }}>
                              <Eye className="w-3.5 h-3.5" />
                            </Button>
                            {doc.status === 'completed' && (
                              <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-green-600" onClick={e => e.stopPropagation()}>
                                <Download className="w-3.5 h-3.5" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-2 border-t border-border">
              <p className="text-xs text-muted-foreground">Hiển thị {storageDocs.length} / {docs.length} biên bản</p>
            </div>
          </Card>
        </div>
      )}

      {/* ════════════════════════════════════════
          TAB 3 – THEO DÕI HIỆU LỰC
      ════════════════════════════════════════ */}
      {mainTab === 'validity' && (
        <div className="space-y-5">
          {/* KPI cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card className="p-4 text-center border-green-200 bg-green-50/20">
              <p className="text-xs text-muted-foreground mb-1">Tỷ lệ ký đúng hạn</p>
              <p className="text-4xl text-green-600">{stats.onTimePct}%</p>
              <p className="text-xs text-muted-foreground">trong số đã hoàn tất</p>
            </Card>
            <Card className="p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Thời gian xử lý TB</p>
              <p className="text-4xl text-foreground">2.4</p>
              <p className="text-xs text-muted-foreground">ngày / biên bản</p>
            </Card>
            <Card className={`p-4 text-center ${stats.urgentDocs > 0 ? 'border-orange-200 bg-orange-50/20' : ''}`}>
              <p className="text-xs text-muted-foreground mb-1">Sắp hết hạn (≤ 3 ngày)</p>
              <p className={`text-4xl ${stats.urgentDocs > 0 ? 'text-orange-600' : 'text-foreground'}`}>{stats.urgentDocs}</p>
              <p className="text-xs text-muted-foreground">biên bản cần xử lý gấp</p>
            </Card>
            <Card className={`p-4 text-center ${stats.rejected > 0 ? 'border-red-200 bg-red-50/20' : ''}`}>
              <p className="text-xs text-muted-foreground mb-1">Bị từ chối / Tranh chấp</p>
              <p className={`text-4xl ${stats.rejected > 0 ? 'text-red-600' : 'text-green-600'}`}>{stats.rejected}</p>
              <p className="text-xs text-muted-foreground">cần xử lý lại</p>
            </Card>
          </div>

          {/* At-risk documents */}
          <Card className="p-5">
            <div className="flex items-center gap-2 pb-2 border-b border-border mb-3">
              <Hourglass className="w-4 h-4 text-orange-500" />
              <span className="text-sm">Biên bản có rủi ro – Cần đôn đốc</span>
            </div>
            {validityRiskDocs.length === 0 ? (
              <div className="py-8 text-center text-green-600 text-sm flex flex-col items-center gap-2">
                <CheckCircle2 className="w-10 h-10 opacity-40" />
                <p>Không có biên bản nào gần hết hạn. Tiến độ ký đang tốt!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {validityRiskDocs.map(doc => {
                  const days = daysUntilDeadline(doc.deadline);
                  const { signed, total } = signingProgress(doc);
                  return (
                    <div key={doc.id} className={`p-3.5 rounded-xl border flex items-center gap-3 cursor-pointer hover:shadow-sm transition-shadow ${days <= 0 ? 'border-red-300 bg-red-50/30' : days <= 3 ? 'border-orange-300 bg-orange-50/30' : 'border-yellow-300 bg-yellow-50/20'}`}
                      onClick={() => setSelectedDoc(doc)}>
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-sm ${days <= 0 ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'}`}>
                        {days <= 0 ? <XCircle className="w-5 h-5" /> : <Hourglass className="w-5 h-5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                          <span className="font-mono text-xs text-primary">{doc.docCode}</span>
                          <span className={`px-1.5 py-0.5 rounded border text-[10px] ${DOC_STATUS_COLORS[doc.status]}`}>{DOC_STATUS_LABELS[doc.status]}</span>
                        </div>
                        <p className="text-sm text-foreground line-clamp-1">{doc.title}</p>
                        <p className="text-xs text-muted-foreground">Đã ký {signed}/{total} · Hạn: {fmtDate(doc.deadline)}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1 flex-shrink-0">
                        <span className={`px-2 py-0.5 rounded text-xs ${days <= 0 ? 'bg-red-100 text-red-700' : days <= 3 ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {days <= 0 ? `Quá ${Math.abs(days)} ngày` : `${days} ngày còn lại`}
                        </span>
                        <Button size="sm" className="h-7 text-xs gap-1">
                          <Bell className="w-3 h-3" />Nhắc ký
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Status summary table */}
          <Card className="p-5">
            <div className="flex items-center gap-2 pb-2 border-b border-border mb-3">
              <BarChart3 className="w-4 h-4 text-primary" />
              <span className="text-sm">Thống kê theo loại biên bản</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="text-muted-foreground border-b border-border">
                  <tr>
                    <th className="text-left py-2 px-2">Loại biên bản</th>
                    <th className="text-center py-2 px-2">Tổng</th>
                    <th className="text-center py-2 px-2">Hoàn tất</th>
                    <th className="text-center py-2 px-2">Đang ký</th>
                    <th className="text-center py-2 px-2">Từ chối</th>
                    <th className="text-right py-2 px-2">Tỷ lệ HT</th>
                  </tr>
                </thead>
                <tbody>
                  {(Object.entries(DOC_TYPE_LABELS) as [import('./SigningWorkflowTypes').DocumentRecordType, string][]).map(([type, label]) => {
                    const typeDocs = docs.filter(d => d.docType === type);
                    if (typeDocs.length === 0) return null;
                    const done = typeDocs.filter(d => d.status === 'completed').length;
                    const inProg = typeDocs.filter(d => d.status === 'in_progress' || d.status === 'pending').length;
                    const rej = typeDocs.filter(d => d.status === 'rejected').length;
                    const pct = typeDocs.length > 0 ? Math.round((done / typeDocs.length) * 100) : 0;
                    return (
                      <tr key={type} className="border-b border-border/60">
                        <td className="py-2 px-2">
                          <span className={`px-1.5 py-0.5 rounded border text-[10px] ${DOC_TYPE_COLORS[type]}`}>{label}</span>
                        </td>
                        <td className="py-2 px-2 text-center text-foreground">{typeDocs.length}</td>
                        <td className="py-2 px-2 text-center text-green-600">{done}</td>
                        <td className="py-2 px-2 text-center text-yellow-600">{inProg}</td>
                        <td className="py-2 px-2 text-center text-red-600">{rej}</td>
                        <td className="py-2 px-2 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <div className="w-12 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div className="h-1.5 bg-green-500 rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-muted-foreground">{pct}%</span>
                          </div>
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

      {/* ════════════════════════════════════════
          TAB 4 – BÁO CÁO & THỐNG KÊ
      ════════════════════════════════════════ */}
      {mainTab === 'report' && (
        <div className="space-y-5">
          {/* Date Range Filter */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex gap-2 flex-wrap">
              {[
                { key: 'this_month' as DateRangeOption, label: 'Tháng này' },
                { key: 'this_quarter' as DateRangeOption, label: 'Quý này' },
                { key: 'this_year' as DateRangeOption, label: 'Năm nay' },
                { key: 'all' as DateRangeOption, label: 'Tất cả' },
              ].map(range => (
                <button key={range.key} onClick={() => setDateRange(range.key)}
                  className={`px-4 py-2 rounded-full text-sm border transition-colors ${
                    dateRange === range.key ? 'bg-primary text-white border-primary' : 'border-border hover:border-primary/50 text-muted-foreground'
                  }`}>
                  {range.label}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="gap-2" onClick={() => {
                const csvContent = [
                  ['Mã BB', 'Tiêu đề', 'Loại', 'Trạng thái', 'Hạn ký', 'Người tạo'].join(','),
                  ...filteredByDateRangeDocs.map(d => [
                    d.docCode, `"${d.title}"`, DOC_TYPE_LABELS[d.docType],
                    DOC_STATUS_LABELS[d.status], d.deadline, d.createdBy
                  ].join(','))
                ].join('\n');
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = `bao-cao-trinh-ky-${new Date().toISOString().split('T')[0]}.csv`;
                link.click();
              }}>
                <FileSpreadsheet className="w-4 h-4" />Xuất CSV
              </Button>
              <Button variant="outline" className="gap-2" onClick={() => {
                alert('Xuất PDF: Cần cài đặt thư viện jspdf');
              }}>
                <FileText className="w-4 h-4" />Xuất PDF
              </Button>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card className="p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Tổng biên bản</p>
              <p className="text-3xl text-primary">{filteredByDateRangeDocs.length}</p>
              <p className="text-xs text-muted-foreground">trong kỳ</p>
            </Card>
            <Card className="p-4 text-center border-green-200 bg-green-50/20">
              <p className="text-xs text-muted-foreground mb-1">Hoàn tất</p>
              <p className="text-3xl text-green-600">{filteredByDateRangeDocs.filter(d => d.status === 'completed').length}</p>
              <p className="text-xs text-muted-foreground">{completionRate}% tỷ lệ HT</p>
            </Card>
            <Card className="p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">TG xử lý TB</p>
              <p className="text-3xl text-foreground">{avgProcessingDays}</p>
              <p className="text-xs text-muted-foreground">ngày / biên bản</p>
            </Card>
            <Card className={`p-4 text-center ${overdueCount > 0 ? 'border-red-200 bg-red-50/20' : ''}`}>
              <p className="text-xs text-muted-foreground mb-1">Quá hạn</p>
              <p className={`text-3xl ${overdueCount > 0 ? 'text-red-600' : 'text-foreground'}`}>{overdueCount}</p>
              <p className="text-xs text-muted-foreground">biên bản</p>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Line Chart - Monthly Trends */}
            <Card className="p-5">
              <div className="flex items-center gap-2 pb-3 border-b border-border mb-4">
                <TrendingUp className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Xu hướng biên bản theo tháng (Năm {new Date().getFullYear()})</span>
              </div>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: 8 }}
                    formatter={(value: number, name: string) => [
                      value,
                      name === 'total' ? 'Tổng' : name === 'completed' ? 'Hoàn tất' : name === 'inProgress' ? 'Đang ký' : 'Từ chối'
                    ]}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={2} name="Tổng" dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="completed" stroke="#22c55e" strokeWidth={2} name="Hoàn tất" dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="inProgress" stroke="#eab308" strokeWidth={2} name="Đang ký" dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="rejected" stroke="#ef4444" strokeWidth={2} name="Từ chối" dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </Card>

            {/* Pie Chart - Distribution by Type */}
            <Card className="p-5">
              <div className="flex items-center gap-2 pb-3 border-b border-border mb-4">
                <BarChart3 className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Phân bố theo loại biên bản</span>
              </div>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={typeDistributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    labelLine={false}
                  >
                    {typeDistributionData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={['#3b82f6', '#22c55e', '#eab308', '#ef4444', '#8b5cf6', '#ec4899'][index % 6]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => [`${value} biên bản`, 'Số lượng']}
                    contentStyle={{ fontSize: 12, borderRadius: 8 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </div>

          {/* Detailed Stats Table with Avg Processing Time */}
          <Card className="p-5">
            <div className="flex items-center gap-2 pb-3 border-b border-border mb-3">
              <Activity className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">Thống kê chi tiết theo loại biên bản</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="text-muted-foreground border-b border-border">
                  <tr>
                    <th className="text-left py-2 px-3">Loại biên bản</th>
                    <th className="text-center py-2 px-2">Tổng</th>
                    <th className="text-center py-2 px-2">Hoàn tất</th>
                    <th className="text-center py-2 px-2">Đang ký</th>
                    <th className="text-center py-2 px-2">Từ chối</th>
                    <th className="text-center py-2 px-2">Quá hạn</th>
                    <th className="text-center py-2 px-2">TG xử lý TB</th>
                    <th className="text-right py-2 px-2">Tỷ lệ HT</th>
                  </tr>
                </thead>
                <tbody>
                  {(Object.entries(DOC_TYPE_LABELS) as [import('./SigningWorkflowTypes').DocumentRecordType, string][]).map(([type, label]) => {
                    const typeDocs = docs.filter(d => d.docType === type);
                    if (typeDocs.length === 0) return null;
                    const done = typeDocs.filter(d => d.status === 'completed').length;
                    const inProg = typeDocs.filter(d => d.status === 'in_progress' || d.status === 'pending').length;
                    const rej = typeDocs.filter(d => d.status === 'rejected').length;
                    const overdue = typeDocs.filter(d => {
                      const days = daysUntilDeadline(d.deadline);
                      return days < 0 && d.status !== 'completed' && d.status !== 'rejected';
                    }).length;
                    const pct = typeDocs.length > 0 ? Math.round((done / typeDocs.length) * 100) : 0;
                    const typeCompleted = typeDocs.filter(d => d.status === 'completed' && d.completedAt);
                    const typeAvgDays = typeCompleted.length > 0
                      ? Math.round((typeCompleted.reduce((sum, d) => {
                          const start = new Date(d.createdAt).getTime();
                          const end = new Date(d.completedAt!).getTime();
                          return sum + (end - start) / (1000 * 60 * 60 * 24);
                        }, 0) / typeCompleted.length) * 10) / 10
                      : 0;
                    return (
                      <tr key={type} className="border-b border-border/60 hover:bg-muted/20">
                        <td className="py-2 px-3">
                          <span className={`px-1.5 py-0.5 rounded border text-[10px] ${DOC_TYPE_COLORS[type]}`}>{label}</span>
                        </td>
                        <td className="py-2 px-2 text-center text-foreground font-medium">{typeDocs.length}</td>
                        <td className="py-2 px-2 text-center text-green-600">{done}</td>
                        <td className="py-2 px-2 text-center text-yellow-600">{inProg}</td>
                        <td className="py-2 px-2 text-center text-red-600">{rej}</td>
                        <td className="py-2 px-2 text-center text-red-500">{overdue}</td>
                        <td className="py-2 px-2 text-center text-blue-600">{typeAvgDays > 0 ? `${typeAvgDays}d` : '—'}</td>
                        <td className="py-2 px-2 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <div className="w-14 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div className="h-1.5 bg-green-500 rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-muted-foreground">{pct}%</span>
                          </div>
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

      {/* ── Create Form Modal (simplified) ── */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-primary" />
                <h3>Tạo biên bản sự việc mới</h3>
              </div>
              <button onClick={() => setShowCreateForm(false)} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-muted">
                <XCircle className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Loại biên bản *</label>
                <select className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary">
                  {Object.entries(DOC_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Tiêu đề biên bản *</label>
                <input className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary" placeholder="Nhập tiêu đề..." />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Thời gian xảy ra *</label>
                  <input type="datetime-local" className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Hạn hoàn tất ký *</label>
                  <input type="date" className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Liên kết sự cố</label>
                <select className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary">
                  <option value="">-- Không liên kết --</option>
                  <option>INC-2026-001 – Công nhân bị kẹp tay</option>
                  <option>INC-2026-002 – Sự cố điện</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Quy trình ký</label>
                <div className="flex gap-3">
                  {[{ v: 'sequential', l: 'Tuần tự' }, { v: 'parallel', l: 'Song song' }].map(o => (
                    <label key={o.v} className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="workflow" value={o.v} defaultChecked={o.v === 'sequential'} />
                      <span className="text-sm">{o.l}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <Button className="flex-1">Tạo & Gửi ký</Button>
                <Button variant="outline" className="flex-1" onClick={() => setShowCreateForm(false)}>Hủy</Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* ── Detail Modal ── */}
      {selectedDoc && (
        <SigningWorkflowDetail
          doc={selectedDoc}
          onClose={() => setSelectedDoc(null)}
          onSign={(docId, signerId, comment, method) => {
            console.log('Signed', docId, signerId, comment, method);
            setSelectedDoc(null);
          }}
        />
      )}
    </div>
  );
}
