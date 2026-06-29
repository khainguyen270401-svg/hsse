// ─── Signing Workflow Detail + Electronic Signature ──────────────────────────
import { useState, useRef, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import {
  X, FileSignature, CheckCircle2, XCircle, Clock, AlertTriangle,
  Download, Printer, Paperclip, Users, Activity, Edit2, ChevronRight,
  Shield, Link2, MapPin, Calendar, User, Building2, MessageSquare,
  FileLock2, Pen, Keyboard, BadgeCheck, TriangleAlert, Bell,
  Info, RefreshCw, CheckCheck, Eye, Smartphone, Monitor,
} from 'lucide-react';
import {
  DocumentRecord, Signer, SignerRole,
  DOC_TYPE_LABELS, DOC_TYPE_COLORS, DOC_STATUS_LABELS, DOC_STATUS_COLORS,
  SIGNER_ROLE_LABELS, SIGN_METHOD_LABELS, SignMethod,
  signingProgress, fmtTs,
} from './SigningWorkflowTypes';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmtDate(d?: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('vi-VN');
}

const AUDIT_ACTION_LABELS: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  created:         { label: 'Tạo biên bản', color: 'text-blue-600 bg-blue-50', icon: FileSignature },
  sent_for_signing:{ label: 'Gửi ký', color: 'text-purple-600 bg-purple-50', icon: Users },
  viewed:          { label: 'Đã xem', color: 'text-gray-500 bg-gray-50', icon: Eye },
  signed:          { label: 'Đã ký', color: 'text-green-600 bg-green-50', icon: CheckCircle2 },
  rejected:        { label: 'Từ chối', color: 'text-red-600 bg-red-50', icon: XCircle },
  reminded:        { label: 'Nhắc ký', color: 'text-orange-500 bg-orange-50', icon: Bell },
  locked:          { label: 'Đã khóa', color: 'text-teal-600 bg-teal-50', icon: FileLock2 },
  downloaded:      { label: 'Tải xuống', color: 'text-indigo-600 bg-indigo-50', icon: Download },
  edited:          { label: 'Chỉnh sửa', color: 'text-yellow-600 bg-yellow-50', icon: Edit2 },
};

// ─── Signature Canvas ─────────────────────────────────────────────────────────
function SignatureCanvas({
  onSignatureChange,
}: {
  onSignatureChange: (hasSignature: boolean, dataUrl?: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const [empty, setEmpty] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Guide lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(20, canvas.height - 24);
    ctx.lineTo(canvas.width - 20, canvas.height - 24);
    ctx.stroke();
    ctx.setLineDash([]);
  }, []);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = e.currentTarget.width / rect.width;
    const scaleY = e.currentTarget.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDrawing(true);
    lastPos.current = getPos(e);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !lastPos.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    lastPos.current = pos;
    if (empty) {
      setEmpty(false);
      onSignatureChange(true, canvas.toDataURL());
    }
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
    lastPos.current = null;
    const canvas = canvasRef.current;
    if (canvas && !empty) {
      onSignatureChange(true, canvas.toDataURL());
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(20, canvas.height - 24);
    ctx.lineTo(canvas.width - 20, canvas.height - 24);
    ctx.stroke();
    ctx.setLineDash([]);
    setEmpty(true);
    onSignatureChange(false);
  };

  return (
    <div className="space-y-2">
      <div className="relative rounded-xl overflow-hidden border-2 border-dashed border-primary/30 hover:border-primary/60 transition-colors">
        <canvas
          ref={canvasRef}
          width={480}
          height={160}
          className="w-full block touch-none cursor-crosshair"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        />
        {empty && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <Pen className="w-8 h-8 text-primary/20 mb-1" />
            <p className="text-xs text-muted-foreground/60">Ký tên tại đây (hỗ trợ chuột & cảm ứng)</p>
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" className="h-7 text-xs gap-1 flex-1" onClick={clearCanvas}>
          <RefreshCw className="w-3 h-3" />Xóa & ký lại
        </Button>
        <p className="text-[10px] text-muted-foreground/70 self-center">Phù hợp trên mobile/tablet tại hiện trường</p>
      </div>
    </div>
  );
}

// ─── Signer Row ───────────────────────────────────────────────────────────────
function SignerRow({ signer, isCurrentTurn, isCompleted, onSign }: {
  signer: Signer;
  isCurrentTurn: boolean;
  isCompleted: boolean;
  onSign?: () => void;
}) {
  const statusConfig = {
    signed:   { icon: CheckCircle2, color: 'text-green-600 bg-green-50 border-green-300', label: 'Đã ký' },
    rejected: { icon: XCircle, color: 'text-red-600 bg-red-50 border-red-300', label: 'Từ chối' },
    pending:  { icon: Clock, color: 'text-yellow-600 bg-yellow-50 border-yellow-300 animate-pulse', label: 'Đang chờ' },
    waiting:  { icon: Clock, color: 'text-gray-400 bg-gray-50 border-gray-200', label: 'Chờ lượt' },
  }[signer.status];

  return (
    <div className={`p-4 rounded-xl border transition-all ${
      signer.status === 'signed' ? 'border-green-200 bg-green-50/30' :
      signer.status === 'rejected' ? 'border-red-200 bg-red-50/30' :
      signer.status === 'pending' ? 'border-yellow-200 bg-yellow-50/30' :
      'border-border bg-muted/5 opacity-70'
    }`}>
      <div className="flex items-start gap-3">
        {/* Order indicator */}
        <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 border-2 ${statusConfig.color}`}>
          {signer.status === 'signed' ? <CheckCircle2 className="w-4 h-4" /> :
           signer.status === 'rejected' ? <XCircle className="w-4 h-4" /> :
           <span className="text-xs">{signer.order}</span>}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between flex-wrap gap-1">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm text-foreground">{signer.name}</span>
                <span className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground text-[10px]">
                  {SIGNER_ROLE_LABELS[signer.role]}
                </span>
                {signer.status === 'pending' && isCurrentTurn && (
                  <span className="px-1.5 py-0.5 rounded bg-yellow-100 text-yellow-700 text-[10px] border border-yellow-300">
                    ← Đến lượt ký
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {signer.department || signer.company}
                {signer.phone && <span className="ml-2">📱 {signer.phone}</span>}
              </p>
            </div>
            <span className={`px-2 py-0.5 rounded border text-xs flex-shrink-0 ${statusConfig.color}`}>
              {statusConfig.label}
            </span>
          </div>

          {signer.signedAt && (
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
              <Calendar className="w-3 h-3" />{fmtTs(signer.signedAt)}
              {signer.signMethod && (
                <span className="flex items-center gap-1">
                  <BadgeCheck className="w-3 h-3 text-green-600" />
                  {SIGN_METHOD_LABELS[signer.signMethod]}
                </span>
              )}
              {signer.deviceInfo && <span className="text-[10px] flex items-center gap-0.5"><Monitor className="w-2.5 h-2.5" />{signer.deviceInfo}</span>}
            </p>
          )}

          {signer.comment && (
            <div className={`mt-2 p-2 rounded-lg text-xs flex items-start gap-1.5 ${signer.status === 'rejected' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-blue-50 text-blue-700 border border-blue-100'}`}>
              <MessageSquare className="w-3 h-3 flex-shrink-0 mt-0.5" />
              <span>{signer.comment}</span>
            </div>
          )}
        </div>

        {/* Sign action */}
        {signer.status === 'pending' && !isCompleted && onSign && (
          <Button size="sm" onClick={onSign} className="gap-1 h-8 text-xs flex-shrink-0">
            <Pen className="w-3.5 h-3.5" />Ký ngay
          </Button>
        )}
      </div>
    </div>
  );
}

// ─── Main Detail Component ────────────────────────────────────────────────────
type Tab = 'content' | 'signers' | 'sign' | 'audit';

export function SigningWorkflowDetail({
  doc,
  onClose,
  onSign,
}: {
  doc: DocumentRecord;
  onClose: () => void;
  onSign: (docId: string, signerId: string, comment: string, method: SignMethod) => void;
}) {
  const [activeTab, setActiveTab] = useState<Tab>('content');
  const [signMethod, setSignMethod] = useState<SignMethod>('electronic_handwrite');
  const [signerComment, setSignerComment] = useState('');
  const [hasSignature, setHasSignature] = useState(false);
  const [signatureData, setSignatureData] = useState<string>();
  const [otpValue, setOtpValue] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [signatureName, setSignatureName] = useState('');
  const [signingStage, setSigningStage] = useState<'select_signer' | 'sign' | 'confirm' | 'done'>('select_signer');
  const [activeSigner, setActiveSigner] = useState<Signer | null>(null);
  const [isRejecting, setIsRejecting] = useState(false);

  const { signed, total, pct } = signingProgress(doc);
  const pendingSigners = doc.signers.filter(s => s.status === 'pending');
  const isCompleted = doc.status === 'completed';

  const TABS: { key: Tab; label: string; icon: React.ElementType }[] = [
    { key: 'content', label: 'Nội dung BB', icon: FileSignature },
    { key: 'signers', label: `Danh sách ký (${signed}/${total})`, icon: Users },
    { key: 'sign', label: 'Ký điện tử', icon: Pen },
    { key: 'audit', label: `Nhật ký (${doc.auditLog.length})`, icon: Activity },
  ];

  const canSign = !isCompleted && doc.status !== 'rejected' && pendingSigners.length > 0;

  const handleStartSign = (signer: Signer) => {
    setActiveSigner(signer);
    setSigningStage('sign');
    setActiveTab('sign');
    setHasSignature(false);
    setSignatureData(undefined);
    setSignerComment('');
    setOtpValue('');
    setOtpSent(false);
    setIsRejecting(false);
  };

  const handleConfirmSign = () => {
    if (!activeSigner) return;
    onSign(doc.id, activeSigner.id, signerComment, signMethod);
    setSigningStage('done');
  };

  const progressColor = pct === 100 ? 'bg-green-500' : pct >= 50 ? 'bg-blue-500' : 'bg-yellow-400';

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-background rounded-xl shadow-2xl max-w-4xl w-full max-h-[95vh] overflow-hidden flex flex-col">

        {/* Header */}
        <div className="px-6 py-4 border-b border-border bg-primary/5 flex-shrink-0">
          <div className="flex items-start gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
              isCompleted ? 'bg-green-100' : doc.status === 'rejected' ? 'bg-red-100' : 'bg-primary/10'
            }`}>
              {isCompleted ? <FileLock2 className="w-6 h-6 text-green-600" /> :
               doc.status === 'rejected' ? <XCircle className="w-6 h-6 text-red-600" /> :
               <FileSignature className="w-6 h-6 text-primary" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-0.5">
                <span className="font-mono text-xs text-primary">{doc.docCode}</span>
                <span className={`px-1.5 py-0.5 rounded border text-xs ${DOC_TYPE_COLORS[doc.docType]}`}>{DOC_TYPE_LABELS[doc.docType]}</span>
                <span className={`px-1.5 py-0.5 rounded border text-xs ${DOC_STATUS_COLORS[doc.status]}`}>{DOC_STATUS_LABELS[doc.status]}</span>
                {isCompleted && <span className="px-1.5 py-0.5 rounded bg-green-100 text-green-700 border border-green-300 text-xs flex items-center gap-0.5"><FileLock2 className="w-3 h-3" />Đã khóa – Không thể chỉnh sửa</span>}
              </div>
              <p className="text-sm text-foreground line-clamp-2 mb-1">{doc.title}</p>
              {/* Progress bar */}
              <div className="flex items-center gap-2">
                <div className="w-36 h-2 bg-muted rounded-full overflow-hidden">
                  <div className={`h-2 rounded-full transition-all ${progressColor}`} style={{ width: `${pct}%` }} />
                </div>
                <span className="text-xs text-muted-foreground">{signed}/{total} đã ký</span>
                <span className="text-xs text-muted-foreground">·</span>
                <span className="text-xs text-muted-foreground">Hạn: {fmtDate(doc.deadline)}</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-muted text-muted-foreground">
                  {doc.workflowType === 'sequential' ? '↓ Tuần tự' : '‖ Song song'}
                </span>
              </div>
            </div>
            <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-muted flex-shrink-0 text-muted-foreground">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Rejection banner */}
        {doc.status === 'rejected' && doc.rejectedReason && (
          <div className="px-6 py-2.5 border-b border-red-200 bg-red-50 flex items-start gap-2 flex-shrink-0">
            <XCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-red-700"><strong>Bị từ chối:</strong> {doc.rejectedReason}</p>
          </div>
        )}

        {/* Tabs */}
        <div className="flex border-b border-border flex-shrink-0 bg-background overflow-x-auto">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className={`flex items-center gap-1.5 px-5 py-3 text-xs border-b-2 flex-shrink-0 transition-colors ${activeTab === t.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'} ${t.key === 'sign' && canSign ? 'font-medium' : ''}`}>
              <t.icon className="w-3.5 h-3.5" />{t.label}
              {t.key === 'sign' && canSign && (
                <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse ml-0.5" />
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">

          {/* ══════════ TAB 1 – NỘI DUNG BIÊN BẢN ══════════ */}
          {activeTab === 'content' && (
            <>
              {/* Links */}
              {(doc.incidentRef || doc.contractorRef) && (
                <div className="flex flex-wrap gap-2">
                  {doc.incidentRef && (
                    <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-xs text-blue-700">
                      <Link2 className="w-3.5 h-3.5" />Sự cố: {doc.incidentRef.code} – {doc.incidentRef.title}
                    </span>
                  )}
                  {doc.contractorRef && (
                    <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-purple-200 bg-purple-50 text-xs text-purple-700">
                      <Shield className="w-3.5 h-3.5" />Nhà thầu: {doc.contractorRef.code} – {doc.contractorRef.name}
                    </span>
                  )}
                </div>
              )}

              {/* Document header – formal style */}
              <Card className="p-5 border-2 border-foreground/10">
                <div className="text-center mb-4 pb-3 border-b-2 border-foreground/10">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                  <p className="text-xs text-muted-foreground">Độc lập – Tự do – Hạnh phúc</p>
                  <p className="text-xs text-muted-foreground mt-1">───────</p>
                  <p className="text-lg text-foreground mt-2">{DOC_TYPE_LABELS[doc.docType].toUpperCase()}</p>
                  <p className="font-mono text-xs text-primary">{doc.docCode}</p>
                  <p className="text-xs text-muted-foreground mt-1">Mẫu: {doc.templateName}</p>
                </div>

                <div className="space-y-3">
                  {/* Time + location */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-2.5 rounded-lg bg-muted/10 border border-border">
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mb-0.5"><Calendar className="w-3 h-3" />Thời gian xảy ra</p>
                      <p className="text-sm text-foreground">{fmtTs(doc.incidentTime)}</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-muted/10 border border-border">
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mb-0.5"><MapPin className="w-3 h-3" />Địa điểm</p>
                      <p className="text-sm text-foreground">{doc.incidentLocation}</p>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="p-3 rounded-lg bg-muted/5 border border-border">
                    <p className="text-xs text-muted-foreground mb-1.5">I. DIỄN BIẾN SỰ VIỆC</p>
                    <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">{doc.description}</p>
                  </div>

                  {doc.consequences && (
                    <div className="p-3 rounded-lg bg-red-50/50 border border-red-100">
                      <p className="text-xs text-muted-foreground mb-1.5">II. HẬU QUẢ / THIỆT HẠI</p>
                      <p className="text-sm text-foreground leading-relaxed">{doc.consequences}</p>
                    </div>
                  )}

                  {doc.immediateActions && (
                    <div className="p-3 rounded-lg bg-blue-50/50 border border-blue-100">
                      <p className="text-xs text-muted-foreground mb-1.5">III. BIỆN PHÁP XỬ LÝ NGAY</p>
                      <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">{doc.immediateActions}</p>
                    </div>
                  )}

                  {doc.witnesses.length > 0 && (
                    <div className="p-3 rounded-lg bg-muted/10 border border-border">
                      <p className="text-xs text-muted-foreground mb-1.5">NHÂN CHỨNG CÓ MẶT</p>
                      <div className="flex flex-wrap gap-1.5">
                        {doc.witnesses.map((w, i) => (
                          <span key={i} className="flex items-center gap-1 px-2 py-0.5 rounded border border-border bg-background text-xs text-foreground">
                            <User className="w-3 h-3 text-muted-foreground" />{w}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Signature placeholders */}
                  <div className="border-t-2 border-dashed border-border/50 pt-3">
                    <p className="text-xs text-muted-foreground mb-2">CHỮ KÝ CÁC BÊN</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {doc.signers.map(s => (
                        <div key={s.id} className="text-center p-3 border border-dashed rounded-lg border-border">
                          <p className="text-[10px] text-muted-foreground uppercase mb-2">{SIGNER_ROLE_LABELS[s.role]}</p>
                          {s.status === 'signed' ? (
                            <div>
                              <div className="h-8 flex items-center justify-center">
                                <span className="text-green-600 text-sm" style={{ fontFamily: 'cursive' }}>{s.name.split(' ').pop()}</span>
                              </div>
                              <div className="w-full h-px bg-border mt-1 mb-1" />
                              <p className="text-[10px] text-foreground">{s.name}</p>
                              <p className="text-[10px] text-green-600">{s.signedAt ? fmtDate(s.signedAt) : ''}</p>
                            </div>
                          ) : s.status === 'rejected' ? (
                            <div>
                              <p className="text-red-500 text-xs mt-2">Từ chối ký</p>
                              <div className="w-full h-px bg-border mt-1 mb-1" />
                              <p className="text-[10px] text-foreground">{s.name}</p>
                            </div>
                          ) : (
                            <div>
                              <div className="h-8" />
                              <div className="w-full h-px bg-border mt-1 mb-1" />
                              <p className="text-[10px] text-foreground">{s.name}</p>
                              <p className="text-[10px] text-muted-foreground">Chưa ký</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>

              {/* Attachments */}
              {doc.attachments.length > 0 && (
                <Card className="p-4">
                  <p className="text-sm mb-3 flex items-center gap-2">
                    <Paperclip className="w-4 h-4 text-muted-foreground" />Bằng chứng & Tài liệu đính kèm
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {doc.attachments.map(att => (
                      <div key={att.id} className="flex items-center gap-3 p-2.5 rounded-lg border border-border bg-muted/5 hover:bg-muted/20 cursor-pointer">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${att.fileType === 'image' ? 'bg-blue-100' : att.fileType === 'video' ? 'bg-purple-100' : 'bg-gray-100'}`}>
                          {att.fileType === 'image' ? '🖼' : att.fileType === 'video' ? '🎥' : '📄'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-foreground line-clamp-1">{att.fileName}</p>
                          <p className="text-[10px] text-muted-foreground">{att.fileSize} · {att.uploadedBy}</p>
                          {att.description && <p className="text-[10px] text-muted-foreground italic">{att.description}</p>}
                        </div>
                        <Download className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </>
          )}

          {/* ══════════ TAB 2 – DANH SÁCH KÝ ══════════ */}
          {activeTab === 'signers' && (
            <>
              {/* Workflow summary */}
              <div className={`p-3 rounded-xl border flex items-center gap-3 ${doc.workflowType === 'sequential' ? 'border-blue-200 bg-blue-50/50' : 'border-purple-200 bg-purple-50/50'}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${doc.workflowType === 'sequential' ? 'bg-blue-100' : 'bg-purple-100'}`}>
                  {doc.workflowType === 'sequential' ? <ChevronRight className="w-5 h-5 text-blue-600" /> : <Users className="w-5 h-5 text-purple-600" />}
                </div>
                <div>
                  <p className="text-sm text-foreground">{doc.workflowType === 'sequential' ? 'Ký tuần tự (Sequential)' : 'Ký song song (Parallel)'}</p>
                  <p className="text-xs text-muted-foreground">
                    {doc.workflowType === 'sequential' ? 'Mỗi người ký theo thứ tự. Người sau chỉ nhận sau khi người trước đã ký.' : 'Tất cả người ký nhận đồng thời và có thể ký bất kỳ lúc nào.'}
                  </p>
                </div>
              </div>

              {/* Progress visual */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {doc.signers.map((s, i) => (
                  <div key={s.id} className="flex items-center gap-2 flex-shrink-0">
                    <div className={`flex flex-col items-center gap-1 ${s.status === 'waiting' ? 'opacity-60' : ''}`}>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 text-xs ${
                        s.status === 'signed' ? 'bg-green-100 border-green-400 text-green-700' :
                        s.status === 'rejected' ? 'bg-red-100 border-red-400 text-red-700' :
                        s.status === 'pending' ? 'bg-yellow-100 border-yellow-400 text-yellow-700 ring-2 ring-yellow-200' :
                        'bg-gray-100 border-gray-300 text-gray-400'
                      }`}>
                        {s.status === 'signed' ? '✓' : s.status === 'rejected' ? '✕' : s.order}
                      </div>
                      <p className="text-[10px] text-muted-foreground text-center max-w-[56px] line-clamp-1">{s.name.split(' ').pop()}</p>
                    </div>
                    {i < doc.signers.length - 1 && doc.workflowType === 'sequential' && (
                      <div className={`w-8 h-0.5 ${doc.signers[i + 1].status !== 'waiting' ? 'bg-primary' : 'bg-gray-200'}`} />
                    )}
                  </div>
                ))}
              </div>

              {/* Signer list */}
              <div className="space-y-3">
                {doc.signers.map(s => (
                  <SignerRow
                    key={s.id}
                    signer={s}
                    isCurrentTurn={s.status === 'pending'}
                    isCompleted={isCompleted}
                    onSign={s.status === 'pending' && !isCompleted ? () => handleStartSign(s) : undefined}
                  />
                ))}
              </div>
            </>
          )}

          {/* ══════════ TAB 3 – KÝ ĐIỆN TỬ ══════════ */}
          {activeTab === 'sign' && (
            <>
              {isCompleted ? (
                <div className="py-12 text-center text-green-600 flex flex-col items-center gap-3">
                  <FileLock2 className="w-16 h-16 opacity-60" />
                  <p className="text-lg">Biên bản đã hoàn tất và được khóa</p>
                  <p className="text-sm text-muted-foreground">Tất cả {total} người đã ký. Tài liệu không thể chỉnh sửa.</p>
                  <Button variant="outline" className="gap-2"><Download className="w-4 h-4" />Tải PDF đã ký</Button>
                </div>
              ) : doc.status === 'rejected' ? (
                <div className="py-12 text-center text-red-600 flex flex-col items-center gap-3">
                  <XCircle className="w-16 h-16 opacity-60" />
                  <p className="text-lg">Biên bản đã bị từ chối</p>
                  <p className="text-sm text-muted-foreground max-w-sm">Cần xem lại nội dung và tạo lại biên bản mới sau khi điều chỉnh.</p>
                </div>
              ) : signingStage === 'done' ? (
                <div className="py-12 text-center text-green-600 flex flex-col items-center gap-3">
                  <CheckCheck className="w-16 h-16 opacity-60" />
                  <p className="text-lg">Đã ký thành công!</p>
                  <p className="text-sm text-muted-foreground">Chữ ký điện tử đã được ghi nhận và lưu vào hệ thống.</p>
                  <Button onClick={onClose} className="gap-2 mt-2">Đóng</Button>
                </div>
              ) : signingStage === 'select_signer' ? (
                <div className="space-y-4">
                  <div className="p-3 rounded-xl border border-blue-200 bg-blue-50/50 flex items-start gap-2 text-xs text-blue-700">
                    <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <p>Chọn người ký đang đến lượt bên dưới để tiến hành ký điện tử. Đối với ký song song, bất kỳ người nào cũng có thể ký bất kỳ lúc nào.</p>
                  </div>
                  {pendingSigners.length === 0 ? (
                    <div className="py-8 text-center text-muted-foreground text-sm">
                      <Clock className="w-10 h-10 mx-auto mb-2 opacity-20" />
                      <p>Chưa đến lượt ký hoặc biên bản đang chờ người khác ký trước.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {pendingSigners.map(s => (
                        <div key={s.id} className="p-4 rounded-xl border border-yellow-200 bg-yellow-50/30 flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-yellow-100 border-2 border-yellow-400 text-yellow-700 text-sm flex-shrink-0">
                            {s.order}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm text-foreground">{s.name}</p>
                            <p className="text-xs text-muted-foreground">{SIGNER_ROLE_LABELS[s.role]} · {s.department || s.company}</p>
                          </div>
                          <Button size="sm" onClick={() => handleStartSign(s)} className="gap-1.5 h-8">
                            <Pen className="w-3.5 h-3.5" />Ký ngay
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                // ── Signing form ──
                <div className="space-y-5">
                  {/* Who is signing */}
                  {activeSigner && (
                    <div className="p-3 rounded-xl border border-primary/30 bg-primary/5 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center bg-primary/10 border-2 border-primary/30 text-primary text-sm flex-shrink-0">
                        {activeSigner.order}
                      </div>
                      <div>
                        <p className="text-sm text-foreground">{activeSigner.name}</p>
                        <p className="text-xs text-muted-foreground">{SIGNER_ROLE_LABELS[activeSigner.role]} · {activeSigner.department || activeSigner.company}</p>
                      </div>
                      <span className="ml-auto px-2 py-0.5 rounded bg-yellow-100 text-yellow-700 text-xs border border-yellow-300">Đến lượt ký</span>
                    </div>
                  )}

                  {/* Sign method selector */}
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Hình thức xác nhận</p>
                    <div className="grid grid-cols-3 gap-2">
                      {([
                        { m: 'electronic_handwrite' as SignMethod, label: 'Ký tay điện tử', icon: Pen, desc: 'Vẽ chữ ký tay' },
                        { m: 'digital_cert' as SignMethod, label: 'Chữ ký số', icon: BadgeCheck, desc: 'USB Token / Cert' },
                        { m: 'otp_sms' as SignMethod, label: 'OTP xác nhận', icon: Smartphone, desc: 'Mã OTP qua SMS' },
                      ]).map(opt => (
                        <button key={opt.m} onClick={() => setSignMethod(opt.m)}
                          className={`p-3 rounded-xl border-2 text-left transition-all ${signMethod === opt.m ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}>
                          <opt.icon className={`w-5 h-5 mb-1.5 ${signMethod === opt.m ? 'text-primary' : 'text-muted-foreground'}`} />
                          <p className="text-xs text-foreground">{opt.label}</p>
                          <p className="text-[10px] text-muted-foreground">{opt.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Signature area based on method */}
                  {signMethod === 'electronic_handwrite' && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                        <Pen className="w-3.5 h-3.5" />Khu vực ký tay điện tử
                        <span className="ml-auto text-[10px] text-primary flex items-center gap-1"><Smartphone className="w-3 h-3" />Hỗ trợ cảm ứng</span>
                      </p>
                      <SignatureCanvas onSignatureChange={(has, data) => { setHasSignature(has); setSignatureData(data); }} />
                    </div>
                  )}

                  {signMethod === 'digital_cert' && (
                    <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 space-y-3">
                      <div className="flex items-center gap-2 text-blue-700">
                        <BadgeCheck className="w-5 h-5" />
                        <p className="text-sm">Ký bằng Chứng chỉ số (USB Token)</p>
                      </div>
                      <div className="p-3 rounded-lg bg-blue-100/50 text-xs text-blue-600 space-y-1">
                        <p>1. Cắm USB Token chứa chứng chỉ số vào thiết bị</p>
                        <p>2. Nhập PIN của USB Token bên dưới</p>
                        <p>3. Nhấn "Xác nhận ký" để hoàn tất</p>
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground mb-1 block">PIN USB Token</label>
                        <input type="password" maxLength={8} placeholder="●●●●●●●●"
                          className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary tracking-widest text-center"
                          onChange={e => setHasSignature(e.target.value.length >= 4)} />
                      </div>
                      <p className="text-[10px] text-blue-600">Chứng chỉ mô phỏng: CertToken-2024-XXXX · {activeSigner?.name}</p>
                    </div>
                  )}

                  {signMethod === 'otp_sms' && (
                    <div className="p-4 rounded-xl border border-green-200 bg-green-50/50 space-y-3">
                      <div className="flex items-center gap-2 text-green-700">
                        <Smartphone className="w-5 h-5" />
                        <p className="text-sm">Xác nhận qua OTP SMS</p>
                      </div>
                      <p className="text-xs text-green-600">
                        Mã OTP sẽ được gửi đến số: <strong>{activeSigner?.phone || '+84 9xx xxx xxx'}</strong>
                      </p>
                      {!otpSent ? (
                        <Button size="sm" onClick={() => setOtpSent(true)} className="w-full gap-2">
                          <Smartphone className="w-4 h-4" />Gửi mã OTP
                        </Button>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-xs text-green-700 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" />OTP đã gửi (mô phỏng: 123456)</p>
                          <label className="text-xs text-muted-foreground block">Nhập mã OTP (6 chữ số)</label>
                          <input type="text" maxLength={6} placeholder="_ _ _ _ _ _"
                            value={otpValue} onChange={e => { setOtpValue(e.target.value); setHasSignature(e.target.value === '123456'); }}
                            className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary tracking-[0.5em] text-center font-mono" />
                          {otpValue.length === 6 && otpValue !== '123456' && (
                            <p className="text-xs text-red-600">Mã OTP không đúng. Thử lại.</p>
                          )}
                          {hasSignature && <p className="text-xs text-green-600 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" />OTP hợp lệ!</p>}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Comment */}
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" />Ý kiến khi ký (tùy chọn)
                    </label>
                    <textarea rows={2} value={signerComment} onChange={e => setSignerComment(e.target.value)}
                      placeholder="Nhập ý kiến, ghi chú hoặc điều kiện khi ký..."
                      className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary resize-none" />
                  </div>

                  {/* Reject option */}
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="reject-check" checked={isRejecting} onChange={e => setIsRejecting(e.target.checked)} className="rounded" />
                    <label htmlFor="reject-check" className="text-xs text-red-600 cursor-pointer">Từ chối ký biên bản này</label>
                  </div>
                  {isRejecting && (
                    <div className="p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700">
                      <p className="mb-1 flex items-center gap-1"><TriangleAlert className="w-3.5 h-3.5" />Vui lòng nêu rõ lý do từ chối trong ô Ý kiến bên trên.</p>
                    </div>
                  )}

                  {/* Sign actions */}
                  <div className="flex gap-2 pt-1">
                    <Button
                      className={`flex-1 gap-2 ${isRejecting ? 'bg-red-600 hover:bg-red-700' : ''}`}
                      disabled={!hasSignature && signMethod === 'electronic_handwrite' && !isRejecting}
                      onClick={handleConfirmSign}>
                      {isRejecting ? <><XCircle className="w-4 h-4" />Xác nhận Từ chối</> : <><CheckCircle2 className="w-4 h-4" />Xác nhận Ký</>}
                    </Button>
                    <Button variant="outline" onClick={() => { setSigningStage('select_signer'); setActiveSigner(null); }}>Quay lại</Button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ══════════ TAB 4 – NHẬT KÝ KIỂM TOÁN ══════════ */}
          {activeTab === 'audit' && (
            <div className="space-y-1.5">
              <div className="p-2.5 rounded-xl border border-blue-200 bg-blue-50/50 flex items-start gap-2 text-xs text-blue-700">
                <Activity className="w-4 h-4 flex-shrink-0 mt-0.5" />
                Nhật ký kiểm toán đầy đủ – Mọi hành động được ghi lại tự động và không thể chỉnh sửa.
              </div>
              {doc.auditLog.map((entry, idx) => {
                const cfg = AUDIT_ACTION_LABELS[entry.action] || { label: entry.action, color: 'text-gray-600 bg-gray-50', icon: Activity };
                const Icon = cfg.icon;
                const isLast = idx === doc.auditLog.length - 1;
                return (
                  <div key={entry.id} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border ${cfg.color}`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      {!isLast && <div className="w-0.5 bg-border flex-1 mt-1 min-h-[16px]" />}
                    </div>
                    <div className="pb-3 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] ${cfg.color}`}>{cfg.label}</span>
                        <span className="text-xs text-foreground">{entry.actor}</span>
                        {entry.actorRole && <span className="text-[10px] text-muted-foreground">({entry.actorRole})</span>}
                        <span className="text-[10px] text-muted-foreground ml-auto">{fmtTs(entry.timestamp)}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{entry.details}</p>
                      {entry.ipAddress && (
                        <p className="text-[10px] text-muted-foreground/60 flex items-center gap-0.5 mt-0.5">
                          <Monitor className="w-2.5 h-2.5" />IP: {entry.ipAddress}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-border flex items-center justify-between flex-shrink-0 bg-muted/5">
          <div className="flex gap-2">
            {isCompleted && (
              <Button variant="outline" size="sm" className="gap-1 h-8 text-xs">
                <Download className="w-3.5 h-3.5" />PDF đã ký
              </Button>
            )}
            <Button variant="outline" size="sm" className="gap-1 h-8 text-xs">
              <Printer className="w-3.5 h-3.5" />In biên bản
            </Button>
            {!isCompleted && doc.status !== 'rejected' && (
              <Button variant="outline" size="sm" className="gap-1 h-8 text-xs text-orange-600 border-orange-300">
                <Bell className="w-3.5 h-3.5" />Nhắc ký
              </Button>
            )}
          </div>
          <Button variant="outline" size="sm" onClick={onClose}>Đóng</Button>
        </div>
      </div>
    </div>
  );
}
