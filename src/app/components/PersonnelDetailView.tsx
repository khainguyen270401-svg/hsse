// ─── Personnel Detail View ────────────────────────────────────────────────────
import { useState } from 'react';
import {
  Employee,
  CERT_STATUS_COLORS, CERT_STATUS_LABELS,
  HEALTH_CLASS_COLORS, HEALTH_CLASS_LABELS,
  EXAM_TYPE_LABELS, EXAM_TYPE_COLORS,
  OCC_DISEASE_STATUS_LABELS, OCC_DISEASE_STATUS_COLORS,
  EXPOSURE_CATEGORY_LABELS, EXPOSURE_CATEGORY_COLORS,
} from './PersonnelTypes';
import { Card } from './ui/card';
import { Button } from './ui/button';
import {
  X, User, Briefcase, MapPin, AlertTriangle, GraduationCap, Shield, Heart,
  Award, Clock, XCircle, CheckCircle2, Calendar, Stethoscope, Activity,
  Wind, ShieldAlert, UserX, Download, Edit2, RefreshCw, ChevronRight,
  TriangleAlert, BadgeCheck, BookOpen, Thermometer, Zap, CircleAlert,
  Paperclip, Info, TrendingUp, TrendingDown, Minus,
} from 'lucide-react';

type Tab = 'profile' | 'training' | 'health' | 'risk';

const TODAY_MS = new Date('2026-04-24').getTime();

function TrendArrow({ a, b }: { a?: number; b?: number }) {
  if (a === undefined || b === undefined) return <Minus className="w-3 h-3 text-muted-foreground inline" />;
  if (b > a) return <TrendingUp className="w-3 h-3 text-red-400 inline" />;
  if (b < a) return <TrendingDown className="w-3 h-3 text-green-400 inline" />;
  return <Minus className="w-3 h-3 text-muted-foreground inline" />;
}

function fmtDate(d?: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('vi-VN');
}
function daysUntil(d: string) {
  return Math.floor((new Date(d).getTime() - TODAY_MS) / 86400000);
}
function calcAge(dob: string) {
  return 2026 - parseInt(dob.slice(0, 4));
}

// ── Section header ────────────────────────────────────────────────────────────
function SH({ icon: Icon, title, color = 'text-primary', right }: {
  icon: React.ElementType; title: string; color?: string; right?: React.ReactNode;
}) {
  return (
    <div className={`flex items-center justify-between pb-2 border-b border-border mb-3 ${color}`}>
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4" /><span className="text-sm">{title}</span>
      </div>
      {right}
    </div>
  );
}

// ── Info row ──────────────────────────────────────────────────────────────────
function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="p-2.5 rounded-lg border border-border bg-muted/5">
      <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
      <p className="text-sm text-foreground">{value}</p>
    </div>
  );
}

// ── Risk level color ──────────────────────────────────────────────────────────
function getRiskColor(score: number) {
  if (score >= 20) return 'bg-red-600 text-white';
  if (score >= 12) return 'bg-orange-500 text-white';
  if (score >= 6) return 'bg-yellow-400 text-gray-900';
  return 'bg-green-400 text-gray-900';
}

// ─── Main Component ────────────────────────────────────────────────────────────
export function PersonnelDetailView({ employee: emp, onClose }: { employee: Employee; onClose: () => void }) {
  const [tab, setTab] = useState<Tab>('profile');
  const [examTypeFilter, setExamTypeFilter] = useState('');

  const TABS: { key: Tab; label: string; icon: React.ElementType; badge?: number | string }[] = [
    { key: 'profile', label: 'Hồ sơ cá nhân', icon: User },
    {
      key: 'training', label: 'Đào tạo & Chứng chỉ', icon: GraduationCap,
      badge: (() => {
        const e = (emp.certificates?.filter(c => c.status === 'expired' || c.status === 'expiring_soon').length ?? 0)
          + (emp.requiredTrainings?.filter(t => t.status === 'expired' || t.status === 'pending').length ?? 0);
        return e || undefined;
      })(),
    },
    {
      key: 'health', label: 'Sức khỏe & BNN', icon: Stethoscope,
      badge: (() => {
        const d = (emp.occDiseases?.length ?? 0) + (emp.canWorkCurrentPosition === false ? 1 : 0);
        return d || undefined;
      })(),
    },
    { key: 'risk', label: 'Rủi ro & BHLĐ', icon: Shield },
  ];

  const pendingTrainings = emp.requiredTrainings?.filter(t => t.status === 'pending' || t.status === 'expired') ?? [];
  const expiredCerts = emp.certificates?.filter(c => c.status === 'expired') ?? [];
  const expiringSoonCerts = emp.certificates?.filter(c => c.status === 'expiring_soon') ?? [];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-background rounded-xl shadow-2xl max-w-4xl w-full max-h-[94vh] overflow-hidden flex flex-col">

        {/* ── Header ── */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-primary/5 flex-shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
              {emp.gender === 'male' ? '👨' : '👩'}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-foreground">{emp.fullName}</h2>
                {emp.healthClassification && (
                  <span className={`px-2 py-0.5 rounded border text-xs ${HEALTH_CLASS_COLORS[emp.healthClassification]}`}>
                    <Heart className="w-3 h-3 inline mr-1" />{emp.healthClassification}
                  </span>
                )}
                {emp.canWorkCurrentPosition === false && (
                  <span className="px-2 py-0.5 rounded text-xs bg-red-100 text-red-700 border border-red-200 flex items-center gap-1">
                    <UserX className="w-3 h-3" />Hạn chế công việc
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {emp.employeeCode} · {emp.position} · {emp.department}
              </p>
              <p className="text-xs text-muted-foreground">
                Khu vực: {emp.workArea} · Vào làm: {fmtDate(emp.hireDate)}
              </p>
            </div>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted flex-shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── Alert banner ── */}
        {(expiredCerts.length > 0 || pendingTrainings.length > 0) && (
          <div className="px-6 py-2.5 border-b border-red-200 bg-red-50 flex items-start gap-2 flex-shrink-0">
            <TriangleAlert className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-red-700">
              {expiredCerts.length > 0 && <span><strong>{expiredCerts.length} chứng chỉ hết hạn</strong>: {expiredCerts.map(c => c.name).join(', ')}. </span>}
              {pendingTrainings.length > 0 && <span><strong>{pendingTrainings.length} đào tạo chưa hoàn thành</strong>: {pendingTrainings.map(t => t.trainingName).join(', ')}.</span>}
            </p>
          </div>
        )}

        {/* ── Tabs ── */}
        <div className="flex border-b border-border flex-shrink-0 overflow-x-auto bg-background">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 px-5 py-3 text-xs border-b-2 flex-shrink-0 transition-colors relative ${tab === t.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
              <t.icon className="w-3.5 h-3.5" />{t.label}
              {t.badge !== undefined && (
                <span className="ml-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center">
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── Content ── */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">

          {/* ════════════════════════════════════════════════════════════
              TAB 1 – HỒ SƠ CÁ NHÂN
          ════════════════════════════════════════════════════════════ */}
          {tab === 'profile' && (
            <>
              <Card className="p-5">
                <SH icon={User} title="Thông tin cá nhân"
                  right={<span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">Nguồn: {emp.syncSource}</span>} />
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
                  <InfoRow label="Mã nhân viên" value={<span className="text-primary font-mono">{emp.employeeCode}</span>} />
                  <InfoRow label="Số CCCD/CMND" value={emp.idNumber} />
                  <InfoRow label="Giới tính" value={emp.gender === 'male' ? 'Nam' : emp.gender === 'female' ? 'Nữ' : 'Khác'} />
                  <InfoRow label="Ngày sinh" value={`${fmtDate(emp.dateOfBirth)} (${calcAge(emp.dateOfBirth)} tuổi)`} />
                  <InfoRow label="Email" value={emp.email ?? 'Chưa cập nhật'} />
                  <InfoRow label="Điện thoại" value={emp.phone ?? 'Chưa cập nhật'} />
                </div>
              </Card>

              <Card className="p-5">
                <SH icon={Briefcase} title="Thông tin công việc" />
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
                  <InfoRow label="Bộ phận" value={emp.department} />
                  <InfoRow label="Vị trí công việc" value={<span className="text-primary">{emp.position}</span>} />
                  <InfoRow label="Khu vực làm việc" value={<span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-muted-foreground" />{emp.workArea}</span>} />
                  <InfoRow label="Ngày vào làm" value={fmtDate(emp.hireDate)} />
                  <InfoRow label="Thâm niên" value={`${new Date().getFullYear() - parseInt(emp.hireDate.slice(0, 4))} năm`} />
                  <InfoRow label="Phân loại sức khỏe" value={
                    emp.healthClassification
                      ? <span className={`px-2 py-0.5 rounded border text-xs ${HEALTH_CLASS_COLORS[emp.healthClassification]}`}>{HEALTH_CLASS_LABELS[emp.healthClassification]}</span>
                      : <span className="text-muted-foreground">Chưa phân loại</span>
                  } />
                </div>
              </Card>

              {/* Chronic diseases / restrictions */}
              {(emp.chronicDiseases?.length || emp.restrictedActivities?.length) ? (
                <Card className="p-5">
                  <SH icon={AlertTriangle} title="Lưu ý sức khỏe & hạn chế" color="text-orange-600" />
                  <div className="space-y-2">
                    {emp.chronicDiseases?.map((d, i) => (
                      <div key={i} className="flex items-center gap-2 p-2.5 rounded-lg border border-orange-200 bg-orange-50 text-xs text-orange-700">
                        <CircleAlert className="w-3.5 h-3.5 flex-shrink-0" />{d}
                      </div>
                    ))}
                    {emp.restrictedActivities?.map((r, i) => (
                      <div key={i} className="flex items-center gap-2 p-2.5 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700">
                        <UserX className="w-3.5 h-3.5 flex-shrink-0" />{r}
                      </div>
                    ))}
                  </div>
                </Card>
              ) : null}

              {emp.lastSyncDate && (
                <p className="text-xs text-muted-foreground text-center flex items-center justify-center gap-1">
                  <RefreshCw className="w-3 h-3 text-primary" />
                  Đồng bộ HRM lần cuối: <strong>{fmtDate(emp.lastSyncDate)}</strong>
                </p>
              )}
            </>
          )}

          {/* ════════════════════════════════════════════════════════════
              TAB 2 – ĐÀO TẠO & CHỨNG CHỈ
          ════════════════════════════════════════════════════════════ */}
          {tab === 'training' && (
            <>
              {/* Certificate summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Tổng chứng chỉ', value: emp.certificates?.length ?? 0, color: 'bg-primary/10 text-primary' },
                  { label: 'Còn hiệu lực', value: emp.certificates?.filter(c => c.status === 'valid' || c.status === 'no_expiry').length ?? 0, color: 'bg-green-100 text-green-700' },
                  { label: 'Sắp hết hạn', value: expiringSoonCerts.length, color: 'bg-yellow-100 text-yellow-700' },
                  { label: 'Hết hạn', value: expiredCerts.length, color: 'bg-red-100 text-red-700' },
                ].map((s, i) => (
                  <div key={i} className={`p-3 rounded-xl text-center ${s.color}`}>
                    <p className="text-xs opacity-80">{s.label}</p>
                    <p className="text-2xl">{s.value}</p>
                  </div>
                ))}
              </div>

              {/* Certificates list */}
              <Card className="p-5">
                <SH icon={Award} title={`Chứng chỉ & Giấy phép (${emp.certificates?.length ?? 0})`} />
                {!emp.certificates?.length ? (
                  <p className="text-center py-8 text-muted-foreground text-sm">Chưa có chứng chỉ nào được ghi nhận.</p>
                ) : (
                  <div className="space-y-2">
                    {emp.certificates.map(cert => {
                      const days = cert.expiryDate ? daysUntil(cert.expiryDate) : null;
                      return (
                        <div key={cert.id}
                          className={`p-3.5 rounded-xl border flex items-start gap-3 transition-colors ${cert.status === 'expired' ? 'border-red-200 bg-red-50/50' : cert.status === 'expiring_soon' ? 'border-yellow-200 bg-yellow-50/50' : 'border-border bg-background'}`}>
                          <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${cert.status === 'expired' ? 'bg-red-100' : cert.status === 'expiring_soon' ? 'bg-yellow-100' : 'bg-green-100'}`}>
                            <Award className={`w-4 h-4 ${cert.status === 'expired' ? 'text-red-600' : cert.status === 'expiring_soon' ? 'text-yellow-600' : 'text-green-600'}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 flex-wrap">
                              <div>
                                <p className="text-sm text-foreground">{cert.name}</p>
                                {cert.certNumber && <p className="text-xs font-mono text-muted-foreground">Số: {cert.certNumber}</p>}
                              </div>
                              <span className={`px-2 py-0.5 rounded border text-xs flex-shrink-0 ${CERT_STATUS_COLORS[cert.status]}`}>
                                {CERT_STATUS_LABELS[cert.status]}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-muted-foreground">
                              <span>Cơ quan cấp: <strong className="text-foreground">{cert.issuer}</strong></span>
                              <span>Cấp ngày: <strong className="text-foreground">{fmtDate(cert.issueDate)}</strong></span>
                              {cert.expiryDate && (
                                <span className={`flex items-center gap-1 ${cert.status === 'expired' ? 'text-red-600' : cert.status === 'expiring_soon' ? 'text-yellow-600' : ''}`}>
                                  <Clock className="w-3 h-3" />
                                  Hết hạn: <strong>{fmtDate(cert.expiryDate)}</strong>
                                  {days !== null && days < 0 && <span className="text-red-600"> (quá hạn {Math.abs(days)} ngày)</span>}
                                  {days !== null && days >= 0 && days <= 60 && <span className="text-yellow-600"> (còn {days} ngày)</span>}
                                </span>
                              )}
                              {cert.relatedPosition && <span>Vị trí: {cert.relatedPosition}</span>}
                              {cert.score && <span>Điểm: <strong className="text-foreground">{cert.score}</strong></span>}
                            </div>
                            {cert.notes && <p className="mt-1 text-xs text-muted-foreground italic">{cert.notes}</p>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>

              {/* Required trainings – compliance status */}
              <Card className="p-5">
                <SH icon={BookOpen} title={`Đào tạo bắt buộc (${emp.requiredTrainings?.length ?? 0} khóa)`} color="text-blue-600" />
                {!emp.requiredTrainings?.length ? (
                  <p className="text-center py-8 text-muted-foreground text-sm">Chưa có yêu cầu đào tạo.</p>
                ) : (
                  <div className="space-y-2">
                    {emp.requiredTrainings.map((t, i) => (
                      <div key={i} className={`p-3 rounded-xl border flex items-center gap-3 ${t.status === 'expired' ? 'border-red-200 bg-red-50/40' : t.status === 'pending' ? 'border-orange-200 bg-orange-50/40' : 'border-border'}`}>
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${t.status === 'completed' ? 'bg-green-100' : t.status === 'expired' ? 'bg-red-100' : 'bg-orange-100'}`}>
                          {t.status === 'completed' ? <CheckCircle2 className="w-4 h-4 text-green-600" /> :
                            t.status === 'expired' ? <XCircle className="w-4 h-4 text-red-600" /> :
                              <Clock className="w-4 h-4 text-orange-600" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm text-foreground">{t.trainingName}</span>
                            <span className={`px-1.5 py-0.5 rounded text-xs ${t.trainingType === 'legal' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                              {t.trainingType === 'legal' ? 'Pháp định' : 'Nội bộ'}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-3 mt-0.5 text-xs text-muted-foreground">
                            {t.completionDate && <span>Hoàn thành: {fmtDate(t.completionDate)}</span>}
                            {t.expiryDate && <span className={t.status === 'expired' ? 'text-red-600' : ''}>Hết hạn: {fmtDate(t.expiryDate)}</span>}
                            {t.validityPeriod && <span>Chu kỳ: {t.validityPeriod}</span>}
                          </div>
                        </div>
                        <span className={`text-xs px-2 py-0.5 rounded flex-shrink-0 ${t.status === 'completed' ? 'bg-green-100 text-green-700' : t.status === 'expired' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>
                          {t.status === 'completed' ? 'Hoàn thành' : t.status === 'expired' ? 'Hết hạn' : 'Chưa hoàn thành'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {/* Training history */}
              <Card className="p-5">
                <SH icon={GraduationCap} title={`Lịch sử tham gia đào tạo (${emp.trainingHistory?.length ?? 0} khóa)`} color="text-primary" />
                {!emp.trainingHistory?.length ? (
                  <p className="text-center py-8 text-muted-foreground text-sm">Chưa có lịch sử đào tạo.</p>
                ) : (
                  <div className="space-y-2">
                    {emp.trainingHistory.map((h, i) => (
                      <div key={h.id} className="p-3.5 rounded-xl border border-border hover:bg-muted/10 transition-colors">
                        <div className="flex items-start gap-3">
                          <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${h.result === 'pass' ? 'bg-green-100' : h.result === 'fail' ? 'bg-red-100' : 'bg-gray-100'}`}>
                            {h.result === 'pass' ? <CheckCircle2 className="w-4 h-4 text-green-600" /> :
                              h.result === 'fail' ? <XCircle className="w-4 h-4 text-red-600" /> :
                                <Clock className="w-4 h-4 text-gray-500" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 flex-wrap">
                              <div>
                                <p className="text-sm text-foreground">{h.courseName}</p>
                                <p className="text-xs font-mono text-muted-foreground">{h.courseCode}</p>
                              </div>
                              <div className="flex items-center gap-1.5 flex-shrink-0">
                                {h.score !== undefined && (
                                  <span className="px-2 py-0.5 rounded bg-primary/5 border border-primary/20 text-xs text-primary">
                                    {h.score}/100
                                  </span>
                                )}
                                <span className={`px-2 py-0.5 rounded text-xs ${h.result === 'pass' ? 'bg-green-100 text-green-700' : h.result === 'fail' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>
                                  {h.result === 'pass' ? '✓ Đạt' : h.result === 'fail' ? '✗ Không đạt' : 'Vắng'}
                                </span>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-3 mt-1 text-xs text-muted-foreground">
                              <span><Calendar className="w-3 h-3 inline mr-0.5" />Hoàn thành: {fmtDate(h.completionDate)}</span>
                              <span>⏱ {h.durationHours}h · Giảng viên: {h.instructor}</span>
                              {h.certExpiryDate && (
                                <span className={`flex items-center gap-1 ${daysUntil(h.certExpiryDate) < 0 ? 'text-red-600' : daysUntil(h.certExpiryDate) < 60 ? 'text-yellow-600' : ''}`}>
                                  <Clock className="w-3 h-3" />Chứng chỉ HH: {fmtDate(h.certExpiryDate)}
                                </span>
                              )}
                              {h.theme && <span className="px-1.5 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-600">{h.theme}</span>}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </>
          )}

          {/* ════════════════════════════════════════════════════════════
              TAB 3 – SỨC KHỎE & BNN
          ════════════════════════════════════════════════════════════ */}
          {tab === 'health' && (
            <>
              {/* Health summary cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className={`p-3 rounded-xl text-center border ${emp.healthClassification ? HEALTH_CLASS_COLORS[emp.healthClassification] : 'border-border'}`}>
                  <p className="text-xs opacity-80">Phân loại SK</p>
                  <p className="text-2xl">{emp.healthClassification ?? '—'}</p>
                  <p className="text-xs opacity-70">{emp.healthClassification ? HEALTH_CLASS_LABELS[emp.healthClassification] : 'Chưa khám'}</p>
                </div>
                <div className="p-3 rounded-xl text-center border border-border bg-muted/5">
                  <p className="text-xs text-muted-foreground">Số lần khám</p>
                  <p className="text-2xl text-foreground">{emp.healthExamHistory?.length ?? 0}</p>
                  <p className="text-xs text-muted-foreground">lần</p>
                </div>
                <div className={`p-3 rounded-xl text-center border ${(emp.occDiseases?.length ?? 0) > 0 ? 'border-orange-200 bg-orange-50' : 'border-border bg-muted/5'}`}>
                  <p className="text-xs text-muted-foreground">Bệnh nghề nghiệp</p>
                  <p className={`text-2xl ${(emp.occDiseases?.length ?? 0) > 0 ? 'text-orange-600' : 'text-foreground'}`}>{emp.occDiseases?.length ?? 0}</p>
                  <p className="text-xs text-muted-foreground">trường hợp</p>
                </div>
                <div className="p-3 rounded-xl text-center border border-border bg-muted/5">
                  <p className="text-xs text-muted-foreground">Kỳ khám tiếp</p>
                  <p className={`text-sm mt-1 ${emp.nextExamDue && daysUntil(emp.nextExamDue) < 0 ? 'text-red-600' : 'text-foreground'}`}>
                    {fmtDate(emp.nextExamDue)}
                  </p>
                  {emp.nextExamDue && daysUntil(emp.nextExamDue) < 0 && (
                    <p className="text-xs text-red-600">Quá hạn {Math.abs(daysUntil(emp.nextExamDue))} ngày</p>
                  )}
                  {emp.nextExamDue && daysUntil(emp.nextExamDue) >= 0 && (
                    <p className="text-xs text-muted-foreground">Còn {daysUntil(emp.nextExamDue)} ngày</p>
                  )}
                </div>
              </div>

              {/* Restrictions */}
              {(emp.canWorkCurrentPosition === false || emp.chronicDiseases?.length) ? (
                <Card className="p-5">
                  <SH icon={UserX} title="Hạn chế sức khỏe & Bệnh mãn tính" color="text-red-600" />
                  <div className="space-y-2">
                    {emp.chronicDiseases?.map((d, i) => (
                      <div key={i} className="flex items-center gap-2 p-2.5 rounded-lg border border-orange-200 bg-orange-50 text-xs text-orange-700">
                        <CircleAlert className="w-3.5 h-3.5 flex-shrink-0" />{d}
                      </div>
                    ))}
                    {emp.restrictedActivities?.map((r, i) => (
                      <div key={i} className="flex items-center gap-2 p-2.5 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700">
                        <UserX className="w-3.5 h-3.5 flex-shrink-0" />{r}
                      </div>
                    ))}
                  </div>
                </Card>
              ) : null}

              {/* Health exam history */}
              <Card className="p-5">
                <SH icon={Stethoscope} title={`Lịch sử khám sức khỏe (${emp.healthExamHistory?.length ?? 0} lần)`} color="text-primary" />
                {/* Exam type filter chips */}
                {(emp.healthExamHistory?.length ?? 0) > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <button onClick={() => setExamTypeFilter('')}
                      className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${!examTypeFilter ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:border-primary/50'}`}>
                      Tất cả ({emp.healthExamHistory?.length ?? 0})
                    </button>
                    {Object.entries(EXAM_TYPE_LABELS).map(([k, v]) => {
                      const cnt = emp.healthExamHistory?.filter(e => e.examType === k).length ?? 0;
                      return cnt > 0 ? (
                        <button key={k} onClick={() => setExamTypeFilter(k)}
                          className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${examTypeFilter === k ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:border-primary/50'}`}>
                          {v} ({cnt})
                        </button>
                      ) : null;
                    })}
                  </div>
                )}
                {!emp.healthExamHistory?.length ? (
                  <p className="text-center py-8 text-muted-foreground text-sm">Chưa có lịch sử khám sức khỏe.</p>
                ) : (
                  <div className="space-y-3">
                    {emp.healthExamHistory
                      .filter(ex => !examTypeFilter || ex.examType === examTypeFilter)
                      .map((ex, i) => (
                      <div key={ex.id} className={`p-4 rounded-xl border ${i === 0 && !examTypeFilter ? 'border-primary/30 bg-primary/5' : 'border-border'}`}>
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${HEALTH_CLASS_COLORS[ex.healthClass]}`}>
                            <span className="text-sm">{ex.healthClass}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between flex-wrap gap-2 mb-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm text-foreground">{fmtDate(ex.examDate)}</span>
                                <span className={`px-1.5 py-0.5 rounded border text-xs ${EXAM_TYPE_COLORS[ex.examType]}`}>{EXAM_TYPE_LABELS[ex.examType]}</span>
                                <span className={`px-1.5 py-0.5 rounded border text-xs ${HEALTH_CLASS_COLORS[ex.healthClass]}`}>{HEALTH_CLASS_LABELS[ex.healthClass]}</span>
                                {i === 0 && !examTypeFilter && <span className="text-xs text-primary font-medium">← Lần gần nhất</span>}
                              </div>
                              {ex.doctorName && <span className="text-xs text-muted-foreground">BS: {ex.doctorName}</span>}
                            </div>
                            <p className="text-xs text-muted-foreground mb-1.5">{ex.facilityName}</p>
                            {/* Vitals */}
                            {(ex.bloodPressure || ex.heartRate || ex.height || ex.weight || ex.vision || ex.hearing || ex.glucose || ex.cholesterol) && (
                              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 mb-2">
                                {ex.bloodPressure && <div className="p-1.5 rounded bg-muted/10 border border-border/50 text-xs text-center"><p className="text-muted-foreground">HA</p><p className="text-foreground">{ex.bloodPressure}</p></div>}
                                {ex.heartRate && <div className="p-1.5 rounded bg-muted/10 border border-border/50 text-xs text-center"><p className="text-muted-foreground">Tim</p><p className="text-foreground">{ex.heartRate} bpm</p></div>}
                                {ex.height && <div className="p-1.5 rounded bg-muted/10 border border-border/50 text-xs text-center"><p className="text-muted-foreground">Cao</p><p className="text-foreground">{ex.height} cm</p></div>}
                                {ex.weight && <div className="p-1.5 rounded bg-muted/10 border border-border/50 text-xs text-center"><p className="text-muted-foreground">Nặng</p><p className="text-foreground">{ex.weight} kg</p></div>}
                                {ex.vision && <div className="p-1.5 rounded bg-muted/10 border border-border/50 text-xs text-center"><p className="text-muted-foreground">Thị lực</p><p className="text-foreground">{ex.vision}</p></div>}
                                {ex.hearing && <div className="p-1.5 rounded bg-muted/10 border border-border/50 text-xs text-center"><p className="text-muted-foreground">Thính lực</p><p className="text-foreground">{ex.hearing}</p></div>}
                                {ex.glucose !== undefined && <div className={`p-1.5 rounded border text-xs text-center ${ex.glucose >= 100 ? 'bg-orange-50 border-orange-200' : 'bg-muted/10 border-border/50'}`}><p className="text-muted-foreground">Glucose</p><p className={ex.glucose >= 100 ? 'text-orange-600' : 'text-foreground'}>{ex.glucose}</p></div>}
                                {ex.cholesterol !== undefined && <div className={`p-1.5 rounded border text-xs text-center ${ex.cholesterol >= 200 ? 'bg-orange-50 border-orange-200' : 'bg-muted/10 border-border/50'}`}><p className="text-muted-foreground">Chol.</p><p className={ex.cholesterol >= 200 ? 'text-orange-600' : 'text-foreground'}>{ex.cholesterol}</p></div>}
                              </div>
                            )}
                            {ex.specialistResult && (
                              <div className="p-2.5 rounded-lg bg-cyan-50 border border-cyan-200 text-xs text-cyan-700 mb-1.5">
                                <p className="text-muted-foreground mb-0.5">Kết quả chuyên khoa:</p><p>{ex.specialistResult}</p>
                              </div>
                            )}
                            <div className="p-2.5 rounded-lg bg-muted/10 border border-border/50 text-xs mb-1.5">
                              <p className="text-muted-foreground mb-0.5">Kết luận:</p>
                              <p className="text-foreground">{ex.conclusion}</p>
                            </div>
                            {ex.recommendations && (
                              <div className="p-2.5 rounded-lg bg-yellow-50 border border-yellow-200 text-xs text-yellow-700">
                                <p><strong>Khuyến nghị:</strong> {ex.recommendations}</p>
                              </div>
                            )}
                            {ex.followUpRequired && ex.followUpDate && (
                              <div className="mt-1.5 flex items-center gap-2 p-2 rounded-lg bg-orange-50 border border-orange-200 text-xs text-orange-700">
                                <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                                Cần tái khám: <strong>{fmtDate(ex.followUpDate)}</strong>
                              </div>
                            )}
                            {ex.attachments?.length ? (
                              <div className="flex gap-1 mt-1.5 flex-wrap">
                                {ex.attachments.map((att, j) => (
                                  <span key={j} className="flex items-center gap-1 px-2 py-0.5 rounded border border-border bg-muted/10 text-xs text-primary cursor-pointer hover:bg-primary/10">
                                    <Paperclip className="w-3 h-3" />{att}
                                  </span>
                                ))}
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {/* ── Vital Signs Trend Table ── */}
              {(emp.healthExamHistory?.length ?? 0) >= 2 && (
                <Card className="p-5">
                  <SH icon={Activity} title="Lịch sử theo dõi diễn biến chỉ số sức khỏe" color="text-blue-600"
                    right={<span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">Xu hướng qua {emp.healthExamHistory!.length} kỳ khám</span>} />
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border border-border rounded-lg overflow-hidden">
                      <thead className="bg-muted/20">
                        <tr className="text-muted-foreground">
                          <th className="text-left py-2 px-2.5">Ngày khám</th>
                          <th className="text-center py-2 px-2">Loại</th>
                          <th className="text-center py-2 px-2">SK</th>
                          <th className="text-center py-2 px-2">Huyết áp</th>
                          <th className="text-center py-2 px-2">Tim</th>
                          <th className="text-center py-2 px-2">Nặng (kg)</th>
                          <th className="text-center py-2 px-2">BMI</th>
                          <th className="text-center py-2 px-2">Glucose</th>
                          <th className="text-center py-2 px-2">Chol.</th>
                          <th className="text-left py-2 px-2">Thị lực</th>
                          <th className="text-left py-2 px-2">Thính lực</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[...emp.healthExamHistory!]
                          .sort((a, b) => a.examDate.localeCompare(b.examDate))
                          .map((ex, i, arr) => {
                            const prev = i > 0 ? arr[i - 1] : null;
                            const bmiVal = ex.height && ex.weight ? +(ex.weight / ((ex.height / 100) ** 2)).toFixed(1) : null;
                            const prevBmi = prev?.height && prev?.weight ? +(prev.weight / ((prev.height / 100) ** 2)).toFixed(1) : null;
                            const bpSys = ex.bloodPressure ? parseInt(ex.bloodPressure.split('/')[0]) : null;
                            const prevBpSys = prev?.bloodPressure ? parseInt(prev.bloodPressure.split('/')[0]) : null;
                            const isLatest = i === arr.length - 1;
                            return (
                              <tr key={ex.id} className={`border-t border-border ${isLatest ? 'bg-primary/5' : ''}`}>
                                <td className="py-2 px-2.5 text-muted-foreground whitespace-nowrap">{fmtDate(ex.examDate)}</td>
                                <td className="py-2 px-2 text-center">
                                  <span className={`px-1 py-0.5 rounded border text-[10px] ${EXAM_TYPE_COLORS[ex.examType]}`}>
                                    {EXAM_TYPE_LABELS[ex.examType].replace('Khám ', '')}
                                  </span>
                                </td>
                                <td className="py-2 px-2 text-center">
                                  <div className="flex items-center justify-center gap-0.5">
                                    <span className={`px-1.5 py-0.5 rounded border text-xs ${HEALTH_CLASS_COLORS[ex.healthClass]}`}>{ex.healthClass}</span>
                                    {prev && prev.healthClass !== ex.healthClass && <span className="text-[10px] text-red-500">↓</span>}
                                  </div>
                                </td>
                                <td className={`py-2 px-2 text-center ${bpSys && bpSys >= 130 ? 'text-red-600' : 'text-muted-foreground'}`}>
                                  <div className="flex items-center justify-center gap-0.5">
                                    {ex.bloodPressure ?? '—'}
                                    {prev && bpSys !== null && prevBpSys !== null && <TrendArrow a={prevBpSys} b={bpSys} />}
                                  </div>
                                </td>
                                <td className="py-2 px-2 text-center text-muted-foreground">
                                  <div className="flex items-center justify-center gap-0.5">
                                    {ex.heartRate ?? '—'}
                                    {prev?.heartRate && ex.heartRate && <TrendArrow a={prev.heartRate} b={ex.heartRate} />}
                                  </div>
                                </td>
                                <td className="py-2 px-2 text-center text-muted-foreground">
                                  <div className="flex items-center justify-center gap-0.5">
                                    {ex.weight ?? '—'}
                                    {prev?.weight && ex.weight && <TrendArrow a={prev.weight} b={ex.weight} />}
                                  </div>
                                </td>
                                <td className={`py-2 px-2 text-center ${bmiVal && bmiVal >= 25 ? 'text-orange-500' : 'text-muted-foreground'}`}>
                                  <div className="flex items-center justify-center gap-0.5">
                                    {bmiVal ?? '—'}
                                    {prevBmi && bmiVal && <TrendArrow a={prevBmi} b={bmiVal} />}
                                  </div>
                                </td>
                                <td className={`py-2 px-2 text-center ${ex.glucose !== undefined && ex.glucose >= 100 ? 'text-orange-500' : 'text-muted-foreground'}`}>
                                  <div className="flex items-center justify-center gap-0.5">
                                    {ex.glucose ?? '—'}
                                    {prev?.glucose && ex.glucose && <TrendArrow a={prev.glucose} b={ex.glucose} />}
                                  </div>
                                </td>
                                <td className={`py-2 px-2 text-center ${ex.cholesterol !== undefined && ex.cholesterol >= 200 ? 'text-orange-500' : 'text-muted-foreground'}`}>
                                  <div className="flex items-center justify-center gap-0.5">
                                    {ex.cholesterol ?? '—'}
                                    {prev?.cholesterol && ex.cholesterol && <TrendArrow a={prev.cholesterol} b={ex.cholesterol} />}
                                  </div>
                                </td>
                                <td className="py-2 px-2 text-muted-foreground text-[10px]">{ex.vision ?? '—'}</td>
                                <td className="py-2 px-2 text-muted-foreground text-[10px]">{ex.hearing ?? '—'}</td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1.5 text-right flex items-center justify-end gap-2 flex-wrap">
                    <span><TrendingUp className="w-3 h-3 inline text-red-400 mr-0.5" />Tăng</span>
                    <span><TrendingDown className="w-3 h-3 inline text-green-400 mr-0.5" />Giảm so với kỳ trước</span>
                    <span>🟠 BMI≥25 · 🔴 HA≥130 · 🟠 Glucose≥100</span>
                  </p>
                </Card>
              )}

              {/* OCC Exposures */}
              {(emp.occExposures?.length ?? 0) > 0 && (
                <Card className="p-5">
                  <SH icon={Wind} title={`Tiếp xúc nghề nghiệp (${emp.occExposures!.length} yếu tố)`} color="text-orange-600" />
                  <div className="space-y-3">
                    {emp.occExposures!.map((exp, i) => (
                      <div key={i} className="p-3.5 rounded-xl border border-border">
                        <div className="flex items-start gap-3">
                          <span className={`px-2 py-1 rounded border text-xs flex-shrink-0 ${EXPOSURE_CATEGORY_COLORS[exp.category]}`}>
                            {EXPOSURE_CATEGORY_LABELS[exp.category]}
                          </span>
                          <div className="flex-1">
                            <p className="text-sm text-foreground mb-1">{exp.factor}</p>
                            <div className="flex gap-4 text-xs mb-2">
                              <span><span className="text-muted-foreground">Mức độ:</span> <strong className="text-foreground">{exp.level}</strong></span>
                              <span><span className="text-muted-foreground">Thời gian:</span> <strong className="text-foreground">{exp.exposureYears} năm</strong></span>
                            </div>
                            <div className="space-y-1 text-xs">
                              <p className="text-muted-foreground">Bệnh nghề nghiệp liên quan:</p>
                              <div className="flex flex-wrap gap-1">
                                {exp.relatedDiseases.map((d, j) => (
                                  <span key={j} className="px-2 py-0.5 rounded bg-orange-50 border border-orange-200 text-orange-700">{d}</span>
                                ))}
                              </div>
                              {exp.examItems?.length ? (
                                <>
                                  <p className="text-muted-foreground mt-1">Danh mục khám theo dõi:</p>
                                  <div className="flex flex-wrap gap-1">
                                    {exp.examItems.map((item, j) => (
                                      <span key={j} className="px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-700">{item}</span>
                                    ))}
                                  </div>
                                </>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* OCC Diseases */}
              {(emp.occDiseases?.length ?? 0) > 0 && (
                <Card className="p-5">
                  <SH icon={ShieldAlert} title={`Bệnh nghề nghiệp (${emp.occDiseases!.length})`} color="text-red-600" />
                  <div className="space-y-3">
                    {emp.occDiseases!.map(od => (
                      <div key={od.id} className="p-3.5 rounded-xl border border-orange-200 bg-orange-50/30">
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                            <AlertTriangle className="w-4 h-4 text-orange-600" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <span className="text-sm text-foreground">{od.diseaseName}</span>
                              <span className="font-mono text-xs text-muted-foreground">{od.diseaseCode}</span>
                              <span className={`px-1.5 py-0.5 rounded text-xs ${OCC_DISEASE_STATUS_COLORS[od.status]}`}>{OCC_DISEASE_STATUS_LABELS[od.status]}</span>
                            </div>
                            <p className="text-xs text-muted-foreground">Cơ sở chẩn đoán: {od.diagnosisFacility} · Ngày: {fmtDate(od.diagnosisDate)}</p>
                            {od.relatedFactors?.length ? (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {od.relatedFactors.map((f, i) => <span key={i} className="px-2 py-0.5 rounded bg-orange-50 border border-orange-200 text-orange-700 text-xs">{f}</span>)}
                              </div>
                            ) : null}
                            {od.disabilityRate !== undefined && (
                              <p className="text-xs text-red-600 mt-1">Tỷ lệ suy giảm KNLĐ: <strong>{od.disabilityRate}%</strong></p>
                            )}
                            {od.notes && <p className="text-xs text-muted-foreground italic mt-1">{od.notes}</p>}
                            {od.legalDocuments?.length ? (
                              <div className="flex gap-1 mt-1.5 flex-wrap">
                                {od.legalDocuments.map((doc, i) => (
                                  <span key={i} className="flex items-center gap-1 px-2 py-0.5 rounded border border-border bg-muted/10 text-xs text-primary cursor-pointer">
                                    <Paperclip className="w-3 h-3" />{doc}
                                  </span>
                                ))}
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* No health data placeholder */}
              {!emp.healthExamHistory?.length && !emp.occDiseases?.length && !emp.occExposures?.length && (
                <div className="py-12 text-center text-muted-foreground text-sm">
                  <Stethoscope className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>Chưa có dữ liệu sức khỏe cho nhân viên này.</p>
                </div>
              )}
            </>
          )}

          {/* ════════════════════════════════════════════════════════════
              TAB 4 – RỦI RO & BHLĐ
          ════════════════════════════════════════════════════════════ */}
          {tab === 'risk' && (
            <>
              {/* Risks */}
              <Card className="p-5">
                <SH icon={AlertTriangle} title={`Rủi ro được gán theo vị trí (${emp.assignedRisks?.length ?? 0})`} color="text-orange-600" />
                {!emp.assignedRisks?.length ? (
                  <p className="text-center py-8 text-muted-foreground text-sm">Chưa có rủi ro nào được gán.</p>
                ) : (
                  <div className="space-y-2">
                    {emp.assignedRisks.map((risk, i) => (
                      <div key={i} className="p-3.5 rounded-xl border border-border flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${getRiskColor(risk.riskScore)}`}>
                          <span className="text-lg leading-none">{risk.riskScore}</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-mono text-primary">{risk.riskCode}</span>
                            <span className={`px-1.5 py-0.5 rounded text-xs ${risk.riskScore >= 12 ? 'bg-red-100 text-red-700' : risk.riskScore >= 6 ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>{risk.riskLevel}</span>
                          </div>
                          <p className="text-sm text-foreground mt-0.5">{risk.activity}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {/* PPE */}
              <Card className="p-5">
                <SH icon={Shield} title={`Bảo hộ lao động (PPE) – ${emp.assignedPPE?.length ?? 0} loại`} color="text-green-600" />
                {!emp.assignedPPE?.length ? (
                  <p className="text-center py-8 text-muted-foreground text-sm">Chưa có PPE được cấp phát.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {emp.assignedPPE.map((ppe, i) => {
                      const daysLeft = ppe.nextReplacement ? daysUntil(ppe.nextReplacement) : null;
                      const isExpiringSoon = daysLeft !== null && daysLeft < 60;
                      const isExpired = daysLeft !== null && daysLeft < 0;
                      return (
                        <div key={i} className={`p-3.5 rounded-xl border ${isExpired ? 'border-red-200 bg-red-50/30' : isExpiringSoon ? 'border-yellow-200 bg-yellow-50/30' : 'border-border'}`}>
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <p className="text-sm text-foreground">{ppe.ppeName}</p>
                            <span className="px-1.5 py-0.5 rounded text-xs bg-muted text-muted-foreground flex-shrink-0">{ppe.ppeType}</span>
                          </div>
                          <div className="space-y-0.5 text-xs text-muted-foreground">
                            {ppe.issuedDate && <div className="flex justify-between"><span>Ngày cấp:</span><span>{fmtDate(ppe.issuedDate)}</span></div>}
                            {ppe.nextReplacement && (
                              <div className={`flex justify-between ${isExpired ? 'text-red-600' : isExpiringSoon ? 'text-yellow-600' : ''}`}>
                                <span>Thay thế tiếp:</span>
                                <span>{fmtDate(ppe.nextReplacement)} {isExpired ? '⚠️' : isExpiringSoon ? '⏰' : ''}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </>
          )}

        </div>

        {/* ── Footer ── */}
        <div className="px-6 py-3 border-t border-border flex items-center justify-between flex-shrink-0 bg-muted/5">
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1 h-8 text-xs"><Download className="w-3.5 h-3.5" />Xuất hồ sơ PDF</Button>
            <Button variant="outline" size="sm" className="gap-1 h-8 text-xs"><Edit2 className="w-3.5 h-3.5" />Chỉnh sửa</Button>
          </div>
          <Button variant="outline" size="sm" onClick={onClose} className="h-8">Đóng</Button>
        </div>
      </div>
    </div>
  );
}
