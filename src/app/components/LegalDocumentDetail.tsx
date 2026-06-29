// ─── Legal Document Detail View ──────────────────────────────────────────────
import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import {
  X, Edit, Trash2, Download, ChevronDown, ChevronUp,
  CheckCircle2, AlertTriangle, XCircle, Clock, Plus,
  Calendar, Building2, FileText, ClipboardCheck, Scale,
  Save,
} from 'lucide-react';
import {
  LegalDocument,
  Clause,
  ClauseComplianceStatus,
  ClauseRequirement,
  DOCUMENT_TYPE_LABELS,
  DOCUMENT_TYPE_COLORS,
  CLAUSE_STATUS_LABELS,
  CLAUSE_STATUS_COLORS,
  FREQUENCY_LABELS,
  fmtDate,
  getDaysUntil,
  generateClauseCode,
} from './LegalDocumentTypes';

// ─── Clause Card ─────────────────────────────────────────────────────────────
function ClauseCard({
  clause,
  onUpdate,
  onDelete,
}: {
  clause: Clause;
  onUpdate: (updated: Clause) => void;
  onDelete: () => void;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedClause, setEditedClause] = useState<Clause>(clause);

  const handleSave = () => {
    onUpdate(editedClause);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedClause(clause);
    setIsEditing(false);
  };

  const handleAddRequirement = () => {
    const newReq: ClauseRequirement = {
      id: `REQ-${Date.now()}`,
      description: '',
      isMandatory: true,
      frequency: 'once',
    };
    setEditedClause(prev => ({
      ...prev,
      requirements: [...prev.requirements, newReq],
    }));
  };

  const handleUpdateRequirement = (index: number, updated: ClauseRequirement) => {
    setEditedClause(prev => ({
      ...prev,
      requirements: prev.requirements.map((r, i) => i === index ? updated : r),
    }));
  };

  const handleDeleteRequirement = (index: number) => {
    setEditedClause(prev => ({
      ...prev,
      requirements: prev.requirements.filter((_, i) => i !== index),
    }));
  };

  const statusColor = CLAUSE_STATUS_COLORS[clause.complianceStatus];
  const completedReqs = clause.requirements.filter(r => r.isCompleted).length;
  const totalReqs = clause.requirements.length;
  const reqProgress = totalReqs > 0 ? (completedReqs / totalReqs) * 100 : 0;

  return (
    <Card className="overflow-hidden">
      {/* Header */}
      <div className="p-4 bg-muted/30 border-b">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-sm font-semibold text-primary">{clause.code}</span>
              <span className={`px-2 py-0.5 rounded border text-xs ${statusColor}`}>
                {CLAUSE_STATUS_LABELS[clause.complianceStatus]}
              </span>
            </div>
            <h4 className="font-medium">{clause.title}</h4>
          </div>
          <div className="flex items-center gap-1">
            {!isEditing ? (
              <>
                <Button variant="ghost" size="icon" className="w-8 h-8" onClick={() => setIsEditing(true)}>
                  <Edit className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="w-8 h-8 text-red-500 hover:text-red-600" onClick={onDelete}>
                  <Trash2 className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="w-8 h-8" onClick={() => setIsExpanded(!isExpanded)}>
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={handleCancel}>
                  Hủy
                </Button>
                <Button size="sm" onClick={handleSave}>
                  <Save className="w-4 h-4 mr-1" />Lưu
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Progress bar */}
        {totalReqs > 0 && (
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Yêu cầu: {completedReqs}/{totalReqs}</span>
              <span>{Math.round(reqProgress)}%</span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all"
                style={{ width: `${reqProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Assessment info */}
        {clause.lastAssessmentDate && (
          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
            <span>Đánh giá: {fmtDate(clause.lastAssessmentDate)}</span>
            {clause.nextAssessmentDate && (
              <span className={getDaysUntil(clause.nextAssessmentDate) <= 7 ? 'text-red-600 font-medium' : ''}>
                Đánh giá tiếp: {fmtDate(clause.nextAssessmentDate)}
              </span>
            )}
            {clause.assessor && <span>Người đánh giá: {clause.assessor}</span>}
          </div>
        )}
      </div>

      {/* Content */}
      {isExpanded && (
        <div className="p-4 space-y-4">
          {/* Nội dung */}
          <div>
            <h5 className="text-xs font-semibold uppercase text-muted-foreground mb-1">Nội dung điều khoản</h5>
            {isEditing ? (
              <textarea
                className="w-full p-2 border rounded-md text-sm"
                rows={3}
                value={editedClause.content}
                onChange={e => setEditedClause(prev => ({ ...prev, content: e.target.value }))}
              />
            ) : (
              <p className="text-sm text-muted-foreground">{clause.content}</p>
            )}
          </div>

          {/* Yêu cầu cụ thể */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h5 className="text-xs font-semibold uppercase text-muted-foreground">
                Yêu cầu cần thực hiện ({clause.requirements.length})
              </h5>
              {isEditing && (
                <Button variant="outline" size="sm" onClick={handleAddRequirement}>
                  <Plus className="w-3 h-3 mr-1" />Thêm yêu cầu
                </Button>
              )}
            </div>
            <div className="space-y-2">
              {clause.requirements.map((req, index) => (
                <div key={req.id} className="flex items-start gap-2 p-2 bg-muted/30 rounded-md">
                  {isEditing ? (
                    <>
                      <input
                        type="checkbox"
                        checked={req.isCompleted || false}
                        onChange={e => handleUpdateRequirement(index, { ...req, isCompleted: e.target.checked, completedDate: e.target.checked ? new Date().toISOString().split('T')[0] : undefined })}
                        className="mt-1"
                      />
                      <div className="flex-1 space-y-1">
                        <input
                          type="text"
                          className="w-full p-1 border rounded text-sm"
                          value={req.description}
                          onChange={e => handleUpdateRequirement(index, { ...req, description: e.target.value })}
                          placeholder="Mô tả yêu cầu..."
                        />
                        <div className="flex gap-2">
                          <select
                            className="border rounded text-xs p-1"
                            value={req.frequency || 'once'}
                            onChange={e => handleUpdateRequirement(index, { ...req, frequency: e.target.value as any })}
                          >
                            {Object.entries(FREQUENCY_LABELS).map(([k, v]) => (
                              <option key={k} value={k}>{v}</option>
                            ))}
                          </select>
                          <input
                            type="date"
                            className="border rounded text-xs p-1"
                            value={req.deadline || ''}
                            onChange={e => handleUpdateRequirement(index, { ...req, deadline: e.target.value })}
                          />
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" className="w-6 h-6 text-red-500" onClick={() => handleDeleteRequirement(index)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </>
                  ) : (
                    <>
                      <div className={`w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 mt-0.5 ${req.isCompleted ? 'bg-green-100 border-green-300' : 'bg-white border-gray-300'}`}>
                        {req.isCompleted && <CheckCircle2 className="w-4 h-4 text-green-600" />}
                      </div>
                      <div className="flex-1">
                        <p className={`text-sm ${req.isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                          {req.description}
                        </p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                          {req.frequency && <span>{FREQUENCY_LABELS[req.frequency]}</span>}
                          {req.deadline && (
                            <span className={getDaysUntil(req.deadline) < 0 ? 'text-red-600' : getDaysUntil(req.deadline) <= 7 ? 'text-yellow-600' : ''}>
                              Hạn: {fmtDate(req.deadline)}
                            </span>
                          )}
                          {req.responsiblePerson && <span>Phụ trách: {req.responsiblePerson}</span>}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ))}
              {clause.requirements.length === 0 && (
                <p className="text-sm text-muted-foreground italic py-2">Chưa có yêu cầu nào được khai báo</p>
              )}
            </div>
          </div>

          {/* Phát hiện & Hành động khắc phục */}
          {(clause.findings || clause.correctiveActions || isEditing) && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <h5 className="text-xs font-semibold uppercase text-muted-foreground mb-1">Phát hiện</h5>
                {isEditing ? (
                  <textarea
                    className="w-full p-2 border rounded-md text-sm"
                    rows={2}
                    value={editedClause.findings || ''}
                    onChange={e => setEditedClause(prev => ({ ...prev, findings: e.target.value }))}
                    placeholder="Ghi chép phát hiện..."
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">{clause.findings || '—'}</p>
                )}
              </div>
              <div>
                <h5 className="text-xs font-semibold uppercase text-muted-foreground mb-1">Hành động khắc phục</h5>
                {isEditing ? (
                  <textarea
                    className="w-full p-2 border rounded-md text-sm"
                    rows={2}
                    value={editedClause.correctiveActions || ''}
                    onChange={e => setEditedClause(prev => ({ ...prev, correctiveActions: e.target.value }))}
                    placeholder="Mô tả hành động cần thực hiện..."
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">{clause.correctiveActions || '—'}</p>
                )}
              </div>
            </div>
          )}

          {/* Thông tin đánh giá */}
          {isEditing && (
            <div className="grid grid-cols-3 gap-3">
              <div>
                <h5 className="text-xs font-semibold uppercase text-muted-foreground mb-1">Ngày đánh giá cuối</h5>
                <input
                  type="date"
                  className="w-full p-2 border rounded-md text-sm"
                  value={editedClause.lastAssessmentDate || ''}
                  onChange={e => setEditedClause(prev => ({ ...prev, lastAssessmentDate: e.target.value }))}
                />
              </div>
              <div>
                <h5 className="text-xs font-semibold uppercase text-muted-foreground mb-1">Ngày đánh giá tiếp</h5>
                <input
                  type="date"
                  className="w-full p-2 border rounded-md text-sm"
                  value={editedClause.nextAssessmentDate || ''}
                  onChange={e => setEditedClause(prev => ({ ...prev, nextAssessmentDate: e.target.value }))}
                />
              </div>
              <div>
                <h5 className="text-xs font-semibold uppercase text-muted-foreground mb-1">Người đánh giá</h5>
                <input
                  type="text"
                  className="w-full p-2 border rounded-md text-sm"
                  value={editedClause.assessor || ''}
                  onChange={e => setEditedClause(prev => ({ ...prev, assessor: e.target.value }))}
                  placeholder="Tên người đánh giá..."
                />
              </div>
            </div>
          )}

          {/* Trạng thái tuân thủ */}
          <div>
            <h5 className="text-xs font-semibold uppercase text-muted-foreground mb-1">Trạng thái tuân thủ</h5>
            <div className="flex flex-wrap gap-2">
              {(['compliant', 'partial', 'non_compliant', 'not_assessed'] as ClauseComplianceStatus[]).map(status => (
                <button
                  key={status}
                  type="button"
                  onClick={() => isEditing && setEditedClause(prev => ({ ...prev, complianceStatus: status }))}
                  disabled={!isEditing}
                  className={`px-3 py-1.5 rounded border text-xs font-medium transition-colors cursor-pointer ${
                    (isEditing ? editedClause.complianceStatus : clause.complianceStatus) === status
                      ? CLAUSE_STATUS_COLORS[status] + ' border-current'
                      : 'bg-white text-muted-foreground hover:bg-muted'
                  } ${!isEditing ? 'cursor-default' : ''}`}
                >
                  {CLAUSE_STATUS_LABELS[status]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
interface LegalDocumentDetailProps {
  document: LegalDocument;
  onClose: () => void;
  onEdit: () => void;
  onClauseUpdate: (clauses: Clause[]) => void;
}

export function LegalDocumentDetail({ document, onClose, onEdit, onClauseUpdate }: LegalDocumentDetailProps) {
  const [showAddClause, setShowAddClause] = useState(false);
  const [newClause, setNewClause] = useState<Partial<Clause>>({
    code: generateClauseCode(document.clauses),
    title: '',
    content: '',
    requirements: [],
    complianceStatus: 'not_assessed',
    compliancePercentage: 0,
  });

  const handleAddClause = () => {
    if (!newClause.title || !newClause.content) return;
    
    const clause: Clause = {
      id: `CL-${Date.now()}`,
      code: newClause.code || generateClauseCode(document.clauses),
      title: newClause.title,
      content: newClause.content,
      requirements: newClause.requirements || [],
      complianceStatus: newClause.complianceStatus || 'not_assessed',
      compliancePercentage: 0,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    };
    
    onClauseUpdate([...document.clauses, clause]);
    setShowAddClause(false);
    setNewClause({
      code: generateClauseCode(document.clauses),
      title: '',
      content: '',
      requirements: [],
      complianceStatus: 'not_assessed',
      compliancePercentage: 0,
    });
  };

  const handleUpdateClause = (index: number, updated: Clause) => {
    const newClauses = [...document.clauses];
    newClauses[index] = { ...updated, updatedAt: new Date().toISOString().split('T')[0] };
    onClauseUpdate(newClauses);
  };

  const handleDeleteClause = (index: number) => {
    if (confirm('Bạn có chắc muốn xóa điều khoản này?')) {
      onClauseUpdate(document.clauses.filter((_, i) => i !== index));
    }
  };

  // Compliance stats
  const compliant = document.clauses.filter(c => c.complianceStatus === 'compliant').length;
  const partial = document.clauses.filter(c => c.complianceStatus === 'partial').length;
  const nonCompliant = document.clauses.filter(c => c.complianceStatus === 'non_compliant').length;
  const notAssessed = document.clauses.filter(c => c.complianceStatus === 'not_assessed').length;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b bg-muted/30">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-sm font-semibold text-primary">{document.code}</span>
                <span className={`px-2 py-0.5 rounded text-xs ${DOCUMENT_TYPE_COLORS[document.type]}`}>
                  {DOCUMENT_TYPE_LABELS[document.type]}
                </span>
              </div>
              <h2 className="text-lg font-semibold">{document.name}</h2>
              <p className="text-sm text-muted-foreground">{document.documentNumber}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={onEdit}>
                <Edit className="w-4 h-4 mr-1" />Sửa VB
              </Button>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Info badges */}
          <div className="flex flex-wrap items-center gap-3 mt-3">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Building2 className="w-3.5 h-3.5" />
              <span>{document.issuingAgency}</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="w-3.5 h-3.5" />
              <span>Ban hành: {fmtDate(document.issueDate)}</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="w-3.5 h-3.5" />
              <span>Hiệu lực: {fmtDate(document.effectiveDate)}</span>
            </div>
            {document.tags && document.tags.length > 0 && (
              <div className="flex items-center gap-1">
                {document.tags.map(tag => (
                  <span key={tag} className="px-2 py-0.5 bg-primary/10 text-primary rounded text-xs">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Compliance Summary */}
          <div className="flex items-center gap-4 mt-3 p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-primary" />
              <span className="font-semibold">Tổng quan tuân thủ:</span>
            </div>
            <div className="flex-1 flex items-center gap-3">
              <div className="flex items-center gap-1 text-xs">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                <span className="font-medium">{compliant}</span>
              </div>
              <div className="flex items-center gap-1 text-xs">
                <AlertTriangle className="w-4 h-4 text-yellow-600" />
                <span className="font-medium">{partial}</span>
              </div>
              <div className="flex items-center gap-1 text-xs">
                <XCircle className="w-4 h-4 text-red-600" />
                <span className="font-medium">{nonCompliant}</span>
              </div>
              <div className="flex items-center gap-1 text-xs">
                <Clock className="w-4 h-4 text-gray-500" />
                <span className="font-medium">{notAssessed}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-24 h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${document.complianceScore >= 80 ? 'bg-green-500' : document.complianceScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                  style={{ width: `${document.complianceScore}%` }}
                />
              </div>
              <span className="font-bold text-lg">{document.complianceScore}%</span>
            </div>
          </div>
        </div>

        {/* Clauses List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Điều khoản cần tuân thủ ({document.clauses.length})</h3>
            <Button size="sm" onClick={() => setShowAddClause(true)}>
              <Plus className="w-4 h-4 mr-1" />Thêm Điều khoản
            </Button>
          </div>

          {document.clauses.length === 0 && !showAddClause && (
            <div className="text-center py-8 text-muted-foreground">
              <ClipboardCheck className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>Chưa có điều khoản nào được khai báo.</p>
              <p className="text-sm">Bấm "Thêm Điều khoản" để bắt đầu theo dõi tuân thủ.</p>
            </div>
          )}

          {document.clauses.map((clause, index) => (
            <ClauseCard
              key={clause.id}
              clause={clause}
              onUpdate={(updated) => handleUpdateClause(index, updated)}
              onDelete={() => handleDeleteClause(index)}
            />
          ))}

          {/* Add Clause Form */}
          {showAddClause && (
            <Card className="p-4 border-primary">
              <h4 className="font-semibold mb-3">Thêm Điều khoản mới</h4>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground">Mã điều</label>
                    <input
                      type="text"
                      className="w-full p-2 border rounded-md text-sm"
                      value={newClause.code}
                      onChange={e => setNewClause(prev => ({ ...prev, code: e.target.value }))}
                      placeholder="VD: Điều 5"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">Trạng thái</label>
                    <select
                      className="w-full p-2 border rounded-md text-sm"
                      value={newClause.complianceStatus}
                      onChange={e => setNewClause(prev => ({ ...prev, complianceStatus: e.target.value as ClauseComplianceStatus }))}
                    >
                      {Object.entries(CLAUSE_STATUS_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Tiêu đề điều khoản</label>
                  <input
                    type="text"
                    className="w-full p-2 border rounded-md text-sm"
                    value={newClause.title}
                    onChange={e => setNewClause(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="VD: Yêu cầu về phương tiện PCCC"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Nội dung chi tiết</label>
                  <textarea
                    className="w-full p-2 border rounded-md text-sm"
                    rows={3}
                    value={newClause.content}
                    onChange={e => setNewClause(prev => ({ ...prev, content: e.target.value }))}
                    placeholder="Mô tả chi tiết nội dung điều khoản..."
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setShowAddClause(false)}>Hủy</Button>
                  <Button onClick={handleAddClause} disabled={!newClause.title || !newClause.content}>
                    <Plus className="w-4 h-4 mr-1" />Thêm
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </Card>
    </div>
  );
}
