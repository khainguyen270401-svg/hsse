// PCCC Incident Form - Form thêm mới sự cố PCCC

import { useState } from 'react';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { Card } from './ui/card';
import {
  PCCCIncident,
  PCCCIncidentType,
  PCCCIncidentSeverity,
  INCIDENT_TYPE_LABELS,
  INCIDENT_SEVERITY_LABELS,
} from './PCCCTypes';

interface PCCCIncidentFormProps {
  onSubmit: (data: PCCCIncident) => void;
  onClose: () => void;
}

export function PCCCIncidentForm({ onSubmit, onClose }: PCCCIncidentFormProps) {
  const [formData, setFormData] = useState({
    incidentDate: new Date().toISOString().split('T')[0],
    incidentTime: new Date().toTimeString().slice(0, 5),
    type: 'alarm_trigger' as PCCCIncidentType,
    severity: 'minor' as PCCCIncidentSeverity,
    cause: '',
    deaths: 0,
    injuries: 0,
    propertyDescription: '',
    propertyCost: 0,
    building: '',
    floor: '',
    area: '',
  });

  const incidentTypes: { value: PCCCIncidentType; label: string }[] = [
    { value: 'fire', label: INCIDENT_TYPE_LABELS.fire },
    { value: 'smoke', label: INCIDENT_TYPE_LABELS.smoke },
    { value: 'alarm_trigger', label: INCIDENT_TYPE_LABELS.alarm_trigger },
    { value: 'false_alarm', label: INCIDENT_TYPE_LABELS.false_alarm },
  ];

  const severityLevels: { value: PCCCIncidentSeverity; label: string }[] = [
    { value: 'minor', label: INCIDENT_SEVERITY_LABELS.minor },
    { value: 'moderate', label: INCIDENT_SEVERITY_LABELS.moderate },
    { value: 'major', label: INCIDENT_SEVERITY_LABELS.major },
    { value: 'catastrophic', label: INCIDENT_SEVERITY_LABELS.catastrophic },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const now = new Date();
    const newIncident: PCCCIncident = {
      id: `inc-${Date.now()}`,
      code: `PCCC-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
      incidentDate: formData.incidentDate,
      incidentTime: formData.incidentTime,
      location: {
        building: formData.building,
        floor: formData.floor,
        area: formData.area,
      },
      type: formData.type,
      severity: formData.severity,
      cause: formData.cause,
      casualties: {
        deaths: formData.deaths,
        injuries: formData.injuries,
      },
      propertyDamage: {
        description: formData.propertyDescription || 'Không có thiệt hại',
        estimatedCost: formData.propertyCost,
      },
      status: 'reported',
    };

    onSubmit(newIncident);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-card z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-orange-100 text-orange-600">
              <span className="text-xl">🔥</span>
            </div>
            <div>
              <h3 className="font-semibold">Báo cáo sự cố PCCC</h3>
              <p className="text-xs text-muted-foreground">Thêm mới sự cố phòng cháy chữa cháy</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            ×
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {/* Time & Location */}
          <Card className="p-4">
            <h4 className="font-medium mb-4 text-sm">Thời gian & Địa điểm</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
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
                  placeholder="VD: Kho B"
                />
              </div>
            </div>
          </Card>

          {/* Incident Type & Severity */}
          <Card className="p-4">
            <h4 className="font-medium mb-4 text-sm">Phân loại sự cố</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Loại sự cố *</Label>
                <select
                  id="type"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as PCCCIncidentType })}
                  className="w-full px-3 py-2 border border-border rounded-md bg-background"
                  required
                >
                  {incidentTypes.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="severity">Mức độ nghiêm trọng *</Label>
                <select
                  id="severity"
                  value={formData.severity}
                  onChange={(e) => setFormData({ ...formData, severity: e.target.value as PCCCIncidentSeverity })}
                  className="w-full px-3 py-2 border border-border rounded-md bg-background"
                  required
                >
                  {severityLevels.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Card>

          {/* Cause */}
          <Card className="p-4">
            <h4 className="font-medium mb-4 text-sm">Nguyên nhân</h4>
            <div className="space-y-2">
              <Label htmlFor="cause">Mô tả nguyên nhân *</Label>
              <Textarea
                id="cause"
                value={formData.cause}
                onChange={(e) => setFormData({ ...formData, cause: e.target.value })}
                placeholder="Mô tả nguyên nhân gây ra sự cố..."
                rows={3}
                required
              />
            </div>
          </Card>

          {/* Casualties */}
          <Card className="p-4">
            <h4 className="font-medium mb-4 text-sm">Con người</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="deaths">Số người tử vong</Label>
                <Input
                  id="deaths"
                  type="number"
                  min="0"
                  value={formData.deaths}
                  onChange={(e) => setFormData({ ...formData, deaths: parseInt(e.target.value) || 0 })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="injuries">Số người bị thương</Label>
                <Input
                  id="injuries"
                  type="number"
                  min="0"
                  value={formData.injuries}
                  onChange={(e) => setFormData({ ...formData, injuries: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>
          </Card>

          {/* Property Damage */}
          <Card className="p-4">
            <Label className="font-medium mb-4 text-sm">Thiệt hại tài sản</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="propertyDescription">Mô tả thiệt hại</Label>
                <Textarea
                  id="propertyDescription"
                  value={formData.propertyDescription}
                  onChange={(e) => setFormData({ ...formData, propertyDescription: e.target.value })}
                  placeholder="Mô tả thiệt hại (nếu có)..."
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="propertyCost">Ước tính thiệt hại (VNĐ)</Label>
                <Input
                  id="propertyCost"
                  type="number"
                  min="0"
                  value={formData.propertyCost}
                  onChange={(e) => setFormData({ ...formData, propertyCost: parseInt(e.target.value) || 0 })}
                  placeholder="0"
                />
              </div>
            </div>
          </Card>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit" className="flex-1 bg-orange-500 hover:bg-orange-600">
              Báo cáo sự cố
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
