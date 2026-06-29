import { useState, useEffect } from 'react';
import { Incident, InvestigationTeamType, InjurySeverityLevel } from './IncidentForm';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { AlertCircle, Users, CheckCircle, FileText, ArrowRight } from 'lucide-react';

interface InvestigationWorkflowProps {
  incident: Incident;
  onSaveInvestigation: (data: InvestigationData) => void;
  onTransferToHealth?: (incidentId: string) => void;
}

export interface InvestigationData {
  investigationTeamType: InvestigationTeamType;
  investigationLeader: string;
  investigationTeam: string[];
  investigationNotes: string;
  rootCause?: string;
  correctiveActions?: string;
  preventiveActions?: string;
}

export function InvestigationWorkflow({ incident, onSaveInvestigation, onTransferToHealth }: InvestigationWorkflowProps) {
  const [investigationData, setInvestigationData] = useState<Partial<InvestigationData>>({
    investigationTeam: [],
  });

  // Tự động xác định loại đội điều tra dựa trên quy tắc nghiệp vụ
  useEffect(() => {
    const teamType = determineInvestigationTeamType(incident);
    setInvestigationData((prev) => ({ ...prev, investigationTeamType: teamType }));
  }, [incident]);

  const determineInvestigationTeamType = (inc: Incident): InvestigationTeamType => {
    // Đối với TNLĐ (accident)
    if (inc.incidentType === 'accident') {
      if (inc.scope === 'internal') {
        // Nội bộ
        if (inc.injurySeverityLevel === 'level_3' || inc.injurySeverityLevel === 'fatal') {
          return 'atmt'; // P.ATMT thành lập ĐTT
        } else if (inc.injurySeverityLevel === 'level_1' || inc.injurySeverityLevel === 'level_2') {
          return 'dept'; // BP thành lập ĐTT
        } else if (inc.injurySeverityLevel === 'minor') {
          return 'none'; // BP thực hiện điều tra nhưng ko thành lập ĐTT
        }
      } else if (inc.scope === 'contractor') {
        // Nhà thầu
        if (inc.injurySeverityLevel === 'fatal') {
          return 'atmt'; // P.ATMT thành lập ĐTT
        } else if (inc.injurySeverityLevel === 'level_2' || inc.injurySeverityLevel === 'level_3') {
          return 'dept'; // BP thành lập ĐTT
        } else if (inc.injurySeverityLevel === 'level_1' || inc.injurySeverityLevel === 'minor') {
          return 'contractor'; // Nhà thầu thực hiện điều tra nhưng ko thành lập ĐTT
        }
      }
    }

    // Đối với sự cố khác
    if (inc.severity === 'critical' || inc.severity === 'fatal') {
      return 'atmt';
    } else if (inc.severity === 'serious') {
      return 'dept';
    }

    return 'none';
  };

  const getTeamTypeInfo = (teamType?: InvestigationTeamType) => {
    const map = {
      atmt: {
        label: 'P.ATMT thành lập Đội điều tra',
        color: 'bg-red-100 text-red-800',
        description: 'Phòng An toàn Môi trường chủ trì thành lập Đội điều tra',
      },
      dept: {
        label: 'Bộ phận thành lập Đội điều tra',
        color: 'bg-orange-100 text-orange-800',
        description: 'Bộ phận liên quan chủ trì thành lập Đội điều tra',
      },
      contractor: {
        label: 'Nhà thầu điều tra (không lập ĐTT)',
        color: 'bg-blue-100 text-blue-800',
        description: 'Nhà thầu tự thực hiện điều tra nhưng không thành lập Đội điều tra chính thức',
      },
      none: {
        label: 'Điều tra đơn giản (không lập ĐTT)',
        color: 'bg-gray-100 text-gray-800',
        description: 'Bộ phận thực hiện điều tra nội bộ, không cần thành lập Đội điều tra chính thức',
      },
    };
    return map[teamType || 'none'];
  };

  const getScopeLabel = (scope: Incident['scope']) => {
    return scope === 'internal' ? 'Nội bộ' : 'Nhà thầu';
  };

  const getInjurySeverityLabel = (level?: InjurySeverityLevel) => {
    const map = {
      minor: 'Nhẹ',
      level_1: 'Nặng cấp 1',
      level_2: 'Nặng cấp 2',
      level_3: 'Nặng cấp 3',
      fatal: 'Nghiêm trọng/Tử vong',
    };
    return level ? map[level] : 'Chưa phân loại';
  };

  const handleAddTeamMember = () => {
    const input = document.getElementById('teamMemberInput') as HTMLInputElement;
    if (input && input.value.trim()) {
      setInvestigationData({
        ...investigationData,
        investigationTeam: [...(investigationData.investigationTeam || []), input.value.trim()],
      });
      input.value = '';
    }
  };

  const handleRemoveTeamMember = (index: number) => {
    setInvestigationData({
      ...investigationData,
      investigationTeam: investigationData.investigationTeam?.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (investigationData.investigationTeamType) {
      onSaveInvestigation({
        investigationTeamType: investigationData.investigationTeamType,
        investigationLeader: investigationData.investigationLeader || '',
        investigationTeam: investigationData.investigationTeam || [],
        investigationNotes: investigationData.investigationNotes || '',
        rootCause: investigationData.rootCause,
        correctiveActions: investigationData.correctiveActions,
        preventiveActions: investigationData.preventiveActions,
      });
    }
  };

  const teamTypeInfo = getTeamTypeInfo(investigationData.investigationTeamType);
  const requiresTeam = investigationData.investigationTeamType === 'atmt' || investigationData.investigationTeamType === 'dept';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card className="p-6 bg-blue-50 border-blue-200">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-1" />
          <div className="flex-1">
            <h3 className="text-blue-900 mb-2">Xác định quy trình điều tra</h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-sm text-blue-700">Phạm vi</p>
                <p className="font-medium">{getScopeLabel(incident.scope)}</p>
              </div>
              <div>
                <p className="text-sm text-blue-700">Loại sự cố</p>
                <p className="font-medium">
                  {incident.incidentType === 'accident' ? 'Tai nạn lao động' : incident.incidentType}
                </p>
              </div>
              {incident.incidentType === 'accident' && (
                <div>
                  <p className="text-sm text-blue-700">Mức độ thương tích</p>
                  <p className="font-medium">{getInjurySeverityLabel(incident.injurySeverityLevel)}</p>
                </div>
              )}
            </div>
            <div className="mt-4">
              <Badge className={teamTypeInfo.color}>{teamTypeInfo.label}</Badge>
              <p className="text-sm text-blue-700 mt-2">{teamTypeInfo.description}</p>
            </div>
          </div>
        </div>
      </Card>

      {incident.incidentType === 'accident' && !incident.injurySeverityLevel && (
        <Card className="p-6 bg-yellow-50 border-yellow-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-1" />
            <div>
              <h4 className="text-yellow-900 mb-1">Chờ phân loại mức độ thương tích</h4>
              <p className="text-sm text-yellow-700">
                Sự cố TNLĐ này cần được module Quản lý Sức khỏe phân loại mức độ thương tích trước khi xác định đầu mối điều tra.
              </p>
            </div>
          </div>
        </Card>
      )}

      {requiresTeam && (
        <Card className="p-6">
          <h3 className="mb-4 flex items-center gap-2">
            <Users className="w-5 h-5" />
            Thông tin Đội điều tra
          </h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="investigationLeader">Trưởng Đội điều tra *</Label>
              <Input
                id="investigationLeader"
                value={investigationData.investigationLeader || ''}
                onChange={(e) =>
                  setInvestigationData({ ...investigationData, investigationLeader: e.target.value })
                }
                placeholder="Họ tên và chức vụ"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Thành viên Đội điều tra</Label>
              <div className="flex gap-2">
                <Input id="teamMemberInput" placeholder="Nhập họ tên thành viên" />
                <Button type="button" onClick={handleAddTeamMember}>
                  Thêm
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {investigationData.investigationTeam?.map((member, index) => (
                  <div key={index} className="flex items-center gap-2 bg-muted px-3 py-1 rounded">
                    <Users className="w-4 h-4" />
                    <span>{member}</span>
                    <button type="button" onClick={() => handleRemoveTeamMember(index)}>
                      <span className="text-destructive">×</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      <Card className="p-6">
        <h3 className="mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Kết quả điều tra
        </h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="rootCause">Nguyên nhân gốc rễ</Label>
            <Textarea
              id="rootCause"
              value={investigationData.rootCause || ''}
              onChange={(e) => setInvestigationData({ ...investigationData, rootCause: e.target.value })}
              placeholder="Phân tích nguyên nhân gốc rễ của sự cố..."
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="correctiveActions">Biện pháp khắc phục</Label>
            <Textarea
              id="correctiveActions"
              value={investigationData.correctiveActions || ''}
              onChange={(e) =>
                setInvestigationData({ ...investigationData, correctiveActions: e.target.value })
              }
              placeholder="Các biện pháp khắc phục ngay..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="preventiveActions">Biện pháp phòng ngừa</Label>
            <Textarea
              id="preventiveActions"
              value={investigationData.preventiveActions || ''}
              onChange={(e) =>
                setInvestigationData({ ...investigationData, preventiveActions: e.target.value })
              }
              placeholder="Các biện pháp phòng ngừa dài hạn..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="investigationNotes">Ghi chú điều tra</Label>
            <Textarea
              id="investigationNotes"
              value={investigationData.investigationNotes || ''}
              onChange={(e) =>
                setInvestigationData({ ...investigationData, investigationNotes: e.target.value })
              }
              placeholder="Các ghi chú khác trong quá trình điều tra..."
              rows={2}
            />
          </div>
        </div>
      </Card>

      {incident.incidentType === 'accident' && onTransferToHealth && (
        <Card className="p-6 bg-blue-50 border-blue-200">
          <div className="flex items-start gap-3">
            <ArrowRight className="w-5 h-5 text-blue-600 mt-1" />
            <div className="flex-1">
              <h3 className="text-blue-900 font-semibold mb-1">Chuyển dữ liệu sang module Sức khỏe</h3>
              <p className="text-sm text-blue-700 mb-4">
                Sau khi điều tra xong, chuyển thông tin tai nạn sang module Sức khỏe nghề nghiệp để phân loại thương tích và lên kế hoạch khám phục hồi cho nạn nhân.
              </p>
              <Button
                type="button"
                variant="default"
                className="bg-blue-600 hover:bg-blue-700"
                onClick={() => onTransferToHealth(incident.incidentCode)}
              >
                <ArrowRight className="w-4 h-4 mr-2" />
                Chuyển sang module Sức khỏe
              </Button>
            </div>
          </div>
        </Card>
      )}

      <div className="flex gap-3 justify-end">
        <Button type="submit">
          <CheckCircle className="w-4 h-4 mr-2" />
          Lưu kết quả điều tra
        </Button>
      </div>
    </form>
  );
}
