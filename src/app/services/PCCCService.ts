// PCCC Service - Business logic and helper functions

import {
  PCCCDevice,
  PCCCInspection,
  PCCCIncident,
  PCCCDrill,
  PCCCDeviceStatus,
  DEVICE_STATUS_LABELS,
} from '../components/PCCCTypes';

export interface DeviceStats {
  total: number;
  operational: number;
  needsMaintenance: number;
  damaged: number;
  expired: number;
  complianceRate: number;
}

export interface DashboardStats {
  devices: DeviceStats;
  upcomingInspections: number;
  completedInspections: number;
  overdueInspections: number;
  incidentsThisMonth: number;
  openIncidents: number;
  upcomingDrills: number;
  expiredDevices: number;
}

export function getDeviceStats(devices: PCCCDevice[]): DeviceStats {
  const total = devices.length;
  const operational = devices.filter(d => d.status === 'operational').length;
  const needsMaintenance = devices.filter(d => d.status === 'needs_maintenance').length;
  const damaged = devices.filter(d => d.status === 'damaged').length;
  const expired = devices.filter(d => d.status === 'expired').length;
  const complianceRate = total > 0 ? Math.round((operational / total) * 100) : 0;

  return { total, operational, needsMaintenance, damaged, expired, complianceRate };
}

export function getDevicesNeedingMaintenance(
  devices: PCCCDevice[], 
  withinDays: number = 30
): PCCCDevice[] {
  const now = new Date();
  const future = new Date(now.getTime() + withinDays * 24 * 60 * 60 * 1000);

  return devices.filter(device => {
    if (device.status === 'damaged' || device.status === 'expired') return true;
    
    const maintenanceDate = new Date(device.nextMaintenanceDate);
    return maintenanceDate <= future && device.status !== 'operational';
  }).sort((a, b) => {
    const dateA = new Date(a.nextMaintenanceDate).getTime();
    const dateB = new Date(b.nextMaintenanceDate).getTime();
    return dateA - dateB;
  });
}

export function getDevicesByStatus(
  devices: PCCCDevice[], 
  status: PCCCDeviceStatus
): PCCCDevice[] {
  return devices.filter(d => d.status === status);
}

export function getDevicesByBuilding(
  devices: PCCCDevice[], 
  building: string
): PCCCDevice[] {
  return devices.filter(d => d.location.building === building);
}

export function getUpcomingInspections(
  inspections: PCCCInspection[], 
  days: number = 30
): PCCCInspection[] {
  const now = new Date();
  const future = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

  return inspections
    .filter(insp => {
      if (insp.status === 'completed') return false;
      const schedDate = new Date(insp.scheduledDate);
      return schedDate >= now && schedDate <= future;
    })
    .sort((a, b) => 
      new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
    );
}

export function getOverdueInspections(inspections: PCCCInspection[]): PCCCInspection[] {
  const now = new Date();
  
  return inspections
    .filter(insp => {
      if (insp.status === 'completed') return false;
      const schedDate = new Date(insp.scheduledDate);
      return schedDate < now;
    })
    .sort((a, b) => 
      new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
    );
}

export function getRecentIncidents(
  incidents: PCCCIncident[], 
  limit: number = 5
): PCCCIncident[] {
  return [...incidents]
    .sort((a, b) => 
      new Date(b.incidentDate).getTime() - new Date(a.incidentDate).getTime()
    )
    .slice(0, limit);
}

export function getIncidentsThisMonth(incidents: PCCCIncident[]): number {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  
  return incidents.filter(inc => {
    const incDate = new Date(inc.incidentDate);
    return incDate >= startOfMonth;
  }).length;
}

export function getOpenIncidents(incidents: PCCCIncident[]): number {
  return incidents.filter(inc => inc.status !== 'closed').length;
}

export function getUpcomingDrills(
  drills: PCCCDrill[], 
  days: number = 60
): PCCCDrill[] {
  const now = new Date();
  const future = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

  return drills
    .filter(drill => {
      if (drill.status !== 'planned') return false;
      const schedDate = new Date(drill.scheduledDate);
      return schedDate >= now && schedDate <= future;
    })
    .sort((a, b) => 
      new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
    );
}

export function getDashboardStats(
  devices: PCCCDevice[],
  inspections: PCCCInspection[],
  incidents: PCCCIncident[],
  drills: PCCCDrill[]
): DashboardStats {
  return {
    devices: getDeviceStats(devices),
    upcomingInspections: getUpcomingInspections(inspections, 30).length,
    completedInspections: inspections.filter(i => i.status === 'completed').length,
    overdueInspections: getOverdueInspections(inspections).length,
    incidentsThisMonth: getIncidentsThisMonth(incidents),
    openIncidents: getOpenIncidents(incidents),
    upcomingDrills: getUpcomingDrills(drills, 60).length,
    expiredDevices: devices.filter(d => d.status === 'expired').length,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('vi-VN');
}

export function getDaysUntil(date: string): number {
  const target = new Date(date);
  const now = new Date();
  const diff = target.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function getStatusBadgeVariant(status: PCCCDeviceStatus): string {
  switch (status) {
    case 'operational':
      return 'bg-green-100 text-green-700 border-green-200';
    case 'needs_maintenance':
      return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    case 'damaged':
      return 'bg-red-100 text-red-700 border-red-200';
    case 'expired':
      return 'bg-gray-100 text-gray-700 border-gray-200';
    default:
      return 'bg-gray-100 text-gray-700 border-gray-200';
  }
}
