import { useState } from 'react';
import { Incident, NearmissType } from './IncidentForm';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { AlertTriangle, UserCheck, FileText, CheckCircle } from 'lucide-react';

interface NearmissWorkflowProps {
  incident: Incident;
  onSaveNearmissWorkflow: (data: NearmissWorkflowData) => void;
}

export interface NearmissWorkflowData {
  nearmissType: NearmissType;
  atbpClassifier: string; // ATMT bộ phận tiếp nhận và phân loại
  areaManager: string; // QL khu vực
  assignedInvestigator: string; // Người được phân công điều tra
  requiresReport: boolean; // Có yêu cầu báo cáo KQ hay không
  investigationNotes?: string;
  findings?: string;
  actions?: string;
}

export function NearmissWorkflow({ incident, onSaveNearmissWorkflow }: NearmissWorkflowProps) {
  const [workflowData, setWorkflowData] = useState<Partial<NearmissWorkflowData>>({
    nearmissType: incident.nearmissType || 'safety',
    requiresReport: incident.nearmissType === 'safety', // Mặc định safety cần báo cáo
  });

  const [currentStep, setCurrentStep] = useState<'classify' | 'assign' | 'investigate'>('classify');

  const handleClassify = () => {
    if (workflowData.atbpClassifier && workflowData.nearmissType) {
      const requiresReport = workflowData.nearmissType === 'safety';
      setWorkflowData({ ...workflowData, requiresReport });
      setCurrentStep('assign');
    }
  };

  const handleAssign = () => {
    if (workflowData.areaManager && workflowData.assignedInvestigator) {
      setCurrentStep('investigate');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      workflowData.nearmissType &&
      workflowData.atbpClassifier &&
      workflowData.areaManager &&
      workflowData.assignedInvestigator
    ) {
      onSaveNearmissWorkflow({
        nearmissType: workflowData.nearmissType,
        atbpClassifier: workflowData.atbpClassifier,
        areaManager: workflowData.areaManager,
        assignedInvestigator: workflowData.assignedInvestigator,
        requiresReport: workflowData.requiresReport || false,
        investigationNotes: workflowData.investigationNotes,
        findings: workflowData.findings,
        actions: workflowData.actions,
      });
    }
  };

  const getNearmissTypeInfo = (type: NearmissType) => {
    return type === 'safety'
      ? {
          label: 'Nearmiss An toàn',
          color: 'bg-orange-100 text-orange-800',
          description: 'Yêu cầu điều tra và báo cáo kết quả thực hiện',
        }
      : {
          label: 'Nearmiss Công nghệ/Thiết bị',
          color: 'bg-blue-100 text-blue-800',
          description: 'Yêu cầu điều tra nhưng không báo cáo kết quả',
        };
  };

  const typeInfo = getNearmissTypeInfo(workflowData.nearmissType || 'safety');

  return (
    <div className="space-y-6">
      {/* Workflow Progress */}
      <Card className="p-6">
        <div className="flex items-center gap-4">
          <div
            className={`flex items-center gap-2 ${
              currentStep === 'classify' ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                currentStep === 'classify'
                  ? 'bg-primary text-white'
                  : currentStep === 'assign' || currentStep === 'investigate'
                  ? 'bg-green-500 text-white'
                  : 'bg-muted'
              }`}
            >
              {currentStep === 'assign' || currentStep === 'investigate' ? '✓' : '1'}
            </div>
            <span>Phân loại</span>
          </div>

          <div className="flex-1 h-px bg-border" />

          <div
            className={`flex items-center gap-2 ${
              currentStep === 'assign' ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                currentStep === 'assign'
                  ? 'bg-primary text-white'
                  : currentStep === 'investigate'
                  ? 'bg-green-500 text-white'
                  : 'bg-muted'
              }`}
            >
              {currentStep === 'investigate' ? '✓' : '2'}
            </div>
            <span>Phân công</span>
          </div>

          <div className="flex-1 h-px bg-border" />

          <div
            className={`flex items-center gap-2 ${
              currentStep === 'investigate' ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                currentStep === 'investigate' ? 'bg-primary text-white' : 'bg-muted'
              }`}
            >
              3
            </div>
            <span>Điều tra</span>
          </div>
        </div>
      </Card>

      {/* Step 1: Phân loại */}
      {currentStep === 'classify' && (
        <Card className="p-6">
          <h3 className="mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Bước 1: ATMT Bộ phận tiếp nhận và phân loại
          </h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="atbpClassifier">ATMT Bộ phận tiếp nhận *</Label>
              <Input
                id="atbpClassifier"
                value={workflowData.atbpClassifier || ''}
                onChange={(e) => setWorkflowData({ ...workflowData, atbpClassifier: e.target.value })}
                placeholder="Họ tên người tiếp nhận"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="nearmissType">Phân loại Nearmiss *</Label>
              <select
                id="nearmissType"
                value={workflowData.nearmissType}
                onChange={(e) =>
                  setWorkflowData({ ...workflowData, nearmissType: e.target.value as NearmissType })
                }
                className="w-full px-3 py-2 border border-border rounded-md bg-background"
                required
              >
                <option value="safety">Nearmiss An toàn</option>
                <option value="technology_equipment">Nearmiss Công nghệ/Thiết bị</option>
              </select>
            </div>

            <Card className="p-4 bg-muted">
              <Badge className={typeInfo.color}>{typeInfo.label}</Badge>
              <p className="text-sm text-muted-foreground mt-2">{typeInfo.description}</p>
            </Card>

            <Button type="button" onClick={handleClassify} className="w-full">
              Tiếp tục sang Phân công
            </Button>
          </div>
        </Card>
      )}

      {/* Step 2: Phân công */}
      {currentStep === 'assign' && (
        <Card className="p-6">
          <h3 className="mb-4 flex items-center gap-2">
            <UserCheck className="w-5 h-5" />
            Bước 2: Quản lý khu vực phân công điều tra
          </h3>
          <div className="space-y-4">
            <Card className="p-4 bg-muted">
              <div className="flex items-center gap-2 mb-2">
                <Badge className={typeInfo.color}>{typeInfo.label}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                ATMT BP: <span className="font-medium text-foreground">{workflowData.atbpClassifier}</span>
              </p>
            </Card>

            <div className="space-y-2">
              <Label htmlFor="areaManager">Quản lý khu vực *</Label>
              <Input
                id="areaManager"
                value={workflowData.areaManager || ''}
                onChange={(e) => setWorkflowData({ ...workflowData, areaManager: e.target.value })}
                placeholder="Họ tên Quản lý khu vực"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="assignedInvestigator">Người được phân công điều tra *</Label>
              <Input
                id="assignedInvestigator"
                value={workflowData.assignedInvestigator || ''}
                onChange={(e) => setWorkflowData({ ...workflowData, assignedInvestigator: e.target.value })}
                placeholder="Họ tên người điều tra"
                required
              />
            </div>

            <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded">
              <input
                type="checkbox"
                id="requiresReport"
                checked={workflowData.requiresReport}
                disabled
                className="w-4 h-4"
              />
              <Label htmlFor="requiresReport" className="text-sm text-blue-900">
                {workflowData.requiresReport
                  ? 'Yêu cầu báo cáo kết quả thực hiện (Nearmiss An toàn)'
                  : 'Không yêu cầu báo cáo kết quả (Nearmiss Công nghệ/Thiết bị)'}
              </Label>
            </div>

            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setCurrentStep('classify')} className="flex-1">
                Quay lại
              </Button>
              <Button type="button" onClick={handleAssign} className="flex-1">
                Tiếp tục sang Điều tra
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Step 3: Điều tra và Báo cáo */}
      {currentStep === 'investigate' && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="p-6">
            <h3 className="mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Bước 3: Điều tra và Báo cáo kết quả
            </h3>
            <div className="space-y-4">
              <Card className="p-4 bg-muted">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground">Loại</p>
                    <Badge className={typeInfo.color}>{typeInfo.label}</Badge>
                  </div>
                  <div>
                    <p className="text-muted-foreground">ATMT BP</p>
                    <p className="font-medium">{workflowData.atbpClassifier}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">QL khu vực</p>
                    <p className="font-medium">{workflowData.areaManager}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Người điều tra</p>
                    <p className="font-medium">{workflowData.assignedInvestigator}</p>
                  </div>
                </div>
              </Card>

              <div className="space-y-2">
                <Label htmlFor="investigationNotes">Ghi chú điều tra</Label>
                <Textarea
                  id="investigationNotes"
                  value={workflowData.investigationNotes || ''}
                  onChange={(e) => setWorkflowData({ ...workflowData, investigationNotes: e.target.value })}
                  placeholder="Các ghi chú trong quá trình điều tra..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="findings">Kết quả điều tra</Label>
                <Textarea
                  id="findings"
                  value={workflowData.findings || ''}
                  onChange={(e) => setWorkflowData({ ...workflowData, findings: e.target.value })}
                  placeholder="Nguyên nhân và phát hiện từ điều tra..."
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="actions">Hành động khắc phục</Label>
                <Textarea
                  id="actions"
                  value={workflowData.actions || ''}
                  onChange={(e) => setWorkflowData({ ...workflowData, actions: e.target.value })}
                  placeholder="Các hành động đã thực hiện hoặc đề xuất..."
                  rows={3}
                />
              </div>

              {!workflowData.requiresReport && (
                <Card className="p-3 bg-yellow-50 border-yellow-200">
                  <p className="text-sm text-yellow-800">
                    ℹ️ Đây là Nearmiss Công nghệ/Thiết bị - Không yêu cầu báo cáo kết quả chính thức
                  </p>
                </Card>
              )}

              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setCurrentStep('assign')} className="flex-1">
                  Quay lại
                </Button>
                <Button type="submit" className="flex-1">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Hoàn tất điều tra
                </Button>
              </div>
            </div>
          </Card>
        </form>
      )}
    </div>
  );
}
