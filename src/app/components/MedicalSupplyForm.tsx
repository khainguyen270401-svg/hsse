// ─── Medical Supply Form (Create/Edit) ────────────────────────────────────────
import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  X, Package, Save, Plus, Trash2,
} from 'lucide-react';
import {
  MedicalSupply,
  SUPPLY_CATEGORY_LABELS,
  type SupplyCategory,
} from './MedicalSupplyTypes';

interface MedicalSupplyFormProps {
  supply?: MedicalSupply | null;
  onSave: (supply: MedicalSupply) => void;
  onClose: () => void;
}

export function MedicalSupplyForm({ supply, onSave, onClose }: MedicalSupplyFormProps) {
  const isEditing = !!supply;
  
  const [formData, setFormData] = useState({
    id: supply?.id || '',
    code: supply?.code || '',
    name: supply?.name || '',
    category: supply?.category || 'medicine' as SupplyCategory,
    unit: supply?.unit || '',
    quantity: supply?.quantity ?? 0,
    minStock: supply?.minStock ?? 10,
    maxStock: supply?.maxStock ?? 100,
    unitPrice: supply?.unitPrice ?? 0,
    expiryDate: supply?.expiryDate || '',
    supplier: supply?.supplier || '',
    location: supply?.location || '',
    notes: supply?.notes || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Tên vật tư là bắt buộc';
    if (!formData.code.trim()) newErrors.code = 'Mã vật tư là bắt buộc';
    if (!formData.unit.trim()) newErrors.unit = 'Đơn vị tính là bắt buộc';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    
    const newSupply: MedicalSupply = {
      ...formData,
      lastUpdated: new Date().toISOString().split('T')[0],
    };
    onSave(newSupply);
  };

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b bg-muted/30 flex items-center justify-between">
          <h2 className="font-semibold text-lg flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" />
            {isEditing ? 'Sửa Vật tư Y tế' : 'Thêm Vật tư Y tế mới'}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {/* Mã vật tư */}
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Mã vật tư <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.code}
                  onChange={e => updateField('code', e.target.value)}
                  placeholder="VD: VT-001"
                  className={errors.code ? 'border-red-500' : ''}
                />
                {errors.code && <p className="text-xs text-red-500 mt-1">{errors.code}</p>}
              </div>

              {/* Loại vật tư */}
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Loại vật tư
                </label>
                <select
                  className="w-full p-2 border rounded-md text-sm bg-background"
                  value={formData.category}
                  onChange={e => updateField('category', e.target.value)}
                >
                  {Object.entries(SUPPLY_CATEGORY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>

              {/* Tên vật tư */}
              <div className="col-span-2">
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Tên vật tư <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.name}
                  onChange={e => updateField('name', e.target.value)}
                  placeholder="VD: Băng keo y tế 5cm"
                  className={errors.name ? 'border-red-500' : ''}
                />
                {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
              </div>

              {/* Đơn vị tính */}
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Đơn vị tính <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.unit}
                  onChange={e => updateField('unit', e.target.value)}
                  placeholder="VD: Cái, Hộp, Chai"
                  className={errors.unit ? 'border-red-500' : ''}
                />
                {errors.unit && <p className="text-xs text-red-500 mt-1">{errors.unit}</p>}
              </div>

              {/* Đơn giá */}
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Đơn giá (VND)
                </label>
                <Input
                  type="number"
                  value={formData.unitPrice}
                  onChange={e => updateField('unitPrice', Number(e.target.value))}
                  placeholder="0"
                  min={0}
                />
              </div>

              {/* Số lượng */}
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Số lượng hiện tại
                </label>
                <Input
                  type="number"
                  value={formData.quantity}
                  onChange={e => updateField('quantity', Number(e.target.value))}
                  min={0}
                />
              </div>

              {/* Tồn kho tối thiểu */}
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Tồn kho tối thiểu
                </label>
                <Input
                  type="number"
                  value={formData.minStock}
                  onChange={e => updateField('minStock', Number(e.target.value))}
                  min={0}
                />
              </div>

              {/* Tồn kho tối đa */}
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Tồn kho tối đa
                </label>
                <Input
                  type="number"
                  value={formData.maxStock}
                  onChange={e => updateField('maxStock', Number(e.target.value))}
                  min={0}
                />
              </div>

              {/* Nhà cung cấp */}
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Nhà cung cấp
                </label>
                <Input
                  value={formData.supplier}
                  onChange={e => updateField('supplier', e.target.value)}
                  placeholder="VD: Công ty TNHH Dược phẩm ABC"
                />
              </div>

              {/* Hạn sử dụng */}
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Hạn sử dụng
                </label>
                <Input
                  type="date"
                  value={formData.expiryDate}
                  onChange={e => updateField('expiryDate', e.target.value)}
                />
              </div>

              {/* Vị trí lưu trữ */}
              <div className="col-span-2">
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Vị trí lưu trữ
                </label>
                <Input
                  value={formData.location}
                  onChange={e => updateField('location', e.target.value)}
                  placeholder="VD: Tủ thuốc A - Tầng 1"
                />
              </div>

              {/* Ghi chú */}
              <div className="col-span-2">
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Ghi chú
                </label>
                <textarea
                  className="w-full p-2 border rounded-md text-sm bg-background"
                  rows={3}
                  value={formData.notes}
                  onChange={e => updateField('notes', e.target.value)}
                  placeholder="Ghi chú bổ sung..."
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t bg-muted/30 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit">
              <Save className="w-4 h-4 mr-1" />
              {isEditing ? 'Lưu thay đổi' : 'Thêm mới'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
