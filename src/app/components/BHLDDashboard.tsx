// BHLĐ Dashboard - Bảo hộ Lao động Dashboard

import { useState, useMemo } from 'react';
import {
  ShieldCheck, Package, Users, ClipboardCheck, Wrench, AlertTriangle,
  Plus, Search, Eye, Download, Calendar, CheckCircle2, XCircle,
  Clock, ChevronRight, Filter, RefreshCw, Package2,
  AlertCircle, FileText, Settings, Truck, Star, Phone, Mail,
  CalendarDays, ShieldAlert,
} from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  BHLDDevice,
  BHLDAssignment,
  BHLDInspection,
  BHLDMaintenance,
  BHLDSupplier,
  BHLD_CATEGORY_LABELS,
  BHLD_STATUS_LABELS,
  BHLD_STATUS_COLORS,
  ASSIGNMENT_STATUS_LABELS,
  INSPECTION_RESULT_LABELS,
  INSPECTION_RESULT_COLORS,
  SAMPLE_BHLD_DEVICES,
  SAMPLE_BHLD_ASSIGNMENTS,
  SAMPLE_BHLD_INSPECTIONS,
  SAMPLE_BHLD_MAINTENANCE,
  SAMPLE_BHLD_SUPPLIERS,
} from './BaoHoLaoDongTypes';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtDate(d?: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('vi-VN');
}
function fmtCurrency(v?: number) {
  if (!v) return '—';
  return v.toLocaleString('vi-VN') + ' ₫';
}
function getDaysUntil(d?: string) {
  if (!d) return null;
  const days = Math.floor((new Date(d).getTime() - Date.now()) / 86400000);
  return days;
}

// ─── Main Component ────────────────────────────────────────────────────────────

export function BHLDDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'devices' | 'assignments' | 'inspections' | 'suppliers'>('overview');
  const [searchDevice, setSearchDevice] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchAssignment, setSearchAssignment] = useState('');
  const [showNewAssignment, setShowNewAssignment] = useState(false);
  const [showNewInspection, setShowNewInspection] = useState(false);
  const [showNewDevice, setShowNewDevice] = useState(false);

  // Stats
  const stats = useMemo(() => {
    const devices = SAMPLE_BHLD_DEVICES;
    const assignments = SAMPLE_BHLD_ASSIGNMENTS;
    const inspections = SAMPLE_BHLD_INSPECTIONS;
    const inspectionsCompleted = inspections.filter(i => i.status === 'completed');
    const pendingInspections = inspections.filter(i => i.status === 'scheduled');
    const needsAttention = devices.filter(d => d.status === 'damaged' || d.status === 'expired').length;
    const totalValue = devices.reduce((sum, d) => sum + (d.price || 0) * d.quantity, 0);
    return {
      totalDevices: devices.length,
      totalQuantity: devices.reduce((sum, d) => sum + d.quantity, 0),
      availableQty: devices.reduce((sum, d) => sum + d.availableQty, 0),
      assignedCount: assignments.filter(a => a.status === 'active').length,
      pendingInspections: pendingInspections.length,
      completedInspections: inspectionsCompleted.length,
      nonCompliantFindings: inspectionsCompleted.reduce((sum, i) => sum + i.nonCompliantCount, 0),
      needsAttention,
      totalValue,
    };
  }, []);

  const tabs = [
    { key: 'overview' as const, label: 'Tổng quan', icon: ShieldCheck },
    { key: 'devices' as const, label: 'Kho thiết bị', icon: Package, count: SAMPLE_BHLD_DEVICES.length },
    { key: 'assignments' as const, label: 'Cấp phát', icon: Users, count: SAMPLE_BHLD_ASSIGNMENTS.length },
    { key: 'inspections' as const, label: 'Kiểm tra', icon: ClipboardCheck, count: SAMPLE_BHLD_INSPECTIONS.length },
    { key: 'suppliers' as const, label: 'Nhà cung cấp', icon: Truck, count: SAMPLE_BHLD_SUPPLIERS.length },
  ];

  const categories = Object.entries(BHLD_CATEGORY_LABELS);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-blue-600" />
            Bảo hộ Lao động
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Quản lý trang bị BHLĐ - Cấp phát - Kiểm tra - Nhà cung cấp
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-2" onClick={() => setShowNewDevice(true)}>
            <Plus className="w-4 h-4" />Thiết bị mới
          </Button>
          <Button variant="outline" size="sm" className="gap-2" onClick={() => setShowNewAssignment(true)}>
            <Users className="w-4 h-4" />Cấp phát mới
          </Button>
          <Button size="sm" className="gap-2" onClick={() => setShowNewInspection(true)}>
            <ClipboardCheck className="w-4 h-4" />Lên lịch kiểm tra
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('devices')}>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-100 text-blue-600">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Tổng thiết bị</p>
              <p className="text-2xl text-foreground">{stats.totalDevices}</p>
              <p className="text-xs text-muted-foreground">{stats.availableQty} sẵn sàng</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('assignments')}>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-green-100 text-green-600">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Đã cấp phát</p>
              <p className="text-2xl text-foreground">{stats.assignedCount}</p>
              <p className="text-xs text-muted-foreground">NLĐ đang sử dụng</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('inspections')}>
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stats.pendingInspections > 0 ? 'bg-yellow-100 text-yellow-600' : 'bg-blue-100 text-blue-600'}`}>
              <ClipboardCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Kiểm tra</p>
              <p className="text-2xl text-foreground">{stats.completedInspections}</p>
              <p className="text-xs text-muted-foreground">{stats.pendingInspections} sắp tới</p>
            </div>
          </div>
        </Card>

        <Card className={`p-4 ${stats.needsAttention > 0 ? 'border-red-200' : ''}`}>
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stats.needsAttention > 0 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Cần chú ý</p>
              <p className={`text-2xl ${stats.needsAttention > 0 ? 'text-red-600' : 'text-foreground'}`}>
                {stats.needsAttention}
              </p>
              <p className="text-xs text-muted-foreground">Hỏng / Hết hạn</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border overflow-x-auto">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-3 text-sm border-b-2 transition-colors whitespace-nowrap ${
              activeTab === tab.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'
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

      {/* ── TAB: Tổng quan ── */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Thiết bị cần chú ý */}
          <Card className="p-5">
            <div className="flex items-center justify-between pb-3 border-b border-border mb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <span className="text-sm font-medium">Thiết bị cần chú ý</span>
              </div>
              <Button variant="ghost" size="sm" className="gap-1 text-xs" onClick={() => setActiveTab('devices')}>
                Xem tất cả <ChevronRight className="w-3 h-3" />
              </Button>
            </div>
            {SAMPLE_BHLD_DEVICES.filter(d => d.status === 'damaged' || d.status === 'expired').length === 0 ? (
              <div className="py-8 text-center text-green-600">
                <CheckCircle2 className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Tất cả thiết bị đang hoạt động tốt</p>
              </div>
            ) : (
              <div className="space-y-2">
                {SAMPLE_BHLD_DEVICES.filter(d => d.status === 'damaged' || d.status === 'expired').slice(0, 5).map(device => (
                  <div key={device.id} className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/20 transition-colors">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${device.status === 'expired' ? 'bg-orange-100 text-orange-600' : 'bg-red-100 text-red-600'}`}>
                      <Package className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{device.name}</p>
                      <p className="text-xs text-muted-foreground">{device.code}</p>
                    </div>
                    <Badge variant="outline" className={BHLD_STATUS_COLORS[device.status]}>
                      {BHLD_STATUS_LABELS[device.status]}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Kiểm tra sắp tới */}
          <Card className="p-5">
            <div className="flex items-center justify-between pb-3 border-b border-border mb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-500" />
                <span className="text-sm font-medium">Lịch kiểm tra sắp tới</span>
              </div>
              <Button variant="ghost" size="sm" className="gap-1 text-xs" onClick={() => setActiveTab('inspections')}>
                Xem tất cả <ChevronRight className="w-3 h-3" />
              </Button>
            </div>
            {SAMPLE_BHLD_INSPECTIONS.filter(i => i.status === 'scheduled').length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                <Calendar className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Không có lịch kiểm tra trong tháng</p>
              </div>
            ) : (
              <div className="space-y-2">
                {SAMPLE_BHLD_INSPECTIONS.filter(i => i.status === 'scheduled').slice(0, 4).map(insp => (
                  <div key={insp.id} className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/20 transition-colors">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-100 text-blue-600">
                      <ClipboardCheck className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{insp.inspectionCode}</p>
                      <p className="text-xs text-muted-foreground">{insp.department}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{fmtDate(insp.inspectionDate)}</p>
                      <p className="text-xs text-muted-foreground">{insp.inspector.name}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Cấp phát gần đây */}
          <Card className="p-5">
            <div className="flex items-center justify-between pb-3 border-b border-border mb-3">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium">Cấp phát gần đây</span>
              </div>
              <Button variant="ghost" size="sm" className="gap-1 text-xs" onClick={() => setActiveTab('assignments')}>
                Xem tất cả <ChevronRight className="w-3 h-3" />
              </Button>
            </div>
            <div className="space-y-2">
              {SAMPLE_BHLD_ASSIGNMENTS.slice(0, 4).map(assign => (
                <div key={assign.id} className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/20 transition-colors">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${assign.status === 'active' ? 'bg-green-100 text-green-600' : assign.status === 'needs_replacement' ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-600'}`}>
                    <Users className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{assign.employee.fullName}</p>
                    <p className="text-xs text-muted-foreground">{assign.employee.department} · {assign.items.length} thiết bị</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm">{fmtDate(assign.assignmentDate)}</p>
                    <p className="text-xs text-muted-foreground">{ASSIGNMENT_STATUS_LABELS[assign.status]}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Nhà cung cấp */}
          <Card className="p-5">
            <div className="flex items-center justify-between pb-3 border-b border-border mb-3">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-purple-500" />
                <span className="text-sm font-medium">Nhà cung cấp</span>
              </div>
              <Button variant="ghost" size="sm" className="gap-1 text-xs" onClick={() => setActiveTab('suppliers')}>
                Xem tất cả <ChevronRight className="w-3 h-3" />
              </Button>
            </div>
            <div className="space-y-2">
              {SAMPLE_BHLD_SUPPLIERS.slice(0, 3).map(supplier => (
                <div key={supplier.id} className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/20 transition-colors">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-purple-100 text-purple-600">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{supplier.name}</p>
                    <p className="text-xs text-muted-foreground">{supplier.contactPerson}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3 text-yellow-500" />
                    <span className="text-sm">{supplier.rating}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ── TAB: Kho thiết bị ── */}
      {activeTab === 'devices' && (
        <div className="space-y-4">
          {/* Filter */}
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-44">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                value={searchDevice}
                onChange={e => setSearchDevice(e.target.value)}
                placeholder="Tìm thiết bị..."
                className="w-full pl-9 pr-3 py-2 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none"
            >
              <option value="">Tất cả loại</option>
              {categories.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none"
            >
              <option value="">Tất cả trạng thái</option>
              {Object.entries(BHLD_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>

          {/* Device Table */}
          <Card className="p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/20 text-xs text-muted-foreground">
                  <tr>
                    <th className="text-left py-3 px-4">Thiết bị</th>
                    <th className="text-left py-3 px-3">Loại</th>
                    <th className="text-center py-3 px-3">Số lượng</th>
                    <th className="text-center py-3 px-3">Sẵn sàng</th>
                    <th className="text-left py-3 px-3">Kho</th>
                    <th className="text-center py-3 px-3">Tình trạng</th>
                    <th className="py-3 px-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {SAMPLE_BHLD_DEVICES
                    .filter(d => {
                      if (searchDevice && !d.name.toLowerCase().includes(searchDevice.toLowerCase()) && !d.code.toLowerCase().includes(searchDevice.toLowerCase())) return false;
                      if (categoryFilter && d.category !== categoryFilter) return false;
                      if (statusFilter && d.status !== statusFilter) return false;
                      return true;
                    })
                    .map(device => {
                      const daysToExpiry = getDaysUntil(device.expiryDate);
                      return (
                        <tr key={device.id} className="border-b border-border/60 hover:bg-muted/10">
                          <td className="py-3 px-4">
                            <p className="font-mono text-xs text-primary mb-0.5">{device.code}</p>
                            <p className="text-sm">{device.name}</p>
                            <p className="text-xs text-muted-foreground">{device.brand} {device.model}</p>
                          </td>
                          <td className="py-3 px-3">
                            <span className="text-xs">{BHLD_CATEGORY_LABELS[device.category]}</span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className="text-sm">{device.quantity}</span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className={`text-sm ${device.availableQty < 10 ? 'text-orange-600' : 'text-green-600'}`}>
                              {device.availableQty}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-xs">
                            <p>{device.location}</p>
                            {device.expiryDate && (
                              <p className={`${daysToExpiry && daysToExpiry <= 30 ? 'text-orange-600' : 'text-muted-foreground'}`}>
                                {daysToExpiry && daysToExpiry <= 30 ? `Hết hạn: ${daysToExpiry}ngày` : `Hết hạn: ${fmtDate(device.expiryDate)}`}
                              </p>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <Badge variant="outline" className={BHLD_STATUS_COLORS[device.status]}>
                              {BHLD_STATUS_LABELS[device.status]}
                            </Badge>
                          </td>
                          <td className="py-3 px-3">
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                              <Eye className="w-3.5 h-3.5" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-2 border-t border-border">
              <p className="text-xs text-muted-foreground">
                Hiển thị {SAMPLE_BHLD_DEVICES.length} thiết bị · Tổng giá trị: {fmtCurrency(stats.totalValue)}
              </p>
            </div>
          </Card>
        </div>
      )}

      {/* ── TAB: Cấp phát ── */}
      {activeTab === 'assignments' && (
        <div className="space-y-4">
          {/* Search */}
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-44">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                value={searchAssignment}
                onChange={e => setSearchAssignment(e.target.value)}
                placeholder="Tìm theo tên nhân viên..."
                className="w-full pl-9 pr-3 py-2 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <Button size="sm" className="gap-2" onClick={() => setShowNewAssignment(true)}>
              <Plus className="w-4 h-4" />Cấp phát mới
            </Button>
          </div>

          {/* Assignment Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SAMPLE_BHLD_ASSIGNMENTS.filter(a => {
              if (searchAssignment && !a.employee.fullName.toLowerCase().includes(searchAssignment.toLowerCase())) return false;
              return true;
            }).map(assign => (
              <Card key={assign.id} className="p-4 overflow-hidden">
                <div className="flex items-start gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${assign.status === 'active' ? 'bg-green-100 text-green-600' : assign.status === 'needs_replacement' ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-600'}`}>
                    <Users className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-mono text-xs text-primary">{assign.assignmentCode}</p>
                    <p className="text-sm font-medium">{assign.employee.fullName}</p>
                    <p className="text-xs text-muted-foreground">{assign.employee.department} · {assign.employee.position}</p>
                  </div>
                  <Badge variant="outline" className={
                    assign.status === 'active' ? 'bg-green-100 text-green-700 border-green-200' :
                    assign.status === 'needs_replacement' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                    'bg-gray-100 text-gray-700 border-gray-200'
                  }>
                    {ASSIGNMENT_STATUS_LABELS[assign.status]}
                  </Badge>
                </div>

                {/* Items */}
                <div className="border-t border-border pt-3 space-y-2">
                  {assign.items.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <Package className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <span className="flex-1 truncate">{item.deviceName}</span>
                      <span className="text-muted-foreground">x{item.quantity}</span>
                      {item.size && <span className="text-muted-foreground">| Size: {item.size}</span>}
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between border-t border-border pt-3 mt-3">
                  <span className="text-xs text-muted-foreground">
                    <Calendar className="w-3 h-3 inline mr-1" />
                    {fmtDate(assign.assignmentDate)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Người cấp: {assign.issuedBy}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB: Kiểm tra ── */}
      {activeTab === 'inspections' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              <Button size="sm" className="gap-2" onClick={() => setShowNewInspection(true)}>
                <Plus className="w-4 h-4" />Lên lịch kiểm tra
              </Button>
            </div>
          </div>

          {/* Inspection Table */}
          <Card className="p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/20 text-xs text-muted-foreground">
                  <tr>
                    <th className="text-left py-3 px-4">Mã kiểm tra</th>
                    <th className="text-left py-3 px-3">Ngày</th>
                    <th className="text-left py-3 px-3">Bộ phận</th>
                    <th className="text-left py-3 px-3">Người kiểm tra</th>
                    <th className="text-center py-3 px-3">Loại</th>
                    <th className="text-center py-3 px-3">Kết quả</th>
                    <th className="text-center py-3 px-3">Tuân thủ</th>
                    <th className="py-3 px-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {SAMPLE_BHLD_INSPECTIONS.map(insp => (
                    <tr key={insp.id} className="border-b border-border/60 hover:bg-muted/10">
                      <td className="py-3 px-4">
                        <p className="font-mono text-xs text-primary">{insp.inspectionCode}</p>
                      </td>
                      <td className="py-3 px-3 text-xs">
                        {fmtDate(insp.inspectionDate)}
                      </td>
                      <td className="py-3 px-3 text-xs">
                        <p>{insp.department}</p>
                        <p className="text-muted-foreground">{insp.location}</p>
                      </td>
                      <td className="py-3 px-3 text-xs">
                        <p>{insp.inspector.name}</p>
                        {insp.inspector.certificate && (
                          <p className="text-muted-foreground">{insp.inspector.certificate}</p>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <Badge variant="outline" className={
                          insp.type === 'scheduled' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                          insp.type === 'surprise' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                          'bg-purple-100 text-purple-700 border-purple-200'
                        }>
                          {insp.type === 'scheduled' ? 'Định kỳ' : insp.type === 'surprise' ? 'Đột xuất' : 'Sau sự cố'}
                        </Badge>
                      </td>
                      <td className="py-3 px-3 text-center">
                        {insp.result ? (
                          <Badge variant="outline" className={INSPECTION_RESULT_COLORS[insp.result]}>
                            {INSPECTION_RESULT_LABELS[insp.result]}
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-gray-100 text-gray-600">
                            {insp.status === 'scheduled' ? 'Chờ thực hiện' : 'Đang thực hiện'}
                          </Badge>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center text-xs">
                        <span className="text-green-600">{insp.compliantCount} đạt</span>
                        {insp.nonCompliantCount > 0 && (
                          <span className="text-red-600"> · {insp.nonCompliantCount} không</span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ── TAB: Nhà cung cấp ── */}
      {activeTab === 'suppliers' && (
        <div className="space-y-4">
          <Card className="p-5">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border text-xs text-muted-foreground">
                  <tr>
                    <th className="text-left py-3 px-4">Nhà cung cấp</th>
                    <th className="text-left py-3 px-3">Liên hệ</th>
                    <th className="text-left py-3 px-3">Sản phẩm</th>
                    <th className="text-center py-3 px-3">Đánh giá</th>
                    <th className="text-center py-3 px-3">Trạng thái</th>
                    <th className="py-3 px-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {SAMPLE_BHLD_SUPPLIERS.map(supplier => (
                    <tr key={supplier.id} className="border-b border-border/60 hover:bg-muted/10">
                      <td className="py-3 px-4">
                        <p className="text-sm font-medium">{supplier.name}</p>
                      </td>
                      <td className="py-3 px-3 text-xs">
                        <p className="text-foreground">{supplier.contactPerson}</p>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Phone className="w-3 h-3" />{supplier.phone}
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Mail className="w-3 h-3" />{supplier.email}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex flex-wrap gap-1">
                          {supplier.products.slice(0, 3).map(p => (
                            <span key={p} className="px-1.5 py-0.5 rounded text-[10px] bg-blue-50 text-blue-700">
                              {BHLD_CATEGORY_LABELS[p]}
                            </span>
                          ))}
                          {supplier.products.length > 3 && (
                            <span className="text-xs text-muted-foreground">+{supplier.products.length - 3}</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500" />
                          <span className="text-sm font-medium">{supplier.rating}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <Badge variant="outline" className={supplier.isApproved ? 'bg-green-100 text-green-700 border-green-200' : 'bg-gray-100 text-gray-600 border-gray-200'}>
                          {supplier.isApproved ? 'Đã phê duyệt' : 'Chưa phê duyệt'}
                        </Badge>
                      </td>
                      <td className="py-3 px-3">
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ── Placeholder Modals (simplified) ── */}
      {showNewDevice && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="max-w-md w-full p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-600" />
              Thêm thiết bị BHLĐ mới
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Form thêm thiết bị BHLĐ - sẽ được phát triển chi tiết trong phiên bản tiếp theo.
            </p>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowNewDevice(false)}>Đóng</Button>
              <Button className="flex-1" onClick={() => setShowNewDevice(false)}>Lưu tạm</Button>
            </div>
          </Card>
        </div>
      )}

      {showNewAssignment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="max-w-md w-full p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-green-600" />
              Cấp phát BHLĐ mới
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Form cấp phát thiết bị BHLĐ cho nhân viên - sẽ được phát triển chi tiết.
            </p>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowNewAssignment(false)}>Đóng</Button>
              <Button className="flex-1" onClick={() => setShowNewAssignment(false)}>Lưu tạm</Button>
            </div>
          </Card>
        </div>
      )}

      {showNewInspection && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="max-w-md w-full p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-purple-600" />
              Lên lịch kiểm tra BHLĐ
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Form lên lịch kiểm tra BHLĐ định kỳ - sẽ được phát triển chi tiết.
            </p>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowNewInspection(false)}>Đóng</Button>
              <Button className="flex-1" onClick={() => setShowNewInspection(false)}>Lưu tạm</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
