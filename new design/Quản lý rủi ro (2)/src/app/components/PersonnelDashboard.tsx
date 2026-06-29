// ─── Personnel Dashboard ──────────────────────────────────────────────────────
import { useState, useMemo } from 'react';
import {
  Employee,
  CERT_STATUS_COLORS,
  CERT_STATUS_LABELS,
  HEALTH_CLASS_COLORS,
  HEALTH_CLASS_LABELS,
} from './PersonnelTypes';
import { Card } from './ui/card';
import { Button } from './ui/button';
import {
  Eye, Users, AlertTriangle, GraduationCap, ShieldCheck, RefreshCw,
  Search, Heart, BadgeCheck, Clock, XCircle, Filter, ChevronDown,
  Stethoscope, Award, TriangleAlert, CheckCircle2, UserX, CalendarCheck,
} from 'lucide-react';
import { HealthExamManagement } from './HealthExamManagement';

interface PersonnelDashboardProps {
  employees: Employee[];
  onViewEmployee: (employee: Employee) => void;
  onSyncFromHRM?: () => void;
}

const TODAY = new Date('2026-04-24');
const TODAY_MS = TODAY.getTime();
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
const SIXTY_DAYS_MS = 60 * 24 * 60 * 60 * 1000;

function daysUntil(d: string) {
  return Math.floor((new Date(d).getTime() - TODAY_MS) / 86400000);
}
function fmtDate(d?: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('vi-VN');
}

function StatCard({
  icon: Icon, label, value, sub, color, urgent, onClick,
}: {
  icon: React.ElementType; label: string; value: string | number;
  sub?: string; color: string; urgent?: boolean; onClick?: () => void;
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

type DashboardView = 'personnel' | 'exam_management';

export function PersonnelDashboard({ employees, onViewEmployee, onSyncFromHRM }: PersonnelDashboardProps) {
  const [view, setView] = useState<DashboardView>('personnel');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [healthFilter, setHealthFilter] = useState('');
  const [certFilter, setCertFilter] = useState('');
  const [quickFilter, setQuickFilter] = useState<'all' | 'cert_expiring' | 'cert_expired' | 'health_issue' | 'training_pending'>('all');

  const departments = useMemo(() => {
    const s = new Set(employees.map(e => e.department));
    return Array.from(s).sort();
  }, [employees]);

  // ── Stats ──────────────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    let certExpired = 0, certExpiringSoon = 0, healthIssue = 0, trainingPending = 0, restrictedWork = 0;
    employees.forEach(e => {
      e.certificates?.forEach(c => {
        if (c.status === 'expired') certExpired++;
        if (c.status === 'expiring_soon') certExpiringSoon++;
      });
      if (e.healthClassification === 'IV' || e.healthClassification === 'V') healthIssue++;
      if (!e.canWorkCurrentPosition) restrictedWork++;
      if (e.requiredTrainings?.some(t => t.status === 'pending' || t.status === 'expired')) trainingPending++;
    });
    return { certExpired, certExpiringSoon, healthIssue, trainingPending, restrictedWork };
  }, [employees]);

  // ── Filter logic ──────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return employees.filter(e => {
      // Quick filter
      if (quickFilter === 'cert_expiring') {
        if (!e.certificates?.some(c => c.status === 'expiring_soon' || c.status === 'expired')) return false;
      }
      if (quickFilter === 'cert_expired') {
        if (!e.certificates?.some(c => c.status === 'expired')) return false;
      }
      if (quickFilter === 'health_issue') {
        if (e.healthClassification !== 'IV' && e.healthClassification !== 'V' && e.canWorkCurrentPosition !== false) return false;
      }
      if (quickFilter === 'training_pending') {
        if (!e.requiredTrainings?.some(t => t.status === 'pending' || t.status === 'expired')) return false;
      }
      // Text search
      if (search) {
        const q = search.toLowerCase();
        if (
          !e.fullName.toLowerCase().includes(q) &&
          !e.employeeCode.toLowerCase().includes(q) &&
          !e.position.toLowerCase().includes(q) &&
          !e.department.toLowerCase().includes(q)
        ) return false;
      }
      // Department
      if (deptFilter && e.department !== deptFilter) return false;
      // Health class
      if (healthFilter && e.healthClassification !== healthFilter) return false;
      // Cert status
      if (certFilter) {
        if (!e.certificates?.some(c => c.status === certFilter)) return false;
      }
      return true;
    });
  }, [employees, search, deptFilter, healthFilter, certFilter, quickFilter]);

  const getCertSummary = (e: Employee) => {
    const certs = e.certificates || [];
    const expired = certs.filter(c => c.status === 'expired').length;
    const expiring = certs.filter(c => c.status === 'expiring_soon').length;
    const valid = certs.filter(c => c.status === 'valid').length;
    return { total: certs.length, expired, expiring, valid };
  };

  const getHealthBadge = (cls?: string) => {
    if (!cls) return { label: 'Chưa khám', color: 'bg-gray-100 text-gray-600' };
    return {
      label: HEALTH_CLASS_LABELS[cls] ?? cls,
      color: HEALTH_CLASS_COLORS[cls] ?? 'bg-gray-100 text-gray-600',
    };
  };

  const getExpiringCertDays = (e: Employee) => {
    const certs = e.certificates?.filter(c => c.status === 'expiring_soon' && c.expiryDate) ?? [];
    if (certs.length === 0) return null;
    return Math.min(...certs.map(c => daysUntil(c.expiryDate!)));
  };

  const highRiskCount = employees.filter(e => e.assignedRisks?.some(r => r.riskScore >= 12)).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2>Quản lý Nhân sự</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Hồ sơ nhân viên · Đào tạo & Chứng chỉ · Sức khỏe nghề nghiệp</p>
        </div>
        {onSyncFromHRM && (
          <Button onClick={onSyncFromHRM} className="gap-2">
            <RefreshCw className="w-4 h-4" />Đồng bộ từ HRM
          </Button>
        )}
      </div>

      {/* View switcher tabs */}
      <div className="flex gap-0.5 border-b border-border">
        <button onClick={() => setView('personnel')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-xs border-b-2 flex-shrink-0 transition-colors ${view === 'personnel' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
          <Users className="w-3.5 h-3.5" />Danh sách Nhân sự
        </button>
        <button onClick={() => setView('exam_management')}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-xs border-b-2 flex-shrink-0 transition-colors ${view === 'exam_management' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
          <CalendarCheck className="w-3.5 h-3.5" />Kế hoạch & Lịch sử Khám SK
        </button>
      </div>

      {/* Health Exam Management view */}
      {view === 'exam_management' && <HealthExamManagement />}

      {/* Personnel list view */}
      {view === 'personnel' && <>
      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard icon={Users} label="Tổng nhân viên" value={employees.length}
          sub={`Nam: ${employees.filter(e => e.gender === 'male').length} · Nữ: ${employees.filter(e => e.gender === 'female').length}`}
          color="bg-blue-100 text-blue-600"
          onClick={() => setQuickFilter('all')} />
        <StatCard icon={XCircle} label="Chứng chỉ hết hạn" value={stats.certExpired}
          sub="Cần gia hạn ngay" color="bg-red-100 text-red-600" urgent={stats.certExpired > 0}
          onClick={() => setQuickFilter('cert_expired')} />
        <StatCard icon={Clock} label="Chứng chỉ sắp hết hạn" value={stats.certExpiringSoon}
          sub="Trong 60 ngày tới" color="bg-yellow-100 text-yellow-600" urgent={stats.certExpiringSoon > 0}
          onClick={() => setQuickFilter('cert_expiring')} />
        <StatCard icon={GraduationCap} label="Đào tạo cần hoàn thành" value={stats.trainingPending}
          sub="Pending / Expired" color="bg-orange-100 text-orange-600"
          onClick={() => setQuickFilter('training_pending')} />
        <StatCard icon={Stethoscope} label="Sức khỏe cần chú ý" value={stats.healthIssue}
          sub="Loại IV / V" color="bg-purple-100 text-purple-600"
          onClick={() => setQuickFilter('health_issue')} />
        <StatCard icon={AlertTriangle} label="Rủi ro cao" value={highRiskCount}
          sub="Điểm rủi ro ≥ 12" color="bg-rose-100 text-rose-600"
          onClick={() => setQuickFilter('all')} />
      </div>

      {/* Urgent alert banner */}
      {(stats.certExpired > 0 || stats.certExpiringSoon > 0 || stats.restrictedWork > 0) && (
        <div className="p-3 rounded-xl border border-red-200 bg-red-50 flex items-start gap-3">
          <TriangleAlert className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-red-700 space-y-0.5">
            {stats.certExpired > 0 && <p><strong>{stats.certExpired} chứng chỉ đã hết hạn</strong> — cần gia hạn / đào tạo lại ngay.</p>}
            {stats.certExpiringSoon > 0 && <p><strong>{stats.certExpiringSoon} chứng chỉ sắp hết hạn</strong> trong 60 ngày tới — cần lên kế hoạch tái đào tạo.</p>}
            {stats.restrictedWork > 0 && <p><strong>{stats.restrictedWork} NLĐ bị hạn chế công việc</strong> theo kết luận sức khỏe.</p>}
          </div>
        </div>
      )}

      {/* Main table card */}
      <Card className="p-5">
        {/* Filter row */}
        <div className="flex flex-wrap gap-2 mb-4">
          {/* Search */}
          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Tìm tên, mã NV, vị trí..."
              className="w-full pl-9 pr-3 py-2 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          {/* Dept filter */}
          <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)}
            className="px-3 py-2 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary">
            <option value="">Tất cả bộ phận</option>
            {departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          {/* Health filter */}
          <select value={healthFilter} onChange={e => setHealthFilter(e.target.value)}
            className="px-3 py-2 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary">
            <option value="">Phân loại SK</option>
            {['I', 'II', 'III', 'IV', 'V'].map(c => <option key={c} value={c}>{HEALTH_CLASS_LABELS[c]}</option>)}
          </select>
          {/* Cert status filter */}
          <select value={certFilter} onChange={e => setCertFilter(e.target.value)}
            className="px-3 py-2 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary">
            <option value="">Trạng thái chứng chỉ</option>
            <option value="expired">Hết hạn</option>
            <option value="expiring_soon">Sắp hết hạn</option>
            <option value="valid">Còn hiệu lực</option>
          </select>
          {/* Quick filter pills */}
          {quickFilter !== 'all' && (
            <button onClick={() => setQuickFilter('all')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-md bg-primary/10 text-primary text-sm border border-primary/30 hover:bg-primary/20">
              <XCircle className="w-3.5 h-3.5" />Xoá lọc nhanh
            </button>
          )}
        </div>

        {/* Quick filter tabs */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {([
            { key: 'all', label: `Tất cả (${employees.length})` },
            { key: 'cert_expired', label: `🔴 CC hết hạn (${stats.certExpired})` },
            { key: 'cert_expiring', label: `🟡 CC sắp hết hạn (${stats.certExpiringSoon})` },
            { key: 'training_pending', label: `📚 Cần đào tạo (${stats.trainingPending})` },
            { key: 'health_issue', label: `🏥 SK cần chú ý (${stats.healthIssue})` },
          ] as const).map(f => (
            <button key={f.key} onClick={() => setQuickFilter(f.key)}
              className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${quickFilter === f.key ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:border-primary/40'}`}>
              {f.label}
            </button>
          ))}
        </div>

        <div className="text-xs text-muted-foreground mb-3">Hiển thị {filtered.length} / {employees.length} nhân viên</div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="text-left py-2.5 px-3">Mã NV</th>
                <th className="text-left py-2.5 px-3">Họ tên</th>
                <th className="text-left py-2.5 px-3">Bộ phận / Vị trí</th>
                <th className="text-center py-2.5 px-3">Chứng chỉ</th>
                <th className="text-center py-2.5 px-3">Đào tạo</th>
                <th className="text-center py-2.5 px-3">Phân loại SK</th>
                <th className="text-center py-2.5 px-3">BNN</th>
                <th className="text-center py-2.5 px-3">Rủi ro</th>
                <th className="text-center py-2.5 px-3">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-10 text-muted-foreground text-sm">
                    Không tìm thấy nhân viên phù hợp với bộ lọc đã chọn.
                  </td>
                </tr>
              ) : (
                filtered.map(emp => {
                  const certSummary = getCertSummary(emp);
                  const health = getHealthBadge(emp.healthClassification);
                  const highRisk = emp.assignedRisks?.filter(r => r.riskScore >= 12).length ?? 0;
                  const pendingTrain = emp.requiredTrainings?.filter(t => t.status === 'pending' || t.status === 'expired').length ?? 0;
                  const occDiseases = emp.occDiseases?.length ?? 0;
                  const daysToExpiry = getExpiringCertDays(emp);
                  const restricted = emp.canWorkCurrentPosition === false;

                  return (
                    <tr key={emp.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                      {/* Code */}
                      <td className="py-3 px-3">
                        <span className="font-mono text-xs text-primary">{emp.employeeCode}</span>
                      </td>
                      {/* Name */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-sm">
                            {emp.gender === 'male' ? '👨' : '👩'}
                          </div>
                          <div>
                            <p className="text-sm text-foreground">{emp.fullName}</p>
                            <p className="text-xs text-muted-foreground">{emp.gender === 'male' ? 'Nam' : 'Nữ'} · {new Date().getFullYear() - parseInt(emp.dateOfBirth.slice(0, 4))} tuổi</p>
                          </div>
                        </div>
                      </td>
                      {/* Dept / Position */}
                      <td className="py-3 px-3">
                        <p className="text-xs text-foreground">{emp.position}</p>
                        <p className="text-xs text-muted-foreground">{emp.department}</p>
                      </td>
                      {/* Certificates */}
                      <td className="py-3 px-3 text-center">
                        {certSummary.total === 0 ? (
                          <span className="text-xs text-muted-foreground">—</span>
                        ) : (
                          <div className="flex flex-col items-center gap-1">
                            {certSummary.expired > 0 && (
                              <span className="px-2 py-0.5 rounded text-xs bg-red-100 text-red-700 border border-red-200 flex items-center gap-1">
                                <XCircle className="w-3 h-3" />{certSummary.expired} hết hạn
                              </span>
                            )}
                            {certSummary.expiring > 0 && (
                              <span className="px-2 py-0.5 rounded text-xs bg-yellow-100 text-yellow-700 border border-yellow-200 flex items-center gap-1">
                                <Clock className="w-3 h-3" />{certSummary.expiring} sắp hết
                                {daysToExpiry !== null && <span>({daysToExpiry}n)</span>}
                              </span>
                            )}
                            {certSummary.expired === 0 && certSummary.expiring === 0 && (
                              <span className="px-2 py-0.5 rounded text-xs bg-green-100 text-green-700 border border-green-200 flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />{certSummary.valid} hợp lệ
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      {/* Training */}
                      <td className="py-3 px-3 text-center">
                        {pendingTrain > 0 ? (
                          <span className="px-2 py-0.5 rounded text-xs bg-orange-100 text-orange-700 border border-orange-200">
                            {pendingTrain} cần hoàn thành
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-xs bg-green-100 text-green-700 border border-green-200">
                            {emp.requiredTrainings?.length ?? 0} hoàn thành
                          </span>
                        )}
                      </td>
                      {/* Health */}
                      <td className="py-3 px-3 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span className={`px-2 py-0.5 rounded text-xs border ${health.color}`}>
                            {health.label}
                          </span>
                          {restricted && (
                            <span className="flex items-center gap-0.5 text-xs text-red-600">
                              <UserX className="w-3 h-3" />Hạn chế
                            </span>
                          )}
                          {emp.nextExamDue && (
                            <span className="text-xs text-muted-foreground">Kỳ: {fmtDate(emp.nextExamDue)}</span>
                          )}
                        </div>
                      </td>
                      {/* OCC Disease */}
                      <td className="py-3 px-3 text-center">
                        {occDiseases > 0 ? (
                          <span className="px-2 py-0.5 rounded text-xs bg-orange-100 text-orange-700 border border-orange-200">
                            {occDiseases} BNN
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      {/* Risk */}
                      <td className="py-3 px-3 text-center">
                        {highRisk > 0 ? (
                          <span className="px-2 py-0.5 rounded text-xs bg-red-100 text-red-700 border border-red-200">
                            {highRisk} rủi ro cao
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">{emp.assignedRisks?.length ?? 0} rủi ro</span>
                        )}
                      </td>
                      {/* Action */}
                      <td className="py-3 px-3 text-center">
                        <Button size="sm" variant="ghost" onClick={() => onViewEmployee(emp)}
                          className="gap-1 h-8 text-xs">
                          <Eye className="w-3.5 h-3.5" />Xem
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
      </>}
    </div>
  );
}
