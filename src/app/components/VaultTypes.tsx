"use client";

export type VaultDoorStatus = 'open' | 'closed' | 'alert' | 'offline';
export type DeviceType = 'camera' | 'faceid' | 'terminal' | 'doorcam';
export type DeviceStatus = 'online' | 'offline' | 'warning';
export type AlertType = 'intrusion' | 'unauthorized_open' | 'device_offline' | 'behavior_anomaly' | 'wrong_person_count';
export type AlertStatus = 'pending' | 'acknowledged' | 'resolved';
export type ActivityType = 'open_request' | 'close' | 'import' | 'export' | 'person_entry' | 'person_exit';

export interface Vault {
  id: string;
  name: string;
  location: string;
  doorStatus: VaultDoorStatus;
  lastActivity: string;
  lastActivityTime: string;
  deviceCount: {
    total: number;
    online: number;
    offline: number;
  };
}

export interface VaultDevice {
  id: string;
  vaultId: string;
  vaultName: string;
  name: string;
  type: DeviceType;
  status: DeviceStatus;
  lastHeartbeat: string;
  ipAddress?: string;
}

export interface VaultAlert {
  id: string;
  vaultId: string;
  vaultName: string;
  type: AlertType;
  description: string;
  timestamp: string;
  status: AlertStatus;
  deviceId?: string;
  deviceName?: string;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  resolvedBy?: string;
  resolvedAt?: string;
}

export interface VaultActivity {
  id: string;
  vaultId: string;
  vaultName: string;
  type: ActivityType;
  description: string;
  timestamp: string;
  performedBy: string;
  participants?: string[];
  duration?: number;
  referenceNumber?: string;
  assetCode?: string;
}

export interface VaultAsset {
  id: string;
  code: string;
  name: string;
  vaultId: string;
  vaultName: string;
  area: string;
  status: 'in_vault' | 'exported' | 'maintenance';
  importDate: string;
  lastInventoryDate?: string;
  value?: number;
  category?: string;
}

export interface VaultDashboardProps {
  vaults: Vault[];
  devices: VaultDevice[];
  alerts: VaultAlert[];
  activities: VaultActivity[];
  assets: VaultAsset[];
  onViewVault?: (vault: Vault) => void;
  onViewAlert?: (alert: VaultAlert) => void;
  onAcknowledgeAlert?: (alertId: string) => void;
  onResolveAlert?: (alertId: string) => void;
}

export interface VaultSummary {
  totalVaults: number;
  openVaults: number;
  alertVaults: number;
  offlineVaults: number;
  totalDevices: number;
  onlineDevices: number;
  offlineDevices: number;
  warningDevices: number;
  pendingAlerts: number;
  todayActivities: number;
  totalAssets: number;
  inVaultAssets: number;
}

export function getVaultStatusColor(status: VaultDoorStatus): string {
  switch (status) {
    case 'open': return 'bg-green-500';
    case 'closed': return 'bg-red-500';
    case 'alert': return 'bg-yellow-500';
    case 'offline': return 'bg-gray-500';
    default: return 'bg-gray-400';
  }
}

export function getVaultStatusLabel(status: VaultDoorStatus): string {
  switch (status) {
    case 'open': return 'Mở';
    case 'closed': return 'Đóng';
    case 'alert': return 'Cảnh báo';
    case 'offline': return 'Offline';
    default: return 'Unknown';
  }
}

export function getDeviceStatusColor(status: DeviceStatus): string {
  switch (status) {
    case 'online': return 'bg-green-500';
    case 'offline': return 'bg-red-500';
    case 'warning': return 'bg-yellow-500';
    default: return 'bg-gray-400';
  }
}

export function getDeviceStatusLabel(status: DeviceStatus): string {
  switch (status) {
    case 'online': return 'Online';
    case 'offline': return 'Offline';
    case 'warning': return 'Cảnh báo';
    default: return 'Unknown';
  }
}

export function getAlertTypeLabel(type: AlertType): string {
  switch (type) {
    case 'intrusion': return 'Xâm nhập trái phép';
    case 'unauthorized_open': return 'Mở cửa không có yêu cầu';
    case 'device_offline': return 'Thiết bị mất kết nối';
    case 'behavior_anomaly': return 'Hành vi bất thường';
    case 'wrong_person_count': return 'Số người không đúng';
    default: return 'Không xác định';
  }
}

export function getAlertTypeColor(type: AlertType): string {
  switch (type) {
    case 'intrusion': return 'text-red-600 bg-red-50 border-red-200';
    case 'unauthorized_open': return 'text-orange-600 bg-orange-50 border-orange-200';
    case 'device_offline': return 'text-gray-600 bg-gray-50 border-gray-200';
    case 'behavior_anomaly': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    case 'wrong_person_count': return 'text-purple-600 bg-purple-50 border-purple-200';
    default: return 'text-gray-600 bg-gray-50 border-gray-200';
  }
}

export function getActivityTypeLabel(type: ActivityType): string {
  switch (type) {
    case 'open_request': return 'Mở kho';
    case 'close': return 'Đóng kho';
    case 'import': return 'Nhập kho';
    case 'export': return 'Xuất kho';
    case 'person_entry': return 'Vào kho';
    case 'person_exit': return 'Ra kho';
    default: return 'Hoạt động';
  }
}

export function getActivityTypeIcon(type: ActivityType): string {
  switch (type) {
    case 'open_request': return '📝';
    case 'close': return '🔒';
    case 'import': return '📥';
    case 'export': return '📤';
    case 'person_entry': return '👤➡️';
    case 'person_exit': return '👤⬅️';
    default: return '📋';
  }
}

export function calculateVaultSummary(
  vaults: Vault[],
  devices: VaultDevice[],
  alerts: VaultAlert[],
  activities: VaultActivity[]
): VaultSummary {
  const today = new Date().toDateString();
  return {
    totalVaults: vaults.length,
    openVaults: vaults.filter(v => v.doorStatus === 'open').length,
    alertVaults: vaults.filter(v => v.doorStatus === 'alert').length,
    offlineVaults: vaults.filter(v => v.doorStatus === 'offline').length,
    totalDevices: devices.length,
    onlineDevices: devices.filter(d => d.status === 'online').length,
    offlineDevices: devices.filter(d => d.status === 'offline').length,
    warningDevices: devices.filter(d => d.status === 'warning').length,
    pendingAlerts: alerts.filter(a => a.status === 'pending').length,
    todayActivities: activities.filter(a => new Date(a.timestamp).toDateString() === today).length,
    totalAssets: 0,
    inVaultAssets: 0,
  };
}

export function getDeviceTypeLabel(type: DeviceType): string {
  switch (type) {
    case 'camera': return 'Camera';
    case 'faceid': return 'FaceID';
    case 'terminal': return 'Terminal';
    case 'doorcam': return 'DoorCam';
    default: return type;
  }
}

export function getDeviceTypeIcon(type: DeviceType): string {
  switch (type) {
    case 'camera': return '📹';
    case 'faceid': return '👤';
    case 'terminal': return '💻';
    case 'doorcam': return '🚪';
    default: return '📟';
  }
}
