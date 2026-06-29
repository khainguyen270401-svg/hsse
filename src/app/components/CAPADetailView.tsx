import { useState } from 'react';
import { CAPA } from './CAPAForm';
import { RiskReductionDialog } from './RiskReductionDialog';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { X, CheckCircle, Upload, FileText, TrendingDown, HeartPulse, User } from 'lucide-react';

interface CAPADetailViewProps {
  capa: CAPA;
  onClose: () => void;
  onUpdateProgress?: (id: string, progress: number, status: CAPA['status']) => void;
  onVerify?: (id: string, rating: number, comments: string) => void;
  onReduceRisk?: (capaId: string, riskId: string, newLikelihood: number, newSeverity: number) => void;
  linkedRisk?: {
    id: string;
    code: string;
    activity: string;
    likelihood: number;
    severity: number;
    riskScore: number;
  };
  linkedHealthRecord?: {
    id: string;
    employeeCode: string;
    fullName: string;
    department: string;
    position: string;
    latestHealthClass: string;
  };
}

export function CAPADetailView({ capa, onClose, onUpdateProgress, onVerify, onReduceRisk, linkedRisk, linkedHealthRecord }: CAPADetailViewProps) {
  const [isEditingProgress, setIsEditingProgress] = useState(false);
  const [progress, setProgress] = useState(capa.progress);
  const [implementationNotes, setImplementationNotes] = useState('');
  const [verificationRating, setVerificationRating] = useState(5);
  const [verificationComments, setVerificationComments] = useState('');
  const [showRiskReduction, setShowRiskReduction] = useState(false);

  const getPriorityBadge = (priority: CAPA['priority']) => {
    const priorityMap = {
      low: { label: 'Thấp', color: 'bg-green-100 text-green-800' },
      medium: { label: 'Trung bình', color: 'bg-yellow-100 text-yellow-800' },
      high: { label: 'Cao', color: 'bg-orange-100 text-orange-800' },
      critical: { label: 'Khẩn cấp', color: 'bg-red-600 text-white' },
    };
    return priorityMap[priority];
  };

  const getStatusBadge = (status: CAPA['status']) => {
    const statusMap = {
      'not-started': { label: 'Chưa làm', color: 'bg-gray-100 text-gray-800' },
      'in-progress': { label: 'Đang làm', color: 'bg-blue-100 text-blue-800' },
      'completed': { label: 'Hoàn thành', color: 'bg-green-100 text-green-800' },
      'overdue': { label: 'Quá hạn', color: 'bg-red-100 text-red-800' },
      'verified': { label: 'Đã xác nhận', color: 'bg-green-600 text-white' },
    };
    return statusMap[status];
  };

  const getSourceLabel = (source: CAPA['source']) => {
    const sourceMap = {
      incident: 'Sự cố / Tai nạn',
      'near-miss': 'Near-miss',
      audit: 'Audit / Kiểm toán',
      inspection: 'Kiểm tra hiện trường',
      'risk-assessment': 'Đánh giá rủi ro',
      health: 'Sức khỏe NLĐ',
      other: 'Khác',
    };
    return sourceMap[source];
  };

  const getActionTypeLabel = (type: CAPA['actionType']) => {
    const typeMap = {
      corrective: 'Hành động khắc phục (Corrective)',
      preventive: 'Hành động phòng ngừa (Preventive)',
      both: 'Cả hai (Corrective & Preventive)',
    };
    return typeMap[type];
  };

  const handleUpdateProgress = () => {
    let newStatus: CAPA['status'] = capa.status;

    if (progress === 0) {
      newStatus = 'not-started';
    } else if (progress < 100) {
      newStatus = 'in-progress';
    } else if (progress === 100) {
      newStatus = 'completed';
    }

    onUpdateProgress?.(capa.id, progress, newStatus);
    setIsEditingProgress(false);
  };

  const handleVerify = () => {
    onVerify?.(capa.id, verificationRating, verificationComments);
    if (capa.linkedRiskId && linkedRisk) {
      setShowRiskReduction(true);
    }
  };

  const handleConfirmRiskReduction = (newLikelihood: number, newSeverity: number) => {
    if (capa.linkedRiskId && onReduceRisk) {
      onReduceRisk(capa.id, capa.linkedRiskId, newLikelihood, newSeverity);
    }
    setShowRiskReduction(false);
  };

  const priority = getPriorityBadge(capa.priority);
  const status = getStatusBadge(capa.status);
  const isOverdue = capa.status !== 'completed' && capa.status !== 'verified' && new Date(capa.dueDate) < new Date();

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-background rounded-lg shadow-lg max-w-5xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-background border-b border-border p-6 flex items-center justify-between z-10">
          <div className="flex items-center gap-4">
            <h2>Chi tiết CAPA</h2>
            <span className={`px-3 py-1 rounded text-sm ${status.color}`}>
              {status.label}
            </span>
            {isOverdue && (
              <span className="px-3 py-1 rounded text-sm bg-red-600 text-white">
                Quá hạn
              </span>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-6 space-y-6">
          {linkedRisk && (
            <Card className="p-6 bg-blue-50 border-blue-200">
              <div className="flex items-center justify-between mb-4">
                <h3>Liên kết với Đánh giá Rủi ro</h3>
                {capa.status === 'verified' && onReduceRisk && (
                  <Button size="sm" onClick={() => setShowRiskReduction(true)}>
                    <TrendingDown className="w-4 h-4 mr-2" />
                    Điều chỉnh rủi ro
                  </Button>
                )}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Mã rủi ro</p>
                  <p className="text-blue-900">{linkedRisk.code}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Công việc</p>
                  <p className="text-blue-900">{linkedRisk.activity}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Điểm rủi ro hiện tại</p>
                  <p className="text-2xl text-blue-900">{linkedRisk.riskScore}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Tần suất x Hậu quả</p>
                  <p className="text-blue-900">{linkedRisk.likelihood} x {linkedRisk.severity}</p>
                </div>
              </div>
            </Card>
          )}

          {linkedHealthRecord && (
            <Card className="p-6 bg-green-50 border-green-200">
              <div className="flex items-center justify-between mb-4">
                <h3>Liên kết với Hồ sơ Sức khỏe NLĐ</h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-green-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Nhân viên</p>
                    <p className="text-green-900 font-medium">{linkedHealthRecord.fullName}</p>
                    <p className="text-xs text-green-700">{linkedHealthRecord.employeeCode}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Bộ phận</p>
                  <p className="text-green-900">{linkedHealthRecord.department}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Vị trí công việc</p>
                  <p className="text-green-900">{linkedHealthRecord.position}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Phân loại sức khỏe</p>
                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-xs ${
                    linkedHealthRecord.latestHealthClass === 'I' ? 'bg-green-100 text-green-700 border-green-200' :
                    linkedHealthRecord.latestHealthClass === 'II' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                    linkedHealthRecord.latestHealthClass === 'III' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                    linkedHealthRecord.latestHealthClass === 'IV' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                    'bg-red-100 text-red-700 border-red-200'
                  }`}>
                    Loại {linkedHealthRecord.latestHealthClass}
                  </span>
                </div>
              </div>
            </Card>
          )}

          <Card className="p-6">
            <h3 className="mb-4">Thông tin cơ bản</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Mã CAPA</p>
                <p className="text-primary">{capa.capaCode}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Nguồn phát sinh</p>
                <p>{getSourceLabel(capa.source)}</p>
                {capa.sourceReference && (
                  <p className="text-xs text-muted-foreground mt-1">{capa.sourceReference}</p>
                )}
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Ngày tạo</p>
                <p>{capa.createdDate}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Người tạo</p>
                <p>{capa.createdBy}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Bộ phận</p>
                <p>{capa.department}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Loại hành động</p>
                <Badge variant="outline">{getActionTypeLabel(capa.actionType)}</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Mức độ ưu tiên</p>
                <span className={`px-3 py-1 rounded text-sm ${priority.color}`}>
                  {priority.label}
                </span>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Thời hạn</p>
                <p className={isOverdue ? 'text-red-600' : ''}>{capa.dueDate}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="mb-4">Mô tả vấn đề</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Mô tả vấn đề</p>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="whitespace-pre-wrap">{capa.problemDescription}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Nguyên nhân gốc rễ (Root Cause)</p>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="whitespace-pre-wrap">{capa.rootCause}</p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="mb-4">Hành động đề xuất</h3>
            <div className="p-4 bg-muted rounded-lg">
              <p className="whitespace-pre-wrap">{capa.proposedAction}</p>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="mb-4">Phân công thực hiện</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Người chịu trách nhiệm</p>
                <p>{capa.assignedTo}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Thời hạn hoàn thành</p>
                <p className={isOverdue ? 'text-red-600' : ''}>{capa.dueDate}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3>Tiến độ thực hiện</h3>
              {!isEditingProgress && capa.status !== 'verified' && (
                <Button size="sm" onClick={() => setIsEditingProgress(true)}>
                  Cập nhật tiến độ
                </Button>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Tiến độ hiện tại</span>
                  <span className="text-2xl">{capa.progress}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-4">
                  <div
                    className={`h-4 rounded-full transition-all ${
                      capa.progress === 100 ? 'bg-green-600' : 'bg-blue-600'
                    }`}
                    style={{ width: `${capa.progress}%` }}
                  ></div>
                </div>
              </div>

              {isEditingProgress && (
                <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
                  <div className="space-y-2">
                    <Label htmlFor="progress">Cập nhật tiến độ (%)</Label>
                    <div className="flex items-center gap-4">
                      <input
                        type="range"
                        id="progress"
                        min="0"
                        max="100"
                        step="5"
                        value={progress}
                        onChange={(e) => setProgress(parseInt(e.target.value))}
                        className="flex-1"
                      />
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={progress}
                        onChange={(e) => setProgress(parseInt(e.target.value) || 0)}
                        className="w-20"
                      />
                      <span>%</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="implementationNotes">Ghi chú triển khai</Label>
                    <Textarea
                      id="implementationNotes"
                      value={implementationNotes}
                      onChange={(e) => setImplementationNotes(e.target.value)}
                      placeholder="Mô tả những gì đã thực hiện, khó khăn gặp phải..."
                      rows={3}
                    />
                  </div>

                  <div className="flex gap-2 justify-end">
                    <Button variant="outline" onClick={() => setIsEditingProgress(false)}>
                      Hủy
                    </Button>
                    <Button onClick={handleUpdateProgress}>
                      Lưu tiến độ
                    </Button>
                  </div>
                </div>
              )}

              {capa.implementationDate && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Ngày hoàn thành</p>
                  <p>{capa.implementationDate}</p>
                </div>
              )}
            </div>
          </Card>

          {capa.status === 'completed' && (
            <Card className="p-6">
              <h3 className="mb-4">Đánh giá hiệu quả</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="rating">Xếp hạng hiệu quả (1-10)</Label>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      id="rating"
                      min="1"
                      max="10"
                      value={verificationRating}
                      onChange={(e) => setVerificationRating(parseInt(e.target.value))}
                      className="flex-1"
                    />
                    <Input
                      type="number"
                      min="1"
                      max="10"
                      value={verificationRating}
                      onChange={(e) => setVerificationRating(parseInt(e.target.value) || 1)}
                      className="w-20"
                    />
                    <span>/10</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="verificationComments">Nhận xét đánh giá</Label>
                  <Textarea
                    id="verificationComments"
                    value={verificationComments}
                    onChange={(e) => setVerificationComments(e.target.value)}
                    placeholder="Đánh giá hiệu quả của hành động đã thực hiện..."
                    rows={4}
                  />
                </div>

                <div className="flex gap-2 justify-end">
                  <Button onClick={handleVerify}>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Xác nhận hiệu quả
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {capa.status === 'verified' && (
            <Card className="p-6">
              <h3 className="mb-4">Kết quả đánh giá</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Xếp hạng hiệu quả</p>
                  <div className="flex items-center gap-2">
                    <div className="text-2xl text-green-600">{capa.effectivenessRating}/10</div>
                    <div className="flex-1 bg-muted rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${(capa.effectivenessRating || 0) * 10}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Nhận xét</p>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <p className="whitespace-pre-wrap">{capa.verificationComments}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Người xác nhận</p>
                    <p>{capa.verifiedBy}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Ngày xác nhận</p>
                    <p>{capa.verificationDate}</p>
                  </div>
                </div>
              </div>
            </Card>
          )}

          <Card className="p-6">
            <h3 className="mb-4">Tài liệu đính kèm</h3>
            {capa.evidenceDocuments.length > 0 ? (
              <div className="space-y-2">
                {capa.evidenceDocuments.map((doc, index) => (
                  <div key={index} className="flex items-center gap-2 p-3 bg-muted rounded">
                    <FileText className="w-5 h-5 text-muted-foreground" />
                    <span className="flex-1">{doc.name}</span>
                    <Button size="sm" variant="ghost">
                      Xem
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Chưa có tài liệu đính kèm
              </div>
            )}
            {capa.status !== 'verified' && (
              <div className="mt-4">
                <Button variant="outline" size="sm">
                  <Upload className="w-4 h-4 mr-2" />
                  Tải lên tài liệu
                </Button>
              </div>
            )}
          </Card>
        </div>

        <div className="sticky bottom-0 bg-background border-t border-border p-6 flex gap-3 justify-end">
          <Button variant="outline" onClick={onClose}>
            Đóng
          </Button>
        </div>
      </div>

      {showRiskReduction && linkedRisk && (
        <RiskReductionDialog
          currentLikelihood={linkedRisk.likelihood}
          currentSeverity={linkedRisk.severity}
          currentScore={linkedRisk.riskScore}
          onConfirm={handleConfirmRiskReduction}
          onCancel={() => setShowRiskReduction(false)}
        />
      )}
    </div>
  );
}
