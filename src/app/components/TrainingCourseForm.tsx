import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import {
  GraduationCap,
  Users,
  Calendar,
  MapPin,
  BookOpen,
  Award,
  Plus,
  Trash2,
  Send,
  CheckCircle2,
  Building2,
  Clock,
  X,
} from 'lucide-react';
import {
  TrainingCourse,
  TraineeRecord,
  CourseCategory,
  TrainingTheme,
  COURSE_CATEGORY_LABELS,
  THEME_LABELS,
} from './TrainingTypes';

interface TrainingCourseFormProps {
  onSubmit: (course: TrainingCourse) => void;
  onCancel: () => void;
}

const LEGAL_GROUPS = ['Nhóm 1', 'Nhóm 2', 'Nhóm 3', 'Nhóm 4', 'Nhóm 5', 'Nhóm 6', 'PCCC', 'Hóa chất', 'Thiết bị nâng', 'Không gian hạn chế'];
const DEPT_OPTIONS = ['Phân xưởng sản xuất A', 'Phân xưởng sản xuất B', 'Phân xưởng hóa chất', 'Phân xưởng gia công', 'Bộ phận kho vận', 'Phòng Kỹ thuật', 'Phòng ATMT', 'Phòng QA', 'Ban Quản lý DA', 'Hành chính'];
const CONTRACTOR_COMPANIES = ['Công ty XD Hoàng Long', 'Công ty Điện Nhật Bình', 'Công ty DV Sạch Việt', 'Công ty Cơ điện ABC', 'Công ty Bảo trì Thiên Phú', 'Công ty Xây lắp Đông Nam'];
const INTERNAL_EMPLOYEES = [
  { code: 'NV001', name: 'Trần Văn B', dept: 'Phân xưởng sản xuất', position: 'Công nhân vận hành' },
  { code: 'NV002', name: 'Nguyễn Thị C', dept: 'Phân xưởng sản xuất', position: 'KTV bảo trì' },
  { code: 'NV003', name: 'Lê Văn E', dept: 'Bộ phận kho vận', position: 'Trưởng kho' },
  { code: 'NV004', name: 'Phạm Thị G', dept: 'Phân xưởng hóa chất', position: 'Công nhân hóa chất' },
  { code: 'NV005', name: 'Đặng Văn Phú', dept: 'Phân xưởng sản xuất', position: 'Công nhân vận hành' },
  { code: 'NV006', name: 'Trần Thị Lan', dept: 'Phân xưởng sản xuất', position: 'Công nhân SX' },
  { code: 'NV007', name: 'Lê Công Dũng', dept: 'Phân xưởng sản xuất', position: 'Tổ trưởng SX' },
  { code: 'NV012', name: 'Nguyễn Văn Khoa', dept: 'Phòng Kỹ thuật', position: 'Kỹ sư bảo trì' },
  { code: 'NV016', name: 'Vũ Thị Phương', dept: 'Phòng QA', position: 'Kỹ sư QA' },
  { code: 'NV018', name: 'Lý Văn Thanh', dept: 'Phân xưởng hóa chất', position: 'Kỹ sư hóa chất' },
];

function SectionHeader({ icon: Icon, label, color }: { icon: React.ElementType; label: string; color: string }) {
  return (
    <div className="flex items-center gap-2 pb-3 border-b border-border mb-4">
      <div className={`w-7 h-7 rounded-full flex items-center justify-center ${color}`}>
        <Icon className="w-4 h-4" />
      </div>
      <h3 className="text-foreground">{label}</h3>
    </div>
  );
}

const planCodePreview = `TRN-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100).padStart(3, '0')}`;

export function TrainingCourseForm({ onSubmit, onCancel }: TrainingCourseFormProps) {
  const [submitted, setSubmitted] = useState(false);

  // ── A. Thông tin chung ──
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CourseCategory>('legal');
  const [theme, setTheme] = useState<TrainingTheme>('safety-general');
  const [legalGroup, setLegalGroup] = useState('');
  const [targetAudience, setTargetAudience] = useState<'internal' | 'contractor' | 'both'>('internal');
  const [description, setDescription] = useState('');
  const [objectives, setObjectives] = useState('');
  const [content, setContent] = useState<string[]>(['']);
  const [durationHours, setDurationHours] = useState('');
  const [validityPeriod, setValidityPeriod] = useState('1 năm');
  const [validityMonths, setValidityMonths] = useState(12);
  const [passingScore, setPassingScore] = useState(70);

  // ── B. Thời gian & Địa điểm ──
  const [scheduledStartDate, setScheduledStartDate] = useState('');
  const [scheduledEndDate, setScheduledEndDate] = useState('');
  const [location, setLocation] = useState('');
  const [maxParticipants, setMaxParticipants] = useState(20);

  // ── C. Giảng viên & Tài liệu ──
  const [instructor, setInstructor] = useState('');
  const [instructorOrg, setInstructorOrg] = useState('');
  const [materials, setMaterials] = useState<string[]>(['']);

  // ── D. Học viên ──
  const [trainees, setTrainees] = useState<Partial<TraineeRecord>[]>([
    { traineeType: 'internal', fullName: '', department: '', position: '' },
  ]);

  // Content helpers
  const addContent = () => setContent((p) => [...p, '']);
  const updateContent = (i: number, v: string) => setContent((p) => p.map((x, idx) => idx === i ? v : x));
  const removeContent = (i: number) => setContent((p) => p.filter((_, idx) => idx !== i));

  const addMaterial = () => setMaterials((p) => [...p, '']);
  const updateMaterial = (i: number, v: string) => setMaterials((p) => p.map((x, idx) => idx === i ? v : x));
  const removeMaterial = (i: number) => setMaterials((p) => p.filter((_, idx) => idx !== i));

  // Trainee helpers
  const addTrainee = (type: 'internal' | 'contractor') => {
    setTrainees((p) => [...p, { traineeType: type, fullName: '', department: '', position: '', contractorCompany: type === 'contractor' ? '' : undefined }]);
  };

  const updateTrainee = (i: number, field: keyof TraineeRecord, val: string) => {
    setTrainees((p) => p.map((t, idx) => idx === i ? { ...t, [field]: val } : t));
  };

  const autofillInternal = (i: number, code: string) => {
    const emp = INTERNAL_EMPLOYEES.find((e) => e.code === code);
    if (emp) {
      setTrainees((p) => p.map((t, idx) =>
        idx === i ? { ...t, employeeCode: emp.code, fullName: emp.name, department: emp.dept, position: emp.position } : t
      ));
    } else {
      updateTrainee(i, 'employeeCode', code);
    }
  };

  const removeTrainee = (i: number) => setTrainees((p) => p.filter((_, idx) => idx !== i));

  const handleSubmit = () => {
    const course: TrainingCourse = {
      id: `TRN-${Date.now()}`,
      courseCode: planCodePreview,
      name,
      category,
      theme,
      legalGroup: category === 'legal' ? legalGroup : undefined,
      targetAudience,
      description,
      objectives,
      content: content.filter(Boolean),
      durationHours: Number(durationHours) || 8,
      validityPeriod,
      validityMonths,
      instructor,
      instructorOrg,
      location,
      scheduledStartDate,
      scheduledEndDate: scheduledEndDate || scheduledStartDate,
      maxParticipants,
      trainees: trainees.filter((t) => t.fullName).map((t, i) => ({
        id: `trainee-${Date.now()}-${i}`,
        traineeType: t.traineeType ?? 'internal',
        employeeCode: t.employeeCode,
        contractorCode: t.contractorCode,
        contractorCompany: t.contractorCompany,
        fullName: t.fullName ?? '',
        department: t.department ?? '',
        position: t.position ?? '',
        result: undefined,
        certStatus: 'not-issued',
      })),
      status: 'planned',
      passingScore,
      materials: materials.filter(Boolean),
      createdBy: 'Người dùng hiện tại',
      createdDate: new Date().toISOString().split('T')[0],
    };
    onSubmit(course);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <Card className="max-w-xl mx-auto p-10 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-foreground mb-2">Khóa học đã được tạo!</h2>
        <p className="text-muted-foreground mb-2">
          Khóa đào tạo <strong>{name}</strong> đã được thêm vào kế hoạch.
        </p>
        <p className="text-xs text-muted-foreground mb-6">
          Mã khóa học: <span className="font-mono text-primary">{planCodePreview}</span>
        </p>
        <Button onClick={onCancel}>Quay lại Dashboard</Button>
      </Card>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-4">

      {/* ══ A. THÔNG TIN CHUNG ══ */}
      <Card className="p-5">
        <SectionHeader icon={BookOpen} label="A. Thông tin chung khóa đào tạo" color="bg-primary/10 text-primary" />

        <div className="flex items-center gap-3 px-3 py-2 bg-muted/30 rounded-lg border border-dashed border-border mb-4">
          <span className="text-xs text-muted-foreground">Mã khóa học (tự động):</span>
          <span className="font-mono text-sm text-primary">{planCodePreview}</span>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Tên khóa đào tạo <span className="text-red-500">*</span></Label>
            <Input
              placeholder="VD: An toàn lao động Nhóm 3 – Vận hành máy móc thiết bị..."
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Loại đào tạo <span className="text-red-500">*</span></Label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CourseCategory)}
                className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {(['legal', 'internal', 'contractor-induction'] as CourseCategory[]).map((c) => (
                  <option key={c} value={c}>{COURSE_CATEGORY_LABELS[c]}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Đối tượng đào tạo <span className="text-red-500">*</span></Label>
              <select
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value as 'internal' | 'contractor' | 'both')}
                className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="internal">🏭 Nội bộ (CBCNV)</option>
                <option value="contractor">🏗️ Nhà thầu</option>
                <option value="both">👥 Nội bộ & Nhà thầu</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Chuyên đề</Label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as TrainingTheme)}
                className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {(Object.keys(THEME_LABELS) as TrainingTheme[]).map((t) => (
                  <option key={t} value={t}>{THEME_LABELS[t]}</option>
                ))}
              </select>
            </div>
          </div>

          {category === 'legal' && (
            <div className="space-y-1.5">
              <Label>Nhóm an toàn theo pháp luật</Label>
              <select
                value={legalGroup}
                onChange={(e) => setLegalGroup(e.target.value)}
                className="w-full sm:w-64 border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">-- Chọn nhóm --</option>
                {LEGAL_GROUPS.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Mô tả khóa học</Label>
              <Textarea
                placeholder="Mô tả tổng quan nội dung và căn cứ pháp lý..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Mục tiêu đào tạo</Label>
              <Textarea
                placeholder="Học viên sau khi hoàn thành sẽ..."
                value={objectives}
                onChange={(e) => setObjectives(e.target.value)}
                rows={2}
              />
            </div>
          </div>

          {/* Content list */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Nội dung chương trình</Label>
              <Button variant="outline" size="sm" onClick={addContent} className="gap-1 h-7 text-xs">
                <Plus className="w-3 h-3" /> Thêm nội dung
              </Button>
            </div>
            {content.map((c, i) => (
              <div key={i} className="flex gap-2 items-center">
                <span className="text-xs text-muted-foreground w-5 text-right flex-shrink-0">{i + 1}.</span>
                <Input
                  placeholder={`Nội dung ${i + 1}...`}
                  value={c}
                  onChange={(e) => updateContent(i, e.target.value)}
                  className="flex-1"
                />
                {content.length > 1 && (
                  <button onClick={() => removeContent(i)} className="text-muted-foreground hover:text-red-500">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="space-y-1.5">
              <Label>Số giờ đào tạo <span className="text-red-500">*</span></Label>
              <Input type="number" min={1} placeholder="VD: 16" value={durationHours} onChange={(e) => setDurationHours(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Hiệu lực chứng chỉ</Label>
              <select
                value={validityPeriod}
                onChange={(e) => {
                  const v = e.target.value;
                  setValidityPeriod(v);
                  setValidityMonths(v === '6 tháng' ? 6 : v === '1 năm' ? 12 : v === '2 năm' ? 24 : v === '3 năm' ? 36 : 9999);
                }}
                className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="6 tháng">6 tháng</option>
                <option value="1 năm">1 năm</option>
                <option value="2 năm">2 năm</option>
                <option value="3 năm">3 năm</option>
                <option value="Không hết hạn">Không hết hạn</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Điểm đạt (0–100)</Label>
              <Input type="number" min={0} max={100} value={passingScore} onChange={(e) => setPassingScore(Number(e.target.value))} />
            </div>
            <div className="space-y-1.5">
              <Label>Số học viên tối đa</Label>
              <Input type="number" min={1} value={maxParticipants} onChange={(e) => setMaxParticipants(Number(e.target.value))} />
            </div>
          </div>
        </div>
      </Card>

      {/* ══ B. THỜI GIAN & ĐỊA ĐIỂM ══ */}
      <Card className="p-5">
        <SectionHeader icon={Calendar} label="B. Thời gian & Địa điểm" color="bg-blue-100 text-blue-600" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Label>Ngày bắt đầu <span className="text-red-500">*</span></Label>
            <Input type="date" value={scheduledStartDate} onChange={(e) => setScheduledStartDate(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Ngày kết thúc</Label>
            <Input type="date" value={scheduledEndDate} min={scheduledStartDate} onChange={(e) => setScheduledEndDate(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Địa điểm tổ chức <span className="text-red-500">*</span></Label>
            <Input placeholder="VD: Hội trường A – Tầng 2, Sân bãi thực hành..." value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
        </div>
      </Card>

      {/* ══ C. GIẢNG VIÊN & TÀI LIỆU ══ */}
      <Card className="p-5">
        <SectionHeader icon={GraduationCap} label="C. Giảng viên & Tài liệu đào tạo" color="bg-purple-100 text-purple-600" />
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Tên giảng viên / Người phụ trách <span className="text-red-500">*</span></Label>
              <Input placeholder="VD: TS. Nguyễn Hoài Nam, Trần Văn C..." value={instructor} onChange={(e) => setInstructor(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Đơn vị giảng dạy</Label>
              <Input placeholder="VD: Trung tâm AT Lao động HN, Phòng ATMT Nội bộ..." value={instructorOrg} onChange={(e) => setInstructorOrg(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Tài liệu đào tạo</Label>
              <Button variant="outline" size="sm" onClick={addMaterial} className="gap-1 h-7 text-xs">
                <Plus className="w-3 h-3" /> Thêm tài liệu
              </Button>
            </div>
            {materials.map((m, i) => (
              <div key={i} className="flex gap-2 items-center">
                <Input
                  placeholder={`VD: Giáo trình AT lao động, Sổ tay thực hành...`}
                  value={m}
                  onChange={(e) => updateMaterial(i, e.target.value)}
                  className="flex-1"
                />
                {materials.length > 1 && (
                  <button onClick={() => removeMaterial(i)} className="text-muted-foreground hover:text-red-500">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* ══ D. DANH SÁCH HỌC VIÊN ══ */}
      <Card className="p-5">
        <div className="flex items-center justify-between pb-3 border-b border-border mb-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center">
              <Users className="w-4 h-4 text-green-600" />
            </div>
            <h3 className="text-foreground">D. Danh sách học viên</h3>
          </div>
          <div className="flex gap-2">
            {(targetAudience === 'internal' || targetAudience === 'both') && (
              <Button variant="outline" size="sm" onClick={() => addTrainee('internal')} className="gap-1 h-7 text-xs border-teal-300 text-teal-700 hover:bg-teal-50">
                <Plus className="w-3 h-3" /> Nội bộ
              </Button>
            )}
            {(targetAudience === 'contractor' || targetAudience === 'both') && (
              <Button variant="outline" size="sm" onClick={() => addTrainee('contractor')} className="gap-1 h-7 text-xs border-amber-300 text-amber-700 hover:bg-amber-50">
                <Plus className="w-3 h-3" /> Nhà thầu
              </Button>
            )}
          </div>
        </div>

        <div className="mb-3 text-xs text-muted-foreground bg-muted/20 border border-border rounded-lg p-2.5">
          Nhân viên nội bộ: chọn từ danh sách để tự động điền thông tin. Nhà thầu: điền thủ công hoặc chọn công ty từ danh sách.
        </div>

        {trainees.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-border rounded-lg">
            <Users className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Chưa có học viên nào</p>
          </div>
        ) : (
          <div className="space-y-2">
            {trainees.map((t, i) => (
              <div
                key={i}
                className={`p-3 rounded-lg border ${t.traineeType === 'contractor' ? 'border-amber-200 bg-amber-50/20' : 'border-teal-200 bg-teal-50/20'}`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-0.5 rounded text-xs ${t.traineeType === 'contractor' ? 'bg-amber-100 text-amber-700' : 'bg-teal-100 text-teal-700'}`}>
                    {t.traineeType === 'contractor' ? '🏗️ Nhà thầu' : '🏭 Nội bộ'}
                  </span>
                  <span className="text-xs text-muted-foreground">Học viên #{i + 1}</span>
                  <button onClick={() => removeTrainee(i)} className="ml-auto text-muted-foreground hover:text-red-500">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {t.traineeType === 'internal' ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Chọn nhân viên</Label>
                      <select
                        value={t.employeeCode ?? ''}
                        onChange={(e) => autofillInternal(i, e.target.value)}
                        className="w-full border border-border rounded-md px-2 py-1.5 text-xs bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        <option value="">-- Chọn --</option>
                        {INTERNAL_EMPLOYEES.map((emp) => (
                          <option key={emp.code} value={emp.code}>{emp.name} ({emp.code})</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Họ tên</Label>
                      <Input className="text-xs py-1.5 h-auto" value={t.fullName ?? ''} onChange={(e) => updateTrainee(i, 'fullName', e.target.value)} placeholder="Họ và tên" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Bộ phận</Label>
                      <select
                        value={t.department ?? ''}
                        onChange={(e) => updateTrainee(i, 'department', e.target.value)}
                        className="w-full border border-border rounded-md px-2 py-1.5 text-xs bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        <option value="">-- Chọn --</option>
                        {DEPT_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Chức vụ</Label>
                      <Input className="text-xs py-1.5 h-auto" value={t.position ?? ''} onChange={(e) => updateTrainee(i, 'position', e.target.value)} placeholder="Chức vụ..." />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Công ty nhà thầu</Label>
                      <select
                        value={t.contractorCompany ?? ''}
                        onChange={(e) => updateTrainee(i, 'contractorCompany', e.target.value)}
                        className="w-full border border-border rounded-md px-2 py-1.5 text-xs bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        <option value="">-- Chọn --</option>
                        {CONTRACTOR_COMPANIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Họ tên</Label>
                      <Input className="text-xs py-1.5 h-auto" value={t.fullName ?? ''} onChange={(e) => updateTrainee(i, 'fullName', e.target.value)} placeholder="Họ và tên" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Mã nhà thầu</Label>
                      <Input className="text-xs py-1.5 h-auto" value={t.contractorCode ?? ''} onChange={(e) => updateTrainee(i, 'contractorCode', e.target.value)} placeholder="VD: NT-007" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Chức vụ</Label>
                      <Input className="text-xs py-1.5 h-auto" value={t.position ?? ''} onChange={(e) => updateTrainee(i, 'position', e.target.value)} placeholder="Chức vụ..." />
                    </div>
                  </div>
                )}
              </div>
            ))}

            <div className="flex gap-2 pt-1">
              {(targetAudience === 'internal' || targetAudience === 'both') && (
                <Button variant="outline" size="sm" onClick={() => addTrainee('internal')} className="flex-1 gap-1 border-dashed border-teal-300 text-teal-700 h-8 text-xs">
                  <Plus className="w-3 h-3" /> Thêm học viên nội bộ
                </Button>
              )}
              {(targetAudience === 'contractor' || targetAudience === 'both') && (
                <Button variant="outline" size="sm" onClick={() => addTrainee('contractor')} className="flex-1 gap-1 border-dashed border-amber-300 text-amber-700 h-8 text-xs">
                  <Plus className="w-3 h-3" /> Thêm học viên nhà thầu
                </Button>
              )}
            </div>
          </div>
        )}
      </Card>

      {/* ══ E. CHỨNG CHỈ ══ */}
      <Card className="p-5">
        <SectionHeader icon={Award} label="E. Thông tin Chứng chỉ" color="bg-yellow-100 text-yellow-600" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-3 rounded-lg bg-muted/20 border border-border space-y-1 text-sm">
            <p className="text-xs text-muted-foreground">Hiệu lực chứng chỉ</p>
            <p className="text-foreground">{validityPeriod}</p>
          </div>
          <div className="p-3 rounded-lg bg-muted/20 border border-border space-y-1 text-sm">
            <p className="text-xs text-muted-foreground">Điểm đạt tối thiểu</p>
            <p className="text-foreground">{passingScore}/100</p>
          </div>
          <div className="p-3 rounded-lg bg-muted/20 border border-border space-y-1 text-sm">
            <p className="text-xs text-muted-foreground">Đối tượng nhận chứng chỉ</p>
            <p className="text-foreground">Học viên đạt ≥ {passingScore} điểm</p>
          </div>
        </div>
        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-700 flex items-start gap-2">
          <Award className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>
            Hệ thống sẽ tự động tính ngày hết hạn chứng chỉ dựa trên ngày cấp và hiệu lực ({validityPeriod}).
            Cảnh báo sẽ được gửi trước <strong>60 ngày</strong> khi chứng chỉ sắp hết hạn.
          </span>
        </div>
      </Card>

      {/* ══ SUBMIT ══ */}
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={onCancel}>Hủy bỏ</Button>
          <Button onClick={handleSubmit} disabled={!name || !scheduledStartDate || !location} className="gap-2">
            <Send className="w-4 h-4" />
            Tạo khóa đào tạo
          </Button>
        </div>
      </Card>

    </div>
  );
}
