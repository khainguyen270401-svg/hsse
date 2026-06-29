// PCCC Inspection Detail View

import {
  X, Calendar, User, MapPin, CheckCircle2, XCircle, AlertTriangle, ShieldCheck,
} from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  PCCCInspection,
  INSPECTION_TYPE_LABELS,
  INSPECTION_RESULT_LABELS,
} from './PCCCTypes';
import { formatDate } from '../services/PCCCService';

interface PCCCInspectionDetailProps {
  inspection: PCCCInspection;
  onClose: () => void;
}

export function PCCCInspectionDetail({
  inspection,
  onClose,
}: PCCCInspectionDetailProps) {

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-card z-10">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              inspection.result === 'pass' ? 'bg-green-100 text-green-600' :
              inspection.result === 'fail' ? 'bg-red-100 text-red-600' :
              'bg-yellow-100 text-yellow-600'
            }`}>
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold">Phiên kiểm tra PCCC</h3>
              <p className="text-xs text-muted-foreground font-mono">{inspection.code}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-muted">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-5">
          {/* Status Badge */}
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="px-3 py-1.5 text-sm">
              {INSPECTION_TYPE_LABELS[inspection.type]}
            </Badge>
            {inspection.result ? (
              <Badge variant="outline" className={`px-3 py-1.5 text-sm ${
                inspection.result === 'pass' ? 'bg-green-100 text-green-700 border-green-200' :
                inspection.result === 'conditional' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                'bg-red-100 text-red-700 border-red-200'
              }`}>
                {inspection.result === 'pass' && <CheckCircle2 className="w-4 h-4 mr-1" />}
                {inspection.result === 'fail' && <XCircle className="w-4 h-4 mr-1" />}
                {inspection.result === 'conditional' && <AlertTriangle className="w-4 h-4 mr-1" />}
                {INSPECTION_RESULT_LABELS[inspection.result]}
              </Badge>
            ) : (
              <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200">
                {inspection.status === 'scheduled' ? 'Chờ thực hiện' : inspection.status}
              </Badge>
            )}
          </div>

          {/* Inspector Info */}
          <div className="p-4 rounded-lg bg-muted/30 border border-border">
            <div className="flex items-center gap-2 mb-3">
              <User className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Người kiểm tra</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-muted-foreground">Họ và tên</p>
                <p className="text-sm font-medium">{inspection.inspector.name}</p>
              </div>
              {inspection.inspector.certificate && (
                <div>
                  <p className="text-xs text-muted-foreground">Chứng chỉ PCCC</p>
                  <p className="text-sm font-medium font-mono">{inspection.inspector.certificate}</p>
                </div>
              )}
            </div>
          </div>

          {/* Location & Date */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-muted/30 border border-border">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Địa điểm kiểm tra</span>
              </div>
              <p className="text-sm font-medium">{inspection.location.building}</p>
              <p className="text-xs text-muted-foreground">{inspection.location.floor} - {inspection.location.area}</p>
            </div>

            <div className="p-4 rounded-lg bg-muted/30 border border-border">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Ngày kiểm tra</span>
              </div>
              <p className="text-sm font-medium">{formatDate(inspection.scheduledDate)}</p>
              {inspection.conductedDate && (
                <p className="text-xs text-muted-foreground">Đã thực hiện: {formatDate(inspection.conductedDate)}</p>
              )}
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-lg border border-border text-center">
              <p className="text-3xl font-bold text-primary">{inspection.devicesChecked}</p>
              <p className="text-xs text-muted-foreground">Thiết bị đã kiểm tra</p>
            </div>
            <div className={`p-4 rounded-lg border text-center ${
              inspection.violations > 0 ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'
            }`}>
              <p className={`text-3xl font-bold ${
                inspection.violations > 0 ? 'text-red-600' : 'text-green-600'
              }`}>
                {inspection.violations}
              </p>
              <p className="text-xs text-muted-foreground">Vi phạm ghi nhận</p>
            </div>
          </div>

          {/* Notes */}
          {inspection.notes && (
            <div className="p-4 rounded-lg bg-muted/30 border border-border">
              <p className="text-sm font-medium mb-2">Ghi chú</p>
              <p className="text-sm text-muted-foreground">{inspection.notes}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2 border-t border-border">
            <Button variant="outline" className="flex-1" onClick={onClose}>
              Đóng
            </Button>
            {inspection.status === 'scheduled' && (
              <Button className="flex-1 gap-2">
                <ShieldCheck className="w-4 h-4" />
                Bắt đầu kiểm tra
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
