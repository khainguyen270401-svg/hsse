// PCCC Device Detail View

import {
  X, MapPin, Calendar, ShieldCheck, Wrench, AlertTriangle,
  Clock, CheckCircle2, XCircle,
} from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  PCCCDevice,
  DEVICE_TYPE_LABELS,
  DEVICE_STATUS_LABELS,
  DEVICE_STATUS_COLORS,
} from './PCCCTypes';
import { formatDate, getDaysUntil } from '../services/PCCCService';

interface PCCCDeviceDetailProps {
  device: PCCCDevice;
  onClose: () => void;
  onEdit?: (device: PCCCDevice) => void;
  onMaintenance?: (device: PCCCDevice) => void;
}

export function PCCCDeviceDetail({
  device,
  onClose,
  onEdit,
  onMaintenance,
}: PCCCDeviceDetailProps) {
  const daysUntilMaintenance = getDaysUntil(device.nextMaintenanceDate);
  const daysUntilExpiry = getDaysUntil(device.expiryDate);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-card z-10">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              device.status === 'operational' ? 'bg-green-100 text-green-600' :
              device.status === 'expired' ? 'bg-red-100 text-red-600' :
              device.status === 'damaged' ? 'bg-red-100 text-red-600' :
              'bg-yellow-100 text-yellow-600'
            }`}>
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold">{device.name}</h3>
              <p className="text-xs text-muted-foreground font-mono">{device.code}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-muted">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-5">
          {/* Status */}
          <div className="flex items-center gap-3">
            <Badge variant="outline" className={`px-3 py-1.5 text-sm ${DEVICE_STATUS_COLORS[device.status]}`}>
              {device.status === 'operational' && <CheckCircle2 className="w-4 h-4 mr-1" />}
              {device.status === 'damaged' && <XCircle className="w-4 h-4 mr-1" />}
              {device.status === 'expired' && <XCircle className="w-4 h-4 mr-1" />}
              {device.status === 'needs_maintenance' && <AlertTriangle className="w-4 h-4 mr-1" />}
              {DEVICE_STATUS_LABELS[device.status]}
            </Badge>
            <span className="text-sm text-muted-foreground">{DEVICE_TYPE_LABELS[device.type]}</span>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Hãng sản xuất</p>
              <p className="text-sm font-medium">{device.manufacturer}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Model</p>
              <p className="text-sm font-medium">{device.model}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Số serial</p>
              <p className="text-sm font-medium font-mono">{device.serialNumber}</p>
            </div>
            {device.capacity && (
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Dung tích</p>
                <p className="text-sm font-medium">{device.capacity} kg/L</p>
              </div>
            )}
            {device.pressure && (
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Áp suất</p>
                <p className="text-sm font-medium">{device.pressure} PSI</p>
              </div>
            )}
          </div>

          {/* Location */}
          <div className="p-4 rounded-lg bg-muted/30 border border-border">
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Vị trí lắp đặt</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Tòa nhà</p>
                <p className="font-medium">{device.location.building}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Tầng</p>
                <p className="font-medium">{device.location.floor}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Khu vực</p>
                <p className="font-medium">{device.location.area}</p>
              </div>
            </div>
          </div>

          {/* Maintenance Schedule */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <Wrench className="w-4 h-4" />
              Lịch bảo trì
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div className={`p-3 rounded-lg border ${
                daysUntilExpiry <= 0 ? 'border-red-200 bg-red-50' :
                daysUntilExpiry <= 30 ? 'border-orange-200 bg-orange-50' :
                'border-border bg-muted/20'
              }`}>
                <div className="flex items-center gap-2 mb-1">
                  <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Ngày hết hạn</span>
                </div>
                <p className="text-sm font-medium">{formatDate(device.expiryDate)}</p>
                <p className={`text-xs ${
                  daysUntilExpiry <= 0 ? 'text-red-600 font-medium' :
                  daysUntilExpiry <= 30 ? 'text-orange-600' :
                  'text-muted-foreground'
                }`}>
                  {daysUntilExpiry <= 0 ? `Đã hết hạn ${Math.abs(daysUntilExpiry)} ngày` :
                   `${daysUntilExpiry} ngày còn lại`}
                </p>
              </div>

              <div className={`p-3 rounded-lg border ${
                daysUntilMaintenance <= 0 ? 'border-red-200 bg-red-50' :
                daysUntilMaintenance <= 30 ? 'border-orange-200 bg-orange-50' :
                'border-border bg-muted/20'
              }`}>
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Bảo trì tiếp</span>
                </div>
                <p className="text-sm font-medium">{formatDate(device.nextMaintenanceDate)}</p>
                <p className={`text-xs ${
                  daysUntilMaintenance <= 0 ? 'text-red-600 font-medium' :
                  daysUntilMaintenance <= 30 ? 'text-orange-600' :
                  'text-muted-foreground'
                }`}>
                  {daysUntilMaintenance <= 0 ? `Quá hạn ${Math.abs(daysUntilMaintenance)} ngày` :
                   `${daysUntilMaintenance} ngày còn lại`}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-lg border border-border bg-muted/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Lần bảo trì cuối</p>
                  <p className="text-sm font-medium">{formatDate(device.lastMaintenanceDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Ngày lắp đặt</p>
                  <p className="text-sm font-medium">{formatDate(device.installDate)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2 border-t border-border">
            {onEdit && (
              <Button variant="outline" className="flex-1" onClick={() => onEdit(device)}>
                Chỉnh sửa
              </Button>
            )}
            {onMaintenance && (
              <Button className="flex-1 gap-2" onClick={() => onMaintenance(device)}>
                <Wrench className="w-4 h-4" />
                Ghi nhận bảo trì
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
