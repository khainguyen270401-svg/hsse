import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { RiskMatrix } from './RiskMatrix';
import { X } from 'lucide-react';

interface RiskReductionDialogProps {
  currentLikelihood: number;
  currentSeverity: number;
  currentScore: number;
  onConfirm: (newLikelihood: number, newSeverity: number) => void;
  onCancel: () => void;
}

export function RiskReductionDialog({
  currentLikelihood,
  currentSeverity,
  currentScore,
  onConfirm,
  onCancel,
}: RiskReductionDialogProps) {
  const [newLikelihood, setNewLikelihood] = useState(currentLikelihood);
  const [newSeverity, setNewSeverity] = useState(currentSeverity);

  const newScore = newLikelihood * newSeverity;
  const reduction = currentScore - newScore;

  const getRiskLevel = (score: number) => {
    if (score >= 20) return { level: 'Rất cao', color: 'bg-red-600 text-white' };
    if (score >= 12) return { level: 'Cao', color: 'bg-orange-500 text-white' };
    if (score >= 6) return { level: 'Trung bình', color: 'bg-yellow-400 text-gray-900' };
    if (score >= 3) return { level: 'Thấp', color: 'bg-green-400 text-gray-900' };
    return { level: 'Rất thấp', color: 'bg-green-200 text-gray-900' };
  };

  const handleConfirm = () => {
    if (newScore < currentScore) {
      onConfirm(newLikelihood, newSeverity);
    }
  };

  const currentRisk = getRiskLevel(currentScore);
  const newRisk = getRiskLevel(newScore);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-background rounded-lg shadow-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-background border-b border-border p-6 flex items-center justify-between">
          <h2>Điều chỉnh mức độ rủi ro sau CAPA</h2>
          <Button variant="ghost" size="sm" onClick={onCancel}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <Card className="p-4">
              <h3 className="mb-3">Mức độ rủi ro hiện tại</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Tần suất (Likelihood):</span>
                  <span>{currentLikelihood}/5</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Hậu quả (Severity):</span>
                  <span>{currentSeverity}/5</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t">
                  <span className="text-sm text-muted-foreground">Điểm rủi ro:</span>
                  <span className={`px-3 py-1 rounded ${currentRisk.color}`}>
                    {currentScore} - {currentRisk.level}
                  </span>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <h3 className="mb-3">Mức độ rủi ro mới (sau CAPA)</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Tần suất (Likelihood):</span>
                  <span>{newLikelihood}/5</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Hậu quả (Severity):</span>
                  <span>{newSeverity}/5</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t">
                  <span className="text-sm text-muted-foreground">Điểm rủi ro:</span>
                  <span className={`px-3 py-1 rounded ${newRisk.color}`}>
                    {newScore} - {newRisk.level}
                  </span>
                </div>
                {reduction > 0 && (
                  <div className="flex justify-between items-center pt-2 border-t border-green-200">
                    <span className="text-sm text-green-700">Giảm:</span>
                    <span className="text-green-700">-{reduction} điểm</span>
                  </div>
                )}
                {reduction === 0 && (
                  <div className="text-sm text-yellow-700 pt-2">
                    ⚠️ Mức độ rủi ro không thay đổi
                  </div>
                )}
                {reduction < 0 && (
                  <div className="text-sm text-red-700 pt-2">
                    ⚠️ Không thể tăng mức độ rủi ro
                  </div>
                )}
              </div>
            </Card>
          </div>

          <Card className="p-6">
            <Label className="mb-4 block">Chọn mức độ rủi ro mới trên ma trận</Label>
            <RiskMatrix
              likelihood={newLikelihood}
              severity={newSeverity}
              onSelect={(l, s) => {
                setNewLikelihood(l);
                setNewSeverity(s);
              }}
            />
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-900">
                💡 <strong>Hướng dẫn:</strong> Click vào ô trên ma trận để chọn mức độ rủi ro mới sau khi các biện pháp
                khắc phục đã được thực hiện. Mức độ rủi ro mới phải thấp hơn hoặc bằng mức độ hiện tại.
              </p>
            </div>
          </Card>
        </div>

        <div className="sticky bottom-0 bg-background border-t border-border p-6 flex gap-3 justify-end">
          <Button variant="outline" onClick={onCancel}>
            Hủy
          </Button>
          <Button onClick={handleConfirm} disabled={reduction <= 0}>
            Xác nhận giảm rủi ro
          </Button>
        </div>
      </div>
    </div>
  );
}
