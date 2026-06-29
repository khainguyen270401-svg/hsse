// ─── Policy Form ──────────────────────────────────────────────────────────────────
import { useState, useEffect } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { X, FileBadge2, Save } from "lucide-react";
import {
  License,
  LicenseType,
  Priority,
  ScopeArea,
  LICENSE_TYPE_LABELS,
  PRIORITY_LABELS,
  SCOPE_LABELS,
  generateLicenseCode,
} from "./PolicyTypes";

interface PolicyFormProps {
  license?: License | null;
  onSave: (
    license: Omit<
      License,
      "id" | "code" | "daysLeft" | "activityLog" | "createdAt"
    >,
  ) => void;
  onClose: () => void;
}

type PolicyFormData = Omit<
  License,
  "id" | "code" | "daysLeft" | "activityLog" | "createdAt"
>;

const initialForm: PolicyFormData = {
  name: "",
  type: "pccc",
  licenseNumber: "",
  issuer: "",
  issueDate: "",
  expDate: "",
  renewalDate: "",
  status: "",
  scope: [],
  description: "",
  requirements: "",
  fee: undefined,
  priority: "trung_binh",
  attachments: [],
};

export function PolicyForm({ license, onSave, onClose }: PolicyFormProps) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (license) {
      setForm({
        name: license.name,
        type: license.type,
        licenseNumber: license.licenseNumber || "",
        issuer: license.issuer || "",
        issueDate: license.issueDate || "",
        expDate: license.expDate,
        renewalDate: license.renewalDate || "",
        status: license.status || "",
        scope: license.scope,
        description: license.description || "",
        requirements: license.requirements || "",
        fee: license.fee,
        priority: license.priority,
        attachments: license.attachments || [],
      });
    }
  }, [license]);

  const handleChange = <K extends keyof PolicyFormData>(
    field: K,
    value: PolicyFormData[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleScopeToggle = (scope: ScopeArea) => {
    setForm((prev) => ({
      ...prev,
      scope: prev.scope.includes(scope)
        ? prev.scope.filter((s) => s !== scope)
        : [...prev.scope, scope],
    }));
  };

  const handleAttachmentsChange = (files: FileList | null) => {
    if (!files) return;

    const attachments = Array.from(files).map((file, index) => ({
      id: form.attachments?.[index]?.id || `ATT-${Date.now()}-${index}`,
      name: file.name,
      type: "license" as const,
      uploadedAt: new Date().toISOString().split("T")[0],
    }));

    handleChange("attachments", attachments);
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = "Tên giấy phép là bắt buộc";
    if (!form.expDate) newErrors.expDate = "Ngày hết hạn là bắt buộc";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSave(form);
    }
  };

  const isEditing = !!license;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <FileBadge2 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">
                {isEditing ? "Chỉnh sửa Giấy phép" : "Thêm Giấy phép mới"}
              </h2>
              {isEditing && (
                <p className="text-xs text-muted-foreground font-mono">
                  {license.code}
                </p>
              )}
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 gap-4">
            {/* Column 1 */}
            <div className="space-y-4">
              {/* Mã giấy phép (readonly when editing) */}
              {isEditing ? (
                <div className="space-y-1">
                  <Label htmlFor="code">Mã Giấy phép</Label>
                  <Input
                    id="code"
                    value={license.code}
                    disabled
                    className="bg-muted"
                  />
                </div>
              ) : (
                <div className="space-y-1">
                  <Label>Mã Giấy phép</Label>
                  <Input
                    value={generateLicenseCode([])}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground">
                    Mã sẽ được tự động tạo
                  </p>
                </div>
              )}

              {/* Tên giấy phép */}
              <div className="space-y-1">
                <Label htmlFor="name">
                  Tên Giấy phép <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="VD: Giấy phép PCCC số 123/GP-PCCC"
                />
                {errors.name && (
                  <p className="text-xs text-red-500">{errors.name}</p>
                )}
              </div>

              {/* Loại giấy phép */}
              <div className="space-y-1">
                <Label htmlFor="type">Loại Giấy phép</Label>
                <select
                  id="type"
                  value={form.type}
                  onChange={(e) =>
                    handleChange("type", e.target.value as LicenseType)
                  }
                  className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {Object.entries(LICENSE_TYPE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              {/* Số giấy phép */}
              <div className="space-y-1">
                <Label htmlFor="licenseNumber">Số Giấy phép</Label>
                <Input
                  id="licenseNumber"
                  value={form.licenseNumber}
                  onChange={(e) =>
                    handleChange("licenseNumber", e.target.value)
                  }
                  placeholder="VD: 123/GP-PCCC"
                />
              </div>

              {/* Cơ quan cấp */}
              <div className="space-y-1">
                <Label htmlFor="issuer">Cơ quan cấp</Label>
                <Input
                  id="issuer"
                  value={form.issuer}
                  onChange={(e) => handleChange("issuer", e.target.value)}
                  placeholder="VD: Cục Cảnh sát PCCC"
                />
              </div>

              {/* Ngày cấp */}
              <div className="space-y-1">
                <Label htmlFor="issueDate">Ngày cấp</Label>
                <Input
                  id="issueDate"
                  type="date"
                  value={form.issueDate}
                  onChange={(e) => handleChange("issueDate", e.target.value)}
                />
              </div>

              {/* Ngày hết hạn */}
              <div className="space-y-1">
                <Label htmlFor="expDate">
                  Ngày hết hạn <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="expDate"
                  type="date"
                  value={form.expDate}
                  onChange={(e) => handleChange("expDate", e.target.value)}
                />
                {errors.expDate && (
                  <p className="text-xs text-red-500">{errors.expDate}</p>
                )}
              </div>

              {/* Ngày gia hạn tiếp */}
              <div className="space-y-1">
                <Label htmlFor="renewalDate">Ngày gia hạn tiếp</Label>
                <Input
                  id="renewalDate"
                  type="date"
                  value={form.renewalDate}
                  onChange={(e) => handleChange("renewalDate", e.target.value)}
                />
              </div>
            </div>

            {/* Column 2 */}
            <div className="space-y-4">
              {/* Mức ưu tiên */}
              <div className="space-y-1">
                <Label htmlFor="priority">Mức ưu tiên</Label>
                <select
                  id="priority"
                  value={form.priority}
                  onChange={(e) =>
                    handleChange("priority", e.target.value as Priority)
                  }
                  className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {Object.entries(PRIORITY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              {/* Phí */}
              <div className="space-y-1">
                <Label htmlFor="fee">Phí (VNĐ)</Label>
                <Input
                  id="fee"
                  type="number"
                  value={form.fee || ""}
                  onChange={(e) =>
                    handleChange(
                      "fee",
                      e.target.value ? parseInt(e.target.value) : undefined,
                    )
                  }
                  placeholder="VD: 5000000"
                />
              </div>

              {/* Trạng thái tùy chỉnh */}
              <div className="space-y-1">
                <Label htmlFor="status">Trạng thái tùy chỉnh</Label>
                <Input
                  id="status"
                  value={form.status}
                  onChange={(e) => handleChange("status", e.target.value)}
                  placeholder="VD: Đang hiệu lực"
                />
                <p className="text-xs text-muted-foreground">
                  Để trống để hệ thống tự tính theo ngày hết hạn
                </p>
              </div>

              {/* Phạm vi áp dụng */}
              <div className="space-y-2">
                <Label>Phạm vi áp dụng</Label>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(SCOPE_LABELS) as ScopeArea[]).map((scope) => (
                    <button
                      key={scope}
                      type="button"
                      onClick={() => handleScopeToggle(scope)}
                      className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                        form.scope.includes(scope)
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background text-muted-foreground border-border hover:border-primary"
                      }`}
                    >
                      {SCOPE_LABELS[scope]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mô tả */}
              <div className="space-y-1">
                <Label htmlFor="description">Mô tả</Label>
                <textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  placeholder="Mô tả chi tiết về giấy phép..."
                  className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary min-h-[80px] resize-y"
                />
              </div>

              {/* Yêu cầu thực hiện */}
              <div className="space-y-1">
                <Label htmlFor="requirements">Yêu cầu thực hiện</Label>
                <textarea
                  id="requirements"
                  value={form.requirements}
                  onChange={(e) => handleChange("requirements", e.target.value)}
                  placeholder="Các yêu cầu khi sử dụng giấy phép..."
                  className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary min-h-[80px] resize-y"
                />
              </div>

              {/* File đính kèm */}
              <div className="space-y-1">
                <Label htmlFor="attachments">File đính kèm</Label>
                <input
                  id="attachments"
                  type="file"
                  multiple
                  className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  onChange={(e) => handleAttachmentsChange(e.target.files)}
                />
                {(form.attachments?.length || 0) > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Đã chọn: {form.attachments?.map((file: { name: string }) => file.name).join(", ")}
                  </p>
                )}
              </div>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 p-4 border-t bg-muted/30">
          <Button variant="outline" type="button" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" onClick={handleSubmit} className="gap-2">
            <Save className="w-4 h-4" />
            {isEditing ? "Cập nhật" : "Lưu mới"}
          </Button>
        </div>
      </Card>
    </div>
  );
}
