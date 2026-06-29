// ─── Health-Incident Service ──────────────────────────────────────────────────
// Bridge service giữa Incident module và Health module cho post-accident workflow

import type { Incident } from '../components/IncidentForm';
import type {
  HealthRecord,
  WorkInjuryRecord,
  HealthExamPlan,
  HealthPlanMember,
  InjurySeverityLevel,
} from '../components/HealthRecordTypes';
import { POST_ACCIDENT_EXAM_SESSION_TEMPLATE } from '../components/PersonnelTypes';

// ── Types for cross-module operations ────────────────────────────────────────

export interface VictimInfo {
  healthRecordId: string;
  employeeName: string;
  department: string;
  position: string;
  injuryType: string;
  injuryDate: string;
  daysLost?: number;
}

export interface InjuryClassification {
  injurySeverityLevel: InjurySeverityLevel;
  classifiedBy: string;
  classifiedAt: string;
  medicalNotes?: string;
}

export interface TransferResult {
  success: boolean;
  workInjuryRecord?: WorkInjuryRecord;
  examPlan?: HealthExamPlan;
  error?: string;
}

// ── Helper: tạo WorkInjuryRecord từ Incident ─────────────────────────────────

export function createWorkInjuryFromIncident(
  incident: Incident,
  victimInfo: VictimInfo
): WorkInjuryRecord {
  const now = new Date().toISOString().split('T')[0];
  return {
    id: `WI-${incident.incidentCode}-${Date.now()}`,
    incidentRef: incident.incidentCode,
    injuryDate: victimInfo.injuryDate || incident.incidentDate,
    injuryType: victimInfo.injuryType || incident.injuryType || 'Không xác định',
    severity: incident.severity === 'fatal' ? 'fatal' : incident.severity === 'serious' ? 'serious' : 'minor',
    bodyParts: [], // sẽ được cập nhật bởi nhân viên y tế
    hospitalName: '', // sẽ được cập nhật sau
    treatmentCost: 0,
    sickDays: victimInfo.daysLost || incident.daysLost || 0,
    finalStatus: 'recovered', // mặc định
    injurySeverityLevel: incident.injurySeverityLevel,
    healthClassificationStatus: 'pending',
  };
}

// ── Helper: thêm WorkInjuryRecord vào HealthRecord ───────────────────────────

export function addWorkInjuryToHealthRecord(
  healthRecords: HealthRecord[],
  injury: WorkInjuryRecord,
  healthRecordId: string
): HealthRecord[] {
  return healthRecords.map((record) => {
    if (record.id === healthRecordId) {
      return {
        ...record,
        workInjuries: [...record.workInjuries, injury],
      };
    }
    return record;
  });
}

// ── Helper: tạo HealthExamPlan post_accident từ WorkInjuryRecord ──────────────

export function createPostAccidentExamPlan(
  workInjury: WorkInjuryRecord,
  victimInfo: VictimInfo
): HealthExamPlan {
  const now = new Date();
  const examDate = new Date(now);
  examDate.setDate(examDate.getDate() + 7); // mặc định 7 ngày sau

  const planCode = `KSKTNLĐ-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(workInjury.id).slice(-4)}`;

  const member: HealthPlanMember = {
    employeeId: victimInfo.healthRecordId,
    employeeCode: victimInfo.healthRecordId, // TODO: tách employeeCode riêng
    fullName: victimInfo.employeeName,
    department: victimInfo.department,
    position: victimInfo.position,
    examItems: POST_ACCIDENT_EXAM_SESSION_TEMPLATE.examItems,
    scheduledDate: examDate.toISOString().split('T')[0],
    examStatus: 'pending',
    notes: `Khám phục hồi sau TNLĐ ${workInjury.incidentRef}`,
  };

  return {
    id: `PLAN-TNLĐ-${Date.now()}`,
    planCode,
    planName: `Kế hoạch khám sau TNLĐ – ${victimInfo.employeeName} (${workInjury.incidentRef})`,
    year: now.getFullYear(),
    planType: 'post_accident',
    facilityName: POST_ACCIDENT_EXAM_SESSION_TEMPLATE.defaultFacility,
    scheduledStartDate: examDate.toISOString().split('T')[0],
    scheduledEndDate: examDate.toISOString().split('T')[0],
    targetGroups: ['Nạn nhân TNLĐ'],
    departments: [victimInfo.department],
    examItems: POST_ACCIDENT_EXAM_SESSION_TEMPLATE.examItems,
    totalEmployees: 1,
    examinedCount: 0,
    passedCount: 0,
    failedCount: 0,
    absentCount: 0,
    status: 'draft',
    createdBy: 'System – Tự động tạo từ workflow TNLĐ',
    createdDate: now.toISOString().split('T')[0],
    members: [member],
    notes: `Tự động tạo từ sự cố ${workInjury.incidentRef}`,
  };
}

// ── Helper: kiểm tra incident đã được chuyển sang Health chưa ─────────────────

export function isIncidentTransferred(
  incidentCode: string,
  healthRecords: HealthRecord[]
): WorkInjuryRecord | null {
  for (const record of healthRecords) {
    const found = record.workInjuries.find((wi) => wi.incidentRef === incidentCode);
    if (found) return found;
  }
  return null;
}

// ── Helper: cập nhật phân loại thương tích trên WorkInjuryRecord ──────────────

export function updateWorkInjuryClassification(
  healthRecords: HealthRecord[],
  injuryId: string,
  classification: InjuryClassification
): HealthRecord[] {
  return healthRecords.map((record) => ({
    ...record,
    workInjuries: record.workInjuries.map((wi) => {
      if (wi.id === injuryId) {
        return {
          ...wi,
          injurySeverityLevel: classification.injurySeverityLevel,
          classifiedBy: classification.classifiedBy,
          classifiedAt: classification.classifiedAt,
          medicalNotes: classification.medicalNotes,
          healthClassificationStatus: 'completed',
        };
      }
      return wi;
    }),
  }));
}

// ── Helper: lấy WorkInjuryRecord từ healthRecords ─────────────────────────────

export function findWorkInjuryRecord(
  healthRecords: HealthRecord[],
  injuryId: string
): WorkInjuryRecord | null {
  for (const record of healthRecords) {
    const found = record.workInjuries.find((wi) => wi.id === injuryId);
    if (found) return found;
  }
  return null;
}
