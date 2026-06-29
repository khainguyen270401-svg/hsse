// ─── Contractor HSSE Detail View ─────────────────────────────────────────────
import { useState } from 'react';
import {
  X, Building2, Shield, FileText, Users, Star, CheckCircle2, XCircle,
  AlertTriangle, Clock, Download, Edit2, Phone, Mail, Globe, MapPin,
  Paperclip, ChevronRight, Award, BarChart3, Ban, CalendarClock,
  Activity, User, Briefcase, TrendingUp, TrendingDown, Minus,
  ClipboardCheck, Info, TriangleAlert, Plus, Printer, BookOpen,
  BadgeCheck, Stethoscope,
} from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import {
  Contractor,
  CONTRACTOR_STATUS_LABELS, CONTRACTOR_STATUS_COLORS,
  HSSE_RATING_LABELS, HSSE_RATING_COLORS, HSSE_RATING_BG,
  DOC_TYPE_LABELS, DOC_STATUS_LABELS, DOC_STATUS_COLORS,
  ASSESSMENT_TYPE_LABELS, ASSESSMENT_RESULT_LABELS, ASSESSMENT_RESULT_COLORS,
  INCIDENT_SEVERITY_LABELS, INCIDENT_SEVERITY_COLORS,
  SCORING_CRITERIA,
} from './ContractorTypes';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmtDate(d?: string) {
  if (!d || d === '—') return '—';
  return new Date(d).toLocaleDateString('vi-VN');
}
function fmtCurrency(v?: number) {
  if (!v) return '—';
  return new Intl.NumberFormat('vi-VN').format(v) + ' ₫';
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

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="p-2.5 rounded-lg border border-border bg-muted/5">
      <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
      <div className="text-sm text-foreground">{value}</div>
    </div>
  );
}

function ScoreBar({ score, max, color }: { score: number; max: number; color?: string }) {
  const pct = max > 0 ? (score / max) * 100 : 0;
  const barColor = color ?? (pct >= 85 ? 'bg-green-500' : pct >= 70 ? 'bg-blue-500' : pct >= 55 ? 'bg-yellow-400' : pct >= 40 ? 'bg-orange-500' : 'bg-red-500');
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
        <div className={`h-2 rounded-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-muted-foreground w-10 text-right">{score}/{max}</span>
    </div>
  );
}

type Tab = 'overview' | 'legal' | 'hsse' | 'assessment' | 'personnel' | 'contracts' | 'criteria';

export function ContractorDetailView({ contractor: c, onClose }: { contractor: Contractor; onClose: () => void }) {
  const [tab, setTab] = useState<Tab>('overview');
  const [expandedAssessment, setExpandedAssessment] = useState<string | null>(
    c.assessments.length > 0 ? c.assessments[0].id : null
  );

  const latestAssessment = c.assessments.length > 0 ? c.assessments[0] : null;
  const expiredDocs = c.legalDocs.filter(d => d.status === 'expired').length;
  const expiringSoon = c.legalDocs.filter(d => d.status === 'expiring_soon').length;

  const TABS: { key: Tab; label: string; icon: React.ElementType; badge?: number }[] = [
    { key: 'overview', label: 'Tổng quan', icon: Building2 },
    {
      key: 'legal', label: 'Hồ sơ Pháp lý', icon: FileText,
      badge: expiredDocs + expiringSoon || undefined,
    },
    { key: 'hsse', label: 'Hồ sơ HSSE', icon: Shield },
    { key: 'assessment', label: 'Đánh giá HSSE', icon: ClipboardCheck, badge: c.assessments.length || undefined },
    { key: 'personnel', label: 'Nhân sự & Sự cố', icon: Users },
    { key: 'contracts', label: 'Hợp đồng', icon: Briefcase },
    { key: 'criteria', label: 'Tiêu chí Đánh giá', icon: BarChart3 },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-background rounded-xl shadow-2xl max-w-5xl w-full max-h-[94vh] overflow-hidden flex flex-col">

        {/* ── Header ── */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-primary/5 flex-shrink-0">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-xl flex items-center justify-center border-2 text-2xl flex-shrink-0 ${HSSE_RATING_COLORS[c.hsseRating]}`}>
              {c.hsseRating}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-foreground">{c.companyName}</h2>
                <span className={`px-2 py-0.5 rounded border text-xs ${CONTRACTOR_STATUS_COLORS[c.status]}`}>
                  {CONTRACTOR_STATUS_LABELS[c.status]}
                </span>
                <span className={`px-2 py-0.5 rounded border text-xs ${HSSE_RATING_COLORS[c.hsseRating]}`}>
                  <Star className="w-3 h-3 inline mr-0.5" />{HSSE_RATING_LABELS[c.hsseRating]}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {c.contractorCode} · {c.businessType} · {c.province}
              </p>
              <div className="flex items-center gap-3 mt-1">
                <div className="flex items-center gap-2">
                  <div className="w-28 h-2 bg-muted rounded-full overflow-hidden">
                    <div className={`h-2 rounded-full ${HSSE_RATING_BG[c.hsseRating]}`} style={{ width: `${c.hsseScore}%` }} />
                  </div>
                  <span className="text-xs text-foreground">{c.hsseScore}/100 điểm HSSE</span>
                </div>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted flex-shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── Alert banners ── */}
        {c.status === 'blacklisted' && (
          <div className="px-6 py-2.5 border-b border-red-300 bg-red-50 flex items-start gap-2 flex-shrink-0">
            <Ban className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-red-700"><strong>CẤM THI CÔNG:</strong> {c.suspensionReason}</p>
          </div>
        )}
        {c.status === 'suspended' && c.suspensionReason && (
          <div className="px-6 py-2.5 border-b border-orange-300 bg-orange-50 flex items-start gap-2 flex-shrink-0">
            <AlertTriangle className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-orange-700"><strong>Tạm đình chỉ:</strong> {c.suspensionReason}</p>
          </div>
        )}
        {(expiredDocs > 0 || expiringSoon > 0) && (
          <div className="px-6 py-2.5 border-b border-yellow-200 bg-yellow-50 flex items-start gap-2 flex-shrink-0">
            <TriangleAlert className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-yellow-700">
              {expiredDocs > 0 && <span><strong>{expiredDocs} hồ sơ đã hết hạn</strong>. </span>}
              {expiringSoon > 0 && <span><strong>{expiringSoon} hồ sơ sắp hết hạn</strong>. </span>}
              Yêu cầu nhà thầu cập nhật hồ sơ.
            </p>
          </div>
        )}

        {/* ── Tabs ── */}
        <div className="flex border-b border-border flex-shrink-0 overflow-x-auto bg-background">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 px-4 py-3 text-xs border-b-2 flex-shrink-0 transition-colors relative ${tab === t.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
              <t.icon className="w-3.5 h-3.5" />{t.label}
              {t.badge !== undefined && (
                <span className="ml-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center">{t.badge}</span>
              )}
            </button>
          ))}
        </div>

        {/* ── Content ── */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">

          {/* ══════════════════════════════════════
              TAB 1 – TỔNG QUAN
          ══════════════════════════════════════ */}
          {tab === 'overview' && (
            <>
              {/* Score summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className={`p-4 rounded-xl text-center border-2 ${HSSE_RATING_COLORS[c.hsseRating]}`}>
                  <p className="text-xs opacity-80">Xếp hạng HSSE</p>
                  <p className="text-4xl">{c.hsseRating}</p>
                  <p className="text-xs opacity-70">{HSSE_RATING_LABELS[c.hsseRating]}</p>
                </div>
                <div className="p-4 rounded-xl text-center border border-border bg-muted/5">
                  <p className="text-xs text-muted-foreground">Điểm HSSE</p>
                  <p className={`text-3xl ${c.hsseScore >= 70 ? 'text-green-600' : c.hsseScore >= 55 ? 'text-yellow-600' : 'text-red-600'}`}>{c.hsseScore}</p>
                  <p className="text-xs text-muted-foreground">/100 điểm</p>
                </div>
                <div className={`p-4 rounded-xl text-center border ${c.incidents.some(i => i.severity === 'critical') ? 'border-red-200 bg-red-50' : c.incidents.length > 0 ? 'border-orange-200 bg-orange-50' : 'border-border bg-muted/5'}`}>
                  <p className="text-xs text-muted-foreground">Sự cố ghi nhận</p>
                  <p className={`text-3xl ${c.incidents.length > 0 ? 'text-red-600' : 'text-green-600'}`}>{c.incidents.length}</p>
                  <p className="text-xs text-muted-foreground">{c.incidents.filter(i => i.severity === 'critical').length} nghiêm trọng</p>
                </div>
                <div className="p-4 rounded-xl text-center border border-border bg-muted/5">
                  <p className="text-xs text-muted-foreground">LTIFR</p>
                  <p className={`text-3xl ${(c.hsseProfile.ltifr ?? 0) > 1 ? 'text-red-600' : 'text-green-600'}`}>
                    {c.hsseProfile.ltifr?.toFixed(2) ?? '—'}
                  </p>
                  <p className="text-xs text-muted-foreground">Mục tiêu &lt; 1.0</p>
                </div>
              </div>

              {/* General info */}
              <Card className="p-5">
                <SH icon={Building2} title="Thông tin chung nhà thầu"
                  right={<span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">ĐK: {fmtDate(c.registrationDate)}</span>} />
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 mb-3">
                  <InfoRow label="Mã nhà thầu" value={<span className="font-mono text-primary">{c.contractorCode}</span>} />
                  <InfoRow label="Loại hình doanh nghiệp" value={c.businessType} />
                  <InfoRow label="Mã số thuế" value={<span className="font-mono">{c.taxCode}</span>} />
                  <InfoRow label="Địa chỉ" value={<span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-muted-foreground" />{c.address}, {c.province}</span>} />
                  <InfoRow label="Điện thoại" value={<span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-muted-foreground" />{c.phone}</span>} />
                  <InfoRow label="Email" value={<span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-muted-foreground" />{c.email}</span>} />
                  {c.website && <InfoRow label="Website" value={<span className="flex items-center gap-1 text-primary"><Globe className="w-3.5 h-3.5" />{c.website}</span>} />}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <InfoRow label="Người liên hệ HSSE" value={
                    <div>
                      <p>{c.contactPerson}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3" />{c.contactPhone}
                        {c.contactEmail && <><Mail className="w-3 h-3 ml-1" />{c.contactEmail}</>}
                      </p>
                    </div>
                  } />
                  <InfoRow label="Lĩnh vực thi công" value={
                    <div className="flex flex-wrap gap-1">
                      {c.workFields.map(f => (
                        <span key={f} className="px-1.5 py-0.5 rounded bg-primary/10 text-primary text-xs">{f}</span>
                      ))}
                    </div>
                  } />
                </div>
              </Card>

              {/* Approval info */}
              <Card className="p-5">
                <SH icon={BadgeCheck} title="Thông tin phê duyệt & Xét duyệt" color="text-green-600" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
                  <InfoRow label="Trạng thái phê duyệt" value={
                    <span className={`px-2 py-0.5 rounded border text-xs ${CONTRACTOR_STATUS_COLORS[c.status]}`}>{CONTRACTOR_STATUS_LABELS[c.status]}</span>
                  } />
                  <InfoRow label="Người phê duyệt" value={c.approvedBy || '—'} />
                  <InfoRow label="Ngày phê duyệt" value={fmtDate(c.approvalDate)} />
                  <InfoRow label="Ngày đánh giá lại" value={
                    c.nextReviewDate && c.nextReviewDate !== '—'
                      ? <span className={`${new Date(c.nextReviewDate).getTime() < Date.now() ? 'text-red-600' : ''}`}>{fmtDate(c.nextReviewDate)}</span>
                      : '—'
                  } />
                </div>
                {c.notes && (
                  <div className="mt-3 p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-700 flex items-start gap-2">
                    <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />{c.notes}
                  </div>
                )}
              </Card>

              {/* Category scores if has assessment */}
              {latestAssessment && (
                <Card className="p-5">
                  <SH icon={BarChart3} title={`Điểm đánh giá HSSE gần nhất (${fmtDate(latestAssessment.assessmentDate)})`} color="text-primary" />
                  <div className="space-y-3">
                    {latestAssessment.categories.map(cat => (
                      <div key={cat.categoryId}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-muted-foreground">{cat.categoryName}</span>
                          <span className="text-foreground">{cat.actualScore}/{cat.maxScore}</span>
                        </div>
                        <ScoreBar score={cat.actualScore} max={cat.maxScore} />
                      </div>
                    ))}
                    <div className="pt-2 border-t border-border">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-foreground">Tổng điểm</span>
                        <span className={`${latestAssessment.totalScore >= 70 ? 'text-green-600' : latestAssessment.totalScore >= 55 ? 'text-yellow-600' : 'text-red-600'}`}>
                          {latestAssessment.totalScore}/100
                        </span>
                      </div>
                      <ScoreBar score={latestAssessment.totalScore} max={100} />
                    </div>
                  </div>
                </Card>
              )}
            </>
          )}

          {/* ══════════════════════════════════════
              TAB 2 – HỒ SƠ PHÁP LÝ
          ══════════════════════════════════════ */}
          {tab === 'legal' && (
            <>
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  {['valid', 'expiring_soon', 'expired'].map(s => {
                    const cnt = c.legalDocs.filter(d => d.status === s).length;
                    return cnt > 0 ? (
                      <span key={s} className={`px-3 py-1.5 rounded-full text-xs border ${DOC_STATUS_COLORS[s as import('./ContractorTypes').DocStatus]}`}>
                        {DOC_STATUS_LABELS[s as import('./ContractorTypes').DocStatus]}: {cnt}
                      </span>
                    ) : null;
                  })}
                </div>
                <Button size="sm" className="gap-1 h-8 text-xs"><Plus className="w-3.5 h-3.5" />Thêm hồ sơ</Button>
              </div>

              <div className="space-y-3">
                {c.legalDocs.map(doc => (
                  <Card key={doc.id} className={`p-4 ${doc.status === 'expired' ? 'border-red-200 bg-red-50/30' : doc.status === 'expiring_soon' ? 'border-yellow-200 bg-yellow-50/30' : ''}`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${doc.status === 'expired' ? 'bg-red-100' : doc.status === 'expiring_soon' ? 'bg-yellow-100' : 'bg-green-100'}`}>
                        {doc.status === 'expired' ? <XCircle className={`w-5 h-5 text-red-600`} /> :
                          doc.status === 'expiring_soon' ? <AlertTriangle className="w-5 h-5 text-yellow-600" /> :
                            <CheckCircle2 className="w-5 h-5 text-green-600" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 flex-wrap mb-1">
                          <div>
                            <p className="text-sm text-foreground">{doc.docName}</p>
                            <p className="text-xs text-muted-foreground">{DOC_TYPE_LABELS[doc.docType]}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded border text-xs flex-shrink-0 ${DOC_STATUS_COLORS[doc.status]}`}>{DOC_STATUS_LABELS[doc.status]}</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span>Số: <strong className="text-foreground font-mono">{doc.docNumber}</strong></span>
                          <span>Cơ quan cấp: <strong className="text-foreground">{doc.issuedBy}</strong></span>
                          <span>Ngày cấp: <strong className="text-foreground">{fmtDate(doc.issueDate)}</strong></span>
                          {doc.expiryDate && (
                            <span className={doc.status === 'expired' ? 'text-red-600' : doc.status === 'expiring_soon' ? 'text-yellow-600' : ''}>
                              Hết hạn: <strong>{fmtDate(doc.expiryDate)}</strong>
                            </span>
                          )}
                        </div>
                        {doc.attachmentFile && (
                          <div className="mt-1.5">
                            <span className="flex items-center gap-1 px-2 py-0.5 rounded border border-border bg-muted/10 text-xs text-primary cursor-pointer hover:bg-primary/10 inline-flex">
                              <Paperclip className="w-3 h-3" />{doc.attachmentFile}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </>
          )}

          {/* ══════════════════════════════════════
              TAB 3 – HỒ SƠ HSSE
          ══════════════════════════════════════ */}
          {tab === 'hsse' && (() => {
            const p = c.hsseProfile;
            return (
              <>
                {/* HSSE Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl text-center border border-border bg-muted/5">
                    <p className="text-xs text-muted-foreground">Kinh nghiệm</p>
                    <p className="text-2xl text-foreground">{p.yearsOfExperience}</p>
                    <p className="text-xs text-muted-foreground">năm</p>
                  </div>
                  <div className="p-3 rounded-xl text-center border border-border bg-muted/5">
                    <p className="text-xs text-muted-foreground">Tổng NLĐ</p>
                    <p className="text-2xl text-foreground">{p.totalWorkers}</p>
                    <p className="text-xs text-muted-foreground">{p.hssePersonnelCount} cán bộ HSSE</p>
                  </div>
                  <div className={`p-3 rounded-xl text-center border ${(p.ltifr ?? 0) > 1 ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}`}>
                    <p className="text-xs text-muted-foreground">LTIFR</p>
                    <p className={`text-2xl ${(p.ltifr ?? 0) > 1 ? 'text-red-600' : 'text-green-600'}`}>{p.ltifr?.toFixed(2) ?? '—'}</p>
                    <p className="text-xs text-muted-foreground">năm {p.recordYear}</p>
                  </div>
                  <div className="p-3 rounded-xl text-center border border-border bg-muted/5">
                    <p className="text-xs text-muted-foreground">Tổng giờ-người</p>
                    <p className="text-lg text-foreground">{p.totalManHours ? (p.totalManHours / 1000).toFixed(0) + 'K' : '—'}</p>
                    <p className="text-xs text-muted-foreground">giờ làm việc</p>
                  </div>
                </div>

                {/* HSSE System Checklist */}
                <Card className="p-5">
                  <SH icon={Shield} title="Hệ thống quản lý HSSE" color="text-primary" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { label: 'Chính sách HSSE', value: p.hasHSSEPolicy },
                      { label: 'Kế hoạch ATMT', value: p.hasSafetyPlan },
                      { label: 'Kế hoạch ứng phó sự cố', value: p.hasEmergencyPlan },
                      { label: 'Quy trình báo cáo sự cố', value: p.hasIncidentProc },
                      { label: 'Quy trình cấp phát PPE', value: p.hasPPEPolicy },
                      { label: 'Chương trình đào tạo HSSE', value: p.hasTrainingProgram },
                      { label: 'Kế hoạch quản lý môi trường', value: p.hasEnvironmentPlan },
                    ].map(item => (
                      <div key={item.label} className={`flex items-center justify-between p-2.5 rounded-lg border text-xs ${item.value ? 'border-green-200 bg-green-50/50' : 'border-red-200 bg-red-50/50'}`}>
                        <span className="text-foreground">{item.label}</span>
                        {item.value
                          ? <span className="flex items-center gap-1 text-green-700"><CheckCircle2 className="w-3.5 h-3.5" />Có</span>
                          : <span className="flex items-center gap-1 text-red-600"><XCircle className="w-3.5 h-3.5" />Chưa có</span>}
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Safety Statistics */}
                <Card className="p-5">
                  <SH icon={Activity} title={`Thống kê an toàn – Năm ${p.recordYear}`} color="text-blue-600" />
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-lg border border-border text-center text-xs">
                      <p className="text-muted-foreground mb-1">Giờ-người làm việc</p>
                      <p className="text-lg text-foreground">{p.totalManHours?.toLocaleString('vi-VN') ?? '—'}</p>
                    </div>
                    <div className={`p-3 rounded-lg border text-center text-xs ${(p.ltiCount ?? 0) > 0 ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}`}>
                      <p className="text-muted-foreground mb-1">Tai nạn mất ngày LV</p>
                      <p className={`text-lg ${(p.ltiCount ?? 0) > 0 ? 'text-red-600' : 'text-green-600'}`}>{p.ltiCount ?? 0}</p>
                    </div>
                    <div className={`p-3 rounded-lg border text-center text-xs ${(p.ltifr ?? 0) > 1 ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}`}>
                      <p className="text-muted-foreground mb-1">LTIFR</p>
                      <p className={`text-lg ${(p.ltifr ?? 0) > 1 ? 'text-red-600' : 'text-green-600'}`}>{p.ltifr?.toFixed(2) ?? '—'}</p>
                      <p className="text-muted-foreground text-[10px]">mục tiêu &lt; 1.0</p>
                    </div>
                    <div className="p-3 rounded-lg border border-border text-center text-xs">
                      <p className="text-muted-foreground mb-1">Near-miss ghi nhận</p>
                      <p className="text-lg text-foreground">{p.nearMissCount ?? 0}</p>
                    </div>
                  </div>
                </Card>

                {/* Certifications */}
                {p.certifications.length > 0 && (
                  <Card className="p-5">
                    <SH icon={Award} title="Chứng chỉ hệ thống quản lý" color="text-green-600" />
                    <div className="flex flex-wrap gap-2">
                      {p.certifications.map(cert => (
                        <span key={cert} className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-green-200 bg-green-50 text-xs text-green-700">
                          <Award className="w-3.5 h-3.5" />{cert}
                        </span>
                      ))}
                    </div>
                  </Card>
                )}

                {/* Previous clients */}
                {p.previousClients.length > 0 && (
                  <Card className="p-5">
                    <SH icon={Building2} title="Khách hàng / Chủ đầu tư tham khảo" />
                    <div className="flex flex-wrap gap-2">
                      {p.previousClients.map(cl => (
                        <span key={cl} className="px-3 py-1.5 rounded-lg border border-border bg-muted/10 text-xs text-foreground">
                          {cl}
                        </span>
                      ))}
                    </div>
                  </Card>
                )}

                {/* Attachments */}
                {c.attachments.length > 0 && (
                  <Card className="p-5">
                    <SH icon={Paperclip} title="Hồ sơ năng lực đính kèm" />
                    <div className="flex flex-wrap gap-2">
                      {c.attachments.map(att => (
                        <span key={att} className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-border bg-muted/10 text-xs text-primary cursor-pointer hover:bg-primary/10">
                          <FileText className="w-3.5 h-3.5" />{att}
                        </span>
                      ))}
                    </div>
                  </Card>
                )}
              </>
            );
          })()}

          {/* ══════════════════════════════════════
              TAB 4 – ĐÁNH GIÁ HSSE
          ══════════════════════════════════════ */}
          {tab === 'assessment' && (
            <>
              <div className="flex justify-end">
                <Button size="sm" className="gap-1 h-8 text-xs"><Plus className="w-3.5 h-3.5" />Tạo đánh giá mới</Button>
              </div>

              {c.assessments.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">
                  <ClipboardCheck className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p className="text-sm">Chưa có kết quả đánh giá HSSE nào được ghi nhận.</p>
                  <p className="text-xs mt-1">Lên kế hoạch đánh giá tiền năng lực để tiến hành phê duyệt nhà thầu.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {c.assessments.map(ass => {
                    const isExp = expandedAssessment === ass.id;
                    return (
                      <Card key={ass.id} className={`overflow-hidden ${ass.result === 'fail' ? 'border-red-300' : ass.result === 'conditional' ? 'border-yellow-300' : 'border-green-300'}`}>
                        <div className="p-4 cursor-pointer hover:bg-muted/10 transition-colors" onClick={() => setExpandedAssessment(isExp ? null : ass.id)}>
                          <div className="flex items-start gap-3 flex-wrap">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 border-2 text-lg ${HSSE_RATING_COLORS[ass.rating]}`}>
                              {ass.rating}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap mb-0.5">
                                <span className="text-sm text-foreground">{fmtDate(ass.assessmentDate)}</span>
                                <span className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground text-xs">{ASSESSMENT_TYPE_LABELS[ass.assessmentType]}</span>
                                <span className={`px-1.5 py-0.5 rounded border text-xs ${ASSESSMENT_RESULT_COLORS[ass.result]}`}>{ASSESSMENT_RESULT_LABELS[ass.result]}</span>
                              </div>
                              <p className="text-xs text-muted-foreground">Đánh giá bởi: {ass.assessorName} – {ass.assessorOrg}</p>
                            </div>
                            <div className="flex items-center gap-3 flex-shrink-0">
                              <div className="text-right">
                                <p className={`text-2xl ${ass.totalScore >= 70 ? 'text-green-600' : ass.totalScore >= 55 ? 'text-yellow-600' : 'text-red-600'}`}>{ass.totalScore}</p>
                                <p className="text-xs text-muted-foreground">/100 điểm</p>
                              </div>
                              {isExp ? <ChevronRight className="w-4 h-4 text-muted-foreground rotate-90" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                            </div>
                          </div>
                        </div>

                        {isExp && (
                          <div className="border-t border-border bg-muted/5 p-4 space-y-4">
                            {/* Category breakdown */}
                            <div>
                              <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1"><BarChart3 className="w-3.5 h-3.5" />Điểm chi tiết theo tiêu chí</p>
                              <div className="space-y-3">
                                {ass.categories.map(cat => (
                                  <div key={cat.categoryId}>
                                    <div className="flex justify-between text-xs mb-1">
                                      <span className="text-foreground">{cat.categoryName} <span className="text-muted-foreground">({cat.weight}% tổng)</span></span>
                                      <span className={`${cat.actualScore / cat.maxScore >= 0.7 ? 'text-green-600' : cat.actualScore / cat.maxScore >= 0.55 ? 'text-yellow-600' : 'text-red-600'}`}>{cat.actualScore}/{cat.maxScore}</span>
                                    </div>
                                    <ScoreBar score={cat.actualScore} max={cat.maxScore} />
                                    {/* Item details */}
                                    {cat.items.length > 0 && (
                                      <div className="mt-1.5 pl-3 space-y-1">
                                        {cat.items.map(item => (
                                          <div key={item.itemId} className={`flex items-start justify-between gap-2 p-1.5 rounded text-[11px] ${item.finding ? 'bg-yellow-50 border border-yellow-100' : 'bg-muted/5'}`}>
                                            <div className="flex-1 min-w-0">
                                              <span className="text-muted-foreground">{item.description}</span>
                                              {item.finding && <p className="text-orange-600 mt-0.5 italic">{item.finding}</p>}
                                            </div>
                                            <span className={`flex-shrink-0 text-xs ${item.actualScore === item.maxScore ? 'text-green-600' : item.actualScore === 0 ? 'text-red-600' : 'text-yellow-600'}`}>
                                              {item.actualScore}/{item.maxScore}
                                            </span>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Findings */}
                            {ass.findings.length > 0 && (
                              <div>
                                <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5 text-orange-500" />Phát hiện / Tồn tại</p>
                                <div className="space-y-1.5">
                                  {ass.findings.map((f, i) => (
                                    <div key={i} className="flex items-start gap-2 p-2 rounded-lg border border-orange-200 bg-orange-50/50 text-xs text-orange-700">
                                      <AlertTriangle className="w-3 h-3 flex-shrink-0 mt-0.5" />{f}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Recommendations */}
                            {ass.recommendations.length > 0 && (
                              <div>
                                <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1"><ChevronRight className="w-3.5 h-3.5 text-blue-500" />Khuyến nghị cải thiện</p>
                                <div className="space-y-1.5">
                                  {ass.recommendations.map((r, i) => (
                                    <div key={i} className="flex items-start gap-2 p-2 rounded-lg border border-blue-200 bg-blue-50/50 text-xs text-blue-700">
                                      <CheckCircle2 className="w-3 h-3 flex-shrink-0 mt-0.5" />{r}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Meta */}
                            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground pt-2 border-t border-border">
                              {ass.approvedBy && <span>Duyệt bởi: <strong className="text-foreground">{ass.approvedBy}</strong></span>}
                              {ass.nextAssessmentDate && <span>Đánh giá tiếp: <strong className="text-foreground">{fmtDate(ass.nextAssessmentDate)}</strong></span>}
                            </div>

                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" className="h-7 text-xs gap-1"><Download className="w-3 h-3" />Tải báo cáo</Button>
                              <Button size="sm" variant="outline" className="h-7 text-xs gap-1"><Printer className="w-3 h-3" />In</Button>
                            </div>
                          </div>
                        )}
                      </Card>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* ══════════════════════════════════════
              TAB 5 – NHÂN SỰ & SỰ CỐ
          ══════════════════════════════════════ */}
          {tab === 'personnel' && (
            <>
              {/* Key Personnel */}
              <Card className="p-5">
                <SH icon={Users} title={`Nhân sự chủ chốt (${c.keyPersonnel.length} người)`} color="text-primary"
                  right={<Button size="sm" className="h-7 text-xs gap-1"><Plus className="w-3 h-3" />Thêm</Button>} />
                {c.keyPersonnel.length === 0 ? (
                  <p className="text-center py-6 text-muted-foreground text-sm">Chưa có thông tin nhân sự.</p>
                ) : (
                  <div className="space-y-3">
                    {c.keyPersonnel.map(p => (
                      <div key={p.id} className={`p-3.5 rounded-xl border ${p.isHSSEOfficer ? 'border-primary/30 bg-primary/5' : 'border-border'}`}>
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${p.isHSSEOfficer ? 'bg-primary/10' : 'bg-muted'}`}>
                            <User className={`w-5 h-5 ${p.isHSSEOfficer ? 'text-primary' : 'text-muted-foreground'}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-0.5">
                              <span className="text-sm text-foreground">{p.name}</span>
                              {p.isHSSEOfficer && <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary text-xs">Cán bộ HSSE</span>}
                            </div>
                            <p className="text-xs text-muted-foreground mb-1.5">{p.role} · {p.experienceYears} năm kinh nghiệm</p>
                            <div className="flex flex-wrap gap-1.5 text-xs">
                              {p.phone && <span className="flex items-center gap-1 text-muted-foreground"><Phone className="w-3 h-3" />{p.phone}</span>}
                              {p.email && <span className="flex items-center gap-1 text-muted-foreground"><Mail className="w-3 h-3" />{p.email}</span>}
                            </div>
                            {p.certifications.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {p.certifications.map(cert => (
                                  <span key={cert} className="px-1.5 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-700 text-[10px]">
                                    {cert}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {/* Incidents */}
              <Card className="p-5">
                <SH icon={AlertTriangle} title={`Lịch sử sự cố (${c.incidents.length} vụ)`} color="text-red-600" />
                {c.incidents.length === 0 ? (
                  <div className="py-6 text-center text-green-600 text-sm flex flex-col items-center gap-2">
                    <CheckCircle2 className="w-8 h-8 opacity-60" />
                    <p>Không có sự cố nào được ghi nhận — Lịch sử an toàn tốt!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {c.incidents.map(inc => (
                      <div key={inc.id} className={`p-3.5 rounded-xl border ${inc.severity === 'critical' ? 'border-red-300 bg-red-50/30' : inc.severity === 'major' ? 'border-orange-300 bg-orange-50/30' : 'border-border'}`}>
                        <div className="flex items-start gap-3">
                          <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${INCIDENT_SEVERITY_COLORS[inc.severity]}`}>
                            <AlertTriangle className="w-4 h-4" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <span className="text-xs text-muted-foreground">{fmtDate(inc.date)}</span>
                              <span className={`px-1.5 py-0.5 rounded text-xs ${INCIDENT_SEVERITY_COLORS[inc.severity]}`}>{INCIDENT_SEVERITY_LABELS[inc.severity]}</span>
                              <span className={`px-1.5 py-0.5 rounded text-xs ${inc.status === 'closed' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                {inc.status === 'closed' ? 'Đã đóng' : inc.status === 'investigating' ? 'Đang điều tra' : 'Chờ xử lý'}
                              </span>
                            </div>
                            <p className="text-sm text-foreground">{inc.description}</p>
                            {inc.penalty && (
                              <p className="text-xs text-orange-600 mt-1 flex items-start gap-1">
                                <AlertTriangle className="w-3 h-3 flex-shrink-0 mt-0.5" /><strong>Biện pháp xử lý:</strong> {inc.penalty}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </>
          )}

          {/* ══════════════════════════════════════
              TAB 6 – HỢP ĐỒNG
          ══════════════════════════════════════ */}
          {tab === 'contracts' && (
            <>
              <div className="flex justify-end">
                <Button size="sm" className="gap-1 h-8 text-xs"><Plus className="w-3.5 h-3.5" />Thêm hợp đồng</Button>
              </div>
              {c.contracts.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground text-sm">
                  <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p>Chưa có hợp đồng nào được ghi nhận.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {c.contracts.map(ct => {
                    const statusCfg = {
                      active: { label: 'Đang thi công', cls: 'bg-green-100 text-green-700 border-green-200' },
                      completed: { label: 'Hoàn thành', cls: 'bg-blue-100 text-blue-700 border-blue-200' },
                      terminated: { label: 'Chấm dứt', cls: 'bg-red-100 text-red-700 border-red-200' },
                      planned: { label: 'Kế hoạch', cls: 'bg-gray-100 text-gray-600 border-gray-200' },
                    }[ct.status];
                    return (
                      <Card key={ct.id} className={`p-4 ${ct.status === 'active' ? 'border-green-200 bg-green-50/20' : ct.status === 'terminated' ? 'border-red-200 bg-red-50/20' : ''}`}>
                        <div className="flex items-start justify-between gap-3 flex-wrap mb-2">
                          <div>
                            <p className="text-sm text-foreground">{ct.contractName}</p>
                            <p className="font-mono text-xs text-primary">{ct.contractCode}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded border text-xs flex-shrink-0 ${statusCfg.cls}`}>{statusCfg.label}</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1 text-xs text-muted-foreground mb-2">
                          <span>Bắt đầu: <strong className="text-foreground">{fmtDate(ct.startDate)}</strong></span>
                          <span>Kết thúc: <strong className="text-foreground">{fmtDate(ct.endDate)}</strong></span>
                          {ct.value && <span>Giá trị: <strong className="text-foreground">{fmtCurrency(ct.value)}</strong></span>}
                          <span>QLDA: <strong className="text-foreground">{ct.projectManager}</strong></span>
                          <span className="col-span-2">Khu vực: <strong className="text-foreground">{ct.workArea}</strong></span>
                        </div>
                        {ct.hsseRequirements && ct.hsseRequirements.length > 0 && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Yêu cầu HSSE trong HĐ:</p>
                            <div className="flex flex-wrap gap-1">
                              {ct.hsseRequirements.map(r => (
                                <span key={r} className="px-1.5 py-0.5 rounded bg-primary/10 text-primary text-xs">{r}</span>
                              ))}
                            </div>
                          </div>
                        )}
                      </Card>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* ══════════════════════════════════════
              TAB 7 – TIÊU CHÍ ĐÁNH GIÁ
          ══════════════════════════════════════ */}
          {tab === 'criteria' && (
            <>
              <div className="p-3 rounded-xl border border-blue-200 bg-blue-50/50 flex items-start gap-2 text-xs text-blue-700">
                <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div>
                  <p><strong>Thang điểm đánh giá HSSE nhà thầu:</strong> Tổng 100 điểm, 5 nhóm tiêu chí chính.</p>
                  <p className="mt-0.5">A: ≥85 · B: 70–84 · C: 55–69 (Có điều kiện) · D: 40–54 (Đình chỉ) · F: &lt;40 (Cấm thi công)</p>
                </div>
              </div>

              {/* Rating thresholds */}
              <div className="grid grid-cols-5 gap-2">
                {([
                  { r: 'A', range: '85–100', label: 'Xuất sắc', desc: 'Được ưu tiên', col: 'bg-green-500' },
                  { r: 'B', range: '70–84', label: 'Tốt', desc: 'Được duyệt', col: 'bg-blue-500' },
                  { r: 'C', range: '55–69', label: 'Đạt', desc: 'Có điều kiện', col: 'bg-yellow-400' },
                  { r: 'D', range: '40–54', label: 'Yếu', desc: 'Tạm đình chỉ', col: 'bg-orange-500' },
                  { r: 'F', range: '<40', label: 'Kém', desc: 'Cấm thi công', col: 'bg-red-600' },
                ] as const).map(item => (
                  <div key={item.r} className="p-3 rounded-xl border border-border text-center">
                    <div className={`w-10 h-10 rounded-xl mx-auto flex items-center justify-center text-white text-lg mb-1.5 ${item.col}`}>{item.r}</div>
                    <p className="text-xs text-foreground">{item.label}</p>
                    <p className="text-[10px] text-muted-foreground">{item.range} điểm</p>
                    <p className="text-[10px] text-muted-foreground">{item.desc}</p>
                  </div>
                ))}
              </div>

              {/* Criteria detail */}
              <div className="space-y-4">
                {SCORING_CRITERIA.map(cat => (
                  <Card key={cat.categoryId} className="p-5">
                    <div className="flex items-start justify-between mb-3 pb-2 border-b border-border">
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-xs">{cat.categoryId}</span>
                          <span className="text-sm text-foreground">{cat.categoryName}</span>
                          <span className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground text-xs">Trọng số {cat.weight}%</span>
                        </div>
                        <p className="text-xs text-muted-foreground">{cat.description}</p>
                      </div>
                      <div className="text-right flex-shrink-0 ml-3">
                        <p className="text-lg text-foreground">{cat.maxScore}</p>
                        <p className="text-xs text-muted-foreground">điểm tối đa</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {cat.items.map(item => (
                        <div key={item.itemId} className="flex items-start justify-between gap-2 p-2.5 rounded-lg border border-border/60 bg-muted/5">
                          <div className="flex items-start gap-2 flex-1 min-w-0">
                            <span className="font-mono text-xs text-muted-foreground flex-shrink-0 pt-0.5">{item.itemId}</span>
                            <p className="text-xs text-foreground">{item.description}</p>
                          </div>
                          <span className="flex-shrink-0 text-xs text-muted-foreground">{item.maxScore} điểm</span>
                        </div>
                      ))}
                    </div>
                    {latestAssessment && (() => {
                      const asmCat = latestAssessment.categories.find(ac => ac.categoryId === cat.categoryId);
                      if (!asmCat) return null;
                      return (
                        <div className="mt-3 pt-2 border-t border-border">
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-muted-foreground">Điểm đánh giá ({fmtDate(latestAssessment.assessmentDate)})</span>
                            <span className={`${asmCat.actualScore / asmCat.maxScore >= 0.7 ? 'text-green-600' : asmCat.actualScore / asmCat.maxScore >= 0.55 ? 'text-yellow-600' : 'text-red-600'}`}>
                              {asmCat.actualScore}/{asmCat.maxScore}
                            </span>
                          </div>
                          <ScoreBar score={asmCat.actualScore} max={asmCat.maxScore} />
                        </div>
                      );
                    })()}
                  </Card>
                ))}
              </div>
            </>
          )}

        </div>

        {/* ── Footer ── */}
        <div className="px-6 py-3 border-t border-border flex items-center justify-between flex-shrink-0 bg-muted/5">
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1 h-8 text-xs"><Download className="w-3.5 h-3.5" />Xuất PDF</Button>
            <Button variant="outline" size="sm" className="gap-1 h-8 text-xs"><Edit2 className="w-3.5 h-3.5" />Cập nhật hồ sơ</Button>
            {c.status !== 'blacklisted' && (
              <Button variant="outline" size="sm" className="gap-1 h-8 text-xs text-green-600 border-green-300">
                <CheckCircle2 className="w-3.5 h-3.5" />Phê duyệt
              </Button>
            )}
          </div>
          <Button variant="outline" size="sm" onClick={onClose} className="h-8">Đóng</Button>
        </div>
      </div>
    </div>
  );
}
