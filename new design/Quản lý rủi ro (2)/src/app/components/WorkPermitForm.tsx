import { useState } from 'react';
import { WorkPermit, PERMIT_TYPES } from './WorkPermitTypes';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { X, Plus, AlertTriangle, CheckCircle, Upload } from 'lucide-react';

interface WorkPermitFormProps {
  onSubmit: (data: WorkPermit) => void;
  initialData?: Partial<WorkPermit>;
  availableRisks?: Array<{ id: string; code: string; activity: string; riskScore: number }>;
  availableEmployees?: Array<{
    id: string;
    code: string;
    name: string;
    position: string;
    requiredTrainings: string[];
    completedTrainings: string[];
  }>;
}

export function WorkPermitForm({
  onSubmit,
  initialData,
  availableRisks = [],
  availableEmployees = [],
}: WorkPermitFormProps) {
  const [formData, setFormData] = useState<Partial<WorkPermit>>({
    permitType: 'hot-work',
    issuerType: 'internal',
    sourceType: 'manual',
    workDescription: '',
    location: '',
    area: '',
    validFrom: '',
    validTo: '',
    preparedBy: '',
    workers: [],
    safetyMeasures: [],
    requiredPPE: [],
    jsaAttached: false,
    incidentsOccurred: false,
    approvalRequirements: {
      riskAssessmentLinked: false,
      workerListConfirmed: false,
      jsaAttached: false,
      safetyMeasuresDefined: false,
      ppeSpecified: false,
    },
    ...initialData,
  });

  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [safetyMeasureInput, setSafetyMeasureInput] = useState('');
  const [ppeInput, setPpeInput] = useState('');

  const handleAddWorker = () => {
    if (!selectedEmployeeId) return;

    const employee = availableEmployees.find((e) => e.id === selectedEmployeeId);
    if (!employee) return;

    // Check if already added
    if (formData.workers?.some((w) => w.employeeId === employee.id)) {
      alert('Nhân viên này đã được thêm vào danh sách');
      return;
    }

    // Check training requirements based on permit type
    const requiredTrainingsMap: Record<string, string[]> = {
      'hot-work': ['Làm việc nóng', 'PCCC'],
      'work-at-height': ['Làm việc trên cao', 'An toàn chung'],
      'confined-space': ['Không gian hạn chế', 'Cứu hộ'],
      'electrical': ['An toàn điện', 'LOTO'],
      'lifting': ['Vận hành thiết bị nâng', 'An toàn chung'],
    };

    const requiredTrainings = requiredTrainingsMap[formData.permitType || ''] || [];
    const missingTrainings = requiredTrainings.filter(
      (req) => !employee.completedTrainings.includes(req)
    );

    const newWorker = {
      employeeId: employee.id,
      employeeCode: employee.code,
      fullName: employee.name,
      position: employee.position,
      hasRequiredTraining: missingTrainings.length === 0,
      missingTrainings: missingTrainings.length > 0 ? missingTrainings : undefined,
    };

    setFormData({
      ...formData,
      workers: [...(formData.workers || []), newWorker],
    });
    setSelectedEmployeeId('');
  };

  const handleRemoveWorker = (employeeId: string) => {
    setFormData({
      ...formData,
      workers: formData.workers?.filter((w) => w.employeeId !== employeeId),
    });
  };

  const handleAddSafetyMeasure = () => {
    if (safetyMeasureInput.trim()) {
      setFormData({
        ...formData,
        safetyMeasures: [...(formData.safetyMeasures || []), safetyMeasureInput.trim()],
      });
      setSafetyMeasureInput('');
    }
  };

  const handleAddPPE = () => {
    if (ppeInput.trim()) {
      setFormData({
        ...formData,
        requiredPPE: [...(formData.requiredPPE || []), ppeInput.trim()],
      });
      setPpeInput('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.workers || formData.workers.length === 0) {
      alert('Vui lòng thêm ít nhất một người lao động');
      return;
    }

    const workersWithoutTraining = formData.workers.filter((w) => !w.hasRequiredTraining);
    if (workersWithoutTraining.length > 0) {
      const confirmed = confirm(
        `Có ${workersWithoutTraining.length} người chưa đủ chứng chỉ bắt buộc. Bạn có chắc muốn tiếp tục?`
      );
      if (!confirmed) return;
    }

    const now = new Date();
    const hasPPE = (formData.requiredPPE?.length || 0) > 0;
    const hasSafetyMeasures = (formData.safetyMeasures?.length || 0) > 0;
    onSubmit({
      id: initialData?.id || `WP-${Date.now()}`,
      permitNumber:
        initialData?.permitNumber ||
        `PTW-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
      permitType: formData.permitType || 'hot-work',
      issuerType: formData.issuerType || 'internal',
      sourceType: formData.sourceType || 'manual',
      contractorName: formData.contractorName,
      contractorCode: formData.contractorCode,
      cmmsWorkOrderId: formData.cmmsWorkOrderId,
      cmmsWorkOrderCode: formData.cmmsWorkOrderCode,
      workDescription: formData.workDescription || '',
      location: formData.location || '',
      area: formData.area || '',
      validFrom: formData.validFrom || '',
      validTo: formData.validTo || '',
      status: 'draft',
      preparedBy: formData.preparedBy || '',
      preparedDate: new Date().toISOString().split('T')[0],
      workers: formData.workers || [],
      linkedRiskAssessment: formData.linkedRiskAssessment,
      safetyMeasures: formData.safetyMeasures || [],
      requiredPPE: formData.requiredPPE || [],
      jsaAttached: formData.jsaAttached || false,
      incidentsOccurred: false,
      approvalRequirements: {
        riskAssessmentLinked: !!formData.linkedRiskAssessment,
        workerListConfirmed: (formData.workers?.length || 0) > 0,
        jsaAttached: formData.jsaAttached || false,
        safetyMeasuresDefined: hasSafetyMeasures,
        ppeSpecified: hasPPE,
        contractorDocsAttached: formData.issuerType === 'contractor' ? false : undefined,
      },
    });
  };

  const selectedPermitType = PERMIT_TYPES.find((t) => t.value === formData.permitType);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card className="p-6">
        <h3 className="mb-4">Thông tin giấy phép</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="permitType">Loại giấy phép *</Label>
            <select
              id="permitType"
              value={formData.permitType}
              onChange={(e) =>
                setFormData({ ...formData, permitType: e.target.value as WorkPermit['permitType'] })
              }
              className="w-full px-3 py-2 border border-border rounded-md bg-background"
              required
            >
              {PERMIT_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.icon} {type.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="issuerType">Loại đơn vị *</Label>
            <select
              id="issuerType"
              value={formData.issuerType}
              onChange={(e) => setFormData({ ...formData, issuerType: e.target.value as 'internal' | 'contractor' })}
              className="w-full px-3 py-2 border border-border rounded-md bg-background"
            >
              <option value="internal">Nội bộ</option>
              <option value="contractor">Nhà thầu</option>
            </select>
          </div>

          {formData.issuerType === 'contractor' && (
            <>
              <div className="space-y-2">
                <Label htmlFor="contractorName">Tên nhà thầu *</Label>
                <Input
                  id="contractorName"
                  value={formData.contractorName || ''}
                  onChange={(e) => setFormData({ ...formData, contractorName: e.target.value })}
                  placeholder="Tên công ty nhà thầu"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contractorCode">Mã nhà thầu</Label>
                <Input
                  id="contractorCode"
                  value={formData.contractorCode || ''}
                  onChange={(e) => setFormData({ ...formData, contractorCode: e.target.value })}
                  placeholder="Ví dụ: NT-ABC-001"
                />
              </div>
            </>
          )}

          <div className="space-y-2">
            <Label htmlFor="sourceType">Nguồn phát sinh *</Label>
            <select
              id="sourceType"
              value={formData.sourceType}
              onChange={(e) => setFormData({ ...formData, sourceType: e.target.value as 'manual' | 'cmms' })}
              className="w-full px-3 py-2 border border-border rounded-md bg-background"
            >
              <option value="manual">Thủ công (Danh mục phải lập GPLV)</option>
              <option value="cmms">Từ CMMS (Work Order)</option>
            </select>
          </div>

          {formData.sourceType === 'cmms' && (
            <div className="space-y-2">
              <Label htmlFor="cmmsWO">Mã Work Order (CMMS)</Label>
              <Input
                id="cmmsWO"
                value={formData.cmmsWorkOrderCode || ''}
                onChange={(e) => setFormData({ ...formData, cmmsWorkOrderCode: e.target.value, cmmsWorkOrderId: e.target.value })}
                placeholder="Ví dụ: WO-2026-1234"
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="preparedBy">Người lập giấy phép *</Label>
            <Input
              id="preparedBy"
              value={formData.preparedBy}
              onChange={(e) => setFormData({ ...formData, preparedBy: e.target.value })}
              placeholder="Họ tên người lập"
              required
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="workDescription">Công việc thực hiện *</Label>
            <Textarea
              id="workDescription"
              value={formData.workDescription}
              onChange={(e) => setFormData({ ...formData, workDescription: e.target.value })}
              placeholder="Mô tả chi tiết công việc cần thực hiện..."
              rows={3}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Địa điểm *</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="Ví dụ: Tầng 3, Khu vực A"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="area">Khu vực làm việc *</Label>
            <Input
              id="area"
              value={formData.area}
              onChange={(e) => setFormData({ ...formData, area: e.target.value })}
              placeholder="Ví dụ: Phân xưởng sản xuất B"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="validFrom">Hiệu lực từ ngày *</Label>
            <Input
              id="validFrom"
              type="datetime-local"
              value={formData.validFrom}
              onChange={(e) => setFormData({ ...formData, validFrom: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="validTo">Đến ngày *</Label>
            <Input
              id="validTo"
              type="datetime-local"
              value={formData.validTo}
              onChange={(e) => setFormData({ ...formData, validTo: e.target.value })}
              required
            />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="mb-4">Danh sách người lao động tham gia</h3>
        <div className="space-y-4">
          <div className="flex gap-2">
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              className="flex-1 px-3 py-2 border border-border rounded-md bg-background"
            >
              <option value="">-- Chọn nhân viên --</option>
              {availableEmployees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.code} - {emp.name} ({emp.position})
                </option>
              ))}
            </select>
            <Button type="button" onClick={handleAddWorker}>
              <Plus className="w-4 h-4 mr-2" />
              Thêm
            </Button>
          </div>

          {formData.workers && formData.workers.length > 0 ? (
            <div className="border border-border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left py-2 px-3 text-sm">Mã NV</th>
                    <th className="text-left py-2 px-3 text-sm">Họ tên</th>
                    <th className="text-left py-2 px-3 text-sm">Vị trí</th>
                    <th className="text-left py-2 px-3 text-sm">Trạng thái đào tạo</th>
                    <th className="text-center py-2 px-3 text-sm">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {formData.workers.map((worker) => (
                    <tr key={worker.employeeId} className="border-t border-border">
                      <td className="py-2 px-3 text-sm">{worker.employeeCode}</td>
                      <td className="py-2 px-3 text-sm">{worker.fullName}</td>
                      <td className="py-2 px-3 text-sm">{worker.position}</td>
                      <td className="py-2 px-3">
                        {worker.hasRequiredTraining ? (
                          <div className="flex items-center gap-2 text-green-700">
                            <CheckCircle className="w-4 h-4" />
                            <span className="text-sm">Đủ điều kiện</span>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-red-700">
                              <AlertTriangle className="w-4 h-4" />
                              <span className="text-sm">Thiếu chứng chỉ</span>
                            </div>
                            {worker.missingTrainings && (
                              <div className="text-xs text-muted-foreground">
                                Cần: {worker.missingTrainings.join(', ')}
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-2 px-3 text-center">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveWorker(worker.employeeId)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground border border-dashed border-border rounded-lg">
              Chưa có người lao động nào được thêm
            </div>
          )}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="mb-4">Đánh giá rủi ro & Biện pháp an toàn</h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="linkedRisk">Liên kết đánh giá rủi ro (JSA/HIRA)</Label>
            <select
              id="linkedRisk"
              onChange={(e) => {
                const selectedRisk = availableRisks.find((r) => r.id === e.target.value);
                setFormData({
                  ...formData,
                  linkedRiskAssessment: selectedRisk
                    ? {
                        riskId: selectedRisk.id,
                        riskCode: selectedRisk.code,
                        riskScore: selectedRisk.riskScore,
                      }
                    : undefined,
                });
              }}
              className="w-full px-3 py-2 border border-border rounded-md bg-background"
            >
              <option value="">-- Chọn đánh giá rủi ro --</option>
              {availableRisks.map((risk) => (
                <option key={risk.id} value={risk.id}>
                  {risk.code} - {risk.activity} (Điểm: {risk.riskScore})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label>Biện pháp an toàn</Label>
            <div className="flex gap-2">
              <Input
                value={safetyMeasureInput}
                onChange={(e) => setSafetyMeasureInput(e.target.value)}
                placeholder="Nhập biện pháp an toàn"
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSafetyMeasure())}
              />
              <Button type="button" onClick={handleAddSafetyMeasure}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {formData.safetyMeasures?.map((measure, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-2">
                  <span>{measure}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        safetyMeasures: formData.safetyMeasures?.filter((_, i) => i !== index),
                      })
                    }
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Bảo hộ lao động yêu cầu (PPE)</Label>
            <div className="flex gap-2">
              <Input
                value={ppeInput}
                onChange={(e) => setPpeInput(e.target.value)}
                placeholder="Ví dụ: Mũ bảo hộ, Găng tay chịu nhiệt..."
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddPPE())}
              />
              <Button type="button" onClick={handleAddPPE}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {formData.requiredPPE?.map((ppe, index) => (
                <Badge key={index} variant="outline" className="flex items-center gap-2">
                  <span>{ppe}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        requiredPPE: formData.requiredPPE?.filter((_, i) => i !== index),
                      })
                    }
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="mb-4">Tài liệu đính kèm</h3>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="jsaAttached"
              checked={formData.jsaAttached}
              onChange={(e) => setFormData({ ...formData, jsaAttached: e.target.checked })}
              className="w-4 h-4"
            />
            <Label htmlFor="jsaAttached">Đã đính kèm JSA (Job Safety Analysis)</Label>
          </div>

          <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
            <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground mb-2">Tải lên giấy phép & JSA</p>
            <p className="text-sm text-muted-foreground">Hỗ trợ: PDF, Word, Hình ảnh</p>
            <input type="file" multiple className="hidden" accept=".pdf,.doc,.docx,image/*" />
          </div>
        </div>
      </Card>

      <div className="flex gap-3 justify-end">
        <Button type="button" variant="outline">
          Hủy
        </Button>
        <Button type="submit">Lưu giấy phép</Button>
      </div>
    </form>
  );
}
