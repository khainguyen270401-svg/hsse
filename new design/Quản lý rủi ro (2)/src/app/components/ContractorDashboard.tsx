// ─── Contractor HSSE Management Dashboard ────────────────────────────────────
import { useState, useMemo } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import {
  Building2, Search, Plus, Eye, Filter, Download, AlertTriangle,
  CheckCircle2, XCircle, Clock, Ban, Shield, TriangleAlert, Star,
  FileText, Users, ChevronDown, ChevronRight, RefreshCw, CalendarClock,
  Percent, Clipboard, BadgeCheck,
  Link2, GraduationCap, ClipboardCheck, FileCheck2, Database,
  ArrowRight, Info, Network, ShieldCheck, TrendingUp,
} from 'lucide-react';
import {
  SAMPLE_CONTRACTORS, Contractor,
  CONTRACTOR_STATUS_LABELS, CONTRACTOR_STATUS_COLORS,
  HSSE_RATING_LABELS, HSSE_RATING_COLORS, HSSE_RATING_BG,
  DOC_STATUS_COLORS,
  INCIDENT_SEVERITY_LABELS, INCIDENT_SEVERITY_COLORS,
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
  const [activeView, setActiveView] = useState<'list' | 'blacklist' | 'expiring' | 'report' | 'integration' | 'crossdata'>('list');
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);
  const [expandedCtId, setExpandedCtId] = useState<string | null>(null);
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
          { key: 'integration', label: 'Liên kết Phân hệ', icon: Network },
          { key: 'crossdata', label: 'Dữ liệu Thực tế', icon: Database },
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

      {/* ════════════ INTEGRATION VIEW ════════════ */}
      {activeView === 'integration' && (() => {
        const totalPersonnel = contractors.reduce((s, c) => s + c.hsseProfile.totalWorkers, 0);
        const totalIncidents = contractors.reduce((s, c) => s + c.incidents.length, 0);
        const totalExpiredDocs = contractors.reduce((s, c) => s + c.legalDocs.filter(d => d.status === 'expired').length, 0);

        const integrationModules = [
          {
            id: 'permit',
            icon: FileCheck2,
            name: 'Giấy phép làm việc (GPLV)',
            color: 'bg-blue-100 text-blue-600',
            borderColor: 'border-blue-200',
            status: 'active',
            description: 'Khi lập GPLV cho nhà thầu, hệ thống tự động truy xuất thông tin công ty, nhân sự tham gia, hồ sơ an toàn và trạng thái đủ điều kiện. Nhà thầu hoặc nhân sự thiếu hồ sơ, hết hạn chứng chỉ hoặc có vi phạm nghiêm trọng sẽ bị cảnh báo hoặc không được phép phê duyệt GPLV.',
            metrics: [
              { label: 'GPLV đang hiệu lực', value: '12', color: 'text-green-600' },
              { label: 'Kiểm tra tự động (tháng này)', value: '47', color: 'text-blue-600' },
              { label: 'Bị chặn do thiếu điều kiện', value: '3', color: 'text-red-600' },
            ],
            dataOut: ['Thông tin nhà thầu & nhân sự', 'Trạng thái hồ sơ pháp lý', 'Chứng chỉ đào tạo', 'Lịch sử vi phạm & cảnh báo'],
            alerts: [
              { text: '2 GPLV bị chặn do chứng chỉ an toàn hết hạn (NT Hoàng Long)', level: 'red' },
              { text: '1 GPLV cảnh báo thiếu đào tạo LOTO cho nhân sự nhà thầu điện', level: 'yellow' },
              { text: '3 nhà thầu có GPLV cần gia hạn trong 7 ngày tới', level: 'yellow' },
            ],
          },
          {
            id: 'incident',
            icon: ShieldCheck,
            name: 'Quản lý Sự cố & Tai nạn lao động',
            color: 'bg-red-100 text-red-600',
            borderColor: 'border-red-200',
            status: 'active',
            description: 'Các sự cố, tai nạn lao động và near-miss phát sinh được gắn trực tiếp với nhà thầu, nhân sự và GPLV liên quan. Kết quả điều tra, mức độ nghiêm trọng, biện pháp CAPA và tình trạng vi phạm được ghi ngược về hồ sơ nhà thầu để làm cơ sở xếp hạng HSSE.',
            metrics: [
              { label: 'Sự cố liên quan NT (2026 YTD)', value: String(totalIncidents), color: totalIncidents > 0 ? 'text-orange-600' : 'text-green-600' },
              { label: 'CAPA từ sự cố nhà thầu', value: '5', color: 'text-blue-600' },
              { label: 'Vi phạm ghi nhận (quý này)', value: '8', color: 'text-red-600' },
            ],
            dataOut: ['Nhà thầu & nhân sự liên quan', 'Mức độ & loại sự cố', 'CAPA đã giao', 'Tình trạng khắc phục'],
            dataIn: ['Cập nhật vi phạm vào hồ sơ NT', 'Trừ điểm HSSE theo mức độ sự cố', 'Lịch sử sự cố làm cơ sở tái đánh giá'],
            alerts: [
              { text: 'INC-2026-04-001 (Nghiêm trọng) đã được gắn với NT Hoàng Long → -10 điểm HSSE', level: 'red' },
              { text: 'INC-2026-04-003 (Rất nghiêm trọng) liên quan khu vực hóa chất → CAPA đang xử lý', level: 'orange' },
              { text: '3 CAPA từ sự cố nhà thầu quá hạn – cần đôn đốc', level: 'yellow' },
            ],
          },
          {
            id: 'inspection',
            icon: ClipboardCheck,
            name: 'Kiểm tra ATVSLĐ hiện trường',
            color: 'bg-orange-100 text-orange-600',
            borderColor: 'border-orange-200',
            status: 'active',
            description: 'Các phát hiện tại hiện trường liên quan đến nhà thầu (vi phạm PPE, thiếu hồ sơ, làm việc sai biện pháp, không tuân thủ GPLV) được liên kết với hồ sơ nhà thầu. Phát hiện có thể tạo CAPA và là dữ liệu đánh giá tuân thủ HSSE theo thời gian, khu vực và loại công việc.',
            metrics: [
              { label: 'Phát hiện liên quan NT (quý này)', value: '18', color: 'text-orange-600' },
              { label: 'CAPA còn mở từ kiểm tra', value: '8', color: 'text-red-600' },
              { label: 'Tỷ lệ khắc phục đúng hạn', value: '67%', color: 'text-yellow-600' },
            ],
            dataOut: ['Lịch sử vi phạm theo nhà thầu', 'Loại vi phạm phổ biến', 'Tần suất vi phạm theo khu vực'],
            alerts: [
              { text: 'Vi phạm PPE (7 lần) — nhiều nhất Q1/2026: NT Sạch Việt (3), NT Hoàng Long (4)', level: 'orange' },
              { text: '5 phát hiện thiếu hồ sơ GPLV trên công trường — liên kết tự động vào hồ sơ NT', level: 'yellow' },
              { text: '3 trường hợp làm việc không có biện pháp an toàn → điều tra và CAPA', level: 'red' },
            ],
          },
          {
            id: 'training',
            icon: GraduationCap,
            name: 'Đào tạo an toàn & Chứng chỉ HSSE',
            color: 'bg-green-100 text-green-600',
            borderColor: 'border-green-200',
            status: 'active',
            description: 'Hệ thống quản lý ma trận đào tạo bắt buộc cho nhân sự nhà thầu theo loại công việc, vị trí và yêu cầu pháp luật/nội bộ. Kết quả đào tạo, trạng thái chứng nhận được liên kết với hồ sơ nhân sự để kiểm tra điều kiện tham gia công việc và cảnh báo gia hạn.',
            metrics: [
              { label: 'Nhân sự NT yêu cầu đào tạo', value: String(totalPersonnel), color: 'text-foreground' },
              { label: 'Tỷ lệ hoàn thành đào tạo', value: '72%', color: 'text-yellow-600' },
              { label: 'Chứng chỉ hết hạn / thiếu', value: String(totalExpiredDocs + 8), color: 'text-red-600' },
            ],
            dataOut: ['Ma trận đào tạo nhân sự NT', 'Trạng thái chứng chỉ', 'Danh sách bị chặn chưa đủ đào tạo'],
            dataIn: ['Cập nhật trạng thái đào tạo về hồ sơ NT', 'Tính điểm thành phần trong HSSE Score'],
            alerts: [
              { text: '6 nhân sự nhà thầu chưa hoàn thành đào tạo bắt buộc — không được cấp GPLV', level: 'red' },
              { text: '8 chứng chỉ an toàn của nhân sự NT hết hạn — cần gia hạn trước 01/07/2026', level: 'yellow' },
              { text: '12 nhân sự cần tái đào tạo trong 30 ngày tới (PCCC, làm việc trên cao)', level: 'yellow' },
            ],
          },
        ];

        const scoringCriteria = [
          { label: 'Hồ sơ pháp lý & Tài liệu HSSE', weight: 20, source: 'Hồ sơ nhà thầu', icon: FileText, color: 'bg-blue-500', avgScore: 78 },
          { label: 'Đào tạo & Chứng chỉ nhân sự', weight: 25, source: 'Phân hệ Đào tạo', icon: GraduationCap, color: 'bg-green-500', avgScore: 72 },
          { label: 'Kiểm tra hiện trường ATVSLĐ', weight: 25, source: 'Phân hệ Kiểm tra', icon: ClipboardCheck, color: 'bg-orange-500', avgScore: 65 },
          { label: 'Sự cố & Thực hiện CAPA', weight: 20, source: 'Phân hệ Sự cố', icon: ShieldCheck, color: 'bg-red-500', avgScore: 80 },
          { label: 'Tuân thủ Giấy phép làm việc', weight: 10, source: 'Phân hệ GPLV', icon: FileCheck2, color: 'bg-purple-500', avgScore: 88 },
        ];

        return (
          <div className="space-y-5">
            {/* ACS Sync bar */}
            <div className="flex items-center gap-4 p-4 rounded-xl border border-border bg-muted/20">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-primary/10 text-primary flex-shrink-0">
                <Database className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm text-foreground">Đồng bộ từ ACS (Access Control System)</span>
                  <span className="px-2 py-0.5 rounded text-xs bg-green-100 text-green-700 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" />Đang hoạt động</span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Dữ liệu nhà thầu, nhân sự và thẻ kiểm soát ra vào được đồng bộ từ hệ thống ACS —
                  Lần cuối: <strong>28/05/2026 08:15</strong> · Nhân sự đồng bộ: <strong>{totalPersonnel}</strong> · Thẻ ra vào đang hoạt động: <strong>38</strong> · Thẻ bị chặn: <strong>4</strong>
                </p>
              </div>
              <Button variant="outline" size="sm" className="gap-1 text-xs flex-shrink-0 h-8">
                <RefreshCw className="w-3 h-3" /> Đồng bộ ngay
              </Button>
            </div>

            {/* Overview diagram */}
            <Card className="p-5">
              <h4 className="text-sm text-foreground mb-4 flex items-center gap-2">
                <Network className="w-4 h-4 text-primary" /> Sơ đồ luồng dữ liệu — Module Nhà thầu HSSE là nguồn trung tâm
              </h4>
              <div className="flex flex-col items-center gap-3">
                {/* Central node */}
                <div className="px-5 py-3 rounded-xl border-2 border-primary bg-primary/5 text-center">
                  <p className="text-sm text-primary">Quản lý Nhà thầu HSSE</p>
                  <p className="text-xs text-muted-foreground">Hồ sơ · Nhân sự · Năng lực · Lịch sử</p>
                </div>
                {/* Arrows */}
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <ArrowRight className="w-4 h-4 rotate-90 text-muted-foreground/40" />
                  <span>Dữ liệu được chia sẻ và cập nhật hai chiều</span>
                  <ArrowRight className="w-4 h-4 -rotate-90 text-muted-foreground/40" />
                </div>
                {/* Connected modules */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
                  {[
                    { name: 'Giấy phép làm việc', desc: 'Kiểm tra điều kiện tự động', color: 'border-blue-200 bg-blue-50/30', icon: FileCheck2, textColor: 'text-blue-700' },
                    { name: 'Quản lý sự cố', desc: 'Gắn sự cố → hồ sơ NT', color: 'border-red-200 bg-red-50/30', icon: ShieldCheck, textColor: 'text-red-700' },
                    { name: 'Kiểm tra ATVSLĐ', desc: 'Vi phạm → CAPA → xếp hạng', color: 'border-orange-200 bg-orange-50/30', icon: ClipboardCheck, textColor: 'text-orange-700' },
                    { name: 'Đào tạo an toàn', desc: 'Chứng chỉ ↔ điều kiện GPLV', color: 'border-green-200 bg-green-50/30', icon: GraduationCap, textColor: 'text-green-700' },
                  ].map(m => (
                    <div key={m.name} className={`p-3 rounded-xl border text-center ${m.color}`}>
                      <m.icon className={`w-5 h-5 mx-auto mb-1 ${m.textColor}`} />
                      <p className={`text-xs ${m.textColor}`}>{m.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{m.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Integration module cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {integrationModules.map((mod) => (
                <Card key={mod.id} className={`overflow-hidden border ${mod.borderColor}`}>
                  <div className={`p-3 flex items-center gap-3 border-b ${mod.borderColor} bg-muted/10`}>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${mod.color}`}>
                      <mod.icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground">{mod.name}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-xs bg-green-100 text-green-700 flex items-center gap-1 flex-shrink-0">
                      <CheckCircle2 className="w-3 h-3" />Kết nối
                    </span>
                  </div>

                  <div className="p-4 space-y-3">
                    <p className="text-xs text-muted-foreground leading-relaxed">{mod.description}</p>

                    {/* Metrics */}
                    <div className="grid grid-cols-3 gap-2">
                      {mod.metrics.map((m) => (
                        <div key={m.label} className="p-2 bg-muted/20 rounded-lg text-center">
                          <p className={`text-lg leading-tight ${m.color}`}>{m.value}</p>
                          <p className="text-xs text-muted-foreground mt-0.5 leading-tight">{m.label}</p>
                        </div>
                      ))}
                    </div>

                    {/* Data flow */}
                    <div className="flex items-start gap-2 text-xs">
                      <div className="flex items-center gap-1 text-primary flex-shrink-0 mt-0.5">
                        <ArrowRight className="w-3 h-3" />
                        <span>Cung cấp:</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {mod.dataOut.map(d => (
                          <span key={d} className="px-1.5 py-0.5 rounded bg-primary/10 text-primary">{d}</span>
                        ))}
                      </div>
                    </div>

                    {/* Alerts */}
                    <div className="space-y-1.5">
                      {mod.alerts.map((a, i) => (
                        <div key={i} className={`flex items-start gap-2 p-2 rounded-lg text-xs ${a.level === 'red' ? 'bg-red-50/40 text-red-700' : a.level === 'orange' ? 'bg-orange-50/40 text-orange-700' : 'bg-yellow-50/40 text-yellow-700'}`}>
                          <AlertTriangle className="w-3 h-3 flex-shrink-0 mt-0.5" />
                          <span>{a.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* HSSE Score composition */}
            <Card className="p-5">
              <h4 className="text-sm text-foreground mb-1 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" /> Cơ cấu điểm HSSE tổng hợp từ các phân hệ
              </h4>
              <p className="text-xs text-muted-foreground mb-4">Điểm HSSE của nhà thầu được tính từ dữ liệu thực tế tổng hợp xuyên suốt các phân hệ vận hành</p>
              <div className="space-y-3">
                {scoringCriteria.map(({ label, weight, source, icon: Icon, color, avgScore }) => (
                  <div key={label} className="flex items-center gap-3">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${color} bg-opacity-20`}>
                      <Icon className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1 flex-wrap gap-1">
                        <span className="text-xs text-foreground">{label}</span>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-xs text-muted-foreground bg-muted/40 px-1.5 py-0.5 rounded">{weight}% trọng số</span>
                          <span className="text-xs text-muted-foreground">{source}</span>
                          <span className={`text-xs ${avgScore >= 80 ? 'text-green-600' : avgScore >= 65 ? 'text-yellow-600' : 'text-red-600'}`}>{avgScore}/100</span>
                        </div>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2">
                        <div className={`h-2 rounded-full ${color}`} style={{ width: `${avgScore}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-3 border-t border-border">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-2.5 bg-muted/20 rounded-lg">
                    <p className="text-muted-foreground">Tiêu chí xem xét tiếp tục</p>
                    <p className="text-foreground mt-0.5">Điểm HSSE ≥ 70 → Gia hạn hợp đồng</p>
                  </div>
                  <div className="p-2.5 bg-yellow-50/50 rounded-lg">
                    <p className="text-yellow-700">Có điều kiện</p>
                    <p className="text-yellow-600 mt-0.5">55–69 → Cần cải thiện, hạn chế công việc</p>
                  </div>
                  <div className="p-2.5 bg-orange-50/50 rounded-lg">
                    <p className="text-orange-700">Tạm đình chỉ</p>
                    <p className="text-orange-600 mt-0.5">40–54 → Đình chỉ, yêu cầu khắc phục</p>
                  </div>
                  <div className="p-2.5 bg-red-50/50 rounded-lg">
                    <p className="text-red-700">Cấm thi công</p>
                    <p className="text-red-600 mt-0.5">&lt; 40 hoặc vi phạm nghiêm trọng</p>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
                <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span>Điểm HSSE được tự động cập nhật khi có sự kiện mới từ các phân hệ liên kết. Kết quả xếp hạng A–F dùng để phê duyệt hợp đồng, cấp GPLV và đưa vào danh sách nhà thầu ưu tiên/cấm.</span>
              </div>
            </Card>
          </div>
        );
      })()}

      {/* ════════════ CROSS-MODULE DATA VIEW ════════════ */}
      {activeView === 'crossdata' && (() => {
        const CERT_LABELS: Record<string, string> = {
          valid: 'Có hiệu lực', expiring_soon: 'Sắp hết hạn', expired: 'Hết hạn', missing: 'Còn thiếu',
        };
        const PERMIT_STATUS_COLORS: Record<string, string> = {
          active: 'bg-green-100 text-green-700', expired: 'bg-red-100 text-red-700',
          pending: 'bg-blue-100 text-blue-700', suspended: 'bg-orange-100 text-orange-700',
        };
        const PERMIT_STATUS_LABELS: Record<string, string> = {
          active: 'Đang hiệu lực', expired: 'Hết hạn', pending: 'Chờ phê duyệt', suspended: 'Tạm đình chỉ',
        };
        return (
          <div className="space-y-4">
            <div className="p-3 rounded-xl border border-primary/20 bg-primary/5 flex items-start gap-2 text-xs text-muted-foreground">
              <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-primary" />
              <span>Dữ liệu thực tế liên kết từ các phân hệ: <strong>Sự cố & Tai nạn lao động</strong> · <strong>Giấy phép làm việc</strong> · <strong>Đào tạo & Chứng chỉ nhân sự</strong> — hiển thị riêng theo từng nhà thầu.</span>
            </div>

            {contractors.map(c => {
              const isExpanded = expandedCtId === c.id;
              const incidents = c.incidents || [];
              const permits = c.workPermits || [];
              const training = c.personnelTraining || [];
              const criticalInc = incidents.filter(i => i.severity === 'critical' || i.severity === 'major').length;
              const missingCerts = training.reduce((s, p) => s + p.certs.filter(cert => cert.status === 'missing' || cert.status === 'expired').length, 0);
              const problemPermits = permits.filter(p => p.status === 'expired' || p.status === 'suspended').length;

              return (
                <Card key={c.id} className={`overflow-hidden ${c.status === 'blacklisted' ? 'border-red-300' : c.status === 'suspended' ? 'border-orange-300' : ''}`}>
                  <button
                    className="w-full text-left px-5 py-4 flex items-center gap-3 hover:bg-muted/10 transition-colors"
                    onClick={() => setExpandedCtId(isExpanded ? null : c.id)}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm flex-shrink-0 border-2 ${HSSE_RATING_COLORS[c.hsseRating]}`}>
                      {c.hsseRating}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm text-foreground">{c.companyName}</span>
                        <span className="font-mono text-xs text-muted-foreground">{c.contractorCode}</span>
                        <span className={`px-1.5 py-0.5 rounded border text-xs ${CONTRACTOR_STATUS_COLORS[c.status]}`}>{CONTRACTOR_STATUS_LABELS[c.status]}</span>
                      </div>
                      <div className="flex items-center gap-4 mt-0.5 text-xs flex-wrap">
                        <span className={`flex items-center gap-1 ${criticalInc > 0 ? 'text-red-600' : incidents.length > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                          <ShieldCheck className="w-3 h-3" />
                          {incidents.length === 0 ? 'Không có sự cố' : `${incidents.length} sự cố${criticalInc > 0 ? ` (${criticalInc} nghiêm trọng)` : ''}`}
                        </span>
                        <span className={`flex items-center gap-1 ${problemPermits > 0 ? 'text-red-600' : permits.length > 0 ? 'text-blue-600' : 'text-muted-foreground'}`}>
                          <FileCheck2 className="w-3 h-3" />{permits.length} GPLV{problemPermits > 0 ? ` (${problemPermits} có vấn đề)` : ''}
                        </span>
                        <span className={`flex items-center gap-1 ${missingCerts > 0 ? 'text-red-600' : training.length > 0 ? 'text-green-600' : 'text-muted-foreground'}`}>
                          <GraduationCap className="w-3 h-3" />
                          {missingCerts > 0 ? `Thiếu ${missingCerts} chứng chỉ` : training.length > 0 ? 'Chứng chỉ đủ điều kiện' : 'Chưa có dữ liệu'}
                        </span>
                      </div>
                    </div>
                    {isExpanded ? <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" /> : <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
                  </button>

                  {isExpanded && (
                    <div className="border-t border-border">

                      {/* ── Section 1: Incidents ── */}
                      <div className="p-4 border-b border-border/50">
                        <div className="flex items-center gap-2 mb-3">
                          <ShieldCheck className="w-4 h-4 text-red-500 flex-shrink-0" />
                          <span className="text-sm text-foreground">Sự cố & Tai nạn lao động</span>
                          <span className={`ml-auto px-2 py-0.5 rounded text-xs flex-shrink-0 ${incidents.length > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                            {incidents.length > 0 ? `${incidents.length} sự cố đã ghi nhận` : 'Không có sự cố'}
                          </span>
                        </div>
                        {incidents.length === 0 ? (
                          <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50/50 border border-green-100 text-xs text-green-700">
                            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                            Nhà thầu chưa có sự cố hoặc tai nạn lao động nào được ghi nhận.
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {incidents.map(inc => (
                              <div key={inc.id} className={`p-3 rounded-lg border text-xs ${inc.severity === 'critical' ? 'border-red-300 bg-red-50/50' : inc.severity === 'major' ? 'border-orange-300 bg-orange-50/30' : 'border-yellow-200 bg-yellow-50/30'}`}>
                                <div className="flex items-start justify-between gap-2 mb-1.5">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="font-mono text-muted-foreground">{inc.id}</span>
                                    <span className="text-muted-foreground">·</span>
                                    <span className="text-muted-foreground">{fmtDate(inc.date)}</span>
                                    <span className={`px-2 py-0.5 rounded border ${INCIDENT_SEVERITY_COLORS[inc.severity]}`}>{INCIDENT_SEVERITY_LABELS[inc.severity]}</span>
                                  </div>
                                </div>
                                <p className="text-foreground mb-2">{inc.description}</p>
                                {inc.injuredPersonnel && inc.injuredPersonnel.length > 0 && (
                                  <div className="mt-2 p-2.5 rounded-lg bg-white/70 border border-red-200">
                                    <p className="text-red-700 mb-2 flex items-center gap-1.5 text-xs">
                                      <Users className="w-3.5 h-3.5" /><strong>Nhân sự bị thương / nạn nhân:</strong>
                                    </p>
                                    <div className="space-y-2">
                                      {inc.injuredPersonnel.map((person, pi) => (
                                        <div key={pi} className="flex items-start gap-3 py-1.5 border-b border-red-100/60 last:border-0">
                                          <div className="w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">{pi + 1}</div>
                                          <div className="min-w-0">
                                            <p className="text-red-700"><strong>{person.name}</strong> — <span className="text-muted-foreground">{person.role}</span></p>
                                            <p className="text-muted-foreground mt-0.5">{person.injuryDescription}</p>
                                            {person.daysOff !== undefined && (
                                              <p className="text-orange-600 mt-0.5">Nghỉ việc: <strong>{person.daysOff} ngày</strong>{person.hospitalTreatment ? ' · Điều trị nội viện' : ''}</p>
                                            )}
                                            {inc.severity === 'critical' && !person.daysOff && (
                                              <p className="text-red-700 mt-0.5">⚠ Trường hợp tử vong</p>
                                            )}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {inc.penalty && (
                                  <p className="mt-2 text-orange-700 text-xs"><strong>Xử lý:</strong> {inc.penalty}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* ── Section 2: Work Permits ── */}
                      <div className="p-4 border-b border-border/50">
                        <div className="flex items-center gap-2 mb-3">
                          <FileCheck2 className="w-4 h-4 text-blue-500 flex-shrink-0" />
                          <span className="text-sm text-foreground">Giấy phép làm việc (GPLV) & Chứng chỉ</span>
                          <span className={`ml-auto px-2 py-0.5 rounded text-xs flex-shrink-0 ${permits.length === 0 ? 'bg-gray-100 text-gray-500' : problemPermits > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                            {permits.length === 0 ? 'Chưa có GPLV' : `${permits.length} GPLV`}
                          </span>
                        </div>
                        {permits.length === 0 ? (
                          <p className="text-xs text-muted-foreground p-2">Chưa có giấy phép làm việc nào được cấp cho nhà thầu này.</p>
                        ) : (
                          <div className="space-y-3">
                            {permits.map((permit, pi) => (
                              <div key={pi} className={`p-3 rounded-lg border text-xs ${permit.status === 'active' ? 'border-blue-200 bg-blue-50/30' : permit.status === 'suspended' ? 'border-orange-200 bg-orange-50/30' : 'border-red-200 bg-red-50/30'}`}>
                                <div className="flex items-start justify-between gap-2 mb-2">
                                  <div>
                                    <span className="font-mono text-muted-foreground">{permit.permitCode}</span>
                                    <span className="mx-1.5 text-muted-foreground">·</span>
                                    <span className="text-foreground">{permit.workType}</span>
                                  </div>
                                  <span className={`px-2 py-0.5 rounded text-[10px] flex-shrink-0 ${PERMIT_STATUS_COLORS[permit.status]}`}>{PERMIT_STATUS_LABELS[permit.status]}</span>
                                </div>
                                <div className="flex flex-wrap gap-3 text-muted-foreground mb-2">
                                  <span>Khu vực: {permit.workArea}</span>
                                  <span>Hiệu lực: {fmtDate(permit.issuedDate)} – {fmtDate(permit.expiryDate)}</span>
                                </div>
                                <div className="mb-2">
                                  <p className="text-muted-foreground mb-1">Nhân sự tham gia:</p>
                                  <div className="flex flex-wrap gap-1">
                                    {permit.involvedPersonnel.map((p, i) => (
                                      <span key={i} className="px-1.5 py-0.5 rounded bg-white/70 border border-blue-200 text-blue-700">{p}</span>
                                    ))}
                                  </div>
                                </div>
                                {permit.heldCerts.length > 0 && (
                                  <div className="mb-2">
                                    <p className="text-green-700 mb-1 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" />Chứng chỉ đã có:</p>
                                    <div className="flex flex-wrap gap-1">
                                      {permit.heldCerts.map((cert, i) => (
                                        <span key={i} className="px-1.5 py-0.5 rounded bg-green-50 border border-green-200 text-green-700">{cert}</span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {permit.missingCerts.length > 0 && (
                                  <div>
                                    <p className="text-red-700 mb-1 flex items-center gap-1"><AlertTriangle className="w-3 h-3" />Chứng chỉ thiếu / hết hạn:</p>
                                    <div className="space-y-1">
                                      {permit.missingCerts.map((cert, i) => (
                                        <div key={i} className="flex items-start gap-1.5 text-red-700">
                                          <XCircle className="w-3 h-3 flex-shrink-0 mt-0.5" />
                                          <span>{cert}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* ── Section 3: Training ── */}
                      <div className="p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <GraduationCap className="w-4 h-4 text-green-500 flex-shrink-0" />
                          <span className="text-sm text-foreground">Đào tạo & Chứng chỉ nhân sự</span>
                          <span className={`ml-auto px-2 py-0.5 rounded text-xs flex-shrink-0 ${missingCerts > 0 ? 'bg-red-100 text-red-700' : training.length > 0 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                            {missingCerts > 0 ? `Thiếu/hết hạn ${missingCerts} chứng chỉ` : training.length > 0 ? 'Đủ điều kiện' : 'Chưa có dữ liệu'}
                          </span>
                        </div>
                        {training.length === 0 ? (
                          <p className="text-xs text-muted-foreground p-2">Chưa có dữ liệu đào tạo cho nhà thầu này.</p>
                        ) : (
                          <div className="space-y-3">
                            {training.map((person, pi) => {
                              const validCount = person.certs.filter(cert => cert.status === 'valid').length;
                              const badCount = person.certs.filter(cert => cert.status === 'missing' || cert.status === 'expired').length;
                              const warnCount = person.certs.filter(cert => cert.status === 'expiring_soon').length;
                              return (
                                <div key={pi} className="p-3 rounded-lg border border-border bg-muted/10">
                                  <div className="flex items-center gap-2 mb-2.5">
                                    <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs flex-shrink-0">{pi + 1}</div>
                                    <div className="flex-1 min-w-0">
                                      <span className="text-sm text-foreground">{person.name}</span>
                                      <span className="ml-2 text-xs text-muted-foreground">{person.role}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs flex-shrink-0">
                                      {validCount > 0 && <span className="flex items-center gap-0.5 text-green-600"><CheckCircle2 className="w-3 h-3" />{validCount}</span>}
                                      {warnCount > 0 && <span className="flex items-center gap-0.5 text-yellow-600"><AlertTriangle className="w-3 h-3" />{warnCount}</span>}
                                      {badCount > 0 && <span className="flex items-center gap-0.5 text-red-600"><XCircle className="w-3 h-3" />{badCount} thiếu/hết hạn</span>}
                                    </div>
                                  </div>
                                  <div className="space-y-1">
                                    {person.certs.map((cert, ci) => (
                                      <div key={ci} className={`flex items-center gap-2 p-1.5 rounded text-xs border ${
                                        cert.status === 'valid' ? 'bg-green-50/60 border-green-100 text-green-800' :
                                        cert.status === 'expiring_soon' ? 'bg-yellow-50/60 border-yellow-100 text-yellow-800' :
                                        cert.status === 'expired' ? 'bg-red-50/60 border-red-200 text-red-700' :
                                        'bg-gray-50/60 border-gray-200 text-gray-500'
                                      }`}>
                                        {cert.status === 'valid' ? <CheckCircle2 className="w-3 h-3 flex-shrink-0 text-green-500" /> :
                                         cert.status === 'expiring_soon' ? <AlertTriangle className="w-3 h-3 flex-shrink-0 text-yellow-500" /> :
                                         <XCircle className="w-3 h-3 flex-shrink-0 text-red-400" />}
                                        <span className="flex-1 min-w-0 truncate">{cert.courseName}</span>
                                        {cert.expiryDate && <span className="flex-shrink-0 text-[10px] opacity-60">HH: {fmtDate(cert.expiryDate)}</span>}
                                        <span className={`flex-shrink-0 px-1.5 py-0.5 rounded text-[10px] border ${
                                          cert.status === 'valid' ? 'bg-green-100 text-green-700 border-green-200' :
                                          cert.status === 'expiring_soon' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                                          cert.status === 'expired' ? 'bg-red-100 text-red-700 border-red-200' :
                                          'bg-gray-100 text-gray-500 border-gray-200'
                                        }`}>{CERT_LABELS[cert.status]}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        );
      })()}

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
