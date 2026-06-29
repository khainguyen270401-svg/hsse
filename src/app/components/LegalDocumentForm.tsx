// ─── Legal Document Form ─────────────────────────────────────────────────────
import { useState, useEffect } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { X } from "lucide-react";
import { LegalDocument, DOCUMENT_TYPE_LABELS } from "./LegalDocumentTypes";

interface LegalDocumentFormProps {
  document?: LegalDocument | null;
  onSave: (doc: LegalDocument) => void;
  onClose: () => void;
}

export function LegalDocumentForm({
  document,
  onSave,
  onClose,
}: LegalDocumentFormProps) {
  const isEditing = !!document;

  const [formData, setFormData] = useState({
    name: "",
    documentNumber: "",
    issuingAgency: "",
    issuingAgencyShort: "",
    type: "nghi_dinh" as const,
    issueDate: "",
    effectiveDate: "",
    expiryDate: "",
    status: "active" as const,
    scope: "national" as const,
    relatedIndustries: [] as string[],
    relatedLicenseIds: [] as string[],
    tags: [] as string[],
    attachments: [] as any[],
    notes: "",
    updatedBy: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (document) {
      setFormData({
        name: document.name,
        documentNumber: document.documentNumber || "",
        issuingAgency: document.issuingAgency,
        issuingAgencyShort: document.issuingAgencyShort || "",
        type: document.type,
        issueDate: document.issueDate,
        effectiveDate: document.effectiveDate,
        expiryDate: document.expiryDate || "",
        status: document.status,
        scope: document.scope,
        relatedIndustries: document.relatedIndustries || [],
        relatedLicenseIds: document.relatedLicenseIds || [],
        tags: document.tags || [],
        attachments: document.attachments || [],
        notes: document.notes || "",
        updatedBy: document.updatedBy || "",
      });
    }
  }, [document]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Tên văn bản là bắt buộc";
    }
    if (!formData.documentNumber.trim()) {
      newErrors.documentNumber = "Mã văn bản là bắt buộc";
    }
    if (!formData.issuingAgency.trim()) {
      newErrors.issuingAgency = "Cơ quan ban hành là bắt buộc";
    }
    if (!formData.issueDate) {
      newErrors.issueDate = "Ngày ban hành là bắt buộc";
    }
    if (!formData.effectiveDate) {
      newErrors.effectiveDate = "Ngày hiệu lực là bắt buộc";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    const doc: LegalDocument = {
      id: document?.id || "",
      code: document?.code || "",
      name: formData.name,
      documentNumber: formData.documentNumber,
      issuingAgency: formData.issuingAgency,
      issuingAgencyShort: formData.issuingAgencyShort || undefined,
      type: formData.type,
      issueDate: formData.issueDate,
      effectiveDate: formData.effectiveDate,
      expiryDate: formData.expiryDate || undefined,
      status: formData.status,
      scope: formData.scope,
      relatedIndustries: formData.relatedIndustries,
      updatedBy: formData.updatedBy || undefined,
      relatedLicenseIds: formData.relatedLicenseIds,
      clauses: document?.clauses || [],
      complianceStatus: document?.complianceStatus || "not_assessed",
      complianceScore: document?.complianceScore || 0,
      totalClauses: document?.totalClauses || 0,
      compliantClauses: document?.compliantClauses || 0,
      partialClauses: document?.partialClauses || 0,
      nonCompliantClauses: document?.nonCompliantClauses || 0,
      notAssessedClauses: document?.notAssessedClauses || 0,
      tags: formData.tags,
      attachments: formData.attachments,
      notes: formData.notes || undefined,
      createdAt: document?.createdAt || new Date().toISOString().split("T")[0],
      updatedAt: new Date().toISOString().split("T")[0],
    };

    onSave(doc);
  };

  const handleAttachmentsChange = (files: FileList | null) => {
    if (!files) return;

    const attachments = Array.from(files).map((file, index) => ({
      id: formData.attachments[index]?.id || `ATT-${Date.now()}-${index}`,
      name: file.name,
      type: "original" as const,
      uploadedAt: new Date().toISOString().split("T")[0],
    }));

    updateField("attachments", attachments);
  };

  const updateField = <K extends keyof typeof formData>(
    field: K,
    value: (typeof formData)[K],
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b bg-muted/30 flex items-center justify-between">
          <h2 className="font-semibold text-lg">
            {isEditing ? "Sửa Văn bản Pháp luật" : "Thêm Văn bản Pháp luật mới"}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="p-4 space-y-4">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Tên văn bản <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className={`w-full p-2 border rounded-md text-sm ${errors.name ? "border-red-500" : ""}`}
                  value={formData.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="VD: Nghị định về phòng cháy và chữa cháy"
                />
                {errors.name && (
                  <p className="text-xs text-red-500 mt-1">{errors.name}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Mã văn bản <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className={`w-full p-2 border rounded-md text-sm ${errors.documentNumber ? "border-red-500" : ""}`}
                  value={formData.documentNumber}
                  onChange={(e) =>
                    updateField("documentNumber", e.target.value)
                  }
                  placeholder="VD: NĐ 50/2024/NĐ-CP"
                />
                {errors.documentNumber && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.documentNumber}
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Loại văn bản <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full p-2 border rounded-md text-sm bg-background"
                  value={formData.type}
                  onChange={(e) => updateField("type", e.target.value as any)}
                >
                  {Object.entries(DOCUMENT_TYPE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Cơ quan ban hành <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className={`w-full p-2 border rounded-md text-sm ${errors.issuingAgency ? "border-red-500" : ""}`}
                  value={formData.issuingAgency}
                  onChange={(e) => updateField("issuingAgency", e.target.value)}
                  placeholder="VD: Chính phủ, Bộ LĐTBXH"
                />
                {errors.issuingAgency && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.issuingAgency}
                  </p>
                )}
              </div>

              <div className="col-span-2">
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Đơn vị áp dụng
                </label>
                <input
                  type="text"
                  className="w-full p-2 border rounded-md text-sm"
                  value={formData.relatedIndustries.join(", ")}
                  onChange={(e) =>
                    updateField(
                      "relatedIndustries",
                      e.target.value
                        .split(",")
                        .map((unit) => unit.trim())
                        .filter(Boolean),
                    )
                  }
                  placeholder="VD: Phòng HSSE, Nhà máy 1, Kho vận"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Ngày ban hành <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  className={`w-full p-2 border rounded-md text-sm ${errors.issueDate ? "border-red-500" : ""}`}
                  value={formData.issueDate}
                  onChange={(e) => updateField("issueDate", e.target.value)}
                />
                {errors.issueDate && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.issueDate}
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Ngày hiệu lực <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  className={`w-full p-2 border rounded-md text-sm ${errors.effectiveDate ? "border-red-500" : ""}`}
                  value={formData.effectiveDate}
                  onChange={(e) => updateField("effectiveDate", e.target.value)}
                />
                {errors.effectiveDate && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.effectiveDate}
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Ngày hết hiệu lực
                </label>
                <input
                  type="date"
                  className="w-full p-2 border rounded-md text-sm"
                  value={formData.expiryDate}
                  onChange={(e) => updateField("expiryDate", e.target.value)}
                />
              </div>

              <div className="col-span-2">
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Nội dung tóm tắt
                </label>
                <textarea
                  className="w-full p-2 border rounded-md text-sm"
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => updateField("notes", e.target.value)}
                  placeholder="Tóm tắt nội dung chính của văn bản..."
                />
              </div>

              <div className="col-span-2">
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  File đính kèm (PDF/Word)
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  multiple
                  className="w-full p-2 border rounded-md text-sm"
                  onChange={(e) => handleAttachmentsChange(e.target.files)}
                />
                {formData.attachments.length > 0 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Đã chọn:{" "}
                    {formData.attachments
                      .map((file: { name: string }) => file.name)
                      .join(", ")}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t bg-muted/30 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit">
              {isEditing ? "Lưu thay đổi" : "Tạo mới"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
