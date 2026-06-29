import { useState } from 'react';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Upload, X } from 'lucide-react';

export interface CAPA {
  id: string;
  capaCode: string;
  source: 'incident' | 'audit' | 'inspection' | 'near-miss' | 'risk-assessment' | 'health' | 'other';
  sourceReference?: string;
  linkedRiskId?: string;
  linkedIncidentId?: string;
  linkedHealthRecordId?: string;
  problemDescription: string;
  rootCause: string;
  actionType: 'corrective' | 'preventive' | 'both';
  proposedAction: string;
  assignedTo: string;
  department: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'not-started' | 'in-progress' | 'completed' | 'overdue' | 'verified';
  progress: number;
  implementationDate?: string;
  evidenceDocuments: File[];
  effectivenessRating?: number;
  verifiedBy?: string;
  verificationDate?: string;
  verificationComments?: string;
  createdBy: string;
  createdDate: string;
  area?: string;
  resolutionLevel?: 'on-site' | 'department' | 'management' | 'board';
  behaviorGroup?: 'unsafe-act' | 'unsafe-condition' | 'procedure-violation' | 'ppe-violation' | 'equipment-defect' | 'housekeeping' | 'near-miss-cause' | 'environmental';
  isRepeat?: boolean;
  theme?: string;
}

interface CAPAFormProps {
  onSubmit: (data: CAPA) => void;
  initialData?: Partial<CAPA>;
  sourceData?: {
    type: CAPA['source'];
    reference: string;
    description?: string;
    rootCause?: string;
  };
  availableRisks?: Array<{ id: string; code: string; activity: string; riskScore: number }>;
  availableIncidents?: Array<{ id: string; code: string; description: string; severity: string }>;
  healthRecords?: Array<{ id: string; employeeCode: string; fullName: string; department: string; latestHealthClass: string }>;
}

export function CAPAForm({ onSubmit, initialData, sourceData, availableRisks = [], availableIncidents = [], healthRecords = [] }: CAPAFormProps) {
  const [formData, setFormData] = useState<Partial<CAPA>>({
    source: sourceData?.type || 'other',
    sourceReference: sourceData?.reference || '',
    problemDescription: sourceData?.description || '',
    rootCause: sourceData?.rootCause || '',
    actionType: 'corrective',
    priority: 'medium',
    progress: 0,
    evidenceDocuments: [],
    ...initialData,
  });

  const handleSourceSelection = (sourceType: CAPA['source'], referenceId: string) => {
    if (sourceType === 'risk-assessment') {
      const selectedRisk = availableRisks.find((r) => r.id === referenceId);
      if (selectedRisk) {
        setFormData({
          ...formData,
          source: 'risk-assessment',
          sourceReference: selectedRisk.code,
          linkedRiskId: selectedRisk.id,
          problemDescription: `Rủi ro: ${selectedRisk.activity} - Điểm rủi ro: ${selectedRisk.riskScore}`,
          priority: selectedRisk.riskScore >= 20 ? 'critical' : selectedRisk.riskScore >= 12 ? 'high' : 'medium',
        });
      }
    } else if (sourceType === 'incident') {
      const selectedIncident = availableIncidents.find((i) => i.id === referenceId);
      if (selectedIncident) {
        setFormData({
          ...formData,
          source: 'incident',
          sourceReference: selectedIncident.code,
          linkedIncidentId: selectedIncident.id,
          problemDescription: selectedIncident.description,
          priority: selectedIncident.severity === 'fatal' || selectedIncident.severity === 'critical' ? 'critical' :
                   selectedIncident.severity === 'serious' ? 'high' : 'medium',
        });
      }
    } else if (sourceType === 'health') {
      const selectedHealth = healthRecords.find((h) => h.id === referenceId);
      if (selectedHealth) {
        const healthClassLabel = { 'I': 'Tốt', 'II': 'Khá', 'III': 'Trung bình', 'IV': 'Yếu', 'V': 'Rất yếu' }[selectedHealth.latestHealthClass] || selectedHealth.latestHealthClass;
        setFormData({
          ...formData,
          source: 'health',
          sourceReference: selectedHealth.employeeCode,
          linkedHealthRecordId: selectedHealth.id,
          problemDescription: `Hồ sơ sức khỏe: ${selectedHealth.fullName} - ${selectedHealth.department} - Sức khỏe: Loại ${selectedHealth.latestHealthClass} (${healthClassLabel})`,
          priority: ['IV', 'V'].includes(selectedHealth.latestHealthClass) ? 'high' : 'medium',
        });
      }
    }
  };

  const sourceOptions = [
    { value: 'incident', label: 'Sự cố / Tai nạn' },
    { value: 'near-miss', label: 'Near-miss' },
    { value: 'audit', label: 'Audit / Kiểm toán' },
    { value: 'inspection', label: 'Kiểm tra hiện trường' },
    { value: 'risk-assessment', label: 'Đánh giá rủi ro' },
    { value: 'health', label: 'Sức khỏe NLĐ' },
    { value: 'other', label: 'Khác' },
  ];

  const priorityOptions = [
    { value: 'low', label: 'Thấp', color: 'bg-green-100 text-green-800' },
    { value: 'medium', label: 'Trung bình', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'high', label: 'Cao', color: 'bg-orange-100 text-orange-800' },
    { value: 'critical', label: 'Khẩn cấp', color: 'bg-red-100 text-red-800' },
  ];

  const actionTypeOptions = [
    { value: 'corrective', label: 'Hành động khắc phục (Corrective)' },
    { value: 'preventive', label: 'Hành động phòng ngừa (Preventive)' },
    { value: 'both', label: 'Cả hai (Both)' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    onSubmit({
      id: initialData?.id || `CAPA-${Date.now()}`,
      capaCode: initialData?.capaCode || `CAPA-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
      source: formData.source || 'other',
      sourceReference: formData.sourceReference || '',
      linkedRiskId: formData.linkedRiskId,
      linkedIncidentId: formData.linkedIncidentId,
      linkedHealthRecordId: formData.linkedHealthRecordId,
      problemDescription: formData.problemDescription || '',
      rootCause: formData.rootCause || '',
      actionType: formData.actionType || 'corrective',
      proposedAction: formData.proposedAction || '',
      assignedTo: formData.assignedTo || '',
      department: formData.department || '',
      dueDate: formData.dueDate || '',
      priority: formData.priority || 'medium',
      status: 'not-started',
      progress: 0,
      evidenceDocuments: formData.evidenceDocuments || [],
      createdBy: formData.createdBy || 'Người dùng hiện tại',
      createdDate: new Date().toISOString().split('T')[0],
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card className="p-6">
        <h3 className="mb-4">Nguồn phát sinh</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="source">Loại nguồn *</Label>
            <select
              id="source"
              value={formData.source}
              onChange={(e) => setFormData({ ...formData, source: e.target.value as CAPA['source'] })}
              className="w-full px-3 py-2 border border-border rounded-md bg-background"
              required
              disabled={!!sourceData}
            >
              {sourceOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {(formData.source === 'risk-assessment' || formData.source === 'incident' || formData.source === 'health') && !sourceData ? (
            <div className="space-y-2">
              <Label htmlFor="sourceSelect">
                {formData.source === 'risk-assessment' ? 'Chọn đánh giá rủi ro' : formData.source === 'incident' ? 'Chọn sự cố' : 'Chọn nhân viên'}
              </Label>
              <select
                id="sourceSelect"
                onChange={(e) => handleSourceSelection(formData.source!, e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-md bg-background"
              >
                <option value="">-- Chọn --</option>
                {formData.source === 'risk-assessment' &&
                  availableRisks.map((risk) => (
                    <option key={risk.id} value={risk.id}>
                      {risk.code} - {risk.activity} (Điểm: {risk.riskScore})
                    </option>
                  ))}
                {formData.source === 'incident' &&
                  availableIncidents.map((incident) => (
                    <option key={incident.id} value={incident.id}>
                      {incident.code} - {incident.description.substring(0, 50)}...
                    </option>
                  ))}
                {formData.source === 'health' &&
                  healthRecords.map((hr) => (
                    <option key={hr.id} value={hr.id}>
                      {hr.employeeCode} - {hr.fullName} - {hr.department} (Loại {hr.latestHealthClass})
                    </option>
                  ))}
              </select>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="sourceReference">Mã tham chiếu</Label>
              <Input
                id="sourceReference"
                value={formData.sourceReference}
                onChange={(e) => setFormData({ ...formData, sourceReference: e.target.value })}
                placeholder="Ví dụ: INC-2026-04-001, AUDIT-2026-Q1"
                disabled={!!sourceData}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="createdBy">Người tạo *</Label>
            <Input
              id="createdBy"
              value={formData.createdBy}
              onChange={(e) => setFormData({ ...formData, createdBy: e.target.value })}
              placeholder="Họ tên người tạo CAPA"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="department">Bộ phận liên quan *</Label>
            <Input
              id="department"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              placeholder="Phòng ban/Bộ phận"
              required
            />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="mb-4">Mô tả vấn đề</h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="problemDescription">Mô tả vấn đề *</Label>
            <Textarea
              id="problemDescription"
              value={formData.problemDescription}
              onChange={(e) => setFormData({ ...formData, problemDescription: e.target.value })}
              placeholder="Mô tả chi tiết vấn đề cần khắc phục/phòng ngừa..."
              rows={4}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="rootCause">Nguyên nhân gốc rễ (Root Cause) *</Label>
            <Textarea
              id="rootCause"
              value={formData.rootCause}
              onChange={(e) => setFormData({ ...formData, rootCause: e.target.value })}
              placeholder="Phân tích nguyên nhân gốc rễ của vấn đề..."
              rows={3}
              required
            />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="mb-4">Hành động đề xuất</h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="actionType">Loại hành động *</Label>
            <select
              id="actionType"
              value={formData.actionType}
              onChange={(e) => setFormData({ ...formData, actionType: e.target.value as CAPA['actionType'] })}
              className="w-full px-3 py-2 border border-border rounded-md bg-background"
              required
            >
              {actionTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="proposedAction">Chi tiết hành động *</Label>
            <Textarea
              id="proposedAction"
              value={formData.proposedAction}
              onChange={(e) => setFormData({ ...formData, proposedAction: e.target.value })}
              placeholder="Mô tả chi tiết các bước thực hiện, tài nguyên cần thiết..."
              rows={5}
              required
            />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="mb-4">Phân công & Thời hạn</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="assignedTo">Người chịu trách nhiệm *</Label>
            <Input
              id="assignedTo"
              value={formData.assignedTo}
              onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
              placeholder="Họ tên người thực hiện"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dueDate">Thời hạn hoàn thành *</Label>
            <Input
              id="dueDate"
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="priority">Mức độ ưu tiên *</Label>
            <select
              id="priority"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value as CAPA['priority'] })}
              className="w-full px-3 py-2 border border-border rounded-md bg-background"
              required
            >
              {priorityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="mb-4">Tài liệu đính kèm</h3>
        <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
          <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground mb-2">Tài liệu, bằng chứng liên quan</p>
          <p className="text-sm text-muted-foreground">Hỗ trợ: PDF, Word, Excel, Hình ảnh</p>
          <input type="file" multiple className="hidden" accept=".pdf,.doc,.docx,.xls,.xlsx,image/*" />
        </div>
      </Card>

      <div className="flex gap-3 justify-end">
        <Button type="button" variant="outline">
          Hủy
        </Button>
        <Button type="submit">
          Tạo CAPA
        </Button>
      </div>
    </form>
  );
}
