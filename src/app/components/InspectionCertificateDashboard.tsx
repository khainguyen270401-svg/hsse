// ─── Inspection Certificate Dashboard ────────────────────────────────────────────
import { useState, useMemo } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  Shield,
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
  Building2,
  Upload,
  FileCheck,
  CheckSquare,
  Square,
  Calendar,
  DollarSign,
} from "lucide-react";
import {
  InspectionCertificate,
  SAMPLE_INSPECTION_CERTIFICATES,
  INSPECTION_AGENCY_LABELS,
  INSPECTION_CERT_STATUS_LABELS,
  INSPECTION_CERT_STATUS_COLORS,
  INSPECTION_EQUIPMENT_TYPE_LABELS,
  INSPECTION_CYCLE_UNIT_LABELS,
  InspectionCertStatus,
  InspectionAgency,
} from "./PolicyTypes";
import { InspectionCertForm } from "./InspectionCertForm";

type TabKey = "all" | "expiring" | "expired" | "undeclared";

function fmtDate(d?: string) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("vi-VN");
}

function getEquipmentTypeLabel(type?: keyof typeof INSPECTION_EQUIPMENT_TYPE_LABELS) {
  return type ? INSPECTION_EQUIPMENT_TYPE_LABELS[type] : "—";
}

function computeDaysLeft(expDate?: string): number | undefined {
  if (!expDate) return undefined;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(expDate);
  exp.setHours(0, 0, 0, 0);
  return Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function computeCertStatus(daysLeft?: number, warningThresholdDays = 30): InspectionCertStatus {
  if (daysLeft === undefined) return "dang_cho";
  if (daysLeft < 0) return "het_han";
  if (daysLeft <= warningThresholdDays) return "sap_het_han";
  return "con_hieu_luc";
}

function withComputedStatus(cert: InspectionCertificate): InspectionCertificate {
  const daysLeft = computeDaysLeft(cert.expDate);
  return {
    ...cert,
    daysLeft,
    status: computeCertStatus(daysLeft, cert.warningThresholdDays || 30),
  };
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
  onClick,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
  onClick?: () => void;
}) {
  return (
    <Card
      className={`p-4 cursor-pointer hover:shadow-md transition-shadow ${onClick ? "" : ""}`}
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}
        >
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-2xl leading-tight">{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
        </div>
      </div>
    </Card>
  );
}

function StatusBadge({
  status,
  daysLeft,
}: {
  status: InspectionCertStatus;
  daysLeft?: number;
}) {
  const colors = INSPECTION_CERT_STATUS_COLORS[status];
  const label = INSPECTION_CERT_STATUS_LABELS[status];

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded border text-xs ${colors}`}
    >
      {status === "con_hieu_luc" && <CheckCircle2 className="w-3.5 h-3.5" />}
      {status === "sap_het_han" && <AlertTriangle className="w-3.5 h-3.5" />}
      {status === "het_han" && <XCircle className="w-3.5 h-3.5" />}
      {status === "dang_cho" && <Clock className="w-3.5 h-3.5" />}
      {status === "chua_duyet" && <Clock className="w-3.5 h-3.5" />}
      <span>{label}</span>
      {daysLeft !== undefined && daysLeft > 0 && (
        <span className="ml-1 font-semibold">({daysLeft}d)</span>
      )}
    </div>
  );
}

// ─── Declaration Modal Component ─────────────────────────────────────────────────
type DeclarationMethod = "truc_tuyen" | "truc_tiep" | "buu_dien";

function DeclarationModal({
  cert,
  form,
  onFormChange,
  onSave,
  onClose,
  onUndeclare,
}: {
  cert: InspectionCertificate;
  form: {
    declarationDate: string;
    declarationMethod: DeclarationMethod;
    declarationReceipt: string;
    declarationNotes: string;
  };
  onFormChange: (
    form: typeof DeclarationModal extends React.FC<infer P> ? P["form"] : never,
  ) => void;
  onSave: () => void;
  onClose: () => void;
  onUndeclare: () => void;
}) {
  const agencyLabel =
    cert.governingAgencyName ||
    (cert.governingAgency
      ? INSPECTION_AGENCY_LABELS[cert.governingAgency]
      : "—");

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-lg">
        <div className="p-4 border-b bg-muted/30 flex items-center justify-between">
          <h3 className="font-semibold flex items-center gap-2">
            <Building2 className="w-5 h-5 text-primary" />
            Khai báo CQNN: {cert.code}
          </h3>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <XCircle className="w-5 h-5" />
          </Button>
        </div>
        <div className="p-4 space-y-4">
          {/* Certificate info */}
          <div className="bg-muted/30 p-3 rounded-lg">
            <div className="text-sm">
              <div className="font-medium">{cert.equipmentName}</div>
              <div className="text-muted-foreground text-xs mt-1">
                {cert.inspectionType} - Số: {cert.certificateNumber || "—"}
              </div>
            </div>
          </div>

          {/* CQNN info */}
          <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <Building2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <div className="font-medium text-blue-900">
                Cơ quan quản lý nhà nước
              </div>
              <div className="text-blue-700">{agencyLabel}</div>
              <div className="text-xs text-blue-600 mt-1">
                Thiết bị thuộc phạm vi quản lý của cơ quan này
              </div>
            </div>
          </div>

          {/* Form fields */}
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium block mb-1.5">
                Ngày khai báo *
              </label>
              <input
                type="date"
                value={form.declarationDate}
                onChange={(e) =>
                  onFormChange({ ...form, declarationDate: e.target.value })
                }
                className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background"
              />
            </div>

            <div>
              <label className="text-sm font-medium block mb-1.5">
                Phương thức khai báo
              </label>
              <div className="flex gap-4">
                {[
                  { value: "truc_tuyen", label: "Trực tuyến" },
                  { value: "truc_tiep", label: "Trực tiếp" },
                  { value: "buu_dien", label: "Bưu điện" },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="declarationMethod"
                      value={opt.value}
                      checked={form.declarationMethod === opt.value}
                      onChange={(e) =>
                        onFormChange({
                          ...form,
                          declarationMethod: e.target
                            .value as DeclarationMethod,
                        })
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-sm">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium block mb-1.5">
                Số biên nhận
              </label>
              <Input
                value={form.declarationReceipt}
                onChange={(e) =>
                  onFormChange({ ...form, declarationReceipt: e.target.value })
                }
                placeholder="Nhập số biên nhận khai báo"
              />
            </div>

            <div>
              <label className="text-sm font-medium block mb-1.5">
                Ghi chú
              </label>
              <textarea
                value={form.declarationNotes}
                onChange={(e) =>
                  onFormChange({ ...form, declarationNotes: e.target.value })
                }
                placeholder="Ghi chú thêm (nếu có)"
                className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background min-h-[80px] resize-y"
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 border-t bg-muted/30 flex items-center justify-between">
          {cert.isDeclaredToGov ? (
            <Button
              variant="ghost"
              className="text-red-500"
              onClick={onUndeclare}
            >
              Bỏ đánh dấu khai báo
            </Button>
          ) : (
            <div />
          )}
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Hủy
            </Button>
            <Button onClick={onSave} disabled={!form.declarationDate}>
              <CheckSquare className="w-4 h-4 mr-1" />
              Đánh dấu đã khai báo
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

export function InspectionCertificateDashboard() {
  const [certs, setCerts] = useState<InspectionCertificate[]>(
    SAMPLE_INSPECTION_CERTIFICATES.map(withComputedStatus),
  );
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [search, setSearch] = useState("");
  const [agencyFilter, setAgencyFilter] = useState<string>("");
  const [selectedCert, setSelectedCert] =
    useState<InspectionCertificate | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingCert, setEditingCert] = useState<InspectionCertificate | null>(
    null,
  );
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Declaration modal states
  const [showDeclarationModal, setShowDeclarationModal] =
    useState<boolean>(false);
  const [declarationCert, setDeclarationCert] =
    useState<InspectionCertificate | null>(null);
  const [declarationForm, setDeclarationForm] = useState({
    declarationDate: "",
    declarationMethod: "truc_tuyen" as "truc_tuyen" | "truc_tiep" | "buu_dien",
    declarationReceipt: "",
    declarationNotes: "",
  });

  const tabs = [
    {
      key: "all" as TabKey,
      label: "Tất cả",
      icon: FileCheck,
      count: certs.length,
    },
    {
      key: "expiring" as TabKey,
      label: "Sắp hết hạn",
      icon: AlertTriangle,
      count: certs.filter((c) => c.status === "sap_het_han").length,
    },
    {
      key: "expired" as TabKey,
      label: "Đã hết hạn",
      icon: XCircle,
      count: certs.filter((c) => c.status === "het_han").length,
    },
    {
      key: "undeclared" as TabKey,
      label: "Chưa khai báo",
      icon: Square,
      count: certs.filter((c) => !c.isDeclaredToGov).length,
    },
  ];

  const filtered = useMemo(() => {
    return certs.filter((c) => {
      // Tab filter
      if (activeTab === "expiring" && c.status !== "sap_het_han") return false;
      if (activeTab === "expired" && c.status !== "het_han") return false;
      if (activeTab === "undeclared" && c.isDeclaredToGov) return false;

      // Search
      if (search) {
        const q = search.toLowerCase();
        if (
          !c.code.toLowerCase().includes(q) &&
          !c.equipmentName.toLowerCase().includes(q) &&
          !c.certificateNumber?.toLowerCase().includes(q) &&
          !c.equipmentCode?.toLowerCase().includes(q)
        )
          return false;
      }

      // Agency filter
      if (agencyFilter && c.governingAgency !== agencyFilter) return false;

      return true;
    });
  }, [certs, activeTab, search, agencyFilter]);

  const stats = useMemo(() => {
    const expiring = certs.filter((c) => c.status === "sap_het_han").length;
    const expired = certs.filter((c) => c.status === "het_han").length;
    const undeclared = certs.filter((c) => !c.isDeclaredToGov).length;
    const valid = certs.filter((c) => c.status === "con_hieu_luc").length;
    return { total: certs.length, expiring, expired, undeclared, valid };
  }, [certs]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((c) => c.id)));
    }
  };

  const handleExportSelected = () => {
    const selectedData = certs.filter(
      (c) => selectedIds.size > 0 && selectedIds.has(c.id),
    );
    const headers = [
      "Mã HS",
      "Tên thiết bị",
      "Mã TB",
      "Loại thiết bị",
      "Loại kiểm định",
      "Số chứng nhận",
      "Ngày cấp",
      "Ngày kiểm định",
      "Ngày hết hạn",
      "Đơn vị KT",
      "Kết quả",
      "CQNN",
      "Đã khai báo",
      "Ngày khai báo",
      "Số biên nhận",
      "Ghi chú",
    ];

    const rows = selectedData.map((c) => [
      c.code,
      c.equipmentName,
      c.equipmentCode || "",
      getEquipmentTypeLabel(c.equipmentType),
      c.inspectionType,
      c.certificateNumber || "",
      fmtDate(c.issueDate),
      fmtDate(c.inspectionDate),
      fmtDate(c.expDate),
      c.inspectionAgencyName || INSPECTION_AGENCY_LABELS[c.inspectionAgency],
      c.inspectionResult || "",
      c.governingAgencyName ||
        (c.governingAgency ? INSPECTION_AGENCY_LABELS[c.governingAgency] : ""),
      c.isDeclaredToGov ? "Đã khai báo" : "Chưa khai báo",
      fmtDate(c.declarationDate),
      c.declarationReceipt || "",
      c.notes || "",
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `HO_SO_KIEM_DINH_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportAll = () => {
    const headers = [
      "Mã HS",
      "Tên thiết bị",
      "Mã TB",
      "Loại thiết bị",
      "Vị trí",
      "Loại kiểm định",
      "Số chứng nhận",
      "Ngày cấp",
      "Ngày kiểm định",
      "Ngày hết hạn",
      "Chu kỳ kiểm định",
      "Ngưỡng cảnh báo",
      "Số ngày còn",
      "Đơn vị KT",
      "Kết quả",
      "CQNN",
      "Đã khai báo",
      "Ngày khai báo",
      "Số biên nhận",
      "Trạng thái",
      "Ghi chú",
    ];

    const rows = certs.map((c) => [
      c.code,
      c.equipmentName,
      c.equipmentCode || "",
      getEquipmentTypeLabel(c.equipmentType),
      c.equipmentLocation || "",
      c.inspectionType,
      c.certificateNumber || "",
      fmtDate(c.issueDate),
      fmtDate(c.inspectionDate),
      fmtDate(c.expDate),
      c.inspectionCycle ? `${c.inspectionCycle} ${c.inspectionCycleUnit ? INSPECTION_CYCLE_UNIT_LABELS[c.inspectionCycleUnit] : ""}` : "",
      c.warningThresholdDays ? `${c.warningThresholdDays} ngày` : "",
      String(c.daysLeft || 0),
      c.inspectionAgencyName || INSPECTION_AGENCY_LABELS[c.inspectionAgency],
      c.inspectionResult || "",
      c.governingAgencyName ||
        (c.governingAgency ? INSPECTION_AGENCY_LABELS[c.governingAgency] : ""),
      c.isDeclaredToGov ? "Đã khai báo" : "Chưa khai báo",
      fmtDate(c.declarationDate),
      c.declarationReceipt || "",
      INSPECTION_CERT_STATUS_LABELS[c.status],
      c.notes || "",
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `TOAN_BO_HO_SO_KIEM_DINH_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPDF = () => {
    const exportData =
      selectedIds.size > 0 ? certs.filter((c) => selectedIds.has(c.id)) : certs;

    const html = `
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>Danh sach ho so kiem dinh - Trinh ky CQNN</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 20px; font-size: 12px; }
    h1 { text-align: center; font-size: 18px; margin-bottom: 5px; }
    .subtitle { text-align: center; color: #666; margin-bottom: 20px; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th, td { border: 1px solid #333; padding: 6px 8px; text-align: left; }
    th { background: #f0f0f0; font-weight: bold; }
    .header-row { background: #333; color: white; }
    .declared { color: green; }
    .undeclared { color: red; }
    .footer { margin-top: 30px; font-size: 11px; }
    .signature-section { margin-top: 40px; display: flex; justify-content: space-between; }
    .signature-box { width: 45%; text-align: center; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <h1>BÁO CÁO HỒ SƠ KIỂM ĐỊNH</h1>
  <p class="subtitle">Ngày xuất: ${new Date().toLocaleDateString("vi-VN")} | Số lượng: ${exportData.length} hồ sơ</p>

  <table>
    <thead>
      <tr class="header-row">
        <th>STT</th>
        <th>Mã HS</th>
        <th>Tên thiết bị</th>
        <th>Loại KĐ</th>
        <th>CQNN</th>
        <th>Ngày hết hạn</th>
        <th>Trạng thái khai báo</th>
        <th>Ngày khai báo</th>
      </tr>
    </thead>
    <tbody>
      ${exportData
        .map(
          (c, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${c.code}</td>
        <td>${c.equipmentName}</td>
        <td>${c.inspectionType}</td>
        <td>${c.governingAgencyName || (c.governingAgency ? INSPECTION_AGENCY_LABELS[c.governingAgency] : "—")}</td>
        <td>${fmtDate(c.expDate)}</td>
        <td class="${c.isDeclaredToGov ? "declared" : "undeclared"}">${c.isDeclaredToGov ? "Đã khai báo" : "Chưa khai báo"}</td>
        <td>${c.isDeclaredToGov ? fmtDate(c.declarationDate) : "—"}</td>
      </tr>
      `,
        )
        .join("")}
    </tbody>
  </table>

  <div class="footer">
    <p><strong>Ghi chú:</strong></p>
    <ul>
      <li>Các hồ sơ chưa khai báo CQNN cần được thực hiện khai báo theo quy định</li>
      <li>Hồ sơ đã hết hạn cần được kiểm định lại trước khi tiếp tục vận hành</li>
    </ul>
  </div>

  <div class="signature-section">
    <div class="signature-box">
      <p>Người lập biểu</p>
      <p style="margin-top: 60px;">(Ký và ghi rõ họ tên)</p>
    </div>
    <div class="signature-box">
      <p>Người kiểm tra</p>
      <p style="margin-top: 60px;">(Ký và ghi rõ họ tên)</p>
    </div>
  </div>
</body>
</html>
    `;

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `BAO_CAO_KIEM_DINH_CQNN_${new Date().toISOString().split("T")[0]}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = (id: string) => {
    if (confirm("Bạn có chắc muốn xóa hồ sơ này?")) {
      setCerts((prev) => prev.filter((c) => c.id !== id));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleToggleDeclare = (cert: InspectionCertificate) => {
    // Open modal with form pre-filled
    setDeclarationCert(cert);
    setDeclarationForm({
      declarationDate:
        cert.declarationDate || new Date().toISOString().split("T")[0],
      declarationMethod: cert.declarationMethod || "truc_tuyen",
      declarationReceipt: cert.declarationReceipt || "",
      declarationNotes: cert.declarationNotes || "",
    });
    setShowDeclarationModal(true);
  };

  const handleSaveDeclaration = () => {
    if (!declarationCert) return;

    setCerts((prev) =>
      prev.map((c) =>
        c.id === declarationCert.id
          ? {
              ...c,
              isDeclaredToGov: true,
              declarationDate: declarationForm.declarationDate,
              declarationMethod: declarationForm.declarationMethod,
              declarationReceipt: declarationForm.declarationReceipt,
              declarationNotes: declarationForm.declarationNotes,
            }
          : c,
      ),
    );
    setShowDeclarationModal(false);
    setDeclarationCert(null);
  };

  const handleUndeclare = (cert: InspectionCertificate) => {
    setCerts((prev) =>
      prev.map((c) =>
        c.id === cert.id
          ? {
              ...c,
              isDeclaredToGov: false,
              declarationDate: undefined,
              declarationMethod: undefined,
              declarationReceipt: undefined,
              declarationNotes: undefined,
            }
          : c,
      ),
    );
    setShowDeclarationModal(false);
    setDeclarationCert(null);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary" />
            Quản lý Hồ sơ Kiểm định
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Theo dõi kiểm định thiết bị, khai báo CQNN và xuất báo cáo
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="gap-2 text-sm"
            onClick={handleExportAll}
          >
            <Download className="w-4 h-4" />
            Xuất tất cả
          </Button>
          {selectedIds.size > 0 && (
            <Button
              variant="outline"
              className="gap-2 text-sm"
              onClick={handleExportSelected}
            >
              <Download className="w-4 h-4" />
              Xuất đã chọn ({selectedIds.size})
            </Button>
          )}
          <Button
            variant="outline"
            className="gap-2 text-sm"
            onClick={handleExportPDF}
          >
            <FileText className="w-4 h-4" />
            Xuất PDF trình ký
          </Button>
          <Button
            className="gap-2 text-sm"
            onClick={() => {
              setEditingCert(null);
              setShowForm(true);
            }}
          >
            <Plus className="w-4 h-4" />
            Thêm hồ sơ
          </Button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <StatCard
          icon={FileCheck}
          label="Tổng hồ sơ"
          value={stats.total}
          color="bg-blue-100 text-blue-600"
          onClick={() => setActiveTab("all")}
        />
        <StatCard
          icon={CheckCircle2}
          label="Còn hiệu lực"
          value={stats.valid}
          color="bg-green-100 text-green-600"
        />
        <StatCard
          icon={AlertTriangle}
          label="Sắp hết hạn"
          value={stats.expiring}
          color="bg-yellow-100 text-yellow-600"
          onClick={() => setActiveTab("expiring")}
        />
        <StatCard
          icon={XCircle}
          label="Đã hết hạn"
          value={stats.expired}
          color="bg-red-100 text-red-600"
          urgent={stats.expired > 0}
          onClick={() => setActiveTab("expired")}
        />
        <StatCard
          icon={Square}
          label="Chưa khai báo"
          value={stats.undeclared}
          color="bg-orange-100 text-orange-600"
          onClick={() => setActiveTab("undeclared")}
        />
      </div>

      {/* Alert banners */}
      {stats.expired > 0 && (
        <div className="p-3 rounded-xl border border-red-300 bg-red-50 flex items-start gap-3">
          <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-red-700">
            <strong>{stats.expired} hồ sơ kiểm định đã hết hạn</strong> — Thiết
            bị không được phép vận hành. Liên hệ kiểm định lại ngay.
          </div>
        </div>
      )}
      {stats.expiring > 0 && (
        <div className="p-3 rounded-xl border border-yellow-300 bg-yellow-50 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-yellow-700">
            <strong>{stats.expiring} hồ sơ sắp hết hạn trong 30 ngày</strong> —
            Lên kế hoạch kiểm định lại.
          </div>
        </div>
      )}
      {stats.undeclared > 0 && (
        <div className="p-3 rounded-xl border border-orange-300 bg-orange-50 flex items-start gap-3">
          <Building2 className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-orange-700">
            <strong>{stats.undeclared} hồ sơ chưa khai báo CQNN</strong> — Thực
            hiện khai báo theo quy định.
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b">
        <div className="flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                activeTab === tab.key
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full ${
                  tab.count > 0
                    ? "bg-primary/10 text-primary"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-44">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm theo mã, tên thiết bị..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <select
          value={agencyFilter}
          onChange={(e) => setAgencyFilter(e.target.value)}
          className="border border-border rounded-md px-3 py-2 text-sm bg-background"
        >
          <option value="">Tất cả CQNN</option>
          {Object.entries(INSPECTION_AGENCY_LABELS)
            .filter(([k]) =>
              [
                "cuc_an_toan_vn",
                "cuc_csht",
                "so_ldtbxh",
                "so_tnmt",
                "cuc_pccc",
              ].includes(k),
            )
            .map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
        </select>
        {(search || agencyFilter) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch("");
              setAgencyFilter("");
            }}
          >
            <RefreshCw className="w-4 h-4 mr-1" />
            Reset
          </Button>
        )}
      </div>

      {/* Table */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="py-3 px-4 w-10">
                  <input
                    type="checkbox"
                    checked={
                      filtered.length > 0 &&
                      selectedIds.size === filtered.length
                    }
                    onChange={selectAll}
                    className="w-4 h-4"
                  />
                </th>
                <th className="text-left py-3 px-4 font-medium">Mã HS</th>
                <th className="text-left py-3 px-4 font-medium">Thiết bị</th>
                <th className="text-left py-3 px-4 font-medium">Loại KĐ</th>
                <th className="text-left py-3 px-4 font-medium">
                  Cơ quan quản lý
                </th>
                <th className="text-center py-3 px-4 font-medium">
                  Khai báo CQNN
                </th>
                <th className="text-center py-3 px-4 font-medium">Ngày hết</th>
                <th className="text-left py-3 px-4 font-medium">Trạng thái</th>
                <th className="text-center py-3 px-4 font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="text-center py-8 text-muted-foreground"
                  >
                    Không có hồ sơ nào phù hợp
                  </td>
                </tr>
              ) : (
                filtered.map((cert) => (
                  <tr
                    key={cert.id}
                    className={`border-b hover:bg-muted/30 transition-colors ${cert.status === "het_han" ? "bg-red-50/50" : cert.status === "sap_het_han" ? "bg-yellow-50/50" : ""}`}
                  >
                    <td className="py-3 px-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(cert.id)}
                        onChange={() => toggleSelect(cert.id)}
                        className="w-4 h-4"
                      />
                    </td>
                    <td className="py-3 px-4 font-mono text-xs">{cert.code}</td>
                    <td className="py-3 px-4">
                      <div className="font-medium">{cert.equipmentName}</div>
                      <div className="text-xs text-muted-foreground">
                        {cert.equipmentCode}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <div>{cert.inspectionType}</div>
                      {cert.certificateNumber && (
                        <div className="text-muted-foreground">
                          Số: {cert.certificateNumber}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <Building2 className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                        <span className="font-medium text-sm">
                          {cert.governingAgencyName ||
                            (cert.governingAgency
                              ? INSPECTION_AGENCY_LABELS[cert.governingAgency]
                              : "—")}
                        </span>
                      </div>
                      {cert.governingAgency && (
                        <div className="text-xs text-muted-foreground mt-0.5">
                          Thuộc phạm vi:{" "}
                          {INSPECTION_AGENCY_LABELS[cert.governingAgency]}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleToggleDeclare(cert)}
                        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded border text-xs cursor-pointer transition-colors ${
                          cert.isDeclaredToGov
                            ? "bg-green-100 text-green-700 border-green-200"
                            : "bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200"
                        }`}
                      >
                        {cert.isDeclaredToGov ? (
                          <>
                            <CheckSquare className="w-3.5 h-3.5" />
                            <span>Đã khai báo</span>
                            <Edit className="w-3 h-3 ml-1" />
                          </>
                        ) : (
                          <>
                            <Square className="w-3.5 h-3.5" />
                            <span>Khai báo</span>
                          </>
                        )}
                      </button>
                      {cert.isDeclaredToGov && cert.declarationDate && (
                        <div className="text-xs text-muted-foreground mt-1">
                          {fmtDate(cert.declarationDate)}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div
                        className={
                          cert.daysLeft !== undefined && cert.daysLeft <= 30
                            ? cert.daysLeft <= 0
                              ? "text-red-600 font-semibold"
                              : "text-yellow-600 font-semibold"
                            : ""
                        }
                      >
                        {fmtDate(cert.expDate)}
                      </div>
                      {cert.daysLeft !== undefined && cert.daysLeft > 0 && (
                        <div className="text-xs text-muted-foreground">
                          {cert.daysLeft} ngày
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge
                        status={cert.status}
                        daysLeft={cert.daysLeft}
                      />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-8 h-8"
                          onClick={() => setSelectedCert(cert)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-8 h-8"
                          onClick={() => {
                            setEditingCert(cert);
                            setShowForm(true);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-8 h-8 text-red-500 hover:text-red-600"
                          onClick={() => handleDelete(cert.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="p-3 border-t text-xs text-muted-foreground">
          Hiển thị {filtered.length} / {certs.length} hồ sơ | {selectedIds.size}{" "}
          đã chọn
        </div>
      </Card>

      {/* Detail Modal */}
      {selectedCert && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b bg-muted/30 flex items-center justify-between">
              <h3 className="font-semibold flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-primary" />
                Chi tiết Hồ sơ Kiểm định: {selectedCert.code}
              </h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedCert(null)}
              >
                <XCircle className="w-5 h-5" />
              </Button>
            </div>
            <div className="p-4 space-y-4">
              {/* Thông tin thiết bị */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">
                    Thông tin thiết bị
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">
                        Tên thiết bị:
                      </span>{" "}
                      {selectedCert.equipmentName}
                    </div>
                    <div>
                      <span className="text-muted-foreground">
                        Mã thiết bị:
                      </span>{" "}
                      {selectedCert.equipmentCode || "—"}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Vị trí:</span>{" "}
                      {selectedCert.equipmentLocation || "—"}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Model:</span>{" "}
                      {selectedCert.equipmentModel || "—"}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Hãng:</span>{" "}
                      {selectedCert.equipmentManufacturer || "—"}
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">
                    Thông tin kiểm định
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Loại KĐ:</span>{" "}
                      {selectedCert.inspectionType}
                    </div>
                    <div>
                      <span className="text-muted-foreground">
                        Số chứng nhận:
                      </span>{" "}
                      {selectedCert.certificateNumber || "—"}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Ngày cấp:</span>{" "}
                      {fmtDate(selectedCert.issueDate)}
                    </div>
                    <div>
                      <span className="text-muted-foreground">
                        Ngày hết hạn:
                      </span>{" "}
                      <span
                        className={
                          selectedCert.daysLeft !== undefined &&
                          selectedCert.daysLeft <= 30
                            ? "text-yellow-600 font-semibold"
                            : ""
                        }
                      >
                        {fmtDate(selectedCert.expDate)}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Kết quả:</span>{" "}
                      {selectedCert.inspectionResult === "dat"
                        ? "Đạt"
                        : selectedCert.inspectionResult === "khong_dat"
                          ? "Không đạt"
                          : "—"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Đơn vị & CQNN */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">
                    Đơn vị kiểm định
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Đơn vị:</span>{" "}
                      {selectedCert.inspectionAgencyName ||
                        INSPECTION_AGENCY_LABELS[selectedCert.inspectionAgency]}
                    </div>
                    <div>
                      <span className="text-muted-foreground">
                        Kiểm định viên:
                      </span>{" "}
                      {selectedCert.inspectorName || "—"}
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">
                    Cơ quan quản lý nhà nước
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">CQNN:</span>{" "}
                      {selectedCert.governingAgencyName ||
                        (selectedCert.governingAgency
                          ? INSPECTION_AGENCY_LABELS[
                              selectedCert.governingAgency
                            ]
                          : "—")}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Khai báo:</span>{" "}
                      <span
                        className={
                          selectedCert.isDeclaredToGov
                            ? "text-green-600 font-semibold"
                            : "text-red-600"
                        }
                      >
                        {selectedCert.isDeclaredToGov
                          ? "Đã khai báo"
                          : "Chưa khai báo"}
                      </span>
                    </div>
                    {selectedCert.isDeclaredToGov && (
                      <>
                        <div>
                          <span className="text-muted-foreground">
                            Ngày khai báo:
                          </span>{" "}
                          {fmtDate(selectedCert.declarationDate)}
                        </div>
                        <div>
                          <span className="text-muted-foreground">
                            Số biên nhận:
                          </span>{" "}
                          {selectedCert.declarationReceipt || "—"}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Files */}
              {selectedCert.attachments &&
                selectedCert.attachments.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">
                      File đính kèm
                    </h4>
                    <div className="space-y-1">
                      {selectedCert.attachments.map((att) => (
                        <div
                          key={att.id}
                          className="flex items-center gap-2 text-sm bg-muted/30 p-2 rounded"
                        >
                          <FileText className="w-4 h-4 text-muted-foreground" />
                          <span>{att.name}</span>
                          <span className="text-xs text-muted-foreground">
                            ({fmtDate(att.uploadedAt)})
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* Notes */}
              {selectedCert.notes && (
                <div>
                  <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">
                    Ghi chú
                  </h4>
                  <p className="text-sm bg-muted/30 p-2 rounded">
                    {selectedCert.notes}
                  </p>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Declaration Modal */}
      {showDeclarationModal && declarationCert && (
        <DeclarationModal
          cert={declarationCert}
          form={declarationForm}
          onFormChange={setDeclarationForm}
          onSave={handleSaveDeclaration}
          onClose={() => {
            setShowDeclarationModal(false);
            setDeclarationCert(null);
          }}
          onUndeclare={() => handleUndeclare(declarationCert)}
        />
      )}

      {/* Form Modal */}
      {showForm && (
        <InspectionCertForm
          certificate={editingCert}
          onSave={(data) => {
            if (editingCert) {
              // Update existing
              setCerts((prev) =>
                prev.map((c) =>
                  c.id === editingCert.id
                    ? withComputedStatus({
                        ...c,
                        ...data,
                        updatedAt: new Date().toISOString().split("T")[0],
                      })
                    : c,
                ),
              );
            } else {
              // Add new
              const newCert: InspectionCertificate = withComputedStatus({
                ...data,
                id: `IC${Date.now()}`,
                code: `HSKD-${String(certs.length + 1).padStart(3, "0")}`,
                status: "dang_cho",
                createdAt: new Date().toISOString().split("T")[0],
                updatedAt: new Date().toISOString().split("T")[0],
              } as InspectionCertificate);
              setCerts((prev) => [...prev, newCert]);
            }
            setShowForm(false);
            setEditingCert(null);
          }}
          onClose={() => {
            setShowForm(false);
            setEditingCert(null);
          }}
          existingCodes={certs.map((c) => c.code)}
        />
      )}
    </div>
  );
}
