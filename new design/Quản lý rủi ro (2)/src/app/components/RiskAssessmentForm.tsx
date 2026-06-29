import { useState } from 'react';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { RiskMatrix } from './RiskMatrix';
import { Card } from './ui/card';

interface RiskAssessmentFormProps {
  onSubmit: (data: RiskAssessment) => void;
  initialData?: Partial<RiskAssessment>;
}

export interface ControlMeasure {
  id: string;
  description: string;
  type: 'elimination' | 'substitution' | 'engineering' | 'administrative' | 'ppe';
  assignedTo: string;
  department: string;
  dueDate: string;
  completionDate?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  evidence?: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
}

export const CONTROL_TYPE_LABELS: Record<ControlMeasure['type'], string> = {
  elimination: 'Loại bỏ',
  substitution: 'Thay thế',
  engineering: 'Kỹ thuật',
  administrative: 'Quản lý',
  ppe: 'BHLĐ (PPE)',
};

export const CONTROL_MEASURE_STATUS_LABELS: Record<ControlMeasure['status'], string> = {
  pending: 'Chưa thực hiện',
  in_progress: 'Đang thực hiện',
  completed: 'Hoàn thành',
  overdue: 'Quá hạn',
};

export interface RiskAssessment {
  id: string;
  activityName: string;
  workDescription: string;
  hazardType: string;
  hazardDescription: string;
  potentialConsequences: string;
  likelihood: number;
  severity: number;
  riskScore: number;
  currentControls: string;
  proposedControls: string;
  assessor: string;
  assessmentDate: string;
  area: string;
  status: 'draft' | 'pending_approval' | 'approved' | 'rejected';
  // Structured control measures with deadlines
  controlMeasures?: ControlMeasure[];
  // Residual risk after measures
  residualLikelihood?: number;
  residualSeverity?: number;
  residualRiskScore?: number;
  // Review scheduling
  nextReviewDate?: string;
  validityAssessmentDate?: string;
  reviewCycle?: 'monthly' | 'quarterly' | 'semi-annual' | 'annual';
  // Integration links
  linkedIncidentId?: string;
  linkedIncidentCode?: string;
  linkedPosition?: string;
  linkedDepartment?: string;
}

export function RiskAssessmentForm({ onSubmit, initialData }: RiskAssessmentFormProps) {
  const [formData, setFormData] = useState<Partial<RiskAssessment>>({
    activityName: '',
    workDescription: '',
    hazardType: '',
    hazardDescription: '',
    potentialConsequences: '',
    likelihood: 0,
    severity: 0,
    currentControls: '',
    proposedControls: '',
    assessor: '',
    area: '',
    ...initialData,
  });

  const hazardTypes = [
    'Vật lý (Physical)',
    'Hóa học (Chemical)',
    'Sinh học (Biological)',
    'Cơ học (Mechanical)',
    'Điện (Electrical)',
    'Cháy nổ (Fire & Explosion)',
    'Làm việc trên cao (Work at Height)',
    'Không gian hạn chế (Confined Space)',
    'Nhiệt độ (Temperature)',
    'Tiếng ồn (Noise)',
    'Ergonomic',
    'Tâm lý xã hội (Psychosocial)',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.likelihood && formData.severity) {
      const riskScore = formData.likelihood * formData.severity;
      onSubmit({
        id: initialData?.id || `RISK-${Date.now()}`,
        activityName: formData.activityName || '',
        workDescription: formData.workDescription || '',
        hazardType: formData.hazardType || '',
        hazardDescription: formData.hazardDescription || '',
        potentialConsequences: formData.potentialConsequences || '',
        likelihood: formData.likelihood,
        severity: formData.severity,
        riskScore,
        currentControls: formData.currentControls || '',
        proposedControls: formData.proposedControls || '',
        assessor: formData.assessor || '',
        assessmentDate: new Date().toISOString().split('T')[0],
        area: formData.area || '',
        status: 'draft',
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card className="p-6">
        <h3 className="mb-4">Thông tin công việc</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="activityName">Tên hoạt động / Công việc *</Label>
            <Input
              id="activityName"
              value={formData.activityName}
              onChange={(e) => setFormData({ ...formData, activityName: e.target.value })}
              placeholder="Ví dụ: Bảo trì thiết bị điện"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="area">Khu vực làm việc *</Label>
            <Input
              id="area"
              value={formData.area}
              onChange={(e) => setFormData({ ...formData, area: e.target.value })}
              placeholder="Ví dụ: Phân xưởng sản xuất A"
              required
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="workDescription">Mô tả công việc *</Label>
            <Textarea
              id="workDescription"
              value={formData.workDescription}
              onChange={(e) => setFormData({ ...formData, workDescription: e.target.value })}
              placeholder="Mô tả chi tiết các bước thực hiện công việc..."
              rows={3}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="assessor">Người đánh giá *</Label>
            <Input
              id="assessor"
              value={formData.assessor}
              onChange={(e) => setFormData({ ...formData, assessor: e.target.value })}
              placeholder="Họ tên người đánh giá"
              required
            />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="mb-4">Nhận diện mối nguy</h3>
        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-2">
            <Label htmlFor="hazardType">Loại mối nguy *</Label>
            <select
              id="hazardType"
              value={formData.hazardType}
              onChange={(e) => setFormData({ ...formData, hazardType: e.target.value })}
              className="w-full px-3 py-2 border border-border rounded-md bg-background"
              required
            >
              <option value="">-- Chọn loại mối nguy --</option>
              {hazardTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="hazardDescription">Mô tả mối nguy *</Label>
            <Textarea
              id="hazardDescription"
              value={formData.hazardDescription}
              onChange={(e) => setFormData({ ...formData, hazardDescription: e.target.value })}
              placeholder="Mô tả chi tiết mối nguy được nhận diện..."
              rows={3}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="potentialConsequences">Hậu quả tiềm ẩn *</Label>
            <Textarea
              id="potentialConsequences"
              value={formData.potentialConsequences}
              onChange={(e) => setFormData({ ...formData, potentialConsequences: e.target.value })}
              placeholder="Mô tả các hậu quả có thể xảy ra nếu rủi ro không được kiểm soát..."
              rows={3}
              required
            />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <RiskMatrix
          likelihood={formData.likelihood || 0}
          severity={formData.severity || 0}
          onSelect={(l, s) => setFormData({ ...formData, likelihood: l, severity: s })}
        />
      </Card>

      <Card className="p-6">
        <h3 className="mb-4">Biện pháp kiểm soát</h3>
        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-2">
            <Label htmlFor="currentControls">Biện pháp kiểm soát hiện tại</Label>
            <Textarea
              id="currentControls"
              value={formData.currentControls}
              onChange={(e) => setFormData({ ...formData, currentControls: e.target.value })}
              placeholder="Mô tả các biện pháp kiểm soát đang được áp dụng..."
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="proposedControls">Biện pháp kiểm soát đề xuất</Label>
            <Textarea
              id="proposedControls"
              value={formData.proposedControls}
              onChange={(e) => setFormData({ ...formData, proposedControls: e.target.value })}
              placeholder="Đề xuất các biện pháp kiểm soát bổ sung (Loại bỏ, Thay thế, Kỹ thuật, Quản lý, PPE)..."
              rows={4}
            />
          </div>
        </div>
      </Card>

      <div className="flex gap-3 justify-end">
        <Button type="button" variant="outline">
          Hủy
        </Button>
        <Button type="submit">
          Lưu đánh giá
        </Button>
      </div>
    </form>
  );
}
