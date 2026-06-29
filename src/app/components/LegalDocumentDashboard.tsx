// ─── Legal Document Dashboard ───────────────────────────────────────────────
import { useState, useMemo } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import {
  BookOpen,
  Search,
  Plus,
  Eye,
  Filter,
  Download,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  CalendarClock,
  Trash2,
  Edit,
  FileText,
  ClipboardCheck,
  Scale,
  AlertCircle,
} from "lucide-react";
import {
  LegalDocument,
  SAMPLE_LEGAL_DOCUMENTS,
  DOCUMENT_TYPE_LABELS,
  DOCUMENT_TYPE_COLORS,
  CLAUSE_STATUS_LABELS,
  CLAUSE_STATUS_COLORS,
  DOCUMENT_STATUS_LABELS,
  calculateDocumentCompliance,
  generateDocumentCode,
  fmtDate,
  getDaysUntil,
  ClauseComplianceStatus,
  Clause,
} from "./LegalDocumentTypes";
import { LegalDocumentDetail } from "./LegalDocumentDetail";
import { LegalDocumentForm } from "./LegalDocumentForm";

// ─── Stat Card ───────────────────────────────────────────────────────────────
function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
  urgent,
  onClick,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
  urgent?: boolean;
  onClick?: () => void;
}) {
  return (
    <Card
      className={`p-4 cursor-pointer hover:shadow-md transition-shadow ${urgent ? "border-red-300" : ""}`}
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}
        >
          <Icon className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p
            className={`text-2xl leading-tight ${urgent ? "text-red-600" : "text-foreground"}`}
          >
            {value}
          </p>
          {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
        </div>
      </div>
    </Card>
  );
}

// ─── Compliance Badge ─────────────────────────────────────────────────────────
function ComplianceBadge({
  status,
  score,
}: {
  status: ClauseComplianceStatus;
  score: number;
}) {
  const colors = CLAUSE_STATUS_COLORS[status];
  const labels = CLAUSE_STATUS_LABELS[status];

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded border text-xs ${colors}`}
    >
      {status === "compliant" && <CheckCircle2 className="w-3.5 h-3.5" />}
      {status === "partial" && <AlertTriangle className="w-3.5 h-3.5" />}
      {status === "non_compliant" && <XCircle className="w-3.5 h-3.5" />}
      {status === "not_assessed" && <Clock className="w-3.5 h-3.5" />}
      <span>{labels}</span>
      {score > 0 && <span className="font-semibold ml-1">({score}%)</span>}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function LegalDocumentDashboard() {
  const [documents, setDocuments] = useState<LegalDocument[]>(
    SAMPLE_LEGAL_DOCUMENTS,
  );
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [complianceFilter, setComplianceFilter] = useState<
    ClauseComplianceStatus | ""
  >("");
  const [selectedDoc, setSelectedDoc] = useState<LegalDocument | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingDoc, setEditingDoc] = useState<LegalDocument | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(
    null,
  );

  // ── Computed stats ─────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    let compliant = 0,
      partial = 0,
      nonCompliant = 0,
      notAssessed = 0;
    let totalClauses = 0,
      totalScore = 0;

    documents.forEach((doc) => {
      const { status, score } = calculateDocumentCompliance(doc);
      if (status === "compliant") compliant++;
      else if (status === "partial") partial++;
      else if (status === "non_compliant") nonCompliant++;
      else notAssessed++;

      totalClauses += doc.clauses.length;
      totalScore += score;
    });

    const avgScore =
      documents.length > 0 ? Math.round(totalScore / documents.length) : 0;

    return {
      compliant,
      partial,
      nonCompliant,
      notAssessed,
      total: documents.length,
      totalClauses,
      avgScore,
    };
  }, [documents]);

  // ── Filtered documents ──────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return documents.filter((doc) => {
      if (search) {
        const q = search.toLowerCase();
        if (
          !doc.code.toLowerCase().includes(q) &&
          !doc.name.toLowerCase().includes(q) &&
          !(doc.documentNumber?.toLowerCase().includes(q) ?? false) &&
          !(doc.issuingAgency?.toLowerCase().includes(q) ?? false)
        )
          return false;
      }
      if (typeFilter && doc.type !== typeFilter) return false;
      if (statusFilter && doc.status !== statusFilter) return false;
      if (complianceFilter) {
        const { status } = calculateDocumentCompliance(doc);
        if (status !== complianceFilter) return false;
      }
      return true;
    });
  }, [documents, search, typeFilter, statusFilter, complianceFilter]);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleAddDocument = (
    newDoc: Omit<
      LegalDocument,
      | "id"
      | "code"
      | "clauses"
      | "complianceStatus"
      | "complianceScore"
      | "totalClauses"
      | "compliantClauses"
      | "partialClauses"
      | "nonCompliantClauses"
      | "notAssessedClauses"
      | "createdAt"
      | "updatedAt"
    >,
  ) => {
    const code = generateDocumentCode(documents);
    const doc: LegalDocument = {
      ...newDoc,
      id: `DOC${String(documents.length + 1).padStart(3, "0")}`,
      code,
      clauses: [],
      complianceStatus: "not_assessed",
      complianceScore: 0,
      totalClauses: 0,
      compliantClauses: 0,
      partialClauses: 0,
      nonCompliantClauses: 0,
      notAssessedClauses: 0,
      createdAt: new Date().toISOString().split("T")[0],
      updatedAt: new Date().toISOString().split("T")[0],
    };
    setDocuments((prev) => [doc, ...prev]);
    setShowForm(false);
  };

  const handleUpdateDocument = (updated: LegalDocument) => {
    const { status, score } = calculateDocumentCompliance(updated);
    const final = {
      ...updated,
      complianceStatus: status,
      complianceScore: score,
      totalClauses: updated.clauses.length,
      compliantClauses: updated.clauses.filter(
        (c) => c.complianceStatus === "compliant",
      ).length,
      partialClauses: updated.clauses.filter(
        (c) => c.complianceStatus === "partial",
      ).length,
      nonCompliantClauses: updated.clauses.filter(
        (c) => c.complianceStatus === "non_compliant",
      ).length,
      notAssessedClauses: updated.clauses.filter(
        (c) => c.complianceStatus === "not_assessed",
      ).length,
      updatedAt: new Date().toISOString().split("T")[0],
    };
    setDocuments((prev) => prev.map((d) => (d.id === updated.id ? final : d)));
    setEditingDoc(null);
    setShowForm(false);
  };

  const handleDeleteDocument = (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    setShowDeleteConfirm(null);
    setSelectedDoc(null);
  };

  const handleEdit = (doc: LegalDocument) => {
    setEditingDoc(doc);
    setShowForm(true);
  };

  const handleClauseUpdate = (docId: string, updatedClauses: Clause[]) => {
    const doc = documents.find((d) => d.id === docId);
    if (doc) {
      handleUpdateDocument({ ...doc, clauses: updatedClauses });
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="flex items-center gap-2">
            <Scale className="w-6 h-6 text-primary" />
            Văn bản Pháp luật & Điều khoản Tuân thủ
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Quản lý VBPL và theo dõi tuân thủ từng điều khoản
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2 text-sm">
            <Download className="w-4 h-4" />
            Xuất báo cáo
          </Button>
          <Button
            className="gap-2 text-sm"
            onClick={() => {
              setEditingDoc(null);
              setShowForm(true);
            }}
          >
            <Plus className="w-4 h-4" />
            Thêm Văn bản mới
          </Button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard
          icon={BookOpen}
          label="Tổng VBPL"
          value={stats.total}
          color="bg-blue-100 text-blue-600"
          onClick={() => setComplianceFilter("")}
        />
        <StatCard
          icon={CheckCircle2}
          label="Tuân thủ"
          value={stats.compliant}
          sub={`${stats.avgScore}% avg`}
          color="bg-green-100 text-green-600"
          onClick={() => setComplianceFilter("compliant")}
        />
        <StatCard
          icon={AlertTriangle}
          label="Cần cải thiện"
          value={stats.partial}
          color="bg-yellow-100 text-yellow-600"
          urgent={stats.partial > 0}
          onClick={() => setComplianceFilter("partial")}
        />
        <StatCard
          icon={XCircle}
          label="Vi phạm"
          value={stats.nonCompliant}
          color="bg-red-100 text-red-600"
          urgent={stats.nonCompliant > 0}
          onClick={() => setComplianceFilter("non_compliant")}
        />
        <StatCard
          icon={Clock}
          label="Chưa đánh giá"
          value={stats.notAssessed}
          color="bg-gray-100 text-gray-600"
          onClick={() => setComplianceFilter("not_assessed")}
        />
        <StatCard
          icon={ClipboardCheck}
          label="Tổng Điều khoản"
          value={stats.totalClauses}
          color="bg-purple-100 text-purple-600"
        />
      </div>

      {/* Alert banners */}
      {stats.nonCompliant > 0 && (
        <div className="p-3 rounded-xl border border-red-300 bg-red-50 flex items-start gap-3">
          <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-red-700">
            <strong>{stats.nonCompliant} văn bản có điều khoản vi phạm</strong>{" "}
            — Cần khắc phục ngay để đảm bảo tuân thủ pháp luật.
          </div>
        </div>
      )}
      {stats.partial > 0 && (
        <div className="p-3 rounded-xl border border-yellow-300 bg-yellow-50 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-yellow-700">
            <strong>{stats.partial} văn bản cần cải thiện</strong> — Kiểm tra và
            hoàn thiện các điều khoản còn thiếu.
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-44">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            className="w-full pl-9 pr-3 py-2 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="Tìm kiếm theo mã, tên, số VB..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">Tất cả loại</option>
          {Object.entries(DOCUMENT_TYPE_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <select
          value={complianceFilter}
          onChange={(e) =>
            setComplianceFilter(e.target.value as ClauseComplianceStatus | "")
          }
          className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">Tất cả tuân thủ</option>
          {Object.entries(CLAUSE_STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        {(typeFilter || complianceFilter || search) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setTypeFilter("");
              setComplianceFilter("");
              setSearch("");
            }}
          >
            <RefreshCw className="w-4 h-4 mr-1" />
            Reset
          </Button>
        )}
      </div>

      {/* Document Table */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left py-3 px-4 font-medium">Mã VB</th>
                <th className="text-left py-3 px-4 font-medium">Tên văn bản</th>
                <th className="text-left py-3 px-4 font-medium">
                  Loại văn bản
                </th>
                <th className="text-left py-3 px-4 font-medium">Cơ quan</th>
                <th className="text-center py-3 px-4 font-medium">
                  Điều khoản
                </th>
                <th className="text-center py-3 px-4 font-medium">
                  Điểm tuân thủ
                </th>
                <th className="text-left py-3 px-4 font-medium">Trạng thái</th>
                <th className="text-center py-3 px-4 font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="text-center py-8 text-muted-foreground"
                  >
                    Không có văn bản nào phù hợp
                  </td>
                </tr>
              ) : (
                filtered.map((doc) => {
                  const { status, score } = calculateDocumentCompliance(doc);
                  const effectiveDays = getDaysUntil(doc.effectiveDate);
                  const isUpcoming = effectiveDays > 0 && effectiveDays <= 30;

                  return (
                    <tr
                      key={doc.id}
                      className="border-b hover:bg-muted/30 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-xs">
                        {doc.code}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium">{doc.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {doc.documentNumber || "—"}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-xs ${DOCUMENT_TYPE_COLORS[doc.type]}`}
                        >
                          {DOCUMENT_TYPE_LABELS[doc.type]}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground text-xs">
                        {doc.issuingAgencyShort || doc.issuingAgency}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <ClipboardCheck className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">
                            {doc.clauses.length}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <div
                            className={`w-12 h-2 rounded-full bg-gray-200 overflow-hidden`}
                          >
                            <div
                              className={`h-full rounded-full transition-all ${score >= 80 ? "bg-green-500" : score >= 50 ? "bg-yellow-500" : "bg-red-500"}`}
                              style={{ width: `${score}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium">{score}%</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <ComplianceBadge status={status} score={score} />
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-8 h-8"
                            onClick={() => setSelectedDoc(doc)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-8 h-8"
                            onClick={() => handleEdit(doc)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-8 h-8 text-red-500 hover:text-red-600"
                            onClick={() => setShowDeleteConfirm(doc.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="p-3 border-t text-xs text-muted-foreground">
          Hiển thị {filtered.length} / {documents.length} văn bản
        </div>
      </Card>

      {/* Detail Modal */}
      {selectedDoc && (
        <LegalDocumentDetail
          document={selectedDoc}
          onClose={() => setSelectedDoc(null)}
          onEdit={() => {
            handleEdit(selectedDoc);
            setSelectedDoc(null);
          }}
          onClauseUpdate={(clauses) =>
            handleClauseUpdate(selectedDoc.id, clauses)
          }
        />
      )}

      {/* Form Modal */}
      {showForm && (
        <LegalDocumentForm
          document={editingDoc}
          onSave={editingDoc ? handleUpdateDocument : handleAddDocument}
          onClose={() => {
            setShowForm(false);
            setEditingDoc(null);
          }}
        />
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md p-6">
            <h3 className="text-lg font-semibold mb-2">Xác nhận xóa</h3>
            <p className="text-muted-foreground mb-4">
              Bạn có chắc chắn muốn xóa văn bản này? Hành động này không thể
              hoàn tác.
            </p>
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(null)}
              >
                Hủy
              </Button>
              <Button
                variant="destructive"
                onClick={() => handleDeleteDocument(showDeleteConfirm)}
              >
                Xóa
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
