import { useState } from 'react';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Upload, X } from 'lucide-react';

export type IncidentScope = 'internal' | 'contractor';
export type IncidentCategory = 'environment' | 'fire_safety' | 'occupational_safety' | 'security' | 'other';
export type InjurySeverityLevel = 'minor' | 'level_1' | 'level_2' | 'level_3' | 'fatal';
export type NearmissType = 'safety' | 'technology_equipment';
export type InvestigationTeamType = 'dept' | 'atmt' | 'contractor' | 'none';

export interface Incident {
  id: string;
  incidentCode: string;
  incidentDate: string;
  incidentTime: string;
  location: string;
  incidentType: 'accident' | 'near-miss' | 'unsafe-act' | 'unsafe-condition' | 'incident';
  severity: 'minor' | 'moderate' | 'serious' | 'critical' | 'fatal';
  description: string;
  reporter: string;
  department: string;
  involvedPersonnel: string[];
  witnesses: string[];
  immediateActions: string;
  rootCause?: string;
  correctiveActions?: string;
  preventiveActions?: string;
  images: File[];
  status: 'new' | 'investigating' | 'closed';
  injuryType?: string;
  daysLost?: number;
  investigationTeam?: string[];

  // Phạm vi áp dụng
  scope: IncidentScope;
  contractorName?: string;

  // Phân loại sự cố
  category: IncidentCategory;

  // Sự cố lặp lại
  isRecurring: boolean;
  previousIncidentRef?: string;
  recurringReason?: string;

  // Tích hợp module sức khỏe
  healthRecordId?: string;
  injurySeverityLevel?: InjurySeverityLevel;
  healthClassificationStatus?: 'pending' | 'classified' | 'completed';

  // Workflow điều tra
  investigationTeamType?: InvestigationTeamType;
  investigationLeader?: string;
  investigationNotes?: string;

  // Nearmiss workflow
  nearmissType?: NearmissType;
  areaManager?: string;
  assignedInvestigator?: string;
  requiresReport?: boolean;
}

interface IncidentFormProps {
  onSubmit: (data: Incident) => void;
  initialData?: Partial<Incident>;
  availableHealthRecords?: Array<{ id: string; employeeCode: string; fullName: string; department: string; position: string; latestHealthClass: string }>;
}

export function IncidentForm({ onSubmit, initialData, availableHealthRecords = [] }: IncidentFormProps) {
  const [formData, setFormData] = useState<Partial<Incident>>({
    incidentType: 'incident',
    severity: 'minor',
    description: '',
    location: '',
    reporter: '',
    department: '',
    immediateActions: '',
    images: [],
    involvedPersonnel: [],
    witnesses: [],
    scope: 'internal',
    category: 'occupational_safety',
    isRecurring: false,
    healthClassificationStatus: 'pending',
    ...initialData,
  });

  const [personnelInput, setPersonnelInput] = useState('');
  const [witnessInput, setWitnessInput] = useState('');

  const incidentTypes = [
    { value: 'accident', label: 'Tai nạn lao động' },
    { value: 'near-miss', label: 'Near-miss (Suýt soát sa cơ)' },
    { value: 'unsafe-act', label: 'Hành vi không an toàn' },
    { value: 'unsafe-condition', label: 'Điều kiện không an toàn' },
    { value: 'incident', label: 'Sự cố' },
  ];

  const severityLevels = [
    { value: 'minor', label: 'Nhẹ - Minor', color: 'bg-green-100 text-green-800' },
    { value: 'moderate', label: 'Trung bình - Moderate', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'serious', label: 'Nghiêm trọng - Serious', color: 'bg-orange-100 text-orange-800' },
    { value: 'critical', label: 'Rất nghiêm trọng - Critical', color: 'bg-red-100 text-red-800' },
    { value: 'fatal', label: 'Tử vong - Fatal', color: 'bg-red-600 text-white' },
  ];

  const incidentCategories = [
    { value: 'environment', label: 'Môi trường' },
    { value: 'fire_safety', label: 'PCCC' },
    { value: 'occupational_safety', label: 'An toàn lao động' },
    { value: 'security', label: 'An ninh' },
    { value: 'other', label: 'Khác' },
  ];

  const injurySeverityLevels = [
    { value: 'minor', label: 'Nhẹ' },
    { value: 'level_1', label: 'Nặng cấp 1' },
    { value: 'level_2', label: 'Nặng cấp 2' },
    { value: 'level_3', label: 'Nặng cấp 3' },
    { value: 'fatal', label: 'Nghiêm trọng/Tử vong' },
  ];

  const nearmissTypes = [
    { value: 'safety', label: 'Nearmiss An toàn' },
    { value: 'technology_equipment', label: 'Nearmiss Công nghệ/Thiết bị' },
  ];

  const handleAddPersonnel = () => {
    if (personnelInput.trim()) {
      setFormData({
        ...formData,
        involvedPersonnel: [...(formData.involvedPersonnel || []), personnelInput.trim()],
      });
      setPersonnelInput('');
    }
  };

  const handleAddWitness = () => {
    if (witnessInput.trim()) {
      setFormData({
        ...formData,
        witnesses: [...(formData.witnesses || []), witnessInput.trim()],
      });
      setWitnessInput('');
    }
  };

  const handleRemovePersonnel = (index: number) => {
    setFormData({
      ...formData,
      involvedPersonnel: formData.involvedPersonnel?.filter((_, i) => i !== index),
    });
  };

  const handleRemoveWitness = (index: number) => {
    setFormData({
      ...formData,
      witnesses: formData.witnesses?.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    onSubmit({
      id: initialData?.id || `INC-${Date.now()}`,
      incidentCode: initialData?.incidentCode || `INC-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
      incidentDate: formData.incidentDate || new Date().toISOString().split('T')[0],
      incidentTime: formData.incidentTime || new Date().toTimeString().split(' ')[0].substring(0, 5),
      location: formData.location || '',
      incidentType: formData.incidentType || 'incident',
      severity: formData.severity || 'minor',
      description: formData.description || '',
      reporter: formData.reporter || '',
      department: formData.department || '',
      involvedPersonnel: formData.involvedPersonnel || [],
      witnesses: formData.witnesses || [],
      immediateActions: formData.immediateActions || '',
      images: formData.images || [],
      status: 'new',
      scope: formData.scope || 'internal',
      contractorName: formData.contractorName,
      category: formData.category || 'occupational_safety',
      isRecurring: formData.isRecurring || false,
      previousIncidentRef: formData.previousIncidentRef,
      recurringReason: formData.recurringReason,
      healthRecordId: formData.healthRecordId,
      injurySeverityLevel: formData.injurySeverityLevel,
      healthClassificationStatus: formData.incidentType === 'accident' ? 'pending' : undefined,
      nearmissType: formData.nearmissType,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card className="p-6">
        <h3 className="mb-4">Thông tin cơ bản</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="scope">Phạm vi áp dụng *</Label>
            <select
              id="scope"
              value={formData.scope}
              onChange={(e) => setFormData({ ...formData, scope: e.target.value as IncidentScope })}
              className="w-full px-3 py-2 border border-border rounded-md bg-background"
              required
            >
              <option value="internal">Nội bộ</option>
              <option value="contractor">Nhà thầu</option>
            </select>
          </div>

          {formData.scope === 'contractor' && (
            <div className="space-y-2">
              <Label htmlFor="contractorName">Tên nhà thầu *</Label>
              <Input
                id="contractorName"
                value={formData.contractorName || ''}
                onChange={(e) => setFormData({ ...formData, contractorName: e.target.value })}
                placeholder="Nhập tên nhà thầu"
                required
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="category">Phân loại sự cố *</Label>
            <select
              id="category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as IncidentCategory })}
              className="w-full px-3 py-2 border border-border rounded-md bg-background"
              required
            >
              {incidentCategories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="incidentDate">Ngày xảy ra *</Label>
            <Input
              id="incidentDate"
              type="date"
              value={formData.incidentDate}
              onChange={(e) => setFormData({ ...formData, incidentDate: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="incidentTime">Giờ xảy ra *</Label>
            <Input
              id="incidentTime"
              type="time"
              value={formData.incidentTime}
              onChange={(e) => setFormData({ ...formData, incidentTime: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Địa điểm *</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="Ví dụ: Phân xưởng sản xuất A, Kho nguyên liệu..."
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="department">Đơn vị liên quan *</Label>
            <Input
              id="department"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              placeholder="Bộ phận/Phòng ban"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="incidentType">Loại sự cố *</Label>
            <select
              id="incidentType"
              value={formData.incidentType}
              onChange={(e) => setFormData({ ...formData, incidentType: e.target.value as Incident['incidentType'] })}
              className="w-full px-3 py-2 border border-border rounded-md bg-background"
              required
            >
              {incidentTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="severity">Mức độ nghiêm trọng *</Label>
            <select
              id="severity"
              value={formData.severity}
              onChange={(e) => setFormData({ ...formData, severity: e.target.value as Incident['severity'] })}
              className="w-full px-3 py-2 border border-border rounded-md bg-background"
              required
            >
              {severityLevels.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reporter">Người báo cáo *</Label>
            <Input
              id="reporter"
              value={formData.reporter}
              onChange={(e) => setFormData({ ...formData, reporter: e.target.value })}
              placeholder="Họ tên người báo cáo"
              required
            />
          </div>

          {formData.incidentType === 'accident' && (
            <>
              <div className="space-y-2">
                <Label htmlFor="injuryType">Loại thương tích</Label>
                <Input
                  id="injuryType"
                  value={formData.injuryType || ''}
                  onChange={(e) => setFormData({ ...formData, injuryType: e.target.value })}
                  placeholder="Ví dụ: Gãy tay, bỏng..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="daysLost">Số ngày nghỉ việc</Label>
                <Input
                  id="daysLost"
                  type="number"
                  min="0"
                  value={formData.daysLost || 0}
                  onChange={(e) => setFormData({ ...formData, daysLost: parseInt(e.target.value) || 0 })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="injurySeverityLevel">Mức độ thương tích *</Label>
                <select
                  id="injurySeverityLevel"
                  value={formData.injurySeverityLevel}
                  onChange={(e) => setFormData({ ...formData, injurySeverityLevel: e.target.value as InjurySeverityLevel })}
                  className="w-full px-3 py-2 border border-border rounded-md bg-background"
                  required
                >
                  <option value="">Chờ phân loại từ module Sức khỏe</option>
                  {injurySeverityLevels.map((level) => (
                    <option key={level.value} value={level.value}>
                      {level.label}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground">
                  Mức độ sẽ được phân loại bởi module Quản lý Sức khỏe
                </p>
              </div>
            </>
          )}

          {formData.incidentType === 'near-miss' && (
            <div className="space-y-2">
              <Label htmlFor="nearmissType">Loại Nearmiss *</Label>
              <select
                id="nearmissType"
                value={formData.nearmissType}
                onChange={(e) => setFormData({ ...formData, nearmissType: e.target.value as NearmissType })}
                className="w-full px-3 py-2 border border-border rounded-md bg-background"
                required
              >
                <option value="">Chọn loại</option>
                {nearmissTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="mb-4">Sự cố lặp lại</h3>
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isRecurring"
              checked={formData.isRecurring}
              onChange={(e) => setFormData({ ...formData, isRecurring: e.target.checked })}
              className="w-4 h-4 rounded border-border"
            />
            <Label htmlFor="isRecurring">Sự cố lặp lại (tính chất tương tự hoặc cùng vị trí)</Label>
          </div>

          {formData.isRecurring && (
            <>
              <div className="space-y-2">
                <Label htmlFor="previousIncidentRef">Mã sự cố trước đó liên quan</Label>
                <Input
                  id="previousIncidentRef"
                  value={formData.previousIncidentRef || ''}
                  onChange={(e) => setFormData({ ...formData, previousIncidentRef: e.target.value })}
                  placeholder="Ví dụ: INC-2025-08-005"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="recurringReason">Lý do lặp lại</Label>
                <Textarea
                  id="recurringReason"
                  value={formData.recurringReason || ''}
                  onChange={(e) => setFormData({ ...formData, recurringReason: e.target.value })}
                  placeholder="Mô tả lý do tại sao sự cố này lặp lại..."
                  rows={3}
                />
              </div>
            </>
          )}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="mb-4">Mô tả sự cố</h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="description">Mô tả chi tiết sự cố *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Mô tả chi tiết những gì đã xảy ra, nguyên nhân trực tiếp, hậu quả..."
              rows={5}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="immediateActions">Hành động xử lý tức thời</Label>
            <Textarea
              id="immediateActions"
              value={formData.immediateActions}
              onChange={(e) => setFormData({ ...formData, immediateActions: e.target.value })}
              placeholder="Các hành động đã thực hiện ngay sau khi sự cố xảy ra..."
              rows={3}
            />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="mb-4">Nhân sự liên quan</h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Người liên quan đến sự cố</Label>
            <div className="flex gap-2">
              <Input
                value={personnelInput}
                onChange={(e) => setPersonnelInput(e.target.value)}
                placeholder="Nhập họ tên"
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddPersonnel())}
              />
              <Button type="button" onClick={handleAddPersonnel}>
                Thêm
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {formData.involvedPersonnel?.map((person, index) => (
                <div key={index} className="flex items-center gap-2 bg-muted px-3 py-1 rounded">
                  <span>{person}</span>
                  <button type="button" onClick={() => handleRemovePersonnel(index)}>
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Nhân chứng</Label>
            <div className="flex gap-2">
              <Input
                value={witnessInput}
                onChange={(e) => setWitnessInput(e.target.value)}
                placeholder="Nhập họ tên nhân chứng"
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddWitness())}
              />
              <Button type="button" onClick={handleAddWitness}>
                Thêm
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {formData.witnesses?.map((witness, index) => (
                <div key={index} className="flex items-center gap-2 bg-muted px-3 py-1 rounded">
                  <span>{witness}</span>
                  <button type="button" onClick={() => handleRemoveWitness(index)}>
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {availableHealthRecords.length > 0 && (
        <Card className="p-6">
          <h3 className="mb-4">Liên kết với Hồ sơ Sức khỏe NLĐ</h3>
          <div className="space-y-2">
            <Label htmlFor="healthRecord">Chọn nhân viên (nếu có thương tích/cần theo dõi sức khỏe)</Label>
            <select
              id="healthRecord"
              value={formData.healthRecordId || ''}
              onChange={(e) => setFormData({ ...formData, healthRecordId: e.target.value || undefined })}
              className="w-full px-3 py-2 border border-border rounded-md bg-background"
            >
              <option value="">-- Không chọn / Không liên kết --</option>
              {availableHealthRecords.map((hr) => (
                <option key={hr.id} value={hr.id}>
                  {hr.employeeCode} - {hr.fullName} - {hr.department} (Phân loại: {hr.latestHealthClass})
                </option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground">
              Chọn nhân viên để tự động tạo hồ sơ thương tích và theo dõi sức khỏe nghề nghiệp
            </p>
          </div>
        </Card>
      )}

      <Card className="p-6">
        <h3 className="mb-4">Hình ảnh / Tài liệu đính kèm</h3>
        <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
          <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground mb-2">Kéo thả file hoặc click để tải lên</p>
          <p className="text-sm text-muted-foreground">Hỗ trợ: JPG, PNG, PDF, Video (Max 10MB)</p>
          <input type="file" multiple className="hidden" accept="image/*,video/*,.pdf" />
        </div>
      </Card>

      <div className="flex gap-3 justify-end">
        <Button type="button" variant="outline">
          Hủy
        </Button>
        <Button type="submit">
          Lưu báo cáo sự cố
        </Button>
      </div>
    </form>
  );
}
