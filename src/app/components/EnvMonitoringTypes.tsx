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

// ═══════════════════════════════════════════════════════════════════════════════
// TASK 1: WWTP STATION MANAGEMENT REPORTS
// Báo cáo công tác Quản lý trạm Quan trắc Tự động (QTTĐ)
// ═══════════════════════════════════════════════════════════════════════════════

export type ReportPeriod = 'monthly' | 'quarterly' | 'yearly';
export type ReportStatus = 'draft' | 'submitted' | 'approved';

export interface ReportParameterSummary {
  parameterId: string;
  parameterName: string;
  unit: string;
  min: number;
  max: number;
  avg: number;
  exceedCount: number;
  passCount: number;
  qcvnRef: string;
  limitValue: number;
}

export interface WWTPStationReport {
  id: string;
  reportCode: string;
  period: ReportPeriod;
  periodLabel: string;
  year: number;
  month?: number;
  quarter?: number;
  stationId: string;
  stationCode: string;
  stationName: string;
  stationType: MonitoringPointType;
  generatedDate: string;
  generatedBy: string;
  approvedBy?: string;
  approvedDate?: string;
  status: ReportStatus;
  summary: {
    totalSamples: number;
    passCount: number;
    warningCount: number;
    exceedCount: number;
    complianceRate: number;
  };
  parameterSummary: ReportParameterSummary[];
  notes?: string;
  attachments?: string[];
}

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  draft: 'Nháp',
  submitted: 'Đã trình',
  approved: 'Đã duyệt',
};
export const REPORT_STATUS_COLORS: Record<ReportStatus, string> = {
  draft: 'bg-gray-100 text-gray-600 border-gray-300',
  submitted: 'bg-blue-100 text-blue-700 border-blue-300',
  approved: 'bg-green-100 text-green-700 border-green-300',
};

export const WWTP_STATION_REPORTS: WWTPStationReport[] = [
  {
    id: 'RPT-WWTP-001', reportCode: 'BC-QTTD-2026-05-001', period: 'monthly',
    periodLabel: 'Tháng 5/2026', year: 2026, month: 5,
    stationId: 'PT-003', stationCode: 'QT-NT-001', stationName: 'Cống xả nước thải đầu ra – Sau XLNT',
    stationType: 'water',
    generatedDate: '2026-05-20', generatedBy: 'Lê Thị Hoa',
    status: 'draft',
    summary: { totalSamples: 15, passCount: 12, warningCount: 2, exceedCount: 1, complianceRate: 80 },
    parameterSummary: [
      { parameterId: 'pH', parameterName: 'pH', unit: '-', min: 6.8, max: 7.8, avg: 7.3, exceedCount: 0, passCount: 15, qcvnRef: 'QCVN 40:2011/BTNMT', limitValue: 9 },
      { parameterId: 'BOD5', parameterName: 'BOD₅', unit: 'mg/L', min: 22, max: 48, avg: 32, exceedCount: 0, passCount: 15, qcvnRef: 'QCVN 40:2011/BTNMT', limitValue: 50 },
      { parameterId: 'COD', parameterName: 'COD', unit: 'mg/L', min: 65, max: 148, avg: 95, exceedCount: 1, passCount: 14, qcvnRef: 'QCVN 40:2011/BTNMT', limitValue: 150 },
    ],
    notes: 'Ngày 18/05 có 1 lần vượt ngưỡng COD do tải lượng đầu vào tăng đột biến',
  },
  {
    id: 'RPT-WWTP-002', reportCode: 'BC-QTTD-2026-Q2-001', period: 'quarterly',
    periodLabel: 'Quý 2/2026', year: 2026, quarter: 2,
    stationId: 'PT-001', stationCode: 'QT-KT-001', stationName: 'Điểm quan trắc khí thải – Ống khói Lò hơi số 1',
    stationType: 'air',
    generatedDate: '2026-04-15', generatedBy: 'Nguyễn Văn Hùng',
    approvedBy: 'Trần Thị Mai', approvedDate: '2026-04-18',
    status: 'approved',
    summary: { totalSamples: 3, passCount: 3, warningCount: 0, exceedCount: 0, complianceRate: 100 },
    parameterSummary: [
      { parameterId: 'SO2', parameterName: 'SO₂', unit: 'mg/Nm³', min: 165, max: 210, avg: 185, exceedCount: 0, passCount: 3, qcvnRef: 'QCVN 19:2009/BTNMT', limitValue: 500 },
      { parameterId: 'NOx', parameterName: 'NOₓ', unit: 'mg/Nm³', min: 380, max: 460, avg: 420, exceedCount: 0, passCount: 3, qcvnRef: 'QCVN 19:2009/BTNMT', limitValue: 850 },
      { parameterId: 'CO', parameterName: 'CO', unit: 'mg/Nm³', min: 260, max: 380, avg: 320, exceedCount: 0, passCount: 3, qcvnRef: 'QCVN 19:2009/BTNMT', limitValue: 1000 },
    ],
    notes: 'Tất cả thông số đều đạt QCVN. Lò hơi hoạt động ổn định.',
  },
  {
    id: 'RPT-WWTP-003', reportCode: 'BC-QTTD-2026-Q1-002', period: 'quarterly',
    periodLabel: 'Quý 1/2026', year: 2026, quarter: 1,
    stationId: 'PT-005', stationCode: 'QT-TN-001', stationName: 'Điểm đo tiếng ồn – Khu sản xuất',
    stationType: 'noise',
    generatedDate: '2026-04-12', generatedBy: 'Phạm Minh Tuấn',
    status: 'submitted',
    summary: { totalSamples: 2, passCount: 0, warningCount: 0, exceedCount: 2, complianceRate: 0 },
    parameterSummary: [
      { parameterId: 'dBA', parameterName: 'Leq dB(A)', unit: 'dB(A)', min: 75, max: 78, avg: 76.5, exceedCount: 2, passCount: 0, qcvnRef: 'QCVN 26:2010/BTNMT', limitValue: 70 },
    ],
    notes: 'CẢNH BÁO: Tiếng ồn vượt QCVN cả 2 lần đo. Cần biện pháp kiểm soát.',
    attachments: ['Bao_cao_TN_Q1-2026.pdf', 'Bien_ban_do_ong_2026-01-10.pdf'],
  },
  {
    id: 'RPT-WWTP-004', reportCode: 'BC-QTTD-2025-001', period: 'yearly',
    periodLabel: 'Năm 2025', year: 2025,
    stationId: 'PT-003', stationCode: 'QT-NT-001', stationName: 'Cống xả nước thải đầu ra – Sau XLNT',
    stationType: 'water',
    generatedDate: '2026-01-10', generatedBy: 'Lê Thị Hoa',
    approvedBy: 'Trần Thị Mai', approvedDate: '2026-01-12',
    status: 'approved',
    summary: { totalSamples: 48, passCount: 42, warningCount: 4, exceedCount: 2, complianceRate: 87.5 },
    parameterSummary: [
      { parameterId: 'pH', parameterName: 'pH', unit: '-', min: 6.5, max: 8.2, avg: 7.2, exceedCount: 0, passCount: 48, qcvnRef: 'QCVN 40:2011/BTNMT', limitValue: 9 },
      { parameterId: 'BOD5', parameterName: 'BOD₅', unit: 'mg/L', min: 18, max: 52, avg: 30, exceedCount: 1, passCount: 47, qcvnRef: 'QCVN 40:2011/BTNMT', limitValue: 50 },
      { parameterId: 'COD', parameterName: 'COD', unit: 'mg/L', min: 55, max: 165, avg: 95, exceedCount: 2, passCount: 46, qcvnRef: 'QCVN 40:2011/BTNMT', limitValue: 150 },
    ],
    notes: 'Tổng kết năm 2025: 2 lần vượt ngưỡng (tháng 3 và tháng 9). Đã có CAPA.',
    attachments: ['Bao_cao_nam_2025_signed.pdf'],
  },
];

// ═══════════════════════════════════════════════════════════════════════════════
// TASK 2: WWTP OPERATION, MAINTENANCE & INCIDENT MANAGEMENT
// Quản lý vận hành, bảo trì, khắc phục sự cố
// ═══════════════════════════════════════════════════════════════════════════════

export type IncidentSeverity = 'critical' | 'major' | 'minor';
export type IncidentCategory = 'equipment' | 'process' | 'sensor' | 'regulatory' | 'environmental';
export type IncidentStatus = 'reported' | 'classified' | 'planned' | 'completed' | 'archived';
export type CorrectiveActionStatus = 'pending' | 'in_progress' | 'completed';

export interface CorrectiveAction {
  id: string;
  description: string;
  assignedTo: string;
  assignedDept: string;
  dueDate: string;
  status: CorrectiveActionStatus;
  completedDate?: string;
  completedBy?: string;
  evidence?: string[];
}

export interface WWTPIncident {
  id: string;
  incidentCode: string;
  reportedDate: string;
  reportedTime: string;
  reportedBy: string;
  reportedByDept: string;
  severity: IncidentSeverity;
  category: IncidentCategory;
  status: IncidentStatus;
  title: string;
  description: string;
  location: string;
  classifiedBy?: string;
  classifiedDate?: string;
  rootCause?: string;
  correctiveActions: CorrectiveAction[];
  completedBy?: string;
  completedDate?: string;
  completionNotes?: string;
  effectivenessRating?: 1 | 2 | 3 | 4 | 5;
  archivedBy?: string;
  archivedDate?: string;
  attachments?: string[];
  linkedMonitoringRecordId?: string;
}

export const SEVERITY_LABELS: Record<IncidentSeverity, string> = {
  critical: 'Nghiêm trọng',
  major: 'Lớn',
  minor: 'Nhỏ',
};
export const SEVERITY_COLORS: Record<IncidentSeverity, string> = {
  critical: 'bg-red-100 text-red-700 border-red-300',
  major: 'bg-orange-100 text-orange-700 border-orange-300',
  minor: 'bg-yellow-100 text-yellow-700 border-yellow-300',
};
export const INCIDENT_CATEGORY_LABELS: Record<IncidentCategory, string> = {
  equipment: 'Thiết bị',
  process: 'Quy trình',
  sensor: 'Cảm biến',
  regulatory: 'Quy định pháp lý',
  environmental: 'Môi trường',
};
export const INCIDENT_STATUS_LABELS: Record<IncidentStatus, string> = {
  reported: 'Đã ghi nhận',
  classified: 'Đã phân loại',
  planned: 'Đã có BP khắc phục',
  completed: 'Đã hoàn thành',
  archived: 'Đã lưu hồ sơ',
};
export const INCIDENT_STATUS_COLORS: Record<IncidentStatus, string> = {
  reported: 'bg-gray-100 text-gray-600 border-gray-300',
  classified: 'bg-blue-100 text-blue-700 border-blue-300',
  planned: 'bg-orange-100 text-orange-700 border-orange-300',
  completed: 'bg-green-100 text-green-700 border-green-300',
  archived: 'bg-purple-100 text-purple-700 border-purple-300',
};

export const WWTP_INCIDENTS: WWTPIncident[] = [
  {
    id: 'INC-WWTP-001', incidentCode: 'SC-QTTD-2026-001', reportedDate: '2026-05-18', reportedTime: '08:30',
    reportedBy: 'Nguyễn Văn Minh', reportedByDept: 'Tổ vận hành XLNT',
    severity: 'major', category: 'process', status: 'planned',
    title: 'Bùn tràn bể aeration do quá tải đầu vào',
    description: 'Lúc 07:45 phát hiện bùn tràn ra bể chứa bùn hoạt tính. Nguyên nhân: lượng nước thải đầu vào tăng đột biến 150% công suất thiết kế trong 30 phút.',
    location: 'Bể aeration A2 – Trạm XLNT',
    classifiedBy: 'Lê Thị Hoa', classifiedDate: '2026-05-18',
    rootCause: 'Hệ thống tiếp nhận nước thải của đối tác xả vượt công suất cho phép',
    correctiveActions: [
      { id: 'CA-001', description: 'Liên hệ đối tác giảm lưu lượng xả', assignedTo: 'Trần Mạnh Cường', assignedDept: 'Tổ vận hành', dueDate: '2026-05-18', status: 'completed', completedDate: '2026-05-18', completedBy: 'Trần Mạnh Cường' },
      { id: 'CA-002', description: 'Vệ sinh bể chứa và bùn tràn', assignedTo: 'Phạm Thị Lan', assignedDept: 'Tổ vận hành', dueDate: '2026-05-19', status: 'in_progress' },
      { id: 'CA-003', description: 'Điều chỉnh lưu lượng bơm nước vào', assignedTo: 'Nguyễn Văn Minh', assignedDept: 'Kỹ thuật', dueDate: '2026-05-20', status: 'pending' },
      { id: 'CA-004', description: 'Rà soát quy trình phân phối nước thải', assignedTo: 'Lê Thị Hoa', assignedDept: 'Phòng ATMT', dueDate: '2026-05-25', status: 'pending' },
    ],
    attachments: ['Hinh_buon_tran_001.jpg', 'Hinh_buon_tran_002.jpg'],
  },
  {
    id: 'INC-WWTP-002', incidentCode: 'SC-QTTD-2026-002', reportedDate: '2026-04-22', reportedTime: '14:00',
    reportedBy: 'Phạm Thị Lan', reportedByDept: 'Tổ vận hành XLNT',
    severity: 'critical', category: 'equipment', status: 'completed',
    title: 'Bơm bùn chính B2 ngừng hoạt động đột ngột',
    description: 'Bơm bùn chính B2 tự động ngừng do lỗi PLC. Hệ thống chuyển sang bơm dự phòng B1. Cần sửa chữa bơm B2.',
    location: 'Phòng máy bơm – Trạm XLNT',
    classifiedBy: 'Trần Mạnh Cường', classifiedDate: '2026-04-22',
    rootCause: 'Board PLC điều khiển bơm B2 bị hỏng do spikes điện',
    correctiveActions: [
      { id: 'CA-005', description: 'Thay board PLC bơm B2', assignedTo: 'Công ty TNHH Thiết bị Tự động', assignedDept: 'Nhà thầu', dueDate: '2026-04-25', status: 'completed', completedDate: '2026-04-24', completedBy: 'KS. Hoàng Đức Anh' },
      { id: 'CA-006', description: 'Lắp đặt bộ ổn áp cho tủ điện', assignedTo: 'Trần Mạnh Cường', assignedDept: 'Kỹ thuật', dueDate: '2026-05-05', status: 'completed', completedDate: '2026-05-03', completedBy: 'Trần Mạnh Cường' },
      { id: 'CA-007', description: 'Kiểm tra toàn bộ dây điện và connection', assignedTo: 'Nguyễn Văn Minh', assignedDept: 'Kỹ thuật', dueDate: '2026-04-30', status: 'completed', completedDate: '2026-04-28', completedBy: 'Nguyễn Văn Minh' },
    ],
    completedBy: 'Trần Mạnh Cường', completedDate: '2026-05-03',
    completionNotes: 'Đã thay PLC, lắp ổn áp. Bơm hoạt động bình thường. Ổn định sau 1 tuần theo dõi.',
    effectivenessRating: 5,
    attachments: ['Bien_ban_sua_chua_2026-04-24.pdf', 'Hinh_bom_B2_sau_sua.jpg'],
  },
  {
    id: 'INC-WWTP-003', incidentCode: 'SC-QTTD-2026-003', reportedDate: '2026-05-10', reportedTime: '09:15',
    reportedBy: 'Nguyễn Văn Minh', reportedByDept: 'Tổ vận hành XLNT',
    severity: 'minor', category: 'sensor', status: 'classified',
    title: 'Cảm biến pH đầu ra bất thường – dao động lớn',
    description: 'Cảm biến pH tự động tại cống xả đầu ra liên tục dao động từ 6.2 đến 8.5 trong 15 phút. Cần hiệu chuẩn lại.',
    location: 'Cống xả đầu ra – QT-NT-001',
    classifiedBy: 'Phạm Thị Lan', classifiedDate: '2026-05-10',
    rootCause: 'Cảm biến pH cần hiệu chuẩn, có thể do cặn bám điện cực',
    correctiveActions: [
      { id: 'CA-008', description: 'Vệ sinh điện cực pH bằng dung dịch chuyên dụng', assignedTo: 'Nguyễn Văn Minh', assignedDept: 'Tổ vận hành', dueDate: '2026-05-12', status: 'pending' },
    ],
    attachments: ['Chart_pH_2026-05-10.png'],
  },
  {
    id: 'INC-WWTP-004', incidentCode: 'SC-QTTD-2025-007', reportedDate: '2025-09-15', reportedTime: '11:00',
    reportedBy: 'Lê Thị Hoa', reportedByDept: 'Phòng ATMT',
    severity: 'major', category: 'environmental', status: 'archived',
    title: 'Nước thải đầu ra vượt COD 2 lần liên tiếp',
    description: 'Tháng 8 và tháng 9/2025, COD đầu ra đều vượt ngưỡng QCVN (lần 1: 165mg/L, lần 2: 158mg/L).',
    location: 'Cống xả đầu ra – QT-NT-001',
    classifiedBy: 'Trần Thị Mai', classifiedDate: '2025-09-16',
    rootCause: 'Vi sinh trong bể MBBR suy giảm do nhiệt độ môi trường tăng cao mùa hè',
    correctiveActions: [
      { id: 'CA-009', description: 'Bổ sung vi sinh MBBR mới', assignedTo: 'Công ty BioSystem', assignedDept: 'Nhà thầu', dueDate: '2025-09-25', status: 'completed', completedDate: '2025-09-22', completedBy: 'KS. Minh' },
      { id: 'CA-010', description: 'Lắp đặt hệ thống làm mát nước thải đầu vào', assignedTo: 'Tổ Kỹ thuật', assignedDept: 'Kỹ thuật', dueDate: '2025-10-15', status: 'completed', completedDate: '2025-10-10', completedBy: 'Trần Mạnh Cường' },
    ],
    completedBy: 'Trần Thị Mai', completedDate: '2025-10-15',
    completionNotes: 'Sau khi bổ sung vi sinh và lắp hệ thống làm mát, COD đầu ra ổn định dưới 100mg/L.',
    effectivenessRating: 4,
    archivedBy: 'Trần Thị Mai', archivedDate: '2025-10-20',
    linkedMonitoringRecordId: 'REC-005',
  },
];

// ═══════════════════════════════════════════════════════════════════════════════
// TASK 3: WWTP EQUIPMENT MANAGEMENT
// Quản lý công tác thay thế thiết bị
// ═══════════════════════════════════════════════════════════════════════════════

export type EquipmentType = 'pump' | 'sensor' | 'motor' | 'valve' | 'blower' | 'aerator' | 'uv_lamp' | 'membrane' | 'other';
export type EquipmentStatus = 'operational' | 'degraded' | 'failed' | 'replaced' | 'maintenance';
export type ReplacementReason = 'wear' | 'failure' | 'upgrade' | 'mandatory' | 'sensor_drift';

export interface EquipmentReplacement {
  id: string;
  replacedDate: string;
  replacedBy: string;
  reason: ReplacementReason;
  description: string;
  cost?: number;
  newEquipmentSerial?: string;
  warrantyEnd?: string;
  attachments?: string[];
}

export interface WWTPEquipment {
  id: string;
  equipmentCode: string;
  name: string;
  type: EquipmentType;
  location: string;
  installedDate: string;
  expectedLifespanMonths: number;
  warrantyExpiry?: string;
  currentStatus: EquipmentStatus;
  lastMaintenanceDate?: string;
  nextMaintenanceDate?: string;
  replacementHistory: EquipmentReplacement[];
  currentParameters?: {
    flowRate?: number;
    efficiency?: number;
    operatingHours?: number;
  };
  notes?: string;
}

export const EQUIPMENT_TYPE_LABELS: Record<EquipmentType, string> = {
  pump: 'Bơm',
  sensor: 'Cảm biến',
  motor: 'Động cơ',
  valve: 'Van',
  blower: 'Máy thổi khí',
  aerator: 'Máy sục khí',
  uv_lamp: 'Đèn UV',
  membrane: 'Màng lọc',
  other: 'Khác',
};
export const EQUIPMENT_STATUS_LABELS: Record<EquipmentStatus, string> = {
  operational: 'Hoạt động tốt',
  degraded: 'Suy giảm',
  failed: 'Hỏng',
  replaced: 'Đã thay thế',
  maintenance: 'Đang bảo trì',
};
export const EQUIPMENT_STATUS_COLORS: Record<EquipmentStatus, string> = {
  operational: 'bg-green-100 text-green-700 border-green-300',
  degraded: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  failed: 'bg-red-100 text-red-700 border-red-300',
  replaced: 'bg-purple-100 text-purple-700 border-purple-300',
  maintenance: 'bg-blue-100 text-blue-700 border-blue-300',
};

export const WWTP_EQUIPMENT: WWTPEquipment[] = [
  {
    id: 'EQ-001', equipmentCode: 'BOM-B2-001', name: 'Bơm bùn chính B2',
    type: 'pump', location: 'Phòng máy bơm – Trạm XLNT',
    installedDate: '2023-03-15', expectedLifespanMonths: 60,
    warrantyExpiry: '2026-03-15',
    currentStatus: 'operational',
    lastMaintenanceDate: '2026-04-25', nextMaintenanceDate: '2026-07-25',
    replacementHistory: [
      { id: 'RP-001', replacedDate: '2026-04-24', replacedBy: 'Công ty TNHH TB Tự động', reason: 'failure', description: 'Thay board PLC và sửa chữa rotor', cost: 25000000, newEquipmentSerial: 'BOM-B2-001-N', warrantyEnd: '2027-04-24' },
    ],
    currentParameters: { flowRate: 85, efficiency: 92, operatingHours: 14200 },
    notes: 'Mới thay PLC, hoạt động ổn định',
  },
  {
    id: 'EQ-002', equipmentCode: 'SEN-pH-001', name: 'Cảm biến pH tự động đầu ra',
    type: 'sensor', location: 'Cống xả đầu ra – QT-NT-001',
    installedDate: '2024-06-10', expectedLifespanMonths: 24,
    warrantyExpiry: '2026-06-10',
    currentStatus: 'degraded',
    lastMaintenanceDate: '2026-05-12', nextMaintenanceDate: '2026-06-10',
    replacementHistory: [
      { id: 'RP-002', replacedDate: '2025-06-10', replacedBy: 'Nhà cung cấp Hanna', reason: 'sensor_drift', description: 'Hiệu chuẩn và thay điện cực', cost: 8500000, warrantyEnd: '2026-06-10' },
    ],
    currentParameters: { efficiency: 78 },
    notes: 'Cần theo dõi sát, có thể cần thay trước hạn',
  },
  {
    id: 'EQ-003', equipmentCode: 'BLO-AR-001', name: 'Máy thổi khí turbo Aerzen B1',
    type: 'blower', location: 'Khu vực bể aeration',
    installedDate: '2022-01-20', expectedLifespanMonths: 96,
    warrantyExpiry: '2027-01-20',
    currentStatus: 'operational',
    lastMaintenanceDate: '2026-03-01', nextMaintenanceDate: '2026-06-01',
    replacementHistory: [],
    currentParameters: { flowRate: 1200, efficiency: 88, operatingHours: 28500 },
    notes: 'Máy chính, luôn có máy dự phòng B2',
  },
  {
    id: 'EQ-004', equipmentCode: 'UV-001', name: 'Hệ thống đèn UV khử trùng',
    type: 'uv_lamp', location: 'Khu vực khử trùng cuối quy trình',
    installedDate: '2023-08-05', expectedLifespanMonths: 18,
    warrantyExpiry: '2025-08-05',
    currentStatus: 'maintenance',
    lastMaintenanceDate: '2026-02-15', nextMaintenanceDate: '2026-05-15',
    replacementHistory: [
      { id: 'RP-003', replacedDate: '2025-08-05', replacedBy: 'Công ty UV Tech', reason: 'mandatory', description: 'Thay toàn bộ 8 bóng UV theo khuyến cáo nhà sản xuất', cost: 48000000, newEquipmentSerial: 'UV-001-B', warrantyEnd: '2027-08-05' },
    ],
    notes: 'Đang chờ thay bóng UV (8 bóng đã hoạt động ~10 tháng)',
  },
  {
    id: 'EQ-005', equipmentCode: 'AER-ML-001', name: 'Máy sục khí mícro bubble',
    type: 'aerator', location: 'Bể aeration A1',
    installedDate: '2021-05-15', expectedLifespanMonths: 72,
    warrantyExpiry: '2026-05-15',
    currentStatus: 'degraded',
    lastMaintenanceDate: '2026-01-10', nextMaintenanceDate: '2026-04-10',
    replacementHistory: [],
    currentParameters: { efficiency: 65, operatingHours: 32000 },
    notes: 'Hiệu suất giảm 15% so với ban đầu. Cần lên kế hoạch thay thế.',
  },
  {
    id: 'EQ-006', equipmentCode: 'SEN-COD-001', name: 'Cảm biến COD online',
    type: 'sensor', location: 'Đầu vào XLNT – QT-NT-002',
    installedDate: '2024-11-01', expectedLifespanMonths: 36,
    warrantyExpiry: '2027-11-01',
    currentStatus: 'operational',
    lastMaintenanceDate: '2026-04-01', nextMaintenanceDate: '2026-07-01',
    replacementHistory: [],
    currentParameters: { efficiency: 95 },
    notes: 'Hoạt động ổn định, kết nối PLC trực tiếp',
  },
  {
    id: 'EQ-007', equipmentCode: 'VAN-BV-001', name: 'Van bi điều khiển tự động',
    type: 'valve', location: 'Đường ống chính – phân phối nước',
    installedDate: '2022-09-20', expectedLifespanMonths: 84,
    warrantyExpiry: '2027-09-20',
    currentStatus: 'operational',
    lastMaintenanceDate: '2026-02-20', nextMaintenanceDate: '2026-08-20',
    replacementHistory: [],
    currentParameters: {},
    notes: 'Van điều khiển chính cho toàn bộ hệ thống',
  },
  {
    id: 'EQ-008', equipmentCode: 'MEM-UF-001', name: 'Màng lọc UF subsystem',
    type: 'membrane', location: 'Khu vực lọc màng',
    installedDate: '2023-11-10', expectedLifespanMonths: 48,
    warrantyExpiry: '2027-11-10',
    currentStatus: 'operational',
    lastMaintenanceDate: '2026-03-15', nextMaintenanceDate: '2026-06-15',
    replacementHistory: [],
    currentParameters: { flowRate: 95, efficiency: 85 },
    notes: 'Backwash tự động 2 lần/ngày',
  },
];

// ═══════════════════════════════════════════════════════════════════════════════
// TASK 4: SEAL MANAGEMENT
// Quản lý Tem niêm phong
// ═══════════════════════════════════════════════════════════════════════════════

export type SealStatus = 'active' | 'opened' | 'broken' | 'expired' | 'void';
export type SealLocation = 'sampling_point' | 'equipment_access' | 'instrument_cabinet' | 'waste_container' | 'chemical_storage';

export interface SealInspection {
  id: string;
  inspectionDate: string;
  inspectedBy: string;
  result: 'intact' | 'tampered' | 'damaged';
  notes?: string;
}

export interface Seal {
  id: string;
  sealNumber: string;
  location: SealLocation;
  locationLabel: string;
  installedDate: string;
  installedBy: string;
  expiryDate?: string;
  status: SealStatus;
  linkedEquipmentId?: string;
  linkedPointId?: string;
  openDate?: string;
  openedBy?: string;
  openReason?: string;
  replacementSealId?: string;
  inspectionHistory: SealInspection[];
  notes?: string;
}

export const SEAL_LOCATION_LABELS: Record<SealLocation, string> = {
  sampling_point: 'Điểm lấy mẫu',
  equipment_access: 'Cửa truy cập thiết bị',
  instrument_cabinet: 'Tủ điều khiển',
  waste_container: 'Bồn chứa chất thải',
  chemical_storage: 'Kho hóa chất',
};
export const SEAL_STATUS_LABELS: Record<SealStatus, string> = {
  active: 'Đã niêm phong',
  opened: 'Đã mở',
  broken: 'Hỏng/Tamper',
  expired: 'Hết hạn',
  void: 'Hủy bỏ',
};
export const SEAL_STATUS_COLORS: Record<SealStatus, string> = {
  active: 'bg-green-100 text-green-700 border-green-300',
  opened: 'bg-gray-100 text-gray-600 border-gray-300',
  broken: 'bg-red-100 text-red-700 border-red-300',
  expired: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  void: 'bg-purple-100 text-purple-700 border-purple-300',
};

export const SEALS: Seal[] = [
  {
    id: 'SEAL-001', sealNumber: 'TM-QTNT-001', location: 'sampling_point',
    locationLabel: 'Cống lấy mẫu đầu ra – QT-NT-001',
    installedDate: '2026-01-15', installedBy: 'Nguyễn Văn Hùng',
    expiryDate: '2027-01-15', status: 'active',
    linkedPointId: 'PT-003',
    inspectionHistory: [
      { id: 'INS-001', inspectionDate: '2026-04-15', inspectedBy: 'Lê Thị Hoa', result: 'intact', notes: 'Niêm phong nguyên vẹn, không có dấu hiệu can thiệp' },
    ],
  },
  {
    id: 'SEAL-002', sealNumber: 'TM-QTKT-001', location: 'sampling_point',
    locationLabel: 'Ống lấy mẫu khí thải – QT-KT-001',
    installedDate: '2026-02-01', installedBy: 'Nguyễn Văn Hùng',
    expiryDate: '2027-02-01', status: 'active',
    linkedPointId: 'PT-001',
    inspectionHistory: [
      { id: 'INS-002', inspectionDate: '2026-04-10', inspectedBy: 'Nguyễn Văn Hùng', result: 'intact' },
    ],
  },
  {
    id: 'SEAL-003', sealNumber: 'TM-TD-B2-001', location: 'equipment_access',
    locationLabel: 'Cửa truy cập máy bơm B2',
    installedDate: '2026-04-24', installedBy: 'Trần Mạnh Cường',
    status: 'active',
    linkedEquipmentId: 'EQ-001',
    inspectionHistory: [],
  },
  {
    id: 'SEAL-004', sealNumber: 'TM-TU-PLC-001', location: 'instrument_cabinet',
    locationLabel: 'Tủ điều khiển PLC trạm XLNT',
    installedDate: '2025-08-20', installedBy: 'Trần Mạnh Cường',
    expiryDate: '2026-08-20', status: 'active',
    linkedEquipmentId: 'EQ-001',
    inspectionHistory: [
      { id: 'INS-003', inspectionDate: '2026-04-22', inspectedBy: 'Trần Mạnh Cường', result: 'intact', notes: 'Kiểm tra sau sự cố bơm B2' },
      { id: 'INS-004', inspectionDate: '2026-01-10', inspectedBy: 'Nguyễn Văn Minh', result: 'intact' },
    ],
  },
  {
    id: 'SEAL-005', sealNumber: 'TM-BC-BUON-001', location: 'waste_container',
    locationLabel: 'Bồn chứa bùn dư',
    installedDate: '2026-03-10', installedBy: 'Phạm Thị Lan',
    expiryDate: '2026-09-10', status: 'opened',
    openDate: '2026-05-18', openedBy: 'Nguyễn Văn Minh', openReason: 'Vệ sinh bồn sau sự cố bùn tràn',
    inspectionHistory: [
      { id: 'INS-005', inspectionDate: '2026-05-18', inspectedBy: 'Nguyễn Văn Minh', result: 'intact', notes: 'Mở để vệ sinh theo quy trình sau sự cố INC-WWTP-001' },
    ],
  },
  {
    id: 'SEAL-006', sealNumber: 'TM-HC-ACID-001', location: 'chemical_storage',
    locationLabel: 'Kho hóa chất – Bình acid HCl',
    installedDate: '2026-01-01', installedBy: 'Trần Thị Mai',
    expiryDate: '2027-01-01', status: 'active',
    inspectionHistory: [
      { id: 'INS-006', inspectionDate: '2026-04-01', inspectedBy: 'Trần Thị Mai', result: 'intact' },
    ],
  },
  {
    id: 'SEAL-007', sealNumber: 'TM-HC-NAOH-001', location: 'chemical_storage',
    locationLabel: 'Kho hóa chất – Bình NaOH',
    installedDate: '2026-01-01', installedBy: 'Trần Thị Mai',
    expiryDate: '2027-01-01', status: 'active',
    inspectionHistory: [
      { id: 'INS-007', inspectionDate: '2026-04-01', inspectedBy: 'Trần Thị Mai', result: 'intact' },
    ],
  },
  {
    id: 'SEAL-008', sealNumber: 'TM-QTNT-002', location: 'sampling_point',
    locationLabel: 'Cống lấy mẫu đầu vào – QT-NT-002',
    installedDate: '2025-06-15', installedBy: 'Lê Thị Hoa',
    expiryDate: '2026-06-15', status: 'expired',
    linkedPointId: 'PT-004',
    replacementSealId: 'SEAL-009',
    inspectionHistory: [
      { id: 'INS-008', inspectionDate: '2026-04-15', inspectedBy: 'Lê Thị Hoa', result: 'intact', notes: 'Hết hạn, cần thay mới' },
    ],
  },
  {
    id: 'SEAL-009', sealNumber: 'TM-QTNT-002-N', location: 'sampling_point',
    locationLabel: 'Cống lấy mẫu đầu vào – QT-NT-002 (thay mới)',
    installedDate: '2026-04-20', installedBy: 'Lê Thị Hoa',
    expiryDate: '2027-04-20', status: 'active',
    linkedPointId: 'PT-004',
    inspectionHistory: [],
  },
  {
    id: 'SEAL-010', sealNumber: 'TM-UV-001', location: 'equipment_access',
    locationLabel: 'Cửa truy cập hệ thống đèn UV',
    installedDate: '2025-08-05', installedBy: 'Trần Mạnh Cường',
    expiryDate: '2026-08-05', status: 'broken',
    linkedEquipmentId: 'EQ-004',
    openDate: '2026-05-10', openedBy: 'Nguyễn Văn Minh', openReason: 'Bảo trì đèn UV',
    inspectionHistory: [
      { id: 'INS-009', inspectionDate: '2026-05-10', inspectedBy: 'Nguyễn Văn Minh', result: 'damaged', notes: 'Mở theo quy trình bảo trì, không có tamper' },
    ],
    notes: 'Đã mở để bảo trì. Cần thay tem mới sau khi hoàn thành bảo trì.',
  },
];

// ─── TASK 5: SMOKE/DUST EMISSION MONITORING ────────────────────────────────────

export type EmissionEventType = 'smoke' | 'dust' | 'fugitive' | 'odor' | 'other';
export type EmissionSeverity = 'low' | 'medium' | 'high' | 'critical';
export type EmissionStatus = 'detected' | 'investigating' | 'resolved' | 'reported';

export interface EmissionAttachment {
  id: string;
  type: 'image' | 'video' | 'document';
  name: string;
  url: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface EmissionEvent {
  id: string;
  eventCode: string;
  detectedAt: string;
  detectedAtTime: string;
  sourceLocation: string;
  emissionType: EmissionEventType;
  severity: EmissionSeverity;
  status: EmissionStatus;
  description: string;
  cause?: string;
  windDirection?: string;
  windSpeed?: string;
  temperature?: string;
  humidity?: string;
  duration: string;
  witnesses?: string[];
  reportedBy: string;
  reportedByDept: string;
  investigatedBy?: string;
  investigatedAt?: string;
  resolvedBy?: string;
  resolvedAt?: string;
  resolutionNotes?: string;
  attachments: EmissionAttachment[];
  correctiveActions?: string[];
  complianceImpact?: 'none' | 'minor' | 'major' | 'critical';
  reportedToAuthority?: string;
  reportedDate?: string;
}

export const EMISSION_EVENTS: EmissionEvent[] = [
  {
    id: 'EE-001', eventCode: 'PTKB-2026-001',
    detectedAt: '2026-05-27', detectedAtTime: '08:15',
    sourceLocation: 'Khu vực đầu cháy máy phát điện - Nhà máy 1',
    emissionType: 'smoke', severity: 'high', status: 'resolved',
    description: 'Khói đen phát ra từ ống thoát khói máy phát điện diesel dự phòng khi đang khởi động.',
    cause: 'Máy phát chạy diesel khi khởi động sau thời gian nghỉ',
    windDirection: 'Bắc', windSpeed: '3.2 m/s', temperature: '31°C', humidity: '78%',
    duration: '25 phút',
    reportedBy: 'Trần Văn Minh', reportedByDept: 'Tổ vận hành',
    investigatedBy: 'Nguyễn Thị Lan', investigatedAt: '2026-05-27',
    resolvedBy: 'Trần Văn Minh', resolvedAt: '2026-05-27',
    resolutionNotes: 'Đã kiểm tra, xác nhận khói là bình thường khi khởi động máy. Không có vấn đề BVMT.',
    attachments: [
      { id: 'ATT-001', type: 'image', name: 'Anh_khoi_01.jpg', url: '/uploads/smoke/EE-001-01.jpg', uploadedAt: '2026-05-27 08:20', uploadedBy: 'Trần Văn Minh' },
      { id: 'ATT-002', type: 'image', name: 'Anh_khoi_02.jpg', url: '/uploads/smoke/EE-001-02.jpg', uploadedAt: '2026-05-27 08:25', uploadedBy: 'Trần Văn Minh' },
    ],
    correctiveActions: ['Kiểm tra hệ thống xả khói', 'Bảo dưỡng máy phát'],
    complianceImpact: 'none',
  },
  {
    id: 'EE-002', eventCode: 'PTKB-2026-002',
    detectedAt: '2026-05-25', detectedAtTime: '14:30',
    sourceLocation: 'Công đoạn nẹp sơn - Phân xưởng B',
    emissionType: 'dust', severity: 'medium', status: 'resolved',
    description: 'Bụi phát tán từ công đoạn nẹp sơn khi hệ thống hút bụi chưa hiệu quả.',
    cause: 'Hệ thống hút bụi bị giảm hiệu suất do bụi tích tụ nhiều',
    windDirection: 'Đông Bắc', windSpeed: '2.1 m/s', temperature: '33°C', humidity: '65%',
    duration: '1 giờ 15 phút',
    reportedBy: 'Lê Thị Hoa', reportedByDept: 'Phòng ATMT',
    investigatedBy: 'Phạm Văn Tuấn', investigatedAt: '2026-05-25',
    resolvedBy: 'Lê Thị Hoa', resolvedAt: '2026-05-25',
    resolutionNotes: 'Đã vệ sinh lọc bụi, tăng công suất hút. Đạt ngưỡng cho phép.',
    attachments: [
      { id: 'ATT-003', type: 'image', name: 'Bui_nep_son_01.jpg', url: '/uploads/dust/EE-002-01.jpg', uploadedAt: '2026-05-25 14:35', uploadedBy: 'Lê Thị Hoa' },
    ],
    correctiveActions: ['Vệ sinh hệ thống hút bụi', 'Tăng tần số bảo dưỡng'],
    complianceImpact: 'minor',
  },
  {
    id: 'EE-003', eventCode: 'PTKB-2026-003',
    detectedAt: '2026-05-20', detectedAtTime: '09:45',
    sourceLocation: 'Khu vực trung chuyển thành phẩm - Kho B',
    emissionType: 'fugitive', severity: 'low', status: 'investigating',
    description: 'Bụi than phẩm phát sinh khi vận chuyển trong kho.',
    windDirection: 'Tây', windSpeed: '1.5 m/s', temperature: '30°C', humidity: '72%',
    duration: '30 phút',
    witnesses: ['Nguyễn Văn A', 'Trần Thị B'],
    reportedBy: 'Hoàng Văn C', reportedByDept: 'Kho vận chuyển',
    attachments: [],
    correctiveActions: [],
    complianceImpact: 'none',
  },
  {
    id: 'EE-004', eventCode: 'PTKB-2026-004',
    detectedAt: '2026-05-15', detectedAtTime: '16:00',
    sourceLocation: 'Ống khói Lò hơi số 2 - Nhà máy 1',
    emissionType: 'smoke', severity: 'medium', status: 'reported',
    description: 'Khói trắng bất thường từ ống khói Lò hơi số 2.',
    windDirection: 'Nam', windSpeed: '4.0 m/s', temperature: '29°C', humidity: '80%',
    duration: '45 phút',
    reportedBy: 'Trần Văn Hùng', reportedByDept: 'Tổ vận hành',
    reportedToAuthority: 'Chi cục MT tỉnh', reportedDate: '2026-05-15',
    attachments: [
      { id: 'ATT-004', type: 'image', name: 'Khoi_lo_hoi_02.jpg', url: '/uploads/smoke/EE-004-01.jpg', uploadedAt: '2026-05-15 16:05', uploadedBy: 'Trần Văn Hùng' },
      { id: 'ATT-005', type: 'video', name: 'Video_khoi_lo2.mp4', url: '/uploads/smoke/EE-004-video.mp4', uploadedAt: '2026-05-15 16:10', uploadedBy: 'Trần Văn Hùng' },
    ],
    correctiveActions: [],
    complianceImpact: 'major',
  },
];
