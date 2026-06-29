"use client";

import { useState, ReactNode } from 'react';
import {
  VaultDashboardProps,
  VaultDoorStatus,
  DeviceType,
  VaultAlert,
  VaultActivity,
  VaultAsset,
  VaultDevice,
  getVaultStatusColor,
  getVaultStatusLabel,
  getDeviceStatusColor,
  getDeviceStatusLabel,
  getAlertTypeLabel,
  getAlertTypeColor,
  getActivityTypeLabel,
  getActivityTypeIcon,
  getDeviceTypeLabel,
  getDeviceTypeIcon,
  calculateVaultSummary,
} from './VaultTypes';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  LayoutDashboard,
  Package,
  FileText,
  Settings,
  AlertTriangle,
  DoorClosed,
  DoorOpen,
  Video,
  VideoOff,
  ShieldAlert,
  CheckCircle,
  Clock,
  Eye,
  Users,
  Activity,
  Search,
  Wifi,
  WifiOff,
  MonitorX,
  ArrowRight,
} from 'lucide-react';

type DashboardTab = 'overview' | 'assets' | 'reports' | 'config';

export function VaultDashboard({
  vaults,
  devices,
  alerts,
  activities,
  assets,
  onViewVault,
  onViewAlert,
  onAcknowledgeAlert,
  onResolveAlert,
}: VaultDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');

  const summary = calculateVaultSummary(vaults, devices, alerts, activities);

  const tabs: Array<{ id: DashboardTab; label: string; icon: ReactNode; badge?: number }> = [
    { id: 'overview', label: 'Tổng quan', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'assets', label: 'Tài sản', icon: <Package className="w-4 h-4" />, badge: assets.length },
    { id: 'reports', label: 'Báo cáo', icon: <FileText className="w-4 h-4" /> },
    { id: 'config', label: 'Cấu hình', icon: <Settings className="w-4 h-4" /> },
  ];

  const deviceTypeIcons: Record<DeviceType, ReactNode> = {
    camera: <Video className="w-4 h-4" />,
    faceid: <Users className="w-4 h-4" />,
    terminal: <MonitorX className="w-4 h-4" />,
    doorcam: <DoorClosed className="w-4 h-4" />,
  };

  const deviceTypeLabels: Record<DeviceType, string> = {
    camera: 'Camera',
    faceid: 'FaceID',
    terminal: 'Terminal',
    doorcam: 'DoorCam',
  };

  const devicesByType = (['camera', 'faceid', 'terminal', 'doorcam'] as DeviceType[]).map(type => ({
    type,
    label: deviceTypeLabels[type],
    icon: deviceTypeIcons[type],
    devices: devices.filter(d => d.type === type),
    online: devices.filter(d => d.type === type && d.status === 'online').length,
    offline: devices.filter(d => d.type === type && d.status === 'offline').length,
    warning: devices.filter(d => d.type === type && d.status === 'warning').length,
  }));

  const recentAlerts = alerts.slice(0, 6);
  const recentActivities = activities.slice(0, 6);

  return (
    <div className="space-y-5">
      {/* Tab Navigation */}
      <div className="flex gap-1 bg-muted rounded-xl p-1 flex-wrap">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
              activeTab === tab.id
                ? 'bg-background shadow-sm font-medium'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* TAB: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          {/* Alert banners */}
          {summary.pendingAlerts > 0 && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-red-800">
                  {summary.pendingAlerts} cảnh báo đang chờ xử lý
                </p>
                <p className="text-xs text-red-600 mt-0.5">Cần xác nhận hoặc giải quyết các cảnh báo</p>
              </div>
              <Button size="sm" variant="outline" className="shrink-0 border-red-300 text-red-700 hover:bg-red-100">
                Xem cảnh báo
                <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </div>
          )}

          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <Card className="p-4 border-l-4 border-l-slate-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Tổng kho</p>
                  <p className="text-2xl font-semibold mt-0.5">{summary.totalVaults}</p>
                </div>
                <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
                  <DoorClosed className="w-5 h-5 text-slate-600" />
                </div>
              </div>
            </Card>
            <Card className="p-4 border-l-4 border-l-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Kho đang mở</p>
                  <p className="text-2xl font-semibold mt-0.5 text-green-600">{summary.openVaults}</p>
                </div>
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <DoorOpen className="w-5 h-5 text-green-600" />
                </div>
              </div>
            </Card>
            <Card className="p-4 border-l-4 border-l-red-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Cảnh báo</p>
                  <p className="text-2xl font-semibold mt-0.5 text-red-600">{summary.pendingAlerts}</p>
                </div>
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
              </div>
            </Card>
            <Card className="p-4 border-l-4 border-l-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Thiết bị</p>
                  <p className="text-2xl font-semibold mt-0.5 text-blue-600">
                    {summary.onlineDevices}/{summary.totalDevices}
                  </p>
                </div>
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Video className="w-5 h-5 text-blue-600" />
                </div>
              </div>
            </Card>
            <Card className="p-4 border-l-4 border-l-purple-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Sự kiện hôm nay</p>
                  <p className="text-2xl font-semibold mt-0.5 text-purple-600">{summary.todayActivities}</p>
                </div>
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <Activity className="w-5 h-5 text-purple-600" />
                </div>
              </div>
            </Card>
          </div>

          {/* Two-column layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Left column */}
            <div className="space-y-5">
              {/* Vault Door Status */}
              <Card className="p-6">
                <h3 className="text-sm font-medium mb-4">Trạng thái cửa kho</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {vaults.map((vault) => (
                    <div
                      key={vault.id}
                      className="flex flex-col items-center gap-2 p-3 border border-border rounded-xl hover:bg-muted/30 transition-colors cursor-pointer"
                      onClick={() => onViewVault?.(vault)}
                    >
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getVaultStatusColor(vault.doorStatus)}`}>
                        {vault.doorStatus === 'open' ? (
                          <DoorOpen className="w-6 h-6 text-white" />
                        ) : vault.doorStatus === 'alert' ? (
                          <ShieldAlert className="w-6 h-6 text-white" />
                        ) : (
                          <DoorClosed className="w-6 h-6 text-white" />
                        )}
                      </div>
                      <span className="text-xs font-medium text-center">{vault.name}</span>
                      <Badge variant={vault.doorStatus === 'open' ? 'default' : vault.doorStatus === 'alert' ? 'secondary' : 'outline'} className="text-xs">
                        {getVaultStatusLabel(vault.doorStatus)}
                      </Badge>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <span className="text-xs text-muted-foreground">Đóng</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span className="text-xs text-muted-foreground">Mở</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <span className="text-xs text-muted-foreground">Cảnh báo</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                    <span className="text-xs text-muted-foreground">Offline</span>
                  </div>
                </div>
              </Card>

              {/* Device Status */}
              <Card className="p-6">
                <h3 className="text-sm font-medium mb-4">Trạng thái thiết bị</h3>
                <div className="space-y-3">
                  {devicesByType.map(({ type, label, icon, devices: typeDevices, online, offline, warning }) => (
                    <div key={type} className="border border-border rounded-xl p-3 hover:bg-muted/30 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{icon}</span>
                          <span className="text-sm font-medium">{label}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {offline > 0 && (
                            <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                              {offline} Offline
                            </span>
                          )}
                          {warning > 0 && (
                            <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                              {warning} Warning
                            </span>
                          )}
                          <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                            {online} Online
                          </span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {typeDevices.map((device) => (
                          <div
                            key={device.id}
                            className={`flex items-center gap-2 px-2 py-1.5 rounded-lg border ${
                              device.status === 'online' ? 'bg-green-50 border-green-200' :
                              device.status === 'warning' ? 'bg-yellow-50 border-yellow-200' :
                              'bg-red-50 border-red-200'
                            }`}
                          >
                            <div className={`w-2 h-2 rounded-full ${getDeviceStatusColor(device.status)}`}></div>
                            <span className="text-xs truncate">{device.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Right column */}
            <div className="space-y-5">
              {/* Recent Activities */}
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium">Hoạt động gần đây</h3>
                  <Button size="sm" variant="ghost">Xem tất cả</Button>
                </div>
                <div className="space-y-3">
                  {recentActivities.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Activity className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                      <p className="text-sm">Chưa có hoạt động nào</p>
                    </div>
                  ) : (
                    recentActivities.map((activity) => (
                      <div key={activity.id} className="flex items-start gap-3 p-3 border border-border rounded-xl hover:bg-muted/30 transition-colors">
                        <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center shrink-0">
                          <span className="text-sm">{getActivityTypeIcon(activity.type)}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">{getActivityTypeLabel(activity.type)}</span>
                            {activity.referenceNumber && (
                              <Badge variant="outline" className="text-xs">{activity.referenceNumber}</Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">{activity.description}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-muted-foreground">{activity.performedBy}</span>
                            <span className="text-xs text-muted-foreground">·</span>
                            <span className="text-xs text-muted-foreground">{activity.timestamp}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card>

              {/* Recent Alerts */}
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium">Cảnh báo gần đây</h3>
                  {summary.pendingAlerts > 0 && (
                    <Badge variant="destructive">{summary.pendingAlerts} chưa xử lý</Badge>
                  )}
                </div>
                <div className="space-y-3">
                  {recentAlerts.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <CheckCircle className="w-10 h-10 mx-auto mb-3 text-green-400" />
                      <p className="text-sm">Không có cảnh báo nào</p>
                    </div>
                  ) : (
                    recentAlerts.map((alert) => (
                      <div
                        key={alert.id}
                        className={`p-3 border rounded-xl transition-colors ${getAlertTypeColor(alert.type)}`}
                      >
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium">{getAlertTypeLabel(alert.type)}</span>
                              <Badge variant={alert.status === 'pending' ? 'destructive' : alert.status === 'acknowledged' ? 'secondary' : 'outline'} className="text-xs">
                                {alert.status === 'pending' ? 'Chờ xử lý' : alert.status === 'acknowledged' ? 'Đã xác nhận' : 'Đã giải quyết'}
                              </Badge>
                            </div>
                            <p className="text-xs mt-0.5">{alert.description}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs opacity-75">{alert.vaultName}</span>
                              <span className="text-xs opacity-75">·</span>
                              <span className="text-xs opacity-75">{alert.timestamp}</span>
                            </div>
                            {alert.status === 'pending' && (
                              <div className="flex items-center gap-2 mt-2">
                                <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => onAcknowledgeAlert?.(alert.id)}>
                                  Xác nhận
                                </Button>
                                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => onResolveAlert?.(alert.id)}>
                                  Giải quyết
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* TAB: Assets */}
      {activeTab === 'assets' && (
        <VaultAssetsTab assets={assets} />
      )}

      {/* TAB: Reports */}
      {activeTab === 'reports' && (
        <VaultReportsTab
          vaults={vaults}
          devices={devices}
          alerts={alerts}
          activities={activities}
          summary={summary}
        />
      )}

      {/* TAB: Config */}
      {activeTab === 'config' && (
        <VaultConfigTab
          vaults={vaults}
          devices={devices}
        />
      )}
    </div>
  );
}

// Assets Tab Component
function VaultAssetsTab({ assets }: { assets: VaultAsset[] }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          asset.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || asset.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-5">
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-medium">Danh sách tài sản trong kho</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Tổng cộng {filteredAssets.length} tài sản</p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Tìm theo mã, tên..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3 py-2 border border-border rounded-lg bg-background text-sm w-64"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-border rounded-lg bg-background text-sm"
            >
              <option value="all">Tất cả</option>
              <option value="in_vault">Trong kho</option>
              <option value="exported">Đã xuất</option>
              <option value="maintenance">Bảo trì</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-3 text-sm font-medium">Mã tài sản</th>
                <th className="text-left py-3 px-3 text-sm font-medium">Tên tài sản</th>
                <th className="text-left py-3 px-3 text-sm font-medium">Kho</th>
                <th className="text-left py-3 px-3 text-sm font-medium">Khu vực</th>
                <th className="text-left py-3 px-3 text-sm font-medium">Trạng thái</th>
                <th className="text-left py-3 px-3 text-sm font-medium">Ngày nhập</th>
                <th className="text-center py-3 px-3 text-sm font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-muted-foreground">
                    {searchQuery ? 'Không tìm thấy kết quả phù hợp' : 'Chưa có tài sản nào'}
                  </td>
                </tr>
              ) : (
                filteredAssets.map((asset) => (
                  <tr key={asset.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="py-3 px-3">
                      <span className="text-sm font-medium">{asset.code}</span>
                    </td>
                    <td className="py-3 px-3 text-sm">{asset.name}</td>
                    <td className="py-3 px-3 text-sm">{asset.vaultName}</td>
                    <td className="py-3 px-3 text-sm">{asset.area}</td>
                    <td className="py-3 px-3">
                      <Badge variant={
                        asset.status === 'in_vault' ? 'default' :
                        asset.status === 'exported' ? 'secondary' : 'outline'
                      }>
                        {asset.status === 'in_vault' ? 'Trong kho' :
                         asset.status === 'exported' ? 'Đã xuất' : 'Bảo trì'}
                      </Badge>
                    </td>
                    <td className="py-3 px-3 text-sm text-muted-foreground">{asset.importDate}</td>
                    <td className="py-3 px-3 text-center">
                      <Button size="sm" variant="ghost">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// Reports Tab Component
function VaultReportsTab({
  vaults,
  devices,
  alerts,
  activities,
  summary,
}: {
  vaults: Vault[];
  devices: VaultDevice[];
  alerts: VaultAlert[];
  activities: VaultActivity[];
  summary: ReturnType<typeof calculateVaultSummary>;
}) {
  return (
    <div className="space-y-5">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Tổng sự kiện</p>
          <p className="text-2xl font-semibold mt-1">{activities.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Tổng cảnh báo</p>
          <p className="text-2xl font-semibold mt-1">{alerts.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Thiết bị đang hoạt động</p>
          <p className="text-2xl font-semibold mt-1">{summary.onlineDevices}/{summary.totalDevices}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Kho đang mở</p>
          <p className="text-2xl font-semibold mt-1">{summary.openVaults}/{summary.totalVaults}</p>
        </Card>
      </div>

      {/* Report Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6 cursor-pointer hover:bg-muted/30 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h4 className="text-sm font-medium">Báo cáo hoạt động ra/vào kho</h4>
              <p className="text-xs text-muted-foreground">Theo ngày, tuần, tháng</p>
            </div>
          </div>
        </Card>
        <Card className="p-6 cursor-pointer hover:bg-muted/30 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <Clock className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h4 className="text-sm font-medium">Báo cáo thời gian kho mở</h4>
              <p className="text-xs text-muted-foreground">Thời gian mở kho trung bình</p>
            </div>
          </div>
        </Card>
        <Card className="p-6 cursor-pointer hover:bg-muted/30 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h4 className="text-sm font-medium">Báo cáo cảnh báo</h4>
              <p className="text-xs text-muted-foreground">Tổng hợp các cảnh báo</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <h3 className="text-sm font-medium mb-4">Hoạt động gần đây</h3>
        <div className="space-y-3">
          {activities.slice(0, 10).map((activity) => (
            <div key={activity.id} className="flex items-center gap-3 p-3 border border-border rounded-xl">
              <span className="text-lg">{getActivityTypeIcon(activity.type)}</span>
              <div className="flex-1">
                <p className="text-sm font-medium">{getActivityTypeLabel(activity.type)}</p>
                <p className="text-xs text-muted-foreground">{activity.description}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium">{activity.performedBy}</p>
                <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// Config Tab Component
function VaultConfigTab({
  vaults,
  devices,
}: {
  vaults: Vault[];
  devices: VaultDevice[];
}) {
  const [activeConfigSection, setActiveConfigSection] = useState<string>('vaults');

  return (
    <div className="space-y-5">
      <div className="flex gap-1 bg-muted rounded-xl p-1 flex-wrap">
        {['vaults', 'devices', 'alerts', 'integration'].map((section) => (
          <button
            key={section}
            onClick={() => setActiveConfigSection(section)}
            className={`px-4 py-2 rounded-lg text-sm transition-colors ${
              activeConfigSection === section
                ? 'bg-background shadow-sm font-medium'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {section === 'vaults' ? 'Cấu hình kho' :
             section === 'devices' ? 'Cấu hình thiết bị' :
             section === 'alerts' ? 'Cấu hình cảnh báo' : 'Tích hợp'}
          </button>
        ))}
      </div>

      {activeConfigSection === 'vaults' && (
        <Card className="p-6">
          <h3 className="text-sm font-medium mb-4">Cấu hình kho quỹ</h3>
          <div className="space-y-4">
            {vaults.map((vault) => (
              <div key={vault.id} className="flex items-center justify-between p-4 border border-border rounded-xl">
                <div>
                  <p className="text-sm font-medium">{vault.name}</p>
                  <p className="text-xs text-muted-foreground">{vault.location}</p>
                </div>
                <Button size="sm" variant="outline">Chỉnh sửa</Button>
              </div>
            ))}
          </div>
          <Button className="mt-4">
            <span className="mr-2">+</span> Thêm kho mới
          </Button>
        </Card>
      )}

      {activeConfigSection === 'devices' && (
        <Card className="p-6">
          <h3 className="text-sm font-medium mb-4">Cấu hình thiết bị</h3>
          <div className="space-y-4">
            {devices.map((device) => (
              <div key={device.id} className="flex items-center justify-between p-4 border border-border rounded-xl">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${getDeviceStatusColor(device.status)}`}></div>
                  <div>
                    <p className="text-sm font-medium">{device.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {getDeviceTypeLabel(device.type)} · {device.vaultName}
                      {device.ipAddress && ` · ${device.ipAddress}`}
                    </p>
                  </div>
                </div>
                <Button size="sm" variant="outline">Chỉnh sửa</Button>
              </div>
            ))}
          </div>
          <Button className="mt-4">
            <span className="mr-2">+</span> Thêm thiết bị mới
          </Button>
        </Card>
      )}

      {activeConfigSection === 'alerts' && (
        <Card className="p-6">
          <h3 className="text-sm font-medium mb-4">Cấu hình cảnh báo</h3>
          <div className="text-center py-8 text-muted-foreground">
            <Settings className="w-10 h-10 mx-auto mb-3 text-gray-300" />
            <p className="text-sm">Cấu hình ngưỡng cảnh báo và thông báo</p>
          </div>
        </Card>
      )}

      {activeConfigSection === 'integration' && (
        <Card className="p-6">
          <h3 className="text-sm font-medium mb-4">Tích hợp hệ thống</h3>
          <div className="text-center py-8 text-muted-foreground">
            <Activity className="w-10 h-10 mx-auto mb-3 text-gray-300" />
            <p className="text-sm">Cấu hình kết nối với VMS, AI Server, FaceID</p>
          </div>
        </Card>
      )}
    </div>
  );
}
