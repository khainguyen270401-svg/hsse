// ─── Training Position Suggest ───────────────────────────────────────────────
// Gợi ý danh sách nhân viên nội bộ cần tham gia khóa đào tạo bắt buộc
// dựa trên vị trí công việc (TRAINING_MATRIX) × hồ sơ đào tạo thực tế.

import { useState, useMemo } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  Users,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  Search,
  ShieldAlert,
  ArrowRight,
  GraduationCap,
  Building2,
  BookOpen,
  BarChart3,
  RefreshCw,
  Info,
  Star,
  UserCheck,
  Zap,
} from 'lucide-react';
import {
  TRAINING_MATRIX,
  SAMPLE_COURSES,
  COURSE_CATEGORY_COLORS,
  COURSE_CATEGORY_LABELS,
  CYCLE_LABELS,
} from './TrainingTypes';

// ─── Theme display helpers ────────────────────────────────────────────────────
const THEME_ICONS: Record<string, string> = {
  'safety-general': '⚙️',
  'fire-prevention': '🔥',
  electrical: '⚡',
  'height-work': '🧗',
  chemical: '🧪',
  loto: '🔒',
  'confined-space': '🕳️',
  forklift: '🏗️',
  warehouse: '📦',
  'contractor-safety': '👷',
};

const THEME_LABELS: Record<string, string> = {
  'safety-general': 'AT lao động Nhóm 3',
  'fire-prevention': 'Phòng cháy chữa cháy',
  electrical: 'An toàn điện',
  'height-work': 'Làm việc trên cao',
  chemical: 'An toàn hóa chất',
  loto: 'LOTO – Cách ly năng lượng',
  'confined-space': 'Không gian hạn chế',
  forklift: 'Vận hành xe nâng',
  warehouse: 'An toàn kho vận',
  'contractor-safety': 'An toàn nhà thầu',
};

// ─── Internal employee roster ─────────────────────────────────────────────────
const INTERNAL_EMPLOYEES = [
  { employeeCode: 'NV001', fullName: 'Trần Văn B',       department: 'Phân xưởng sản xuất',  position: 'Công nhân vận hành máy',     hireDate: '2020-03-15' },
  { employeeCode: 'NV002', fullName: 'Nguyễn Thị C',     department: 'Phân xưởng sản xuất',  position: 'Kỹ thuật viên bảo trì',      hireDate: '2019-07-01' },
  { employeeCode: 'NV003', fullName: 'Lê Văn E',         department: 'Bộ phận kho vận',       position: 'Trưởng kho',                  hireDate: '2018-01-10' },
  { employeeCode: 'NV004', fullName: 'Phạm Thị G',       department: 'Phân xưởng hóa chất',  position: 'Công nhân xử lý hóa chất',   hireDate: '2021-06-20' },
  { employeeCode: 'NV005', fullName: 'Đặng Văn Phú',     department: 'Phân xưởng sản xuất',  position: 'Công nhân vận hành máy',     hireDate: '2020-11-05' },
  { employeeCode: 'NV006', fullName: 'Trần Thị Lan',     department: 'Phân xưởng sản xuất',  position: 'Công nhân SX',               hireDate: '2022-03-01' },
  { employeeCode: 'NV007', fullName: 'Lê Công Dũng',     department: 'Phân xưởng sản xuất',  position: 'Tổ trưởng SX',               hireDate: '2017-05-15' },
  { employeeCode: 'NV008', fullName: 'Hoàng Văn Quân',   department: 'Phân xưởng SX B',      position: 'Công nhân vận hành',          hireDate: '2021-09-10' },
  { employeeCode: 'NV009', fullName: 'Nguyễn Thị Minh',  department: 'Phân xưởng SX B',      position: 'Công nhân SX',               hireDate: '2023-01-15' },
  { employeeCode: 'NV010', fullName: 'Bùi Văn Hải',      department: 'Phân xưởng gia công',  position: 'Vận hành CNC',               hireDate: '2020-08-20' },
  { employeeCode: 'NV011', fullName: 'Phạm Thị Thu',     department: 'Phân xưởng gia công',  position: 'Công nhân SX',               hireDate: '2025-11-01' },
  { employeeCode: 'NV012', fullName: 'Nguyễn Văn Khoa',  department: 'Phòng Kỹ thuật',        position: 'Kỹ sư bảo trì',             hireDate: '2019-04-10' },
  { employeeCode: 'NV013', fullName: 'Đỗ Minh Tuấn',    department: 'Phòng ATMT',            position: 'Chuyên viên ATMT',           hireDate: '2020-01-20' },
  { employeeCode: 'NV014', fullName: 'Trương Văn Nam',   department: 'Phân xưởng SX B',      position: 'Tổ trưởng bảo dưỡng',        hireDate: '2018-09-15' },
  { employeeCode: 'NV015', fullName: 'Lê Thị Xuân',      department: 'Phòng Kỹ thuật',        position: 'Kỹ thuật viên',             hireDate: '2022-07-01' },
  { employeeCode: 'NV016', fullName: 'Vũ Thị Phương',    department: 'Phòng QA',              position: 'Kỹ sư QA',                  hireDate: '2021-03-20' },
  { employeeCode: 'NV017', fullName: 'Bùi Đức Minh',     department: 'Phân xưởng SX A',      position: 'Kỹ thuật viên điện',         hireDate: '2020-05-15' },
  { employeeCode: 'NV018', fullName: 'Lý Văn Thanh',     department: 'Phân xưởng hóa chất',  position: 'Kỹ sư hóa chất',            hireDate: '2019-11-10' },
  { employeeCode: 'NV019', fullName: 'Đinh Thị Hồng',    department: 'Phân xưởng hóa chất',  position: 'Công nhân pha chế',          hireDate: '2022-04-01' },
  { employeeCode: 'NV020', fullName: 'Cao Văn Bình',     department: 'Phân xưởng hóa chất',  position: 'Quản lý kho hóa chất',       hireDate: '2021-08-15' },
  { employeeCode: 'NV021', fullName: 'Nguyễn Hữu Lộc',  department: 'Bộ phận kho vận',       position: 'Lái xe nâng',                hireDate: '2020-12-01' },
  { employeeCode: 'NV022', fullName: 'Trần Thị Kim',     department: 'Bộ phận kho vận',       position: 'Nhân viên kho',              hireDate: '2023-06-15' },
];

// ─── Position → Matrix mapping ─────────────────────────────────────────────
// Maps actual HR position names to TRAINING_MATRIX position names
const POSITION_TO_MATRIX: Record<string, string> = {
  'Công nhân vận hành máy':   'Công nhân vận hành máy móc',
  'Công nhân vận hành':       'Công nhân vận hành máy móc',
  'Vận hành CNC':             'Công nhân vận hành máy móc',
  'Công nhân SX':             'Công nhân vận hành máy móc',
  'Kỹ thuật viên bảo trì':   'Kỹ thuật viên bảo trì',
  'Kỹ thuật viên':            'Kỹ thuật viên bảo trì',
  'Kỹ thuật viên điện':       'Kỹ thuật viên bảo trì',
  'Công nhân xử lý hóa chất':'Công nhân xử lý hóa chất',
  'Kỹ sư hóa chất':           'Công nhân xử lý hóa chất',
  'Công nhân pha chế':        'Công nhân xử lý hóa chất',
  'Trưởng kho':               'Trưởng kho',
  'Lái xe nâng':              'Trưởng kho',
  'Nhân viên kho':            'Trưởng kho',
  'Quản lý kho hóa chất':    'Trưởng kho',
  'Kỹ sư bảo trì':            'Kỹ sư bảo trì',
  'Tổ trưởng bảo dưỡng':     'Kỹ sư bảo trì',
  'Tổ trưởng SX':             'Tổ trưởng sản xuất',
};

// ─── Types ────────────────────────────────────────────────────────────────────
type ComplianceStatus = 'compliant' | 'expiring' | 'expired' | 'failed' | 'absent' | 'missing';
type OverallStatus = 'compliant' | 'partial' | 'non-compliant' | 'no-matrix';

interface CourseCompliance {
  courseTheme: string;
  courseName: string;
  category: string;
  legalGroup?: string;
  cycle: string;
  linkedRiskIds?: string[];
  status: ComplianceStatus;
  certExpiryDate?: string;
  score?: number;
  suggestedCourseId?: string;
  suggestedCourseName?: string;
}

interface EmployeeCompliance {
  employeeCode: string;
  fullName: string;
  department: string;
  position: string;
  hireDate: string;
  matrixPosition?: string;
  courses: CourseCompliance[];
  overallStatus: OverallStatus;
  compliantCount: number;
  missingCount: number;
  expiredCount: number;
  expiringCount: number;
}

// ─── Status display helpers ───────────────────────────────────────────────────
const STATUS_CONFIG: Record<ComplianceStatus, { label: string; color: string; icon: React.ElementType; dot: string }> = {
  compliant: { label: 'Đạt – Còn hiệu lực', color: 'bg-green-100 text-green-700 border-green-200', icon: CheckCircle2, dot: 'bg-green-500' },
  expiring:  { label: 'Sắp hết hạn (<60 ngày)', color: 'bg-yellow-100 text-yellow-700 border-yellow-200', icon: Clock, dot: 'bg-yellow-400' },
  expired:   { label: 'Chứng chỉ hết hạn', color: 'bg-red-100 text-red-700 border-red-200', icon: XCircle, dot: 'bg-red-500' },
  failed:    { label: 'Không đạt – Cần học lại', color: 'bg-red-100 text-red-700 border-red-200', icon: XCircle, dot: 'bg-red-400' },
  absent:    { label: 'Vắng mặt – Cần bổ sung', color: 'bg-gray-100 text-gray-600 border-gray-200', icon: AlertTriangle, dot: 'bg-gray-400' },
  missing:   { label: 'Chưa đào tạo', color: 'bg-purple-100 text-purple-700 border-purple-200', icon: BookOpen, dot: 'bg-purple-500' },
};

const OVERALL_CONFIG: Record<OverallStatus, { label: string; cls: string; icon: React.ElementType }> = {
  compliant:      { label: 'Đầy đủ',        cls: 'bg-green-100 text-green-700 border-green-300',   icon: CheckCircle2 },
  partial:        { label: 'Ch��a đầy đủ',   cls: 'bg-yellow-100 text-yellow-700 border-yellow-300', icon: AlertTriangle },
  'non-compliant':{ label: 'Không tuân thủ', cls: 'bg-red-100 text-red-700 border-red-300',         icon: XCircle },
  'no-matrix':    { label: 'Chưa có ma trận', cls: 'bg-gray-100 text-gray-500 border-gray-300',     icon: Info },
};

// ─── Main component ───────────────────────────────────────────────────────────
export function TrainingPositionSuggest({
  onViewCourse,
}: {
  onViewCourse?: (courseId: string) => void;
}) {
  const [expandedEmp, setExpandedEmp] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'dept'>('list');

  // ── Step 1: Build compliance map from actual training records ──────────────
  const complianceMap = useMemo(() => {
    // empCode → { courseTheme → best record }
    const map: Record<string, Record<string, {
      result?: string;
      certStatus?: string;
      certExpiryDate?: string;
      score?: number;
      courseId: string;
    }>> = {};

    SAMPLE_COURSES.forEach((course) => {
      course.trainees.forEach((trainee) => {
        if (trainee.traineeType !== 'internal' || !trainee.employeeCode) return;
        const code = trainee.employeeCode;
        if (!map[code]) map[code] = {};
        const existing = map[code][course.theme];
        // Prefer 'pass' over any other result
        const betterThanExisting =
          !existing ||
          (trainee.result === 'pass' && existing.result !== 'pass') ||
          (trainee.result === 'pass' && existing.result === 'pass' && trainee.certStatus === 'valid' && existing.certStatus !== 'valid');
        if (betterThanExisting) {
          map[code][course.theme] = {
            result: trainee.result,
            certStatus: trainee.certStatus,
            certExpiryDate: trainee.certExpiryDate,
            score: trainee.score,
            courseId: course.id,
          };
        }
      });
    });
    return map;
  }, []);

  // ── Step 2: Map courseTheme → suggested course id/name ────────────────────
  const themeToSuggestedCourse = useMemo(() => {
    const map: Record<string, { id: string; name: string }> = {};
    SAMPLE_COURSES.forEach((c) => {
      if (!map[c.theme]) {
        map[c.theme] = { id: c.id, name: c.name };
      }
    });
    return map;
  }, []);

  // ── Step 3: Build per-employee compliance ─────────────────────────────────
  const matrixByPosition = useMemo(() => {
    const m: Record<string, typeof TRAINING_MATRIX[0]> = {};
    TRAINING_MATRIX.forEach((row) => { m[row.position] = row; });
    return m;
  }, []);

  const employeeCompliance = useMemo((): EmployeeCompliance[] => {
    return INTERNAL_EMPLOYEES.map((emp) => {
      const matrixPosition = POSITION_TO_MATRIX[emp.position] ?? emp.position;
      const matrixRow = matrixByPosition[matrixPosition];

      if (!matrixRow) {
        return {
          ...emp,
          matrixPosition: undefined,
          courses: [],
          overallStatus: 'no-matrix',
          compliantCount: 0,
          missingCount: 0,
          expiredCount: 0,
          expiringCount: 0,
        };
      }

      const empRecord = complianceMap[emp.employeeCode] ?? {};
      const suggested = themeToSuggestedCourse;

      const courses: CourseCompliance[] = matrixRow.requirements.map((req) => {
        const record = empRecord[req.courseTheme];
        let status: ComplianceStatus = 'missing';

        if (record) {
          if (record.result === 'pass') {
            if (record.certStatus === 'valid') status = 'compliant';
            else if (record.certStatus === 'expiring-soon') status = 'expiring';
            else if (record.certStatus === 'expired') status = 'expired';
            else status = 'compliant'; // no cert (once) or pending
          } else if (record.result === 'fail') {
            status = 'failed';
          } else if (record.result === 'absent') {
            status = 'absent';
          } else if (record.result === 'pending') {
            status = 'missing'; // still pending
          } else {
            status = 'missing';
          }
        }

        return {
          courseTheme: req.courseTheme,
          courseName: req.courseName,
          category: req.category,
          legalGroup: req.legalGroup,
          cycle: req.cycle,
          linkedRiskIds: req.linkedRiskIds,
          status,
          certExpiryDate: record?.certExpiryDate,
          score: record?.score,
          suggestedCourseId: suggested[req.courseTheme]?.id,
          suggestedCourseName: suggested[req.courseTheme]?.name,
        };
      });

      const compliantCount = courses.filter((c) => c.status === 'compliant').length;
      const expiredCount = courses.filter((c) => c.status === 'expired').length;
      const expiringCount = courses.filter((c) => c.status === 'expiring').length;
      const missingCount = courses.filter((c) => ['missing', 'failed', 'absent'].includes(c.status)).length;

      let overallStatus: OverallStatus;
      if (expiredCount > 0 || missingCount > 0) {
        overallStatus = expiredCount > 0 ? 'non-compliant' : 'non-compliant';
      } else if (expiringCount > 0) {
        overallStatus = 'partial';
      } else if (compliantCount === courses.length) {
        overallStatus = 'compliant';
      } else {
        overallStatus = 'partial';
      }

      return {
        ...emp,
        matrixPosition,
        courses,
        overallStatus,
        compliantCount,
        missingCount,
        expiredCount,
        expiringCount,
      };
    });
  }, [complianceMap, matrixByPosition, themeToSuggestedCourse]);

  // ── Step 4: Filters ───────────────────────────────────────────────────────
  const departments = useMemo(() => {
    return [...new Set(INTERNAL_EMPLOYEES.map((e) => e.department))].sort();
  }, []);

  const filtered = useMemo(() => {
    return employeeCompliance.filter((e) => {
      if (search) {
        const q = search.toLowerCase();
        if (
          !e.fullName.toLowerCase().includes(q) &&
          !e.employeeCode.toLowerCase().includes(q) &&
          !e.position.toLowerCase().includes(q)
        )
          return false;
      }
      if (deptFilter && e.department !== deptFilter) return false;
      if (statusFilter && e.overallStatus !== statusFilter) return false;
      return true;
    });
  }, [employeeCompliance, search, deptFilter, statusFilter]);

  // ── Summary counts ────────────────────────────────────────────────────────
  const totalCompliant    = employeeCompliance.filter((e) => e.overallStatus === 'compliant').length;
  const totalNonCompliant = employeeCompliance.filter((e) => e.overallStatus === 'non-compliant').length;
  const totalPartial      = employeeCompliance.filter((e) => e.overallStatus === 'partial').length;
  const totalNoMatrix     = employeeCompliance.filter((e) => e.overallStatus === 'no-matrix').length;
  const complianceRate    = Math.round((totalCompliant / (employeeCompliance.length || 1)) * 100);

  // ── Department group for dept view ────────────────────────────────────────
  const byDept = useMemo(() => {
    const map: Record<string, EmployeeCompliance[]> = {};
    filtered.forEach((e) => {
      if (!map[e.department]) map[e.department] = [];
      map[e.department].push(e);
    });
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  return (
    <div className="space-y-5">
      {/* ── Info banner ── */}
      <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-xs text-indigo-700 flex items-start gap-2">
        <Zap className="w-4 h-4 flex-shrink-0 mt-0.5 text-indigo-500" />
        <div>
          <strong>Gợi ý Đào tạo Bắt buộc:</strong> Hệ thống tự động đối soát{' '}
          <em>Vị trí công việc (HRM)</em> với <em>Ma trận đào tạo</em> và{' '}
          <em>Hồ sơ đào tạo thực tế</em> để xác định từng nhân viên cần tham gia
          khóa học nào — đảm bảo 100% tuân thủ nghĩa vụ pháp luật AT.
        </div>
      </div>

      {/* ── Summary stats ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Đầy đủ chứng chỉ</p>
              <p className="text-2xl text-green-700">{totalCompliant}</p>
              <p className="text-xs text-muted-foreground">{complianceRate}% tổng số</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
              <XCircle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Không tuân thủ</p>
              <p className="text-2xl text-red-700">{totalNonCompliant}</p>
              <p className="text-xs text-muted-foreground">Cần xử lý ngay</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Sắp hết hạn</p>
              <p className="text-2xl text-yellow-700">{totalPartial}</p>
              <p className="text-xs text-muted-foreground">Cần lên kế hoạch</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
              <Info className="w-5 h-5 text-gray-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Chưa có ma trận</p>
              <p className="text-2xl text-gray-600">{totalNoMatrix}</p>
              <p className="text-xs text-muted-foreground">Cần cập nhật vị trí</p>
            </div>
          </div>
        </Card>
      </div>

      {/* ── Compliance rate bar ── */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-foreground flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-primary" /> Tỷ lệ tuân thủ đào tạo toàn nhà máy
          </span>
          <span className={`text-sm ${complianceRate >= 80 ? 'text-green-600' : complianceRate >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
            {complianceRate}%
          </span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
          <div
            className={`h-3 rounded-full transition-all ${complianceRate >= 80 ? 'bg-green-500' : complianceRate >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
            style={{ width: `${complianceRate}%` }}
          />
        </div>
        <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 inline-block" /> {totalCompliant} đầy đủ</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" /> {totalPartial} sắp hết hạn</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> {totalNonCompliant} không tuân thủ</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-gray-300 inline-block" /> {totalNoMatrix} chưa có ma trận</span>
        </div>
      </Card>

      {/* ── Filters & view mode ── */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-44">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Tìm tên, mã NV, vị trí..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">Tất cả bộ phận</option>
          {departments.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="compliant">✅ Đầy đủ</option>
          <option value="partial">⚠️ Sắp hết hạn</option>
          <option value="non-compliant">❌ Không tuân thủ</option>
          <option value="no-matrix">ℹ️ Chưa có ma trận</option>
        </select>
        {(search || deptFilter || statusFilter) && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => { setSearch(''); setDeptFilter(''); setStatusFilter(''); }}
            className="h-9 text-xs gap-1"
          >
            <RefreshCw className="w-3 h-3" /> Xóa lọc
          </Button>
        )}
        <div className="ml-auto flex gap-1">
          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-1.5 rounded-md text-xs border transition-colors ${viewMode === 'list' ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}
          >
            <Users className="w-3.5 h-3.5 inline mr-1" />Nhân viên
          </button>
          <button
            onClick={() => setViewMode('dept')}
            className={`px-3 py-1.5 rounded-md text-xs border transition-colors ${viewMode === 'dept' ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}
          >
            <Building2 className="w-3.5 h-3.5 inline mr-1" />Bộ phận
          </button>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">{filtered.length}/{employeeCompliance.length} nhân viên</p>

      {/* ══ LIST VIEW ══ */}
      {viewMode === 'list' && (
        <div className="space-y-2">
          {filtered.map((emp) => (
            <EmployeeComplianceCard
              key={emp.employeeCode}
              emp={emp}
              isExpanded={expandedEmp === emp.employeeCode}
              onToggle={() => setExpandedEmp(expandedEmp === emp.employeeCode ? null : emp.employeeCode)}
              onViewCourse={onViewCourse}
            />
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-10 text-muted-foreground text-sm">
              <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
              Không tìm thấy nhân viên phù hợp
            </div>
          )}
        </div>
      )}

      {/* ══ DEPT VIEW ══ */}
      {viewMode === 'dept' && (
        <div className="space-y-4">
          {byDept.map(([dept, emps]) => {
            const dCompliant = emps.filter((e) => e.overallStatus === 'compliant').length;
            const dRate = Math.round((dCompliant / emps.length) * 100);
            return (
              <Card key={dept} className="overflow-hidden">
                <div className="px-4 py-3 bg-muted/20 border-b border-border flex items-center gap-3">
                  <Building2 className="w-4 h-4 text-primary flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-foreground">{dept}</span>
                      <span className={`text-xs ${dRate >= 80 ? 'text-green-600' : dRate >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {dRate}% tuân thủ
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full ${dRate >= 80 ? 'bg-green-500' : dRate >= 60 ? 'bg-yellow-400' : 'bg-red-500'}`}
                        style={{ width: `${dRate}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground flex-shrink-0">{dCompliant}/{emps.length} người</span>
                </div>
                <div className="divide-y divide-border/50">
                  {emps.map((emp) => (
                    <EmployeeComplianceCard
                      key={emp.employeeCode}
                      emp={emp}
                      isExpanded={expandedEmp === emp.employeeCode}
                      onToggle={() => setExpandedEmp(expandedEmp === emp.employeeCode ? null : emp.employeeCode)}
                      onViewCourse={onViewCourse}
                      noBorder
                    />
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* ── Position coverage legend ── */}
      <Card className="p-4 bg-muted/10">
        <h4 className="text-sm text-foreground mb-3 flex items-center gap-2">
          <Star className="w-4 h-4 text-primary" /> Vị trí trong Ma trận Đào tạo
        </h4>
        <div className="flex flex-wrap gap-2">
          {TRAINING_MATRIX.filter((r) => r.position !== 'Nhân sự nhà thầu (chung)').map((row) => (
            <div key={row.id} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-background border border-border text-xs">
              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${row.riskLevel === 'high' ? 'bg-red-500' : row.riskLevel === 'medium' ? 'bg-yellow-400' : 'bg-green-400'}`} />
              <span className="text-foreground">{row.position}</span>
              <span className="text-muted-foreground">· {row.requirements.length} khóa</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── Employee compliance card ─────────────────────────────────────────────────
function EmployeeComplianceCard({
  emp,
  isExpanded,
  onToggle,
  onViewCourse,
  noBorder = false,
}: {
  emp: EmployeeCompliance;
  isExpanded: boolean;
  onToggle: () => void;
  onViewCourse?: (courseId: string) => void;
  noBorder?: boolean;
}) {
  const overall = OVERALL_CONFIG[emp.overallStatus];
  const OverallIcon = overall.icon;

  const urgentCount = emp.courses.filter((c) => ['expired', 'failed', 'missing'].includes(c.status)).length;
  const expiringCount = emp.courses.filter((c) => c.status === 'expiring').length;

  return (
    <div className={noBorder ? '' : 'rounded-xl border border-border overflow-hidden'}>
      {/* Header row */}
      <div
        className="flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/20 transition-colors"
        onClick={onToggle}
      >
        {/* Avatar */}
        <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-sm
          ${emp.overallStatus === 'compliant' ? 'bg-green-100 text-green-700' :
            emp.overallStatus === 'non-compliant' ? 'bg-red-100 text-red-700' :
            emp.overallStatus === 'partial' ? 'bg-yellow-100 text-yellow-700' :
            'bg-gray-100 text-gray-500'}`}
        >
          {emp.fullName.charAt(emp.fullName.lastIndexOf(' ') + 1)}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-0.5">
            <span className="text-sm text-foreground">{emp.fullName}</span>
            <span className="font-mono text-xs text-muted-foreground">{emp.employeeCode}</span>
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border ${overall.cls}`}>
              <OverallIcon className="w-3 h-3" /> {overall.label}
            </span>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{emp.department}</span>
            <span className="flex items-center gap-1"><UserCheck className="w-3 h-3" />{emp.position}</span>
            {emp.matrixPosition && emp.matrixPosition !== emp.position && (
              <span className="text-indigo-500 flex items-center gap-0.5">
                <ArrowRight className="w-3 h-3" /> Ma trận: {emp.matrixPosition}
              </span>
            )}
          </div>
        </div>

        {/* Course progress mini */}
        {emp.overallStatus !== 'no-matrix' && emp.courses.length > 0 && (
          <div className="flex items-center gap-2 flex-shrink-0">
            {urgentCount > 0 && (
              <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 border border-red-200 rounded-full px-2 py-0.5">
                <XCircle className="w-3 h-3" /> {urgentCount} cần học
              </span>
            )}
            {expiringCount > 0 && urgentCount === 0 && (
              <span className="flex items-center gap-1 text-xs text-yellow-600 bg-yellow-50 border border-yellow-200 rounded-full px-2 py-0.5">
                <Clock className="w-3 h-3" /> {expiringCount} sắp hết hạn
              </span>
            )}
            {/* Mini dots */}
            <div className="flex gap-0.5">
              {emp.courses.map((c, i) => (
                <span
                  key={i}
                  className={`w-2.5 h-2.5 rounded-full ${STATUS_CONFIG[c.status].dot}`}
                  title={`${THEME_LABELS[c.courseTheme] ?? c.courseTheme}: ${STATUS_CONFIG[c.status].label}`}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              {emp.compliantCount}/{emp.courses.length}
            </span>
          </div>
        )}
        {emp.overallStatus === 'no-matrix' && (
          <span className="text-xs text-muted-foreground italic flex-shrink-0">Chưa có ma trận</span>
        )}
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />
        )}
      </div>

      {/* Expanded course list */}
      {isExpanded && (
        <div className="border-t border-border bg-muted/5 px-4 py-3 space-y-2">
          {emp.overallStatus === 'no-matrix' ? (
            <div className="text-xs text-muted-foreground py-2 flex items-center gap-2">
              <Info className="w-4 h-4 text-gray-400 flex-shrink-0" />
              Vị trí <strong>{emp.position}</strong> chưa được định nghĩa trong ma trận đào tạo.
              Vui lòng cập nhật ma trận để hệ thống có thể gợi ý khóa học phù hợp.
            </div>
          ) : (
            <>
              <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5" />
                Các khóa đào tạo b��t buộc theo vị trí <strong>{emp.matrixPosition}</strong>:
              </p>
              {emp.courses.map((course, idx) => {
                const statusCfg = STATUS_CONFIG[course.status];
                const StatusIcon = statusCfg.icon;
                const needsAction = ['expired', 'failed', 'absent', 'missing'].includes(course.status);
                const isExpiring = course.status === 'expiring';

                return (
                  <div
                    key={idx}
                    className={`flex items-start gap-3 p-3 rounded-lg border text-xs ${
                      needsAction ? 'bg-red-50/50 border-red-200' :
                      isExpiring  ? 'bg-yellow-50/50 border-yellow-200' :
                      'bg-green-50/30 border-green-200'
                    }`}
                  >
                    {/* Theme icon */}
                    <span className="text-base flex-shrink-0 mt-0.5">
                      {THEME_ICONS[course.courseTheme] ?? '📚'}
                    </span>

                    {/* Course info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                        <span className="text-foreground">{course.courseName}</span>
                        {course.legalGroup && (
                          <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">{course.legalGroup}</span>
                        )}
                        <span className={`px-1.5 py-0.5 rounded border ${COURSE_CATEGORY_COLORS[course.category as keyof typeof COURSE_CATEGORY_COLORS]}`}>
                          {COURSE_CATEGORY_LABELS[course.category as keyof typeof COURSE_CATEGORY_LABELS]}
                        </span>
                        {course.linkedRiskIds?.map((rid) => (
                          <span key={rid} className="px-1.5 py-0.5 rounded bg-orange-100 text-orange-600 border border-orange-200 flex items-center gap-0.5">
                            <ShieldAlert className="w-2.5 h-2.5" /> {rid}
                          </span>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-3 text-muted-foreground">
                        <span>Chu kỳ: {CYCLE_LABELS[course.cycle as keyof typeof CYCLE_LABELS] ?? course.cycle}</span>
                        {course.certExpiryDate && (
                          <span className={isExpiring ? 'text-yellow-600' : needsAction ? 'text-red-600' : 'text-green-600'}>
                            HH chứng chỉ: {course.certExpiryDate}
                          </span>
                        )}
                        {course.score !== undefined && (
                          <span>Điểm: {course.score}</span>
                        )}
                      </div>
                    </div>

                    {/* Status badge */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded border ${statusCfg.color}`}>
                        <StatusIcon className="w-3 h-3" />
                        {statusCfg.label}
                      </span>
                      {(needsAction || isExpiring) && course.suggestedCourseId && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs gap-1 border-primary/40 text-primary hover:bg-primary/5"
                          onClick={(e) => {
                            e.stopPropagation();
                            onViewCourse?.(course.suggestedCourseId!);
                          }}
                        >
                          Xem khóa <ArrowRight className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      )}
    </div>
  );
}