import { useState, useMemo } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  GraduationCap,
  Users,
  Building2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Filter,
  Bell,
  BarChart3,
  BookOpen,
  Award,
  Calendar,
  ChevronDown,
  ChevronUp,
  FileText,
  TrendingUp,
  XCircle,
  RefreshCw,
  Table2,
  ClipboardList,
  Zap,
  UserCheck,
  UserX,
  Medal,
  ShieldCheck,
} from 'lucide-react';
import { TrainingMatrixView } from './TrainingMatrixView';
import { TrainingPositionSuggest } from './TrainingPositionSuggest';
import {
  TrainingCourse,
  TrainingPlan,
  SAMPLE_COURSES,
  SAMPLE_PLANS,
  DEPT_STATS,
  COURSE_CATEGORY_LABELS,
  COURSE_CATEGORY_COLORS,
  COURSE_STATUS_LABELS,
  COURSE_STATUS_COLORS,
  CERT_STATUS_LABELS,
  CERT_STATUS_COLORS,
  RESULT_LABELS,
  RESULT_COLORS,
  AUDIENCE_LABELS,
  AUDIENCE_COLORS,
  THEME_LABELS,
} from './TrainingTypes';

interface TrainingDashboardProps {
  onCreateCourse: () => void;
  onRecordResult: (course: TrainingCourse) => void;
}

type DashTab = 'overview' | 'plans' | 'matrix' | 'suggest' | 'courses' | 'certificates' | 'reports';

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-2xl text-foreground leading-tight">{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
        </div>
      </div>
    </Card>
  );
}

export function TrainingDashboard({ onCreateCourse, onRecordResult }: TrainingDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashTab>('overview');
  const [expandedCourse, setExpandedCourse] = useState<string | null>(null);
  const [courseFilter, setCourseFilter] = useState({ search: '', category: '', audience: '', status: '' });
  const [certFilter, setCertFilter] = useState({ search: '', type: '', status: '' });
  const [reportSubTab, setReportSubTab] = useState<'overview' | 'eligibility' | 'results' | 'certs-report' | 'completion'>('overview');
  const [reportCourseFilter, setReportCourseFilter] = useState<string>('all');
  const [eligibilityView, setEligibilityView] = useState<'all' | 'eligible' | 'ineligible' | 'pending'>('all');
  const [resultsSearch, setResultsSearch] = useState('');

  const courses: TrainingCourse[] = SAMPLE_COURSES;
  const plans: TrainingPlan[] = SAMPLE_PLANS;

  // ── Aggregate stats ──
  const allTrainees = useMemo(() => courses.flatMap((c) => c.trainees), [courses]);
  const internalTrainees = allTrainees.filter((t) => t.traineeType === 'internal');
  const contractorTrainees = allTrainees.filter((t) => t.traineeType === 'contractor');
  const passedCount = allTrainees.filter((t) => t.result === 'pass').length;
  const completedCourses = courses.filter((c) => c.status === 'completed').length;

  // ── Certificate alerts ──
  const certAlerts = useMemo(() => {
    return allTrainees.filter(
      (t) => t.certStatus === 'expiring-soon' || t.certStatus === 'expired'
    );
  }, [allTrainees]);
  const expiredCount = certAlerts.filter((t) => t.certStatus === 'expired').length;
  const expiringSoonCount = certAlerts.filter((t) => t.certStatus === 'expiring-soon').length;

  // ── Filtered courses ──
  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      if (courseFilter.search && !c.name.toLowerCase().includes(courseFilter.search.toLowerCase())) return false;
      if (courseFilter.category && c.category !== courseFilter.category) return false;
      if (courseFilter.audience && c.targetAudience !== courseFilter.audience) return false;
      if (courseFilter.status && c.status !== courseFilter.status) return false;
      return true;
    });
  }, [courses, courseFilter]);

  // ── Filtered certs ──
  const filteredCerts = useMemo(() => {
    return allTrainees.filter((t) => {
      if (!t.certId && !t.certStatus) return false;
      if (certFilter.search) {
        const q = certFilter.search.toLowerCase();
        if (!t.fullName.toLowerCase().includes(q) && !t.department.toLowerCase().includes(q)) return false;
      }
      if (certFilter.type && t.traineeType !== certFilter.type) return false;
      if (certFilter.status && t.certStatus !== certFilter.status) return false;
      return true;
    });
  }, [allTrainees, certFilter]);

  const TABS: { key: DashTab; label: string; icon: React.ElementType }[] = [
    { key: 'overview', label: 'Tổng quan', icon: BarChart3 },
    { key: 'plans', label: 'Kế hoạch', icon: FileText },
    { key: 'matrix', label: 'Ma trận & Tự động', icon: Table2 },
    { key: 'suggest', label: 'Gợi ý Đào tạo NB', icon: Zap },
    { key: 'courses', label: 'Khóa học', icon: BookOpen },
    { key: 'certificates', label: 'Chứng chỉ', icon: Award },
    { key: 'reports', label: 'Báo cáo', icon: TrendingUp },
  ];

  return (
    <div className="space-y-5">
      {/* ── Stats row ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={BookOpen} label="Tổng số khóa đào tạo" value={`${completedCourses}/${courses.length}`} sub={`${completedCourses} hoàn thành`} color="bg-primary/10 text-primary" />
        <StatCard icon={Users} label="Học viên nội bộ" value={internalTrainees.length} sub={`${internalTrainees.filter(t => t.result === 'pass').length} đạt chứng chỉ`} color="bg-teal-100 text-teal-600" />
        <StatCard icon={Building2} label="Học viên nhà thầu" value={contractorTrainees.length} sub={`${contractorTrainees.filter(t => t.result === 'pass').length} đạt chứng chỉ`} color="bg-amber-100 text-amber-600" />
        <StatCard icon={Bell} label="Cảnh báo chứng chỉ" value={certAlerts.length} sub={`${expiredCount} hết hạn · ${expiringSoonCount} sắp hết`} color={certAlerts.length > 0 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'} />
      </div>

      {/* ── Alert banner ── */}
      {certAlerts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-red-800 mb-2">
                <strong>{certAlerts.length} chứng chỉ</strong> cần xử lý ngay — {expiredCount > 0 && <span className="text-red-700">{expiredCount} đã hết hạn</span>}{expiredCount > 0 && expiringSoonCount > 0 && ', '}{expiringSoonCount > 0 && <span className="text-yellow-700">{expiringSoonCount} sắp hết hạn trong 60 ngày tới</span>}
              </p>
              <div className="flex flex-wrap gap-2">
                {certAlerts.slice(0, 4).map((t) => (
                  <span
                    key={t.id}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border ${CERT_STATUS_COLORS[t.certStatus!]}`}
                  >
                    {t.certStatus === 'expired' ? <XCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                    {t.fullName} · {t.certExpiryDate}
                  </span>
                ))}
                {certAlerts.length > 4 && (
                  <button
                    onClick={() => { setActiveTab('certificates'); setCertFilter(f => ({ ...f, status: 'expiring-soon' })); }}
                    className="text-xs text-red-600 hover:underline"
                  >
                    +{certAlerts.length - 4} khác →
                  </button>
                )}
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="flex-shrink-0 gap-1 border-red-300 text-red-600 hover:bg-red-50 h-8 text-xs"
              onClick={() => setActiveTab('certificates')}
            >
              <Award className="w-3.5 h-3.5" /> Xem chứng chỉ
            </Button>
          </div>
        </div>
      )}

      {/* ── Tabs ── */}
      <div className="border-b border-border">
        <div className="flex gap-0.5 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-3 text-sm border-b-2 flex-shrink-0 transition-colors ${
                activeTab === tab.key
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ══ TAB: TỔNG QUAN ══ */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* By audience */}
            <Card className="p-5">
              <h4 className="text-foreground mb-4 flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" /> Tỷ lệ đào tạo theo đối tượng
              </h4>
              <div className="space-y-4">
                {[
                  { label: 'Nội bộ', total: internalTrainees.length, pass: internalTrainees.filter(t => t.result === 'pass').length, color: 'bg-teal-500' },
                  { label: 'Nhà thầu', total: contractorTrainees.length, pass: contractorTrainees.filter(t => t.result === 'pass').length, color: 'bg-amber-500' },
                ].map((row) => (
                  <div key={row.label}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm text-foreground">{row.label}</span>
                      <span className="text-xs text-muted-foreground">{row.pass}/{row.total} đạt</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2.5">
                      <div
                        className={`${row.color} h-2.5 rounded-full transition-all`}
                        style={{ width: `${row.total > 0 ? (row.pass / row.total) * 100 : 0}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {row.total > 0 ? Math.round((row.pass / row.total) * 100) : 0}% hoàn thành
                    </p>
                  </div>
                ))}
              </div>
            </Card>

            {/* By course status */}
            <Card className="p-5">
              <h4 className="text-foreground mb-4 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" /> Trạng thái các khóa học
              </h4>
              <div className="space-y-2">
                {(['completed', 'in-progress', 'planned', 'cancelled'] as const).map((st) => {
                  const count = courses.filter((c) => c.status === st).length;
                  return (
                    <div key={st} className="flex items-center gap-3">
                      <span className={`inline-flex px-2 py-0.5 rounded text-xs border ${COURSE_STATUS_COLORS[st]} min-w-[130px] justify-center`}>
                        {COURSE_STATUS_LABELS[st]}
                      </span>
                      <div className="flex-1 bg-gray-100 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${st === 'completed' ? 'bg-green-500' : st === 'in-progress' ? 'bg-blue-500' : st === 'planned' ? 'bg-gray-400' : 'bg-red-400'}`}
                          style={{ width: `${(count / courses.length) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm text-foreground w-6 text-right">{count}</span>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Recent courses */}
          <Card className="p-5">
            <h4 className="text-foreground mb-4 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" /> Khóa học gần đây & sắp tới
            </h4>
            <div className="space-y-2">
              {courses.slice(0, 5).map((course) => {
                const passed = course.trainees.filter((t) => t.result === 'pass').length;
                const total = course.trainees.length;
                return (
                  <div key={course.id} className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm text-foreground truncate">{course.name}</p>
                        <span className={`px-1.5 py-0.5 rounded text-xs border ${COURSE_CATEGORY_COLORS[course.category]}`}>
                          {COURSE_CATEGORY_LABELS[course.category]}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded text-xs ${AUDIENCE_COLORS[course.targetAudience]}`}>
                          {AUDIENCE_LABELS[course.targetAudience]}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {course.scheduledStartDate} · {course.instructor} · {course.location}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-xs text-muted-foreground">{passed}/{total}</span>
                      <span className={`px-2 py-0.5 rounded text-xs ${COURSE_STATUS_COLORS[course.status]}`}>
                        {COURSE_STATUS_LABELS[course.status]}
                      </span>
                      {(course.status === 'in-progress' || course.status === 'completed') && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs gap-1 border-primary/30 text-primary hover:bg-primary/5"
                          onClick={() => onRecordResult(course)}
                        >
                          <ClipboardList className="w-3 h-3" /> Nhập kết quả
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <Button variant="outline" size="sm" className="mt-3 w-full text-xs" onClick={() => setActiveTab('courses')}>
              Xem tất cả khóa học →
            </Button>
          </Card>
        </div>
      )}

      {/* ══ TAB: KẾ HOẠCH ══ */}
      {activeTab === 'plans' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-foreground">Kế hoạch đào tạo năm 2026</h3>
            <Button onClick={onCreateCourse} size="sm" className="gap-1">
              <Plus className="w-4 h-4" /> Thêm khóa học
            </Button>
          </div>
          {plans.map((plan) => {
            const planCourses = courses.filter((c) => plan.courseIds.includes(c.id));
            const completedInPlan = planCourses.filter((c) => c.status === 'completed').length;
            const completionRate = planCourses.length > 0 ? Math.round((completedInPlan / planCourses.length) * 100) : 0;
            const traineeRate = plan.totalPlannedTrainees > 0
              ? Math.round((plan.completedTrainees / plan.totalPlannedTrainees) * 100)
              : 0;
            return (
              <Card key={plan.id} className="p-5">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs text-muted-foreground">{plan.planCode}</span>
                      <span className={`px-2 py-0.5 rounded text-xs ${AUDIENCE_COLORS[plan.targetAudience]}`}>
                        {AUDIENCE_LABELS[plan.targetAudience]}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        plan.status === 'approved' || plan.status === 'in-progress'
                          ? 'bg-blue-100 text-blue-700'
                          : plan.status === 'completed'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {plan.status === 'in-progress' ? 'Đang thực hiện' : plan.status === 'completed' ? 'Hoàn thành' : plan.status === 'approved' ? 'Đã duyệt' : 'Nháp'}
                      </span>
                    </div>
                    <h4 className="text-foreground">{plan.title}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">{plan.description}</p>
                  </div>
                  {plan.approvedBy && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground flex-shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                      Duyệt: {plan.approvedBy}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Tiến độ khóa học</span>
                      <span>{completedInPlan}/{planCourses.length} khóa</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className="bg-primary h-2 rounded-full" style={{ width: `${completionRate}%` }} />
                    </div>
                    <p className="text-xs text-primary mt-0.5">{completionRate}% hoàn thành</p>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Học viên đã đào tạo</span>
                      <span>{plan.completedTrainees}/{plan.totalPlannedTrainees} người</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className="bg-teal-500 h-2 rounded-full" style={{ width: `${traineeRate}%` }} />
                    </div>
                    <p className="text-xs text-teal-600 mt-0.5">{traineeRate}% chỉ tiêu</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {planCourses.map((c) => (
                    <span
                      key={c.id}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs border ${COURSE_STATUS_COLORS[c.status]}`}
                    >
                      {c.status === 'completed' ? <CheckCircle2 className="w-3 h-3" /> : c.status === 'in-progress' ? <RefreshCw className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                      {c.courseCode}
                    </span>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* ══ TAB: MA TRẬN & TỰ ĐỘNG ══ */}
      {activeTab === 'matrix' && (
        <TrainingMatrixView
          onViewCourse={(courseId) => {
            setActiveTab('courses');
            setExpandedCourse(courseId);
          }}
        />
      )}

      {/* ══ TAB: GỢI Ý ĐÀO TẠO NỘI BỘ ══ */}
      {activeTab === 'suggest' && (
        <TrainingPositionSuggest
          onViewCourse={(courseId) => {
            setActiveTab('courses');
            setExpandedCourse(courseId);
          }}
        />
      )}

      {/* ══ TAB: KHÓA HỌC ══ */}
      {activeTab === 'courses' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-44">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Tìm khóa học..."
                className="pl-9"
                value={courseFilter.search}
                onChange={(e) => setCourseFilter((f) => ({ ...f, search: e.target.value }))}
              />
            </div>
            <select
              value={courseFilter.category}
              onChange={(e) => setCourseFilter((f) => ({ ...f, category: e.target.value }))}
              className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Tất cả loại</option>
              <option value="legal">Pháp luật AT</option>
              <option value="internal">Nội bộ</option>
              <option value="contractor-induction">Nhà thầu</option>
            </select>
            <select
              value={courseFilter.audience}
              onChange={(e) => setCourseFilter((f) => ({ ...f, audience: e.target.value }))}
              className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Tất cả đối tượng</option>
              <option value="internal">Nội bộ</option>
              <option value="contractor">Nhà thầu</option>
              <option value="both">Cả hai</option>
            </select>
            <select
              value={courseFilter.status}
              onChange={(e) => setCourseFilter((f) => ({ ...f, status: e.target.value }))}
              className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="planned">Đã lên kế hoạch</option>
              <option value="in-progress">Đang thực hiện</option>
              <option value="completed">Hoàn thành</option>
            </select>
            <Button onClick={onCreateCourse} className="gap-1">
              <Plus className="w-4 h-4" /> Tạo khóa học
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">{filteredCourses.length} khóa học</p>

          <div className="space-y-3">
            {filteredCourses.map((course) => {
              const isExpanded = expandedCourse === course.id;
              const passed = course.trainees.filter((t) => t.result === 'pass').length;
              const failed = course.trainees.filter((t) => t.result === 'fail').length;
              const absent = course.trainees.filter((t) => t.result === 'absent').length;
              const pending = course.trainees.filter((t) => t.result === 'pending' || !t.result).length;
              const total = course.trainees.length;
              const passRate = total > 0 ? Math.round((passed / total) * 100) : 0;

              return (
                <Card key={course.id} className="overflow-hidden">
                  <div
                    className="p-4 cursor-pointer hover:bg-muted/20 transition-colors"
                    onClick={() => setExpandedCourse(isExpanded ? null : course.id)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-mono text-xs text-muted-foreground">{course.courseCode}</span>
                          <span className={`px-1.5 py-0.5 rounded text-xs border ${COURSE_CATEGORY_COLORS[course.category]}`}>
                            {COURSE_CATEGORY_LABELS[course.category]}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded text-xs ${AUDIENCE_COLORS[course.targetAudience]}`}>
                            {AUDIENCE_LABELS[course.targetAudience]}
                          </span>
                          {course.legalGroup && (
                            <span className="px-1.5 py-0.5 rounded text-xs bg-indigo-100 text-indigo-700">
                              {course.legalGroup}
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm text-foreground">{course.name}</h4>
                        <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <GraduationCap className="w-3 h-3" /> {course.instructor}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" /> {course.scheduledStartDate}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {course.durationHours}h
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" /> {total}/{course.maxParticipants} người
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        {course.status === 'completed' && (
                          <div className="text-center">
                            <p className={`text-sm ${passRate >= 80 ? 'text-green-600' : passRate >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                              {passRate}%
                            </p>
                            <p className="text-xs text-muted-foreground">đạt</p>
                          </div>
                        )}
                        <span className={`px-2 py-1 rounded text-xs ${COURSE_STATUS_COLORS[course.status]}`}>
                          {COURSE_STATUS_LABELS[course.status]}
                        </span>
                        {(course.status === 'in-progress' || course.status === 'completed') && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs gap-1 border-primary/30 text-primary hover:bg-primary/5"
                            onClick={(e) => { e.stopPropagation(); onRecordResult(course); }}
                          >
                            <ClipboardList className="w-3 h-3" /> Kết quả
                          </Button>
                        )}
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                      </div>
                    </div>
                  </div>

                  {/* Expanded detail */}
                  {isExpanded && (
                    <div className="border-t border-border">
                      {/* Course info */}
                      <div className="p-4 bg-muted/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                        <div>
                          <p className="text-muted-foreground mb-0.5">Chuyên đề</p>
                          <p className="text-foreground">{THEME_LABELS[course.theme]}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground mb-0.5">Địa điểm</p>
                          <p className="text-foreground">{course.location}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground mb-0.5">Đơn vị giảng dạy</p>
                          <p className="text-foreground">{course.instructorOrg}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground mb-0.5">Hiệu lực chứng chỉ</p>
                          <p className="text-foreground">{course.validityPeriod}</p>
                        </div>
                      </div>

                      {/* Result summary */}
                      {total > 0 && (
                        <div className="px-4 py-3 bg-muted/5 border-t border-border/50 flex flex-wrap gap-2 text-xs">
                          <span className="px-2 py-1 bg-green-100 text-green-700 rounded">{passed} đạt</span>
                          <span className="px-2 py-1 bg-red-100 text-red-700 rounded">{failed} không đạt</span>
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded">{absent} vắng</span>
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded">{pending} chờ</span>
                        </div>
                      )}

                      {/* Trainee table */}
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs min-w-[580px]">
                          <thead>
                            <tr className="bg-muted/30 border-t border-border">
                              <th className="text-left px-4 py-2 text-muted-foreground">Họ tên</th>
                              <th className="text-left px-3 py-2 text-muted-foreground">Đơn vị / Công ty</th>
                              <th className="text-left px-3 py-2 text-muted-foreground">Loại</th>
                              <th className="text-left px-3 py-2 text-muted-foreground">Kết quả</th>
                              <th className="text-left px-3 py-2 text-muted-foreground">Điểm</th>
                              <th className="text-left px-3 py-2 text-muted-foreground">Hạn chứng chỉ</th>
                              <th className="text-left px-3 py-2 text-muted-foreground">Tình trạng CC</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/40">
                            {course.trainees.map((t) => (
                              <tr key={t.id} className="hover:bg-muted/20">
                                <td className="px-4 py-2 text-foreground">{t.fullName}</td>
                                <td className="px-3 py-2 text-muted-foreground">
                                  {t.traineeType === 'internal' ? t.department : t.contractorCompany}
                                </td>
                                <td className="px-3 py-2">
                                  <span className={`px-1.5 py-0.5 rounded ${AUDIENCE_COLORS[t.traineeType]}`}>
                                    {t.traineeType === 'internal' ? 'Nội bộ' : 'Nhà thầu'}
                                  </span>
                                </td>
                                <td className="px-3 py-2">
                                  {t.result ? (
                                    <span className={`px-1.5 py-0.5 rounded ${RESULT_COLORS[t.result]}`}>
                                      {RESULT_LABELS[t.result]}
                                    </span>
                                  ) : (
                                    <span className="text-muted-foreground">—</span>
                                  )}
                                </td>
                                <td className="px-3 py-2 font-mono text-foreground">
                                  {t.score !== undefined ? `${t.score}/100` : '—'}
                                </td>
                                <td className="px-3 py-2 text-muted-foreground">{t.certExpiryDate ?? '—'}</td>
                                <td className="px-3 py-2">
                                  {t.certStatus ? (
                                    <span className={`px-1.5 py-0.5 rounded border ${CERT_STATUS_COLORS[t.certStatus]}`}>
                                      {CERT_STATUS_LABELS[t.certStatus]}
                                    </span>
                                  ) : (
                                    <span className="text-muted-foreground">—</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {course.notes && (
                        <div className="px-4 py-3 border-t border-border/50 text-xs text-muted-foreground bg-yellow-50 flex items-start gap-2">
                          <AlertTriangle className="w-3.5 h-3.5 text-yellow-500 flex-shrink-0 mt-0.5" />
                          {course.notes}
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ══ TAB: CHỨNG CHỈ ══ */}
      {activeTab === 'certificates' && (
        <div className="space-y-4">
          {/* Summary chips */}
          <div className="flex flex-wrap gap-2">
            {(['valid', 'expiring-soon', 'expired', 'not-issued'] as const).map((st) => {
              const count = allTrainees.filter((t) => t.certStatus === st).length;
              return (
                <button
                  key={st}
                  onClick={() => setCertFilter((f) => ({ ...f, status: f.status === st ? '' : st }))}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition-all ${CERT_STATUS_COLORS[st]} ${certFilter.status === st ? 'ring-2 ring-offset-1 ring-current' : 'opacity-70 hover:opacity-100'}`}
                >
                  {CERT_STATUS_LABELS[st]}
                  <span className="bg-white/60 rounded-full px-1.5 py-0.5 text-xs">{count}</span>
                </button>
              );
            })}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-44">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Tìm học viên, bộ phận..."
                className="pl-9"
                value={certFilter.search}
                onChange={(e) => setCertFilter((f) => ({ ...f, search: e.target.value }))}
              />
            </div>
            <select
              value={certFilter.type}
              onChange={(e) => setCertFilter((f) => ({ ...f, type: e.target.value }))}
              className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Tất cả đối tượng</option>
              <option value="internal">Nội bộ</option>
              <option value="contractor">Nhà thầu</option>
            </select>
            {(certFilter.search || certFilter.type || certFilter.status) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCertFilter({ search: '', type: '', status: '' })}
                className="gap-1"
              >
                <Filter className="w-3.5 h-3.5" /> Xóa lọc
              </Button>
            )}
          </div>

          <p className="text-xs text-muted-foreground">{filteredCerts.length} chứng chỉ</p>

          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-sm min-w-[720px]">
              <thead>
                <tr className="bg-muted/40 border-b border-border">
                  <th className="text-left px-4 py-3 text-xs text-muted-foreground">Họ tên</th>
                  <th className="text-left px-3 py-3 text-xs text-muted-foreground">Đơn vị / Công ty</th>
                  <th className="text-left px-3 py-3 text-xs text-muted-foreground">Loại</th>
                  <th className="text-left px-3 py-3 text-xs text-muted-foreground">Mã chứng chỉ</th>
                  <th className="text-left px-3 py-3 text-xs text-muted-foreground">Ngày cấp</th>
                  <th className="text-left px-3 py-3 text-xs text-muted-foreground">Ngày hết hạn</th>
                  <th className="text-left px-3 py-3 text-xs text-muted-foreground">Tình trạng</th>
                  <th className="text-left px-3 py-3 text-xs text-muted-foreground">Ghi chú</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {filteredCerts.map((t) => {
                  const today = new Date('2026-04-23');
                  let daysLeft: number | null = null;
                  if (t.certExpiryDate) {
                    daysLeft = Math.ceil(
                      (new Date(t.certExpiryDate).getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
                    );
                  }
                  const rowClass = t.certStatus === 'expired'
                    ? 'bg-red-50/40'
                    : t.certStatus === 'expiring-soon'
                    ? 'bg-yellow-50/40'
                    : '';
                  return (
                    <tr key={t.id} className={`hover:bg-muted/20 ${rowClass}`}>
                      <td className="px-4 py-2.5 text-foreground">{t.fullName}</td>
                      <td className="px-3 py-2.5 text-muted-foreground text-xs">
                        {t.traineeType === 'internal' ? t.department : t.contractorCompany}
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`px-1.5 py-0.5 rounded text-xs ${AUDIENCE_COLORS[t.traineeType]}`}>
                          {t.traineeType === 'internal' ? 'Nội bộ' : 'Nhà thầu'}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 font-mono text-xs text-muted-foreground">
                        {t.certId ?? '—'}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-muted-foreground">{t.certIssueDate ?? '—'}</td>
                      <td className="px-3 py-2.5 text-xs">
                        {t.certExpiryDate ? (
                          <span className={daysLeft !== null && daysLeft < 0 ? 'text-red-600' : daysLeft !== null && daysLeft <= 60 ? 'text-yellow-600' : 'text-foreground'}>
                            {t.certExpiryDate}
                            {daysLeft !== null && (
                              <span className="ml-1 text-muted-foreground">
                                ({daysLeft < 0 ? `quá hạn ${Math.abs(daysLeft)} ngày` : `còn ${daysLeft} ngày`})
                              </span>
                            )}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="px-3 py-2.5">
                        {t.certStatus ? (
                          <span className={`px-2 py-0.5 rounded text-xs border ${CERT_STATUS_COLORS[t.certStatus]}`}>
                            {CERT_STATUS_LABELS[t.certStatus]}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-muted-foreground max-w-[160px] truncate">
                        {t.notes ?? '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══ TAB: BÁO CÁO ══ */}
      {activeTab === 'reports' && (
        <div className="space-y-5">
          {/* Sub-tab navigation */}
          <div className="flex gap-1 p-1 bg-muted/40 rounded-xl flex-wrap">
            {(
              [
                { key: 'overview' as const, label: 'Tổng quan', Icon: BarChart3 },
                { key: 'eligibility' as const, label: 'Đủ/Chưa đủ điều kiện', Icon: UserCheck },
                { key: 'results' as const, label: 'Kết quả đào tạo', Icon: ClipboardList },
                { key: 'certs-report' as const, label: 'Chứng nhận', Icon: Medal },
                { key: 'completion' as const, label: 'Dashboard hoàn thành', Icon: GraduationCap },
              ]
            ).map(({ key, label, Icon }) => (
              <button key={key} onClick={() => setReportSubTab(key)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm transition-all ${reportSubTab === key ? 'bg-background text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
                <Icon className="w-3.5 h-3.5" />{label}
              </button>
            ))}
          </div>

          {/* ── Sub-tab: Tổng quan ── */}
          {reportSubTab === 'overview' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <Card className="p-5">
                  <h4 className="text-foreground mb-4 flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-primary" /> Tỷ lệ hoàn thành đào tạo theo Bộ phận
                  </h4>
                  <div className="space-y-3">
                    {DEPT_STATS.map((row) => (
                      <div key={row.dept}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-foreground">{row.dept}</span>
                          <span className={`text-xs ${row.rate >= 85 ? 'text-green-600' : row.rate >= 70 ? 'text-yellow-600' : 'text-red-600'}`}>{row.rate}%</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2.5">
                          <div className={`h-2.5 rounded-full transition-all ${row.rate >= 85 ? 'bg-green-500' : row.rate >= 70 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${row.rate}%` }} />
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{row.completed}/{row.planned} học viên hoàn thành</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-3 border-t border-border flex gap-3 text-xs">
                    <span className="flex items-center gap-1 text-green-600"><span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block" /> ≥ 85%: Đạt</span>
                    <span className="flex items-center gap-1 text-yellow-600"><span className="w-2.5 h-2.5 rounded-full bg-yellow-500 inline-block" /> 70–84%: Cần cải thiện</span>
                    <span className="flex items-center gap-1 text-red-600"><span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" /> &lt; 70%: Chú ý</span>
                  </div>
                </Card>

                <Card className="p-5">
                  <h4 className="text-foreground mb-4 flex items-center gap-2">
                    <Award className="w-4 h-4 text-primary" /> Tổng hợp theo loại đào tạo
                  </h4>
                  {(['legal', 'internal', 'contractor-induction'] as const).map((cat) => {
                    const catCourses = courses.filter((c) => c.category === cat);
                    const catPassed = catCourses.flatMap((c) => c.trainees).filter((t) => t.result === 'pass').length;
                    const catTotal = catCourses.flatMap((c) => c.trainees).length;
                    const catRate = catTotal > 0 ? Math.round((catPassed / catTotal) * 100) : 0;
                    return (
                      <div key={cat} className="mb-4 p-3 rounded-lg border border-border">
                        <div className="flex items-center justify-between mb-2">
                          <span className={`px-2 py-0.5 rounded text-xs border ${COURSE_CATEGORY_COLORS[cat]}`}>{COURSE_CATEGORY_LABELS[cat]}</span>
                          <span className="text-sm text-foreground">{catCourses.length} khóa</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-center text-xs mb-2">
                          <div className="p-1.5 bg-muted/30 rounded"><p className="text-foreground">{catTotal}</p><p className="text-muted-foreground">Học viên</p></div>
                          <div className="p-1.5 bg-green-50 rounded"><p className="text-green-700">{catPassed}</p><p className="text-green-600">Đạt</p></div>
                          <div className="p-1.5 bg-primary/5 rounded"><p className="text-primary">{catRate}%</p><p className="text-muted-foreground">Tỷ lệ</p></div>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-1.5">
                          <div className="bg-primary h-1.5 rounded-full" style={{ width: `${catRate}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </Card>
              </div>

              <Card className="p-5">
                <h4 className="text-foreground mb-4 flex items-center gap-2">
                  <Award className="w-4 h-4 text-primary" /> Tổng quan tình trạng Chứng chỉ An toàn
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(['valid', 'expiring-soon', 'expired', 'not-issued'] as const).map((st) => {
                    const count = allTrainees.filter((t) => t.certStatus === st).length;
                    const pct = allTrainees.length > 0 ? Math.round((count / allTrainees.length) * 100) : 0;
                    const icons = {
                      valid: <CheckCircle2 className="w-5 h-5" />,
                      'expiring-soon': <Clock className="w-5 h-5" />,
                      expired: <XCircle className="w-5 h-5" />,
                      'not-issued': <AlertTriangle className="w-5 h-5" />,
                    };
                    return (
                      <div key={st} className={`p-3 rounded-xl border ${CERT_STATUS_COLORS[st]} text-center`}>
                        <div className="flex justify-center mb-1">{icons[st]}</div>
                        <p className="text-2xl leading-tight">{count}</p>
                        <p className="text-xs mt-0.5">{CERT_STATUS_LABELS[st]}</p>
                        <p className="text-xs opacity-70 mt-0.5">{pct}%</p>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          )}

          {/* ── Sub-tab: Đủ/Chưa đủ điều kiện ── */}
          {reportSubTab === 'eligibility' && (() => {
            const traineesWithCourse = courses.flatMap(c =>
              c.trainees.map(t => ({ ...t, courseName: c.name, courseId: c.id, courseCode: c.courseCode }))
            );
            const filtered = traineesWithCourse.filter(t => {
              if (reportCourseFilter !== 'all' && t.courseId !== reportCourseFilter) return false;
              if (eligibilityView === 'eligible' && t.result !== 'pass') return false;
              if (eligibilityView === 'ineligible' && t.result !== 'fail' && t.result !== 'absent') return false;
              if (eligibilityView === 'pending' && t.result !== 'pending' && t.result !== undefined) return false;
              return true;
            });
            const eligible = traineesWithCourse.filter(t => t.result === 'pass').length;
            const ineligible = traineesWithCourse.filter(t => t.result === 'fail' || t.result === 'absent').length;
            const pending = traineesWithCourse.filter(t => !t.result || t.result === 'pending').length;
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <StatCard icon={Users} label="Tổng học viên" value={traineesWithCourse.length} sub="Tất cả khóa học" color="bg-primary/10 text-primary" />
                  <StatCard icon={UserCheck} label="Đủ điều kiện" value={eligible} sub={`${traineesWithCourse.length > 0 ? Math.round((eligible / traineesWithCourse.length) * 100) : 0}% đạt yêu cầu`} color="bg-green-100 text-green-600" />
                  <StatCard icon={UserX} label="Chưa đủ điều kiện" value={ineligible} sub="Không đạt / Vắng mặt" color="bg-red-100 text-red-600" />
                  <StatCard icon={Clock} label="Chờ kết quả" value={pending} sub="Chưa có kết quả" color="bg-yellow-100 text-yellow-600" />
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                  <select value={reportCourseFilter} onChange={e => setReportCourseFilter(e.target.value)}
                    className="h-8 px-3 text-xs border border-border rounded-lg bg-background text-foreground">
                    <option value="all">Tất cả khóa học</option>
                    {courses.map(c => <option key={c.id} value={c.id}>{c.courseCode} – {c.name.substring(0, 40)}</option>)}
                  </select>
                  {(['all', 'eligible', 'ineligible', 'pending'] as const).map(v => (
                    <button key={v} onClick={() => setEligibilityView(v)}
                      className={`px-3 py-1 rounded-lg text-xs border transition-colors ${eligibilityView === v ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>
                      {v === 'all' ? 'Tất cả' : v === 'eligible' ? '✓ Đủ điều kiện' : v === 'ineligible' ? '✗ Chưa đủ' : '⟳ Chờ kết quả'}
                    </button>
                  ))}
                  <span className="text-xs text-muted-foreground ml-auto">{filtered.length} học viên</span>
                </div>
                <Card className="overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead className="bg-muted/30 border-b border-border">
                        <tr>
                          <th className="text-left py-2.5 px-3 text-muted-foreground">Họ tên</th>
                          <th className="text-left py-2.5 px-3 text-muted-foreground">Bộ phận / Công ty</th>
                          <th className="text-left py-2.5 px-3 text-muted-foreground">Loại</th>
                          <th className="text-left py-2.5 px-3 text-muted-foreground">Khoá học</th>
                          <th className="text-center py-2.5 px-3 text-muted-foreground">Điểm</th>
                          <th className="text-center py-2.5 px-3 text-muted-foreground">Kết quả</th>
                          <th className="text-center py-2.5 px-3 text-muted-foreground">Điều kiện</th>
                          <th className="text-left py-2.5 px-3 text-muted-foreground">Ghi chú</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {filtered.map((t, i) => {
                          const isEligible = t.result === 'pass';
                          const isIneligible = t.result === 'fail' || t.result === 'absent';
                          return (
                            <tr key={`elig-${t.id}-${t.courseId}-${i}`} className="hover:bg-muted/20">
                              <td className="py-2.5 px-3 text-foreground">{t.fullName}</td>
                              <td className="py-2.5 px-3 text-muted-foreground">{t.traineeType === 'internal' ? t.department : t.contractorCompany}</td>
                              <td className="py-2.5 px-3">
                                <span className={`px-1.5 py-0.5 rounded text-xs ${AUDIENCE_COLORS[t.traineeType]}`}>{t.traineeType === 'internal' ? 'NB' : 'NT'}</span>
                              </td>
                              <td className="py-2.5 px-3 max-w-[200px]">
                                <p className="truncate text-muted-foreground">{t.courseName}</p>
                                <p className="text-xs text-muted-foreground/60">{t.courseCode}</p>
                              </td>
                              <td className="py-2.5 px-3 text-center">
                                {t.score !== undefined
                                  ? <span className={`px-2 py-0.5 rounded ${t.score >= 70 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{t.score}</span>
                                  : '—'}
                              </td>
                              <td className="py-2.5 px-3 text-center">
                                {t.result ? <span className={`px-1.5 py-0.5 rounded text-xs ${RESULT_COLORS[t.result]}`}>{RESULT_LABELS[t.result]}</span> : '—'}
                              </td>
                              <td className="py-2.5 px-3 text-center">
                                {isEligible
                                  ? <span className="flex items-center justify-center gap-1 text-green-600 text-xs"><UserCheck className="w-3.5 h-3.5" /> Đủ ĐK</span>
                                  : isIneligible
                                    ? <span className="flex items-center justify-center gap-1 text-red-600 text-xs"><UserX className="w-3.5 h-3.5" /> Chưa đủ</span>
                                    : <span className="text-yellow-600 text-xs">Chờ xét</span>}
                              </td>
                              <td className="py-2.5 px-3 text-muted-foreground max-w-[160px] truncate">{t.notes ?? '—'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    {filtered.length === 0 && <div className="py-10 text-center text-muted-foreground text-sm">Không có dữ liệu</div>}
                  </div>
                </Card>
              </div>
            );
          })()}

          {/* ── Sub-tab: Kết quả đào tạo ── */}
          {reportSubTab === 'results' && (() => {
            const targetCourses = reportCourseFilter === 'all' ? courses : courses.filter(c => c.id === reportCourseFilter);
            const traineesWithCourse = targetCourses.flatMap(c =>
              c.trainees.map(t => ({ ...t, courseName: c.name, courseCode: c.courseCode, courseId: c.id, passingScore: c.passingScore }))
            ).filter(t => resultsSearch === '' || t.fullName.toLowerCase().includes(resultsSearch.toLowerCase()) || t.department.toLowerCase().includes(resultsSearch.toLowerCase()));
            const scoredTrainees = traineesWithCourse.filter(t => t.score !== undefined);
            const avgScore = scoredTrainees.length > 0 ? Math.round(scoredTrainees.reduce((s, t) => s + (t.score ?? 0), 0) / scoredTrainees.length) : 0;
            const maxScore = scoredTrainees.length > 0 ? Math.max(...scoredTrainees.map(t => t.score ?? 0)) : 0;
            const minScore = scoredTrainees.length > 0 ? Math.min(...scoredTrainees.map(t => t.score ?? 0)) : 0;
            const passCount = traineesWithCourse.filter(t => t.result === 'pass').length;
            const scoreRanges = [
              { range: '< 50', count: scoredTrainees.filter(t => (t.score ?? 0) < 50).length, color: 'bg-red-500' },
              { range: '50–59', count: scoredTrainees.filter(t => (t.score ?? 0) >= 50 && (t.score ?? 0) < 60).length, color: 'bg-orange-400' },
              { range: '60–69', count: scoredTrainees.filter(t => (t.score ?? 0) >= 60 && (t.score ?? 0) < 70).length, color: 'bg-yellow-400' },
              { range: '70–79', count: scoredTrainees.filter(t => (t.score ?? 0) >= 70 && (t.score ?? 0) < 80).length, color: 'bg-teal-400' },
              { range: '80–89', count: scoredTrainees.filter(t => (t.score ?? 0) >= 80 && (t.score ?? 0) < 90).length, color: 'bg-green-500' },
              { range: '90–100', count: scoredTrainees.filter(t => (t.score ?? 0) >= 90).length, color: 'bg-emerald-600' },
            ];
            const maxRangeCount = Math.max(...scoreRanges.map(r => r.count), 1);
            return (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2 items-center">
                  <select value={reportCourseFilter} onChange={e => setReportCourseFilter(e.target.value)}
                    className="h-8 px-3 text-xs border border-border rounded-lg bg-background text-foreground">
                    <option value="all">Tất cả khóa học</option>
                    {courses.map(c => <option key={c.id} value={c.id}>{c.courseCode} – {c.name.substring(0, 40)}</option>)}
                  </select>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input value={resultsSearch} onChange={e => setResultsSearch(e.target.value)} placeholder="Tìm học viên..." className="h-8 pl-7 text-xs w-48" />
                  </div>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <StatCard icon={Users} label="Tổng học viên" value={traineesWithCourse.length} sub="theo bộ lọc" color="bg-primary/10 text-primary" />
                  <StatCard icon={CheckCircle2} label="Tỷ lệ đạt" value={traineesWithCourse.length > 0 ? `${Math.round((passCount / traineesWithCourse.length) * 100)}%` : '—'} sub={`${passCount}/${traineesWithCourse.length} học viên`} color="bg-green-100 text-green-600" />
                  <StatCard icon={Award} label="Điểm trung bình" value={scoredTrainees.length > 0 ? avgScore : '—'} sub={scoredTrainees.length > 0 ? `Min: ${minScore} · Max: ${maxScore}` : 'Chưa có điểm'} color="bg-blue-100 text-blue-600" />
                  <StatCard icon={XCircle} label="Không đạt / Vắng" value={traineesWithCourse.filter(t => t.result === 'fail' || t.result === 'absent').length} sub="Cần xử lý" color="bg-red-100 text-red-600" />
                </div>
                {scoredTrainees.length > 0 && (
                  <Card className="p-4">
                    <h4 className="text-sm text-foreground mb-4 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-primary" /> Phân bố điểm số</h4>
                    <div className="flex items-end gap-2 h-20">
                      {scoreRanges.map(({ range, count, color }) => (
                        <div key={range} className="flex-1 flex flex-col items-center gap-1">
                          <span className="text-xs text-muted-foreground">{count}</span>
                          <div className="w-full flex items-end" style={{ height: '52px' }}>
                            <div className={`w-full rounded-t ${color}`} style={{ height: `${Math.max(4, (count / maxRangeCount) * 100)}%` }} />
                          </div>
                          <span className="text-xs text-muted-foreground">{range}</span>
                        </div>
                      ))}
                    </div>
                  </Card>
                )}
                <Card className="overflow-hidden">
                  <div className="p-3 border-b border-border">
                    <h4 className="text-sm text-foreground flex items-center gap-2"><FileText className="w-4 h-4 text-primary" /> Bảng kết quả chi tiết ({traineesWithCourse.length} học viên)</h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead className="bg-muted/30 border-b border-border">
                        <tr>
                          <th className="text-left py-2.5 px-3 text-muted-foreground">STT</th>
                          <th className="text-left py-2.5 px-3 text-muted-foreground">Họ tên</th>
                          <th className="text-left py-2.5 px-3 text-muted-foreground">Bộ phận</th>
                          <th className="text-left py-2.5 px-3 text-muted-foreground">Khoá học</th>
                          <th className="text-center py-2.5 px-3 text-muted-foreground">Điểm</th>
                          <th className="text-center py-2.5 px-3 text-muted-foreground">Ngưỡng đạt</th>
                          <th className="text-center py-2.5 px-3 text-muted-foreground">Kết quả</th>
                          <th className="text-left py-2.5 px-3 text-muted-foreground">Ghi chú</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {traineesWithCourse.map((t, i) => (
                          <tr key={`res-${t.id}-${i}`} className={`hover:bg-muted/20 ${t.result === 'fail' || t.result === 'absent' ? 'bg-red-50/30' : t.result === 'pass' ? 'bg-green-50/20' : ''}`}>
                            <td className="py-2.5 px-3 text-muted-foreground">{i + 1}</td>
                            <td className="py-2.5 px-3 text-foreground">{t.fullName}</td>
                            <td className="py-2.5 px-3 text-muted-foreground">{t.traineeType === 'internal' ? t.department : t.contractorCompany}</td>
                            <td className="py-2.5 px-3 max-w-[180px]"><p className="truncate text-muted-foreground">{t.courseName}</p></td>
                            <td className="py-2.5 px-3 text-center">
                              {t.score !== undefined
                                ? <span className={`px-2 py-0.5 rounded ${t.score >= t.passingScore ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{t.score}</span>
                                : '—'}
                            </td>
                            <td className="py-2.5 px-3 text-center text-muted-foreground">{t.passingScore}</td>
                            <td className="py-2.5 px-3 text-center">
                              {t.result ? <span className={`px-1.5 py-0.5 rounded text-xs ${RESULT_COLORS[t.result]}`}>{RESULT_LABELS[t.result]}</span> : '—'}
                            </td>
                            <td className="py-2.5 px-3 text-muted-foreground max-w-[160px] truncate">{t.notes ?? '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              </div>
            );
          })()}

          {/* ── Sub-tab: Chứng nhận đào tạo ── */}
          {reportSubTab === 'certs-report' && (() => {
            const TODAY_STR = '2026-05-28';
            const allCerts = courses.flatMap(c =>
              c.trainees
                .filter(t => t.certId || t.certStatus)
                .map(t => ({ ...t, courseName: c.name, courseCode: c.courseCode, courseId: c.id }))
            );
            const validCerts = allCerts.filter(t => t.certStatus === 'valid');
            const expiringSoon = allCerts.filter(t => t.certStatus === 'expiring-soon');
            const expiredCerts = allCerts.filter(t => t.certStatus === 'expired');
            const notIssued = allCerts.filter(t => t.certStatus === 'not-issued');
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <StatCard icon={ShieldCheck} label="Còn hiệu lực" value={validCerts.length} sub="Chứng chỉ hợp lệ" color="bg-green-100 text-green-600" />
                  <StatCard icon={Clock} label="Sắp hết hạn" value={expiringSoon.length} sub="Trong 60 ngày tới" color="bg-yellow-100 text-yellow-600" />
                  <StatCard icon={XCircle} label="Đã hết hạn" value={expiredCerts.length} sub="Cần gia hạn ngay" color="bg-red-100 text-red-600" />
                  <StatCard icon={AlertTriangle} label="Chưa cấp" value={notIssued.length} sub="Không đạt / Vắng" color="bg-gray-100 text-gray-600" />
                </div>
                {(expiredCerts.length > 0 || expiringSoon.length > 0) && (
                  <Card className="p-4 border-red-200 bg-red-50/20">
                    <h4 className="text-sm text-red-800 mb-3 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-500" /> Chứng chỉ cần xử lý khẩn ({expiredCerts.length + expiringSoon.length})
                    </h4>
                    <div className="space-y-2">
                      {[...expiredCerts, ...expiringSoon].map((t, i) => {
                        const daysLeft = t.certExpiryDate
                          ? Math.floor((new Date(t.certExpiryDate).getTime() - new Date(TODAY_STR).getTime()) / 86400000)
                          : null;
                        return (
                          <div key={`urg-${i}`} className="flex items-center gap-3 p-2.5 rounded-lg bg-background border border-border">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs text-foreground">{t.fullName}</span>
                                <span className={`px-1.5 py-0.5 rounded text-xs border ${CERT_STATUS_COLORS[t.certStatus!]}`}>{CERT_STATUS_LABELS[t.certStatus!]}</span>
                                <span className="text-xs text-muted-foreground truncate max-w-[200px]">{t.courseName.substring(0, 40)}</span>
                              </div>
                              <div className="flex gap-3 text-xs text-muted-foreground mt-0.5">
                                <span>Mã CC: {t.certId ?? '—'}</span>
                                <span>Hết hạn: {t.certExpiryDate ?? '—'}</span>
                                {daysLeft !== null && (
                                  <span className={daysLeft < 0 ? 'text-red-600' : 'text-yellow-600'}>
                                    {daysLeft < 0 ? `Quá hạn ${Math.abs(daysLeft)} ngày` : `Còn ${daysLeft} ngày`}
                                  </span>
                                )}
                              </div>
                            </div>
                            <Button size="sm" className={`h-7 text-xs gap-1 flex-shrink-0 ${t.certStatus === 'expired' ? 'bg-red-600 hover:bg-red-700' : 'bg-yellow-600 hover:bg-yellow-700'}`}>
                              <RefreshCw className="w-3 h-3" /> Gia hạn
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                )}
                <Card className="overflow-hidden">
                  <div className="p-3 border-b border-border">
                    <h4 className="text-sm text-foreground flex items-center gap-2"><Award className="w-4 h-4 text-primary" /> Danh sách Chứng nhận Đào tạo ({allCerts.length})</h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead className="bg-muted/30 border-b border-border">
                        <tr>
                          <th className="text-left py-2.5 px-3 text-muted-foreground">Họ tên</th>
                          <th className="text-left py-2.5 px-3 text-muted-foreground">Bộ phận / Công ty</th>
                          <th className="text-left py-2.5 px-3 text-muted-foreground">Khoá học</th>
                          <th className="text-left py-2.5 px-3 text-muted-foreground">Mã chứng chỉ</th>
                          <th className="text-center py-2.5 px-3 text-muted-foreground">Ngày cấp</th>
                          <th className="text-center py-2.5 px-3 text-muted-foreground">Hết hạn</th>
                          <th className="text-center py-2.5 px-3 text-muted-foreground">Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {allCerts.map((t, i) => {
                          const daysLeft = t.certExpiryDate
                            ? Math.floor((new Date(t.certExpiryDate).getTime() - new Date(TODAY_STR).getTime()) / 86400000)
                            : null;
                          return (
                            <tr key={`cert-${i}`} className="hover:bg-muted/20">
                              <td className="py-2.5 px-3 text-foreground">{t.fullName}</td>
                              <td className="py-2.5 px-3 text-muted-foreground">{t.traineeType === 'internal' ? t.department : t.contractorCompany}</td>
                              <td className="py-2.5 px-3 max-w-[180px]"><p className="truncate text-muted-foreground">{t.courseName}</p></td>
                              <td className="py-2.5 px-3 font-mono text-muted-foreground">{t.certId ?? '—'}</td>
                              <td className="py-2.5 px-3 text-center text-muted-foreground">{t.certIssueDate ?? '—'}</td>
                              <td className="py-2.5 px-3 text-center">
                                {t.certExpiryDate ? (
                                  <span className={daysLeft !== null && daysLeft < 0 ? 'text-red-600' : daysLeft !== null && daysLeft <= 60 ? 'text-yellow-600' : 'text-foreground'}>
                                    {t.certExpiryDate}
                                    {daysLeft !== null && <span className="ml-1 text-muted-foreground">({daysLeft < 0 ? `-${Math.abs(daysLeft)}d` : `+${daysLeft}d`})</span>}
                                  </span>
                                ) : '—'}
                              </td>
                              <td className="py-2.5 px-3 text-center">
                                {t.certStatus ? <span className={`px-1.5 py-0.5 rounded text-xs border ${CERT_STATUS_COLORS[t.certStatus]}`}>{CERT_STATUS_LABELS[t.certStatus]}</span> : '—'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </Card>
              </div>
            );
          })()}

          {/* ── Sub-tab: Dashboard hoàn thành ── */}
          {reportSubTab === 'completion' && (() => {
            const overallPass = allTrainees.filter(t => t.result === 'pass').length;
            const overallFail = allTrainees.filter(t => t.result === 'fail').length;
            const overallAbsent = allTrainees.filter(t => t.result === 'absent').length;
            const overallPending = allTrainees.filter(t => !t.result || t.result === 'pending').length;
            const overallRate = allTrainees.length > 0 ? Math.round((overallPass / allTrainees.length) * 100) : 0;
            return (
              <div className="space-y-5">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <StatCard icon={GraduationCap} label="Tỷ lệ hoàn thành" value={`${overallRate}%`} sub={`${overallPass}/${allTrainees.length} đạt`} color="bg-primary/10 text-primary" />
                  <StatCard icon={CheckCircle2} label="Đạt yêu cầu" value={overallPass} sub="Có chứng chỉ" color="bg-green-100 text-green-600" />
                  <StatCard icon={XCircle} label="Không đạt / Vắng" value={overallFail + overallAbsent} sub={`${overallFail} KĐ · ${overallAbsent} VM`} color="bg-red-100 text-red-600" />
                  <StatCard icon={Clock} label="Chờ kết quả" value={overallPending} sub="Khóa đang diễn ra" color="bg-yellow-100 text-yellow-600" />
                </div>
                <Card className="p-4">
                  <h4 className="text-sm text-foreground mb-3 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" /> Tổng hợp tỷ lệ hoàn thành toàn công ty</h4>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex-1 bg-gray-100 rounded-full h-5 overflow-hidden flex">
                      <div className="bg-green-500 h-5 transition-all" style={{ width: `${allTrainees.length > 0 ? (overallPass / allTrainees.length) * 100 : 0}%` }} />
                      <div className="bg-red-400 h-5 transition-all" style={{ width: `${allTrainees.length > 0 ? (overallFail / allTrainees.length) * 100 : 0}%` }} />
                      <div className="bg-gray-300 h-5 transition-all" style={{ width: `${allTrainees.length > 0 ? (overallAbsent / allTrainees.length) * 100 : 0}%` }} />
                      <div className="bg-yellow-300 h-5 transition-all" style={{ width: `${allTrainees.length > 0 ? (overallPending / allTrainees.length) * 100 : 0}%` }} />
                    </div>
                    <span className="text-sm text-primary flex-shrink-0">{overallRate}%</span>
                  </div>
                  <div className="flex gap-4 text-xs text-muted-foreground flex-wrap">
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-green-500 inline-block" /> Đạt: {overallPass}</span>
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-red-400 inline-block" /> Không đạt: {overallFail}</span>
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-gray-300 inline-block" /> Vắng mặt: {overallAbsent}</span>
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-yellow-300 inline-block" /> Chờ kết quả: {overallPending}</span>
                  </div>
                </Card>
                <div className="space-y-3">
                  <h4 className="text-sm text-foreground flex items-center gap-2"><BookOpen className="w-4 h-4 text-primary" /> Thống kê học viên theo từng Khoá đào tạo</h4>
                  {courses.map((course) => {
                    const total = course.trainees.length;
                    const pass = course.trainees.filter(t => t.result === 'pass').length;
                    const fail = course.trainees.filter(t => t.result === 'fail').length;
                    const absent = course.trainees.filter(t => t.result === 'absent').length;
                    const pending = course.trainees.filter(t => !t.result || t.result === 'pending').length;
                    const rate = total > 0 ? Math.round((pass / total) * 100) : 0;
                    const isExpanded = expandedCourse === course.id;
                    const scored = course.trainees.filter(t => t.score !== undefined);
                    const avgScore = scored.length > 0 ? Math.round(scored.reduce((s, t) => s + (t.score ?? 0), 0) / scored.length) : null;
                    return (
                      <Card key={course.id} className="overflow-hidden">
                        <div className="p-4 cursor-pointer hover:bg-muted/20 transition-colors" onClick={() => setExpandedCourse(isExpanded ? null : course.id)}>
                          <div className="flex items-start gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap mb-1.5">
                                <span className="text-xs font-mono text-muted-foreground">{course.courseCode}</span>
                                <span className={`px-1.5 py-0.5 rounded text-xs border ${COURSE_CATEGORY_COLORS[course.category]}`}>{COURSE_CATEGORY_LABELS[course.category]}</span>
                                <span className={`px-1.5 py-0.5 rounded text-xs ${COURSE_STATUS_COLORS[course.status]}`}>{COURSE_STATUS_LABELS[course.status]}</span>
                              </div>
                              <p className="text-sm text-foreground mb-1.5">{course.name}</p>
                              <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                                <span><Users className="w-3 h-3 inline mr-0.5" />{total} học viên</span>
                                <span><Calendar className="w-3 h-3 inline mr-0.5" />{course.scheduledStartDate}</span>
                                <span>{course.instructor}</span>
                                {avgScore !== null && <span className="text-blue-600">Điểm TB: {avgScore}</span>}
                              </div>
                            </div>
                            <div className="flex items-center gap-3 flex-shrink-0">
                              <div className="hidden sm:grid grid-cols-4 gap-1.5 text-center text-xs">
                                <div className="px-2 py-1 bg-green-50 rounded"><p className="text-green-700">{pass}</p><p className="text-green-600">Đạt</p></div>
                                <div className="px-2 py-1 bg-red-50 rounded"><p className="text-red-700">{fail}</p><p className="text-red-600">KĐ</p></div>
                                <div className="px-2 py-1 bg-gray-50 rounded"><p className="text-gray-700">{absent}</p><p className="text-gray-600">VM</p></div>
                                <div className="px-2 py-1 bg-yellow-50 rounded"><p className="text-yellow-700">{pending}</p><p className="text-yellow-600">Chờ</p></div>
                              </div>
                              <div className={`w-14 h-14 rounded-full border-4 flex items-center justify-center ${rate >= 85 ? 'border-green-400' : rate >= 60 ? 'border-yellow-400' : 'border-red-400'}`}>
                                <span className={`text-sm ${rate >= 85 ? 'text-green-600' : rate >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>{rate}%</span>
                              </div>
                              {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                            </div>
                          </div>
                          <div className="mt-3 flex h-2 rounded-full overflow-hidden bg-gray-100">
                            {pass > 0 && <div className="bg-green-500 h-2" style={{ width: `${(pass / total) * 100}%` }} />}
                            {fail > 0 && <div className="bg-red-400 h-2" style={{ width: `${(fail / total) * 100}%` }} />}
                            {absent > 0 && <div className="bg-gray-300 h-2" style={{ width: `${(absent / total) * 100}%` }} />}
                            {pending > 0 && <div className="bg-yellow-300 h-2" style={{ width: `${(pending / total) * 100}%` }} />}
                          </div>
                        </div>
                        {isExpanded && (
                          <div className="border-t border-border bg-muted/20">
                            <div className="p-3">
                              <p className="text-xs text-muted-foreground mb-2">Danh sách học viên – {course.name.substring(0, 55)}{course.name.length > 55 ? '…' : ''}</p>
                              <div className="overflow-x-auto">
                                <table className="w-full text-xs">
                                  <thead>
                                    <tr className="border-b border-border">
                                      <th className="text-left py-1.5 px-2 text-muted-foreground">Họ tên</th>
                                      <th className="text-left py-1.5 px-2 text-muted-foreground">Bộ phận</th>
                                      <th className="text-left py-1.5 px-2 text-muted-foreground">Chức vụ</th>
                                      <th className="text-center py-1.5 px-2 text-muted-foreground">Điểm</th>
                                      <th className="text-center py-1.5 px-2 text-muted-foreground">Kết quả</th>
                                      <th className="text-center py-1.5 px-2 text-muted-foreground">Chứng chỉ</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-border">
                                    {course.trainees.map((t) => (
                                      <tr key={t.id} className={`${t.result === 'pass' ? 'bg-green-50/30' : t.result === 'fail' || t.result === 'absent' ? 'bg-red-50/30' : ''}`}>
                                        <td className="py-1.5 px-2 text-foreground">{t.fullName}</td>
                                        <td className="py-1.5 px-2 text-muted-foreground">{t.traineeType === 'internal' ? t.department : t.contractorCompany}</td>
                                        <td className="py-1.5 px-2 text-muted-foreground">{t.position}</td>
                                        <td className="py-1.5 px-2 text-center">
                                          {t.score !== undefined
                                            ? <span className={`px-1.5 py-0.5 rounded ${t.score >= course.passingScore ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{t.score}</span>
                                            : '—'}
                                        </td>
                                        <td className="py-1.5 px-2 text-center">
                                          {t.result ? <span className={`px-1.5 py-0.5 rounded text-xs ${RESULT_COLORS[t.result]}`}>{RESULT_LABELS[t.result]}</span> : '—'}
                                        </td>
                                        <td className="py-1.5 px-2 text-center">
                                          {t.certId
                                            ? <span className="text-green-600 font-mono">{t.certId}</span>
                                            : t.certStatus === 'not-issued'
                                              ? <span className="text-muted-foreground">Chưa cấp</span>
                                              : '—'}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </div>
                        )}
                      </Card>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}