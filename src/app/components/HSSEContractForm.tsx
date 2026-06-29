// ─── HSSE Contract Form ──────────────────────────────────────────────────────────────
import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  X, FileText, Save, Plus, Trash2, CheckCircle2,
} from 'lucide-react';
import {
  HSSEContract,
  ContractType,
  PaymentMethod,
  Priority,
  ScopeArea,
  Payment,
  CONTRACT_TYPE_LABELS,
  PAYMENT_METHOD_LABELS,
  PRIORITY_LABELS,
  SCOPE_LABELS,
  generateContractCode,
  generatePaymentId,
} from './HSSEContractTypes';

interface HSSEContractFormProps {
  contract?: HSSEContract | null;
  onSave: (contract: Omit<HSSEContract, 'id' | 'code' | 'daysLeft' | 'historyLog' | 'createdAt'>) => void;
  onClose: () => void;
}

const initialForm: Omit<HSSEContract, 'id' | 'code' | 'daysLeft' | 'historyLog' | 'createdAt'> = {
  name: '',
  type: 'moitruong',
  contractNumber: '',
  contractor: '',
  contractorContact: '',
  contractorPhone: '',
  contractorEmail: '',
  signDate: '',
  startDate: '',
  endDate: '',
  value: undefined,
  paymentMethod: 'chuyen_khoan',
  status: '',
  scope: [],
  description: '',
  scopeOfWork: '',
  deliveryDate: '',
  warranty: '',
  priority: 'trung_binh',
  paidAmount: 0,
  paymentHistory: [],
  isOriginalDocReceived: false,
  originalDocLocation: '',
  contractTerms: '',
  attachments: [],
};

export function HSSEContractForm({ contract, onSave, onClose }: HSSEContractFormProps) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [newPayment, setNewPayment] = useState<Partial<Payment>>({
    date: new Date().toISOString().split('T')[0],
    amount: 0,
    method: 'chuyen_khoan',
  });

  useEffect(() => {
    if (contract) {
      setForm({
        name: contract.name,
        type: contract.type,
        contractNumber: contract.contractNumber || '',
        contractor: contract.contractor,
        contractorContact: contract.contractorContact || '',
        contractorPhone: contract.contractorPhone || '',
        contractorEmail: contract.contractorEmail || '',
        signDate: contract.signDate || '',
        startDate: contract.startDate || '',
        endDate: contract.endDate,
        value: contract.value,
        paymentMethod: contract.paymentMethod || 'chuyen_khoan',
        status: contract.status || '',
        scope: contract.scope,
        description: contract.description || '',
        scopeOfWork: contract.scopeOfWork || '',
        deliveryDate: contract.deliveryDate || '',
        warranty: contract.warranty || '',
        priority: contract.priority,
        paidAmount: contract.paidAmount || 0,
        paymentHistory: contract.paymentHistory || [],
        isOriginalDocReceived: contract.isOriginalDocReceived || false,
        originalDocLocation: contract.originalDocLocation || '',
        contractTerms: contract.contractTerms || '',
        attachments: contract.attachments || [],
      });
    }
  }, [contract]);

  const handleChange = (field: keyof typeof form, value: string | number | ScopeArea[] | undefined) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleScopeToggle = (scope: ScopeArea) => {
    setForm(prev => ({
      ...prev,
      scope: prev.scope.includes(scope)
        ? prev.scope.filter(s => s !== scope)
        : [...prev.scope, scope],
    }));
  };

  const handleAddPayment = () => {
    if (!newPayment.amount || !newPayment.date) return;
    const payment: Payment = {
      id: generatePaymentId(),
      date: newPayment.date || '',
      amount: newPayment.amount || 0,
      method: newPayment.method || 'chuyen_khoan',
      invoiceNumber: newPayment.invoiceNumber,
      notes: newPayment.notes,
    };
    const updatedPayments = [...(form.paymentHistory || []), payment];
    const totalPaid = updatedPayments.reduce((sum, p) => sum + p.amount, 0);
    setForm(prev => ({
      ...prev,
      paymentHistory: updatedPayments,
      paidAmount: totalPaid,
    }));
    setNewPayment({
      date: new Date().toISOString().split('T')[0],
      amount: 0,
      method: 'chuyen_khoan',
    });
    setShowPaymentModal(false);
  };

  const handleRemovePayment = (paymentId: string) => {
    const updatedPayments = (form.paymentHistory || []).filter(p => p.id !== paymentId);
    const totalPaid = updatedPayments.reduce((sum, p) => sum + p.amount, 0);
    setForm(prev => ({
      ...prev,
      paymentHistory: updatedPayments,
      paidAmount: totalPaid,
    }));
  };

  const handleManualPaidAmountChange = (value: number) => {
    setForm(prev => ({ ...prev, paidAmount: value }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = 'Tên hợp đồng là bắt buộc';
    if (!form.contractor.trim()) newErrors.contractor = 'Nhà thầu là bắt buộc';
    if (!form.endDate) newErrors.endDate = 'Ngày kết thúc là bắt buộc';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSave(form);
    }
  };

  const isEditing = !!contract;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">
                {isEditing ? 'Chỉnh sửa Hợp đồng' : 'Thêm Hợp đồng mới'}
              </h2>
              {isEditing && (
                <p className="text-xs text-muted-foreground font-mono">{contract.code}</p>
              )}
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 gap-6">
            {/* Column 1 - Contract Info */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide border-b pb-2">
                Thông tin Hợp đồng
              </h3>

              {/* Mã hợp đồng (readonly when editing) */}
              {isEditing ? (
                <div className="space-y-1">
                  <Label htmlFor="code">Mã Hợp đồng</Label>
                  <Input id="code" value={contract.code} disabled className="bg-muted" />
                </div>
              ) : (
                <div className="space-y-1">
                  <Label>Mã Hợp đồng</Label>
                  <Input value={generateContractCode([])} disabled className="bg-muted" />
                  <p className="text-xs text-muted-foreground">Mã sẽ được tự động tạo</p>
                </div>
              )}

              {/* Tên hợp đồng */}
              <div className="space-y-1">
                <Label htmlFor="name">Tên Hợp đồng <span className="text-red-500">*</span></Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={e => handleChange('name', e.target.value)}
                  placeholder="VD: Hợp đồng thu gom chất thải nguy hại"
                />
                {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
              </div>

              {/* Loại hợp đồng */}
              <div className="space-y-1">
                <Label htmlFor="type">Loại Hợp đồng</Label>
                <select
                  id="type"
                  value={form.type}
                  onChange={e => handleChange('type', e.target.value as ContractType)}
                  className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {Object.entries(CONTRACT_TYPE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>

              {/* Số hợp đồng */}
              <div className="space-y-1">
                <Label htmlFor="contractNumber">Số Hợp đồng</Label>
                <Input
                  id="contractNumber"
                  value={form.contractNumber}
                  onChange={e => handleChange('contractNumber', e.target.value)}
                  placeholder="VD: MT/2025/001"
                />
              </div>

              {/* Ngày ký & bắt đầu */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="signDate">Ngày ký</Label>
                  <Input
                    id="signDate"
                    type="date"
                    value={form.signDate}
                    onChange={e => handleChange('signDate', e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="startDate">Ngày bắt đầu</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={form.startDate}
                    onChange={e => handleChange('startDate', e.target.value)}
                  />
                </div>
              </div>

              {/* Ngày kết thúc */}
              <div className="space-y-1">
                <Label htmlFor="endDate">Ngày kết thúc <span className="text-red-500">*</span></Label>
                <Input
                  id="endDate"
                  type="date"
                  value={form.endDate}
                  onChange={e => handleChange('endDate', e.target.value)}
                />
                {errors.endDate && <p className="text-xs text-red-500">{errors.endDate}</p>}
              </div>

              {/* Giá trị hợp đồng */}
              <div className="space-y-1">
                <Label htmlFor="value">Giá trị (VNĐ)</Label>
                <Input
                  id="value"
                  type="number"
                  value={form.value || ''}
                  onChange={e => handleChange('value', e.target.value ? parseInt(e.target.value) : undefined)}
                  placeholder="VD: 120000000"
                />
              </div>

              {/* Phương thức thanh toán */}
              <div className="space-y-1">
                <Label htmlFor="paymentMethod">Phương thức thanh toán</Label>
                <select
                  id="paymentMethod"
                  value={form.paymentMethod}
                  onChange={e => handleChange('paymentMethod', e.target.value as PaymentMethod)}
                  className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {Object.entries(PAYMENT_METHOD_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>

              {/* Mức ưu tiên */}
              <div className="space-y-1">
                <Label htmlFor="priority">Mức ưu tiên</Label>
                <select
                  id="priority"
                  value={form.priority}
                  onChange={e => handleChange('priority', e.target.value as Priority)}
                  className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {Object.entries(PRIORITY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>

              {/* Ngày nghiệm thu & Bảo hành */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="deliveryDate">Ngày nghiệm thu</Label>
                  <Input
                    id="deliveryDate"
                    type="date"
                    value={form.deliveryDate}
                    onChange={e => handleChange('deliveryDate', e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="warranty">Bảo hành</Label>
                  <Input
                    id="warranty"
                    value={form.warranty}
                    onChange={e => handleChange('warranty', e.target.value)}
                    placeholder="VD: 12 tháng"
                  />
                </div>
              </div>
            </div>

            {/* Column 2 - Contractor & Description */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide border-b pb-2">
                Thông tin Nhà thầu
              </h3>

              {/* Nhà thầu */}
              <div className="space-y-1">
                <Label htmlFor="contractor">Nhà thầu/Công ty <span className="text-red-500">*</span></Label>
                <Input
                  id="contractor"
                  value={form.contractor}
                  onChange={e => handleChange('contractor', e.target.value)}
                  placeholder="VD: Công ty TNHH MTV Môi trường Xanh"
                />
                {errors.contractor && <p className="text-xs text-red-500">{errors.contractor}</p>}
              </div>

              {/* Người liên hệ */}
              <div className="space-y-1">
                <Label htmlFor="contractorContact">Người liên hệ</Label>
                <Input
                  id="contractorContact"
                  value={form.contractorContact}
                  onChange={e => handleChange('contractorContact', e.target.value)}
                  placeholder="VD: Nguyễn Văn Xanh"
                />
              </div>

              {/* Điện thoại & Email */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="contractorPhone">Điện thoại</Label>
                  <Input
                    id="contractorPhone"
                    value={form.contractorPhone}
                    onChange={e => handleChange('contractorPhone', e.target.value)}
                    placeholder="VD: 0901234567"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="contractorEmail">Email</Label>
                  <Input
                    id="contractorEmail"
                    type="email"
                    value={form.contractorEmail}
                    onChange={e => handleChange('contractorEmail', e.target.value)}
                    placeholder="VD: xanh@moitruong.vn"
                  />
                </div>
              </div>

              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide border-b pb-2 pt-4">
                Phạm vi & Mô tả
              </h3>

              {/* Phạm vi áp dụng */}
              <div className="space-y-2">
                <Label>Phạm vi áp dụng</Label>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(SCOPE_LABELS) as ScopeArea[]).map(scope => (
                    <button
                      key={scope}
                      type="button"
                      onClick={() => handleScopeToggle(scope)}
                      className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                        form.scope.includes(scope)
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-background text-muted-foreground border-border hover:border-primary'
                      }`}
                    >
                      {SCOPE_LABELS[scope]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mô tả */}
              <div className="space-y-1">
                <Label htmlFor="description">Mô tả</Label>
                <textarea
                  id="description"
                  value={form.description}
                  onChange={e => handleChange('description', e.target.value)}
                  placeholder="Mô tả chi tiết về hợp đồng..."
                  className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary min-h-[80px] resize-y"
                />
              </div>

              {/* Phạm vi công việc */}
              <div className="space-y-1">
                <Label htmlFor="scopeOfWork">Phạm vi công việc</Label>
                <textarea
                  id="scopeOfWork"
                  value={form.scopeOfWork}
                  onChange={e => handleChange('scopeOfWork', e.target.value)}
                  placeholder="Chi tiết các công việc cần thực hiện..."
                  className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary min-h-[80px] resize-y"
                />
              </div>

              {/* Bản cứng */}
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide border-b pb-2 pt-4">
                Bản cứng & Tài liệu
              </h3>

              {/* Checkbox đã nhận bản cứng */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isOriginalDocReceived"
                  checked={form.isOriginalDocReceived || false}
                  onChange={e => handleChange('isOriginalDocReceived', e.target.checked)}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                />
                <Label htmlFor="isOriginalDocReceived" className="cursor-pointer">
                  Đã nhận bản cứng hợp đồng
                </Label>
                {form.isOriginalDocReceived && (
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                )}
              </div>

              {/* Nơi lưu bản cứng */}
              <div className="space-y-1">
                <Label htmlFor="originalDocLocation">Nơi lưu bản cứng</Label>
                <Input
                  id="originalDocLocation"
                  value={form.originalDocLocation}
                  onChange={e => handleChange('originalDocLocation', e.target.value)}
                  placeholder="VD: Tủ hồ sơ phòng HSSE - Ngăn 3"
                  disabled={!form.isOriginalDocReceived}
                />
              </div>

              {/* Điều khoản hợp đồng */}
              <div className="space-y-1">
                <Label htmlFor="contractTerms">Điều khoản hợp đồng</Label>
                <textarea
                  id="contractTerms"
                  value={form.contractTerms}
                  onChange={e => handleChange('contractTerms', e.target.value)}
                  placeholder="Các điều khoản quan trọng: thanh toán, chế tài, bảo hành..."
                  className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary min-h-[100px] resize-y"
                />
              </div>
            </div>
          </div>

          {/* Thanh toán section */}
          <div className="mt-6 border-t pt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                Thông tin Thanh toán
              </h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowPaymentModal(true)}
                className="gap-1"
              >
                <Plus className="w-4 h-4" />
                Thêm đợt thanh toán
              </Button>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-xs text-blue-600 uppercase tracking-wide">Giá trị HĐ</p>
                <p className="text-lg font-bold text-blue-700">
                  {form.value ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', minimumFractionDigits: 0 }).format(form.value) : '—'}
                </p>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-xs text-green-600 uppercase tracking-wide">Đã thanh toán</p>
                <p className="text-lg font-bold text-green-700">
                  {form.paidAmount ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', minimumFractionDigits: 0 }).format(form.paidAmount) : '0 đ'}
                </p>
              </div>
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <p className="text-xs text-orange-600 uppercase tracking-wide">Còn lại</p>
                <p className="text-lg font-bold text-orange-700">
                  {form.value && form.paidAmount
                    ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', minimumFractionDigits: 0 }).format(Math.max(0, form.value - form.paidAmount))
                    : form.value ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', minimumFractionDigits: 0 }).format(form.value) : '—'}
                </p>
              </div>
            </div>

            {/* Progress bar */}
            {form.value && (
              <div className="mb-4">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Tiến độ thanh toán</span>
                  <span className="font-medium">
                    {form.value && form.paidAmount ? Math.round((form.paidAmount / form.value) * 100) : 0}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className="bg-green-500 h-2.5 rounded-full transition-all duration-300"
                    style={{ width: `${form.value && form.paidAmount ? Math.min(100, Math.round((form.paidAmount / form.value) * 100)) : 0}%` }}
                  />
                </div>
              </div>
            )}

            {/* Payment history table */}
            {form.paymentHistory && form.paymentHistory.length > 0 ? (
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-2 text-left font-medium">Ngày</th>
                      <th className="px-4 py-2 text-left font-medium">Số HĐ</th>
                      <th className="px-4 py-2 text-right font-medium">Số tiền</th>
                      <th className="px-4 py-2 text-left font-medium">Phương thức</th>
                      <th className="px-4 py-2 text-left font-medium">Ghi chú</th>
                      <th className="px-4 py-2 text-center w-12"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {form.paymentHistory.map((payment, idx) => (
                      <tr key={payment.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-muted/20'}>
                        <td className="px-4 py-2">{payment.date}</td>
                        <td className="px-4 py-2 font-mono text-xs">{payment.invoiceNumber || '—'}</td>
                        <td className="px-4 py-2 text-right font-medium text-green-600">
                          {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', minimumFractionDigits: 0 }).format(payment.amount)}
                        </td>
                        <td className="px-4 py-2">
                          {PAYMENT_METHOD_LABELS[payment.method]}
                        </td>
                        <td className="px-4 py-2 text-muted-foreground">{payment.notes || '—'}</td>
                        <td className="px-4 py-2 text-center">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemovePayment(payment.id)}
                            className="w-8 h-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground border rounded-lg bg-muted/10">
                <p className="text-sm">Chưa có thông tin thanh toán</p>
                <p className="text-xs mt-1">Click "Thêm đợt thanh toán" để ghi nhận</p>
              </div>
            )}
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 p-4 border-t bg-muted/30">
          <Button variant="outline" type="button" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" onClick={handleSubmit} className="gap-2">
            <Save className="w-4 h-4" />
            {isEditing ? 'Cập nhật' : 'Lưu mới'}
          </Button>
        </div>

        {/* Payment Modal */}
        {showPaymentModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
            <Card className="w-full max-w-md">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="font-semibold">Thêm đợt thanh toán</h3>
                <Button variant="ghost" size="icon" onClick={() => setShowPaymentModal(false)}>
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <div className="p-4 space-y-4">
                <div className="space-y-1">
                  <Label htmlFor="paymentDate">Ngày thanh toán <span className="text-red-500">*</span></Label>
                  <Input
                    id="paymentDate"
                    type="date"
                    value={newPayment.date}
                    onChange={e => setNewPayment(prev => ({ ...prev, date: e.target.value }))}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="paymentAmount">Số tiền (VNĐ) <span className="text-red-500">*</span></Label>
                  <Input
                    id="paymentAmount"
                    type="number"
                    value={newPayment.amount || ''}
                    onChange={e => setNewPayment(prev => ({ ...prev, amount: parseInt(e.target.value) || 0 }))}
                    placeholder="VD: 36000000"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="paymentMethodModal">Phương thức</Label>
                  <select
                    id="paymentMethodModal"
                    value={newPayment.method}
                    onChange={e => setNewPayment(prev => ({ ...prev, method: e.target.value as PaymentMethod }))}
                    className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    {Object.entries(PAYMENT_METHOD_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="invoiceNumber">Số hóa đơn</Label>
                  <Input
                    id="invoiceNumber"
                    value={newPayment.invoiceNumber || ''}
                    onChange={e => setNewPayment(prev => ({ ...prev, invoiceNumber: e.target.value }))}
                    placeholder="VD: HD001-TT1"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="paymentNotes">Ghi chú</Label>
                  <textarea
                    id="paymentNotes"
                    value={newPayment.notes || ''}
                    onChange={e => setNewPayment(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="VD: Thanh toán đợt 1 - 30% giá trị HĐ"
                    className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary min-h-[60px] resize-y"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 p-4 border-t bg-muted/30">
                <Button variant="outline" onClick={() => setShowPaymentModal(false)}>
                  Hủy
                </Button>
                <Button onClick={handleAddPayment} className="gap-1">
                  <Plus className="w-4 h-4" />
                  Thêm
                </Button>
              </div>
            </Card>
          </div>
        )}
      </Card>
    </div>
  );
}
