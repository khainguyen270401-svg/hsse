// ─── Inspection Certificate Form ─────────────────────────────────────────────────
import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import {
  XCircle, Save, FileCheck, Building2, Calendar,
  AlertTriangle, CheckCircle2, Upload, Plus, Trash2, FileText,
} from 'lucide-react';
import {
  InspectionCertificate,
  InspectionAgency,
  INSPECTION_AGENCY_LABELS,
  InspectionCertStatus,
  InspectionEquipmentType,
  InspectionCycleUnit,
  INSPECTION_EQUIPMENT_TYPE_LABELS,
  INSPECTION_CYCLE_UNIT_LABELS,
  Priority,
  PRIORITY_LABELS,
} from './PolicyTypes';

interface InspectionCertFormProps {
  certificate?: InspectionCertificate | null;
  onSave: (data: Omit<InspectionCertificate, 'id' | 'code' | 'createdAt' | 'updatedAt' | 'status' | 'daysLeft'>) => void;
  onClose: () => void;
  existingCodes?: string[];
}

function computeCertStatus(daysLeft: number): InspectionCertStatus {
  if (daysLeft <= 0) return 'het_han';
  if (daysLeft <= 30) return 'sap_het_han';
  return 'con_hieu_luc';
}

function computeDaysLeft(expDate: string): number {
  if (!expDate) return 999;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(expDate);
  exp.setHours(0, 0, 0, 0);
  return Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function generateCertCode(existingCodes: string[]): string {
  const maxNum = existingCodes.reduce((max, code) => {
    const num = parseInt(code.replace(/\D/g, '')) || 0;
    return num > max ? num : max;
  }, 0);
  return `HSKD-${String(maxNum + 1).padStart(3, '0')}`;
}

function fmtDate(d?: string) {
  if (!d) return '';
  return d;
}

export function InspectionCertForm({ certificate, onSave, onClose, existingCodes = [] }: InspectionCertFormProps) {
  const isEditing = !!certificate;
  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    // Equipment info
    equipmentName: '',
    equipmentCode: '',
    equipmentType: '' as InspectionEquipmentType | '',
    equipmentLocation: '',
    equipmentModel: '',
    equipmentManufacturer: '',
    equipmentYear: '',
    // Inspection info
    inspectionType: '',
    certificateNumber: '',
    issueDate: today,
    inspectionDate: today,
    expDate: '',
    inspectionCycle: '',
    inspectionCycleUnit: 'month' as InspectionCycleUnit,
    warningThresholdDays: '30',
    // Inspection agency
    inspectionAgency: 'trung_tam_kiem_dinh' as InspectionAgency,
    inspectionAgencyName: '',
    inspectorName: '',
    inspectionResult: '' as 'dat' | 'khong_dat' | 'cho_ket_qua' | '',
    // Governing agency
    governingAgency: '' as InspectionAgency | '',
    governingAgencyName: '',
    // Declaration
    isDeclaredToGov: false,
    declarationDate: '',
    declarationMethod: 'truc_tuyen' as 'truc_tuyen' | 'truc_tiep' | 'buu_dien',
    declarationReceipt: '',
    declarationNotes: '',
    // Other
    priority: 'trung_binh' as Priority,
    fee: '',
    notes: '',
    // Attachments (just names for display)
    attachments: [] as { id: string; name: string; type: 'certificate' | 'report' | 'declaration' | 'other'; uploadedAt: string }[],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (certificate) {
      setForm({
        equipmentName: certificate.equipmentName || '',
        equipmentCode: certificate.equipmentCode || '',
        equipmentType: certificate.equipmentType || '',
        equipmentLocation: certificate.equipmentLocation || '',
        equipmentModel: certificate.equipmentModel || '',
        equipmentManufacturer: certificate.equipmentManufacturer || '',
        equipmentYear: certificate.equipmentYear?.toString() || '',
        inspectionType: certificate.inspectionType || '',
        certificateNumber: certificate.certificateNumber || '',
        issueDate: certificate.issueDate || today,
        inspectionDate: certificate.inspectionDate || certificate.issueDate || today,
        expDate: certificate.expDate || '',
        inspectionCycle: certificate.inspectionCycle?.toString() || '',
        inspectionCycleUnit: certificate.inspectionCycleUnit || 'month',
        warningThresholdDays: certificate.warningThresholdDays?.toString() || '30',
        inspectionAgency: certificate.inspectionAgency || 'trung_tam_kiem_dinh',
        inspectionAgencyName: certificate.inspectionAgencyName || '',
        inspectorName: certificate.inspectorName || '',
        inspectionResult: certificate.inspectionResult || '',
        governingAgency: certificate.governingAgency || '',
        governingAgencyName: certificate.governingAgencyName || '',
        isDeclaredToGov: certificate.isDeclaredToGov || false,
        declarationDate: certificate.declarationDate || '',
        declarationMethod: certificate.declarationMethod || 'truc_tuyen',
        declarationReceipt: certificate.declarationReceipt || '',
        declarationNotes: certificate.declarationNotes || '',
        priority: certificate.priority || 'trung_binh',
        fee: certificate.fee?.toString() || '',
        notes: certificate.notes || '',
        attachments: certificate.attachments || [],
      });
    }
  }, [certificate, today]);

  const handleChange = (field: string, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => { const next = { ...prev }; delete next[field]; return next; });
    }
  };

  const handleAddAttachment = () => {
    const name = prompt('Nhập tên file đính kèm:');
    if (!name) return;
    const type = prompt('Loại file (certificate/report/declaration/other):') as any || 'other';
    const newAtt = {
      id: `ATT-${Date.now()}`,
      name,
      type: ['certificate', 'report', 'declaration', 'other'].includes(type) ? type : 'other',
      uploadedAt: today,
    };
    handleChange('attachments', [...form.attachments, newAtt]);
  };

  const handleRemoveAttachment = (id: string) => {
    handleChange('attachments', form.attachments.filter(a => a.id !== id));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!form.equipmentName.trim()) {
      newErrors.equipmentName = 'Tên thiết bị là bắt buộc';
    }
    if (!form.equipmentCode.trim()) {
      newErrors.equipmentCode = 'Mã thiết bị là bắt buộc';
    }
    if (!form.equipmentType) {
      newErrors.equipmentType = 'Loại thiết bị là bắt buộc';
    }
    if (!form.inspectionType.trim()) {
      newErrors.inspectionType = 'Loại kiểm định là bắt buộc';
    }
    if (!form.expDate) {
      newErrors.expDate = 'Ngày hết hạn là bắt buộc';
    }
    if (!form.issueDate) {
      newErrors.issueDate = 'Ngày cấp là bắt buộc';
    }
    if (!form.inspectionDate) {
      newErrors.inspectionDate = 'Ngày kiểm định là bắt buộc';
    }
    if (!form.inspectionCycle || Number(form.inspectionCycle) <= 0) {
      newErrors.inspectionCycle = 'Chu kỳ kiểm định phải lớn hơn 0';
    }
    if (!form.warningThresholdDays || Number(form.warningThresholdDays) <= 0) {
      newErrors.warningThresholdDays = 'Ngưỡng cảnh báo phải lớn hơn 0';
    }
    if (form.issueDate && form.expDate && form.issueDate >= form.expDate) {
      newErrors.expDate = 'Ngày hết hạn phải sau ngày cấp';
    }
    if (form.inspectionDate && form.expDate && form.inspectionDate >= form.expDate) {
      newErrors.expDate = 'Ngày hết hạn phải sau ngày kiểm định';
    }
    if (form.inspectionAgency === 'don_vi_khac' && !form.inspectionAgencyName.trim()) {
      newErrors.inspectionAgencyName = 'Vui lòng nhập tên đơn vị kiểm định';
    }
    if (form.governingAgency === 'don_vi_khac' && !form.governingAgencyName.trim()) {
      newErrors.governingAgencyName = 'Vui lòng nhập tên cơ quan quản lý';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    const daysLeft = computeDaysLeft(form.expDate);
    const status = computeCertStatus(daysLeft);
    
    const data: Omit<InspectionCertificate, 'id' | 'code' | 'createdAt' | 'updatedAt' | 'status' | 'daysLeft'> = {
      equipmentName: form.equipmentName.trim(),
      equipmentCode: form.equipmentCode.trim(),
      equipmentType: form.equipmentType || undefined,
      equipmentLocation: form.equipmentLocation.trim() || undefined,
      equipmentModel: form.equipmentModel.trim() || undefined,
      equipmentManufacturer: form.equipmentManufacturer.trim() || undefined,
      equipmentYear: form.equipmentYear ? parseInt(form.equipmentYear) : undefined,
      inspectionType: form.inspectionType.trim(),
      certificateNumber: form.certificateNumber.trim() || undefined,
      issueDate: form.issueDate,
      inspectionDate: form.inspectionDate,
      expDate: form.expDate,
      inspectionCycle: parseInt(form.inspectionCycle),
      inspectionCycleUnit: form.inspectionCycleUnit,
      warningThresholdDays: parseInt(form.warningThresholdDays),
      inspectionAgency: form.inspectionAgency,
      inspectionAgencyName: form.inspectionAgencyName.trim() || undefined,
      inspectorName: form.inspectorName.trim() || undefined,
      inspectionResult: form.inspectionResult as any || undefined,
      governingAgency: form.governingAgency as any || undefined,
      governingAgencyName: form.governingAgencyName.trim() || undefined,
      isDeclaredToGov: form.isDeclaredToGov,
      declarationDate: form.isDeclaredToGov ? (form.declarationDate || today) : undefined,
      declarationMethod: form.isDeclaredToGov ? form.declarationMethod : undefined,
      declarationReceipt: form.isDeclaredToGov ? form.declarationReceipt.trim() : undefined,
      declarationNotes: form.isDeclaredToGov ? form.declarationNotes.trim() : undefined,
      priority: form.priority,
      fee: form.fee ? parseFloat(form.fee) : undefined,
      notes: form.notes.trim() || undefined,
      attachments: form.attachments.length > 0 ? form.attachments : undefined,
    };

    onSave(data);
  };

  const inspectionTypes = [
    'Kiểm định an toàn thiết bị nâng',
    'Kiểm định bình áp lực',
    'Kiểm định an toàn máy nén',
    'Kiểm định thiết bị áp lực',
    'Kiểm định an toàn xe nâng',
    'Kiểm định nồi hơi',
    'Kiểm định thiết bị phóng xạ',
    'Kiểm định hệ thống lạnh',
    'Kiểm định an toàn điện',
    'Kiểm định cáp treo',
    'Kiểm định băng tải',
    'Kiểm định khí nén',
    'Kiểm định giàn giáo',
    'Kiểm định container áp lực',
    'Kiểm định thiết bị khác',
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b bg-muted/30 flex items-center justify-between flex-shrink-0">
          <h3 className="font-semibold flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-primary" />
            {isEditing ? 'Cập nhật Hồ sơ Kiểm định' : 'Thêm Hồ sơ Kiểm định mới'}
          </h3>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <XCircle className="w-5 h-5" />
          </Button>
        </div>

        {/* Form body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Section 1: Thông tin thiết bị */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase text-muted-foreground flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              Thông tin thiết bị
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-sm font-medium block mb-1.5">
                  Tên thiết bị <span className="text-red-500">*</span>
                </label>
                <Input
                  value={form.equipmentName}
                  onChange={e => handleChange('equipmentName', e.target.value)}
                  placeholder="VD: Cẩu trục 10 tấn - PB01"
                />
                {errors.equipmentName && <p className="text-xs text-red-500 mt-1">{errors.equipmentName}</p>}
              </div>
              <div>
                <label className="text-sm font-medium block mb-1.5">
                  Mã thiết bị <span className="text-red-500">*</span>
                </label>
                <Input
                  value={form.equipmentCode}
                  onChange={e => handleChange('equipmentCode', e.target.value)}
                  placeholder="VD: CRN-001"
                />
                {errors.equipmentCode && <p className="text-xs text-red-500 mt-1">{errors.equipmentCode}</p>}
              </div>
              <div>
                <label className="text-sm font-medium block mb-1.5">
                  Loại thiết bị <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.equipmentType}
                  onChange={e => handleChange('equipmentType', e.target.value)}
                  className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background"
                >
                  <option value="">-- Chọn loại thiết bị --</option>
                  {Object.entries(INSPECTION_EQUIPMENT_TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
                {errors.equipmentType && <p className="text-xs text-red-500 mt-1">{errors.equipmentType}</p>}
              </div>
              <div>
                <label className="text-sm font-medium block mb-1.5">Vị trí lắp đặt</label>
                <Input
                  value={form.equipmentLocation}
                  onChange={e => handleChange('equipmentLocation', e.target.value)}
                  placeholder="VD: Khu vực B - Nhà máy chính"
                />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1.5">Model</label>
                <Input
                  value={form.equipmentModel}
                  onChange={e => handleChange('equipmentModel', e.target.value)}
                  placeholder="VD: KITO CD1 10T"
                />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1.5">Hãng sản xuất</label>
                <Input
                  value={form.equipmentManufacturer}
                  onChange={e => handleChange('equipmentManufacturer', e.target.value)}
                  placeholder="VD: KITO Corporation"
                />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1.5">Năm sản xuất</label>
                <Input
                  type="number"
                  value={form.equipmentYear}
                  onChange={e => handleChange('equipmentYear', e.target.value)}
                  placeholder="VD: 2020"
                  min="1900"
                  max={new Date().getFullYear()}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Thông tin kiểm định */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase text-muted-foreground flex items-center gap-2">
              <FileCheck className="w-4 h-4" />
              Thông tin kiểm định
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-sm font-medium block mb-1.5">
                  Loại kiểm định <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.inspectionType}
                  onChange={e => handleChange('inspectionType', e.target.value)}
                  className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background"
                >
                  <option value="">-- Chọn loại kiểm định --</option>
                  {inspectionTypes.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                {errors.inspectionType && <p className="text-xs text-red-500 mt-1">{errors.inspectionType}</p>}
              </div>
              <div>
                <label className="text-sm font-medium block mb-1.5">Số chứng nhận</label>
                <Input
                  value={form.certificateNumber}
                  onChange={e => handleChange('certificateNumber', e.target.value)}
                  placeholder="VD: KT-CRN-2025-001"
                />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1.5">
                  Kết quả kiểm định
                </label>
                <select
                  value={form.inspectionResult}
                  onChange={e => handleChange('inspectionResult', e.target.value)}
                  className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background"
                >
                  <option value="">-- Chọn kết quả --</option>
                  <option value="dat">Đạt</option>
                  <option value="khong_dat">Không đạt</option>
                  <option value="cho_ket_qua">Chờ kết quả</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium block mb-1.5">
                  Ngày cấp <span className="text-red-500">*</span>
                </label>
                <Input
                  type="date"
                  value={form.issueDate}
                  onChange={e => handleChange('issueDate', e.target.value)}
                />
                {errors.issueDate && <p className="text-xs text-red-500 mt-1">{errors.issueDate}</p>}
              </div>
              <div>
                <label className="text-sm font-medium block mb-1.5">
                  Ngày kiểm định <span className="text-red-500">*</span>
                </label>
                <Input
                  type="date"
                  value={form.inspectionDate}
                  onChange={e => handleChange('inspectionDate', e.target.value)}
                />
                {errors.inspectionDate && <p className="text-xs text-red-500 mt-1">{errors.inspectionDate}</p>}
              </div>
              <div>
                <label className="text-sm font-medium block mb-1.5">
                  Ngày hết hạn <span className="text-red-500">*</span>
                </label>
                <Input
                  type="date"
                  value={form.expDate}
                  onChange={e => handleChange('expDate', e.target.value)}
                  min={form.inspectionDate || form.issueDate}
                />
                {errors.expDate && <p className="text-xs text-red-500 mt-1">{errors.expDate}</p>}
              </div>
              <div>
                <label className="text-sm font-medium block mb-1.5">
                  Chu kỳ kiểm định <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    value={form.inspectionCycle}
                    onChange={e => handleChange('inspectionCycle', e.target.value)}
                    placeholder="VD: 12"
                    min="1"
                  />
                  <select
                    value={form.inspectionCycleUnit}
                    onChange={e => handleChange('inspectionCycleUnit', e.target.value)}
                    className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background"
                  >
                    {Object.entries(INSPECTION_CYCLE_UNIT_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </div>
                {errors.inspectionCycle && <p className="text-xs text-red-500 mt-1">{errors.inspectionCycle}</p>}
              </div>
              <div>
                <label className="text-sm font-medium block mb-1.5">
                  Ngưỡng cảnh báo trước X ngày <span className="text-red-500">*</span>
                </label>
                <Input
                  type="number"
                  value={form.warningThresholdDays}
                  onChange={e => handleChange('warningThresholdDays', e.target.value)}
                  placeholder="VD: 30"
                  min="1"
                />
                {errors.warningThresholdDays && <p className="text-xs text-red-500 mt-1">{errors.warningThresholdDays}</p>}
              </div>
            </div>
          </div>

          {/* Section 3: Đơn vị kiểm định */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase text-muted-foreground flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Đơn vị kiểm định
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium block mb-1.5">Đơn vị kiểm định</label>
                <select
                  value={form.inspectionAgency}
                  onChange={e => handleChange('inspectionAgency', e.target.value)}
                  className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background"
                >
                  <option value="trung_tam_kiem_dinh">Trung tâm Kiểm định</option>
                  <option value="cuc_an_toan_vn">Cục An toàn - Bộ Công thương</option>
                  <option value="cuc_csht">Cục CSHT - Bộ Xây dựng</option>
                  <option value="cuc_pccc">Cục Cảnh sát PCCC</option>
                  <option value="so_ldtbxh">Sở LĐTBXH</option>
                  <option value="so_tnmt">Sở Tài nguyên & Môi trường</option>
                  <option value="don_vi_khac">Đơn vị khác</option>
                </select>
              </div>
              {form.inspectionAgency === 'don_vi_khac' && (
                <div>
                  <label className="text-sm font-medium block mb-1.5">Tên đơn vị</label>
                  <Input
                    value={form.inspectionAgencyName}
                    onChange={e => handleChange('inspectionAgencyName', e.target.value)}
                    placeholder="Nhập tên đơn vị kiểm định"
                  />
                  {errors.inspectionAgencyName && <p className="text-xs text-red-500 mt-1">{errors.inspectionAgencyName}</p>}
                </div>
              )}
              <div>
                <label className="text-sm font-medium block mb-1.5">Kiểm định viên</label>
                <Input
                  value={form.inspectorName}
                  onChange={e => handleChange('inspectorName', e.target.value)}
                  placeholder="VD: Nguyễn Văn Kiểm"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Cơ quan quản lý nhà nước */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase text-muted-foreground flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Cơ quan quản lý nhà nước
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium block mb-1.5">Cơ quan quản lý</label>
                <select
                  value={form.governingAgency}
                  onChange={e => handleChange('governingAgency', e.target.value)}
                  className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background"
                >
                  <option value="">-- Chọn cơ quan --</option>
                  <option value="cuc_an_toan_vn">Cục An toàn - Bộ Công thương</option>
                  <option value="cuc_csht">Cục CSHT - Bộ Xây dựng</option>
                  <option value="cuc_pccc">Cục Cảnh sát PCCC</option>
                  <option value="so_ldtbxh">Sở LĐTBXH</option>
                  <option value="so_tnmt">Sở Tài nguyên & Môi trường</option>
                  <option value="don_vi_khac">Đơn vị khác</option>
                </select>
              </div>
              {form.governingAgency === 'don_vi_khac' && (
                <div>
                  <label className="text-sm font-medium block mb-1.5">
                    Tên cơ quan <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={form.governingAgencyName}
                    onChange={e => handleChange('governingAgencyName', e.target.value)}
                    placeholder="Nhập tên cơ quan quản lý"
                  />
                  {errors.governingAgencyName && <p className="text-xs text-red-500 mt-1">{errors.governingAgencyName}</p>}
                </div>
              )}
            </div>
          </div>

          {/* Section 5: Khai báo CQNN */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase text-muted-foreground flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Khai báo Cơ quan quản lý nhà nước
            </h4>
            <div className="flex items-center gap-4 mb-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isDeclaredToGov}
                  onChange={e => handleChange('isDeclaredToGov', e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-sm">Đã khai báo CQNN</span>
              </label>
            </div>
            {form.isDeclaredToGov && (
              <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg">
                <div>
                  <label className="text-sm font-medium block mb-1.5">Ngày khai báo</label>
                  <Input
                    type="date"
                    value={form.declarationDate || today}
                    onChange={e => handleChange('declarationDate', e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1.5">Phương thức khai báo</label>
                  <select
                    value={form.declarationMethod}
                    onChange={e => handleChange('declarationMethod', e.target.value)}
                    className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background"
                  >
                    <option value="truc_tuyen">Trực tuyến</option>
                    <option value="truc_tiep">Trực tiếp</option>
                    <option value="buu_dien">Bưu điện</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1.5">Số biên nhận</label>
                  <Input
                    value={form.declarationReceipt}
                    onChange={e => handleChange('declarationReceipt', e.target.value)}
                    placeholder="VD: TK-2025-04-00123"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1.5">Ghi chú khai báo</label>
                  <Input
                    value={form.declarationNotes}
                    onChange={e => handleChange('declarationNotes', e.target.value)}
                    placeholder="Ghi chú thêm"
                  />
                </div>
              </div>
            )}
          </div>


          {/* Section 6: Thông tin khác */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase text-muted-foreground flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Thông tin khác
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium block mb-1.5">Mức ưu tiên</label>
                <select
                  value={form.priority}
                  onChange={e => handleChange('priority', e.target.value)}
                  className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background"
                >
                  <option value="cao">Cao</option>
                  <option value="trung_binh">Trung bình</option>
                  <option value="thap">Thấp</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium block mb-1.5">Chi phí kiểm định (VNĐ)</label>
                <Input
                  type="number"
                  value={form.fee}
                  onChange={e => handleChange('fee', e.target.value)}
                  placeholder="VD: 5000000"
                  min="0"
                />
              </div>
              <div className="col-span-2">
                <label className="text-sm font-medium block mb-1.5">Ghi chú</label>
                <textarea
                  value={form.notes}
                  onChange={e => handleChange('notes', e.target.value)}
                  placeholder="Ghi chú thêm về hồ sơ kiểm định..."
                  className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background min-h-[80px] resize-y"
                />
              </div>
            </div>
          </div>

          {/* Section 7: File đính kèm */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold uppercase text-muted-foreground flex items-center gap-2">
                <Upload className="w-4 h-4" />
                File đính kèm
              </h4>
              <Button variant="outline" size="sm" onClick={handleAddAttachment}>
                <Plus className="w-4 h-4 mr-1" />
                Thêm file
              </Button>
            </div>
            {form.attachments.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4 border border-dashed border-border rounded-lg">
                Chưa có file đính kèm
              </p>
            ) : (
              <div className="space-y-2">
                {form.attachments.map(att => (
                  <div key={att.id} className="flex items-center justify-between bg-muted/30 p-2 rounded">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">{att.name}</span>
                      <span className="text-xs text-muted-foreground">({att.type})</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="w-6 h-6 text-red-500"
                      onClick={() => handleRemoveAttachment(att.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-muted/30 flex items-center justify-end gap-2 flex-shrink-0">
          <Button variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button onClick={handleSubmit}>
            <Save className="w-4 h-4 mr-1" />
            {isEditing ? 'Cập nhật' : 'Lưu hồ sơ'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
