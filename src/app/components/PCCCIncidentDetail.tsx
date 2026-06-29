// PCCC Incident Detail View

import {
  X, AlertTriangle, MapPin, Calendar, Clock, Users, FileText,
  AlertCircle, CheckCircle2,
} from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  PCCCIncident,
  INCIDENT_SEVERITY_LABELS,
  INCIDENT_SEVERITY_COLORS,
  INCIDENT_TYPE_LABELS,
  INCIDENT_STATUS_LABELS,
} from './PCCCTypes';
import { formatDate, formatCurrency } from '../services/PCCCService';

interface PCCCIncidentDetailProps {
  incident: PCCCIncident;
  onClose: () => void;
  onCreateCAPA?: (incident: PCCCIncident) => void;
}

export function PCCCIncidentDetail({
  incident,
  onClose,
  onCreateCAPA,
}: PCCCIncidentDetailProps) {

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-card z-10">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              incident.severity === 'catastrophic' || incident.severity === 'major' ? 'bg-red-100 text-red-600' :
              incident.severity === 'moderate' ? 'bg-orange-100 text-orange-600' :
              'bg-yellow-100 text-yellow-600'
            }`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold">Sự cố PCCC</h3>
              <p className="text-xs text-muted-foreground font-mono">{incident.code}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-muted">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-5">
          {/* Status Badges */}
          <div className="flex items-center gap-3 flex-wrap">
            <Badge variant="outline" className={`px-3 py-1.5 text-sm ${INCIDENT_SEVERITY_COLORS[incident.severity]}`}>
              {INCIDENT_SEVERITY_LABELS[incident.severity]}
            </Badge>
            <Badge variant="outline" className="px-3 py-1.5 text-sm">
              {INCIDENT_TYPE_LABELS[incident.type]}
            </Badge>
            <Badge variant="outline" className={`px-3 py-1.5 text-sm ${
              incident.status === 'closed' ? 'bg-green-100 text-green-700 border-green-200' :
              incident.status === 'investigating' ? 'bg-blue-100 text-blue-700 border-blue-200' :
              'bg-gray-100 text-gray-700 border-gray-200'
            }`}>
              {incident.status === 'closed' && <CheckCircle2 className="w-4 h-4 mr-1" />}
              {incident.status === 'investigating' && <AlertCircle className="w-4 h-4 mr-1" />}
              {INCIDENT_STATUS_LABELS[incident.status]}
            </Badge>
          </div>

          {/* Time & Location */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-muted/30 border border-border">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Ngày xảy ra</span>
              </div>
              <p className="text-sm font-medium">{formatDate(incident.incidentDate)}</p>
              <p className="text-xs text-muted-foreground">{incident.incidentTime}</p>
            </div>

            <div className="p-4 rounded-lg bg-muted/30 border border-border">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Địa điểm</span>
              </div>
              <p className="text-sm font-medium">{incident.location.building}</p>
              <p className="text-xs text-muted-foreground">{incident.location.floor} - {incident.location.area}</p>
            </div>
          </div>

          {/* Casualties */}
          <div className="grid grid-cols-2 gap-3">
            <div className={`p-4 rounded-lg border text-center ${
              incident.casualties.deaths > 0 ? 'border-red-200 bg-red-50' : 'border-border bg-muted/20'
            }`}>
              <div className="flex items-center justify-center gap-2 mb-1">
                <Users className="w-4 h-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Tử vong</span>
              </div>
              <p className={`text-3xl font-bold ${
                incident.casualties.deaths > 0 ? 'text-red-600' : 'text-green-600'
              }`}>
                {incident.casualties.deaths}
              </p>
            </div>
            <div className={`p-4 rounded-lg border text-center ${
              incident.casualties.injuries > 0 ? 'border-orange-200 bg-orange-50' : 'border-border bg-muted/20'
            }`}>
              <div className="flex items-center justify-center gap-2 mb-1">
                <Users className="w-4 h-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Thương tích</span>
              </div>
              <p className={`text-3xl font-bold ${
                incident.casualties.injuries > 0 ? 'text-orange-600' : 'text-green-600'
              }`}>
                {incident.casualties.injuries}
              </p>
            </div>
          </div>

          {/* Property Damage */}
          <div className="p-4 rounded-lg bg-muted/30 border border-border">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Thiệt hại tài sản</span>
            </div>
            <p className="text-sm mb-2">{incident.propertyDamage.description}</p>
            {incident.propertyDamage.estimatedCost > 0 ? (
              <p className="text-lg font-bold text-red-600">
                {formatCurrency(incident.propertyDamage.estimatedCost)}
              </p>
            ) : (
              <p className="text-sm text-green-600 font-medium">Không có thiệt hại</p>
            )}
          </div>

          {/* Cause */}
          <div className="p-4 rounded-lg bg-muted/30 border border-border">
            <p className="text-sm font-medium mb-2">Nguyên nhân</p>
            <p className="text-sm text-muted-foreground">{incident.cause}</p>
          </div>

          {/* Investigation Notes */}
          {incident.investigationNotes && (
            <div className="p-4 rounded-lg border border-blue-200 bg-blue-50/30">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-700">Kết quả điều tra</span>
              </div>
              <p className="text-sm text-muted-foreground">{incident.investigationNotes}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2 border-t border-border">
            <Button variant="outline" className="flex-1" onClick={onClose}>
              Đóng
            </Button>
            {incident.status !== 'closed' && onCreateCAPA && (
              <Button className="flex-1 gap-2" onClick={() => onCreateCAPA(incident)}>
                Tạo CAPA
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
