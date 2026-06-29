import { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Input } from './ui/input';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Minus,
  Plus,
  ClipboardCheck,
  MapPin,
  User,
  Calendar,
  Clock,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  Send,
  Flag,
  ShieldAlert,
  Wrench,
  Camera,
  Video,
  Paperclip,
  StickyNote,
} from 'lucide-react';
import {
  InspectionPlan,
  ChecklistItem,
  ChecklistResult,
  Finding,
  FindingSeverity,
  FindingClassification,
  CHECKLIST_TEMPLATES,
  CHECKLIST_RESULT_LABELS,
  CHECKLIST_RESULT_COLORS,
} from './SiteInspectionTypes';
import { CAPA } from './CAPAForm';

interface SiteInspectionExecutionFormProps {
  plan: InspectionPlan;
  onComplete: (plan: InspectionPlan, newCAPAs: CAPA[]) => void;
  onCancel: () => void;
}

type SubTab = 'risk' | 'handling' | 'evidence';

const RESULT_BUTTONS: {
  result: ChecklistResult;
  label: string;
  icon: React.ReactNode;
  cls: string;
  activeCls: string;
}[] = [
  {
    result: 'compliant',
    label: 'Phù hợp',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    cls: 'border-green-300 bg-green-50 text-green-700 hover:bg-green-100',
    activeCls: 'ring-2 ring-green-400 ring-offset-1',
  },
  {
    result: 'non-compliant',
    label: 'Không phù hợp',
    icon: <XCircle className="w-3.5 h-3.5" />,
    cls: 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100',
    activeCls: 'ring-2 ring-red-400 ring-offset-1',
  },
  {
    result: 'hazard',
    label: 'Nguy cơ',
    icon: <AlertTriangle className="w-3.5 h-3.5" />,
    cls: 'border-orange-300 bg-orange-50 text-orange-700 hover:bg-orange-100',
    activeCls: 'ring-2 ring-orange-400 ring-offset-1',
  },
  {
    result: 'na',
    label: 'N/A',
    icon: <Minus className="w-3.5 h-3.5" />,
    cls: 'border-gray-300 bg-gray-50 text-gray-600 hover:bg-gray-100',
    activeCls: 'ring-2 ring-gray-400 ring-offset-1',
  },
];

const HAZARD_TYPE_OPTIONS = [
  'Cơ học (kẹp, cắt, nghiền)',
  'Điện (giật, chập cháy)',
  'Nhiệt (bỏng, cháy nổ)',
  'Hóa học (ăn mòn, độc hại)',
  'Sinh học (vi khuẩn, virus)',
  'Ergonomic (tư thế, gánh nặng)',
  'Vật lý (ồn, rung, bức xạ)',
  'Ngã từ trên cao',
  'Va chạm xe cộ/thiết bị',
  'Trơn trượt, vấp ngã',
];

const VIOLATION_COLORS: Record<string, string> = {
  low: 'text-green-700',
  medium: 'text-yellow-700',
  high: 'text-orange-700',
  critical: 'text-red-700',
};

const getRiskColor = (level: number) => {
  if (level <= 4) return 'bg-green-100 text-green-700 border-green-300';
  if (level <= 9) return 'bg-yellow-100 text-yellow-700 border-yellow-300';
  if (level <= 14) return 'bg-orange-100 text-orange-700 border-orange-300';
  return 'bg-red-100 text-red-700 border-red-300';
};
const getRiskLabel = (level: number) => {
  if (level <= 4) return 'Thấp';
  if (level <= 9) return 'Trung bình';
  if (level <= 14) return 'Cao';
  return 'Nghiêm trọng';
};

export function SiteInspectionExecutionForm({
  plan,
  onComplete,
  onCancel,
}: SiteInspectionExecutionFormProps) {
  const template = CHECKLIST_TEMPLATES.find((t) => t.id === plan.checklistTemplateId);

  const [checklist, setChecklist] = useState<ChecklistItem[]>(
    (template?.items ?? []).map((item) => ({ ...item }))
  );

  // Which item is expanded
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  // Which sub-tab is active per item
  const [activeSubTab, setActiveSubTab] = useState<Record<string, SubTab>>({});

  const [executedBy, setExecutedBy] = useState(plan.leadInspector);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('');
  const [executionDate, setExecutionDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [attendees, setAttendees] = useState(plan.inspectionTeam.join(', '));
  const [overallConclusion, setOverallConclusion] = useState('');
  const [recommendation, setRecommendation] = useState('');

  const [capaForms, setCapaForms] = useState<
    Record<
      string,
      {
        open: boolean;
        description: string;
        severity: FindingSeverity;
        classification: FindingClassification;
        assignedTo: string;
        dueDate: string;
        recommendation: string;
      }
    >
  >({});

  const [submitting, setSubmitting] = useState(false);

  // ── helpers ──
  const updateItem = (id: string, patch: Partial<ChecklistItem>) => {
    setChecklist((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const updateRisk = (id: string, field: keyof ChecklistItem, val: string | number) => {
    setChecklist((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, [field]: val };
        const p = field === 'riskProbability' ? Number(val) : updated.riskProbability ?? 1;
        const i = field === 'riskImpact' ? Number(val) : updated.riskImpact ?? 1;
        updated.riskLevel = p * i;
        return updated;
      })
    );
  };

  const setItemResult = (id: string, result: ChecklistResult) => {
    updateItem(id, { result });
    if (result === 'non-compliant' || result === 'hazard') {
      setExpandedItem(id);
      setActiveSubTab((prev) => ({ ...prev, [id]: prev[id] ?? 'risk' }));
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedItem((prev) => (prev === id ? null : id));
    setActiveSubTab((prev) => ({ ...prev, [id]: prev[id] ?? 'risk' }));
  };

  const setSubTab = (id: string, tab: SubTab) => {
    setActiveSubTab((prev) => ({ ...prev, [id]: tab }));
  };

  const toggleCapaForm = (itemId: string) => {
    setCapaForms((prev) => ({
      ...prev,
      [itemId]: prev[itemId]
        ? { ...prev[itemId], open: !prev[itemId].open }
        : {
            open: true,
            description: '',
            severity: 'medium',
            classification: 'non-compliant',
            assignedTo: '',
            dueDate: '',
            recommendation: '',
          },
    }));
  };

  const updateCapaForm = (itemId: string, field: string, value: string) => {
    setCapaForms((prev) => ({
      ...prev,
      [itemId]: { ...prev[itemId], [field]: value },
    }));
  };

  // ── Statistics ──
  const answered = checklist.filter((i) => i.result).length;
  const compliant = checklist.filter((i) => i.result === 'compliant').length;
  const nonCompliant = checklist.filter((i) => i.result === 'non-compliant').length;
  const hazard = checklist.filter((i) => i.result === 'hazard').length;
  const naCount = checklist.filter((i) => i.result === 'na').length;
  const applicable = checklist.filter((i) => i.result && i.result !== 'na').length;
  const complianceRate = applicable > 0 ? Math.round((compliant / applicable) * 100) : 0;
  const categories = [...new Set(checklist.map((i) => i.category))];
  const canSubmit =
    answered === checklist.length && !!overallConclusion && !!endTime && !!executionDate;

  // ── Submit ──
  const handleSubmit = () => {
    setSubmitting(true);
    const findings: Finding[] = [];
    const newCAPAs: CAPA[] = [];

    checklist.forEach((item) => {
      if (item.result === 'non-compliant' || item.result === 'hazard') {
        const finding: Finding = {
          id: `FND-${Date.now()}-${item.id}`,
          checklistItemId: item.id,
          description: item.notes || item.requirement,
          category: item.category,
          classification: item.result === 'hazard' ? 'hazard' : 'non-compliant',
          severity: item.violationLevel ?? (item.result === 'hazard' ? 'high' : capaForms[item.id]?.severity ?? 'medium'),
          evidenceDescription: item.evidenceDescription,
          recommendedAction: item.suggestedAction || capaForms[item.id]?.recommendation,
          capaCreated: !!(capaForms[item.id]?.open && capaForms[item.id]?.description),
        };
        findings.push(finding);

        const capaForm = capaForms[item.id];
        if (capaForm?.open && capaForm?.description) {
          const capaId = `CAPA-${Date.now()}-${item.id}`;
          finding.capaId = capaId;
          newCAPAs.push({
            id: capaId,
            capaCode: `CAPA-${new Date().getFullYear()}-INSP-${String(newCAPAs.length + 1).padStart(3, '0')}`,
            source: 'inspection',
            sourceReference: plan.planCode,
            problemDescription: capaForm.description || item.requirement,
            rootCause: '',
            actionType: 'corrective',
            proposedAction: item.suggestedAction || capaForm.recommendation,
            assignedTo: capaForm.assignedTo,
            department: '',
            dueDate: capaForm.dueDate || item.slaDays || '',
            priority:
              capaForm.severity === 'critical'
                ? 'critical'
                : capaForm.severity === 'high'
                ? 'high'
                : 'medium',
            status: 'not-started',
            progress: 0,
            evidenceDocuments: [],
            createdBy: executedBy,
            createdDate: executionDate,
          });
        }
      }
    });

    const updatedPlan: InspectionPlan = {
      ...plan,
      status: 'completed',
      result: {
        executedBy,
        executionDate,
        startTime,
        endTime,
        attendees: attendees.split(',').map((s) => s.trim()).filter(Boolean),
        checklist,
        findings,
        totalItems: checklist.length,
        compliantItems: compliant,
        nonCompliantItems: nonCompliant,
        hazardItems: hazard,
        naItems: naCount,
        complianceRate,
        overallConclusion,
        recommendation,
      },
    };

    onComplete(updatedPlan, newCAPAs);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <button
            onClick={onCancel}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại
          </button>
          <h2 className="text-foreground">{plan.title}</h2>
          <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {plan.area}
            </span>
            <span className="flex items-center gap-1">
              <User className="w-3.5 h-3.5" /> {plan.leadInspector}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> {plan.scheduledDate}
            </span>
          </div>
        </div>
        <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs flex-shrink-0">
          Đang thực hiện
        </span>
      </div>

      {/* ── Progress ── */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">
            Tiến độ: {answered}/{checklist.length} hạng mục
          </span>
          <span
            className={`text-sm ${
              complianceRate >= 85
                ? 'text-green-600'
                : complianceRate >= 70
                ? 'text-yellow-600'
                : 'text-red-600'
            }`}
          >
            Tuân thủ: {applicable > 0 ? `${complianceRate}%` : '—'}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
          <div
            className="bg-primary h-2 rounded-full transition-all"
            style={{ width: `${(answered / Math.max(checklist.length, 1)) * 100}%` }}
          />
        </div>
        <div className="grid grid-cols-4 gap-2 text-center text-xs">
          <div className="p-2 bg-green-50 rounded">
            <p className="text-green-700">{compliant}</p>
            <p className="text-green-600">Phù hợp</p>
          </div>
          <div className="p-2 bg-red-50 rounded">
            <p className="text-red-700">{nonCompliant}</p>
            <p className="text-red-600">Không phù hợp</p>
          </div>
          <div className="p-2 bg-orange-50 rounded">
            <p className="text-orange-700">{hazard}</p>
            <p className="text-orange-600">Nguy cơ</p>
          </div>
          <div className="p-2 bg-gray-50 rounded">
            <p className="text-gray-700">{naCount}</p>
            <p className="text-gray-600">N/A</p>
          </div>
        </div>
      </Card>

      {/* ── Execution info ── */}
      <Card className="p-5 space-y-4">
        <h3 className="text-foreground flex items-center gap-2">
          <Clock className="w-4 h-4 text-primary" />
          Thông tin thực hiện
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label>Ngày thực hiện</Label>
            <Input type="date" value={executionDate} onChange={(e) => setExecutionDate(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Người thực hiện</Label>
            <Input value={executedBy} onChange={(e) => setExecutedBy(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Giờ bắt đầu</Label>
            <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Giờ kết thúc <span className="text-red-500">*</span></Label>
            <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
          </div>
        </div>
        <div className="space-y-1">
          <Label>Những người tham dự (phân cách bằng dấu phẩy)</Label>
          <Input
            value={attendees}
            onChange={(e) => setAttendees(e.target.value)}
            placeholder="VD: Nguyễn Văn A, Trần Thị B"
          />
        </div>
      </Card>

      {/* ── Checklist by category ── */}
      {categories.map((category) => {
        const items = checklist.filter((i) => i.category === category);
        const catCompliant = items.filter((i) => i.result === 'compliant').length;
        const catAnswered = items.filter((i) => i.result).length;
        return (
          <Card key={category} className="overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 bg-muted/30 border-b border-border">
              <h4 className="text-foreground">{category}</h4>
              <span className="text-xs text-muted-foreground">
                {catAnswered}/{items.length} •{' '}
                {catAnswered > 0 ? `${catCompliant} phù hợp` : 'Chưa đánh giá'}
              </span>
            </div>

            <div className="divide-y divide-border/50">
              {items.map((item, idx) => {
                const isExpanded = expandedItem === item.id;
                const currentTab = activeSubTab[item.id] ?? 'risk';
                const isNonConform = item.result === 'non-compliant' || item.result === 'hazard';
                const riskLevel = item.riskLevel ?? (item.riskProbability ?? 1) * (item.riskImpact ?? 1);

                return (
                  <div key={item.id} className="p-4">
                    {/* ── Row: index + requirement + result buttons ── */}
                    <div className="flex items-start gap-3">
                      <span className="text-xs text-muted-foreground mt-1 flex-shrink-0 w-5 text-right">
                        {idx + 1}.
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground mb-2">{item.requirement}</p>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {RESULT_BUTTONS.map((btn) => (
                            <button
                              key={btn.result}
                              onClick={() => setItemResult(item.id, btn.result)}
                              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs transition-all ${btn.cls} ${
                                item.result === btn.result ? btn.activeCls : ''
                              }`}
                            >
                              {btn.icon}
                              {btn.label}
                            </button>
                          ))}

                          {/* Expand toggle – always available */}
                          <button
                            onClick={() => toggleExpand(item.id)}
                            className={`flex items-center gap-1 text-xs ml-auto transition-colors ${
                              isExpanded
                                ? 'text-primary'
                                : 'text-muted-foreground hover:text-foreground'
                            }`}
                          >
                            Chi tiết
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>

                        {/* ── EXPANDED PANEL ── */}
                        {isExpanded && (
                          <div className="mt-3 border border-border rounded-xl overflow-hidden">
                            {/* Sub-tab nav */}
                            <div className="flex border-b border-border bg-muted/20">
                              {(
                                [
                                  { key: 'risk', label: 'Nhận diện rủi ro', icon: ShieldAlert, color: 'text-orange-600' },
                                  { key: 'handling', label: 'Xử lý khi không đạt', icon: Wrench, color: 'text-red-600' },
                                  { key: 'evidence', label: 'Bằng chứng', icon: Camera, color: 'text-blue-600' },
                                ] as const
                              ).map((tab) => (
                                <button
                                  key={tab.key}
                                  onClick={() => setSubTab(item.id, tab.key)}
                                  className={`flex items-center gap-1.5 px-4 py-2 text-xs flex-1 justify-center transition-all border-b-2 ${
                                    currentTab === tab.key
                                      ? `border-primary bg-background ${tab.color}`
                                      : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30'
                                  }`}
                                >
                                  <tab.icon className="w-3.5 h-3.5 flex-shrink-0" />
                                  <span className="hidden sm:inline">{tab.label}</span>
                                  <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
                                </button>
                              ))}
                            </div>

                            {/* ────── TAB 1: NHẬN DIỆN RỦI RO ────── */}
                            {currentTab === 'risk' && (
                              <div className="p-4 space-y-3">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  <div className="space-y-1">
                                    <Label className="text-xs flex items-center gap-1">
                                      <ShieldAlert className="w-3 h-3 text-orange-500" />
                                      Loại mối nguy
                                    </Label>
                                    <select
                                      value={item.riskHazardType ?? ''}
                                      onChange={(e) =>
                                        updateItem(item.id, { riskHazardType: e.target.value })
                                      }
                                      className="w-full border border-border rounded-md px-2 py-1.5 text-xs bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                                    >
                                      <option value="">-- Chọn loại --</option>
                                      {HAZARD_TYPE_OPTIONS.map((h) => (
                                        <option key={h} value={h}>
                                          {h}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                  <div className="space-y-1">
                                    <Label className="text-xs">Mô tả rủi ro</Label>
                                    <Input
                                      className="text-xs py-1.5 h-auto"
                                      placeholder="Mô tả ngắn gọn rủi ro nhận diện..."
                                      value={item.riskDescription ?? ''}
                                      onChange={(e) =>
                                        updateItem(item.id, { riskDescription: e.target.value })
                                      }
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-3 gap-3 items-end">
                                  {/* Probability */}
                                  <div className="space-y-1">
                                    <Label className="text-xs">Xác suất (1–5)</Label>
                                    <div className="flex gap-1">
                                      {[1, 2, 3, 4, 5].map((v) => (
                                        <button
                                          key={v}
                                          onClick={() => updateRisk(item.id, 'riskProbability', v)}
                                          className={`w-8 h-7 rounded text-xs border transition-all ${
                                            (item.riskProbability ?? 1) === v
                                              ? 'bg-orange-500 text-white border-orange-500'
                                              : 'border-border hover:border-orange-300 text-muted-foreground'
                                          }`}
                                        >
                                          {v}
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Impact */}
                                  <div className="space-y-1">
                                    <Label className="text-xs">Mức độ ảnh hưởng (1–5)</Label>
                                    <div className="flex gap-1">
                                      {[1, 2, 3, 4, 5].map((v) => (
                                        <button
                                          key={v}
                                          onClick={() => updateRisk(item.id, 'riskImpact', v)}
                                          className={`w-8 h-7 rounded text-xs border transition-all ${
                                            (item.riskImpact ?? 1) === v
                                              ? 'bg-red-500 text-white border-red-500'
                                              : 'border-border hover:border-red-300 text-muted-foreground'
                                          }`}
                                        >
                                          {v}
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Risk level auto */}
                                  <div className="space-y-1">
                                    <Label className="text-xs">Mức độ rủi ro</Label>
                                    <div
                                      className={`px-3 py-1.5 rounded-md text-xs border text-center ${getRiskColor(
                                        riskLevel
                                      )}`}
                                    >
                                      <span className="font-mono">{riskLevel}</span>
                                      <span className="ml-1">– {getRiskLabel(riskLevel)}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* ────── TAB 2: XỬ LÝ KHI KHÔNG ĐẠT ────── */}
                            {currentTab === 'handling' && (
                              <div className="p-4 space-y-3">
                                {!isNonConform && (
                                  <div className="flex items-center gap-2 p-2.5 bg-green-50 border border-green-200 rounded-lg text-xs text-green-700">
                                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                                    Hạng mục này chưa có kết quả không đạt — thông tin bên dưới chỉ áp dụng khi phát hiện vi phạm.
                                  </div>
                                )}

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  {/* Requires CAPA */}
                                  <div className="space-y-1">
                                    <Label className="text-xs flex items-center gap-1">
                                      <Flag className="w-3 h-3 text-red-500" />
                                      Yêu cầu tạo CAPA
                                    </Label>
                                    <div className="flex gap-2">
                                      {[
                                        { val: true, label: 'Có', cls: 'border-red-300 bg-red-50 text-red-700' },
                                        { val: false, label: 'Không', cls: 'border-gray-300 bg-gray-50 text-gray-600' },
                                      ].map((opt) => (
                                        <button
                                          key={String(opt.val)}
                                          onClick={() =>
                                            updateItem(item.id, { requiresCapa: opt.val })
                                          }
                                          className={`flex-1 py-1.5 rounded-md border text-xs transition-all ${opt.cls} ${
                                            item.requiresCapa === opt.val
                                              ? 'ring-2 ring-offset-1 ring-current'
                                              : 'opacity-60 hover:opacity-100'
                                          }`}
                                        >
                                          {opt.label}
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Violation level */}
                                  <div className="space-y-1">
                                    <Label className="text-xs">Mức độ vi phạm</Label>
                                    <select
                                      value={item.violationLevel ?? ''}
                                      onChange={(e) =>
                                        updateItem(item.id, {
                                          violationLevel: e.target.value as FindingSeverity,
                                        })
                                      }
                                      className={`w-full border border-border rounded-md px-2 py-1.5 text-xs bg-background focus:outline-none focus:ring-1 focus:ring-primary ${
                                        item.violationLevel
                                          ? VIOLATION_COLORS[item.violationLevel]
                                          : ''
                                      }`}
                                    >
                                      <option value="">-- Chọn mức độ --</option>
                                      <option value="low">🟢 Thấp – Nhắc nhở</option>
                                      <option value="medium">🟡 Trung bình – Cảnh báo</option>
                                      <option value="high">🟠 Cao – Yêu cầu xử lý ngay</option>
                                      <option value="critical">🔴 Nghiêm trọng – Dừng hoạt động</option>
                                    </select>
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <Label className="text-xs">SLA xử lý</Label>
                                  <Input
                                    className="text-xs py-1.5 h-auto"
                                    placeholder="VD: 24 giờ, 3 ngày, 1 tuần..."
                                    value={item.slaDays ?? ''}
                                    onChange={(e) =>
                                      updateItem(item.id, { slaDays: e.target.value })
                                    }
                                  />
                                </div>

                                <div className="space-y-1">
                                  <Label className="text-xs">Gợi ý hành động khắc phục</Label>
                                  <Textarea
                                    className="text-xs"
                                    rows={2}
                                    placeholder="VD: Trang bị lại PPE, lắp chắn bảo vệ, huấn luyện bổ sung..."
                                    value={item.suggestedAction ?? ''}
                                    onChange={(e) =>
                                      updateItem(item.id, { suggestedAction: e.target.value })
                                    }
                                  />
                                </div>

                                {/* CAPA quick form */}
                                {isNonConform && (
                                  <div className="pt-1">
                                    <button
                                      onClick={() => toggleCapaForm(item.id)}
                                      className="flex items-center gap-1.5 text-xs text-primary hover:underline"
                                    >
                                      <Flag className="w-3.5 h-3.5" />
                                      {capaForms[item.id]?.open
                                        ? 'Ẩn form tạo CAPA'
                                        : 'Tạo CAPA từ phát hiện này'}
                                    </button>

                                    {capaForms[item.id]?.open && (
                                      <div className="mt-3 p-3 bg-orange-50 border border-orange-200 rounded-lg space-y-3">
                                        <p className="text-xs text-orange-700 flex items-center gap-1">
                                          <AlertTriangle className="w-3.5 h-3.5" />
                                          Tạo CAPA – Hành động khắc phục & Phòng ngừa
                                        </p>
                                        <div className="grid grid-cols-2 gap-2">
                                          <div className="col-span-2 space-y-1">
                                            <Label className="text-xs">Mô tả vấn đề</Label>
                                            <Textarea
                                              value={capaForms[item.id]?.description || ''}
                                              onChange={(e) =>
                                                updateCapaForm(item.id, 'description', e.target.value)
                                              }
                                              rows={2}
                                              className="text-xs"
                                              placeholder="Mô tả rõ vấn đề và hành động cần thực hiện..."
                                            />
                                          </div>
                                          <div className="space-y-1">
                                            <Label className="text-xs">Mức độ</Label>
                                            <select
                                              value={capaForms[item.id]?.severity || 'medium'}
                                              onChange={(e) =>
                                                updateCapaForm(item.id, 'severity', e.target.value)
                                              }
                                              className="w-full border border-border rounded-md px-2 py-1.5 text-xs bg-background"
                                            >
                                              <option value="low">Thấp</option>
                                              <option value="medium">Trung bình</option>
                                              <option value="high">Cao</option>
                                              <option value="critical">Nghiêm trọng</option>
                                            </select>
                                          </div>
                                          <div className="space-y-1">
                                            <Label className="text-xs">Hạn hoàn thành</Label>
                                            <Input
                                              type="date"
                                              value={capaForms[item.id]?.dueDate || ''}
                                              onChange={(e) =>
                                                updateCapaForm(item.id, 'dueDate', e.target.value)
                                              }
                                              className="text-xs h-8"
                                            />
                                          </div>
                                          <div className="col-span-2 space-y-1">
                                            <Label className="text-xs">Người chịu trách nhiệm</Label>
                                            <Input
                                              value={capaForms[item.id]?.assignedTo || ''}
                                              onChange={(e) =>
                                                updateCapaForm(item.id, 'assignedTo', e.target.value)
                                              }
                                              className="text-xs"
                                              placeholder="Họ tên và chức danh..."
                                            />
                                          </div>
                                          <div className="col-span-2 space-y-1">
                                            <Label className="text-xs">Đề xuất hành động khắc phục</Label>
                                            <Textarea
                                              value={capaForms[item.id]?.recommendation || ''}
                                              onChange={(e) =>
                                                updateCapaForm(
                                                  item.id,
                                                  'recommendation',
                                                  e.target.value
                                                )
                                              }
                                              rows={2}
                                              className="text-xs"
                                              placeholder="Mô tả hành động cần thực hiện để khắc phục..."
                                            />
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}

                            {/* ────── TAB 3: BẰNG CHỨNG ────── */}
                            {currentTab === 'evidence' && (
                              <div className="p-4 space-y-4">
                                {/* Toggles row */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                  {/* Bắt buộc chụp ảnh */}
                                  <div className="space-y-1.5">
                                    <Label className="text-xs flex items-center gap-1">
                                      <Camera className="w-3 h-3 text-blue-500" />
                                      Bắt buộc chụp ảnh
                                    </Label>
                                    <div className="flex gap-2">
                                      {[
                                        { val: true, label: 'Bắt buộc' },
                                        { val: false, label: 'Tùy chọn' },
                                      ].map((opt) => (
                                        <button
                                          key={String(opt.val)}
                                          onClick={() =>
                                            updateItem(item.id, { requiresPhoto: opt.val })
                                          }
                                          className={`flex-1 py-1.5 rounded-md border text-xs transition-all ${
                                            item.requiresPhoto === opt.val
                                              ? opt.val
                                                ? 'border-blue-400 bg-blue-50 text-blue-700 ring-2 ring-blue-300 ring-offset-1'
                                                : 'border-gray-400 bg-gray-100 text-gray-700 ring-2 ring-gray-300 ring-offset-1'
                                              : 'border-border text-muted-foreground hover:border-primary/40'
                                          }`}
                                        >
                                          {opt.label}
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Cho phép video */}
                                  <div className="space-y-1.5">
                                    <Label className="text-xs flex items-center gap-1">
                                      <Video className="w-3 h-3 text-purple-500" />
                                      Cho phép video
                                    </Label>
                                    <div className="flex gap-2">
                                      {[
                                        { val: true, label: 'Có' },
                                        { val: false, label: 'Không' },
                                      ].map((opt) => (
                                        <button
                                          key={String(opt.val)}
                                          onClick={() =>
                                            updateItem(item.id, { allowVideo: opt.val })
                                          }
                                          className={`flex-1 py-1.5 rounded-md border text-xs transition-all ${
                                            item.allowVideo === opt.val
                                              ? opt.val
                                                ? 'border-purple-400 bg-purple-50 text-purple-700 ring-2 ring-purple-300 ring-offset-1'
                                                : 'border-gray-400 bg-gray-100 text-gray-700 ring-2 ring-gray-300 ring-offset-1'
                                              : 'border-border text-muted-foreground hover:border-primary/40'
                                          }`}
                                        >
                                          {opt.label}
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Cho phép upload file */}
                                  <div className="space-y-1.5">
                                    <Label className="text-xs flex items-center gap-1">
                                      <Paperclip className="w-3 h-3 text-green-500" />
                                      Cho phép upload file
                                    </Label>
                                    <div className="flex gap-2">
                                      {[
                                        { val: true, label: 'Có' },
                                        { val: false, label: 'Không' },
                                      ].map((opt) => (
                                        <button
                                          key={String(opt.val)}
                                          onClick={() =>
                                            updateItem(item.id, { allowFileUpload: opt.val })
                                          }
                                          className={`flex-1 py-1.5 rounded-md border text-xs transition-all ${
                                            item.allowFileUpload === opt.val
                                              ? opt.val
                                                ? 'border-green-400 bg-green-50 text-green-700 ring-2 ring-green-300 ring-offset-1'
                                                : 'border-gray-400 bg-gray-100 text-gray-700 ring-2 ring-gray-300 ring-offset-1'
                                              : 'border-border text-muted-foreground hover:border-primary/40'
                                          }`}
                                        >
                                          {opt.label}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                </div>

                                {/* Evidence upload zone */}
                                <div
                                  className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-lg py-5 text-xs transition-colors ${
                                    item.requiresPhoto
                                      ? 'border-blue-300 bg-blue-50/40'
                                      : 'border-border bg-muted/10'
                                  }`}
                                >
                                  <div className="flex gap-3 text-muted-foreground">
                                    {item.requiresPhoto !== false && (
                                      <Camera className="w-5 h-5 text-blue-400" />
                                    )}
                                    {item.allowVideo && (
                                      <Video className="w-5 h-5 text-purple-400" />
                                    )}
                                    {item.allowFileUpload && (
                                      <Paperclip className="w-5 h-5 text-green-400" />
                                    )}
                                    {!item.requiresPhoto && !item.allowVideo && !item.allowFileUpload && (
                                      <Camera className="w-5 h-5 text-muted-foreground/30" />
                                    )}
                                  </div>
                                  <p className="text-muted-foreground">
                                    {item.requiresPhoto
                                      ? 'Ảnh bắt buộc cho hạng mục này'
                                      : 'Kéo thả hoặc nhấn để đính kèm bằng chứng'}
                                  </p>
                                  <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
                                    <Plus className="w-3 h-3" /> Chọn tệp
                                  </Button>
                                </div>

                                {/* Evidence description */}
                                <div className="space-y-1">
                                  <Label className="text-xs">Mô tả bằng chứng (ảnh / tài liệu)</Label>
                                  <Input
                                    className="text-xs py-1.5 h-auto"
                                    placeholder="VD: Ảnh chụp khu vực máy ép số 3, biên bản ghi nhận..."
                                    value={item.evidenceDescription ?? ''}
                                    onChange={(e) =>
                                      updateItem(item.id, { evidenceDescription: e.target.value })
                                    }
                                  />
                                </div>

                                {/* Ghi chú */}
                                <div className="space-y-1">
                                  <Label className="text-xs flex items-center gap-1">
                                    <StickyNote className="w-3 h-3 text-yellow-500" />
                                    Ghi chú
                                  </Label>
                                  <Textarea
                                    className="text-xs"
                                    rows={2}
                                    placeholder="Ghi chú thêm về bằng chứng, điều kiện chụp ảnh..."
                                    value={item.evidenceNotes ?? ''}
                                    onChange={(e) =>
                                      updateItem(item.id, { evidenceNotes: e.target.value })
                                    }
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        );
      })}

      {/* ── Conclusion ── */}
      <Card className="p-5 space-y-4">
        <h3 className="text-foreground flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4 text-primary" />
          Kết luận & Kiến nghị
        </h3>
        <div className="space-y-1">
          <Label>
            Kết luận tổng hợp <span className="text-red-500">*</span>
          </Label>
          <Textarea
            placeholder="Nhận xét tổng quan về tình hình tuân thủ an toàn tại khu vực kiểm tra..."
            value={overallConclusion}
            onChange={(e) => setOverallConclusion(e.target.value)}
            rows={3}
          />
        </div>
        <div className="space-y-1">
          <Label>Kiến nghị & Đề xuất</Label>
          <Textarea
            placeholder="Đề xuất các biện pháp cải thiện hoặc yêu cầu theo dõi tiếp theo..."
            value={recommendation}
            onChange={(e) => setRecommendation(e.target.value)}
            rows={2}
          />
        </div>
      </Card>

      {/* ── Submit ── */}
      <div className="flex items-center justify-between pb-6">
        <Button variant="outline" onClick={onCancel}>
          <ArrowLeft className="w-4 h-4 mr-1" />
          Hủy thực hiện
        </Button>
        <div className="flex items-center gap-3">
          {!canSubmit && (
            <p className="text-xs text-muted-foreground">
              {answered < checklist.length
                ? `Còn ${checklist.length - answered} hạng mục chưa đánh giá`
                : !overallConclusion
                ? 'Vui lòng nhập kết luận'
                : !endTime
                ? 'Vui lòng nhập giờ kết thúc'
                : ''}
            </p>
          )}
          <Button onClick={handleSubmit} disabled={!canSubmit || submitting} className="gap-2">
            <Send className="w-4 h-4" />
            Hoàn thành & Nộp báo cáo
          </Button>
        </div>
      </div>
    </div>
  );
}
