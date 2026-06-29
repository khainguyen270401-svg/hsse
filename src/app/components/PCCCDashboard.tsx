// PCCC Dashboard - Phòng cháy chữa cháy Dashboard

import { useState } from "react";
import {
  Flame,
  AlertTriangle,
  ShieldCheck,
  Wrench,
  Calendar,
  FileWarning,
  Plus,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronRight,
  AlertCircle,
  Activity,
  Target,
  Users,
  FileText,
} from "lucide-react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import {
  PCCCDevice,
  PCCCInspection,
  PCCCIncident,
  PCCCDrill,
  DEVICE_TYPE_LABELS,
  DEVICE_STATUS_LABELS,
  DEVICE_STATUS_COLORS,
  INSPECTION_TYPE_LABELS,
  INSPECTION_RESULT_LABELS,
  INCIDENT_SEVERITY_LABELS,
  INCIDENT_SEVERITY_COLORS,
  INCIDENT_STATUS_LABELS,
  DRILL_TYPE_LABELS,
  DRILL_STATUS_LABELS,
} from "./PCCCTypes";
import {
  getDashboardStats,
  getDevicesNeedingMaintenance,
  getUpcomingInspections,
  getRecentIncidents,
  getUpcomingDrills,
  formatDate,
  formatCurrency,
  getDaysUntil,
} from "../services/PCCCService";
import { PCCCIncidentForm } from "./PCCCIncidentForm";
import { PCCCDeviceForm } from "./PCCCDeviceForm";
import { PCCCInspectionForm } from "./PCCCInspectionForm";

interface PCCCDashboardProps {
  devices: PCCCDevice[];
  inspections: PCCCInspection[];
  incidents: PCCCIncident[];
  drills: PCCCDrill[];
  onViewDevice: (device: PCCCDevice) => void;
  onViewInspection: (inspection: PCCCInspection) => void;
  onViewIncident: (incident: PCCCIncident) => void;
  onAddDevice: (device: PCCCDevice) => void;
  onAddInspection: (inspection: PCCCInspection) => void;
  onAddIncident: (incident: PCCCIncident) => void;
}

export function PCCCDashboard({
  devices,
  inspections,
  incidents,
  drills,
  onViewDevice,
  onViewInspection,
  onViewIncident,
  onAddDevice,
  onAddInspection,
  onAddIncident,
}: PCCCDashboardProps) {
  const [activeTab, setActiveTab] = useState<
    "overview" | "devices" | "inspections" | "incidents"
  >("overview");
  const [showIncidentForm, setShowIncidentForm] = useState(false);
  const [showDeviceForm, setShowDeviceForm] = useState(false);
  const [showInspectionForm, setShowInspectionForm] = useState(false);

  const stats = getDashboardStats(devices, inspections, incidents, drills);
  const needsMaintenance = getDevicesNeedingMaintenance(devices, 30);
  const upcomingInspections = getUpcomingInspections(inspections, 30);
  const recentIncidents = getRecentIncidents(incidents, 5);
  const upcomingDrills = getUpcomingDrills(drills, 60);

  const tabs = [
    { key: "overview" as const, label: "Tổng quan", icon: Activity },
    {
      key: "devices" as const,
      label: "Thiết bị",
      icon: ShieldCheck,
      count: devices.length,
    },
    {
      key: "inspections" as const,
      label: "Kiểm tra",
      icon: Calendar,
      count: inspections.length,
    },
    {
      key: "incidents" as const,
      label: "Sự cố",
      icon: AlertCircle,
      count: incidents.length,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="flex items-center gap-2">
            <Flame className="w-6 h-6 text-orange-500" />
            Phòng cháy chữa cháy
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Quản lý thiết bị PCCC - Kiểm tra - Sự cố - Diễn tập
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => setShowDeviceForm(true)}
          >
            <Plus className="w-4 h-4" />
            Thiết bị mới
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => setShowInspectionForm(true)}
          >
            <Calendar className="w-4 h-4" />
            Lên lịch kiểm tra
          </Button>
          <Button
            size="sm"
            className="gap-2 bg-orange-500 hover:bg-orange-600"
            onClick={() => setShowIncidentForm(true)}
          >
            <AlertTriangle className="w-4 h-4" />
            Báo sự cố
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card
          className="p-4 cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => setActiveTab("devices")}
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-orange-100 text-orange-600">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Tổng thiết bị</p>
              <p className="text-2xl text-foreground">{stats.devices.total}</p>
              <p className="text-xs text-muted-foreground">
                {stats.devices.complianceRate}% sẵn sàng
              </p>
            </div>
          </div>
        </Card>

        <Card
          className={`p-4 ${stats.expiredDevices > 0 ? "border-red-200 bg-red-50/20" : ""}`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                stats.expiredDevices > 0
                  ? "bg-red-100 text-red-600"
                  : "bg-green-100 text-green-600"
              }`}
            >
              <FileWarning className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Cần bảo dưỡng</p>
              <p
                className={`text-2xl ${stats.expiredDevices > 0 ? "text-red-600" : "text-foreground"}`}
              >
                {stats.devices.needsMaintenance +
                  stats.devices.damaged +
                  stats.devices.expired}
              </p>
              <p className="text-xs text-muted-foreground">
                {stats.devices.expired} hết hạn
              </p>
            </div>
          </div>
        </Card>

        <Card
          className="p-4 cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => setActiveTab("inspections")}
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-100 text-blue-600">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Kiểm tra sắp tới</p>
              <p className="text-2xl text-foreground">
                {stats.upcomingInspections}
              </p>
              <p className="text-xs text-muted-foreground">
                {stats.overdueInspections} quá hạn
              </p>
            </div>
          </div>
        </Card>

        <Card
          className={`p-4 cursor-pointer hover:shadow-md transition-shadow ${stats.openIncidents > 0 ? "border-orange-200 bg-orange-50/20" : ""}`}
          onClick={() => setActiveTab("incidents")}
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                stats.openIncidents > 0
                  ? "bg-orange-100 text-orange-600"
                  : "bg-green-100 text-green-600"
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Sự cố</p>
              <p className="text-2xl text-foreground">
                {stats.incidentsThisMonth}
              </p>
              <p className="text-xs text-muted-foreground">
                {stats.openIncidents} đang xử lý
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-3 text-sm border-b-2 transition-colors ${
              activeTab === tab.key
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
            {tab.count !== undefined && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs bg-muted">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Devices needing maintenance */}
          <Card className="p-5">
            <div className="flex items-center justify-between pb-3 border-b border-border mb-3">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-orange-500" />
                <span className="text-sm font-medium">
                  Thiết bị cần bảo dưỡng
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="gap-1 text-xs"
                onClick={() => setActiveTab("devices")}
              >
                Xem tất cả <ChevronRight className="w-3 h-3" />
              </Button>
            </div>
            {needsMaintenance.length === 0 ? (
              <div className="py-8 text-center text-green-600">
                <CheckCircle2 className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Tất cả thiết bị đang hoạt động tốt</p>
              </div>
            ) : (
              <div className="space-y-2">
                {needsMaintenance.slice(0, 5).map((device) => (
                  <div
                    key={device.id}
                    className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/20 cursor-pointer transition-colors"
                    onClick={() => onViewDevice(device)}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        device.status === "expired"
                          ? "bg-red-100 text-red-600"
                          : device.status === "damaged"
                            ? "bg-red-100 text-red-600"
                            : "bg-yellow-100 text-yellow-600"
                      }`}
                    >
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {device.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {device.code}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className={DEVICE_STATUS_COLORS[device.status]}
                    >
                      {DEVICE_STATUS_LABELS[device.status]}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Upcoming inspections */}
          <Card className="p-5">
            <div className="flex items-center justify-between pb-3 border-b border-border mb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-500" />
                <span className="text-sm font-medium">
                  Lịch kiểm tra sắp tới
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="gap-1 text-xs"
                onClick={() => setActiveTab("inspections")}
              >
                Xem tất cả <ChevronRight className="w-3 h-3" />
              </Button>
            </div>
            {upcomingInspections.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                <Calendar className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">
                  Không có lịch kiểm tra trong 30 ngày tới
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {upcomingInspections.slice(0, 5).map((insp) => (
                  <div
                    key={insp.id}
                    className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/20 cursor-pointer transition-colors"
                    onClick={() => onViewInspection(insp)}
                  >
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-100 text-blue-600">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {insp.code}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {insp.location.building} -{" "}
                        {INSPECTION_TYPE_LABELS[insp.type]}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {formatDate(insp.scheduledDate)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {insp.inspector.name}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Recent incidents */}
          <Card className="p-5">
            <div className="flex items-center justify-between pb-3 border-b border-border mb-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500" />
                <span className="text-sm font-medium">Sự cố gần đây</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="gap-1 text-xs"
                onClick={() => setActiveTab("incidents")}
              >
                Xem tất cả <ChevronRight className="w-3 h-3" />
              </Button>
            </div>
            {recentIncidents.length === 0 ? (
              <div className="py-8 text-center text-green-600">
                <CheckCircle2 className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Không có sự cố nào gần đây</p>
              </div>
            ) : (
              <div className="space-y-2">
                {recentIncidents.slice(0, 5).map((inc) => (
                  <div
                    key={inc.id}
                    className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/20 cursor-pointer transition-colors"
                    onClick={() => onViewIncident(inc)}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        inc.severity === "major" ||
                        inc.severity === "catastrophic"
                          ? "bg-red-100 text-red-600"
                          : inc.severity === "moderate"
                            ? "bg-orange-100 text-orange-600"
                            : "bg-yellow-100 text-yellow-600"
                      }`}
                    >
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium truncate">
                          {inc.code}
                        </p>
                        <Badge
                          variant="outline"
                          className={INCIDENT_SEVERITY_COLORS[inc.severity]}
                        >
                          {INCIDENT_SEVERITY_LABELS[inc.severity]}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {inc.location.building}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm">{formatDate(inc.incidentDate)}</p>
                      <p className="text-xs text-muted-foreground">
                        {INCIDENT_STATUS_LABELS[inc.status]}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Upcoming drills */}
          <Card className="p-5">
            <div className="flex items-center justify-between pb-3 border-b border-border mb-3">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-purple-500" />
                <span className="text-sm font-medium">Diễn tập PCCC</span>
              </div>
            </div>
            {upcomingDrills.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                <Target className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">
                  Không có lịch diễn tập trong 60 ngày tới
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {upcomingDrills.slice(0, 4).map((drill) => (
                  <div
                    key={drill.id}
                    className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/20 cursor-pointer transition-colors"
                  >
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-purple-100 text-purple-600">
                      <Users className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {drill.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {DRILL_TYPE_LABELS[drill.type]}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {formatDate(drill.scheduledDate)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {drill.participants} người
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {activeTab === "devices" && (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/20 text-xs text-muted-foreground">
                <tr>
                  <th className="text-left py-3 px-4">Thiết bị</th>
                  <th className="text-left py-3 px-3">Loại</th>
                  <th className="text-left py-3 px-3">Vị trí</th>
                  <th className="text-center py-3 px-3">Bảo trì tiếp</th>
                  <th className="text-center py-3 px-3">Tình trạng</th>
                  <th className="py-3 px-3"></th>
                </tr>
              </thead>
              <tbody>
                {devices.map((device) => (
                  <tr
                    key={device.id}
                    className="border-b border-border/60 hover:bg-muted/10 cursor-pointer"
                    onClick={() => onViewDevice(device)}
                  >
                    <td className="py-3 px-4">
                      <p className="font-mono text-xs text-primary mb-0.5">
                        {device.code}
                      </p>
                      <p className="text-sm">{device.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {device.manufacturer} {device.model}
                      </p>
                    </td>
                    <td className="py-3 px-3">
                      <span className="text-xs">
                        {DEVICE_TYPE_LABELS[device.type]}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs">
                      <p>{device.location.building}</p>
                      <p className="text-muted-foreground">
                        {device.location.floor} - {device.location.area}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-center text-xs">
                      <p>{formatDate(device.nextMaintenanceDate)}</p>
                      {getDaysUntil(device.nextMaintenanceDate) <= 30 && (
                        <p className="text-orange-600">
                          Còn {getDaysUntil(device.nextMaintenanceDate)} ngày
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <Badge
                        variant="outline"
                        className={DEVICE_STATUS_COLORS[device.status]}
                      >
                        {DEVICE_STATUS_LABELS[device.status]}
                      </Badge>
                    </td>
                    <td className="py-3 px-3">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          onViewDevice(device);
                        }}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-2 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Hiển thị {devices.length} thiết bị
            </p>
          </div>
        </Card>
      )}

      {activeTab === "inspections" && (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/20 text-xs text-muted-foreground">
                <tr>
                  <th className="text-left py-3 px-4">Mã kiểm tra</th>
                  <th className="text-left py-3 px-3">Loại</th>
                  <th className="text-left py-3 px-3">Địa điểm</th>
                  <th className="text-left py-3 px-3">Người kiểm tra</th>
                  <th className="text-center py-3 px-3">Ngày</th>
                  <th className="text-center py-3 px-3">Kết quả</th>
                  <th className="py-3 px-3"></th>
                </tr>
              </thead>
              <tbody>
                {inspections.map((insp) => (
                  <tr
                    key={insp.id}
                    className="border-b border-border/60 hover:bg-muted/10 cursor-pointer"
                    onClick={() => onViewInspection(insp)}
                  >
                    <td className="py-3 px-4">
                      <p className="font-mono text-xs text-primary">
                        {insp.code}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-xs">
                      {INSPECTION_TYPE_LABELS[insp.type]}
                    </td>
                    <td className="py-3 px-3 text-xs">
                      <p>{insp.location.building}</p>
                      <p className="text-muted-foreground">
                        {insp.location.floor}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-xs">
                      <p>{insp.inspector.name}</p>
                      {insp.inspector.certificate && (
                        <p className="text-muted-foreground">
                          {insp.inspector.certificate}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-3 text-center text-xs">
                      {formatDate(insp.scheduledDate)}
                    </td>
                    <td className="py-3 px-3 text-center">
                      {insp.result ? (
                        <Badge
                          variant="outline"
                          className={
                            insp.result === "pass"
                              ? "bg-green-100 text-green-700 border-green-200"
                              : insp.result === "conditional"
                                ? "bg-yellow-100 text-yellow-700 border-yellow-200"
                                : "bg-red-100 text-red-700 border-red-200"
                          }
                        >
                          {INSPECTION_RESULT_LABELS[insp.result]}
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="bg-gray-100 text-gray-600"
                        >
                          {insp.status === "scheduled"
                            ? "Chờ thực hiện"
                            : insp.status}
                        </Badge>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          onViewInspection(insp);
                        }}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-2 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Hiển thị {inspections.length} phiên kiểm tra
            </p>
          </div>
        </Card>
      )}

      {activeTab === "incidents" && (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/20 text-xs text-muted-foreground">
                <tr>
                  <th className="text-left py-3 px-4">Mã sự cố</th>
                  <th className="text-left py-3 px-3">Thời gian</th>
                  <th className="text-left py-3 px-3">Địa điểm</th>
                  <th className="text-center py-3 px-3">Mức độ</th>
                  <th className="text-left py-3 px-3">Thiệt hại</th>
                  <th className="text-center py-3 px-3">Trạng thái</th>
                  <th className="py-3 px-3"></th>
                </tr>
              </thead>
              <tbody>
                {incidents.map((inc) => (
                  <tr
                    key={inc.id}
                    className="border-b border-border/60 hover:bg-muted/10 cursor-pointer"
                    onClick={() => onViewIncident(inc)}
                  >
                    <td className="py-3 px-4">
                      <p className="font-mono text-xs text-primary">
                        {inc.code}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-xs">
                      <p>{formatDate(inc.incidentDate)}</p>
                      <p className="text-muted-foreground">
                        {inc.incidentTime}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-xs">
                      <p>{inc.location.building}</p>
                      <p className="text-muted-foreground">
                        {inc.location.floor}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <Badge
                        variant="outline"
                        className={INCIDENT_SEVERITY_COLORS[inc.severity]}
                      >
                        {INCIDENT_SEVERITY_LABELS[inc.severity]}
                      </Badge>
                    </td>
                    <td className="py-3 px-3 text-xs">
                      <p>{inc.propertyDamage.description}</p>
                      {inc.propertyDamage.estimatedCost > 0 && (
                        <p className="text-red-600">
                          {formatCurrency(inc.propertyDamage.estimatedCost)}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <Badge
                        variant="outline"
                        className={
                          inc.status === "closed"
                            ? "bg-green-100 text-green-700 border-green-200"
                            : inc.status === "investigating"
                              ? "bg-blue-100 text-blue-700 border-blue-200"
                              : "bg-gray-100 text-gray-700 border-gray-200"
                        }
                      >
                        {INCIDENT_STATUS_LABELS[inc.status]}
                      </Badge>
                    </td>
                    <td className="py-3 px-3">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          onViewIncident(inc);
                        }}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-2 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Hiển thị {incidents.length} sự cố
            </p>
          </div>
        </Card>
      )}

      {/* Modal Forms */}
      {showIncidentForm && (
        <PCCCIncidentForm
          onSubmit={(incident) => {
            onAddIncident(incident);
            setShowIncidentForm(false);
          }}
          onClose={() => setShowIncidentForm(false)}
        />
      )}

      {showDeviceForm && (
        <PCCCDeviceForm
          onSubmit={(device) => {
            onAddDevice(device);
            setShowDeviceForm(false);
          }}
          onClose={() => setShowDeviceForm(false)}
        />
      )}

      {showInspectionForm && (
        <PCCCInspectionForm
          onSubmit={(inspection) => {
            onAddInspection(inspection);
            setShowInspectionForm(false);
          }}
          onClose={() => setShowInspectionForm(false)}
        />
      )}
    </div>
  );
}
