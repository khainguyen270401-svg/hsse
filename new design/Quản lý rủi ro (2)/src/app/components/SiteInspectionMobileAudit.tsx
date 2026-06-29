import { useState } from 'react';
import type { FC } from 'react';
import {
  InspectionPlan, ChecklistItem, MobileAuditFinding, FindingPhoto,
  FindingSeverity, FindingResolutionLevel, ViolationBehaviorGroup,
  CHECKLIST_RESULT_LABELS, FINDING_SEVERITY_LABELS, FINDING_SEVERITY_COLORS,
  RESOLUTION_LEVEL_LABELS, VIOLATION_BEHAVIOR_LABELS,
  ChecklistResult,
} from './SiteInspectionTypes';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  Camera, CheckCircle, XCircle, AlertTriangle, Smartphone,
  MapPin, Clock, ChevronRight, ChevronLeft, Plus, Image,
  CheckSquare, Square, Send, Eye, Trash2,
} from 'lucide-react';

interface SiteInspectionMobileAuditProps {
  inspection: InspectionPlan;
  onSaveFindings?: (inspectionId: string, findings: MobileAuditFinding[]) => void;
  onComplete?: (inspectionId: string) => void;
}

type AuditStep = 'overview' | 'checklist' | 'findings' | 'summary';

function resultIcon(r: ChecklistResult | undefined) {
  switch (r) {
    case 'compliant': return <CheckCircle className="w-5 h-5 text-green-500" />;
    case 'non-compliant': return <XCircle className="w-5 h-5 text-red-500" />;
    case 'hazard': return <AlertTriangle className="w-5 h-5 text-orange-500" />;
    case 'na': return <span className="text-xs text-gray-500 font-medium">N/A</span>;
    default: return <Square className="w-5 h-5 text-gray-300" />;
  }
}

function resultBg(r: ChecklistResult | undefined) {
  switch (r) {
    case 'compliant': return 'border-green-300 bg-green-50';
    case 'non-compliant': return 'border-red-300 bg-red-50';
    case 'hazard': return 'border-orange-300 bg-orange-50';
    case 'na': return 'border-gray-200 bg-gray-50';
    default: return 'border-border bg-background';
  }
}

// Simulated checklist items for mobile audit
const DEFAULT_AUDIT_ITEMS: ChecklistItem[] = [
  { id: 'a1', category: 'BHLĐ (PPE)', requirement: 'Toàn bộ công nhân đeo đầy đủ PPE', requiresPhoto: true, allowVideo: false, allowFileUpload: false },
  { id: 'a2', category: 'BHLĐ (PPE)', requirement: 'PPE đúng chủng loại, còn hạn sử dụng', requiresPhoto: false, allowVideo: false, allowFileUpload: false },
  { id: 'a3', category: 'Máy móc & Thiết bị', requirement: 'Tấm chắn bảo vệ máy lắp đầy đủ', requiresPhoto: true, allowVideo: false, allowFileUpload: false },
  { id: 'a4', category: 'Máy móc & Thiết bị', requirement: 'Nút dừng khẩn cấp dễ tiếp cận', requiresPhoto: false, allowVideo: false, allowFileUpload: false },
  { id: 'a5', category: 'An toàn điện', requirement: 'Tủ điện đóng kín, biển cảnh báo đầy đủ', requiresPhoto: true, allowVideo: false, allowFileUpload: false },
  { id: 'a6', category: 'Vệ sinh/5S', requirement: 'Lối đi thông thoáng, không bị chắn', requiresPhoto: false, allowVideo: false, allowFileUpload: false },
  { id: 'a7', category: 'Vệ sinh/5S', requirement: 'Khu vực sạch sẽ, không dầu mỡ sàn', requiresPhoto: true, allowVideo: false, allowFileUpload: false },
  { id: 'a8', category: 'PCCC', requirement: 'Bình chữa cháy đúng vị trí, trong hạn', requiresPhoto: false, allowVideo: false, allowFileUpload: false },
  { id: 'a9', category: 'PCCC', requirement: 'Lối thoát hiểm thông thoáng', requiresPhoto: false, allowVideo: false, allowFileUpload: false },
  { id: 'a10', category: 'Quy trình', requirement: 'Quy trình SOP dán tại vị trí làm việc', requiresPhoto: false, allowVideo: false, allowFileUpload: false },
];

interface ItemResult {
  itemId: string;
  result: ChecklistResult;
  notes: string;
  photos: FindingPhoto[];
}

function PhotoAttachArea({ itemId, photos, onAdd, onRemove }: {
  itemId: string;
  photos: FindingPhoto[];
  onAdd: (itemId: string, photo: FindingPhoto) => void;
  onRemove: (itemId: string, photoId: string) => void;
}) {
  const handleSimulateCapture = () => {
    const photo: FindingPhoto = {
      id: `PHO-${Date.now()}`,
      filename: `IMG_${new Date().toISOString().replace(/[:.]/g, '-')}.jpg`,
      capturedAt: new Date().toISOString(),
      notes: '',
    };
    onAdd(itemId, photo);
  };

  return (
    <div className="mt-2">
      <div className="flex flex-wrap gap-2">
        {photos.map((p) => (
          <div key={p.id} className="relative w-16 h-16 bg-gray-100 border border-border rounded-lg flex items-center justify-center group">
            <Image className="w-6 h-6 text-gray-400" />
            <div className="absolute bottom-0 left-0 right-0 bg-black/60 rounded-b-lg p-0.5 hidden group-hover:flex items-center justify-center">
              <button onClick={() => onRemove(itemId, p.id)} className="text-white">
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
              <CheckCircle className="w-3 h-3 text-white" />
            </div>
          </div>
        ))}
        <button
          onClick={handleSimulateCapture}
          className="w-16 h-16 border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center gap-1 hover:border-primary hover:bg-primary/5 transition-colors"
        >
          <Camera className="w-5 h-5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">Chụp</span>
        </button>
      </div>
      {photos.length > 0 && (
        <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
          <CheckCircle className="w-3 h-3" />{photos.length} ảnh đã đính kèm
        </p>
      )}
    </div>
  );
}

export function SiteInspectionMobileAudit({
  inspection,
  onSaveFindings,
  onComplete,
}: SiteInspectionMobileAuditProps) {
  const items = DEFAULT_AUDIT_ITEMS;
  const [step, setStep] = useState<AuditStep>('overview');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [results, setResults] = useState<Map<string, ItemResult>>(new Map());
  const [mobileFindings, setMobileFindings] = useState<MobileAuditFinding[]>([]);
  const [showFindingForm, setShowFindingForm] = useState<string | null>(null);
  const [newFinding, setNewFinding] = useState<Partial<MobileAuditFinding>>({
    severity: 'medium',
    resolutionLevel: 'department',
    behaviorGroup: 'ppe',
    isRepeat: false,
    capaRequired: false,
    photos: [],
  });

  const currentItem = items[currentIdx];
  const currentResult = results.get(currentItem?.id);
  const doneCount = results.size;
  const ncCount = [...results.values()].filter((r) => r.result === 'non-compliant' || r.result === 'hazard').length;
  const photoCount = [...results.values()].reduce((s, r) => s + r.photos.length, 0) +
    mobileFindings.reduce((s, f) => s + f.photos.length, 0);

  const setResult = (itemId: string, result: ChecklistResult) => {
    const prev = results.get(itemId);
    setResults(new Map(results.set(itemId, { itemId, result, notes: prev?.notes || '', photos: prev?.photos || [] })));
    if (result === 'non-compliant' || result === 'hazard') {
      setShowFindingForm(itemId);
    } else {
      setShowFindingForm(null);
    }
  };

  const setNotes = (itemId: string, notes: string) => {
    const prev = results.get(itemId);
    if (prev) setResults(new Map(results.set(itemId, { ...prev, notes })));
  };

  const addPhoto = (itemId: string, photo: FindingPhoto) => {
    const prev = results.get(itemId);
    if (prev) setResults(new Map(results.set(itemId, { ...prev, photos: [...prev.photos, photo] })));
    else setResults(new Map(results.set(itemId, { itemId, result: 'compliant', notes: '', photos: [photo] })));
  };

  const removePhoto = (itemId: string, photoId: string) => {
    const prev = results.get(itemId);
    if (prev) setResults(new Map(results.set(itemId, { ...prev, photos: prev.photos.filter((p) => p.id !== photoId) })));
  };

  const addFindingPhoto = (photo: FindingPhoto) => {
    setNewFinding((prev) => ({ ...prev, photos: [...(prev.photos || []), photo] }));
  };

  const saveFinding = () => {
    if (!showFindingForm) return;
    const item = items.find((i) => i.id === showFindingForm);
    const finding: MobileAuditFinding = {
      id: `MF-${Date.now()}`,
      checklistItemId: showFindingForm,
      checklistItem: item?.requirement || '',
      category: item?.category || '',
      area: inspection.area || inspection.location || '',
      result: results.get(showFindingForm)?.result || 'non-compliant',
      severity: newFinding.severity || 'medium',
      resolutionLevel: newFinding.resolutionLevel || 'department',
      behaviorGroup: newFinding.behaviorGroup || 'ppe',
      description: newFinding.description || item?.requirement || '',
      photos: newFinding.photos || [],
      isRepeat: newFinding.isRepeat || false,
      immediateAction: newFinding.immediateAction,
      responsiblePerson: newFinding.responsiblePerson,
      capaRequired: newFinding.capaRequired || false,
      recordedAt: new Date().toISOString(),
      recordedBy: 'Kiểm tra viên (Mobile)',
      deviceId: 'MOBILE-APP',
    };
    setMobileFindings([...mobileFindings, finding]);
    setShowFindingForm(null);
    setNewFinding({ severity: 'medium', resolutionLevel: 'department', behaviorGroup: 'ppe', isRepeat: false, capaRequired: false, photos: [] });
  };

  const handleComplete = () => {
    onSaveFindings?.(inspection.id, mobileFindings);
    onComplete?.(inspection.id);
    setStep('summary');
  };

  if (step === 'summary') {
    return (
      <div className="space-y-4">
        <div className="bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl p-5">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-10 h-10" />
            <div>
              <h3>Audit hiện trường hoàn thành!</h3>
              <p className="text-sm opacity-80 mt-0.5">{inspection.title}</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <Card className="p-4 text-center">
            <p className="text-3xl text-blue-600">{doneCount}</p>
            <p className="text-xs text-muted-foreground mt-1">Hạng mục đã kiểm tra</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-3xl text-red-600">{ncCount}</p>
            <p className="text-xs text-muted-foreground mt-1">Không đạt / Nguy cơ</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-3xl text-purple-600">{photoCount}</p>
            <p className="text-xs text-muted-foreground mt-1">Ảnh đính kèm</p>
          </Card>
        </div>
        <Card className="p-4">
          <h4 className="mb-3">Các phát hiện đã ghi nhận ({mobileFindings.length})</h4>
          {mobileFindings.length === 0 ? (
            <p className="text-sm text-muted-foreground">Không có phát hiện nào</p>
          ) : (
            <div className="space-y-2">
              {mobileFindings.map((f) => (
                <div key={f.id} className="p-3 border border-border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm">{f.checklistItem}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{f.category}</p>
                    </div>
                    <span className={`text-xs px-1.5 py-0.5 rounded ml-2 shrink-0 ${FINDING_SEVERITY_COLORS[f.severity]}`}>
                      {FINDING_SEVERITY_LABELS[f.severity]}
                    </span>
                  </div>
                  {f.photos.length > 0 && (
                    <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                      <Camera className="w-3 h-3" />{f.photos.length} ảnh
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Mobile header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <Smartphone className="w-4 h-4 opacity-80" />
          <span className="text-sm opacity-80">Audit di động HSSE</span>
        </div>
        <p className="text-sm">{inspection.title}</p>
        <div className="flex items-center gap-3 mt-1">
          <div className="flex items-center gap-1 text-xs opacity-80">
            <MapPin className="w-3 h-3" />
            {inspection.area || inspection.location}
          </div>
          <div className="flex items-center gap-1 text-xs opacity-80">
            <Clock className="w-3 h-3" />
            {new Date().toLocaleString('vi-VN')}
          </div>
        </div>
        {/* Progress bar */}
        <div className="mt-3">
          <div className="flex justify-between text-xs opacity-80 mb-1">
            <span>{doneCount}/{items.length} hạng mục</span>
            <span>{Math.round((doneCount / items.length) * 100)}%</span>
          </div>
          <div className="w-full bg-white/30 rounded-full h-2">
            <div className="bg-white h-2 rounded-full transition-all"
              style={{ width: `${(doneCount / items.length) * 100}%` }} />
          </div>
        </div>
      </div>

      {/* Step tabs */}
      <div className="flex gap-1">
        {[
          { id: 'checklist' as AuditStep, label: 'Checklist' },
          { id: 'findings' as AuditStep, label: `Phát hiện (${mobileFindings.length})` },
        ].map((t) => (
          <button key={t.id} onClick={() => setStep(t.id)}
            className={`flex-1 py-2 rounded-lg text-sm transition-colors
              ${step === t.id ? 'bg-blue-600 text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* CHECKLIST step */}
      {step === 'checklist' && currentItem && (
        <div className="space-y-4">
          {/* Item navigator */}
          <div className="flex items-center gap-2">
            <button onClick={() => setCurrentIdx(Math.max(0, currentIdx - 1))}
              disabled={currentIdx === 0}
              className="p-2 rounded-lg border border-border disabled:opacity-30 hover:bg-muted transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex-1 flex gap-1 overflow-x-auto">
              {items.map((item, idx) => {
                const r = results.get(item.id);
                return (
                  <button key={item.id} onClick={() => setCurrentIdx(idx)}
                    className={`w-8 h-8 rounded-full shrink-0 text-xs flex items-center justify-center transition-colors
                      ${idx === currentIdx ? 'bg-blue-600 text-white' :
                        r?.result === 'compliant' ? 'bg-green-500 text-white' :
                        r?.result === 'non-compliant' ? 'bg-red-500 text-white' :
                        r?.result === 'hazard' ? 'bg-orange-500 text-white' :
                        r?.result === 'na' ? 'bg-gray-300 text-gray-600' :
                        'bg-gray-100 text-gray-500'}`}>
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <button onClick={() => setCurrentIdx(Math.min(items.length - 1, currentIdx + 1))}
              disabled={currentIdx === items.length - 1}
              className="p-2 rounded-lg border border-border disabled:opacity-30 hover:bg-muted transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Current item card */}
          <Card className={`p-5 border-2 ${resultBg(currentResult?.result)}`}>
            <div className="flex items-start gap-3 mb-4">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                <span className="text-xs text-blue-700">{currentIdx + 1}</span>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{currentItem.category}</p>
                <p className="text-sm mt-0.5">{currentItem.requirement}</p>
                {currentItem.requiresPhoto && (
                  <p className="text-xs text-orange-600 mt-1 flex items-center gap-1">
                    <Camera className="w-3 h-3" />Yêu cầu đính kèm ảnh bằng chứng
                  </p>
                )}
              </div>
            </div>

            {/* Result buttons */}
            <div className="grid grid-cols-4 gap-2 mb-4">
              {(['compliant', 'non-compliant', 'hazard', 'na'] as ChecklistResult[]).map((r) => (
                <button key={r} onClick={() => setResult(currentItem.id, r)}
                  className={`py-2 px-1 rounded-lg text-xs border-2 transition-colors flex flex-col items-center gap-1
                    ${currentResult?.result === r
                      ? r === 'compliant' ? 'border-green-500 bg-green-100 text-green-800'
                      : r === 'non-compliant' ? 'border-red-500 bg-red-100 text-red-800'
                      : r === 'hazard' ? 'border-orange-500 bg-orange-100 text-orange-800'
                      : 'border-gray-400 bg-gray-100 text-gray-600'
                      : 'border-border hover:border-primary'}`}>
                  {resultIcon(r)}
                  <span>{CHECKLIST_RESULT_LABELS[r]}</span>
                </button>
              ))}
            </div>

            {/* Notes */}
            <textarea
              value={currentResult?.notes || ''}
              onChange={(e) => setNotes(currentItem.id, e.target.value)}
              placeholder="Ghi chú tại hiện trường..."
              className="w-full px-3 py-2 border border-border rounded-lg bg-background text-sm min-h-[60px] mb-3"
            />

            {/* Photo attachment */}
            <PhotoAttachArea
              itemId={currentItem.id}
              photos={currentResult?.photos || []}
              onAdd={addPhoto}
              onRemove={removePhoto}
            />

            {/* Finding form for NC/Hazard */}
            {showFindingForm === currentItem.id && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg space-y-3">
                <p className="text-sm text-red-800 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Ghi nhận phát hiện — Kết quả: {currentResult?.result === 'hazard' ? 'Nguy cơ' : 'Không phù hợp'}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Mức độ nghiêm trọng</p>
                    <select value={newFinding.severity} onChange={(e) => setNewFinding({ ...newFinding, severity: e.target.value as FindingSeverity })}
                      className="w-full px-2 py-1.5 border border-border rounded bg-background text-sm">
                      {(['low','medium','high','critical'] as FindingSeverity[]).map((s) => (
                        <option key={s} value={s}>{FINDING_SEVERITY_LABELS[s]}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Cấp xử lý</p>
                    <select value={newFinding.resolutionLevel} onChange={(e) => setNewFinding({ ...newFinding, resolutionLevel: e.target.value as FindingResolutionLevel })}
                      className="w-full px-2 py-1.5 border border-border rounded bg-background text-sm">
                      {(['on-site','department','management','board'] as FindingResolutionLevel[]).map((l) => (
                        <option key={l} value={l}>{RESOLUTION_LEVEL_LABELS[l]}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Nhóm hành vi</p>
                    <select value={newFinding.behaviorGroup} onChange={(e) => setNewFinding({ ...newFinding, behaviorGroup: e.target.value as ViolationBehaviorGroup })}
                      className="w-full px-2 py-1.5 border border-border rounded bg-background text-sm">
                      {(Object.keys(VIOLATION_BEHAVIOR_LABELS) as ViolationBehaviorGroup[]).map((bg) => (
                        <option key={bg} value={bg}>{VIOLATION_BEHAVIOR_LABELS[bg]}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Người chịu trách nhiệm</p>
                    <input value={newFinding.responsiblePerson || ''} onChange={(e) => setNewFinding({ ...newFinding, responsiblePerson: e.target.value })}
                      placeholder="Tên / bộ phận"
                      className="w-full px-2 py-1.5 border border-border rounded bg-background text-sm" />
                  </div>
                </div>
                <textarea value={newFinding.description || ''} onChange={(e) => setNewFinding({ ...newFinding, description: e.target.value })}
                  placeholder="Mô tả chi tiết phát hiện..."
                  className="w-full px-3 py-2 border border-border rounded bg-background text-sm min-h-[60px]" />
                <textarea value={newFinding.immediateAction || ''} onChange={(e) => setNewFinding({ ...newFinding, immediateAction: e.target.value })}
                  placeholder="Biện pháp xử lý ngay tại chỗ (nếu có)..."
                  className="w-full px-3 py-2 border border-border rounded bg-background text-sm min-h-[50px]" />
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={newFinding.isRepeat} onChange={(e) => setNewFinding({ ...newFinding, isRepeat: e.target.checked })} />
                    Vi phạm lặp lại
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={newFinding.capaRequired} onChange={(e) => setNewFinding({ ...newFinding, capaRequired: e.target.checked })} />
                    Cần tạo CAPA
                  </label>
                </div>
                {/* Photo for finding */}
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Ảnh bằng chứng phát hiện</p>
                  <PhotoAttachArea
                    itemId="finding"
                    photos={newFinding.photos || []}
                    onAdd={(_, photo) => addFindingPhoto(photo)}
                    onRemove={(_, photoId) => setNewFinding((prev) => ({ ...prev, photos: (prev.photos || []).filter((p) => p.id !== photoId) }))}
                  />
                </div>
                <Button onClick={saveFinding} size="sm" className="w-full bg-red-600 hover:bg-red-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Lưu phát hiện
                </Button>
              </div>
            )}
          </Card>

          {/* Navigate buttons */}
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setCurrentIdx(Math.max(0, currentIdx - 1))} disabled={currentIdx === 0}>
              <ChevronLeft className="w-4 h-4 mr-1" />Trước
            </Button>
            {currentIdx < items.length - 1 ? (
              <Button className="flex-1" onClick={() => setCurrentIdx(currentIdx + 1)}>
                Tiếp<ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={handleComplete}>
                <Send className="w-4 h-4 mr-2" />Hoàn thành
              </Button>
            )}
          </div>
        </div>
      )}

      {/* FINDINGS step */}
      {step === 'findings' && (
        <div className="space-y-3">
          {mobileFindings.length === 0 ? (
            <Card className="p-8 text-center">
              <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-400" />
              <p className="text-muted-foreground">Chưa có phát hiện nào được ghi nhận</p>
              <p className="text-xs text-muted-foreground mt-1">Đánh dấu "Không phù hợp" hoặc "Nguy cơ" trong checklist để tạo phát hiện</p>
            </Card>
          ) : (
            mobileFindings.map((f) => (
              <Card key={f.id} className={`p-4 border-l-4 ${
                f.severity === 'critical' ? 'border-l-red-600' :
                f.severity === 'high' ? 'border-l-orange-500' :
                f.severity === 'medium' ? 'border-l-yellow-500' : 'border-l-green-500'}`}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-sm">{f.checklistItem}</p>
                    <p className="text-xs text-muted-foreground">{f.category} · {f.area}</p>
                  </div>
                  <span className={`text-xs px-1.5 py-0.5 rounded ml-2 shrink-0 ${FINDING_SEVERITY_COLORS[f.severity]}`}>
                    {FINDING_SEVERITY_LABELS[f.severity]}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  <Badge variant="outline" className="text-xs">{VIOLATION_BEHAVIOR_LABELS[f.behaviorGroup]}</Badge>
                  <span className={`text-xs px-1.5 py-0.5 rounded border ${'bg-blue-50 border-blue-200 text-blue-700'}`}>
                    {RESOLUTION_LEVEL_LABELS[f.resolutionLevel]}
                  </span>
                  {f.isRepeat && <Badge variant="outline" className="text-xs text-orange-600 border-orange-300">Lặp lại</Badge>}
                  {f.capaRequired && <Badge variant="outline" className="text-xs text-red-600 border-red-300">Cần CAPA</Badge>}
                </div>
                {f.photos.length > 0 && (
                  <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                    <Camera className="w-3 h-3" />{f.photos.length} ảnh đính kèm
                  </p>
                )}
              </Card>
            ))
          )}
          <Button onClick={handleComplete} className="w-full bg-green-600 hover:bg-green-700 mt-4">
            <Send className="w-4 h-4 mr-2" />
            Gửi kết quả ({doneCount}/{items.length} hạng mục)
          </Button>
        </div>
      )}
    </div>
  );
}
