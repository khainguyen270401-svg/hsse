// PCCC Device Form - Form thêm mới thiết bị PCCC

import { useState } from 'react';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Card } from './ui/card';
import {
  PCCCDevice,
  PCCCDeviceType,
  DEVICE_TYPE_LABELS,
} from './PCCCTypes';

interface PCCCDeviceFormProps {
  onSubmit: (data: PCCCDevice) => void;
  onClose: () => void;
}

export function PCCCDeviceForm({ onSubmit, onClose }: PCCCDeviceFormProps) {
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    type: 'extinguisher_co2' as PCCCDeviceType,
    model: '',
    manufacturer: '',
    serialNumber: '',
    building: '',
    floor: '',
    area: '',
    installDate: new Date().toISOString().split('T')[0],
    capacity: '',
    pressure: '',
  });

  const deviceTypes: { value: PCCCDeviceType; label: string }[] = [
    { value: 'extinguisher_co2', label: DEVICE_TYPE_LABELS.extinguisher_co2 },
    { value: 'extinguisher_powder', label: DEVICE_TYPE_LABELS.extinguisher_powder },
    { value: 'extinguisher_foam', label: DEVICE_TYPE_LABELS.extinguisher_foam },
    { value: 'extinguisher_water', label: DEVICE_TYPE_LABELS.extinguisher_water },
    { value: 'sprinkler', label: DEVICE_TYPE_LABELS.sprinkler },
    { value: 'fire_pump', label: DEVICE_TYPE_LABELS.fire_pump },
    { value: 'fire_valve', label: DEVICE_TYPE_LABELS.fire_valve },
    { value: 'hose_reel', label: DEVICE_TYPE_LABELS.hose_reel },
    { value: 'smoke_detector', label: DEVICE_TYPE_LABELS.smoke_detector },
    { value: 'heat_detector', label: DEVICE_TYPE_LABELS.heat_detector },
    { value: 'fire_alarm_panel', label: DEVICE_TYPE_LABELS.fire_alarm_panel },
    { value: 'exit_light', label: DEVICE_TYPE_LABELS.exit_light },
    { value: 'emergency_light', label: DEVICE_TYPE_LABELS.emergency_light },
  ];

  // Calculate default expiry date (3 years from install)
  const calculateExpiryDate = (installDate: string) => {
    if (!installDate) return '';
    const date = new Date(installDate);
    date.setFullYear(date.getFullYear() + 3);
    return date.toISOString().split('T')[0];
  };

  const calculateNextMaintenance = (installDate: string) => {
    if (!installDate) return '';
    const date = new Date(installDate);
    date.setFullYear(date.getFullYear() + 1);
    return date.toISOString().split('T')[0];
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newDevice: PCCCDevice = {
      id: `dev-${Date.now()}`,
      code: formData.code || `PCCC-${Date.now()}`,
      name: formData.name,
      type: formData.type,
      model: formData.model,
      manufacturer: formData.manufacturer,
      serialNumber: formData.serialNumber,
      location: {
        building: formData.building,
        floor: formData.floor,
        area: formData.area,
      },
      installDate: formData.installDate,
      expiryDate: calculateExpiryDate(formData.installDate),
      lastMaintenanceDate: formData.installDate,
      nextMaintenanceDate: calculateNextMaintenance(formData.installDate),
      status: 'operational',
      capacity: formData.capacity ? parseFloat(formData.capacity) : undefined,
      pressure: formData.pressure ? parseFloat(formData.pressure) : undefined,
    };

    onSubmit(newDevice);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-card z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-green-100 text-green-600">
              <span className="text-xl">🛡️</span>
            </div>
            <div>
              <h3 className="font-semibold">Thêm thiết bị PCCC</h3>
              <p className="text-xs text-muted-foreground">Đăng ký thiết bị phòng cháy chữa cháy mới</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            ×
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {/* Basic Info */}
          <Card className="p-4">
            <Label className="font-medium mb-4 text-sm">Thông tin cơ bản</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="code">Mã thiết bị *</Label>
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="VD: PCCC-EX-CO2-001"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Loại thiết bị *</Label>
                <select
                  id="type"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as PCCCDeviceType })}
                  className="w-full px-3 py-2 border border-border rounded-md bg-background"
                  required
                >
                  {deviceTypes.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 col-span-2">
                <Label htmlFor="name">Tên thiết bị *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="VD: Bình chữa cháy CO2 - Tầng 1"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="manufacturer">Hãng sản xuất</Label>
                <Input
                  id="manufacturer"
                  value={formData.manufacturer}
                  onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                  placeholder="VD: Tyco, Honeywell"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="model">Model</Label>
                <Input
                  id="model"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  placeholder="VD: ABC 5kg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="serialNumber">Số serial</Label>
                <Input
                  id="serialNumber"
                  value={formData.serialNumber}
                  onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                  placeholder="VD: TC-2024-001"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="installDate">Ngày lắp đặt *</Label>
                <Input
                  id="installDate"
                  type="date"
                  value={formData.installDate}
                  onChange={(e) => setFormData({ ...formData, installDate: e.target.value })}
                  required
                />
              </div>
            </div>
          </Card>

          {/* Capacity & Pressure (for extinguishers) */}
          {(formData.type.includes('extinguisher') || formData.type === 'sprinkler' || formData.type === 'fire_pump') && (
            <Card className="p-4">
              <Label className="font-medium mb-4 text-sm">Thông số kỹ thuật</Label>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="capacity">
                    {formData.type.includes('extinguisher') ? 'Dung tích (kg/L)' : 'Công suất'}
                  </Label>
                  <Input
                    id="capacity"
                    type="number"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                    placeholder={formData.type.includes('extinguisher') ? 'VD: 5' : 'VD: 100'}
                  />
                </div>

                {(formData.type === 'extinguisher_co2' || formData.type === 'extinguisher_powder' || formData.type === 'fire_pump') && (
                  <div className="space-y-2">
                    <Label htmlFor="pressure">Áp suất (PSI)</Label>
                    <Input
                      id="pressure"
                      type="number"
                      value={formData.pressure}
                      onChange={(e) => setFormData({ ...formData, pressure: e.target.value })}
                      placeholder="VD: 150"
                    />
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Location */}
          <Card className="p-4">
              <Label className="font-medium mb-4 text-sm">Vị trí lắp đặt</Label>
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
                  placeholder="VD: Khu vực hành lang"
                />
              </div>
            </div>
          </Card>

          {/* Schedule Info */}
          <Card className="p-4 bg-blue-50 border-blue-200">
            <h4 className="font-medium mb-2 text-sm text-blue-800">Lịch tự động</h4>
            <p className="text-xs text-blue-600 mb-3">
              Hệ thống sẽ tự động tính toán ngày hết hạn và bảo trì tiếp theo:
            </p>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-blue-700">Ngày hết hạn: </span>
                <span className="font-medium">{calculateExpiryDate(formData.installDate) || '—'}</span>
                <span className="text-blue-600 text-xs"> (3 năm)</span>
              </div>
              <div>
                <span className="text-blue-700">Bảo trì tiếp: </span>
                <span className="font-medium">{calculateNextMaintenance(formData.installDate) || '—'}</span>
                <span className="text-blue-600 text-xs"> (1 năm)</span>
              </div>
            </div>
          </Card>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700">
              Thêm thiết bị
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
