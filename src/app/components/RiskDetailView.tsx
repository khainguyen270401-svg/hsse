import { RiskAssessment } from './RiskAssessmentForm';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { RiskMatrix } from './RiskMatrix';
import { X, CheckCircle, XCircle, Send, ListTodo } from 'lucide-react';

interface RiskDetailViewProps {
  risk: RiskAssessment;
  onClose: () => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onCreateCAPA?: (riskId: string) => void;
}

export function RiskDetailView({ risk, onClose, onApprove, onReject, onCreateCAPA }: RiskDetailViewProps) {
  const getRiskLevelInfo = (score: number) => {
    if (score >= 20) return { level: 'Rất cao', color: 'bg-red-600', textColor: 'text-white' };
    if (score >= 12) return { level: 'Cao', color: 'bg-orange-500', textColor: 'text-white' };
    if (score >= 6) return { level: 'Trung bình', color: 'bg-yellow-400', textColor: 'text-gray-900' };
    if (score >= 3) return { level: 'Thấp', color: 'bg-green-400', textColor: 'text-gray-900' };
    return { level: 'Rất thấp', color: 'bg-green-200', textColor: 'text-gray-900' };
  };

  const getStatusBadge = (status: RiskAssessment['status']) => {
    const statusMap = {
      draft: { label: 'Nháp', variant: 'outline' as const },
      pending_approval: { label: 'Chờ phê duyệt', variant: 'secondary' as const },
      approved: { label: 'Đã phê duyệt', variant: 'default' as const },
      rejected: { label: 'Từ chối', variant: 'destructive' as const },
    };
    return statusMap[status];
  };

  const riskLevel = getRiskLevelInfo(risk.riskScore);
  const status = getStatusBadge(risk.status);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-background rounded-lg shadow-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-background border-b border-border p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h2>Chi tiết đánh giá rủi ro</h2>
            <Badge variant={status.variant}>{status.label}</Badge>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-6 space-y-6">
          <Card className="p-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Mã đánh giá</p>
                <p className="text-primary">{risk.id}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Ngày đánh giá</p>
                <p>{risk.assessmentDate}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Người đánh giá</p>
                <p>{risk.assessor}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Khu vực</p>
                <p>{risk.area}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="mb-4">Thông tin công việc</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Tên công việc / Hoạt động</p>
                <p>{risk.activityName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Mô tả công việc</p>
                <p className="whitespace-pre-wrap">{risk.workDescription}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="mb-4">Mối nguy & Hậu quả</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Loại mối nguy</p>
                <Badge variant="outline">{risk.hazardType}</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Mô tả mối nguy</p>
                <p className="whitespace-pre-wrap">{risk.hazardDescription}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Hậu quả tiềm ẩn</p>
                <p className="whitespace-pre-wrap">{risk.potentialConsequences}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="mb-4">Đánh giá rủi ro</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <RiskMatrix
                  likelihood={risk.likelihood}
                  severity={risk.severity}
                  readOnly
                />
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground mb-2">Tần suất (Likelihood)</p>
                  <p className="text-2xl">{risk.likelihood}/5</p>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground mb-2">Mức độ hậu quả (Severity)</p>
                  <p className="text-2xl">{risk.severity}/5</p>
                </div>
                <div className={`p-4 rounded-lg ${riskLevel.color} ${riskLevel.textColor}`}>
                  <p className="text-sm mb-2 opacity-90">Điểm rủi ro & Mức độ</p>
                  <p className="text-2xl">{risk.riskScore} - {riskLevel.level}</p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="mb-4">Biện pháp kiểm soát</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Biện pháp kiểm soát hiện tại</p>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="whitespace-pre-wrap">{risk.currentControls || 'Chưa có thông tin'}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Biện pháp kiểm soát đề xuất</p>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="whitespace-pre-wrap">{risk.proposedControls || 'Chưa có thông tin'}</p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="mb-4">Quy trình phê duyệt</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div className="flex-1">
                  <p>Tổ trưởng / Người đánh giá</p>
                  <p className="text-sm text-muted-foreground">{risk.assessor} - Đã hoàn thành</p>
                </div>
              </div>
              <div className="ml-4 w-0.5 h-8 bg-border"></div>
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  risk.status === 'pending_approval' || risk.status === 'approved'
                    ? 'bg-blue-100'
                    : 'bg-gray-100'
                }`}>
                  <CheckCircle className={`w-5 h-5 ${
                    risk.status === 'approved'
                      ? 'text-green-600'
                      : 'text-gray-400'
                  }`} />
                </div>
                <div className="flex-1">
                  <p>Lãnh đạo Nhà máy</p>
                  <p className="text-sm text-muted-foreground">
                    {risk.status === 'approved' ? 'Đã phê duyệt' :
                     risk.status === 'pending_approval' ? 'Chờ phê duyệt' : 'Chưa gửi'}
                  </p>
                </div>
              </div>
              <div className="ml-4 w-0.5 h-8 bg-border"></div>
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  risk.status === 'approved' ? 'bg-blue-100' : 'bg-gray-100'
                }`}>
                  <CheckCircle className={`w-5 h-5 ${
                    risk.status === 'approved' ? 'text-green-600' : 'text-gray-400'
                  }`} />
                </div>
                <div className="flex-1">
                  <p>Phòng An toàn - Môi trường</p>
                  <p className="text-sm text-muted-foreground">
                    {risk.status === 'approved' ? 'Đã phê duyệt' : 'Chờ phê duyệt'}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="sticky bottom-0 bg-background border-t border-border p-6 flex gap-3 justify-between">
          <div>
            {risk.riskScore >= 12 && onCreateCAPA && (
              <Button variant="outline" onClick={() => onCreateCAPA(risk.id)}>
                <ListTodo className="w-4 h-4 mr-2" />
                Tạo CAPA từ rủi ro này
              </Button>
            )}
          </div>
          <div className="flex gap-3">
            {risk.status === 'pending_approval' && onApprove && onReject && (
              <>
                <Button variant="destructive" onClick={() => onReject(risk.id)}>
                  <XCircle className="w-4 h-4 mr-2" />
                  Từ chối
                </Button>
                <Button onClick={() => onApprove(risk.id)}>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Phê duyệt
                </Button>
              </>
            )}
            {risk.status === 'draft' && (
              <Button>
                <Send className="w-4 h-4 mr-2" />
                Gửi phê duyệt
              </Button>
            )}
            <Button variant="outline" onClick={onClose}>
              Đóng
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
