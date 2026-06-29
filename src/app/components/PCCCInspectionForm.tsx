// PCCC Inspection Form - Form lên lịch kiểm tra PCCC

import { useState } from 'react';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Card } from './ui/card';
import {
  PCCCInspection,
  PCCCInspectionType,
  INSPECTION_TYPE_LABELS,
} from './PCCCTypes';

interface PCCCInspectionFormProps {
  onSubmit: (data: PCCCInspection) => void;
  onClose: () => void;
}

export function PCCCInspectionForm({ onSubmit, onClose }: PCCCInspectionFormProps) {
  const [formData, setFormData] = useState({
    type: 'scheduled' as PCCCInspectionType,
    scheduledDate: '',
    inspectorName: '',
    inspectorCertificate: '',
    building: '',
    floor: '',
    area: '',
    notes: '',
  });

  const inspectionTypes: { value: PCCCInspectionType; label: string }[] = [
    { value: 'scheduled', label: INSPECTION_TYPE_LABELS.scheduled },
    { value: 'surprise', label: INSPECTION_TYPE_LABELS.surprise },
    { value: 'post_incident', label: INSPECTION_TYPE_LABELS.post_incident },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newInspection: PCCCInspection = {
      id: `insp-${Date.now()}`,
      code: `KT-PCCC-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
      type: formData.type,
      scheduledDate: formData.scheduledDate,
      inspector: {
        id: `emp-${Date.now()}`,
        name: formData.inspectorName,
        certificate: formData.inspectorCertificate || undefined,
      },
      location: {
        building: formData.building,
        floor: formData.floor,
        area: formData.area,
      },
      status: 'scheduled',
      violations: 0,
      devicesChecked: 0,
      notes: formData.notes || undefined,
    };

    onSubmit(newInspection);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-card z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-100 text-blue-600">
              <span className="text-xl">📅</span>
            </div>
            <div>
              <h3 className="font-semibold">Lên lịch kiểm tra PCCC</h3>
              <p className="text-xs text-muted-foreground">Tạo phiên kiểm tra phòng cháy chữa cháy</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            ×
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {/* Inspection Type & Date */}
          <Card className="p-4">
            <Label className="font-medium mb-4 text-sm">Loại & Thời gian</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Loại kiểm tra *</Label>
                <select
                  id="type"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as PCCCInspectionType })}
                  className="w-full px-3 py-2 border border-border rounded-md bg-background"
                  required
                >
                  {inspectionTypes.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="scheduledDate">Ngày kiểm tra *</Label>
                <Input
                  id="scheduledDate"
                  type="date"
                  value={formData.scheduledDate}
                  onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                  required
                />
              </div>
            </div>
          </Card>

          {/* Inspector Info */}
          <Card className="p-4">
            <Label className="font-medium mb-4 text-sm">Người kiểm tra</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="inspectorName">Họ tên người kiểm tra *</Label>
                <Input
                  id="inspectorName"
                  value={formData.inspectorName}
                  onChange={(e) => setFormData({ ...formData, inspectorName: e.target.value })}
                  placeholder="VD: Nguyễn Văn An"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="inspectorCertificate">Số chứng chỉ PCCC</Label>
                <Input
                  id="inspectorCertificate"
                  value={formData.inspectorCertificate}
                  onChange={(e) => setFormData({ ...formData, inspectorCertificate: e.target.value })}
                  placeholder="VD: PCCC-2024-156"
                />
              </div>
            </div>
          </Card>

          {/* Location */}
          <Card className="p-4">
            <Label className="font-medium mb-4 text-sm">Khu vực kiểm tra</Label>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="building">Tòa nhà *</Label>
                <Input
                  id="building"
                  value={formData.building}
                  onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                  placeholder="VD: Nhà máy A"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="floor">Tầng</Label>
                <Input
                  id="floor"
                  value={formData.floor}
                  onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                  placeholder="VD: Tầng 1"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="area">Khu vực</Label>
                <Input
                  id="area"
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  placeholder="VD: Toàn bộ"
                />
              </div>
            </div>
          </Card>

          {/* Notes */}
          <Card className="p-4">
            <Label className="font-medium mb-4 text-sm">Ghi chú</Label>
            <div className="space-y-2">
              <Label htmlFor="notes">Nội dung kiểm tra</Label>
              <Input
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="VD: Kiểm tra định kỳ hàng tháng..."
              />
            </div>
          </Card>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700">
              Lên lịch kiểm tra
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
