import { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import {
  ClipboardList,
  MapPin,
  Users,
  Calendar,
  Send,
  CheckCircle2,
  FileText,
  AlertTriangle,
  Plus,
  Trash2,
  Shield,
  Clock,
  X,
} from 'lucide-react';
import {
  InspectionPlan,
  InspectionType,
  InspectionTheme,
  InspectionFrequency,
  InspectionScope,
  InspectionTeamMember,
  PreInspectionRisk,
  InspectionAreaTarget,
  ChecklistApplication,
  CHECKLIST_TEMPLATES,
  INSPECTION_TYPE_LABELS,
  INSPECTION_THEME_LABELS,
  INSPECTION_SCOPE_LABELS,
  RISK_GROUP_OPTIONS,
} from './SiteInspectionTypes';

interface SiteInspectionPlanFormProps {
  onSubmit: (data: InspectionPlan) => void;
  onCancel?: () => void;
}

const AREA_OPTIONS = [
  'Phân xưởng sản xuất A',
  'Phân xưởng sản xuất B',
  'Phân xưởng hóa chất',
  'Phân xưởng gia công',
  'Khu vực nhà máy chính',
  'Kho nguyên liệu',
  'Kho thành phẩm',
  'Khu vực hành chính',
  'Bãi đỗ xe & Đường nội bộ',
  'Khu xử lý chất thải',
  'Trạm bơm & Hệ thống nước',
  'Trạm biến áp & Phòng điện',
];

const WORK_TYPE_OPTIONS = [
  'Vận hành thiết bị',
  'Bảo trì – Sửa chữa',
  'Thi công xây dựng',
  'Vận chuyển – Kho vận',
  'Xử lý hóa chất',
  'Làm việc trên cao',
  'Làm việc trong không gian hạn chế',
  'Hàn cắt kim loại',
  'Vận hành xe nâng',
  'Vệ sinh công nghiệp',
];

const INSPECTOR_OPTIONS = [
  { name: 'Nguyễn Văn An', unit: 'Phòng ATMT', contact: '0901 234 567' },
  { name: 'Trần Thị Bích', unit: 'Phòng ATMT', contact: '0912 345 678' },
  { name: 'Lê Văn Cường', unit: 'Phân xưởng SX', contact: '0923 456 789' },
  { name: 'Phạm Thị Dung', unit: 'Phòng Kỹ thuật', contact: '0934 567 890' },
  { name: 'Hoàng Văn Em', unit: 'Đội PCCC', contact: '0945 678 901' },
  { name: 'Vũ Thị Phương', unit: 'Phòng QA', contact: '0956 789 012' },
  { name: 'Đỗ Minh Tuấn', unit: 'Phòng ATMT', contact: '0967 890 123' },
  { name: 'Ngô Thị Lan', unit: 'Ban Quản lý DA', contact: '0978 901 234' },
];

const ROLE_OPTIONS = [
  'Trưởng đoàn kiểm tra',
  'Kiểm tra viên',
  'Quan sát viên',
  'Chuyên gia tư vấn',
  'Đại diện đơn vị được kiểm tra',
  'Thư ký đoàn',
];

const getRiskLevelColor = (level: number) => {
  if (level <= 4) return 'bg-green-100 text-green-700 border border-green-300';
  if (level <= 9) return 'bg-yellow-100 text-yellow-700 border border-yellow-300';
  if (level <= 14) return 'bg-orange-100 text-orange-700 border border-orange-300';
  return 'bg-red-100 text-red-700 border border-red-300';
};

const getRiskLevelLabel = (level: number) => {
  if (level <= 4) return 'Thấp';
  if (level <= 9) return 'Trung bình';
  if (level <= 14) return 'Cao';
  return 'Nghiêm trọng';
};

const planCodePreview = `INSP-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`;

// Section header component
function SectionHeader({
  icon: Icon,
  label,
  color,
}: {
  icon: React.ElementType;
  label: string;
  color: string;
}) {
  return (
    <div className={`flex items-center gap-2 pb-3 border-b border-border mb-4`}>
      <div className={`w-7 h-7 rounded-full flex items-center justify-center ${color}`}>
        <Icon className="w-4 h-4" />
      </div>
      <h3 className="text-foreground">{label}</h3>
    </div>
  );
}

export function SiteInspectionPlanForm({ onSubmit, onCancel }: SiteInspectionPlanFormProps) {
  const [submitted, setSubmitted] = useState(false);

  // ─── A. Thông tin chung ───
  const [title, setTitle] = useState('');
  const [objectives, setObjectives] = useState('');
  const [inspectionType, setInspectionType] = useState<InspectionType>('periodic');
  const [theme, setTheme] = useState<InspectionTheme>('safety');
  const [scope, setScope] = useState<InspectionScope>('factory');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');

  // ─── B. Thời gian & Lịch ───
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [frequency, setFrequency] = useState<InspectionFrequency>('monthly');
  const [customFrequency, setCustomFrequency] = useState('');

  // ─── C. Khu vực & Đối tượng ───
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [areaTargets, setAreaTargets] = useState<InspectionAreaTarget[]>([
    { area: '', workType: '', responsibleUnit: '', detailLocation: '' },
  ]);

  const toggleArea = (area: string) => {
    setSelectedAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  };

  const addAreaTarget = () =>
    setAreaTargets((prev) => [
      ...prev,
      { area: '', workType: '', responsibleUnit: '', detailLocation: '' },
    ]);

  const updateAreaTarget = (idx: number, field: keyof InspectionAreaTarget, val: string) =>
    setAreaTargets((prev) => prev.map((a, i) => (i === idx ? { ...a, [field]: val } : a)));

  const removeAreaTarget = (idx: number) =>
    setAreaTargets((prev) => prev.filter((_, i) => i !== idx));

  // ─── D. Checklist ───
  const [checklistApplications, setChecklistApplications] = useState<ChecklistApplication[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');

  const addChecklist = (tplId?: string) => {
    const id = tplId ?? selectedTemplateId;
    const tpl = CHECKLIST_TEMPLATES.find((t) => t.id === id);
    if (!tpl) return;
    if (checklistApplications.find((c) => c.templateId === id)) return;
    setChecklistApplications((prev) => [
      ...prev,
      { templateId: tpl.id, templateName: tpl.name, applicableCondition: '' },
    ]);
    if (!tplId) setSelectedTemplateId('');
  };

  const updateCondition = (idx: number, val: string) =>
    setChecklistApplications((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, applicableCondition: val } : c))
    );

  const removeChecklist = (idx: number) =>
    setChecklistApplications((prev) => prev.filter((_, i) => i !== idx));

  // ─── E. Nhận diện rủi ro ───
  const [risks, setRisks] = useState<PreInspectionRisk[]>([]);

  const addRisk = () =>
    setRisks((prev) => [
      ...prev,
      {
        id: `RISK-${Date.now()}`,
        riskGroup: '',
        hazardDescription: '',
        potentialCause: '',
        probability: 1,
        impact: 1,
        riskLevel: 1,
      },
    ]);

  const updateRisk = (idx: number, field: keyof PreInspectionRisk, val: string | number) => {
    setRisks((prev) =>
      prev.map((r, i) => {
        if (i !== idx) return r;
        const updated = { ...r, [field]: val };
        updated.riskLevel = updated.probability * updated.impact;
        return updated;
      })
    );
  };

  const removeRisk = (idx: number) => setRisks((prev) => prev.filter((_, i) => i !== idx));

  // ─── F. Phân công ───
  const [teamMembers, setTeamMembers] = useState<InspectionTeamMember[]>([
    { id: 'tm-1', name: '', role: 'Trưởng đoàn kiểm tra', unit: '', contact: '', isLead: true },
  ]);

  const addTeamMember = () =>
    setTeamMembers((prev) => [
      ...prev,
      {
        id: `tm-${Date.now()}`,
        name: '',
        role: 'Kiểm tra viên',
        unit: '',
        contact: '',
        isLead: false,
      },
    ]);

  const setLeadMember = (idx: number) => {
    setTeamMembers((prev) =>
      prev.map((m, i) => ({
        ...m,
        isLead: i === idx,
        role:
          i === idx
            ? 'Trưởng đoàn kiểm tra'
            : m.role === 'Trưởng đoàn kiểm tra'
            ? 'Kiểm tra viên'
            : m.role,
      }))
    );
  };

  const updateTeamMember = (
    idx: number,
    field: keyof InspectionTeamMember,
    val: string | boolean
  ) => {
    setTeamMembers((prev) => prev.map((m, i) => (i === idx ? { ...m, [field]: val } : m)));
  };

  const autofillMember = (idx: number, name: string) => {
    const opt = INSPECTOR_OPTIONS.find((o) => o.name === name);
    if (opt) {
      setTeamMembers((prev) =>
        prev.map((m, i) =>
          i === idx ? { ...m, name: opt.name, unit: opt.unit, contact: opt.contact } : m
        )
      );
    } else {
      updateTeamMember(idx, 'name', name);
    }
  };

  const removeTeamMember = (idx: number) =>
    setTeamMembers((prev) => prev.filter((_, i) => i !== idx));

  // ─── Submit ───
  const handleSubmit = () => {
    const leadMember = teamMembers.find((m) => m.isLead);
    const primaryChecklist = checklistApplications[0];

    const plan: InspectionPlan = {
      id: `INSP-${Date.now()}`,
      planCode: planCodePreview,
      title,
      objectives,
      inspectionType,
      theme,
      scope,
      description,
      frequency,
      customFrequency,
      scheduledDate: startDate,
      startDate,
      endDate,
      areaTargets: areaTargets.filter((a) => a.area),
      checklistTemplateId: primaryChecklist?.templateId ?? '',
      checklistTemplateName: primaryChecklist?.templateName ?? '',
      checklistApplications,
      preInspectionRisks: risks,
      leadInspector: leadMember?.name ?? '',
      inspectionTeam: teamMembers.filter((m) => !m.isLead).map((m) => m.name),
      teamMembers,
      status: 'pending-approval',
      createdBy: 'Người dùng hiện tại',
      createdDate: new Date().toISOString().split('T')[0],
      notes,
      area: selectedAreas.join(', ') || areaTargets[0]?.area,
      location: areaTargets[0]?.detailLocation,
    };

    onSubmit(plan);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <Card className="max-w-xl mx-auto p-10 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-foreground mb-2">Kế hoạch đã được gửi duyệt!</h2>
        <p className="text-muted-foreground mb-2">
          Kế hoạch kiểm tra <strong>{title}</strong> đã được gửi đến cấp phê duyệt.
        </p>
        <p className="text-xs text-muted-foreground mb-6">
          Mã kế hoạch: <span className="font-mono text-primary">{planCodePreview}</span>
        </p>
        <Button onClick={onCancel}>Quay lại Dashboard</Button>
      </Card>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-4">

      {/* ══ A. THÔNG TIN CHUNG ══ */}
      <Card className="p-5">
        <SectionHeader icon={ClipboardList} label="A. Thông tin chung" color="bg-primary/10 text-primary" />

        {/* Mã kế hoạch auto */}
        <div className="flex items-center gap-3 px-3 py-2 bg-muted/30 rounded-lg border border-dashed border-border mb-4">
          <span className="text-xs text-muted-foreground">Mã kế hoạch (tự động):</span>
          <span className="font-mono text-sm text-primary">{planCodePreview}</span>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Tên kế hoạch kiểm tra <span className="text-red-500">*</span></Label>
            <Input
              placeholder="VD: Kiểm tra an toàn định kỳ Q2/2026 – Phân xưởng sản xuất A"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Mục tiêu kiểm tra</Label>
            <Textarea
              placeholder="Mô tả mục tiêu tổng quát: đánh giá tuân thủ, phát hiện nguy cơ, cải tiến..."
              value={objectives}
              onChange={(e) => setObjectives(e.target.value)}
              rows={2}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Loại hình kiểm tra <span className="text-red-500">*</span></Label>
              <select
                value={inspectionType}
                onChange={(e) => setInspectionType(e.target.value as InspectionType)}
                className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {(Object.keys(INSPECTION_TYPE_LABELS) as InspectionType[]).map((t) => (
                  <option key={t} value={t}>{INSPECTION_TYPE_LABELS[t]}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Chuyên đề / Lĩnh vực <span className="text-red-500">*</span></Label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as InspectionTheme)}
                className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {(Object.keys(INSPECTION_THEME_LABELS) as InspectionTheme[]).map((t) => (
                  <option key={t} value={t}>{INSPECTION_THEME_LABELS[t]}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Phạm vi áp dụng <span className="text-red-500">*</span></Label>
              <select
                value={scope}
                onChange={(e) => setScope(e.target.value as InspectionScope)}
                className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {(Object.keys(INSPECTION_SCOPE_LABELS) as InspectionScope[]).map((s) => (
                  <option key={s} value={s}>{INSPECTION_SCOPE_LABELS[s]}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Mô tả kế hoạch</Label>
            <Textarea
              placeholder="Căn cứ pháp lý, yêu cầu đặc biệt, phương pháp thực hiện..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
          </div>
        </div>
      </Card>

      {/* ══ B. THỜI GIAN & LỊCH ══ */}
      <Card className="p-5">
        <SectionHeader icon={Calendar} label="B. Thời gian & Lịch kiểm tra" color="bg-blue-100 text-blue-600" />

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="space-y-1.5">
            <Label>Ngày bắt đầu <span className="text-red-500">*</span></Label>
            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Ngày kết thúc</Label>
            <Input
              type="date"
              value={endDate}
              min={startDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Tần suất</Label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as InspectionFrequency)}
              className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="daily">Hàng ngày</option>
              <option value="weekly">Hàng tuần</option>
              <option value="monthly">Hàng tháng</option>
              <option value="quarterly">Hàng quý</option>
              <option value="annual">Hàng năm</option>
              <option value="custom">Tùy chỉnh</option>
            </select>
          </div>
          {frequency === 'custom' ? (
            <div className="space-y-1.5">
              <Label>Tùy chỉnh tần suất</Label>
              <Input
                placeholder="VD: 2 tuần/lần..."
                value={customFrequency}
                onChange={(e) => setCustomFrequency(e.target.value)}
              />
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label>Lịch kiểm tra chi tiết</Label>
              <div className="flex items-center gap-2 h-9 px-3 rounded-md border border-border bg-muted/20 text-xs text-muted-foreground">
                <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                {startDate
                  ? `Bắt đầu ${startDate}${endDate ? ` → ${endDate}` : ''}`
                  : 'Chọn ngày bắt đầu'}
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* ══ C. KHU VỰC & ĐỐI TƯỢNG ══ */}
      <Card className="p-5">
        <SectionHeader icon={MapPin} label="C. Khu vực & Đối tượng kiểm tra" color="bg-green-100 text-green-600" />

        <div className="space-y-4">
          {/* Multi-select areas */}
          <div className="space-y-2">
            <Label>Danh sách khu vực kiểm tra</Label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {AREA_OPTIONS.map((area) => (
                <label
                  key={area}
                  className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all text-xs ${
                    selectedAreas.includes(area)
                      ? 'border-primary bg-primary/5 text-primary'
                      : 'border-border hover:border-primary/40'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedAreas.includes(area)}
                    onChange={() => toggleArea(area)}
                    className="accent-primary flex-shrink-0"
                  />
                  {area}
                </label>
              ))}
            </div>
          </div>

          {/* Detail table */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Chi tiết khu vực & Đối tượng</Label>
              <Button variant="outline" size="sm" onClick={addAreaTarget} className="gap-1 h-7 text-xs">
                <Plus className="w-3 h-3" /> Thêm dòng
              </Button>
            </div>
            <div className="space-y-2">
              {areaTargets.map((row, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-muted/20 rounded-lg border border-border relative"
                >
                  {areaTargets.length > 1 && (
                    <button
                      onClick={() => removeAreaTarget(idx)}
                      className="absolute top-2 right-2 text-muted-foreground hover:text-red-500"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Khu vực</Label>
                    <select
                      value={row.area}
                      onChange={(e) => updateAreaTarget(idx, 'area', e.target.value)}
                      className="w-full border border-border rounded-md px-2 py-1.5 text-xs bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="">-- Chọn --</option>
                      {AREA_OPTIONS.map((a) => (
                        <option key={a} value={a}>{a}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Loại công việc / Hoạt động</Label>
                    <select
                      value={row.workType}
                      onChange={(e) => updateAreaTarget(idx, 'workType', e.target.value)}
                      className="w-full border border-border rounded-md px-2 py-1.5 text-xs bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="">-- Chọn --</option>
                      {WORK_TYPE_OPTIONS.map((w) => (
                        <option key={w} value={w}>{w}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Đơn vị phụ trách</Label>
                    <Input
                      className="text-xs py-1.5 h-auto"
                      placeholder="VD: Phòng SX1"
                      value={row.responsibleUnit}
                      onChange={(e) => updateAreaTarget(idx, 'responsibleUnit', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Vị trí chi tiết</Label>
                    <Input
                      className="text-xs py-1.5 h-auto"
                      placeholder="VD: Tầng 2, Dây chuyền 3"
                      value={row.detailLocation}
                      onChange={(e) => updateAreaTarget(idx, 'detailLocation', e.target.value)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* ══ D. CHECKLIST ÁP DỤNG ══ */}
      <Card className="p-5">
        <SectionHeader icon={FileText} label="D. Checklist áp dụng" color="bg-purple-100 text-purple-600" />

        <div className="space-y-4">
          {/* Add checklist selector */}
          <div className="flex gap-2">
            <select
              value={selectedTemplateId}
              onChange={(e) => setSelectedTemplateId(e.target.value)}
              className="flex-1 border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">-- Chọn mẫu checklist để thêm --</option>
              {CHECKLIST_TEMPLATES.filter(
                (t) => !checklistApplications.find((c) => c.templateId === t.id)
              ).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.items.length} hạng mục)
                </option>
              ))}
            </select>
            <Button
              variant="outline"
              onClick={() => addChecklist()}
              disabled={!selectedTemplateId}
              className="gap-1 flex-shrink-0"
            >
              <Plus className="w-4 h-4" /> Thêm
            </Button>
          </div>

          {/* Checklist cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CHECKLIST_TEMPLATES.map((tpl) => {
              const isAdded = !!checklistApplications.find((c) => c.templateId === tpl.id);
              return (
                <div
                  key={tpl.id}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    isAdded ? 'border-primary bg-primary/5' : 'border-border'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground truncate">{tpl.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {tpl.items.length} hạng mục •{' '}
                        {[...new Set(tpl.items.map((i) => i.category))].length} nhóm
                      </p>
                    </div>
                    {isAdded ? (
                      <button
                        onClick={() => {
                          const idx = checklistApplications.findIndex(
                            (c) => c.templateId === tpl.id
                          );
                          if (idx >= 0) removeChecklist(idx);
                        }}
                        className="text-primary hover:text-red-500 flex-shrink-0"
                        title="Bỏ chọn"
                      >
                        <CheckCircle2 className="w-5 h-5" />
                      </button>
                    ) : (
                      <button
                        onClick={() => addChecklist(tpl.id)}
                        className="text-xs text-primary hover:underline flex-shrink-0 whitespace-nowrap"
                      >
                        + Thêm
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Conditions for added checklists */}
          {checklistApplications.length > 0 && (
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Điều kiện áp dụng</Label>
              {checklistApplications.map((app, idx) => (
                <div
                  key={app.templateId}
                  className="flex items-center gap-2 p-2.5 bg-muted/20 rounded-lg border border-border"
                >
                  <span className="text-xs text-foreground flex-shrink-0 w-44 truncate">
                    {app.templateName}
                  </span>
                  <Input
                    placeholder="Điều kiện áp dụng (khu vực, công việc...)"
                    value={app.applicableCondition}
                    onChange={(e) => updateCondition(idx, e.target.value)}
                    className="text-xs h-7"
                  />
                  <button
                    onClick={() => removeChecklist(idx)}
                    className="text-muted-foreground hover:text-red-500 flex-shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* ══ E. NHẬN DIỆN RỦI RO ══ */}
      <Card className="p-5">
        <div className="flex items-center justify-between pb-3 border-b border-border mb-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-orange-600" />
            </div>
            <h3 className="text-foreground">E. Nhận diện rủi ro (trước kiểm tra)</h3>
          </div>
          <Button variant="outline" size="sm" onClick={addRisk} className="gap-1 h-7 text-xs">
            <Plus className="w-3 h-3" /> Thêm rủi ro
          </Button>
        </div>

        {risks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center border border-dashed border-border rounded-lg">
            <Shield className="w-9 h-9 text-muted-foreground/25 mb-2" />
            <p className="text-sm text-muted-foreground">Chưa có mối nguy nào được nhận diện</p>
            <p className="text-xs text-muted-foreground mt-0.5 mb-3">
              Nhận diện rủi ro trước giúp đoàn kiểm tra chuẩn bị tốt hơn
            </p>
            <Button variant="outline" size="sm" onClick={addRisk} className="gap-1 h-7 text-xs">
              <Plus className="w-3 h-3" /> Thêm mối nguy đầu tiên
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Legend */}
            <div className="flex flex-wrap gap-1.5 text-xs">
              <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded border border-green-300">Thấp (1–4)</span>
              <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded border border-yellow-300">Trung bình (5–9)</span>
              <span className="px-2 py-0.5 bg-orange-100 text-orange-700 rounded border border-orange-300">Cao (10–14)</span>
              <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded border border-red-300">Nghiêm trọng (15–25)</span>
            </div>

            {risks.map((risk, idx) => (
              <div
                key={risk.id}
                className="p-3 bg-muted/20 rounded-lg border border-border space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Mối nguy #{idx + 1}</span>
                  <button
                    onClick={() => removeRisk(idx)}
                    className="text-muted-foreground hover:text-red-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Nhóm rủi ro</Label>
                    <select
                      value={risk.riskGroup}
                      onChange={(e) => updateRisk(idx, 'riskGroup', e.target.value)}
                      className="w-full border border-border rounded-md px-2 py-1.5 text-xs bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="">-- Chọn nhóm --</option>
                      {RISK_GROUP_OPTIONS.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Mô tả mối nguy</Label>
                    <Input
                      className="text-xs py-1.5 h-auto"
                      placeholder="VD: Nguy cơ ngã từ trên cao khi làm việc trên giàn giáo"
                      value={risk.hazardDescription}
                      onChange={(e) => updateRisk(idx, 'hazardDescription', e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Nguyên nhân tiềm ẩn</Label>
                  <Input
                    className="text-xs py-1.5 h-auto"
                    placeholder="VD: Thiếu dây an toàn, giàn giáo không ổn định, thiếu huấn luyện..."
                    value={risk.potentialCause}
                    onChange={(e) => updateRisk(idx, 'potentialCause', e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-3 gap-3 items-end">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Xác suất (1–5)</Label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((v) => (
                        <button
                          key={v}
                          onClick={() => updateRisk(idx, 'probability', v)}
                          className={`w-8 h-7 rounded text-xs border transition-all ${
                            risk.probability === v
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'border-border hover:border-primary/50'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Mức độ ảnh hưởng (1–5)</Label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((v) => (
                        <button
                          key={v}
                          onClick={() => updateRisk(idx, 'impact', v)}
                          className={`w-8 h-7 rounded text-xs border transition-all ${
                            risk.impact === v
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'border-border hover:border-primary/50'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Mức rủi ro (tự tính)</Label>
                    <div
                      className={`px-3 py-1 rounded text-xs text-center ${getRiskLevelColor(
                        risk.riskLevel
                      )}`}
                    >
                      <span className="font-mono">{risk.riskLevel}</span>
                      <span className="ml-1">– {getRiskLevelLabel(risk.riskLevel)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <Button
              variant="outline"
              size="sm"
              onClick={addRisk}
              className="gap-1 w-full border-dashed h-8 text-xs"
            >
              <Plus className="w-3 h-3" /> Thêm mối nguy
            </Button>
          </div>
        )}
      </Card>

      {/* ══ F. PHÂN CÔNG ══ */}
      <Card className="p-5">
        <div className="flex items-center justify-between pb-3 border-b border-border mb-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center">
              <Users className="w-4 h-4 text-indigo-600" />
            </div>
            <h3 className="text-foreground">F. Phân công Đoàn kiểm tra</h3>
          </div>
          <Button variant="outline" size="sm" onClick={addTeamMember} className="gap-1 h-7 text-xs">
            <Plus className="w-3 h-3" /> Thêm thành viên
          </Button>
        </div>

        <div className="mb-3 bg-blue-50 border border-blue-200 rounded-lg p-2.5 text-xs text-blue-700 flex items-center gap-2">
          <Users className="w-3.5 h-3.5 flex-shrink-0" />
          Nhấn ⭐ để chỉ định Trưởng đoàn. Chọn từ danh sách để tự động điền đơn vị và liên hệ.
        </div>

        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="bg-muted/40 border-b border-border">
                <th className="text-left px-3 py-2 text-xs text-muted-foreground w-10">⭐</th>
                <th className="text-left px-3 py-2 text-xs text-muted-foreground w-40">Họ tên</th>
                <th className="text-left px-3 py-2 text-xs text-muted-foreground w-44">Vai trò</th>
                <th className="text-left px-3 py-2 text-xs text-muted-foreground w-36">Đơn vị</th>
                <th className="text-left px-3 py-2 text-xs text-muted-foreground">Liên hệ (SĐT/Email)</th>
                <th className="w-8 px-2 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {teamMembers.map((member, idx) => (
                <tr key={member.id} className={member.isLead ? 'bg-primary/[0.03]' : ''}>
                  <td className="px-3 py-2 text-center">
                    <button
                      onClick={() => setLeadMember(idx)}
                      title="Đặt làm trưởng đoàn"
                      className={`text-base leading-none ${
                        member.isLead
                          ? 'text-yellow-400'
                          : 'text-muted-foreground/25 hover:text-yellow-400'
                      }`}
                    >
                      ⭐
                    </button>
                  </td>
                  <td className="px-2 py-1.5">
                    <select
                      value={member.name}
                      onChange={(e) => autofillMember(idx, e.target.value)}
                      className={`w-full border rounded-md px-2 py-1.5 text-xs bg-background focus:outline-none focus:ring-1 focus:ring-primary ${
                        member.isLead ? 'border-primary/40' : 'border-border'
                      }`}
                    >
                      <option value="">-- Chọn --</option>
                      {INSPECTOR_OPTIONS.map((o) => (
                        <option key={o.name} value={o.name}>{o.name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-2 py-1.5">
                    <select
                      value={member.role}
                      onChange={(e) => updateTeamMember(idx, 'role', e.target.value)}
                      disabled={member.isLead}
                      className="w-full border border-border rounded-md px-2 py-1.5 text-xs bg-background focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-60"
                    >
                      {ROLE_OPTIONS.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-2 py-1.5">
                    <Input
                      className="text-xs py-1.5 h-auto"
                      placeholder="Phòng / Ban"
                      value={member.unit}
                      onChange={(e) => updateTeamMember(idx, 'unit', e.target.value)}
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <Input
                      className="text-xs py-1.5 h-auto"
                      placeholder="0901 234 567 / email@..."
                      value={member.contact}
                      onChange={(e) => updateTeamMember(idx, 'contact', e.target.value)}
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    {teamMembers.length > 1 && (
                      <button
                        onClick={() => removeTeamMember(idx)}
                        className="text-muted-foreground hover:text-red-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={addTeamMember}
          className="gap-1 w-full border-dashed h-8 text-xs mt-2"
        >
          <Plus className="w-3 h-3" /> Thêm thành viên
        </Button>
      </Card>

      {/* ══ GHI CHÚ & SUBMIT ══ */}
      <Card className="p-5">
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>Ghi chú thêm</Label>
            <Textarea
              placeholder="Các yêu cầu đặc biệt, lưu ý trước khi kiểm tra..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
            />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700 flex items-start gap-2">
            <Send className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>
              Sau khi gửi, kế hoạch sẽ chuyển sang trạng thái{' '}
              <strong>"Chờ phê duyệt"</strong>. Bạn sẽ nhận thông báo khi kế hoạch được duyệt và có thể tiến hành
              thực hiện kiểm tra tại hiện trường.
            </span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <Button variant="outline" onClick={onCancel}>
              Hủy bỏ
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!title || !startDate}
              className="gap-2"
            >
              <Send className="w-4 h-4" />
              Gửi phê duyệt
            </Button>
          </div>
        </div>
      </Card>

    </div>
  );
}
