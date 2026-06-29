// ─── Environmental Monitoring – Types & Sample Data ──────────────────────────
// Quan trắc Môi trường – Kiểu dữ liệu & Dữ liệu mẫu

export type MonitoringPointType = 'air' | 'water' | 'noise' | 'vibration' | 'dust' | 'groundwater';
export type ComplianceStatus = 'pass' | 'warning' | 'exceed' | 'pending';
export type DataSource = 'manual' | 'sensor' | 'api' | 'lab';
export type RecordFrequency = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';

export interface MonitoringParameter {
  id: string;
  name: string;
  nameVi: string;
  unit: string;
  qcvnRef: string;       // e.g. "QCVN 19:2009/BTNMT"
  limitValue: number;    // giới hạn theo QCVN
  warningAt: number;     // % of limit to trigger warning (e.g. 0.8 = 80%)
  measureMethod: string;
  isRequired: boolean;
}

export interface MonitoringPoint {
  id: string;
  code: string;
  name: string;
  type: MonitoringPointType;
  location: string;
  area: string;
  coordinates?: string;
  frequency: RecordFrequency;
  frequencyLabel: string;
  qcvnRef: string;
  permitRef?: string;          // Linked GP môi trường
  permitNumber?: string;
  parameters: string[];        // parameter ids
  status: 'active' | 'inactive' | 'maintenance';
  dataSource: DataSource;
  sensorCode?: string;
  lastMeasDate?: string;
  nextMeasDate: string;
  responsibleUnit: string;
  notes?: string;
  complianceStatus: ComplianceStatus;
}

export interface ParameterResult {
  parameterId: string;
  parameterName: string;
  unit: string;
  measuredValue: number;
  limitValue: number;
  qcvnRef: string;
  compliance: ComplianceStatus;
  warningThreshold: number;
}

export interface MonitoringRecord {
  id: string;
  recordCode: string;
  pointId: string;
  pointCode: string;
  pointName: string;
  pointType: MonitoringPointType;
  measuredDate: string;
  measuredTime: string;
  dataSource: DataSource;
  measuredBy: string;
  labName?: string;
  labCertRef?: string;
  sampleId?: string;
  parameters: ParameterResult[];
  overallCompliance: ComplianceStatus;
  exceedCount: number;
  warningCount: number;
  passCount: number;
  notes?: string;
  reportRef?: string;
  attachments?: string[];
  linkedPermitId?: string;
}

export interface MonitoringScheduleItem {
  id: string;
  pointId: string;
  pointCode: string;
  pointName: string;
  pointType: MonitoringPointType;
  scheduledDate: string;
  frequency: RecordFrequency;
  frequencyLabel: string;
  responsibleUnit: string;
  assignedTo: string;
  status: 'upcoming' | 'overdue' | 'completed' | 'in-progress';
  permitRef?: string;
  notes?: string;
}

export interface EnvironmentalPermit {
  id: string;
  permitNumber: string;
  permitType: string;
  issueDate: string;
  expiryDate: string;
  issuedBy: string;
  linkedPointIds: string[];
}

// ─── LABELS & COLORS ──────────────────────────────────────────────────────────

export const POINT_TYPE_LABELS: Record<MonitoringPointType, string> = {
  air: 'Khí thải',
  water: 'Nước thải',
  noise: 'Tiếng ồn',
  vibration: 'Độ rung',
  dust: 'Bụi',
  groundwater: 'Nước ngầm',
};
export const POINT_TYPE_ICONS: Record<MonitoringPointType, string> = {
  air: '🏭', water: '💧', noise: '🔊', vibration: '📳', dust: '🌫️', groundwater: '🌊',
};
export const POINT_TYPE_COLORS: Record<MonitoringPointType, string> = {
  air: 'bg-sky-100 text-sky-700 border-sky-300',
  water: 'bg-blue-100 text-blue-700 border-blue-300',
  noise: 'bg-purple-100 text-purple-700 border-purple-300',
  vibration: 'bg-orange-100 text-orange-700 border-orange-300',
  dust: 'bg-amber-100 text-amber-700 border-amber-300',
  groundwater: 'bg-teal-100 text-teal-700 border-teal-300',
};
export const COMPLIANCE_LABELS: Record<ComplianceStatus, string> = {
  pass: 'Đạt QCVN',
  warning: 'Cảnh báo',
  exceed: 'Vượt ngưỡng',
  pending: 'Chờ kết quả',
};
export const COMPLIANCE_COLORS: Record<ComplianceStatus, string> = {
  pass: 'bg-green-100 text-green-700 border-green-300',
  warning: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  exceed: 'bg-red-100 text-red-700 border-red-300',
  pending: 'bg-gray-100 text-gray-500 border-gray-300',
};
export const SOURCE_LABELS: Record<DataSource, string> = {
  manual: 'Thủ công',
  sensor: 'Cảm biến tự động',
  api: 'API / IoT',
  lab: 'Phòng thí nghiệm',
};
export const SOURCE_COLORS: Record<DataSource, string> = {
  manual: 'bg-gray-100 text-gray-600',
  sensor: 'bg-green-100 text-green-700',
  api: 'bg-blue-100 text-blue-700',
  lab: 'bg-violet-100 text-violet-700',
};

// ─── PARAMETERS CATALOG ──────────────────────────────────────────────────────

export const PARAMETERS: MonitoringParameter[] = [
  // Air
  { id: 'SO2', name: 'SO2', nameVi: 'Lưu huỳnh đioxit', unit: 'mg/Nm³', qcvnRef: 'QCVN 19:2009/BTNMT (cột B)', limitValue: 500, warningAt: 0.8, measureMethod: 'Hấp thụ nước oxykide', isRequired: true },
  { id: 'NOx', name: 'NOx', nameVi: 'Nitơ oxit', unit: 'mg/Nm³', qcvnRef: 'QCVN 19:2009/BTNMT (cột B)', limitValue: 850, warningAt: 0.8, measureMethod: 'Phương pháp Griess–Saltzman', isRequired: true },
  { id: 'CO', name: 'CO', nameVi: 'Carbon monoxit', unit: 'mg/Nm³', qcvnRef: 'QCVN 19:2009/BTNMT (cột B)', limitValue: 1000, warningAt: 0.8, measureMethod: 'Phương pháp IR', isRequired: true },
  { id: 'TSP_AIR', name: 'Bụi tổng (TSP)', nameVi: 'Tổng chất rắn lơ lửng', unit: 'mg/Nm³', qcvnRef: 'QCVN 19:2009/BTNMT (cột B)', limitValue: 400, warningAt: 0.8, measureMethod: 'Lọc và cân trọng lượng', isRequired: true },
  { id: 'H2S', name: 'H₂S', nameVi: 'Hydro sunfua', unit: 'mg/Nm³', qcvnRef: 'QCVN 20:2009/BTNMT', limitValue: 7.5, warningAt: 0.8, measureMethod: 'Methylene xanh', isRequired: false },
  // Wastewater
  { id: 'pH', name: 'pH', nameVi: 'Độ pH', unit: '-', qcvnRef: 'QCVN 40:2011/BTNMT (cột B)', limitValue: 9, warningAt: 0.85, measureMethod: 'Máy đo pH điện cực', isRequired: true },
  { id: 'BOD5', name: 'BOD₅', nameVi: 'Nhu cầu oxi sinh hóa 5 ngày', unit: 'mg/L', qcvnRef: 'QCVN 40:2011/BTNMT (cột B)', limitValue: 50, warningAt: 0.8, measureMethod: 'Ủ 5 ngày ở 20°C', isRequired: true },
  { id: 'COD', name: 'COD', nameVi: 'Nhu cầu oxi hóa học', unit: 'mg/L', qcvnRef: 'QCVN 40:2011/BTNMT (cột B)', limitValue: 150, warningAt: 0.8, measureMethod: 'Dicromat kali oxy hóa', isRequired: true },
  { id: 'TSS', name: 'TSS', nameVi: 'Tổng chất rắn lơ lửng', unit: 'mg/L', qcvnRef: 'QCVN 40:2011/BTNMT (cột B)', limitValue: 100, warningAt: 0.8, measureMethod: 'Lọc qua màng 0.45µm', isRequired: true },
  { id: 'NH4', name: 'NH₄⁺', nameVi: 'Amoni', unit: 'mg/L', qcvnRef: 'QCVN 40:2011/BTNMT (cột B)', limitValue: 10, warningAt: 0.8, measureMethod: 'Indophenol xanh', isRequired: true },
  { id: 'COLIFORM', name: 'Coliform', nameVi: 'Vi khuẩn Coliform', unit: 'MPN/100mL', qcvnRef: 'QCVN 40:2011/BTNMT (cột B)', limitValue: 5000, warningAt: 0.8, measureMethod: 'MPN – nhiều ống', isRequired: false },
  // Noise
  { id: 'dBA', name: 'Leq dB(A)', nameVi: 'Mức ồn tương đương', unit: 'dB(A)', qcvnRef: 'QCVN 26:2010/BTNMT', limitValue: 70, warningAt: 0.9, measureMethod: 'Máy đo âm mức Sound Level Meter', isRequired: true },
  // Vibration
  { id: 'VIB', name: 'Gia tốc rung', nameVi: 'Gia tốc rung', unit: 'm/s²', qcvnRef: 'QCVN 27:2010/BTNMT', limitValue: 0.6, warningAt: 0.8, measureMethod: 'Máy đo độ rung Vibrometer', isRequired: true },
  // Dust in workplace
  { id: 'DUST_WS', name: 'Bụi toàn phần', nameVi: 'Bụi toàn phần trong không khí', unit: 'mg/m³', qcvnRef: 'QCVN 02:2019/BYT', limitValue: 8, warningAt: 0.75, measureMethod: 'Lọc và cân gravimetric', isRequired: true },
  { id: 'DUST_RESP', name: 'Bụi hô hấp', nameVi: 'Bụi hô hấp PM2.5-10', unit: 'mg/m³', qcvnRef: 'QCVN 02:2019/BYT', limitValue: 4, warningAt: 0.75, measureMethod: 'Lọc cyclone', isRequired: false },
];

export function getParam(id: string): MonitoringParameter | undefined {
  return PARAMETERS.find((p) => p.id === id);
}

// ─── MONITORING POINTS ────────────────────────────────────────────────────────

export const MONITORING_POINTS: MonitoringPoint[] = [
  {
    id: 'PT-001', code: 'QT-KT-001', name: 'Điểm quan trắc khí thải – Ống khói Lò hơi số 1',
    type: 'air', location: 'Ống khói số 1, khu vực lò hơi', area: 'Phân xưởng năng lượng',
    coordinates: '10.8231°N, 106.6297°E', frequency: 'quarterly', frequencyLabel: 'Quý/lần',
    qcvnRef: 'QCVN 19:2009/BTNMT (cột B)', permitRef: 'GPMT-001', permitNumber: 'GPMT-2023-14/BTNMT',
    parameters: ['SO2', 'NOx', 'CO', 'TSP_AIR', 'H2S'],
    status: 'active', dataSource: 'lab',
    lastMeasDate: '2026-04-10', nextMeasDate: '2026-07-10',
    responsibleUnit: 'Phòng An toàn Môi trường', complianceStatus: 'pass',
  },
  {
    id: 'PT-002', code: 'QT-KT-002', name: 'Điểm quan trắc khí thải – Ống khói Lò hơi số 2',
    type: 'air', location: 'Ống khói số 2, khu vực lò hơi', area: 'Phân xưởng năng lượng',
    coordinates: '10.8233°N, 106.6298°E', frequency: 'quarterly', frequencyLabel: 'Quý/lần',
    qcvnRef: 'QCVN 19:2009/BTNMT (cột B)', permitRef: 'GPMT-001', permitNumber: 'GPMT-2023-14/BTNMT',
    parameters: ['SO2', 'NOx', 'CO', 'TSP_AIR'],
    status: 'active', dataSource: 'lab',
    lastMeasDate: '2026-04-10', nextMeasDate: '2026-07-10',
    responsibleUnit: 'Phòng An toàn Môi trường', complianceStatus: 'warning',
  },
  {
    id: 'PT-003', code: 'QT-NT-001', name: 'Cống xả nước thải đầu ra – Sau XLNT',
    type: 'water', location: 'Cửa xả ra nguồn tiếp nhận (kênh thoát nước)', area: 'Trạm xử lý nước thải',
    frequency: 'monthly', frequencyLabel: 'Tháng/lần',
    qcvnRef: 'QCVN 40:2011/BTNMT (cột B)', permitRef: 'GPXT-001', permitNumber: 'GPXT-2022-08/BTNMT',
    parameters: ['pH', 'BOD5', 'COD', 'TSS', 'NH4', 'COLIFORM'],
    status: 'active', dataSource: 'lab', sensorCode: 'SENSOR-NT-OUT-01',
    lastMeasDate: '2026-04-15', nextMeasDate: '2026-05-15',
    responsibleUnit: 'Tổ vận hành XLNT', complianceStatus: 'pass',
    notes: 'Lưu lượng xả trung bình 200 m³/ngày',
  },
  {
    id: 'PT-004', code: 'QT-NT-002', name: 'Điểm quan trắc nước thải đầu vào XLNT',
    type: 'water', location: 'Đầu vào trạm xử lý nước thải', area: 'Trạm xử lý nước thải',
    frequency: 'monthly', frequencyLabel: 'Tháng/lần',
    qcvnRef: 'QCVN 40:2011/BTNMT (cột B)',
    parameters: ['pH', 'BOD5', 'COD', 'TSS', 'NH4'],
    status: 'active', dataSource: 'sensor', sensorCode: 'SENSOR-NT-IN-01',
    lastMeasDate: '2026-04-15', nextMeasDate: '2026-05-15',
    responsibleUnit: 'Tổ vận hành XLNT', complianceStatus: 'warning',
  },
  {
    id: 'PT-005', code: 'QT-TN-001', name: 'Điểm đo tiếng ồn – Khu sản xuất',
    type: 'noise', location: 'Trung tâm phân xưởng sản xuất', area: 'Phân xưởng sản xuất A',
    frequency: 'quarterly', frequencyLabel: 'Quý/lần',
    qcvnRef: 'QCVN 26:2010/BTNMT',
    parameters: ['dBA'],
    status: 'active', dataSource: 'manual',
    lastMeasDate: '2026-04-10', nextMeasDate: '2026-07-10',
    responsibleUnit: 'Phòng An toàn Môi trường', complianceStatus: 'exceed',
  },
  {
    id: 'PT-006', code: 'QT-TN-002', name: 'Điểm đo tiếng ồn – Khu dân cư lân cận',
    type: 'noise', location: 'Khu vực ranh giới nhà máy phía Bắc', area: 'Khu dân cư phía Bắc',
    frequency: 'quarterly', frequencyLabel: 'Quý/lần',
    qcvnRef: 'QCVN 26:2010/BTNMT',
    parameters: ['dBA'],
    status: 'active', dataSource: 'manual',
    lastMeasDate: '2026-04-10', nextMeasDate: '2026-07-10',
    responsibleUnit: 'Phòng An toàn Môi trường', complianceStatus: 'pass',
  },
  {
    id: 'PT-007', code: 'QT-RG-001', name: 'Điểm đo độ rung – Máy ép thủy lực',
    type: 'vibration', location: 'Cạnh máy ép thủy lực P-01', area: 'Phân xưởng gia công',
    frequency: 'quarterly', frequencyLabel: 'Quý/lần',
    qcvnRef: 'QCVN 27:2010/BTNMT',
    parameters: ['VIB'],
    status: 'active', dataSource: 'sensor', sensorCode: 'VIB-SENSOR-P01',
    lastMeasDate: '2026-04-10', nextMeasDate: '2026-07-10',
    responsibleUnit: 'Phòng Kỹ thuật', complianceStatus: 'pass',
  },
  {
    id: 'PT-008', code: 'QT-BT-001', name: 'Điểm quan trắc bụi – Phân xưởng gia công kim loại',
    type: 'dust', location: 'Khu vực mài, cắt kim loại', area: 'Phân xưởng gia công',
    frequency: 'quarterly', frequencyLabel: 'Quý/lần',
    qcvnRef: 'QCVN 02:2019/BYT',
    parameters: ['DUST_WS', 'DUST_RESP'],
    status: 'active', dataSource: 'lab',
    lastMeasDate: '2026-01-15', nextMeasDate: '2026-04-25',
    responsibleUnit: 'Phòng An toàn Môi trường', complianceStatus: 'warning',
    notes: 'Cần quan trắc trước khi hết hạn GP vào 2026-04-25',
  },
];

// ─── MONITORING RECORDS ───────────────────────────────────────────────────────

function makeResult(pid: string, name: string, unit: string, val: number, limit: number, qcvn: string, warnAt = 0.8): ParameterResult {
  const compliance: ComplianceStatus = val > limit ? 'exceed' : val > limit * warnAt ? 'warning' : 'pass';
  return { parameterId: pid, parameterName: name, unit, measuredValue: val, limitValue: limit, qcvnRef: qcvn, compliance, warningThreshold: limit * warnAt };
}
function overallCompliance(params: ParameterResult[]): ComplianceStatus {
  if (params.some(p => p.compliance === 'exceed')) return 'exceed';
  if (params.some(p => p.compliance === 'warning')) return 'warning';
  return 'pass';
}

const AIR_QCVN = 'QCVN 19:2009/BTNMT (cột B)';
const WATER_QCVN = 'QCVN 40:2011/BTNMT (cột B)';
const NOISE_QCVN = 'QCVN 26:2010/BTNMT';
const VIB_QCVN = 'QCVN 27:2010/BTNMT';
const DUST_QCVN = 'QCVN 02:2019/BYT';

function buildRecord(
  id: string, code: string, pointId: string, pCode: string, pName: string, pType: MonitoringPointType,
  date: string, time: string, src: DataSource, by: string, lab: string|undefined, params: ParameterResult[],
  notes?: string, reportRef?: string, sampleId?: string
): MonitoringRecord {
  const oc = overallCompliance(params);
  return {
    id, recordCode: code, pointId, pointCode: pCode, pointName: pName, pointType: pType,
    measuredDate: date, measuredTime: time, dataSource: src, measuredBy: by,
    labName: lab, sampleId,
    parameters: params, overallCompliance: oc,
    exceedCount: params.filter(p => p.compliance === 'exceed').length,
    warningCount: params.filter(p => p.compliance === 'warning').length,
    passCount: params.filter(p => p.compliance === 'pass').length,
    notes, reportRef,
  };
}

export const MONITORING_RECORDS: MonitoringRecord[] = [
  // ─ Q1-2026: Air PT-001
  buildRecord('REC-001', 'QT-2026-Q1-KT001', 'PT-001', 'QT-KT-001', 'Điểm quan trắc khí thải – Ống khói Lò hơi số 1', 'air',
    '2026-01-15', '09:00', 'lab', 'Nguyễn Văn Hùng', 'Trung tâm QTMT Phía Nam', [
      makeResult('SO2','SO2','mg/Nm³',180,500,AIR_QCVN),
      makeResult('NOx','NOx','mg/Nm³',420,850,AIR_QCVN),
      makeResult('CO','CO','mg/Nm³',350,1000,AIR_QCVN),
      makeResult('TSP_AIR','Bụi tổng (TSP)','mg/Nm³',120,400,AIR_QCVN),
      makeResult('H2S','H₂S','mg/Nm³',2.1,7.5,AIR_QCVN),
    ], 'Kết quả Q1/2026 – tất cả đạt QCVN', 'RPT-QT-2026-01-001', 'MAUT-KT001-Q1'),
  // ─ Q2-2026: Air PT-001
  buildRecord('REC-002', 'QT-2026-Q2-KT001', 'PT-001', 'QT-KT-001', 'Điểm quan trắc khí thải – Ống khói Lò hơi số 1', 'air',
    '2026-04-10', '08:30', 'lab', 'Nguyễn Văn Hùng', 'Trung tâm QTMT Phía Nam', [
      makeResult('SO2','SO2','mg/Nm³',210,500,AIR_QCVN),
      makeResult('NOx','NOx','mg/Nm³',460,850,AIR_QCVN),
      makeResult('CO','CO','mg/Nm³',380,1000,AIR_QCVN),
      makeResult('TSP_AIR','Bụi tổng (TSP)','mg/Nm³',145,400,AIR_QCVN),
      makeResult('H2S','H₂S','mg/Nm³',2.4,7.5,AIR_QCVN),
    ], 'Kết quả Q2/2026 – tất cả đạt QCVN', 'RPT-QT-2026-04-001', 'MAUT-KT001-Q2'),
  // ─ Q2-2026: Air PT-002 (warning for SO2)
  buildRecord('REC-003', 'QT-2026-Q2-KT002', 'PT-002', 'QT-KT-002', 'Điểm quan trắc khí thải – Ống khói Lò hơi số 2', 'air',
    '2026-04-10', '10:00', 'lab', 'Nguyễn Văn Hùng', 'Trung tâm QTMT Phía Nam', [
      makeResult('SO2','SO2','mg/Nm³',430,500,AIR_QCVN,0.8),
      makeResult('NOx','NOx','mg/Nm³',510,850,AIR_QCVN),
      makeResult('CO','CO','mg/Nm³',320,1000,AIR_QCVN),
      makeResult('TSP_AIR','Bụi tổng (TSP)','mg/Nm³',330,400,AIR_QCVN,0.8),
    ], 'Cảnh báo: SO2 và Bụi tổng tiệm cận giới hạn QCVN. Cần kiểm tra lò đốt và hệ thống xử lý khí.', 'RPT-QT-2026-04-002'),
  // ─ Apr Water PT-003
  buildRecord('REC-004', 'QT-2026-04-NT001', 'PT-003', 'QT-NT-001', 'Cống xả nước thải đầu ra – Sau XLNT', 'water',
    '2026-04-15', '07:30', 'lab', 'Lê Thị Hoa', 'Trung tâm QTMT Phía Nam', [
      makeResult('pH','pH','-',7.2,9,WATER_QCVN,0.85),
      makeResult('BOD5','BOD₅','mg/L',28,50,WATER_QCVN),
      makeResult('COD','COD','mg/L',82,150,WATER_QCVN),
      makeResult('TSS','TSS','mg/L',45,100,WATER_QCVN),
      makeResult('NH4','NH₄⁺','mg/L',4.2,10,WATER_QCVN),
      makeResult('COLIFORM','Coliform','MPN/100mL',850,5000,WATER_QCVN),
    ], 'Nước thải đầu ra đạt QCVN 40:2011/BTNMT cột B', 'RPT-QT-2026-04-003'),
  // ─ Apr Water PT-004 (warning)
  buildRecord('REC-005', 'QT-2026-04-NT002', 'PT-004', 'QT-NT-002', 'Điểm quan trắc nước thải đầu vào XLNT', 'water',
    '2026-04-15', '07:15', 'sensor', 'Hệ thống cảm biến tự động', undefined, [
      makeResult('pH','pH','-',6.8,9,WATER_QCVN),
      makeResult('BOD5','BOD₅','mg/L',42,50,WATER_QCVN,0.8),
      makeResult('COD','COD','mg/L',128,150,WATER_QCVN,0.8),
      makeResult('TSS','TSS','mg/L',88,100,WATER_QCVN,0.8),
      makeResult('NH4','NH₄⁺','mg/L',8.5,10,WATER_QCVN,0.8),
    ], 'BOD5, COD, TSS đều trong vùng cảnh báo – tải lượng nước thải đầu vào cao hơn bình thường'),
  // ─ Noise PT-005 (EXCEED)
  buildRecord('REC-006', 'QT-2026-Q2-TN001', 'PT-005', 'QT-TN-001', 'Điểm đo tiếng ồn – Khu sản xuất', 'noise',
    '2026-04-10', '14:00', 'manual', 'Phạm Minh Tuấn', undefined, [
      makeResult('dBA','Leq dB(A)','dB(A)',78,70,NOISE_QCVN,0.9),
    ], 'VƯỢT QCVN: Mức ồn 78 dB(A) > giới hạn 70 dB(A). Cần biện pháp kiểm soát tiếng ồn khẩn cấp.'),
  // ─ Noise PT-005 (Q1 - also exceed)
  buildRecord('REC-007', 'QT-2026-Q1-TN001', 'PT-005', 'QT-TN-001', 'Điểm đo tiếng ồn – Khu sản xuất', 'noise',
    '2026-01-10', '14:00', 'manual', 'Phạm Minh Tuấn', undefined, [
      makeResult('dBA','Leq dB(A)','dB(A)',75,70,NOISE_QCVN,0.9),
    ], 'VƯỢT QCVN Q1: 75 dB(A)'),
  // ─ Noise PT-006 (pass)
  buildRecord('REC-008', 'QT-2026-Q2-TN002', 'PT-006', 'QT-TN-002', 'Điểm đo tiếng ồn – Khu dân cư lân cận', 'noise',
    '2026-04-10', '14:30', 'manual', 'Phạm Minh Tuấn', undefined, [
      makeResult('dBA','Leq dB(A)','dB(A)',58,70,NOISE_QCVN),
    ], 'Khu dân cư: tiếng ồn đạt tiêu chuẩn'),
  // ─ Vibration PT-007
  buildRecord('REC-009', 'QT-2026-Q2-RG001', 'PT-007', 'QT-RG-001', 'Điểm đo độ rung – Máy ép thủy lực', 'vibration',
    '2026-04-10', '15:00', 'sensor', 'Hệ thống VIB-SENSOR-P01', undefined, [
      makeResult('VIB','Gia tốc rung','m/s²',0.38,0.6,VIB_QCVN),
    ], 'Độ rung trong giới hạn cho phép'),
  // ─ Dust PT-008 (warning, overdue)
  buildRecord('REC-010', 'QT-2026-Q1-BT001', 'PT-008', 'QT-BT-001', 'Điểm quan trắc bụi – Phân xưởng gia công kim loại', 'dust',
    '2026-01-15', '10:00', 'lab', 'Nguyễn Văn Hùng', 'Trung tâm QTMT Phía Nam', [
      makeResult('DUST_WS','Bụi toàn phần','mg/m³',6.2,8,DUST_QCVN,0.75),
      makeResult('DUST_RESP','Bụi hô hấp','mg/m³',3.2,4,DUST_QCVN,0.75),
    ], 'Cảnh báo: Bụi hô hấp PM10 tiệm cận giới hạn QCVN. Cần tăng cường thông gió và yêu cầu NV đeo khẩu trang N95.'),
  // ─ Mar Water PT-003
  buildRecord('REC-011', 'QT-2026-03-NT001', 'PT-003', 'QT-NT-001', 'Cống xả nước thải đầu ra – Sau XLNT', 'water',
    '2026-03-15', '07:30', 'lab', 'Lê Thị Hoa', 'Trung tâm QTMT Phía Nam', [
      makeResult('pH','pH','-',7.5,9,WATER_QCVN),
      makeResult('BOD5','BOD₅','mg/L',25,50,WATER_QCVN),
      makeResult('COD','COD','mg/L',74,150,WATER_QCVN),
      makeResult('TSS','TSS','mg/L',38,100,WATER_QCVN),
      makeResult('NH4','NH₄⁺','mg/L',3.8,10,WATER_QCVN),
    ], 'Tháng 3 – đạt QCVN'),
  buildRecord('REC-012', 'QT-2026-02-NT001', 'PT-003', 'QT-NT-001', 'Cống xả nước thải đầu ra – Sau XLNT', 'water',
    '2026-02-15', '07:30', 'lab', 'Lê Thị Hoa', 'Trung tâm QTMT Phía Nam', [
      makeResult('pH','pH','-',7.8,9,WATER_QCVN),
      makeResult('BOD5','BOD₅','mg/L',30,50,WATER_QCVN),
      makeResult('COD','COD','mg/L',90,150,WATER_QCVN),
      makeResult('TSS','TSS','mg/L',52,100,WATER_QCVN),
      makeResult('NH4','NH₄⁺','mg/L',5.1,10,WATER_QCVN),
    ], 'Tháng 2 – đạt QCVN'),
  // ─ Q1 Air PT-002
  buildRecord('REC-013', 'QT-2026-Q1-KT002', 'PT-002', 'QT-KT-002', 'Điểm quan trắc khí thải – Ống khói Lò hơi số 2', 'air',
    '2026-01-15', '10:00', 'lab', 'Nguyễn Văn Hùng', 'Trung tâm QTMT Phía Nam', [
      makeResult('SO2','SO2','mg/Nm³',290,500,AIR_QCVN),
      makeResult('NOx','NOx','mg/Nm³',380,850,AIR_QCVN),
      makeResult('CO','CO','mg/Nm³',260,1000,AIR_QCVN),
      makeResult('TSP_AIR','Bụi tổng (TSP)','mg/Nm³',205,400,AIR_QCVN),
    ], 'Q1/2026 – đạt QCVN'),
];

// ─── SCHEDULE ─────────────────────────────────────────────────────────────────
export const MONITORING_SCHEDULE: MonitoringScheduleItem[] = [
  { id: 'SCH-001', pointId: 'PT-008', pointCode: 'QT-BT-001', pointName: 'Điểm quan trắc bụi – PX gia công', pointType: 'dust', scheduledDate: '2026-04-25', frequency: 'quarterly', frequencyLabel: 'Quý/lần', responsibleUnit: 'Phòng ATMT', assignedTo: 'Nguyễn Văn Hùng', status: 'overdue', notes: 'Quá hạn 1 ngày – ưu tiên thực hiện ngay' },
  { id: 'SCH-002', pointId: 'PT-003', pointCode: 'QT-NT-001', pointName: 'Cống xả nước thải đầu ra', pointType: 'water', scheduledDate: '2026-05-15', frequency: 'monthly', frequencyLabel: 'Tháng/lần', responsibleUnit: 'Tổ vận hành XLNT', assignedTo: 'Lê Thị Hoa', status: 'upcoming' },
  { id: 'SCH-003', pointId: 'PT-004', pointCode: 'QT-NT-002', pointName: 'Nước thải đầu vào XLNT', pointType: 'water', scheduledDate: '2026-05-15', frequency: 'monthly', frequencyLabel: 'Tháng/lần', responsibleUnit: 'Tổ vận hành XLNT', assignedTo: 'Lê Thị Hoa', status: 'upcoming' },
  { id: 'SCH-004', pointId: 'PT-001', pointCode: 'QT-KT-001', pointName: 'Khí thải Lò hơi số 1', pointType: 'air', scheduledDate: '2026-07-10', frequency: 'quarterly', frequencyLabel: 'Quý/lần', responsibleUnit: 'Phòng ATMT', assignedTo: 'Nguyễn Văn Hùng', status: 'upcoming', permitRef: 'GPMT-2023-14/BTNMT' },
  { id: 'SCH-005', pointId: 'PT-002', pointCode: 'QT-KT-002', pointName: 'Khí thải Lò hơi số 2', pointType: 'air', scheduledDate: '2026-07-10', frequency: 'quarterly', frequencyLabel: 'Quý/lần', responsibleUnit: 'Phòng ATMT', assignedTo: 'Nguyễn Văn Hùng', status: 'upcoming', permitRef: 'GPMT-2023-14/BTNMT' },
  { id: 'SCH-006', pointId: 'PT-005', pointCode: 'QT-TN-001', pointName: 'Tiếng ồn Khu sản xuất', pointType: 'noise', scheduledDate: '2026-07-10', frequency: 'quarterly', frequencyLabel: 'Quý/lần', responsibleUnit: 'Phòng ATMT', assignedTo: 'Phạm Minh Tuấn', status: 'upcoming', notes: 'Cần thực hiện sau khi lắp tấm cách âm mới' },
  { id: 'SCH-007', pointId: 'PT-006', pointCode: 'QT-TN-002', pointName: 'Tiếng ồn Khu dân cư', pointType: 'noise', scheduledDate: '2026-07-10', frequency: 'quarterly', frequencyLabel: 'Quý/lần', responsibleUnit: 'Phòng ATMT', assignedTo: 'Phạm Minh Tuấn', status: 'upcoming' },
  { id: 'SCH-008', pointId: 'PT-007', pointCode: 'QT-RG-001', pointName: 'Độ rung Máy ép thủy lực', pointType: 'vibration', scheduledDate: '2026-07-10', frequency: 'quarterly', frequencyLabel: 'Quý/lần', responsibleUnit: 'Phòng Kỹ thuật', assignedTo: 'Trần Mạnh Cường', status: 'upcoming' },
];

// ─── ENVIRONMENTAL PERMITS ────────────────────────────────────────────────────
export const ENV_PERMITS: EnvironmentalPermit[] = [
  { id: 'GPMT-001', permitNumber: 'GPMT-2023-14/BTNMT', permitType: 'Giấy phép xả khí thải', issueDate: '2023-05-15', expiryDate: '2027-05-15', issuedBy: 'Sở TNMT TP.HCM', linkedPointIds: ['PT-001', 'PT-002'] },
  { id: 'GPXT-001', permitNumber: 'GPXT-2022-08/BTNMT', permitType: 'Giấy phép xả nước thải', issueDate: '2022-08-20', expiryDate: '2026-08-20', issuedBy: 'Sở TNMT TP.HCM', linkedPointIds: ['PT-003'] },
];

// ─── TREND DATA (for charts) ──────────────────────────────────────────────────
export const TREND_SO2 = [
  { period: 'Q3/2025', value: 165, limit: 500 },
  { period: 'Q4/2025', value: 190, limit: 500 },
  { period: 'Q1/2026', value: 180, limit: 500 },
  { period: 'Q2/2026', value: 210, limit: 500 },
];
export const TREND_NOx = [
  { period: 'Q3/2025', value: 380, limit: 850 },
  { period: 'Q4/2025', value: 410, limit: 850 },
  { period: 'Q1/2026', value: 420, limit: 850 },
  { period: 'Q2/2026', value: 460, limit: 850 },
];
export const TREND_NOISE_SX = [
  { period: 'Q3/2025', value: 72, limit: 70 },
  { period: 'Q4/2025', value: 73, limit: 70 },
  { period: 'Q1/2026', value: 75, limit: 70 },
  { period: 'Q2/2026', value: 78, limit: 70 },
];
export const TREND_COD = [
  { period: 'T11/2025', value: 85, limit: 150 },
  { period: 'T12/2025', value: 79, limit: 150 },
  { period: 'T1/2026', value: 82, limit: 150 },
  { period: 'T2/2026', value: 90, limit: 150 },
  { period: 'T3/2026', value: 74, limit: 150 },
  { period: 'T4/2026', value: 82, limit: 150 },
];
export const TREND_BOD = [
  { period: 'T11/2025', value: 32, limit: 50 },
  { period: 'T12/2025', value: 28, limit: 50 },
  { period: 'T1/2026', value: 30, limit: 50 },
  { period: 'T2/2026', value: 30, limit: 50 },
  { period: 'T3/2026', value: 25, limit: 50 },
  { period: 'T4/2026', value: 28, limit: 50 },
];
