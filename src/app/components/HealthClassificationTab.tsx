import { useState, useEffect } from 'react';
import { Incident } from './IncidentForm';
import type { HealthRecord, WorkInjuryRecord, InjurySeverityLevel } from './HealthRecordTypes';
import { INJURY_SEVERITY_LEVEL_LABELS, INJURY_SEVERITY_LEVEL_COLORS } from './HealthRecordTypes';
import { isIncidentTransferred } from '../services/HealthIncidentService';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { CheckCircle, ArrowRight, AlertCircle, User, Calendar, Building } from 'lucide-react';

interface VictimInfo {
  healthRecordId: string;
  employeeName: string;
  department: string;
  position: string;
  injuryType: string;
  injuryDate: string;
  daysLost?: number;
}

interface HealthClassificationTabProps {
  incident: Incident;
  healthRecords: HealthRecord[];
  onTransfer: (incidentId: string, victimInfo: VictimInfo) => void;
  onClassify: (injuryId: string, classification: {
    injurySeverityLevel: InjurySeverityLevel;
    classifiedBy: string;
    medicalNotes?: string;
  }) => void;
}

function nameMatches(search: string, fullName: string): boolean {
  if (!search || !fullName) return false;
  const s = search.toLowerCase().trim();
  const n = fullName.toLowerCase().trim();
  return n === s || n.includes(s) || s.includes(n);
}

export function HealthClassificationTab({
  incident,
  healthRecords,
  onTransfer,
  onClassify,
}: HealthClassificationTabProps) {
  // Tìm WorkInjuryRecord đã được tạo cho incident này
  const existingWorkInjury = isIncidentTransferred(incident.incidentCode, healthRecords);

  // Trạng thái form phân loại
  const [selectedSeverity, setSelectedSeverity] = useState<InjurySeverityLevel | ''>(
    existingWorkInjury?.injurySeverityLevel || ''
  );
  const [classifiedBy, setClassifiedBy] = useState(existingWorkInjury?.classifiedBy || '');
  const [medicalNotes, setMedicalNotes] = useState(existingWorkInjury?.medicalNotes || '');
  const [isTransferring, setIsTransferring] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Lấy danh sách HealthRecord của nạn nhân từ involvedPersonnel (partial match)
  const victimCandidates = incident.involvedPersonnel.length > 0
    ? incident.involvedPersonnel
    : incident.reporter ? [incident.reporter] : [];

  const victimRecords = healthRecords.filter((record) =>
    victimCandidates.some((person) =>
      nameMatches(person, record.fullName) ||
      record.employeeCode === person ||
      record.id === person
    )
  );

  // Trường nhập tay khi không tìm tự động được
  const [manualVictimName, setManualVictimName] = useState('');
  const [selectedVictimId, setSelectedVictimId] = useState<string>(victimRecords[0]?.id || '');

  // Cập nhật selectedVictimId khi victimRecords thay đổi
  useEffect(() => {
    if (victimRecords.length > 0 && !selectedVictimId) {
      setSelectedVictimId(victimRecords[0].id);
    }
  }, [victimRecords, selectedVictimId]);

  const handleTransfer = () => {
    const victim = victimRecords.find((r) => r.id === selectedVictimId);
    if (!victim) return;
    setIsTransferring(true);

    const victimInfo: VictimInfo = {
      healthRecordId: victim.id,
      employeeName: victim.fullName,
      department: victim.department,
      position: victim.position,
      injuryType: incident.injuryType || 'Không xác định',
      injuryDate: incident.incidentDate,
      daysLost: incident.daysLost,
    };

    onTransfer(incident.incidentCode, victimInfo);
    setIsTransferring(false);
  };

  const handleClassify = () => {
    if (!existingWorkInjury || !selectedSeverity || !classifiedBy) return;
    setIsSubmitting(true);
    onClassify(existingWorkInjury.id, {
      injurySeverityLevel: selectedSeverity,
      classifiedBy,
      medicalNotes: medicalNotes || undefined,
    });
    setIsSubmitting(false);
  };

  // Chưa chuyển: hiển thị nút chuyển
  if (!existingWorkInjury) {
    return (
      <div className="space-y-6">
        <Card className="p-6 bg-amber-50 border-amber-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-amber-600 mt-1" />
            <div className="flex-1">
              <h3 className="text-amber-900 font-semibold mb-2">Chưa chuyển dữ liệu sang module Sức khỏe</h3>
              <p className="text-sm text-amber-700 mb-4">
                Sự cố tai nạn lao động này chưa được chuyển sang module Sức khỏe nghề nghiệp. Vui lòng chuyển dữ liệu để bắt đầu workflow phân loại thương tích và lên kế hoạch khám phục hồi.
              </p>

              {/* Hiển thị thông tin nạn nhân */}
              {victimRecords.length > 0 ? (
                <div className="mb-4 space-y-2">
                  <p className="text-sm font-medium text-amber-800">Nạn nhân được xác định:</p>
                  <select
                    value={selectedVictimId}
                    onChange={(e) => setSelectedVictimId(e.target.value)}
                    className="w-full border border-amber-300 rounded px-3 py-2 bg-white text-sm"
                  >
                    {victimRecords.map((record) => (
                      <option key={record.id} value={record.id}>
                        {record.fullName} — {record.department} ({record.employeeCode})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="mb-4 space-y-2">
                  <p className="text-sm font-medium text-amber-800">Chọn hồ sơ sức khỏe nạn nhân:</p>
                  <select
                    value={selectedVictimId}
                    onChange={(e) => setSelectedVictimId(e.target.value)}
                    className="w-full border border-amber-300 rounded px-3 py-2 bg-white text-sm"
                  >
                    <option value="">-- Chọn nhân viên --</option>
                    {healthRecords.map((record) => (
                      <option key={record.id} value={record.id}>
                        {record.fullName} — {record.department} ({record.employeeCode})
                      </option>
                    ))}
                  </select>
                  {victimCandidates.length > 0 && (
                    <p className="text-xs text-amber-700">
                      Không tìm thấy khớp cho "{victimCandidates.join(', ')}" trong danh sách hồ sơ. Vui lòng chọn nạn nhân từ danh sách trên.
                    </p>
                  )}
                </div>
              )}

              <Button
                type="button"
                className="bg-blue-600 hover:bg-blue-700"
                disabled={!selectedVictimId}
                onClick={handleTransfer}
              >
                <ArrowRight className="w-4 h-4 mr-2" />
                {isTransferring ? 'Đang chuyển...' : 'Chuyển sang module Sức khỏe'}
              </Button>
            </div>
          </div>
        </Card>

        {/* Thông tin sự cố để reference */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Thông tin tai nạn</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Mã sự cố</p>
              <p className="font-medium">{incident.incidentCode}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Ngày xảy ra</p>
              <p className="font-medium">{incident.incidentDate}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Loại thương tích</p>
              <p className="font-medium">{incident.injuryType || 'Chưa xác định'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Số ngày nghỉ việc</p>
              <p className="font-medium">{incident.daysLost || 0} ngày</p>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // Đã chuyển: hiển thị trạng thái và form phân loại
  return (
    <div className="space-y-6">
      {/* Trạng thái chuyển dữ liệu */}
      <Card className="p-6 bg-green-50 border-green-200">
        <div className="flex items-start gap-3">
          <CheckCircle className="w-6 h-6 text-green-600 mt-1" />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-green-900 font-semibold">Đã chuyển dữ liệu sang module Sức khỏe</h3>
              <Badge className="bg-green-100 text-green-700 border-green-200">
                {existingWorkInjury.healthClassificationStatus === 'completed' ? 'Đã phân loại' : 'Chờ phân loại'}
              </Badge>
            </div>
            <p className="text-sm text-green-700">
              Bản ghi TNLĐ <strong>{existingWorkInjury.id}</strong> đã được tạo liên kết với sự cố{' '}
              <strong>{existingWorkInjury.incidentRef}</strong>.
            </p>
          </div>
        </div>
      </Card>

      {/* Thông tin bản ghi TNLĐ */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Bản ghi tai nạn lao động</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Mã bản ghi</p>
            <p className="font-medium">{existingWorkInjury.id}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Ngày xảy ra</p>
            <p className="font-medium">{existingWorkInjury.injuryDate}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Loại thương tích</p>
            <p className="font-medium">{existingWorkInjury.injuryType}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Mức độ nghiêm trọng</p>
            <p className="font-medium">
              {existingWorkInjury.severity === 'minor' ? 'Nhẹ' : existingWorkInjury.severity === 'serious' ? 'Nghiêm trọng' : 'Tử vong'}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Số ngày nghỉ việc</p>
            <p className="font-medium">{existingWorkInjury.sickDays} ngày</p>
          </div>
          {existingWorkInjury.hospitalName && (
            <div>
              <p className="text-sm text-muted-foreground">Bệnh viện</p>
              <p className="font-medium">{existingWorkInjury.hospitalName}</p>
            </div>
          )}
        </div>
      </Card>

      {/* Form phân loại thương tích */}
      {existingWorkInjury.healthClassificationStatus !== 'completed' && (
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Phân loại thương tích</h3>
          <p className="text-sm text-muted-foreground mb-6">
            Nhân viên y tế phân loại mức độ thương tích theo quy định hiện hành.
          </p>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="injurySeverityLevel">Mức độ thương tích *</Label>
              <select
                id="injurySeverityLevel"
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value as InjurySeverityLevel)}
                className="w-full px-3 py-2 border border-border rounded-md bg-background"
                required
              >
                <option value="">-- Chọn mức độ --</option>
                {(Object.keys(INJURY_SEVERITY_LEVEL_LABELS) as InjurySeverityLevel[]).map((level) => (
                  <option key={level} value={level}>
                    {INJURY_SEVERITY_LEVEL_LABELS[level]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="classifiedBy">Người phân loại *</Label>
              <Input
                id="classifiedBy"
                value={classifiedBy}
                onChange={(e) => setClassifiedBy(e.target.value)}
                placeholder="Họ tên và chức vụ nhân viên y tế"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="medicalNotes">Ghi chú bác sĩ</Label>
              <Textarea
                id="medicalNotes"
                value={medicalNotes}
                onChange={(e) => setMedicalNotes(e.target.value)}
                placeholder="Ghi chú về tình trạng thương tích, phương pháp điều trị, và khả năng phục hồi..."
                rows={4}
              />
            </div>

            <div className="flex justify-end">
              <Button
                type="button"
                className="bg-green-600 hover:bg-green-700"
                disabled={!selectedSeverity || !classifiedBy}
                onClick={handleClassify}
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                {isSubmitting ? 'Đang lưu...' : 'Hoàn tất phân loại'}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Kết quả phân loại đã hoàn tất */}
      {existingWorkInjury.healthClassificationStatus === 'completed' && (
        <Card className="p-6 bg-green-50 border-green-200">
          <h3 className="text-green-900 font-semibold mb-4 flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            Kết quả phân loại
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-green-700">Mức độ thương tích</p>
              <Badge className={INJURY_SEVERITY_LEVEL_COLORS[existingWorkInjury.injurySeverityLevel!]}>
                {INJURY_SEVERITY_LEVEL_LABELS[existingWorkInjury.injurySeverityLevel!]}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-green-700">Người phân loại</p>
              <p className="font-medium">{existingWorkInjury.classifiedBy}</p>
            </div>
            {existingWorkInjury.classifiedAt && (
              <div>
                <p className="text-sm text-green-700">Ngày phân loại</p>
                <p className="font-medium flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {existingWorkInjury.classifiedAt}
                </p>
              </div>
            )}
            {existingWorkInjury.medicalNotes && (
              <div className="col-span-2">
                <p className="text-sm text-green-700">Ghi chú bác sĩ</p>
                <p className="font-medium whitespace-pre-wrap">{existingWorkInjury.medicalNotes}</p>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
