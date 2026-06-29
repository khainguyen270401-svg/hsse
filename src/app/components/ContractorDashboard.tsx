// ─── Contractor HSSE Management Dashboard ────────────────────────────────────
import { useState, useMemo } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import {
  Building2, Search, Plus, Eye, Filter, Download, AlertTriangle,
  CheckCircle2, XCircle, Clock, Ban, Shield, TriangleAlert, Star,
  FileText, Users, ChevronDown, ChevronRight, RefreshCw, CalendarClock,
  Percent, Clipboard, BadgeCheck,
} from 'lucide-react';
import {
  SAMPLE_CONTRACTORS, Contractor,
  CONTRACTOR_STATUS_LABELS, CONTRACTOR_STATUS_COLORS,
  HSSE_RATING_LABELS, HSSE_RATING_COLORS, HSSE_RATING_BG,
  DOC_STATUS_COLORS,
} from './ContractorTypes';
import { ContractorDetailView } from './ContractorDetailView';
import { ContractorRegistrationForm } from './ContractorRegistrationForm';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const TODAY_MS = new Date('2026-05-12').getTime();
function daysUntil(d: string) {
  return Math.floor((new Date(d).getTime() - TODAY_MS) / 86400000);
}
function fmtDate(d?: string) {
  if (!d || d === '—') return '—';
  return new Date(d).toLocaleDateString('vi-VN');
}

function StatCard({
  icon: Icon, label, value, sub, color, urgent, onClick,
}: {
  icon: React.ElementType; label: string; value: string | number;
  sub?: string; color: string; urgent?: boolean; onClick?: () => void;
}) {
  return (
    <Card className={`p-4 cursor-pointer hover:shadow-md transition-shadow ${urgent ? 'border-red-300' : ''}`} onClick={onClick}>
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

function RatingBadge({ rating }: { rating: import('./ContractorTypes').HSSERating }) {
  return (
    <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded border text-xs ${HSSE_RATING_COLORS[rating]}`}>
      <Star className="w-3 h-3" />{rating}
    </span>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function ContractorDashboard() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');
  const [fieldFilter, setFieldFilter] = useState('');
  const [selectedContractor, setSelectedContractor] = useState<Contractor | null>(null);
  const [activeView, setActiveView] = useState<'list' | 'blacklist' | 'expiring' | 'report'>('list');
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);
  const [contractors, setContractors] = useState<Contractor[]>(SAMPLE_CONTRACTORS);

  const handleAddContractor = (newContractor: Partial<Contractor>) => {
    const completeContractor = newContractor as Contractor;
    setContractors(prev => [completeContractor, ...prev]);
    setShowRegistrationForm(false);
    setActiveView('list');
    setStatusFilter('pending_review');
  };

  // ── Stats ──────────────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const approved = contractors.filter(c => c.status === 'approved').length;
    const conditional = contractors.filter(c => c.status === 'conditional').length;
    const suspended = contractors.filter(c => c.status === 'suspended').length;
    const blacklisted = contractors.filter(c => c.status === 'blacklisted').length;
    const pendingReview = contractors.filter(c => c.status === 'pending_review').length;

    // Docs expiring within 60 days
    let expiringDocs = 0;
    contractors.forEach(c => {
      c.legalDocs.forEach(d => {
        if (d.expiryDate && d.status === 'expiring_soon') expiringDocs++;
        if (d.status === 'expired') expiringDocs++;
      });
    });

    // Expiring next review
    const reviewDue = contractors.filter(c => {
      if (!c.nextReviewDate || c.nextReviewDate === '—') return false;
      return daysUntil(c.nextReviewDate) <= 90;
    }).length;

    return { approved, conditional, suspended, blacklisted, pendingReview, expiringDocs, reviewDue };
  }, [contractors]);

  // ── All work fields ────────────────────────────────────────────────────────
  const allFields = useMemo(() => {
    const set = new Set<string>();
    contractors.forEach(c => c.workFields.forEach(f => set.add(f)));
    return Array.from(set).sort();
  }, [contractors]);

  // ── Filtered ──────────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return contractors.filter(c => {
      if (activeView === 'blacklist') return c.status === 'blacklisted' || c.status === 'suspended';
      if (activeView === 'expiring') {
        return c.legalDocs.some(d => d.status === 'expiring_soon' || d.status === 'expired');
      }
      if (search) {
        const q = search.toLowerCase();
        if (!c.companyName.toLowerCase().includes(q) && !c.contractorCode.toLowerCase().includes(q) && !c.shortName.toLowerCase().includes(q)) return false;
      }
      if (statusFilter && c.status !== statusFilter) return false;
      if (ratingFilter && c.hsseRating !== ratingFilter) return false;
      if (fieldFilter && !c.workFields.includes(fieldFilter)) return false;
      return true;
    });
  }, [contractors, search, statusFilter, ratingFilter, fieldFilter, activeView]);

  // ── Expiring contractors ───────────────────────────────────────────────────
  const expiringContractors = useMemo(() => {
    return contractors.filter(c =>
      c.legalDocs.some(d => d.status === 'expiring_soon' || d.status === 'expired')
    );
  }, [contractors]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="flex items-center gap-2">
            <Building2 className="w-6 h-6 text-primary" />
            Quản lý Năng lực Nhà thầu HSSE
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Tiền đánh giá · Hồ sơ HSSE · Xếp hạng & Phê duyệt · Danh sách cấm thi công
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2 text-sm"><Download className="w-4 h-4" />Xuất báo cáo</Button>
          <Button className="gap-2 text-sm" onClick={() => setShowRegistrationForm(true)}>
            <Plus className="w-4 h-4" />Đăng ký nhà thầu mới
          </Button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <StatCard icon={Building2} label="Tổng nhà thầu" value={contractors.length} sub="đã đăng ký" color="bg-primary/10 text-primary" onClick={() => { setActiveView('list'); setStatusFilter(''); }} />
        <StatCard icon={CheckCircle2} label="Được duyệt" value={stats.approved} color="bg-green-100 text-green-600" onClick={() => { setActiveView('list'); setStatusFilter('approved'); }} />
        <StatCard icon={Clock} label="Có điều kiện" value={stats.conditional} color="bg-yellow-100 text-yellow-600" onClick={() => { setActiveView('list'); setStatusFilter('conditional'); }} />
        <StatCard icon={AlertTriangle} label="Tạm đình chỉ" value={stats.suspended} color="bg-orange-100 text-orange-600" urgent={stats.suspended > 0} onClick={() => setActiveView('blacklist')} />
        <StatCard icon={Ban} label="Cấm thi công" value={stats.blacklisted} color="bg-red-100 text-red-600" urgent={stats.blacklisted > 0} onClick={() => setActiveView('blacklist')} />
        <StatCard icon={CalendarClock} label="Chờ xét duyệt" value={stats.pendingReview} color="bg-blue-100 text-blue-600" onClick={() => { setActiveView('list'); setStatusFilter('pending_review'); }} />
        <StatCard icon={TriangleAlert} label="Hồ sơ hết hạn" value={stats.expiringDocs} color="bg-rose-100 text-rose-600" urgent={stats.expiringDocs > 0} onClick={() => setActiveView('expiring')} />
      </div>

      {/* Alert banners */}
      {(stats.blacklisted > 0 || stats.expiringDocs > 0 || stats.suspended > 0) && (
        <div className="space-y-2">
          {stats.blacklisted > 0 && (
            <div className="p-3 rounded-xl border border-red-300 bg-red-50 flex items-start gap-3">
              <Ban className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-red-700">
                <strong>{stats.blacklisted} nhà thầu bị cấm thi công</strong> — Không được ký kết hợp đồng mới dưới mọi hình thức.
                {contractors.filter(c => c.status === 'blacklisted').map(c => (
                  <span key={c.id} className="ml-1 px-1.5 py-0.5 rounded bg-red-200 text-red-800">{c.shortName}</span>
                ))}
              </div>
            </div>
          )}
          {stats.suspended > 0 && (
            <div className="p-3 rounded-xl border border-orange-300 bg-orange-50 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-orange-700">
                <strong>{stats.suspended} nhà thầu đang bị đình chỉ</strong> — Cần hoàn thành cải thiện theo yêu cầu trước khi nhận hợp đồng mới.
              </p>
            </div>
          )}
          {stats.expiringDocs > 0 && (
            <div className="p-3 rounded-xl border border-yellow-300 bg-yellow-50 flex items-start gap-3">
              <TriangleAlert className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-yellow-700">
                <strong>{stats.expiringDocs} hồ sơ/chứng chỉ sắp hết hạn hoặc đã hết hạn</strong> — Yêu cầu nhà thầu cập nhật và nộp trước khi thi công.
              </p>
            </div>
          )}
        </div>
      )}

      {/* View tabs */}
      <div className="flex gap-0.5 border-b border-border overflow-x-auto">
        {[
          { key: 'list', label: 'Danh sách Nhà thầu', icon: Building2 },
          { key: 'blacklist', label: `Đình chỉ / Cấm (${stats.suspended + stats.blacklisted})`, icon: Ban },
          { key: 'expiring', label: `Hồ sơ hết hạn (${expiringContractors.length})`, icon: CalendarClock },
          { key: 'report', label: 'Báo cáo Đánh giá', icon: Clipboard },
        ].map(v => (
          <button key={v.key} onClick={() => setActiveView(v.key as typeof activeView)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-xs border-b-2 flex-shrink-0 transition-colors ${activeView === v.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            <v.icon className="w-3.5 h-3.5" />{v.label}
          </button>
        ))}
      </div>

      {/* ════════════ LIST VIEW ════════════ */}
      {(activeView === 'list') && (
        <>
          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-44">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                className="w-full pl-9 pr-3 py-2 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Tên / mã nhà thầu..."
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary">
              <option value="">Tất cả trạng thái</option>
              {Object.entries(CONTRACTOR_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select value={ratingFilter} onChange={e => setRatingFilter(e.target.value)}
              className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary">
              <option value="">Tất cả xếp hạng</option>
              {(['A', 'B', 'C', 'D', 'F'] as const).map(r => (
                <option key={r} value={r}>{HSSE_RATING_LABELS[r]}</option>
              ))}
            </select>
            <select value={fieldFilter} onChange={e => setFieldFilter(e.target.value)}
              className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary max-w-52">
              <option value="">Tất cả lĩnh vực</option>
              {allFields.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>

          {/* Contractor Table */}
          <Card className="p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/20">
                  <tr className="text-muted-foreground text-xs">
                    <th className="text-left py-3 px-4">Nhà thầu</th>
                    <th className="text-left py-3 px-3">Lĩnh vực</th>
                    <th className="text-center py-3 px-3">Xếp hạng HSSE</th>
                    <th className="text-center py-3 px-3">Điểm</th>
                    <th className="text-center py-3 px-3">Trạng thái</th>
                    <th className="text-center py-3 px-3">Hồ sơ PL</th>
                    <th className="text-center py-3 px-3">Hợp đồng</th>
                    <th className="text-right py-3 px-3">Đánh giá tiếp</th>
                    <th className="py-3 px-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-muted-foreground text-sm">
                        <Building2 className="w-12 h-12 mx-auto mb-3 opacity-20" />
                        <p>Không tìm thấy nhà thầu phù hợp</p>
                      </td>
                    </tr>
                  ) : filtered.map(c => {
                    const expiredDocs = c.legalDocs.filter(d => d.status === 'expired').length;
                    const expiringSoon = c.legalDocs.filter(d => d.status === 'expiring_soon').length;
                    const activeContracts = c.contracts.filter(ct => ct.status === 'active').length;
                    const nextReviewDays = c.nextReviewDate && c.nextReviewDate !== '—' ? daysUntil(c.nextReviewDate) : null;

                    return (
                      <tr key={c.id}
                        className={`border-b border-border/60 hover:bg-muted/10 cursor-pointer transition-colors ${c.status === 'blacklisted' ? 'bg-red-50/30' : c.status === 'suspended' ? 'bg-orange-50/30' : ''}`}
                        onClick={() => setSelectedContractor(c)}>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm flex-shrink-0 border-2 ${HSSE_RATING_COLORS[c.hsseRating]}`}>
                              {c.hsseRating}
                            </div>
                            <div>
                              <p className="text-sm text-foreground">{c.companyName}</p>
                              <p className="text-xs text-muted-foreground">{c.contractorCode} · {c.province}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-xs text-muted-foreground max-w-[160px]">
                          <div className="flex flex-wrap gap-0.5">
                            {c.workFields.slice(0, 2).map(f => (
                              <span key={f} className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground text-[10px]">{f}</span>
                            ))}
                            {c.workFields.length > 2 && <span className="text-[10px] text-muted-foreground">+{c.workFields.length - 2}</span>}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <div className="flex flex-col items-center gap-1">
                            <RatingBadge rating={c.hsseRating} />
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                              <div className={`h-2 rounded-full ${HSSE_RATING_BG[c.hsseRating]}`} style={{ width: `${c.hsseScore}%` }} />
                            </div>
                            <span className="text-xs text-foreground">{c.hsseScore}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className={`px-2 py-0.5 rounded border text-xs ${CONTRACTOR_STATUS_COLORS[c.status]}`}>
                            {CONTRACTOR_STATUS_LABELS[c.status]}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          {expiredDocs > 0 ? (
                            <span className="text-xs flex items-center justify-center gap-0.5 text-red-600">
                              <XCircle className="w-3.5 h-3.5" />{expiredDocs} hết hạn
                            </span>
                          ) : expiringSoon > 0 ? (
                            <span className="text-xs flex items-center justify-center gap-0.5 text-yellow-600">
                              <AlertTriangle className="w-3.5 h-3.5" />{expiringSoon} sắp HH
                            </span>
                          ) : (
                            <span className="text-xs flex items-center justify-center gap-0.5 text-green-600">
                              <CheckCircle2 className="w-3.5 h-3.5" />{c.legalDocs.length} hợp lệ
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-center">
                          {activeContracts > 0 ? (
                            <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-700 text-xs">{activeContracts} đang TH</span>
                          ) : (
                            <span className="text-xs text-muted-foreground">{c.contracts.length} tổng</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right text-xs">
                          {nextReviewDays !== null ? (
                            <span className={`${nextReviewDays < 0 ? 'text-red-600' : nextReviewDays < 90 ? 'text-yellow-600' : 'text-muted-foreground'}`}>
                              {nextReviewDays < 0 ? `Quá ${Math.abs(nextReviewDays)}d` : `${nextReviewDays}d nữa`}
                            </span>
                          ) : <span className="text-muted-foreground">—</span>}
                        </td>
                        <td className="py-3 px-3">
                          <Button variant="ghost" size="sm" className="gap-1 h-8 text-xs"
                            onClick={e => { e.stopPropagation(); setSelectedContractor(c); }}>
                            <Eye className="w-3.5 h-3.5" />Xem
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-2 border-t border-border flex items-center justify-between">
              <p className="text-xs text-muted-foreground">Hiển thị {filtered.length} / {contractors.length} nhà thầu</p>
            </div>
          </Card>
        </>
      )}

      {/* ════════════ BLACKLIST VIEW ════════════ */}
      {activeView === 'blacklist' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-red-300 bg-red-50 flex items-start gap-3">
            <Ban className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-red-700 space-y-1">
              <p><strong>Danh sách nhà thầu bị đình chỉ / cấm thi công</strong></p>
              <p className="text-xs">Không được phép ký kết hoặc gia hạn bất kỳ hợp đồng nào với các nhà thầu dưới đây. Mọi yêu cầu ngoại lệ phải được GĐ phê duyệt bằng văn bản.</p>
            </div>
          </div>
          {filtered.map(c => (
            <Card key={c.id} className={`p-5 ${c.status === 'blacklisted' ? 'border-red-300 bg-red-50/30' : 'border-orange-300 bg-orange-50/30'}`}>
              <div className="flex items-start gap-4 flex-wrap">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 border-2 text-sm ${HSSE_RATING_COLORS[c.hsseRating]}`}>
                  {c.hsseRating}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-sm text-foreground">{c.companyName}</span>
                    <span className="font-mono text-xs text-muted-foreground">{c.contractorCode}</span>
                    <span className={`px-2 py-0.5 rounded border text-xs ${CONTRACTOR_STATUS_COLORS[c.status]}`}>
                      {CONTRACTOR_STATUS_LABELS[c.status]}
                    </span>
                  </div>
                  {c.suspensionReason && (
                    <div className="p-2.5 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700 mb-2">
                      <strong>Lý do:</strong> {c.suspensionReason}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span>Điểm HSSE: <strong className="text-red-600">{c.hsseScore}/100</strong></span>
                    <span>Sự cố: <strong className="text-red-600">{c.incidents.filter(i => i.severity === 'critical' || i.severity === 'major').length} nghiêm trọng</strong></span>
                    <span>Đánh giá cuối: {fmtDate(c.lastReviewDate)}</span>
                  </div>
                </div>
                <Button size="sm" variant="outline" className="gap-1 h-8 text-xs flex-shrink-0" onClick={() => setSelectedContractor(c)}>
                  <Eye className="w-3.5 h-3.5" />Xem hồ sơ
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* ════════════ EXPIRING DOCS VIEW ════════════ */}
      {activeView === 'expiring' && (
        <div className="space-y-4">
          <div className="p-3 rounded-xl border border-yellow-300 bg-yellow-50 flex items-center gap-2 text-xs text-yellow-700">
            <CalendarClock className="w-4 h-4 flex-shrink-0" />
            Danh sách nhà thầu có hồ sơ/chứng chỉ sắp hết hạn hoặc đã hết hạn. Cần yêu cầu nhà thầu cập nhật và nộp bổ sung.
          </div>
          {expiringContractors.map(c => {
            const problemDocs = c.legalDocs.filter(d => d.status === 'expiring_soon' || d.status === 'expired');
            return (
              <Card key={c.id} className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 text-sm flex-shrink-0 ${HSSE_RATING_COLORS[c.hsseRating]}`}>
                    {c.hsseRating}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-foreground">{c.companyName}</span>
                      <span className={`px-1.5 py-0.5 rounded border text-xs ${CONTRACTOR_STATUS_COLORS[c.status]}`}>{CONTRACTOR_STATUS_LABELS[c.status]}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{c.contractorCode} · {c.province}</p>
                  </div>
                  <Button size="sm" variant="outline" className="h-8 text-xs gap-1" onClick={() => setSelectedContractor(c)}>
                    <Eye className="w-3.5 h-3.5" />Xem
                  </Button>
                </div>
                <div className="space-y-1.5">
                  {problemDocs.map(doc => (
                    <div key={doc.id} className={`flex items-center gap-2 p-2 rounded-lg border text-xs ${DOC_STATUS_COLORS[doc.status]}`}>
                      {doc.status === 'expired' ? <XCircle className="w-3.5 h-3.5 flex-shrink-0" /> : <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />}
                      <span className="flex-1">{doc.docName}</span>
                      {doc.expiryDate && <span className="flex-shrink-0">HH: {fmtDate(doc.expiryDate)}</span>}
                      <span className="px-1.5 py-0.5 rounded text-[10px] bg-white/50">
                        {doc.status === 'expired' ? 'Đã hết hạn' : 'Sắp hết hạn'}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* ════════════ REPORT VIEW ════════════ */}
      {activeView === 'report' && (
        <div className="space-y-5">
          {/* Rating distribution */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Card className="p-5">
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-border">
                <Star className="w-4 h-4 text-primary" /><span className="text-sm">Phân bổ xếp hạng HSSE</span>
              </div>
              <div className="space-y-3">
                {(['A', 'B', 'C', 'D', 'F'] as const).map(r => {
                  const cnt = contractors.filter(c => c.hsseRating === r).length;
                  const pct = Math.round(cnt / contractors.length * 100);
                  return (
                    <div key={r}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className={`px-2 py-0.5 rounded border ${HSSE_RATING_COLORS[r]}`}>{HSSE_RATING_LABELS[r]}</span>
                        <span className="text-muted-foreground">{cnt} nhà thầu ({pct}%)</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div className={`h-2 rounded-full ${HSSE_RATING_BG[r]}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-border">
                <Shield className="w-4 h-4 text-primary" /><span className="text-sm">Phân bổ trạng thái phê duyệt</span>
              </div>
              <div className="space-y-2">
                {Object.entries(CONTRACTOR_STATUS_LABELS).map(([k, v]) => {
                  const cnt = contractors.filter(c => c.status === k).length;
                  return cnt > 0 ? (
                    <div key={k} className="flex items-center justify-between py-1.5 border-b border-border/50 last:border-0">
                      <span className={`px-2 py-0.5 rounded border text-xs ${CONTRACTOR_STATUS_COLORS[k as import('./ContractorTypes').ContractorStatus]}`}>{v}</span>
                      <span className="text-sm text-foreground">{cnt} nhà thầu</span>
                    </div>
                  ) : null;
                })}
              </div>
            </Card>
          </div>

          {/* Summary table */}
          <Card className="p-5">
            <div className="flex items-center justify-between pb-2 border-b border-border mb-3">
              <div className="flex items-center gap-2"><Clipboard className="w-4 h-4 text-primary" /><span className="text-sm">Bảng tổng hợp đánh giá HSSE nhà thầu</span></div>
              <Button variant="outline" size="sm" className="h-7 text-xs gap-1"><Download className="w-3 h-3" />Xuất Excel</Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="border-b border-border text-muted-foreground">
                  <tr>
                    <th className="text-left py-2 px-2">Nhà thầu</th>
                    <th className="text-center py-2 px-2">Xếp hạng</th>
                    <th className="text-center py-2 px-2">Điểm</th>
                    <th className="text-center py-2 px-2">LTIFR</th>
                    <th className="text-center py-2 px-2">Sự cố</th>
                    <th className="text-center py-2 px-2">Hồ sơ PL</th>
                    <th className="text-center py-2 px-2">Trạng thái</th>
                    <th className="text-right py-2 px-2">Tái đánh giá</th>
                  </tr>
                </thead>
                <tbody>
                  {contractors.map(c => {
                    const expiredDocs = c.legalDocs.filter(d => d.status === 'expired').length;
                    return (
                      <tr key={c.id} className="border-b border-border/60 hover:bg-muted/10 cursor-pointer" onClick={() => setSelectedContractor(c)}>
                        <td className="py-2 px-2">
                          <p className="text-foreground">{c.shortName}</p>
                          <p className="text-muted-foreground font-mono text-[10px]">{c.contractorCode}</p>
                        </td>
                        <td className="py-2 px-2 text-center"><RatingBadge rating={c.hsseRating} /></td>
                        <td className="py-2 px-2 text-center">
                          <span className={`${c.hsseScore >= 70 ? 'text-green-600' : c.hsseScore >= 55 ? 'text-yellow-600' : 'text-red-600'}`}>{c.hsseScore}/100</span>
                        </td>
                        <td className="py-2 px-2 text-center text-muted-foreground">
                          {c.hsseProfile.ltifr !== undefined ? (
                            <span className={c.hsseProfile.ltifr > 1 ? 'text-red-600' : c.hsseProfile.ltifr > 0.5 ? 'text-yellow-600' : 'text-green-600'}>
                              {c.hsseProfile.ltifr.toFixed(2)}
                            </span>
                          ) : '—'}
                        </td>
                        <td className="py-2 px-2 text-center">
                          {c.incidents.length > 0 ? (
                            <span className={c.incidents.some(i => i.severity === 'critical') ? 'text-red-600' : 'text-orange-600'}>
                              {c.incidents.length}
                            </span>
                          ) : <span className="text-green-600">0</span>}
                        </td>
                        <td className="py-2 px-2 text-center">
                          {expiredDocs > 0
                            ? <span className="text-red-600">{expiredDocs} hết hạn</span>
                            : <span className="text-green-600">Hợp lệ</span>}
                        </td>
                        <td className="py-2 px-2 text-center">
                          <span className={`px-1.5 py-0.5 rounded border text-[10px] ${CONTRACTOR_STATUS_COLORS[c.status]}`}>{CONTRACTOR_STATUS_LABELS[c.status]}</span>
                        </td>
                        <td className="py-2 px-2 text-right text-muted-foreground">
                          {c.nextReviewDate && c.nextReviewDate !== '—' ? fmtDate(c.nextReviewDate) : '—'}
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

      {/* Detail view modal */}
      {selectedContractor && (
        <ContractorDetailView contractor={selectedContractor} onClose={() => setSelectedContractor(null)} />
      )}

      {/* Registration form modal */}
      {showRegistrationForm && (
        <ContractorRegistrationForm
          onClose={() => setShowRegistrationForm(false)}
          onSubmit={handleAddContractor}
        />
      )}
    </div>
  );
}
