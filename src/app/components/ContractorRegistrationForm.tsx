// ─── Contractor Registration Form ────────────────────────────────────────────
import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import {
  Building2, FileText, Shield, Users, CheckCircle2, X, ChevronRight,
  ChevronLeft, AlertCircle, Upload, Plus, Trash2, Calendar, Mail, Phone,
  MapPin, Globe, Briefcase, Award, Save,
} from 'lucide-react';
import type {
  Contractor, LegalDocument, HSSEProfile, KeyPersonnel,
  DOC_TYPE_LABELS,
} from './ContractorTypes';
import { DOC_TYPE_LABELS as DOC_LABELS } from './ContractorTypes';

interface ContractorRegistrationFormProps {
  onClose: () => void;
  onSubmit: (data: Partial<Contractor>) => void;
}

type FormStep = 1 | 2 | 3 | 4 | 5;

// ─── Step 1: Company Info ─────────────────────────────────────────────────────
function Step1CompanyInfo({ data, onChange }: {
  data: Partial<Contractor>;
  onChange: (field: keyof Contractor, value: any) => void;
}) {
  const [workFieldInput, setWorkFieldInput] = useState('');

  const addWorkField = () => {
    if (workFieldInput.trim()) {
      const current = data.workFields || [];
      onChange('workFields', [...current, workFieldInput.trim()]);
      setWorkFieldInput('');
    }
  };

  const removeWorkField = (idx: number) => {
    const current = data.workFields || [];
    onChange('workFields', current.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 pb-3 border-b border-border">
        <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
          <Building2 className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm">Thông tin Doanh nghiệp</h3>
          <p className="text-xs text-muted-foreground">Nhập đầy đủ thông tin pháp lý của nhà thầu</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Tên công ty <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="VD: Công ty TNHH Xây dựng ABC"
            value={data.companyName || ''}
            onChange={e => onChange('companyName', e.target.value)}
          />
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Tên viết tắt <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="VD: ABC Construction"
            value={data.shortName || ''}
            onChange={e => onChange('shortName', e.target.value)}
          />
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Mã số thuế <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary font-mono"
            placeholder="VD: 0312345678"
            value={data.taxCode || ''}
            onChange={e => onChange('taxCode', e.target.value)}
          />
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Loại hình doanh nghiệp <span className="text-red-500">*</span>
          </label>
          <select
            className="w-full px-3 py-2 border border-border rounded-md text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
            value={data.businessType || ''}
            onChange={e => onChange('businessType', e.target.value)}>
            <option value="">-- Chọn loại hình --</option>
            <option value="Công ty TNHH">Công ty TNHH</option>
            <option value="Công ty Cổ phần">Công ty Cổ phần</option>
            <option value="Doanh nghiệp tư nhân">Doanh nghiệp tư nhân</option>
            <option value="Hợp tác xã">Hợp tác xã</option>
            <option value="Khác">Khác</option>
          </select>
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Tỉnh/Thành phố <span className="text-red-500">*</span>
          </label>
          <select
            className="w-full px-3 py-2 border border-border rounded-md text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
            value={data.province || ''}
            onChange={e => onChange('province', e.target.value)}>
            <option value="">-- Chọn tỉnh/thành --</option>
            <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
            <option value="Hà Nội">Hà Nội</option>
            <option value="Đà Nẵng">Đà Nẵng</option>
            <option value="Bình Dương">Bình Dương</option>
            <option value="Đồng Nai">Đồng Nai</option>
            <option value="Bà Rịa - Vũng Tàu">Bà Rịa - Vũng Tàu</option>
            <option value="Khác">Khác</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Địa chỉ trụ sở chính <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="VD: 123 Đường Nguyễn Văn Linh, Phường Tân Thuận Đông"
            value={data.address || ''}
            onChange={e => onChange('address', e.target.value)}
          />
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block flex items-center gap-1">
            <Phone className="w-3 h-3" /> Số điện thoại <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="028 1234 5678"
            value={data.phone || ''}
            onChange={e => onChange('phone', e.target.value)}
          />
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block flex items-center gap-1">
            <Mail className="w-3 h-3" /> Email <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="info@company.vn"
            value={data.email || ''}
            onChange={e => onChange('email', e.target.value)}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-xs text-muted-foreground mb-1.5 block flex items-center gap-1">
            <Globe className="w-3 h-3" /> Website (không bắt buộc)
          </label>
          <input
            type="url"
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="https://www.company.vn"
            value={data.website || ''}
            onChange={e => onChange('website', e.target.value)}
          />
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Người liên hệ chính <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="VD: Ông Nguyễn Văn A – Giám đốc"
            value={data.contactPerson || ''}
            onChange={e => onChange('contactPerson', e.target.value)}
          />
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Số điện thoại người liên hệ <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="0912 345 678"
            value={data.contactPhone || ''}
            onChange={e => onChange('contactPhone', e.target.value)}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Email người liên hệ
          </label>
          <input
            type="email"
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="nguyen.van.a@company.vn"
            value={data.contactEmail || ''}
            onChange={e => onChange('contactEmail', e.target.value)}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-xs text-muted-foreground mb-1.5 block flex items-center gap-1">
            <Briefcase className="w-3 h-3" /> Lĩnh vực hoạt động <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              className="flex-1 px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="VD: Xây dựng dân dụng & công nghiệp"
              value={workFieldInput}
              onChange={e => setWorkFieldInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addWorkField())}
            />
            <Button type="button" size="sm" onClick={addWorkField} className="gap-1">
              <Plus className="w-3.5 h-3.5" />Thêm
            </Button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(data.workFields || []).map((field, idx) => (
              <span key={idx} className="inline-flex items-center gap-1 px-2 py-1 rounded bg-primary/10 text-primary text-xs border border-primary/20">
                {field}
                <button type="button" onClick={() => removeWorkField(idx)} className="hover:text-red-600">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          {(data.workFields || []).length === 0 && (
            <p className="text-xs text-muted-foreground mt-1">Nhấn Enter hoặc nút "Thêm" để thêm lĩnh vực</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Step 2: Legal Documents ──────────────────────────────────────────────────
function Step2LegalDocs({ data, onChange }: {
  data: Partial<Contractor>;
  onChange: (field: keyof Contractor, value: any) => void;
}) {
  const docs = data.legalDocs || [];

  const addDoc = () => {
    const newDoc: LegalDocument = {
      id: `LD-NEW-${Date.now()}`,
      docType: 'business_license',
      docName: '',
      docNumber: '',
      issueDate: '',
      issuedBy: '',
      status: 'valid',
    };
    onChange('legalDocs', [...docs, newDoc]);
  };

  const updateDoc = (idx: number, field: keyof LegalDocument, value: any) => {
    const updated = [...docs];
    updated[idx] = { ...updated[idx], [field]: value };
    onChange('legalDocs', updated);
  };

  const removeDoc = (idx: number) => {
    onChange('legalDocs', docs.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm">Hồ sơ Pháp lý & Chứng chỉ</h3>
            <p className="text-xs text-muted-foreground">Đăng ký kinh doanh, thuế, ISO, bảo hiểm, v.v.</p>
          </div>
        </div>
        <Button size="sm" onClick={addDoc} className="gap-1.5">
          <Plus className="w-3.5 h-3.5" />Thêm hồ sơ
        </Button>
      </div>

      {docs.length === 0 ? (
        <div className="py-12 text-center border-2 border-dashed border-border rounded-xl">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p className="text-sm text-muted-foreground mb-3">Chưa có hồ sơ pháp lý nào</p>
          <Button size="sm" onClick={addDoc} className="gap-1.5">
            <Plus className="w-3.5 h-3.5" />Thêm hồ sơ đầu tiên
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {docs.map((doc, idx) => (
            <Card key={doc.id} className="p-4 relative">
              <button
                type="button"
                onClick={() => removeDoc(idx)}
                className="absolute top-3 right-3 w-7 h-7 rounded-full bg-red-100 text-red-600 hover:bg-red-200 flex items-center justify-center transition-colors">
                <Trash2 className="w-3.5 h-3.5" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-10">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Loại hồ sơ</label>
                  <select
                    className="w-full px-3 py-2 border border-border rounded-md text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                    value={doc.docType}
                    onChange={e => updateDoc(idx, 'docType', e.target.value)}>
                    {Object.entries(DOC_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Tên tài liệu</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="VD: Giấy ĐKKD"
                    value={doc.docName}
                    onChange={e => updateDoc(idx, 'docName', e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Số tài liệu</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary font-mono"
                    placeholder="VD: ĐKKD-0312345678"
                    value={doc.docNumber}
                    onChange={e => updateDoc(idx, 'docNumber', e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Ngày cấp</label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    value={doc.issueDate}
                    onChange={e => updateDoc(idx, 'issueDate', e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Ngày hết hạn (nếu có)</label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    value={doc.expiryDate || ''}
                    onChange={e => updateDoc(idx, 'expiryDate', e.target.value || undefined)}
                  />
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Cơ quan cấp</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="VD: Sở KH&ĐT TP.HCM"
                    value={doc.issuedBy}
                    onChange={e => updateDoc(idx, 'issuedBy', e.target.value)}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs text-muted-foreground mb-1 block flex items-center gap-1">
                    <Upload className="w-3 h-3" /> File đính kèm (không bắt buộc)
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="VD: DKKD_2024.pdf"
                    value={doc.attachmentFile || ''}
                    onChange={e => updateDoc(idx, 'attachmentFile', e.target.value)}
                  />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="p-3 rounded-lg border border-blue-200 bg-blue-50 flex items-start gap-2 text-xs text-blue-700">
        <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
        <p>Cần thiết: Giấy ĐKKD, Mã số thuế, Bảo hiểm trách nhiệm. Ưu tiên: ISO 45001, ISO 14001, chứng chỉ AT-VSLĐ.</p>
      </div>
    </div>
  );
}

// ─── Step 3: HSSE Profile ─────────────────────────────────────────────────────
function Step3HSSEProfile({ data, onChange }: {
  data: Partial<Contractor>;
  onChange: (field: keyof Contractor, value: any) => void;
}) {
  const profile = data.hsseProfile || {} as HSSEProfile;

  const updateProfile = (field: keyof HSSEProfile, value: any) => {
    onChange('hsseProfile', { ...profile, [field]: value });
  };

  const [certInput, setCertInput] = useState('');
  const [clientInput, setClientInput] = useState('');

  const addCert = () => {
    if (certInput.trim()) {
      const current = profile.certifications || [];
      updateProfile('certifications', [...current, certInput.trim()]);
      setCertInput('');
    }
  };

  const removeCert = (idx: number) => {
    const current = profile.certifications || [];
    updateProfile('certifications', current.filter((_, i) => i !== idx));
  };

  const addClient = () => {
    if (clientInput.trim()) {
      const current = profile.previousClients || [];
      updateProfile('previousClients', [...current, clientInput.trim()]);
      setClientInput('');
    }
  };

  const removeClient = (idx: number) => {
    const current = profile.previousClients || [];
    updateProfile('previousClients', current.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 pb-3 border-b border-border">
        <div className="w-10 h-10 rounded-xl bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0">
          <Shield className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm">Hồ sơ HSSE</h3>
          <p className="text-xs text-muted-foreground">An toàn, sức khỏe, an ninh, môi trường</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Số năm kinh nghiệm <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            min="0"
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            value={profile.yearsOfExperience || ''}
            onChange={e => updateProfile('yearsOfExperience', parseInt(e.target.value) || 0)}
          />
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Tổng số lao động <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            min="0"
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            value={profile.totalWorkers || ''}
            onChange={e => updateProfile('totalWorkers', parseInt(e.target.value) || 0)}
          />
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Số cán bộ HSSE <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            min="0"
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            value={profile.hssePersonnelCount || ''}
            onChange={e => updateProfile('hssePersonnelCount', parseInt(e.target.value) || 0)}
          />
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Năm thống kê
          </label>
          <input
            type="number"
            min="2020"
            max="2026"
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            value={profile.recordYear || new Date().getFullYear()}
            onChange={e => updateProfile('recordYear', parseInt(e.target.value) || new Date().getFullYear())}
          />
        </div>
      </div>

      <div className="space-y-3 p-4 rounded-lg border border-border bg-muted/20">
        <p className="text-xs text-muted-foreground">Tài liệu HSSE hiện có (đánh dấu nếu có)</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            { key: 'hasHSSEPolicy', label: 'Chính sách HSSE' },
            { key: 'hasSafetyPlan', label: 'Kế hoạch An toàn' },
            { key: 'hasEmergencyPlan', label: 'Kế hoạch ứng phó sự cố' },
            { key: 'hasIncidentProc', label: 'Quy trình điều tra tai nạn' },
            { key: 'hasPPEPolicy', label: 'Quy trình PPE' },
            { key: 'hasTrainingProgram', label: 'Chương trình đào tạo HSSE' },
            { key: 'hasEnvironmentPlan', label: 'Kế hoạch quản lý môi trường' },
          ].map(item => (
            <label key={item.key} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-muted/30 px-2 py-1.5 rounded">
              <input
                type="checkbox"
                className="w-4 h-4 accent-primary"
                checked={profile[item.key as keyof HSSEProfile] as boolean || false}
                onChange={e => updateProfile(item.key as keyof HSSEProfile, e.target.checked)}
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Tổng số giờ-người làm việc
          </label>
          <input
            type="number"
            min="0"
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            value={profile.totalManHours || ''}
            onChange={e => updateProfile('totalManHours', parseInt(e.target.value) || undefined)}
          />
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">
            LTIFR (Lost Time Injury Frequency Rate)
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="VD: 0.24"
            value={profile.ltifr || ''}
            onChange={e => updateProfile('ltifr', parseFloat(e.target.value) || undefined)}
          />
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">
            TRIFR (Total Recordable Injury Frequency Rate)
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="VD: 0.71"
            value={profile.trifr || ''}
            onChange={e => updateProfile('trifr', parseFloat(e.target.value) || undefined)}
          />
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Số tai nạn mất ngày làm việc
          </label>
          <input
            type="number"
            min="0"
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            value={profile.ltiCount || 0}
            onChange={e => updateProfile('ltiCount', parseInt(e.target.value) || 0)}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Số sự cố suýt xảy ra (Near miss)
          </label>
          <input
            type="number"
            min="0"
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            value={profile.nearMissCount || 0}
            onChange={e => updateProfile('nearMissCount', parseInt(e.target.value) || 0)}
          />
        </div>
      </div>

      <div>
        <label className="text-xs text-muted-foreground mb-1.5 block flex items-center gap-1">
          <Award className="w-3 h-3" /> Chứng chỉ HSSE (ISO 45001, ISO 14001, v.v.)
        </label>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            className="flex-1 px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="VD: ISO 45001:2018"
            value={certInput}
            onChange={e => setCertInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCert())}
          />
          <Button type="button" size="sm" onClick={addCert} className="gap-1">
            <Plus className="w-3.5 h-3.5" />Thêm
          </Button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(profile.certifications || []).map((cert, idx) => (
            <span key={idx} className="inline-flex items-center gap-1 px-2 py-1 rounded bg-green-100 text-green-700 text-xs border border-green-200">
              {cert}
              <button type="button" onClick={() => removeCert(idx)} className="hover:text-red-600">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs text-muted-foreground mb-1.5 block">
          Khách hàng đã thi công trước đây
        </label>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            className="flex-1 px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="VD: Nhà máy Thép ABC"
            value={clientInput}
            onChange={e => setClientInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addClient())}
          />
          <Button type="button" size="sm" onClick={addClient} className="gap-1">
            <Plus className="w-3.5 h-3.5" />Thêm
          </Button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(profile.previousClients || []).map((client, idx) => (
            <span key={idx} className="inline-flex items-center gap-1 px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs border border-blue-200">
              {client}
              <button type="button" onClick={() => removeClient(idx)} className="hover:text-red-600">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Step 4: Key Personnel ────────────────────────────────────────────────────
function Step4Personnel({ data, onChange }: {
  data: Partial<Contractor>;
  onChange: (field: keyof Contractor, value: any) => void;
}) {
  const personnel = data.keyPersonnel || [];

  const addPerson = () => {
    const newPerson: KeyPersonnel = {
      id: `KP-NEW-${Date.now()}`,
      name: '',
      role: '',
      phone: '',
      email: '',
      certifications: [],
      experienceYears: 0,
      isHSSEOfficer: false,
    };
    onChange('keyPersonnel', [...personnel, newPerson]);
  };

  const updatePerson = (idx: number, field: keyof KeyPersonnel, value: any) => {
    const updated = [...personnel];
    updated[idx] = { ...updated[idx], [field]: value };
    onChange('keyPersonnel', updated);
  };

  const removePerson = (idx: number) => {
    onChange('keyPersonnel', personnel.filter((_, i) => i !== idx));
  };

  const [certInputs, setCertInputs] = useState<Record<number, string>>({});

  const addCert = (personIdx: number) => {
    const input = certInputs[personIdx] || '';
    if (input.trim()) {
      const person = personnel[personIdx];
      updatePerson(personIdx, 'certifications', [...person.certifications, input.trim()]);
      setCertInputs({ ...certInputs, [personIdx]: '' });
    }
  };

  const removeCert = (personIdx: number, certIdx: number) => {
    const person = personnel[personIdx];
    updatePerson(personIdx, 'certifications', person.certifications.filter((_, i) => i !== certIdx));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm">Nhân sự Chủ chốt</h3>
            <p className="text-xs text-muted-foreground">Cán bộ HSSE, giám sát, kỹ sư trưởng, v.v.</p>
          </div>
        </div>
        <Button size="sm" onClick={addPerson} className="gap-1.5">
          <Plus className="w-3.5 h-3.5" />Thêm nhân sự
        </Button>
      </div>

      {personnel.length === 0 ? (
        <div className="py-12 text-center border-2 border-dashed border-border rounded-xl">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p className="text-sm text-muted-foreground mb-3">Chưa có nhân sự chủ chốt</p>
          <Button size="sm" onClick={addPerson} className="gap-1.5">
            <Plus className="w-3.5 h-3.5" />Thêm nhân sự đầu tiên
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {personnel.map((person, idx) => (
            <Card key={person.id} className="p-4 relative">
              <button
                type="button"
                onClick={() => removePerson(idx)}
                className="absolute top-3 right-3 w-7 h-7 rounded-full bg-red-100 text-red-600 hover:bg-red-200 flex items-center justify-center transition-colors">
                <Trash2 className="w-3.5 h-3.5" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-10">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Họ tên</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="VD: Ông Nguyễn Văn A"
                    value={person.name}
                    onChange={e => updatePerson(idx, 'name', e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Chức vụ</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="VD: Cán bộ HSSE"
                    value={person.role}
                    onChange={e => updatePerson(idx, 'role', e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Số điện thoại</label>
                  <input
                    type="tel"
                    className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="0912 345 678"
                    value={person.phone}
                    onChange={e => updatePerson(idx, 'phone', e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Email</label>
                  <input
                    type="email"
                    className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="nguyen.van.a@company.vn"
                    value={person.email || ''}
                    onChange={e => updatePerson(idx, 'email', e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Số năm kinh nghiệm</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    value={person.experienceYears}
                    onChange={e => updatePerson(idx, 'experienceYears', parseInt(e.target.value) || 0)}
                  />
                </div>

                <div className="flex items-center">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-primary"
                      checked={person.isHSSEOfficer || false}
                      onChange={e => updatePerson(idx, 'isHSSEOfficer', e.target.checked)}
                    />
                    <span>Cán bộ HSSE chuyên trách</span>
                  </label>
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs text-muted-foreground mb-1 block">Chứng chỉ</label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      className="flex-1 px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                      placeholder="VD: Chứng chỉ ATLD hạng 1"
                      value={certInputs[idx] || ''}
                      onChange={e => setCertInputs({ ...certInputs, [idx]: e.target.value })}
                      onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCert(idx))}
                    />
                    <Button type="button" size="sm" onClick={() => addCert(idx)} className="gap-1">
                      <Plus className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {person.certifications.map((cert, certIdx) => (
                      <span key={certIdx} className="inline-flex items-center gap-1 px-2 py-1 rounded bg-purple-100 text-purple-700 text-xs border border-purple-200">
                        {cert}
                        <button type="button" onClick={() => removeCert(idx, certIdx)} className="hover:text-red-600">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Step 5: Review & Submit ──────────────────────────────────────────────────
function Step5Review({ data }: { data: Partial<Contractor> }) {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 pb-3 border-b border-border">
        <div className="w-10 h-10 rounded-xl bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm">Xem lại & Nộp hồ sơ</h3>
          <p className="text-xs text-muted-foreground">Kiểm tra kỹ thông tin trước khi gửi</p>
        </div>
      </div>

      <Card className="p-5 space-y-4">
        <div>
          <h4 className="text-sm mb-3 pb-2 border-b border-border flex items-center gap-2">
            <Building2 className="w-4 h-4 text-primary" />Thông tin Doanh nghiệp
          </h4>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <div><span className="text-muted-foreground">Tên công ty:</span> <strong>{data.companyName || '—'}</strong></div>
            <div><span className="text-muted-foreground">Tên viết tắt:</span> {data.shortName || '—'}</div>
            <div><span className="text-muted-foreground">Mã số thuế:</span> <code className="font-mono">{data.taxCode || '—'}</code></div>
            <div><span className="text-muted-foreground">Loại hình:</span> {data.businessType || '—'}</div>
            <div className="col-span-2"><span className="text-muted-foreground">Địa chỉ:</span> {data.address || '—'}, {data.province || '—'}</div>
            <div><span className="text-muted-foreground">Điện thoại:</span> {data.phone || '—'}</div>
            <div><span className="text-muted-foreground">Email:</span> {data.email || '—'}</div>
            <div className="col-span-2">
              <span className="text-muted-foreground">Lĩnh vực:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {(data.workFields || []).map((f, i) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-muted text-muted-foreground text-xs">{f}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-sm mb-3 pb-2 border-b border-border flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />Hồ sơ Pháp lý ({data.legalDocs?.length || 0} tài liệu)
          </h4>
          {(data.legalDocs || []).length === 0 ? (
            <p className="text-xs text-muted-foreground">Chưa có hồ sơ pháp lý</p>
          ) : (
            <div className="space-y-1.5">
              {data.legalDocs!.map(doc => (
                <div key={doc.id} className="flex items-center justify-between text-xs p-2 rounded bg-muted/30">
                  <span>{DOC_LABELS[doc.docType]} – {doc.docName}</span>
                  <span className="text-muted-foreground">{doc.docNumber}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h4 className="text-sm mb-3 pb-2 border-b border-border flex items-center gap-2">
            <Shield className="w-4 h-4 text-green-600" />Hồ sơ HSSE
          </h4>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <div><span className="text-muted-foreground">Kinh nghiệm:</span> {data.hsseProfile?.yearsOfExperience || 0} năm</div>
            <div><span className="text-muted-foreground">Tổng NLĐ:</span> {data.hsseProfile?.totalWorkers || 0} người</div>
            <div><span className="text-muted-foreground">Cán bộ HSSE:</span> {data.hsseProfile?.hssePersonnelCount || 0} người</div>
            <div><span className="text-muted-foreground">LTIFR:</span> {data.hsseProfile?.ltifr?.toFixed(2) || '—'}</div>
            <div className="col-span-2">
              <span className="text-muted-foreground">Chứng chỉ:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {(data.hsseProfile?.certifications || []).map((c, i) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-green-100 text-green-700 text-xs border border-green-200">{c}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-sm mb-3 pb-2 border-b border-border flex items-center gap-2">
            <Users className="w-4 h-4 text-purple-600" />Nhân sự Chủ chốt ({data.keyPersonnel?.length || 0} người)
          </h4>
          {(data.keyPersonnel || []).length === 0 ? (
            <p className="text-xs text-muted-foreground">Chưa có nhân sự chủ chốt</p>
          ) : (
            <div className="space-y-1.5">
              {data.keyPersonnel!.map(p => (
                <div key={p.id} className="flex items-center justify-between text-xs p-2 rounded bg-muted/30">
                  <div>
                    <span className="text-foreground">{p.name}</span>
                    {p.isHSSEOfficer && <span className="ml-2 px-1.5 py-0.5 rounded bg-green-100 text-green-700 text-[10px]">HSSE</span>}
                  </div>
                  <span className="text-muted-foreground">{p.role}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      <div className="p-4 rounded-lg border border-yellow-300 bg-yellow-50 flex items-start gap-2 text-xs text-yellow-700">
        <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
        <div>
          <p className="mb-1"><strong>Lưu ý:</strong></p>
          <ul className="list-disc list-inside space-y-0.5 ml-2">
            <li>Sau khi nộp, hồ sơ sẽ ở trạng thái "Chờ xét duyệt"</li>
            <li>Bộ phận HSSE sẽ thẩm định và tiến hành đánh giá năng lực trong vòng 15 ngày làm việc</li>
            <li>Nhà thầu sẽ được thông báo kết quả qua email đã đăng ký</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// ─── Main Registration Form Component ─────────────────────────────────────────
export function ContractorRegistrationForm({ onClose, onSubmit }: ContractorRegistrationFormProps) {
  const [currentStep, setCurrentStep] = useState<FormStep>(1);
  const [formData, setFormData] = useState<Partial<Contractor>>({
    workFields: [],
    legalDocs: [],
    keyPersonnel: [],
    hsseProfile: {
      yearsOfExperience: 0,
      totalWorkers: 0,
      hssePersonnelCount: 0,
      hasHSSEPolicy: false,
      hasSafetyPlan: false,
      hasEmergencyPlan: false,
      hasIncidentProc: false,
      hasPPEPolicy: false,
      hasTrainingProgram: false,
      hasEnvironmentPlan: false,
      certifications: [],
      previousClients: [],
      recordYear: new Date().getFullYear(),
    },
    assessments: [],
    contracts: [],
    incidents: [],
    attachments: [],
  });

  const updateField = (field: keyof Contractor, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const steps: { step: FormStep; label: string; icon: React.ElementType }[] = [
    { step: 1, label: 'Thông tin DN', icon: Building2 },
    { step: 2, label: 'Hồ sơ PL', icon: FileText },
    { step: 3, label: 'Hồ sơ HSSE', icon: Shield },
    { step: 4, label: 'Nhân sự', icon: Users },
    { step: 5, label: 'Xem lại', icon: CheckCircle2 },
  ];

  const canProceed = () => {
    if (currentStep === 1) {
      return formData.companyName && formData.shortName && formData.taxCode &&
        formData.businessType && formData.address && formData.province &&
        formData.phone && formData.email && formData.contactPerson &&
        formData.contactPhone && formData.workFields && formData.workFields.length > 0;
    }
    return true;
  };

  const handleSubmit = () => {
    const today = new Date().toISOString().split('T')[0];
    const completeData: Partial<Contractor> = {
      ...formData,
      id: `NT-NEW-${Date.now()}`,
      contractorCode: `NT-${String(Date.now()).slice(-3)}`,
      registrationDate: today,
      lastReviewDate: '—',
      nextReviewDate: '—',
      status: 'pending_review',
      hsseRating: 'C',
      hsseScore: 0,
    };
    onSubmit(completeData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <Card className="w-full max-w-4xl max-h-[90vh] flex flex-col my-8">
        {/* Header */}
        <div className="p-5 border-b border-border flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base">Đăng ký Nhà thầu Mới</h2>
              <p className="text-xs text-muted-foreground">Tiền đánh giá năng lực HSSE</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0">
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Step indicator */}
        <div className="p-5 border-b border-border flex-shrink-0">
          <div className="flex items-center justify-between">
            {steps.map((s, idx) => (
              <div key={s.step} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm transition-colors ${currentStep >= s.step ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                    {currentStep > s.step ? <CheckCircle2 className="w-5 h-5" /> : <s.icon className="w-5 h-5" />}
                  </div>
                  <span className={`text-xs mt-1.5 ${currentStep === s.step ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {s.label}
                  </span>
                </div>
                {idx < steps.length - 1 && (
                  <div className={`h-0.5 flex-1 -mt-6 transition-colors ${currentStep > s.step ? 'bg-primary' : 'bg-border'}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Form content */}
        <div className="p-5 flex-1 overflow-y-auto">
          {currentStep === 1 && <Step1CompanyInfo data={formData} onChange={updateField} />}
          {currentStep === 2 && <Step2LegalDocs data={formData} onChange={updateField} />}
          {currentStep === 3 && <Step3HSSEProfile data={formData} onChange={updateField} />}
          {currentStep === 4 && <Step4Personnel data={formData} onChange={updateField} />}
          {currentStep === 5 && <Step5Review data={formData} />}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-border flex items-center justify-between flex-shrink-0">
          <div className="text-xs text-muted-foreground">
            Bước {currentStep} / {steps.length}
          </div>
          <div className="flex gap-2">
            {currentStep > 1 && (
              <Button variant="outline" onClick={() => setCurrentStep((currentStep - 1) as FormStep)} className="gap-1.5">
                <ChevronLeft className="w-4 h-4" />Quay lại
              </Button>
            )}
            {currentStep < 5 && (
              <Button onClick={() => setCurrentStep((currentStep + 1) as FormStep)} disabled={!canProceed()} className="gap-1.5">
                Tiếp theo<ChevronRight className="w-4 h-4" />
              </Button>
            )}
            {currentStep === 5 && (
              <Button onClick={handleSubmit} className="gap-1.5 bg-green-600 hover:bg-green-700">
                <Save className="w-4 h-4" />Nộp hồ sơ
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
