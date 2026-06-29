// ─── PPE Management Dashboard ─────────────────────────────────────────────────
// Quản lý Trang bị Bảo hộ Lao động (BHLĐ / PPE)

import { useState, useMemo } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  Shield, ShieldAlert, ShieldCheck, PackageOpen,
  AlertTriangle, XCircle, CheckCircle2, Clock, Plus, Search,
  ChevronDown, ChevronUp, Users, Building2, BarChart3,
  RefreshCw, FileText, ArrowRight, ShoppingCart, Boxes,
  TrendingUp, Info, Star, ClipboardCheck, PenLine, RotateCcw,
  Zap, CalendarClock, UserX, Package2, Layers, CalendarDays,
  CheckCheck, TriangleAlert, Warehouse, Wrench, BadgeCheck, ClipboardList,
} from 'lucide-react';
import {
  PPEIssuance, PPEIssuanceItem,
  PPE_CATALOG, PPE_INVENTORY, SAMPLE_ISSUANCES, PPE_MATRIX, PPE_DEPT_COSTS,
  PPE_CATEGORY_LABELS, PPE_CATEGORY_ICONS, PPE_CATEGORY_COLORS,
  ISSUANCE_STATUS_LABELS, ISSUANCE_STATUS_COLORS,
  ITEM_STATUS_LABELS, ITEM_STATUS_COLORS,
  STOCK_STATUS_LABELS, STOCK_STATUS_COLORS,
  PPECategory,
} from './PPETypes';

type DashTab = 'overview' | 'issuance' | 'matrix' | 'inventory' | 'catalog-import' | 'strict-equipment' | 'lifecycle' | 'reports';

const RISK_LEVEL_COLORS = {
  high: 'bg-red-100 text-red-700 border-red-300',
  medium: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  low: 'bg-green-100 text-green-700 border-green-300',
};

function formatVND(amount: number) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(amount);
}

function daysBetween(d1: string, d2: string) {
  return Math.floor((new Date(d2).getTime() - new Date(d1).getTime()) / 86400000);
}
function addMonths(dateStr: string, months: number) {
  const d = new Date(dateStr);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split('T')[0];
}

// ─── Sample: Employees due for periodic issuance ─────────────────────────────
const DUE_FOR_ISSUANCE = [
  {
    empCode: 'NV001', empName: 'Trần Văn B', dept: 'Phân xưởng sản xuất', position: 'Công nhân vận hành máy',
    matrixId: 'MAT-PPE-001',
    dueItems: [
      { ppeId: 'PPE-CAT-005', ppeName: 'Găng tay chống cắt cấp độ 5', category: 'hand' as PPECategory, qty: 2, cycleMonths: 6, lastIssueDate: '2026-01-10', reason: 'due-soon' as const, nextDueDate: '2026-07-10' },
      { ppeId: 'PPE-CAT-010', ppeName: 'Quần áo bảo hộ vải cotton', category: 'body' as PPECategory, qty: 1, cycleMonths: 6, lastIssueDate: '2026-01-10', reason: 'due-soon' as const, nextDueDate: '2026-07-10' },
    ],
  },
  {
    empCode: 'NV004', empName: 'Phạm Thị G', dept: 'Phân xưởng hóa chất', position: 'Công nhân xử lý hóa chất',
    matrixId: 'MAT-PPE-003',
    dueItems: [
      { ppeId: 'PPE-CAT-006', ppeName: 'Găng tay cao su chống hóa chất', category: 'hand' as PPECategory, qty: 2, cycleMonths: 3, lastIssueDate: '2026-01-20', reason: 'expired' as const, nextDueDate: '2026-04-20' },
      { ppeId: 'PPE-CAT-015', ppeName: 'Nút tai chống ồn (disposable)', category: 'hearing' as PPECategory, qty: 10, cycleMonths: 1, lastIssueDate: '2026-01-20', reason: 'expired' as const, nextDueDate: '2026-02-20' },
      { ppeId: 'PPE-CAT-012', ppeName: 'Khẩu trang bụi N95 FFP2', category: 'respiratory' as PPECategory, qty: 10, cycleMonths: 0, lastIssueDate: '2026-01-20', reason: 'expired' as const, nextDueDate: '2026-02-20' },
    ],
  },
  {
    empCode: 'NV006', empName: 'Trần Thị Lan', dept: 'Phân xưởng sản xuất', position: 'Công nhân SX',
    matrixId: 'MAT-PPE-001',
    dueItems: [
      { ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head' as PPECategory, qty: 1, cycleMonths: 36, lastIssueDate: null, reason: 'first-time' as const, nextDueDate: null },
      { ppeId: 'PPE-CAT-002', ppeName: 'Kính bảo hộ trong suốt', category: 'eye-face' as PPECategory, qty: 1, cycleMonths: 12, lastIssueDate: null, reason: 'first-time' as const, nextDueDate: null },
      { ppeId: 'PPE-CAT-005', ppeName: 'Găng tay chống cắt cấp độ 5', category: 'hand' as PPECategory, qty: 2, cycleMonths: 6, lastIssueDate: null, reason: 'first-time' as const, nextDueDate: null },
      { ppeId: 'PPE-CAT-008', ppeName: 'Giày bảo hộ mũi thép S1P', category: 'foot' as PPECategory, qty: 1, cycleMonths: 12, lastIssueDate: null, reason: 'first-time' as const, nextDueDate: null },
      { ppeId: 'PPE-CAT-010', ppeName: 'Quần áo bảo hộ vải cotton', category: 'body' as PPECategory, qty: 1, cycleMonths: 6, lastIssueDate: null, reason: 'first-time' as const, nextDueDate: null },
    ],
  },
  {
    empCode: 'NV008', empName: 'Hoàng Văn Quân', dept: 'Phân xưởng SX B', position: 'Công nhân vận hành',
    matrixId: 'MAT-PPE-001',
    dueItems: [
      { ppeId: 'PPE-CAT-004', ppeName: 'Găng tay vải phủ cao su', category: 'hand' as PPECategory, qty: 3, cycleMonths: 1, lastIssueDate: '2026-03-20', reason: 'expired' as const, nextDueDate: '2026-04-20' },
      { ppeId: 'PPE-CAT-010', ppeName: 'Quần áo bảo hộ vải cotton', category: 'body' as PPECategory, qty: 1, cycleMonths: 6, lastIssueDate: '2025-10-10', reason: 'expired' as const, nextDueDate: '2026-04-10' },
    ],
  },
  {
    empCode: 'NV012', empName: 'Nguyễn Văn Khoa', dept: 'Phòng Kỹ thuật', position: 'Kỹ sư bảo trì',
    matrixId: 'MAT-PPE-005',
    dueItems: [
      { ppeId: 'PPE-CAT-010', ppeName: 'Quần áo bảo hộ vải cotton', category: 'body' as PPECategory, qty: 1, cycleMonths: 6, lastIssueDate: '2026-02-01', reason: 'due-soon' as const, nextDueDate: '2026-08-01' },
    ],
  },
];

// ─── Sample: Resigned employees with PPE to recover ──────────────────────────
interface ResignedEmployeePPE {
  ppeId: string; ppeName: string; category: PPECategory;
  issueDate: string; expiryDate: string; quantity: number; unitCost: number;
  daysUsed: number; lifecycleDays: number; usagePercent: number;
  shouldRecover: boolean;
  recoveryStatus: 'pending' | 'recovered' | 'waived';
  condition?: 'good' | 'worn' | 'damaged';
}
interface ResignedEmployee {
  empCode: string; empName: string; dept: string; position: string;
  resignDate: string; lastWorkingDate: string;
  ppeItems: ResignedEmployeePPE[];
}

const RESIGNED_EMPLOYEES: ResignedEmployee[] = [
  {
    empCode: 'NV011', empName: 'Hoàng Minh Tuấn', dept: 'Phân xưởng sản xuất', position: 'Công nhân vận hành',
    resignDate: '2026-04-15', lastWorkingDate: '2026-04-15',
    ppeItems: [
      {
        ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head',
        issueDate: '2025-06-01', expiryDate: '2028-06-01', quantity: 1, unitCost: 85000,
        daysUsed: daysBetween('2025-06-01', '2026-04-15'), lifecycleDays: 36 * 30, usagePercent: 0,
        shouldRecover: true, recoveryStatus: 'pending',
      },
      {
        ppeId: 'PPE-CAT-005', ppeName: 'Găng tay chống cắt cấp độ 5', category: 'hand',
        issueDate: '2026-01-15', expiryDate: '2026-07-15', quantity: 2, unitCost: 280000,
        daysUsed: daysBetween('2026-01-15', '2026-04-15'), lifecycleDays: 6 * 30, usagePercent: 0,
        shouldRecover: true, recoveryStatus: 'pending',
      },
      {
        ppeId: 'PPE-CAT-008', ppeName: 'Giày bảo hộ mũi thép S1P', category: 'foot',
        issueDate: '2025-06-01', expiryDate: '2026-06-01', quantity: 1, unitCost: 350000,
        daysUsed: daysBetween('2025-06-01', '2026-04-15'), lifecycleDays: 12 * 30, usagePercent: 0,
        shouldRecover: false, recoveryStatus: 'waived',
      },
      {
        ppeId: 'PPE-CAT-014', ppeName: 'Dây an toàn toàn thân', category: 'fall',
        issueDate: '2025-12-01', expiryDate: '2028-12-01', quantity: 1, unitCost: 1800000,
        daysUsed: daysBetween('2025-12-01', '2026-04-15'), lifecycleDays: 36 * 30, usagePercent: 0,
        shouldRecover: true, recoveryStatus: 'pending',
      },
    ].map(item => ({
      ...item,
      usagePercent: Math.round((item.daysUsed / item.lifecycleDays) * 100),
    })),
  },
  {
    empCode: 'NV014', empName: 'Lê Thị Thu', dept: 'Phân xưởng hóa chất', position: 'Công nhân xử lý hóa chất',
    resignDate: '2026-04-20', lastWorkingDate: '2026-04-20',
    ppeItems: [
      {
        ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head',
        issueDate: '2025-10-01', expiryDate: '2028-10-01', quantity: 1, unitCost: 85000,
        daysUsed: daysBetween('2025-10-01', '2026-04-20'), lifecycleDays: 36 * 30, usagePercent: 0,
        shouldRecover: true, recoveryStatus: 'recovered', condition: 'good',
      },
      {
        ppeId: 'PPE-CAT-013', ppeName: 'Mặt nạ phòng hơi độc', category: 'respiratory',
        issueDate: '2025-10-01', expiryDate: '2028-10-01', quantity: 1, unitCost: 1250000,
        daysUsed: daysBetween('2025-10-01', '2026-04-20'), lifecycleDays: 36 * 30, usagePercent: 0,
        shouldRecover: true, recoveryStatus: 'recovered', condition: 'good',
      },
      {
        ppeId: 'PPE-CAT-011', ppeName: 'Áo liền quần chống hóa chất', category: 'body',
        issueDate: '2025-10-01', expiryDate: '2026-10-01', quantity: 1, unitCost: 850000,
        daysUsed: daysBetween('2025-10-01', '2026-04-20'), lifecycleDays: 12 * 30, usagePercent: 0,
        shouldRecover: true, recoveryStatus: 'pending',
      },
      {
        ppeId: 'PPE-CAT-009', ppeName: 'Ủng PVC chống hóa chất', category: 'foot',
        issueDate: '2025-10-01', expiryDate: '2026-10-01', quantity: 1, unitCost: 210000,
        daysUsed: daysBetween('2025-10-01', '2026-04-20'), lifecycleDays: 12 * 30, usagePercent: 0,
        shouldRecover: false, recoveryStatus: 'waived',
      },
    ].map(item => ({
      ...item,
      usagePercent: Math.round((item.daysUsed / item.lifecycleDays) * 100),
    })),
  },
  {
    empCode: 'NV019', empName: 'Bùi Văn Thắng', dept: 'Bộ phận kho vận', position: 'Nhân viên kho',
    resignDate: '2026-04-22', lastWorkingDate: '2026-04-22',
    ppeItems: [
      {
        ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head',
        issueDate: '2025-04-10', expiryDate: '2028-04-10', quantity: 1, unitCost: 85000,
        daysUsed: daysBetween('2025-04-10', '2026-04-22'), lifecycleDays: 36 * 30, usagePercent: 0,
        shouldRecover: true, recoveryStatus: 'pending',
      },
      {
        ppeId: 'PPE-CAT-016', ppeName: 'Áo phản quang cao tầm nhìn', category: 'body',
        issueDate: '2025-04-10', expiryDate: '2026-04-10', quantity: 1, unitCost: 180000,
        daysUsed: daysBetween('2025-04-10', '2026-04-22'), lifecycleDays: 12 * 30, usagePercent: 0,
        shouldRecover: false, recoveryStatus: 'waived',
      },
    ].map(item => ({
      ...item,
      usagePercent: Math.round((item.daysUsed / item.lifecycleDays) * 100),
    })),
  },
];

// ─── Warehouse Import Records ─────────────────────────────────────────────────
interface WarehouseImportItem {
  ppeId: string;
  ppeName: string;
  category: PPECategory;
  unit: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  lotNumber?: string;
}
interface WarehouseImportRecord {
  id: string;
  importCode: string;
  warehouseName: string;
  importDate: string;
  supplierName: string;
  invoiceNumber: string;
  receivedBy: string;
  checkedBy: string;
  items: WarehouseImportItem[];
  totalValue: number;
  notes?: string;
}

const WAREHOUSE_IMPORTS: WarehouseImportRecord[] = [
  {
    id: 'WI-001',
    importCode: 'NK-BHLĐ-2026-04-001',
    warehouseName: 'Kho Vật tư A – Phân xưởng sản xuất',
    importDate: '2026-04-05',
    supplierName: 'Công ty TNHH Bảo hộ An Phát',
    invoiceNumber: 'HĐ-AP-2026-0312',
    receivedBy: 'Nguyễn Văn Kho',
    checkedBy: 'Trần Thị Bảo',
    items: [
      { ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head', unit: 'Cái', quantity: 50, unitPrice: 85000, totalAmount: 4250000, lotNumber: 'LOT-240401' },
      { ppeId: 'PPE-CAT-002', ppeName: 'Kính bảo hộ trong suốt', category: 'eye-face', unit: 'Cái', quantity: 80, unitPrice: 45000, totalAmount: 3600000, lotNumber: 'LOT-240401' },
      { ppeId: 'PPE-CAT-005', ppeName: 'Găng tay chống cắt cấp độ 5', category: 'hand', unit: 'Đôi', quantity: 60, unitPrice: 280000, totalAmount: 16800000, lotNumber: 'LOT-240402' },
      { ppeId: 'PPE-CAT-008', ppeName: 'Giày bảo hộ mũi thép S1P', category: 'foot', unit: 'Đôi', quantity: 30, unitPrice: 350000, totalAmount: 10500000, lotNumber: 'LOT-240403' },
      { ppeId: 'PPE-CAT-010', ppeName: 'Quần áo bảo hộ vải cotton', category: 'body', unit: 'Bộ', quantity: 40, unitPrice: 220000, totalAmount: 8800000, lotNumber: 'LOT-240404' },
    ],
    totalValue: 43950000,
    notes: 'Nhập theo kế hoạch Q2/2026. Hàng đạt chất lượng theo TCVN.',
  },
  {
    id: 'WI-002',
    importCode: 'NK-BHLĐ-2026-04-002',
    warehouseName: 'Kho Vật tư B – Phân xưởng hóa chất',
    importDate: '2026-04-10',
    supplierName: 'Công ty CP An Toàn Việt Nam',
    invoiceNumber: 'HĐ-ATVN-2026-0128',
    receivedBy: 'Lê Văn Kho',
    checkedBy: 'Phạm Thị An',
    items: [
      { ppeId: 'PPE-CAT-006', ppeName: 'Găng tay cao su chống hóa chất', category: 'hand', unit: 'Đôi', quantity: 100, unitPrice: 95000, totalAmount: 9500000, lotNumber: 'LOT-HC-240410' },
      { ppeId: 'PPE-CAT-011', ppeName: 'Áo liền quần chống hóa chất', category: 'body', unit: 'Bộ', quantity: 20, unitPrice: 850000, totalAmount: 17000000, lotNumber: 'LOT-HC-240411' },
      { ppeId: 'PPE-CAT-013', ppeName: 'Mặt nạ phòng hơi độc', category: 'respiratory', unit: 'Cái', quantity: 15, unitPrice: 1250000, totalAmount: 18750000, lotNumber: 'LOT-HC-240412' },
      { ppeId: 'PPE-CAT-012', ppeName: 'Khẩu trang bụi N95 FFP2', category: 'respiratory', unit: 'Hộp', quantity: 50, unitPrice: 285000, totalAmount: 14250000, lotNumber: 'LOT-HC-240413' },
      { ppeId: 'PPE-CAT-009', ppeName: 'Ủng PVC chống hóa chất', category: 'foot', unit: 'Đôi', quantity: 25, unitPrice: 210000, totalAmount: 5250000, lotNumber: 'LOT-HC-240414' },
    ],
    totalValue: 64750000,
    notes: 'Nhập bổ sung cho khu vực hóa chất sau sự cố INC-003. Ưu tiên phân phát ngay.',
  },
  {
    id: 'WI-003',
    importCode: 'NK-BHLĐ-2026-04-003',
    warehouseName: 'Kho Vật tư C – Bộ phận Kho vận',
    importDate: '2026-04-15',
    supplierName: 'Công ty TNHH Bảo hộ An Phát',
    invoiceNumber: 'HĐ-AP-2026-0321',
    receivedBy: 'Hoàng Văn Nhập',
    checkedBy: 'Trần Thị Bảo',
    items: [
      { ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head', unit: 'Cái', quantity: 20, unitPrice: 85000, totalAmount: 1700000, lotNumber: 'LOT-KV-240415' },
      { ppeId: 'PPE-CAT-016', ppeName: 'Áo phản quang cao tầm nhìn', category: 'body', unit: 'Cái', quantity: 30, unitPrice: 180000, totalAmount: 5400000, lotNumber: 'LOT-KV-240416' },
      { ppeId: 'PPE-CAT-008', ppeName: 'Giày bảo hộ mũi thép S1P', category: 'foot', unit: 'Đôi', quantity: 15, unitPrice: 350000, totalAmount: 5250000, lotNumber: 'LOT-KV-240417' },
      { ppeId: 'PPE-CAT-004', ppeName: 'Găng tay vải phủ cao su', category: 'hand', unit: 'Đôi', quantity: 80, unitPrice: 35000, totalAmount: 2800000, lotNumber: 'LOT-KV-240418' },
    ],
    totalValue: 15150000,
    notes: 'Nhập định kỳ tháng 4. Đủ tồn kho đến tháng 7/2026.',
  },
  {
    id: 'WI-004',
    importCode: 'NK-BHLĐ-2026-05-001',
    warehouseName: 'Kho Vật tư A – Phân xưởng sản xuất',
    importDate: '2026-05-03',
    supplierName: 'Công ty TNHH Thiết bị An toàn Đông Nam',
    invoiceNumber: 'HĐ-DNS-2026-0502',
    receivedBy: 'Nguyễn Văn Kho',
    checkedBy: 'Lê Kiểm Soát',
    items: [
      { ppeId: 'PPE-CAT-014', ppeName: 'Dây an toàn toàn thân', category: 'fall', unit: 'Bộ', quantity: 10, unitPrice: 1800000, totalAmount: 18000000, lotNumber: 'LOT-SA-240503' },
      { ppeId: 'PPE-CAT-015', ppeName: 'Nút tai chống ồn (disposable)', category: 'hearing', unit: 'Hộp', quantity: 100, unitPrice: 75000, totalAmount: 7500000, lotNumber: 'LOT-SA-240504' },
      { ppeId: 'PPE-CAT-003', ppeName: 'Kính hàn điện (hàn TIG/MIG)', category: 'eye-face', unit: 'Cái', quantity: 12, unitPrice: 165000, totalAmount: 1980000, lotNumber: 'LOT-SA-240505' },
    ],
    totalValue: 27480000,
    notes: 'Nhập bổ sung theo yêu cầu CAPA-005 (hệ thống an toàn làm việc trên cao).',
  },
];

// ─── Strict Safety Equipment ──────────────────────────────────────────────────
type InspectionResult = 'pass' | 'fail' | 'conditional' | 'pending';
type StrictEquipmentStatus = 'valid' | 'expired' | 'expiring-soon' | 'pending-inspection';

interface StrictEquipmentInspection {
  date: string;
  result: InspectionResult;
  certNumber: string;
  body: string;
  inspector: string;
  validUntil: string;
  notes?: string;
}

interface StrictEquipment {
  id: string;
  code: string;
  name: string;
  equipmentType: string;
  manufacturer: string;
  serialNumber: string;
  yearOfManufacture: string;
  location: string;
  warehouseArea: string;
  department: string;
  regulatoryGroup: string;
  lastInspection: StrictEquipmentInspection | null;
  nextInspectionDue: string;
  inspectionCycleMonths: number;
  status: StrictEquipmentStatus;
  responsiblePerson: string;
  notes?: string;
}

const STRICT_EQUIPMENT: StrictEquipment[] = [
  {
    id: 'SE-001',
    code: 'TB-AT-001',
    name: 'Bình áp lực khí nén – Compressor Tank 500L',
    equipmentType: 'Bình chịu áp lực',
    manufacturer: 'Atlas Copco',
    serialNumber: 'AC-500-2021-0315',
    yearOfManufacture: '2021',
    location: 'Phân xưởng sản xuất A – Khu vực máy nén khí',
    warehouseArea: 'Khu A1',
    department: 'Phân xưởng sản xuất',
    regulatoryGroup: 'Thiết bị chịu áp lực – Thông tư 36/2019/TT-BLĐTBXH',
    lastInspection: {
      date: '2025-06-10',
      result: 'pass',
      certNumber: 'KĐ-BLAP-2025-0145',
      body: 'Trung tâm Kiểm định Máy – Thiết bị TP.HCM',
      inspector: 'KS. Nguyễn Văn Kiểm',
      validUntil: '2026-06-10',
      notes: 'Áp suất thử 1.5 lần áp suất làm việc – đạt tiêu chuẩn.',
    },
    nextInspectionDue: '2026-06-10',
    inspectionCycleMonths: 12,
    status: 'expiring-soon',
    responsiblePerson: 'Nguyễn Văn K – Phòng Kỹ thuật',
    notes: 'Hết hạn trong 13 ngày – cần lên lịch kiểm định ngay.',
  },
  {
    id: 'SE-002',
    code: 'TB-AT-002',
    name: 'Cần trục dầm đơn 5 tấn – EOT Crane',
    equipmentType: 'Thiết bị nâng',
    manufacturer: 'KITO Corporation',
    serialNumber: 'KITO-EOT5T-2020-077',
    yearOfManufacture: '2020',
    location: 'Phân xưởng sản xuất B – Dây chuyền lắp ráp',
    warehouseArea: 'Khu B2',
    department: 'Phân xưởng sản xuất',
    regulatoryGroup: 'Thiết bị nâng – Thông tư 54/2016/TT-BLĐTBXH',
    lastInspection: {
      date: '2026-01-15',
      result: 'pass',
      certNumber: 'KĐ-TBN-2026-0023',
      body: 'Cục An toàn lao động – Bộ LĐTBXH',
      inspector: 'KS. Trần Kiểm Tra',
      validUntil: '2027-01-15',
      notes: 'Tải thử 125% sức nâng định mức – đạt. Toàn bộ cơ cấu an toàn hoạt động bình thường.',
    },
    nextInspectionDue: '2027-01-15',
    inspectionCycleMonths: 24,
    status: 'valid',
    responsiblePerson: 'Lê Văn M – Phòng Kỹ thuật',
  },
  {
    id: 'SE-003',
    code: 'TB-AT-003',
    name: 'Xe nâng điện 3 tấn – Forklift EV',
    equipmentType: 'Xe nâng',
    manufacturer: 'Toyota Material Handling',
    serialNumber: 'TMH-3T-EV-2022-156',
    yearOfManufacture: '2022',
    location: 'Kho nguyên liệu – Khu vực kho vận',
    warehouseArea: 'Kho A-B',
    department: 'Bộ phận kho vận',
    regulatoryGroup: 'Thiết bị nâng – Thông tư 54/2016/TT-BLĐTBXH',
    lastInspection: {
      date: '2025-03-20',
      result: 'pass',
      certNumber: 'KĐ-XN-2025-0089',
      body: 'Trung tâm Kiểm định Máy – Thiết bị TP.HCM',
      inspector: 'KS. Hoàng Minh Kiểm',
      validUntil: '2026-03-20',
      notes: 'Hệ thống phanh, còi, đèn cảnh báo hoạt động đúng tiêu chuẩn.',
    },
    nextInspectionDue: '2026-03-20',
    inspectionCycleMonths: 12,
    status: 'expired',
    responsiblePerson: 'Lê Văn E – Trưởng kho',
    notes: 'Đã hết hạn kiểm định từ 20/03/2026. Tạm dừng vận hành chờ kiểm định lại.',
  },
  {
    id: 'SE-004',
    code: 'TB-AT-004',
    name: 'Hệ thống PCCC – Bình chữa cháy CO2 35kg',
    equipmentType: 'Thiết bị PCCC',
    manufacturer: 'Ansul Vietnam',
    serialNumber: 'ANS-CO2-35-2021-222',
    yearOfManufacture: '2021',
    location: 'Phân xưởng hóa chất – Khu vực bồn chứa',
    warehouseArea: 'Khu HC',
    department: 'Phân xưởng hóa chất',
    regulatoryGroup: 'Phương tiện PCCC – Nghị định 136/2020/NĐ-CP',
    lastInspection: {
      date: '2025-11-05',
      result: 'pass',
      certNumber: 'KĐ-PCCC-2025-0301',
      body: 'Cảnh sát PCCC và CNCH TP.HCM',
      inspector: 'Thượng úy Nguyễn An Toàn',
      validUntil: '2026-11-05',
      notes: 'Áp suất, van xả, vòi phun – đạt tiêu chuẩn TCVN 5738.',
    },
    nextInspectionDue: '2026-11-05',
    inspectionCycleMonths: 12,
    status: 'valid',
    responsiblePerson: 'Hoàng Văn Em – Đội PCCC',
  },
  {
    id: 'SE-005',
    code: 'TB-AT-005',
    name: 'Thiết bị đo nồng độ khí độc – Multi-Gas Detector',
    equipmentType: 'Thiết bị đo kiểm môi trường',
    manufacturer: 'Honeywell Analytics',
    serialNumber: 'HW-MGD4-2023-0041',
    yearOfManufacture: '2023',
    location: 'Phòng HSSE – Thiết bị dùng chung',
    warehouseArea: 'Kho HSSE',
    department: 'Phòng ATMT',
    regulatoryGroup: 'Dụng cụ đo lường – Thông tư 23/2013/TT-BKHCN',
    lastInspection: {
      date: '2026-02-28',
      result: 'pass',
      certNumber: 'HIU-ĐLCL-2026-0045',
      body: 'Chi cục Đo lường chất lượng TP.HCM',
      inspector: 'KTV. Lê Đo Lường',
      validUntil: '2027-02-28',
      notes: 'Hiệu chuẩn O2, CO, H2S, LEL – đạt độ chính xác ≤±2%.',
    },
    nextInspectionDue: '2027-02-28',
    inspectionCycleMonths: 12,
    status: 'valid',
    responsiblePerson: 'Phạm Thị Dung – Phòng ATMT',
  },
  {
    id: 'SE-006',
    code: 'TB-AT-006',
    name: 'Tủ điện phân phối chính MCC Panel 400V',
    equipmentType: 'Thiết bị điện – Tủ phân phối',
    manufacturer: 'Schneider Electric',
    serialNumber: 'SE-MCC400-2019-088',
    yearOfManufacture: '2019',
    location: 'Nhà điều hành – Phòng kỹ thuật điện',
    warehouseArea: 'Khu điều hành',
    department: 'Phòng Kỹ thuật',
    regulatoryGroup: 'Thiết bị điện – QCVN 01:2020/BCT',
    lastInspection: {
      date: '2026-03-10',
      result: 'conditional',
      certNumber: 'KĐ-TĐPP-2026-0012',
      body: 'Công ty kiểm định điện miền Nam',
      inspector: 'KS. Đặng Điện Kỹ',
      validUntil: '2026-09-10',
      notes: 'Cách điện vẫn đạt nhưng cần thay thế CB số 7 và CB số 12 trước tháng 6/2026.',
    },
    nextInspectionDue: '2026-09-10',
    inspectionCycleMonths: 6,
    status: 'valid',
    responsiblePerson: 'Nguyễn Văn K – Phòng Kỹ thuật',
    notes: 'Kết quả kiểm định "có điều kiện" – theo dõi tiến độ thay CB #7 và #12.',
  },
  {
    id: 'SE-007',
    code: 'TB-AT-007',
    name: 'Palang điện 2 tấn – Electric Chain Hoist',
    equipmentType: 'Thiết bị nâng',
    manufacturer: 'CM Lodestar',
    serialNumber: 'CM-2T-CH-2020-311',
    yearOfManufacture: '2020',
    location: 'Phân xưởng gia công – Khu CNC',
    warehouseArea: 'Khu GC',
    department: 'Phân xưởng sản xuất',
    regulatoryGroup: 'Thiết bị nâng – Thông tư 54/2016/TT-BLĐTBXH',
    lastInspection: null,
    nextInspectionDue: '2026-06-15',
    inspectionCycleMonths: 12,
    status: 'pending-inspection',
    responsiblePerson: 'Nguyễn Văn K – Phòng Kỹ thuật',
    notes: 'Chưa có kiểm định lần đầu sau sửa chữa lớn tháng 1/2026. Cần lên lịch ngay.',
  },
];

// ─── Report: Cost timeline & Demand forecast data ────────────────────────────
interface CostDataPoint {
  label: string;
  purchaseCost: number;
  issueCost: number;
  issueQty: number;
  isForecast?: boolean;
}

const MONTHLY_COST_DATA: CostDataPoint[] = [
  { label: 'T11/2025', purchaseCost: 0, issueCost: 8_520_000, issueQty: 42 },
  { label: 'T12/2025', purchaseCost: 25_800_000, issueCost: 12_350_000, issueQty: 68 },
  { label: 'T1/2026', purchaseCost: 43_950_000, issueCost: 18_720_000, issueQty: 95 },
  { label: 'T2/2026', purchaseCost: 0, issueCost: 7_450_000, issueQty: 38 },
  { label: 'T3/2026', purchaseCost: 0, issueCost: 9_680_000, issueQty: 51 },
  { label: 'T4/2026', purchaseCost: 79_900_000, issueCost: 22_450_000, issueQty: 112 },
  { label: 'T5/2026', purchaseCost: 27_480_000, issueCost: 19_200_000, issueQty: 88, isForecast: true },
  { label: 'T6/2026', purchaseCost: 0, issueCost: 21_500_000, issueQty: 95, isForecast: true },
  { label: 'T7/2026', purchaseCost: 55_000_000, issueCost: 23_000_000, issueQty: 105, isForecast: true },
];

const QUARTERLY_COST_DATA: CostDataPoint[] = [
  { label: 'Q3/2025', purchaseCost: 18_500_000, issueCost: 15_200_000, issueQty: 85 },
  { label: 'Q4/2025', purchaseCost: 25_800_000, issueCost: 20_870_000, issueQty: 110 },
  { label: 'Q1/2026', purchaseCost: 43_950_000, issueCost: 36_170_000, issueQty: 184 },
  { label: 'Q2/2026', purchaseCost: 107_380_000, issueCost: 63_150_000, issueQty: 295, isForecast: true },
  { label: 'Q3/2026', purchaseCost: 55_000_000, issueCost: 69_000_000, issueQty: 320, isForecast: true },
  { label: 'Q4/2026', purchaseCost: 80_000_000, issueCost: 72_000_000, issueQty: 340, isForecast: true },
];

const ANNUAL_COST_DATA: CostDataPoint[] = [
  { label: '2023', purchaseCost: 245_000_000, issueCost: 168_000_000, issueQty: 720 },
  { label: '2024', purchaseCost: 285_000_000, issueCost: 198_000_000, issueQty: 850 },
  { label: '2025', purchaseCost: 312_500_000, issueCost: 225_000_000, issueQty: 980 },
  { label: '2026 (DK)', purchaseCost: 385_000_000, issueCost: 275_000_000, issueQty: 1150, isForecast: true },
];

interface PPEForecastItem {
  ppeId: string; ppeName: string; category: PPECategory; unit: string; unitCost: number;
  history6mo: number[];
  currentStock: number;
  avgMonthly: number;
  forecast1mo: number; forecast3mo: number; forecast12mo: number;
  daysOfSupply: number;
  alertLevel: 'critical' | 'warning' | 'ok';
  trend: 'up' | 'down' | 'stable';
}

const PPE_DEMAND_FORECAST: PPEForecastItem[] = [
  { ppeId: 'PPE-CAT-001', ppeName: 'Mũ bảo hộ nhựa ABS', category: 'head', unit: 'cái', unitCost: 85_000, history6mo: [5,8,15,3,5,8], currentStock: 45, avgMonthly: 7.3, forecast1mo: 9, forecast3mo: 28, forecast12mo: 115, daysOfSupply: 185, alertLevel: 'ok', trend: 'stable' },
  { ppeId: 'PPE-CAT-002', ppeName: 'Kính bảo hộ trong suốt', category: 'eye-face', unit: 'cái', unitCost: 45_000, history6mo: [8,10,20,5,8,15], currentStock: 30, avgMonthly: 11, forecast1mo: 13, forecast3mo: 40, forecast12mo: 165, daysOfSupply: 82, alertLevel: 'warning', trend: 'up' },
  { ppeId: 'PPE-CAT-003', ppeName: 'Kính bảo hộ kín chống hóa chất', category: 'eye-face', unit: 'cái', unitCost: 120_000, history6mo: [2,3,4,1,2,4], currentStock: 8, avgMonthly: 2.7, forecast1mo: 4, forecast3mo: 12, forecast12mo: 48, daysOfSupply: 89, alertLevel: 'warning', trend: 'up' },
  { ppeId: 'PPE-CAT-004', ppeName: 'Găng tay vải phủ cao su', category: 'hand', unit: 'đôi', unitCost: 18_000, history6mo: [30,40,60,25,35,50], currentStock: 120, avgMonthly: 40, forecast1mo: 50, forecast3mo: 155, forecast12mo: 620, daysOfSupply: 90, alertLevel: 'warning', trend: 'up' },
  { ppeId: 'PPE-CAT-005', ppeName: 'Găng tay chống cắt cấp 5', category: 'hand', unit: 'đôi', unitCost: 280_000, history6mo: [12,15,20,8,10,15], currentStock: 12, avgMonthly: 13.3, forecast1mo: 16, forecast3mo: 50, forecast12mo: 200, daysOfSupply: 27, alertLevel: 'critical', trend: 'stable' },
  { ppeId: 'PPE-CAT-006', ppeName: 'Găng tay cao su chống hóa chất', category: 'hand', unit: 'đôi', unitCost: 95_000, history6mo: [20,25,35,15,20,40], currentStock: 18, avgMonthly: 25.8, forecast1mo: 32, forecast3mo: 98, forecast12mo: 395, daysOfSupply: 21, alertLevel: 'critical', trend: 'up' },
  { ppeId: 'PPE-CAT-007', ppeName: 'Găng tay cách điện 1000V', category: 'hand', unit: 'đôi', unitCost: 580_000, history6mo: [0,1,1,0,1,0], currentStock: 6, avgMonthly: 0.5, forecast1mo: 1, forecast3mo: 3, forecast12mo: 12, daysOfSupply: 360, alertLevel: 'ok', trend: 'stable' },
  { ppeId: 'PPE-CAT-008', ppeName: 'Giày bảo hộ mũi thép S1P', category: 'foot', unit: 'đôi', unitCost: 350_000, history6mo: [8,10,15,5,7,12], currentStock: 25, avgMonthly: 9.5, forecast1mo: 11, forecast3mo: 35, forecast12mo: 140, daysOfSupply: 79, alertLevel: 'warning', trend: 'stable' },
  { ppeId: 'PPE-CAT-009', ppeName: 'Ủng PVC chống hóa chất', category: 'foot', unit: 'đôi', unitCost: 210_000, history6mo: [3,4,5,2,3,5], currentStock: 3, avgMonthly: 3.7, forecast1mo: 5, forecast3mo: 15, forecast12mo: 58, daysOfSupply: 24, alertLevel: 'critical', trend: 'stable' },
  { ppeId: 'PPE-CAT-010', ppeName: 'Quần áo bảo hộ vải cotton', category: 'body', unit: 'bộ', unitCost: 220_000, history6mo: [8,12,18,6,8,12], currentStock: 40, avgMonthly: 10.7, forecast1mo: 12, forecast3mo: 38, forecast12mo: 155, daysOfSupply: 112, alertLevel: 'ok', trend: 'stable' },
  { ppeId: 'PPE-CAT-011', ppeName: 'Áo liền quần chống hóa chất', category: 'body', unit: 'bộ', unitCost: 850_000, history6mo: [2,3,4,2,2,4], currentStock: 5, avgMonthly: 2.8, forecast1mo: 4, forecast3mo: 11, forecast12mo: 45, daysOfSupply: 53, alertLevel: 'warning', trend: 'stable' },
  { ppeId: 'PPE-CAT-012', ppeName: 'Khẩu trang bụi N95 FFP2', category: 'respiratory', unit: 'cái', unitCost: 28_500, history6mo: [50,60,80,40,50,100], currentStock: 85, avgMonthly: 63.3, forecast1mo: 78, forecast3mo: 240, forecast12mo: 960, daysOfSupply: 40, alertLevel: 'warning', trend: 'up' },
  { ppeId: 'PPE-CAT-013', ppeName: 'Mặt nạ phòng hơi độc', category: 'respiratory', unit: 'cái', unitCost: 1_250_000, history6mo: [1,2,2,1,1,3], currentStock: 4, avgMonthly: 1.7, forecast1mo: 3, forecast3mo: 8, forecast12mo: 30, daysOfSupply: 71, alertLevel: 'warning', trend: 'up' },
  { ppeId: 'PPE-CAT-014', ppeName: 'Dây an toàn toàn thân', category: 'fall', unit: 'bộ', unitCost: 1_800_000, history6mo: [2,2,3,1,2,4], currentStock: 8, avgMonthly: 2.3, forecast1mo: 3, forecast3mo: 9, forecast12mo: 36, daysOfSupply: 104, alertLevel: 'ok', trend: 'up' },
  { ppeId: 'PPE-CAT-015', ppeName: 'Nút tai chống ồn (disposable)', category: 'hearing', unit: 'cái', unitCost: 2_500, history6mo: [100,120,150,80,100,200], currentStock: 200, avgMonthly: 125, forecast1mo: 155, forecast3mo: 470, forecast12mo: 1880, daysOfSupply: 48, alertLevel: 'warning', trend: 'up' },
  { ppeId: 'PPE-CAT-016', ppeName: 'Áo phản quang cao tầm nhìn', category: 'body', unit: 'cái', unitCost: 180_000, history6mo: [4,5,8,3,5,7], currentStock: 22, avgMonthly: 5.3, forecast1mo: 7, forecast3mo: 20, forecast12mo: 80, daysOfSupply: 124, alertLevel: 'ok', trend: 'stable' },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color, urgent }: {
  icon: React.ElementType; label: string; value: string | number; sub?: string; color: string; urgent?: boolean;
}) {
  return (
    <Card className={`p-4 ${urgent ? 'border-red-300' : ''}`}>
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className={`text-2xl leading-tight ${urgent ? 'text-red-600' : 'text-foreground'}`}>{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
        </div>
      </div>
    </Card>
  );
}

// ─── Bulk Issuance Modal ───────────────────────────────────────────────────────
function BulkIssuanceModal({ onClose }: { onClose: () => void }) {
  const [selectedEmps, setSelectedEmps] = useState<Record<string, boolean>>(
    Object.fromEntries(DUE_FOR_ISSUANCE.map((e) => [e.empCode, true]))
  );
  const [confirmed, setConfirmed] = useState(false);

  const toggleEmp = (code: string) =>
    setSelectedEmps((prev) => ({ ...prev, [code]: !prev[code] }));
  const toggleAll = () => {
    const allOn = DUE_FOR_ISSUANCE.every((e) => selectedEmps[e.empCode]);
    setSelectedEmps(Object.fromEntries(DUE_FOR_ISSUANCE.map((e) => [e.empCode, !allOn])));
  };

  const selectedList = DUE_FOR_ISSUANCE.filter((e) => selectedEmps[e.empCode]);
  const totalItems = selectedList.reduce((s, e) => s + e.dueItems.length, 0);
  const totalCost = selectedList.reduce(
    (s, e) =>
      s +
      e.dueItems.reduce((ss, item) => {
        const cat = PPE_CATALOG.find((c) => c.id === item.ppeId);
        return ss + (cat ? cat.unitCost * item.qty : 0);
      }, 0),
    0
  );

  const REASON_LABEL = { expired: '🔴 Đã hết hạn', 'first-time': '🆕 Lần đầu cấp', 'due-soon': '🟡 Sắp đến kỳ' };
  const REASON_COLOR = {
    expired: 'bg-red-100 text-red-700',
    'first-time': 'bg-blue-100 text-blue-700',
    'due-soon': 'bg-yellow-100 text-yellow-700',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <Card className="w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-primary/5">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-primary" />
            <div>
              <h3 className="text-foreground">Cấp phát BHLĐ định kỳ – Hàng loạt</h3>
              <p className="text-xs text-muted-foreground">Hệ thống tự động phát hiện nhân viên đến kỳ cấp phát theo định biên vị trí</p>
            </div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
        </div>

        {!confirmed ? (
          <>
            {/* Info banner */}
            <div className="px-6 pt-4">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700 flex items-start gap-2">
                <Zap className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500" />
                <span>
                  Hệ thống đã đối soát <strong>danh sách nhân viên</strong> với <strong>ma trận định biên BHLĐ theo vị trí</strong> và lịch sử cấp phát để phát hiện {DUE_FOR_ISSUANCE.length} nhân viên cần cấp phát trong kỳ này. Danh sách BHLĐ được điền sẵn từ cấu hình định biên.
                </span>
              </div>
            </div>

            {/* Select all */}
            <div className="px-6 py-3 flex items-center justify-between border-b border-border">
              <button
                onClick={toggleAll}
                className="flex items-center gap-2 text-sm text-foreground hover:text-primary transition-colors"
              >
                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${DUE_FOR_ISSUANCE.every((e) => selectedEmps[e.empCode]) ? 'bg-primary border-primary' : 'border-border'}`}>
                  {DUE_FOR_ISSUANCE.every((e) => selectedEmps[e.empCode]) && <CheckCheck className="w-3 h-3 text-white" />}
                </div>
                Chọn tất cả ({DUE_FOR_ISSUANCE.length} nhân viên)
              </button>
              <span className="text-xs text-muted-foreground">{selectedList.length} đã chọn · {totalItems} phiếu · {formatVND(totalCost)}</span>
            </div>

            {/* Employee list */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {DUE_FOR_ISSUANCE.map((emp) => {
                const checked = selectedEmps[emp.empCode];
                const matrix = PPE_MATRIX.find((m) => m.id === emp.matrixId);
                return (
                  <div
                    key={emp.empCode}
                    className={`rounded-xl border transition-colors ${checked ? 'border-primary bg-primary/3' : 'border-border'}`}
                  >
                    {/* Employee header row */}
                    <div
                      className="flex items-center gap-3 p-3 cursor-pointer"
                      onClick={() => toggleEmp(emp.empCode)}
                    >
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${checked ? 'bg-primary border-primary' : 'border-border'}`}>
                        {checked && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                      </div>
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm flex-shrink-0 ${checked ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                        {emp.empName.charAt(emp.empName.lastIndexOf(' ') + 1)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-foreground">{emp.empName}</span>
                          <span className="font-mono text-xs text-muted-foreground">{emp.empCode}</span>
                          {matrix && (
                            <span className="px-1.5 py-0.5 rounded text-xs bg-muted text-muted-foreground">{matrix.position}</span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{emp.dept}</p>
                      </div>
                      <span className="text-xs text-muted-foreground flex-shrink-0">{emp.dueItems.length} loại BHLĐ</span>
                    </div>

                    {/* PPE items for this employee */}
                    <div className="px-3 pb-3 space-y-1.5">
                      {emp.dueItems.map((item, idx) => {
                        const cat = PPE_CATALOG.find((c) => c.id === item.ppeId);
                        return (
                          <div key={idx} className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs ${checked ? 'bg-background border-border' : 'bg-muted/40 border-transparent'}`}>
                            <span>{PPE_CATEGORY_ICONS[item.category]}</span>
                            <span className="flex-1 text-foreground">{item.ppeName}</span>
                            <span className="text-muted-foreground">SL: {item.qty} {cat?.unit ?? 'cái'}</span>
                            <span className={`px-1.5 py-0.5 rounded ${REASON_COLOR[item.reason]}`}>{REASON_LABEL[item.reason]}</span>
                            {item.lastIssueDate && (
                              <span className="text-muted-foreground">Cấp gần nhất: {item.lastIssueDate}</span>
                            )}
                            {cat && <span className="text-primary">{formatVND(cat.unitCost * item.qty)}</span>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-border flex items-center justify-between bg-muted/10">
              <div className="text-xs text-muted-foreground">
                <span className="text-foreground">{selectedList.length}</span> nhân viên ·
                <span className="text-foreground ml-1">{totalItems}</span> loại BHLĐ ·
                Tổng chi phí: <span className="text-primary">{formatVND(totalCost)}</span>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={onClose}>Hủy</Button>
                <Button
                  onClick={() => setConfirmed(true)}
                  disabled={selectedList.length === 0}
                  className="gap-1"
                >
                  <ArrowRight className="w-4 h-4" /> Xác nhận cấp phát hàng loạt
                </Button>
              </div>
            </div>
          </>
        ) : (
          /* Confirmed state */
          <div className="flex-1 flex flex-col items-center justify-center gap-4 p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCheck className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h4 className="text-foreground mb-1">Đã tạo phiếu cấp phát hàng loạt thành công!</h4>
              <p className="text-sm text-muted-foreground">
                {selectedList.length} phiếu cấp phát đã được tạo cho {totalItems} loại BHLĐ.
                Nhân viên sẽ nhận thông báo để ký xác nhận điện tử.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              {selectedList.map((e) => (
                <span key={e.empCode} className="px-3 py-1.5 rounded-full bg-green-100 text-green-700 text-xs border border-green-200 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> {e.empName}
                </span>
              ))}
            </div>
            <Button onClick={onClose} className="mt-2">Đóng</Button>
          </div>
        )}
      </Card>
    </div>
  );
}

// ─── Recovery Modal ────────────────────────────────────────────────────────────
function RecoveryModal({ employee, onClose }: { employee: ResignedEmployee; onClose: () => void }) {
  const [items, setItems] = useState(employee.ppeItems.map((i) => ({ ...i })));
  const [confirmed, setConfirmed] = useState(false);

  const pending = items.filter((i) => i.shouldRecover && i.recoveryStatus === 'pending');
  const recoverableValue = pending.reduce((s, i) => {
    const usageLeft = Math.max(0, 1 - i.usagePercent / 100);
    return s + i.unitCost * i.quantity * usageLeft;
  }, 0);

  const setCondition = (ppeId: string, cond: 'good' | 'worn' | 'damaged') =>
    setItems((prev) => prev.map((i) => (i.ppeId === ppeId ? { ...i, condition: cond } : i)));
  const setStatus = (ppeId: string, status: 'recovered' | 'waived') =>
    setItems((prev) => prev.map((i) => (i.ppeId === ppeId ? { ...i, recoveryStatus: status } : i)));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center gap-3 bg-red-50">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
            <UserX className="w-5 h-5 text-red-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-foreground">Thu hồi BHLĐ – {employee.empName}</h3>
            <p className="text-xs text-muted-foreground">{employee.empCode} · {employee.dept} · Nghỉ việc: {employee.resignDate}</p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
        </div>

        {!confirmed ? (
          <>
            <div className="px-6 pt-4">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700 flex items-start gap-2">
                <TriangleAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div>
                  Kiểm tra danh sách BHLĐ của nhân viên nghỉ việc. Các trang bị còn trong ngưỡng thu hồi (&lt;50% vòng đời) cần được thu hồi lại.
                  Giá trị thu hồi ước tính: <strong className="text-amber-800">{formatVND(recoverableValue)}</strong>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {items.map((item) => {
                const barColor = item.usagePercent < 30 ? 'bg-green-500' : item.usagePercent < 60 ? 'bg-yellow-400' : item.usagePercent < 85 ? 'bg-orange-400' : 'bg-red-500';
                const residualPct = Math.max(0, 100 - item.usagePercent);
                const residualValue = item.unitCost * item.quantity * (residualPct / 100);

                return (
                  <Card key={item.ppeId} className={`p-4 ${item.shouldRecover && item.recoveryStatus === 'pending' ? 'border-amber-300' : item.recoveryStatus === 'recovered' ? 'border-green-300 bg-green-50/30' : 'border-border opacity-60'}`}>
                    <div className="flex items-start gap-3">
                      <span className="text-2xl flex-shrink-0 mt-0.5">{PPE_CATEGORY_ICONS[item.category]}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1.5">
                          <span className="text-sm text-foreground">{item.ppeName}</span>
                          <span className="text-xs text-muted-foreground">SL: {item.quantity}</span>
                          {!item.shouldRecover && (
                            <span className="px-1.5 py-0.5 rounded text-xs bg-gray-100 text-gray-500">Không thu hồi</span>
                          )}
                          {item.recoveryStatus === 'recovered' && (
                            <span className="px-1.5 py-0.5 rounded text-xs bg-green-100 text-green-700 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Đã thu hồi
                            </span>
                          )}
                        </div>

                        {/* Date info */}
                        <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground mb-2">
                          <div className="flex items-center gap-1">
                            <CalendarDays className="w-3 h-3 text-primary" />
                            <span>Cấp: <span className="text-foreground">{item.issueDate}</span></span>
                          </div>
                          <div className="flex items-center gap-1">
                            <CalendarClock className="w-3 h-3 text-orange-500" />
                            <span>HH: <span className="text-foreground">{item.expiryDate}</span></span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-blue-500" />
                            <span>Đã dùng: <span className="text-foreground">{item.daysUsed} ngày</span></span>
                          </div>
                        </div>

                        {/* Usage bar */}
                        <div className="mb-2">
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="text-muted-foreground">Tỷ lệ sử dụng</span>
                            <span className={`${item.usagePercent < 50 ? 'text-green-600' : item.usagePercent < 80 ? 'text-yellow-600' : 'text-red-600'}`}>
                              {item.usagePercent}% ({item.daysUsed}/{item.lifecycleDays} ngày)
                            </span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-2">
                            <div className={`h-2 rounded-full ${barColor}`} style={{ width: `${Math.min(100, item.usagePercent)}%` }} />
                          </div>
                        </div>

                        {/* Recovery value */}
                        {item.shouldRecover && (
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Giá trị thu hồi ước tính ({residualPct}% còn lại):</span>
                            <span className="text-green-600">{formatVND(residualValue)}</span>
                          </div>
                        )}

                        {/* Actions */}
                        {item.shouldRecover && item.recoveryStatus === 'pending' && (
                          <div className="flex items-center gap-2 mt-3 pt-2 border-t border-border">
                            <span className="text-xs text-muted-foreground">Tình trạng khi thu:</span>
                            {(['good', 'worn', 'damaged'] as const).map((c) => (
                              <button
                                key={c}
                                onClick={() => setCondition(item.ppeId, c)}
                                className={`px-2 py-1 rounded text-xs border transition-colors ${item.condition === c ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/40'}`}
                              >
                                {c === 'good' ? '✅ Tốt' : c === 'worn' ? '🟡 Mòn' : '❌ Hỏng'}
                              </button>
                            ))}
                            <div className="flex gap-1 ml-auto">
                              <Button
                                size="sm"
                                className="h-7 text-xs gap-1"
                                onClick={() => setStatus(item.ppeId, 'recovered')}
                                disabled={!item.condition}
                              >
                                <Package2 className="w-3 h-3" /> Thu hồi
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs gap-1 text-muted-foreground"
                                onClick={() => setStatus(item.ppeId, 'waived')}
                              >
                                Bỏ qua
                              </Button>
                            </div>
                          </div>
                        )}
                        {item.recoveryStatus === 'recovered' && item.condition && (
                          <div className="mt-2 text-xs text-green-600 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            Đã ghi nhận thu hồi · Tình trạng: {item.condition === 'good' ? 'Tốt' : item.condition === 'worn' ? 'Mòn' : 'Hỏng'}
                          </div>
                        )}
                        {!item.shouldRecover && (
                          <p className="text-xs text-muted-foreground mt-1.5">Không thu hồi – sử dụng vượt ngưỡng hoặc đồ tiêu hao</p>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            <div className="px-6 py-4 border-t border-border flex items-center justify-between bg-muted/5">
              <div className="text-xs text-muted-foreground">
                {items.filter((i) => i.recoveryStatus === 'recovered').length}/{items.filter((i) => i.shouldRecover).length} trang bị đã xử lý thu hồi
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={onClose}>Hủy</Button>
                <Button className="gap-1" onClick={() => setConfirmed(true)}>
                  <ClipboardCheck className="w-4 h-4" /> Hoàn tất biên bản thu hồi
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h4 className="text-foreground mb-1">Biên bản thu hồi đã được lưu</h4>
              <p className="text-sm text-muted-foreground">
                {items.filter((i) => i.recoveryStatus === 'recovered').length} trang bị đã được thu hồi từ <strong>{employee.empName}</strong>.
                Tổng giá trị thu hồi: <span className="text-green-600">{formatVND(recoverableValue)}</span>
              </p>
            </div>
            <Button onClick={onClose}>Đóng</Button>
          </div>
        )}
      </Card>
    </div>
  );
}

// ─── New (Single) Issuance Form ────────────────���──────────────────────────────
function NewIssuanceForm({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<'employee' | 'items' | 'confirm'>('employee');
  const [empCode, setEmpCode] = useState('');
  const [empName, setEmpName] = useState('');
  const [dept, setDept] = useState('');
  const [position, setPosition] = useState('');
  const [selectedItems, setSelectedItems] = useState<Record<string, number>>({});
  const [autoFilled, setAutoFilled] = useState(false);

  const EMPLOYEES_QUICK = [
    { code: 'NV006', name: 'Trần Thị Lan', dept: 'Phân xưởng sản xuất', pos: 'Công nhân SX', matrixId: 'MAT-PPE-001' },
    { code: 'NV008', name: 'Hoàng Văn Quân', dept: 'Phân xưởng SX B', pos: 'Công nhân vận hành', matrixId: 'MAT-PPE-001' },
    { code: 'NV010', name: 'Bùi Văn Hải', dept: 'Phân xưởng gia công', pos: 'Vận hành CNC', matrixId: 'MAT-PPE-001' },
    { code: 'NV017', name: 'Bùi Đức Minh', dept: 'Phân xưởng SX A', pos: 'Kỹ thuật viên điện', matrixId: 'MAT-PPE-002' },
    { code: 'NV021', name: 'Nguyễn Hữu Lộc', dept: 'Bộ phận kho vận', pos: 'Lái xe nâng', matrixId: 'MAT-PPE-004' },
  ];

  const autoFillFromMatrix = (matrixId: string) => {
    const matrix = PPE_MATRIX.find((m) => m.id === matrixId);
    if (!matrix) return;
    const items: Record<string, number> = {};
    matrix.requirements.forEach((req) => { if (!req.isOptional) items[req.ppeId] = req.quantity; });
    setSelectedItems(items);
    setAutoFilled(true);
  };

  const totalCost = Object.entries(selectedItems).reduce((sum, [ppeId, qty]) => {
    const item = PPE_CATALOG.find((c) => c.id === ppeId);
    return sum + (item ? item.unitCost * qty : 0);
  }, 0);

  const toggleItem = (ppeId: string) =>
    setSelectedItems((prev) => { const next = { ...prev }; if (next[ppeId]) delete next[ppeId]; else next[ppeId] = 1; return next; });
  const setQty = (ppeId: string, qty: number) => { if (qty < 1) return; setSelectedItems((prev) => ({ ...prev, [ppeId]: qty })); };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-primary/5">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <h3 className="text-foreground">Phiếu Cấp phát BHLĐ mới</h3>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
        </div>
        <div className="px-6 py-3 border-b border-border flex items-center gap-2 text-xs">
          {(['employee', 'items', 'confirm'] as const).map((s, i) => (
            <div key={s} className="flex items-center gap-1.5">
              {i > 0 && <ArrowRight className="w-3 h-3 text-muted-foreground" />}
              <span className={`px-2.5 py-1 rounded-full border ${step === s ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground'}`}>
                {i + 1}. {s === 'employee' ? 'Chọn NV' : s === 'items' ? 'Chọn BHLĐ' : 'Xác nhận'}
              </span>
            </div>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {step === 'employee' && (
            <div className="space-y-4">
              <p className="text-xs text-muted-foreground">Chọn nhân viên – danh sách BHLĐ sẽ được điền tự động theo định biên vị trí:</p>
              <div className="grid grid-cols-1 gap-2">
                {EMPLOYEES_QUICK.map((e) => (
                  <button
                    key={e.code}
                    onClick={() => { setEmpCode(e.code); setEmpName(e.name); setDept(e.dept); setPosition(e.pos); autoFillFromMatrix(e.matrixId); }}
                    className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-colors ${empCode === e.code ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}
                  >
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm flex-shrink-0 ${empCode === e.code ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                      {e.name.charAt(e.name.lastIndexOf(' ') + 1)}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-foreground">{e.name} <span className="text-xs text-muted-foreground">({e.code})</span></p>
                      <p className="text-xs text-muted-foreground">{e.pos} · {e.dept}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {(() => { const m = PPE_MATRIX.find((mx) => mx.id === e.matrixId); return m ? <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">{m.requirements.length} BHLĐ định biên</span> : null; })()}
                      {empCode === e.code && <CheckCircle2 className="w-4 h-4 text-primary" />}
                    </div>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border">
                <div><label className="text-xs text-muted-foreground mb-1 block">Mã NV</label><Input value={empCode} onChange={(e) => setEmpCode(e.target.value)} placeholder="NV..." /></div>
                <div><label className="text-xs text-muted-foreground mb-1 block">Họ tên</label><Input value={empName} onChange={(e) => setEmpName(e.target.value)} placeholder="Tên nhân viên" /></div>
                <div><label className="text-xs text-muted-foreground mb-1 block">Bộ phận</label><Input value={dept} onChange={(e) => setDept(e.target.value)} placeholder="Bộ phận" /></div>
                <div><label className="text-xs text-muted-foreground mb-1 block">Vị trí</label><Input value={position} onChange={(e) => setPosition(e.target.value)} placeholder="Chức danh" /></div>
              </div>
            </div>
          )}
          {step === 'items' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">BHLĐ cấp phát cho <strong>{empName}</strong>:</p>
                {autoFilled && (
                  <span className="px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs flex items-center gap-1">
                    <Zap className="w-3 h-3" /> Đã tự động điền từ định biên
                  </span>
                )}
              </div>
              {(['head', 'eye-face', 'hand', 'foot', 'body', 'respiratory', 'fall', 'hearing'] as const).map((cat) => {
                const items = PPE_CATALOG.filter((c) => c.category === cat);
                if (!items.length) return null;
                return (
                  <div key={cat}>
                    <p className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1">
                      <span>{PPE_CATEGORY_ICONS[cat]}</span> {PPE_CATEGORY_LABELS[cat]}
                    </p>
                    <div className="space-y-1">
                      {items.map((item) => {
                        const selected = !!selectedItems[item.id];
                        const inv = PPE_INVENTORY.find((i) => i.ppeId === item.id);
                        return (
                          <div key={item.id} onClick={() => toggleItem(item.id)}
                            className={`flex items-center gap-3 p-2.5 rounded-lg border cursor-pointer transition-colors ${selected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'}`}
                          >
                            <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${selected ? 'bg-primary border-primary' : 'border-muted-foreground'}`}>
                              {selected && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-foreground">{item.name}</p>
                              <p className="text-xs text-muted-foreground">{formatVND(item.unitCost)}/{item.unit} · {item.lifecycleMonths === 0 ? 'Dùng 1 lần' : `Chu kỳ ${item.lifecycleMonths}T`}</p>
                            </div>
                            {inv && <span className={`text-xs px-1.5 py-0.5 rounded ${STOCK_STATUS_COLORS[inv.stockStatus]}`}>Tồn: {inv.currentStock}</span>}
                            {selected && (
                              <div className="flex items-center gap-1 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                                <button onClick={() => setQty(item.id, (selectedItems[item.id] || 1) - 1)} className="w-6 h-6 rounded border border-border text-xs flex items-center justify-center hover:bg-muted">−</button>
                                <span className="w-8 text-center text-xs">{selectedItems[item.id]}</span>
                                <button onClick={() => setQty(item.id, (selectedItems[item.id] || 1) + 1)} className="w-6 h-6 rounded border border-border text-xs flex items-center justify-center hover:bg-muted">+</button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {step === 'confirm' && (
            <div className="space-y-4">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700 flex items-start gap-2">
                <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>Nhân viên sẽ nhận thông báo để ký xác nhận điện tử từ điện thoại.</span>
              </div>
              <div className="p-3 bg-muted/20 rounded-lg space-y-1 text-sm">
                <p><span className="text-muted-foreground">Nhân viên:</span> <strong>{empName}</strong> ({empCode})</p>
                <p><span className="text-muted-foreground">Bộ phận:</span> {dept}</p>
                <p><span className="text-muted-foreground">Vị trí:</span> {position}</p>
                <p><span className="text-muted-foreground">Ngày cấp:</span> <strong>2026-04-24</strong></p>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Danh sách trang bị:</p>
                {Object.entries(selectedItems).map(([ppeId, qty]) => {
                  const item = PPE_CATALOG.find((c) => c.id === ppeId);
                  if (!item) return null;
                  const expiry = item.lifecycleMonths > 0 ? addMonths('2026-04-24', item.lifecycleMonths) : 'Dùng 1 lần';
                  return (
                    <div key={ppeId} className="flex items-center gap-2 p-2.5 rounded-lg border border-border text-xs">
                      <span>{PPE_CATEGORY_ICONS[item.category]}</span>
                      <div className="flex-1">
                        <p className="text-foreground">{item.name}</p>
                        <p className="text-muted-foreground">Ngày cấp: 2026-04-24 · HH: {expiry}</p>
                      </div>
                      <span className="text-muted-foreground">SL: {qty} {item.unit}</span>
                      <span className="text-primary">{formatVND(item.unitCost * qty)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/20">
                <span className="text-sm">Tổng chi phí:</span>
                <span className="text-primary">{formatVND(totalCost)}</span>
              </div>
            </div>
          )}
        </div>
        <div className="px-6 py-4 border-t border-border flex items-center justify-between">
          <Button variant="outline" onClick={step === 'employee' ? onClose : () => setStep(step === 'confirm' ? 'items' : 'employee')} className="gap-1">
            {step === 'employee' ? 'Hủy' : <><RotateCcw className="w-3.5 h-3.5" /> Quay lại</>}
          </Button>
          <Button
            onClick={() => { if (step === 'employee') setStep('items'); else if (step === 'items') setStep('confirm'); else onClose(); }}
            disabled={step === 'employee' && !empCode}
            className="gap-1"
          >
            {step === 'confirm' ? <><ClipboardCheck className="w-4 h-4" /> Xác nhận & Lưu phiếu</> : <>Tiếp theo <ArrowRight className="w-3.5 h-3.5" /></>}
          </Button>
        </div>
      </Card>
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export function PPEDashboard() {
  const [activeTab, setActiveTab] = useState<DashTab>('overview');
  const [showNewIssuance, setShowNewIssuance] = useState(false);
  const [showBulkIssuance, setShowBulkIssuance] = useState(false);
  const [recoveryEmployee, setRecoveryEmployee] = useState<ResignedEmployee | null>(null);
  const [expandedIssuance, setExpandedIssuance] = useState<string | null>(null);
  const [expandedMatrix, setExpandedMatrix] = useState<string | null>(null);
  const [searchIssuance, setSearchIssuance] = useState('');
  const [statusFilterIssuance, setStatusFilterIssuance] = useState('');
  const [searchInventory, setSearchInventory] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [lifecycleView, setLifecycleView] = useState<'active' | 'resigned'>('active');
  const [expandedImport, setExpandedImport] = useState<string | null>(null);
  const [reportSubTab, setReportSubTab] = useState<'summary' | 'forecast' | 'stock-alert' | 'cost-analysis'>('summary');
  const [forecastPeriod, setForecastPeriod] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');
  const [costPeriod, setCostPeriod] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');

  const TABS: { key: DashTab; label: string; icon: React.ElementType }[] = [
    { key: 'overview', label: 'Tổng quan', icon: BarChart3 },
    { key: 'issuance', label: 'Cấp phát BHLĐ', icon: Shield },
    { key: 'matrix', label: 'Định biên BHLĐ', icon: FileText },
    { key: 'inventory', label: 'Tồn kho', icon: Boxes },
    { key: 'catalog-import', label: 'Nhập kho BHLĐ', icon: Warehouse },
    { key: 'strict-equipment', label: 'TB An toàn nghiêm ngặt', icon: Wrench },
    { key: 'lifecycle', label: 'Vòng đời & Cảnh báo', icon: ShieldAlert },
    { key: 'reports', label: 'Báo cáo & Chi phí', icon: TrendingUp },
  ];

  const allItems = useMemo(() => SAMPLE_ISSUANCES.flatMap((iss) => iss.items), []);
  const expiredItems = allItems.filter((i) => i.status === 'expired');
  const expiringSoonItems = allItems.filter((i) => i.status === 'expiring-soon');
  const lowStockItems = PPE_INVENTORY.filter((i) => i.stockStatus === 'low' || i.stockStatus === 'critical' || i.stockStatus === 'out');
  const pendingSignCount = SAMPLE_ISSUANCES.filter((i) => i.status === 'pending-sign').length;
  const totalCostAllTime = SAMPLE_ISSUANCES.reduce((s, i) => s + i.totalCost, 0);
  const pendingRecovery = RESIGNED_EMPLOYEES.flatMap((e) => e.ppeItems.filter((i) => i.shouldRecover && i.recoveryStatus === 'pending')).length;

  const lifecycleAlerts = useMemo(() => {
    const alerts: Array<{ issuance: PPEIssuance; item: PPEIssuanceItem; urgency: 'expired' | 'expiring' }> = [];
    SAMPLE_ISSUANCES.forEach((iss) => {
      iss.items.forEach((item) => {
        if (item.status === 'expired') alerts.push({ issuance: iss, item, urgency: 'expired' });
        else if (item.status === 'expiring-soon') alerts.push({ issuance: iss, item, urgency: 'expiring' });
      });
    });
    return alerts.sort((a, b) => (a.urgency === 'expired' ? -1 : 1));
  }, [allItems]);

  const filteredIssuances = useMemo(() => {
    return SAMPLE_ISSUANCES.filter((iss) => {
      if (searchIssuance) {
        const q = searchIssuance.toLowerCase();
        if (!iss.employeeName.toLowerCase().includes(q) && !iss.employeeCode.toLowerCase().includes(q) && !iss.issuanceCode.toLowerCase().includes(q)) return false;
      }
      if (statusFilterIssuance && iss.status !== statusFilterIssuance) return false;
      return true;
    });
  }, [searchIssuance, statusFilterIssuance]);

  const filteredInventory = useMemo(() => {
    return PPE_INVENTORY.filter((inv) => {
      const item = PPE_CATALOG.find((c) => c.id === inv.ppeId);
      if (!item) return false;
      if (searchInventory && !item.name.toLowerCase().includes(searchInventory.toLowerCase())) return false;
      if (stockFilter && inv.stockStatus !== stockFilter) return false;
      return true;
    });
  }, [searchInventory, stockFilter]);

  return (
    <div className="space-y-5">
      {showNewIssuance && <NewIssuanceForm onClose={() => setShowNewIssuance(false)} />}
      {showBulkIssuance && <BulkIssuanceModal onClose={() => setShowBulkIssuance(false)} />}
      {recoveryEmployee && <RecoveryModal employee={recoveryEmployee} onClose={() => setRecoveryEmployee(null)} />}

      {/* ── Tabs ── */}
      <div className="border-b border-border">
        <div className="flex gap-0.5 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-3 text-sm border-b-2 flex-shrink-0 transition-colors ${activeTab === tab.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {tab.key === 'issuance' && (pendingSignCount > 0 || DUE_FOR_ISSUANCE.length > 0) && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs bg-blue-100 text-blue-700">{DUE_FOR_ISSUANCE.length} định kỳ</span>
              )}
              {tab.key === 'lifecycle' && (expiredItems.length + expiringSoonItems.length + pendingRecovery) > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs bg-red-100 text-red-700">{expiredItems.length + expiringSoonItems.length + pendingRecovery}</span>
              )}
              {tab.key === 'inventory' && lowStockItems.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs bg-orange-100 text-orange-700">{lowStockItems.length}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ══ TỔNG QUAN ══ */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard icon={Users} label="NV đang dùng BHLĐ" value={SAMPLE_ISSUANCES.filter(i => i.status === 'active').length} sub={`${SAMPLE_ISSUANCES.length} phiếu tổng cộng`} color="bg-primary/10 text-primary" />
            <StatCard icon={ShieldAlert} label="Cảnh báo hết hạn" value={expiredItems.length + expiringSoonItems.length} sub={`${expiredItems.length} hết hạn · ${expiringSoonItems.length} sắp hết`} color="bg-red-100 text-red-600" urgent={expiredItems.length > 0} />
            <StatCard icon={PackageOpen} label="Tồn kho cần nhập" value={lowStockItems.length} sub={`${lowStockItems.filter(i => i.stockStatus === 'critical').length} mức nguy hiểm`} color="bg-orange-100 text-orange-600" urgent={lowStockItems.filter(i => i.stockStatus === 'critical').length > 0} />
            <StatCard icon={CalendarClock} label="NV đến kỳ cấp phát" value={DUE_FOR_ISSUANCE.length} sub={`${DUE_FOR_ISSUANCE.reduce((s, e) => s + e.dueItems.length, 0)} loại BHLĐ cần cấp`} color="bg-blue-100 text-blue-600" />
          </div>

          {/* Due for issuance alert */}
          {DUE_FOR_ISSUANCE.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <CalendarClock className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-blue-800 mb-2">
                    <strong>{DUE_FOR_ISSUANCE.length} nhân viên đến kỳ cấp phát BHLĐ định kỳ</strong>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {DUE_FOR_ISSUANCE.map((e) => (
                      <span key={e.empCode} className="px-2 py-1 rounded-full bg-blue-100 text-blue-700 border border-blue-200 text-xs">
                        {e.empName} · {e.dueItems.length} loại
                      </span>
                    ))}
                  </div>
                </div>
                <Button size="sm" className="flex-shrink-0 gap-1 h-8 text-xs" onClick={() => setShowBulkIssuance(true)}>
                  <Layers className="w-3.5 h-3.5" /> Cấp phát hàng loạt
                </Button>
              </div>
            </div>
          )}

          {/* Resigned + recovery alert */}
          {pendingRecovery > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <UserX className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-amber-800 mb-1">
                    <strong>{pendingRecovery} trang bị BHLĐ cần thu hồi</strong> từ {RESIGNED_EMPLOYEES.filter(e => e.ppeItems.some(i => i.shouldRecover && i.recoveryStatus === 'pending')).length} nhân viên đã nghỉ việc
                  </p>
                  <p className="text-xs text-amber-700">Thời gian sử dụng chưa vượt ngưỡng – có thể thu hồi tái sử dụng</p>
                </div>
                <Button size="sm" variant="outline" className="flex-shrink-0 gap-1 h-8 text-xs border-amber-300 text-amber-700 hover:bg-amber-50" onClick={() => { setActiveTab('lifecycle'); setLifecycleView('resigned'); }}>
                  <UserX className="w-3.5 h-3.5" /> Xử lý thu hồi
                </Button>
              </div>
            </div>
          )}

          {/* Alert banner: expired */}
          {expiredItems.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-red-800 mb-2">
                    <strong>Cần thay thế ngay:</strong> {expiredItems.length} trang bị đã hết hạn · {pendingSignCount} phiếu chưa được ký nhận
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {lifecycleAlerts.slice(0, 3).map((a, i) => (
                      <span key={i} className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border ${a.urgency === 'expired' ? 'bg-red-100 text-red-700 border-red-300' : 'bg-yellow-100 text-yellow-700 border-yellow-300'}`}>
                        {a.urgency === 'expired' ? <XCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        {a.issuance.employeeName} · {a.item.ppeName}
                      </span>
                    ))}
                  </div>
                </div>
                <Button size="sm" variant="outline" className="flex-shrink-0 gap-1 border-red-300 text-red-600 h-8 text-xs" onClick={() => setActiveTab('lifecycle')}>
                  <ShieldAlert className="w-3.5 h-3.5" /> Xem cảnh báo
                </Button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card className="p-5">
              <h4 className="text-foreground mb-4 flex items-center gap-2"><Shield className="w-4 h-4 text-primary" /> Phiếu cấp phát gần đây</h4>
              <div className="space-y-2">
                {SAMPLE_ISSUANCES.slice(0, 5).map((iss) => (
                  <div key={iss.id} className="flex items-center gap-3 p-2.5 rounded-lg border border-border hover:bg-muted/20 transition-colors">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0 ${iss.status === 'pending-sign' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                      {iss.employeeName.charAt(iss.employeeName.lastIndexOf(' ') + 1)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground truncate">{iss.employeeName} <span className="text-xs text-muted-foreground">({iss.employeeCode})</span></p>
                      <p className="text-xs text-muted-foreground">{iss.issuanceDate} · {iss.items.length} loại BHLĐ</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`px-2 py-0.5 rounded text-xs ${ISSUANCE_STATUS_COLORS[iss.status]}`}>{ISSUANCE_STATUS_LABELS[iss.status]}</span>
                      <span className="text-xs text-primary">{formatVND(iss.totalCost)}</span>
                    </div>
                  </div>
                ))}
              </div>
              <Button variant="outline" size="sm" className="mt-3 w-full text-xs" onClick={() => setActiveTab('issuance')}>Xem tất cả phiếu →</Button>
            </Card>

            <Card className="p-5">
              <h4 className="text-foreground mb-4 flex items-center gap-2"><ShoppingCart className="w-4 h-4 text-orange-500" /> Tồn kho cần nhập bổ sung</h4>
              <div className="space-y-2">
                {lowStockItems.map((inv) => {
                  const item = PPE_CATALOG.find((c) => c.id === inv.ppeId)!;
                  const pct = Math.round((inv.currentStock / inv.maxStock) * 100);
                  return (
                    <div key={inv.ppeId} className="p-2.5 rounded-lg border border-border">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-1.5"><span>{PPE_CATEGORY_ICONS[item.category]}</span><span className="text-xs text-foreground">{item.name}</span></div>
                        <span className={`px-2 py-0.5 rounded text-xs ${STOCK_STATUS_COLORS[inv.stockStatus]}`}>{STOCK_STATUS_LABELS[inv.stockStatus]}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                          <div className={`h-1.5 rounded-full ${inv.stockStatus === 'critical' ? 'bg-red-500' : 'bg-yellow-400'}`} style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-muted-foreground">{inv.currentStock}/{inv.maxStock}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <Button variant="outline" size="sm" className="mt-3 w-full text-xs" onClick={() => setActiveTab('inventory')}>Xem toàn bộ tồn kho →</Button>
            </Card>
          </div>

          <Card className="p-5">
            <h4 className="text-foreground mb-4 flex items-center gap-2"><Building2 className="w-4 h-4 text-primary" /> Chi phí BHLĐ theo bộ phận (2026)</h4>
            <div className="space-y-2">
              {PPE_DEPT_COSTS.map((d) => {
                const maxCost = Math.max(...PPE_DEPT_COSTS.map((x) => x.total));
                const pct = Math.round((d.total / maxCost) * 100);
                return (
                  <div key={d.dept} className="flex items-center gap-3">
                    <span className="text-xs text-foreground w-44 flex-shrink-0 truncate">{d.dept}</span>
                    <div className="flex-1 bg-gray-100 rounded-full h-2"><div className="bg-primary h-2 rounded-full" style={{ width: `${pct}%` }} /></div>
                    <span className="text-xs text-primary w-24 text-right flex-shrink-0">{formatVND(d.total)}</span>
                    <span className="text-xs text-muted-foreground w-14 text-right flex-shrink-0">{d.employees} NV</span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* ══ CẤP PHÁT BHLĐ ══ */}
      {activeTab === 'issuance' && (
        <div className="space-y-4">
          {/* Bulk issuance banner */}
          {DUE_FOR_ISSUANCE.length > 0 && (
            <div className="p-4 rounded-xl border-2 border-primary/30 bg-primary/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Layers className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-foreground">
                    <strong>{DUE_FOR_ISSUANCE.length} nhân viên</strong> đến kỳ cấp phát BHLĐ định kỳ (hệ thống tự phát hiện từ ma trận định biên & lịch sử cấp phát)
                  </p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {DUE_FOR_ISSUANCE.map((e) => {
                      const expColor = e.dueItems.some(d => d.reason === 'expired') ? 'bg-red-100 text-red-700' : e.dueItems.some(d => d.reason === 'first-time') ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700';
                      return (
                        <span key={e.empCode} className={`text-xs px-2 py-0.5 rounded ${expColor}`}>
                          {e.empName} ({e.dueItems.length} loại)
                        </span>
                      );
                    })}
                  </div>
                </div>
                <Button className="flex-shrink-0 gap-1" onClick={() => setShowBulkIssuance(true)}>
                  <CheckCheck className="w-4 h-4" /> Cấp phát tất cả định kỳ
                </Button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 min-w-44">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm nhân viên, mã phiếu..." className="pl-9" value={searchIssuance} onChange={(e) => setSearchIssuance(e.target.value)} />
            </div>
            <select value={statusFilterIssuance} onChange={(e) => setStatusFilterIssuance(e.target.value)}
              className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary">
              <option value="">Tất cả trạng thái</option>
              <option value="pending-sign">⏳ Chờ ký nhận</option>
              <option value="active">✅ Đang sử dụng</option>
              <option value="returned">↩️ Đã thu hồi</option>
              <option value="lost">❌ Thất lạc</option>
            </select>
            {(searchIssuance || statusFilterIssuance) && (
              <Button variant="outline" size="sm" onClick={() => { setSearchIssuance(''); setStatusFilterIssuance(''); }} className="gap-1 h-9 text-xs">
                <RefreshCw className="w-3 h-3" /> Xóa lọc
              </Button>
            )}
            <Button variant="outline" className="gap-1" onClick={() => setShowNewIssuance(true)}>
              <Plus className="w-4 h-4" /> Cấp phát 1 NV
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">{filteredIssuances.length} phiếu cấp phát</p>

          <div className="space-y-3">
            {filteredIssuances.map((iss) => {
              const isExpanded = expandedIssuance === iss.id;
              const hasAlert = iss.items.some((i) => i.status === 'expired' || i.status === 'expiring-soon');
              return (
                <Card key={iss.id} className={`overflow-hidden ${hasAlert ? 'border-yellow-300' : ''}`}>
                  <div className="p-4 cursor-pointer hover:bg-muted/20 transition-colors" onClick={() => setExpandedIssuance(isExpanded ? null : iss.id)}>
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm flex-shrink-0 ${iss.status === 'pending-sign' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                        {iss.employeeName.charAt(iss.employeeName.lastIndexOf(' ') + 1)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-0.5">
                          <span className="text-sm text-foreground">{iss.employeeName}</span>
                          <span className="font-mono text-xs text-muted-foreground">{iss.employeeCode}</span>
                          <span className={`px-2 py-0.5 rounded text-xs ${ISSUANCE_STATUS_COLORS[iss.status]}`}>{ISSUANCE_STATUS_LABELS[iss.status]}</span>
                          {hasAlert && (
                            <span className="px-2 py-0.5 rounded text-xs bg-yellow-100 text-yellow-700 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" /> Có BHLĐ cần thay thế
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{iss.department} · {iss.position}</p>
                        <div className="flex flex-wrap gap-3 mt-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><FileText className="w-3 h-3" />{iss.issuanceCode}</span>
                          <span className="flex items-center gap-1"><CalendarDays className="w-3 h-3 text-primary" />Ngày cấp: <strong className="text-foreground">{iss.issuanceDate}</strong></span>
                          <span>{iss.items.length} loại BHLĐ</span>
                          <span className="text-primary">{formatVND(iss.totalCost)}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <div className="flex gap-0.5">
                          {iss.items.map((item, i) => (
                            <span key={i} className={`w-2.5 h-2.5 rounded-full ${item.status === 'expired' ? 'bg-red-500' : item.status === 'expiring-soon' ? 'bg-yellow-400' : 'bg-green-500'}`} title={`${item.ppeName}: ${ITEM_STATUS_LABELS[item.status]}`} />
                          ))}
                        </div>
                        {iss.status === 'pending-sign' && (
                          <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-yellow-300 text-yellow-700 hover:bg-yellow-50" onClick={(e) => e.stopPropagation()}>
                            <PenLine className="w-3 h-3" /> Ký nhận
                          </Button>
                        )}
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                      </div>
                    </div>
                  </div>
                  {isExpanded && (
                    <div className="border-t border-border">
                      <div className="p-4 bg-muted/5 space-y-2">
                        <p className="text-xs text-muted-foreground mb-2">Chi tiết trang bị đã cấp phát:</p>
                        {iss.items.map((item, idx) => (
                          <div key={idx} className={`flex items-center gap-3 p-2.5 rounded-lg border text-xs ${item.status === 'expired' ? 'bg-red-50/50 border-red-200' : item.status === 'expiring-soon' ? 'bg-yellow-50/50 border-yellow-200' : 'bg-green-50/30 border-green-200'}`}>
                            <span className="text-base flex-shrink-0">{PPE_CATEGORY_ICONS[item.category]}</span>
                            <div className="flex-1 min-w-0">
                              <p className="text-foreground">{item.ppeName}</p>
                              <div className="flex gap-2 text-muted-foreground mt-0.5">
                                <span className="flex items-center gap-0.5"><CalendarDays className="w-3 h-3 text-primary" />Cấp: <strong className="text-foreground">{item.issueDate}</strong></span>
                                <span>·</span>
                                <span className="flex items-center gap-0.5"><CalendarClock className="w-3 h-3 text-orange-400" />HH: {item.expiryDate}</span>
                                <span>· SL: {item.quantity}</span>
                              </div>
                              {item.notes && <p className="text-red-600 mt-0.5">{item.notes}</p>}
                            </div>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${ITEM_STATUS_COLORS[item.status]}`}>
                              {item.status === 'expired' && <XCircle className="w-3 h-3" />}
                              {item.status === 'expiring-soon' && <Clock className="w-3 h-3" />}
                              {item.status === 'in-use' && <CheckCircle2 className="w-3 h-3" />}
                              {ITEM_STATUS_LABELS[item.status]}
                            </span>
                            <span className="text-primary flex-shrink-0">{formatVND(item.unitCost * item.quantity)}</span>
                          </div>
                        ))}
                        <div className="flex items-center justify-between pt-2 border-t border-border text-xs text-muted-foreground">
                          <span>Cấp bởi: {iss.issuedBy}</span>
                          {iss.signedByEmployee
                            ? <span className="flex items-center gap-1 text-green-600"><CheckCircle2 className="w-3 h-3" />Đã ký nhận ({iss.signedDate})</span>
                            : <span className="flex items-center gap-1 text-yellow-600"><Clock className="w-3 h-3" />Chờ ký xác nhận</span>}
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ══ ĐỊNH BIÊN BHLĐ ══ */}
      {activeTab === 'matrix' && (
        <div className="space-y-4">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700 flex items-start gap-2">
            <Zap className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500" />
            <div>
              <strong>Ma trận Định biên BHLĐ:</strong> Thiết lập định biên PPE theo <em>Vị trí</em> và <em>Khu vực làm việc</em>. Liên kết với HIRA để tự động bổ sung BHLĐ phù hợp theo mức độ rủi ro. Khi chọn nhân viên để cấp phát, danh sách BHLĐ sẽ được điền tự động từ bảng này.
            </div>
          </div>
          <div className="space-y-3">
            {PPE_MATRIX.map((row) => {
              const isExpanded = expandedMatrix === row.id;
              return (
                <Card key={row.id} className="overflow-hidden">
                  <div className="p-4 cursor-pointer hover:bg-muted/20 transition-colors" onClick={() => setExpandedMatrix(isExpanded ? null : row.id)}>
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${row.riskLevel === 'high' ? 'bg-red-100' : row.riskLevel === 'medium' ? 'bg-yellow-100' : 'bg-green-100'}`}>
                        <Shield className={`w-5 h-5 ${row.riskLevel === 'high' ? 'text-red-600' : row.riskLevel === 'medium' ? 'text-yellow-600' : 'text-green-600'}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-0.5">
                          <span className="text-sm text-foreground">{row.position}</span>
                          <span className={`px-2 py-0.5 rounded border text-xs ${RISK_LEVEL_COLORS[row.riskLevel]}`}>
                            {row.riskLevel === 'high' ? '🔴 Rủi ro cao' : row.riskLevel === 'medium' ? '🟡 Trung bình' : '🟢 Thấp'}
                          </span>
                          {row.linkedRiskIds.map((rid) => (
                            <span key={rid} className="px-2 py-0.5 rounded text-xs bg-orange-100 text-orange-600 border border-orange-200 flex items-center gap-0.5">
                              <ShieldAlert className="w-2.5 h-2.5" />{rid}
                            </span>
                          ))}
                        </div>
                        <p className="text-xs text-muted-foreground">{row.department} · {row.workArea}</p>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <div className="flex gap-1">{row.requirements.map((req, i) => (<span key={i} title={`${PPE_CATEGORY_LABELS[req.category]}: ${req.ppeName}`} className="text-base">{PPE_CATEGORY_ICONS[req.category]}</span>))}</div>
                        <span className="text-xs text-muted-foreground">{row.requirements.length} loại</span>
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                      </div>
                    </div>
                  </div>
                  {isExpanded && (
                    <div className="border-t border-border p-4 bg-muted/5 space-y-3">
                      <p className="text-xs text-muted-foreground">Định biên BHLĐ bắt buộc theo vị trí <strong>{row.position}</strong>:</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {row.requirements.map((req, idx) => (
                          <div key={idx} className={`flex items-start gap-2 p-2.5 rounded-lg border text-xs ${req.isOptional ? 'border-dashed border-gray-300 bg-gray-50' : 'border-border bg-background'}`}>
                            <span className="text-base flex-shrink-0">{PPE_CATEGORY_ICONS[req.category]}</span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1 flex-wrap mb-0.5">
                                <span className="text-foreground">{req.ppeName}</span>
                                {req.isOptional && <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">Không bắt buộc</span>}
                                {req.linkedRiskIds?.map((rid) => (<span key={rid} className="px-1 py-0.5 rounded bg-orange-100 text-orange-600 text-xs">{rid}</span>))}
                              </div>
                              <div className="text-muted-foreground space-x-2">
                                <span>SL: {req.quantity} {PPE_CATALOG.find((c) => c.id === req.ppeId)?.unit ?? 'cái'}</span>
                                <span>·</span>
                                <span>Chu kỳ: {req.cycleMonths === 0 ? 'Dùng 1 lần' : `${req.cycleMonths} tháng`}</span>
                              </div>
                              {req.notes && <p className="text-blue-600 mt-0.5">{req.notes}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ══ TỒN KHO ══ */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 min-w-44">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm thiết bị BHLĐ..." className="pl-9" value={searchInventory} onChange={(e) => setSearchInventory(e.target.value)} />
            </div>
            <select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}
              className="border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary">
              <option value="">Tất cả trạng thái</option>
              <option value="ok">✅ Đủ hàng</option>
              <option value="low">⚠️ Sắp hết</option>
              <option value="critical">🔴 Tồn kho thấp</option>
            </select>
            {(searchInventory || stockFilter) && (
              <Button variant="outline" size="sm" onClick={() => { setSearchInventory(''); setStockFilter(''); }} className="gap-1 h-9 text-xs">
                <RefreshCw className="w-3 h-3" /> Xóa lọc
              </Button>
            )}
            <Button variant="outline" className="gap-1 ml-auto"><Plus className="w-4 h-4" /> Nhập kho</Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredInventory.map((inv) => {
              const item = PPE_CATALOG.find((c) => c.id === inv.ppeId)!;
              if (!item) return null;
              const pct = Math.min(100, Math.round((inv.currentStock / inv.maxStock) * 100));
              const barColor = inv.stockStatus === 'ok' ? 'bg-green-500' : inv.stockStatus === 'low' ? 'bg-yellow-400' : 'bg-red-500';
              return (
                <Card key={inv.ppeId} className={`p-4 ${inv.stockStatus === 'critical' ? 'border-red-300' : inv.stockStatus === 'low' ? 'border-yellow-300' : ''}`}>
                  <div className="flex items-start gap-2 mb-3">
                    <span className="text-2xl flex-shrink-0">{PPE_CATEGORY_ICONS[item.category]}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground leading-snug">{item.name}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className={`px-1.5 py-0.5 rounded text-xs border ${PPE_CATEGORY_COLORS[item.category]}`}>{PPE_CATEGORY_LABELS[item.category]}</span>
                        <span className={`px-1.5 py-0.5 rounded text-xs ${STOCK_STATUS_COLORS[inv.stockStatus]}`}>{STOCK_STATUS_LABELS[inv.stockStatus]}</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-muted-foreground">Tồn kho hiện tại</span>
                      <span className={`${inv.stockStatus === 'ok' ? 'text-green-600' : inv.stockStatus === 'low' ? 'text-yellow-600' : 'text-red-600'}`}>{inv.currentStock} / {inv.maxStock} {item.unit}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className={`h-2 rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex items-center justify-between text-muted-foreground">
                      <span>Tối thiểu: {inv.minStock}</span>
                      <span>Nhập lần cuối: {inv.lastRestockDate}</span>
                    </div>
                    <div className="flex items-center justify-between text-muted-foreground pt-1 border-t border-border/50">
                      <span>Đơn giá: {formatVND(item.unitCost)}</span>
                      <span className="font-mono">{item.code}</span>
                    </div>
                    <p className="text-muted-foreground">{inv.location}</p>
                  </div>
                  {(inv.stockStatus === 'critical' || inv.stockStatus === 'low') && (
                    <Button size="sm" variant="outline" className="w-full mt-3 text-xs gap-1 border-orange-300 text-orange-600 hover:bg-orange-50 h-7">
                      <ShoppingCart className="w-3 h-3" /> Đặt nhập kho
                    </Button>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ══ NHẬP KHO BHLĐ ══ */}
      {activeTab === 'catalog-import' && (
        <div className="space-y-5">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700 flex items-start gap-2">
            <Warehouse className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500" />
            <div>
              <strong>Danh mục BHLĐ theo Kho:</strong> Theo dõi lịch sử nhập kho trang bị bảo hộ lao động theo từng kho vật tư – bao gồm số lượng nhập, đơn giá và thành tiền theo từng lần nhập.
            </div>
          </div>

          {/* Summary stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard icon={Warehouse} label="Số đợt nhập kho" value={WAREHOUSE_IMPORTS.length} sub="Từ đầu năm 2026" color="bg-primary/10 text-primary" />
            <StatCard icon={Boxes} label="Tổng giá trị nhập" value={`${(WAREHOUSE_IMPORTS.reduce((s, r) => s + r.totalValue, 0) / 1000000).toFixed(1)}M`} sub="VNĐ" color="bg-teal-100 text-teal-600" />
            <StatCard icon={Building2} label="Số kho nhập" value={new Set(WAREHOUSE_IMPORTS.map(r => r.warehouseName)).size} sub="Kho vật tư" color="bg-orange-100 text-orange-600" />
            <StatCard icon={ClipboardList} label="Tổng mặt hàng" value={WAREHOUSE_IMPORTS.reduce((s, r) => s + r.items.length, 0)} sub="Loại BHLĐ" color="bg-purple-100 text-purple-600" />
          </div>

          {/* Import records */}
          <div className="space-y-4">
            {WAREHOUSE_IMPORTS.map((record) => {
              const expanded = expandedImport === record.id;
              return (
                <Card key={record.id} className="overflow-hidden">
                  <div
                    className="p-4 cursor-pointer hover:bg-muted/20 transition-colors"
                    onClick={() => setExpandedImport(expanded ? null : record.id)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Warehouse className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-0.5">
                          <span className="text-sm text-foreground">{record.warehouseName}</span>
                          <span className="font-mono text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{record.importCode}</span>
                        </div>
                        <div className="flex flex-wrap gap-3 mt-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><CalendarDays className="w-3 h-3 text-primary" />Ngày nhập: <strong className="text-foreground">{record.importDate}</strong></span>
                          <span>NCC: {record.supplierName}</span>
                          <span>HĐ: {record.invoiceNumber}</span>
                          <span>{record.items.length} loại BHLĐ</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">Tổng giá trị</p>
                          <p className="text-sm text-primary">{formatVND(record.totalValue)}</p>
                        </div>
                        {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                      </div>
                    </div>
                  </div>

                  {expanded && (
                    <div className="border-t border-border">
                      <div className="p-4 bg-muted/5 space-y-3">
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-muted-foreground pb-3 border-b border-border">
                          <div><span className="text-foreground">Người nhận:</span> {record.receivedBy}</div>
                          <div><span className="text-foreground">Kiểm tra:</span> {record.checkedBy}</div>
                          {record.notes && <div className="col-span-full text-blue-600">{record.notes}</div>}
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="border-b border-border">
                                <th className="text-left py-2 pr-3 text-muted-foreground">Tên BHLĐ</th>
                                <th className="text-left py-2 pr-3 text-muted-foreground">Danh mục</th>
                                <th className="text-right py-2 pr-3 text-muted-foreground">ĐVT</th>
                                <th className="text-right py-2 pr-3 text-muted-foreground">SL nhập</th>
                                <th className="text-right py-2 pr-3 text-muted-foreground">Đơn giá</th>
                                <th className="text-right py-2 text-muted-foreground">Thành tiền</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                              {record.items.map((item, idx) => (
                                <tr key={idx} className="hover:bg-muted/20">
                                  <td className="py-2 pr-3 text-foreground">
                                    <div className="flex items-center gap-1.5">
                                      <span>{PPE_CATEGORY_ICONS[item.category]}</span>
                                      <span>{item.ppeName}</span>
                                    </div>
                                    {item.lotNumber && <p className="text-muted-foreground text-xs mt-0.5">Lô: {item.lotNumber}</p>}
                                  </td>
                                  <td className="py-2 pr-3">
                                    <span className={`px-1.5 py-0.5 rounded border text-xs ${PPE_CATEGORY_COLORS[item.category]}`}>
                                      {PPE_CATEGORY_LABELS[item.category]}
                                    </span>
                                  </td>
                                  <td className="py-2 pr-3 text-right text-muted-foreground">{item.unit}</td>
                                  <td className="py-2 pr-3 text-right text-foreground">{item.quantity.toLocaleString('vi-VN')}</td>
                                  <td className="py-2 pr-3 text-right text-foreground">{formatVND(item.unitPrice)}</td>
                                  <td className="py-2 text-right text-primary">{formatVND(item.totalAmount)}</td>
                                </tr>
                              ))}
                            </tbody>
                            <tfoot>
                              <tr className="border-t-2 border-border">
                                <td colSpan={5} className="py-2 text-right text-foreground pr-3">Tổng thành tiền:</td>
                                <td className="py-2 text-right text-primary text-sm">{formatVND(record.totalValue)}</td>
                              </tr>
                            </tfoot>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ══ VẬT TƯ / THIẾT BỊ AN TOÀN NGHIÊM NGẶT ══ */}
      {activeTab === 'strict-equipment' && (
        <div className="space-y-5">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start gap-2">
            <Wrench className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
            <div>
              <strong>Danh mục Vật tư, Thiết bị An toàn – Nghiêm ngặt:</strong> Theo dõi kiểm định bắt buộc cho các thiết bị thuộc danh mục nghiêm ngặt theo quy định của Bộ LĐTBXH (Thông tư 36/2019, 54/2016, QCVN...). Bao gồm lịch kiểm định, đơn vị kiểm định, kết quả và tình trạng chứng nhận.
            </div>
          </div>

          {/* Summary stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard icon={Wrench} label="Tổng thiết bị nghiêm ngặt" value={STRICT_EQUIPMENT.length} sub="Đang quản lý" color="bg-primary/10 text-primary" />
            <StatCard icon={BadgeCheck} label="Đang có hiệu lực" value={STRICT_EQUIPMENT.filter(e => e.status === 'valid').length} sub="Chứng nhận còn hạn" color="bg-green-100 text-green-600" />
            <StatCard icon={Clock} label="Sắp hết hạn" value={STRICT_EQUIPMENT.filter(e => e.status === 'expiring-soon').length} sub="Trong 30 ngày" color="bg-yellow-100 text-yellow-600" urgent={STRICT_EQUIPMENT.filter(e => e.status === 'expiring-soon').length > 0} />
            <StatCard icon={AlertTriangle} label="Cần xử lý ngay" value={STRICT_EQUIPMENT.filter(e => e.status === 'expired' || e.status === 'pending-inspection').length} sub="Hết hạn / chưa KĐ" color="bg-red-100 text-red-600" urgent={STRICT_EQUIPMENT.filter(e => e.status === 'expired').length > 0} />
          </div>

          {/* Alert banners */}
          {STRICT_EQUIPMENT.filter(e => e.status === 'expired').length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
              <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-red-800 mb-1"><strong>Đã hết hạn kiểm định – Cần dừng vận hành và kiểm định ngay:</strong></p>
                {STRICT_EQUIPMENT.filter(e => e.status === 'expired').map(e => (
                  <span key={e.id} className="inline-flex items-center gap-1 mr-2 mb-1 px-2.5 py-1 rounded-full text-xs bg-red-100 text-red-700 border border-red-200">
                    <XCircle className="w-3 h-3" />{e.name}
                  </span>
                ))}
              </div>
            </div>
          )}
          {STRICT_EQUIPMENT.filter(e => e.status === 'pending-inspection').length > 0 && (
            <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 flex items-start gap-3">
              <ClipboardList className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-purple-800 mb-1"><strong>Chưa có kiểm định – Cần lên lịch kiểm định:</strong></p>
                {STRICT_EQUIPMENT.filter(e => e.status === 'pending-inspection').map(e => (
                  <span key={e.id} className="inline-flex items-center gap-1 mr-2 mb-1 px-2.5 py-1 rounded-full text-xs bg-purple-100 text-purple-700 border border-purple-200">
                    <Wrench className="w-3 h-3" />{e.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Equipment list */}
          <div className="space-y-3">
            {STRICT_EQUIPMENT.map((equip) => {
              const statusConfig = {
                valid: { label: 'Còn hiệu lực', color: 'bg-green-100 text-green-700 border-green-200', icon: BadgeCheck },
                'expiring-soon': { label: 'Sắp hết hạn', color: 'bg-yellow-100 text-yellow-700 border-yellow-200', icon: Clock },
                expired: { label: 'Đã hết hạn', color: 'bg-red-100 text-red-700 border-red-200', icon: XCircle },
                'pending-inspection': { label: 'Chưa kiểm định', color: 'bg-purple-100 text-purple-700 border-purple-200', icon: ClipboardList },
              };
              const resultConfig: Record<InspectionResult, { label: string; color: string }> = {
                pass: { label: 'Đạt', color: 'bg-green-100 text-green-700' },
                fail: { label: 'Không đạt', color: 'bg-red-100 text-red-700' },
                conditional: { label: 'Đạt có điều kiện', color: 'bg-yellow-100 text-yellow-700' },
                pending: { label: 'Đang chờ', color: 'bg-blue-100 text-blue-700' },
              };
              const sc = statusConfig[equip.status];
              const StatusIcon = sc.icon;
              const borderClass = equip.status === 'expired' ? 'border-red-300' : equip.status === 'expiring-soon' ? 'border-yellow-300' : equip.status === 'pending-inspection' ? 'border-purple-300' : '';

              return (
                <Card key={equip.id} className={`p-4 ${borderClass}`}>
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${equip.status === 'expired' ? 'bg-red-100' : equip.status === 'expiring-soon' ? 'bg-yellow-100' : equip.status === 'pending-inspection' ? 'bg-purple-100' : 'bg-green-100'}`}>
                      <Wrench className={`w-5 h-5 ${equip.status === 'expired' ? 'text-red-600' : equip.status === 'expiring-soon' ? 'text-yellow-600' : equip.status === 'pending-inspection' ? 'text-purple-600' : 'text-green-600'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-0.5">
                        <span className="text-sm text-foreground">{equip.name}</span>
                        <span className="font-mono text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{equip.code}</span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs ${sc.color}`}>
                          <StatusIcon className="w-3 h-3" />{sc.label}
                        </span>
                        {equip.lastInspection?.result && (
                          <span className={`px-2 py-0.5 rounded text-xs ${resultConfig[equip.lastInspection.result].color}`}>
                            KĐ: {resultConfig[equip.lastInspection.result].label}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1 text-xs text-muted-foreground mb-2">
                        <span className="bg-muted px-1.5 py-0.5 rounded">{equip.equipmentType}</span>
                        <span>·</span>
                        <span>{equip.department}</span>
                        <span>·</span>
                        <span>{equip.location}</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs mt-2">
                        <div className="p-2 rounded-lg bg-muted/30 border border-border space-y-0.5">
                          <p className="text-muted-foreground">Nhà sản xuất</p>
                          <p className="text-foreground">{equip.manufacturer}</p>
                          <p className="text-muted-foreground">S/N: {equip.serialNumber} · Năm SX: {equip.yearOfManufacture}</p>
                        </div>

                        {equip.lastInspection ? (
                          <div className={`p-2 rounded-lg border space-y-0.5 ${equip.lastInspection.result === 'pass' ? 'bg-green-50/40 border-green-200' : equip.lastInspection.result === 'fail' ? 'bg-red-50/40 border-red-200' : 'bg-yellow-50/40 border-yellow-200'}`}>
                            <p className="text-muted-foreground flex items-center gap-1"><BadgeCheck className="w-3 h-3" />Kiểm định gần nhất</p>
                            <p className="text-foreground">{equip.lastInspection.date} · <strong>{equip.lastInspection.certNumber}</strong></p>
                            <p className="text-muted-foreground">{equip.lastInspection.body}</p>
                            {equip.lastInspection.notes && <p className="text-blue-600 mt-0.5">{equip.lastInspection.notes}</p>}
                          </div>
                        ) : (
                          <div className="p-2 rounded-lg border border-purple-200 bg-purple-50/40 space-y-0.5">
                            <p className="text-purple-600 flex items-center gap-1"><ClipboardList className="w-3 h-3" />Chưa có kiểm định</p>
                            <p className="text-muted-foreground text-xs">Cần lên lịch kiểm định lần đầu</p>
                          </div>
                        )}

                        <div className="p-2 rounded-lg bg-muted/30 border border-border space-y-0.5">
                          <p className="text-muted-foreground flex items-center gap-1"><CalendarClock className="w-3 h-3" />Hạn kiểm định tiếp theo</p>
                          <p className={`${equip.status === 'expired' ? 'text-red-600' : equip.status === 'expiring-soon' ? 'text-yellow-600' : 'text-foreground'}`}>{equip.nextInspectionDue}</p>
                          <p className="text-muted-foreground">Chu kỳ: {equip.inspectionCycleMonths} tháng</p>
                          <p className="text-muted-foreground">Phụ trách: {equip.responsiblePerson}</p>
                        </div>
                      </div>

                      <div className="mt-2 p-2 rounded-lg bg-muted/20 text-xs text-muted-foreground">
                        <span className="text-foreground">Nhóm quy định: </span>{equip.regulatoryGroup}
                      </div>
                      {equip.notes && (
                        <div className="mt-1.5 p-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
                          {equip.notes}
                        </div>
                      )}
                    </div>
                    <div className="flex-shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        className={`h-8 text-xs gap-1 ${equip.status === 'expired' ? 'border-red-300 text-red-600 hover:bg-red-50' : equip.status === 'pending-inspection' ? 'border-purple-300 text-purple-600 hover:bg-purple-50' : 'border-border'}`}
                      >
                        <ClipboardCheck className="w-3.5 h-3.5" />
                        {equip.status === 'expired' || equip.status === 'pending-inspection' ? 'Đăng ký KĐ' : 'Cập nhật KĐ'}
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ══ VÒNG ĐỜI & CẢNH BÁO ══ */}
      {activeTab === 'lifecycle' && (
        <div className="space-y-4">
          {/* Sub-tabs */}
          <div className="flex gap-2">
            <button
              onClick={() => setLifecycleView('active')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm border transition-colors ${lifecycleView === 'active' ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}
            >
              <Shield className="w-4 h-4" />
              Vòng đời BHLĐ đang dùng
              {(expiredItems.length + expiringSoonItems.length) > 0 && (
                <span className={`px-1.5 py-0.5 rounded-full text-xs ${lifecycleView === 'active' ? 'bg-white/20 text-white' : 'bg-red-100 text-red-700'}`}>{expiredItems.length + expiringSoonItems.length}</span>
              )}
            </button>
            <button
              onClick={() => setLifecycleView('resigned')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm border transition-colors ${lifecycleView === 'resigned' ? 'bg-amber-600 text-white border-amber-600' : 'border-border text-muted-foreground hover:text-foreground'}`}
            >
              <UserX className="w-4 h-4" />
              NV nghỉ việc – Thu hồi BHLĐ
              {pendingRecovery > 0 && (
                <span className={`px-1.5 py-0.5 rounded-full text-xs ${lifecycleView === 'resigned' ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-700'}`}>{pendingRecovery} chưa xử lý</span>
              )}
            </button>
          </div>

          {/* ─ View: Active lifecycle ─ */}
          {lifecycleView === 'active' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Card className="p-4 border-red-300 bg-red-50">
                  <div className="flex items-center gap-3">
                    <XCircle className="w-8 h-8 text-red-500 flex-shrink-0" />
                    <div><p className="text-xs text-red-600">Đã hết hạn (cần thay ngay)</p><p className="text-2xl text-red-700">{expiredItems.length}</p></div>
                  </div>
                </Card>
                <Card className="p-4 border-yellow-300 bg-yellow-50">
                  <div className="flex items-center gap-3">
                    <Clock className="w-8 h-8 text-yellow-500 flex-shrink-0" />
                    <div><p className="text-xs text-yellow-700">Sắp hết hạn (&lt;60 ngày)</p><p className="text-2xl text-yellow-700">{expiringSoonItems.length}</p></div>
                  </div>
                </Card>
                <Card className="p-4">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-8 h-8 text-green-500 flex-shrink-0" />
                    <div><p className="text-xs text-muted-foreground">Đang sử dụng bình thường</p><p className="text-2xl text-green-600">{allItems.filter(i => i.status === 'in-use').length}</p></div>
                  </div>
                </Card>
              </div>

              {lifecycleAlerts.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">
                  <ShieldCheck className="w-10 h-10 mx-auto mb-2 text-green-400" />
                  <p>Không có cảnh báo vòng đời nào</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {/* Expired */}
                  {lifecycleAlerts.filter(a => a.urgency === 'expired').length > 0 && (
                    <>
                      <p className="text-xs text-red-600 flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /><strong>Đã hết hạn – Cần thay thế ngay:</strong></p>
                      {lifecycleAlerts.filter(a => a.urgency === 'expired').map((alert, i) => (
                        <Card key={i} className="p-3 border-red-200 bg-red-50/30">
                          <div className="flex items-start gap-3">
                            <span className="text-2xl flex-shrink-0">{PPE_CATEGORY_ICONS[alert.item.category]}</span>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 mb-0.5">
                                <span className="text-sm text-foreground">{alert.issuance.employeeName}</span>
                                <span className="font-mono text-xs text-muted-foreground">{alert.issuance.employeeCode}</span>
                                <span className="px-2 py-0.5 rounded text-xs bg-red-100 text-red-700 border border-red-200 flex items-center gap-1"><XCircle className="w-3 h-3" />Hết hạn</span>
                              </div>
                              <p className="text-xs text-muted-foreground">{alert.issuance.department}</p>
                              <p className="text-xs text-foreground mt-0.5">{alert.item.ppeName}</p>
                              <div className="flex gap-3 text-xs mt-0.5">
                                <span className="flex items-center gap-0.5 text-muted-foreground"><CalendarDays className="w-3 h-3 text-primary" />Cấp: <strong className="text-foreground">{alert.item.issueDate}</strong></span>
                                <span className="flex items-center gap-0.5 text-red-600"><CalendarClock className="w-3 h-3" />HH: {alert.item.expiryDate}</span>
                              </div>
                            </div>
                            <Button size="sm" className="flex-shrink-0 h-8 text-xs gap-1 bg-red-600 hover:bg-red-700" onClick={() => setShowNewIssuance(true)}>
                              <Plus className="w-3 h-3" /> Cấp phát lại
                            </Button>
                          </div>
                        </Card>
                      ))}
                    </>
                  )}
                  {/* Expiring soon */}
                  {lifecycleAlerts.filter(a => a.urgency === 'expiring').length > 0 && (
                    <>
                      <p className="text-xs text-yellow-700 mt-3 flex items-center gap-1"><Clock className="w-3.5 h-3.5" /><strong>Sắp hết hạn – Cần lên kế hoạch thay thế:</strong></p>
                      {lifecycleAlerts.filter(a => a.urgency === 'expiring').map((alert, i) => (
                        <Card key={i} className="p-3 border-yellow-200 bg-yellow-50/30">
                          <div className="flex items-start gap-3">
                            <span className="text-2xl flex-shrink-0">{PPE_CATEGORY_ICONS[alert.item.category]}</span>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 mb-0.5">
                                <span className="text-sm text-foreground">{alert.issuance.employeeName}</span>
                                <span className="font-mono text-xs text-muted-foreground">{alert.issuance.employeeCode}</span>
                                <span className="px-2 py-0.5 rounded text-xs bg-yellow-100 text-yellow-700 border border-yellow-200 flex items-center gap-1"><Clock className="w-3 h-3" />Sắp hết hạn</span>
                              </div>
                              <p className="text-xs text-muted-foreground">{alert.issuance.department}</p>
                              <p className="text-xs text-foreground mt-0.5">{alert.item.ppeName}</p>
                              <div className="flex gap-3 text-xs mt-0.5">
                                <span className="flex items-center gap-0.5 text-muted-foreground"><CalendarDays className="w-3 h-3 text-primary" />Cấp: <strong className="text-foreground">{alert.item.issueDate}</strong></span>
                                <span className="flex items-center gap-0.5 text-yellow-600"><CalendarClock className="w-3 h-3" />HH: {alert.item.expiryDate}</span>
                              </div>
                            </div>
                            <Button size="sm" variant="outline" className="flex-shrink-0 h-8 text-xs gap-1 border-yellow-300 text-yellow-700" onClick={() => setShowBulkIssuance(true)}>
                              <RefreshCw className="w-3 h-3" /> Lên kế hoạch
                            </Button>
                          </div>
                        </Card>
                      ))}
                    </>
                  )}
                </div>
              )}
            </>
          )}

          {/* ─ View: Resigned employees ─ */}
          {lifecycleView === 'resigned' && (
            <div className="space-y-4">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start gap-2">
                <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
                <div>
                  <strong>Quy tắc thu hồi:</strong> Trang bị còn &lt;50% vòng đời sử dụng khi NV nghỉ việc sẽ được đánh dấu <em>cần thu hồi</em>. Bộ phận kho ghi nhận tình trạng thực tế và cập nhật vào biên bản. Đồ tiêu hao (nút tai, khẩu trang...) không thu hồi.
                </div>
              </div>

              {RESIGNED_EMPLOYEES.map((emp) => {
                const pendingCount = emp.ppeItems.filter(i => i.shouldRecover && i.recoveryStatus === 'pending').length;
                const recoveredCount = emp.ppeItems.filter(i => i.recoveryStatus === 'recovered').length;
                const totalRecoverValue = emp.ppeItems
                  .filter(i => i.shouldRecover)
                  .reduce((s, i) => s + i.unitCost * i.quantity * Math.max(0, (1 - i.usagePercent / 100)), 0);

                return (
                  <Card key={emp.empCode} className={`overflow-hidden ${pendingCount > 0 ? 'border-amber-300' : 'border-green-300'}`}>
                    <div className="p-4">
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${pendingCount > 0 ? 'bg-amber-100' : 'bg-green-100'}`}>
                          <UserX className={`w-5 h-5 ${pendingCount > 0 ? 'text-amber-600' : 'text-green-600'}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-0.5">
                            <span className="text-sm text-foreground">{emp.empName}</span>
                            <span className="font-mono text-xs text-muted-foreground">{emp.empCode}</span>
                            {pendingCount > 0
                              ? <span className="px-2 py-0.5 rounded text-xs bg-amber-100 text-amber-700 border border-amber-200 flex items-center gap-1"><TriangleAlert className="w-3 h-3" />{pendingCount} chưa thu hồi</span>
                              : <span className="px-2 py-0.5 rounded text-xs bg-green-100 text-green-700 border border-green-200 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" />Đã xử lý xong</span>
                            }
                          </div>
                          <p className="text-xs text-muted-foreground">{emp.department} · {emp.position}</p>
                          <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><UserX className="w-3 h-3 text-red-400" />Nghỉ việc: <strong className="text-foreground">{emp.resignDate}</strong></span>
                            <span>{emp.ppeItems.length} loại BHLĐ · {recoveredCount} đã thu hồi</span>
                            <span className="text-green-600">Giá trị ≈ {formatVND(totalRecoverValue)}</span>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant={pendingCount > 0 ? 'default' : 'outline'}
                          className={`flex-shrink-0 gap-1 ${pendingCount > 0 ? 'bg-amber-600 hover:bg-amber-700 text-white' : ''}`}
                          onClick={() => setRecoveryEmployee(emp)}
                        >
                          <Package2 className="w-3.5 h-3.5" />
                          {pendingCount > 0 ? 'Xử lý thu hồi' : 'Xem chi tiết'}
                        </Button>
                      </div>

                      {/* Summary row of PPE items */}
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {emp.ppeItems.map((item) => {
                          const barColor = item.usagePercent < 30 ? 'bg-green-500' : item.usagePercent < 60 ? 'bg-yellow-400' : item.usagePercent < 85 ? 'bg-orange-400' : 'bg-red-500';
                          return (
                            <div key={item.ppeId} className={`flex items-start gap-2 p-2 rounded-lg border text-xs ${item.recoveryStatus === 'recovered' ? 'bg-green-50/40 border-green-200' : item.shouldRecover && item.recoveryStatus === 'pending' ? 'bg-amber-50/40 border-amber-200' : 'bg-gray-50 border-gray-200'}`}>
                              <span className="flex-shrink-0 text-base">{PPE_CATEGORY_ICONS[item.category]}</span>
                              <div className="flex-1 min-w-0">
                                <p className="text-foreground truncate">{item.ppeName}</p>
                                <div className="flex gap-1 text-muted-foreground mt-0.5 flex-wrap">
                                  <span className="flex items-center gap-0.5"><CalendarDays className="w-2.5 h-2.5 text-primary" />Cấp: {item.issueDate}</span>
                                </div>
                                <div className="mt-1 flex items-center gap-1.5">
                                  <div className="flex-1 bg-gray-200 rounded-full h-1">
                                    <div className={`h-1 rounded-full ${barColor}`} style={{ width: `${Math.min(100, item.usagePercent)}%` }} />
                                  </div>
                                  <span className={`text-xs ${item.usagePercent < 50 ? 'text-green-600' : 'text-orange-600'}`}>{item.usagePercent}%</span>
                                </div>
                                <p className="text-muted-foreground">{item.daysUsed} ngày / {item.lifecycleDays} ngày</p>
                                {!item.shouldRecover && <p className="text-gray-400">Không thu hồi</p>}
                                {item.recoveryStatus === 'recovered' && (
                                  <p className="text-green-600 flex items-center gap-0.5"><CheckCircle2 className="w-3 h-3" />Thu hồi · {item.condition === 'good' ? 'Tốt' : item.condition === 'worn' ? 'Mòn' : 'Hỏng'}</p>
                                )}
                                {item.shouldRecover && item.recoveryStatus === 'pending' && (
                                  <p className="text-amber-600 flex items-center gap-0.5"><Clock className="w-3 h-3" />Chờ thu hồi</p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ══ BÁO CÁO & CHI PHÍ ══ */}
      {activeTab === 'reports' && (
        <div className="space-y-5">
          {/* Sub-tab navigation */}
          <div className="flex flex-wrap gap-1 border-b border-border pb-0">
            {([
              { key: 'summary', label: 'Tổng quan', icon: BarChart3 },
              { key: 'forecast', label: 'Dự báo nhu cầu', icon: TrendingUp },
              { key: 'stock-alert', label: 'Cảnh báo tồn kho', icon: AlertTriangle },
              { key: 'cost-analysis', label: 'Chi phí mua & xuất', icon: ShoppingCart },
            ] as const).map((t) => (
              <button
                key={t.key}
                onClick={() => setReportSubTab(t.key)}
                className={`flex items-center gap-1.5 px-4 py-2.5 text-sm border-b-2 transition-colors flex-shrink-0 ${reportSubTab === t.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
              >
                <t.icon className="w-4 h-4" />
                {t.label}
                {t.key === 'stock-alert' && PPE_DEMAND_FORECAST.filter(f => f.alertLevel === 'critical').length > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs bg-red-100 text-red-700">{PPE_DEMAND_FORECAST.filter(f => f.alertLevel === 'critical').length}</span>
                )}
              </button>
            ))}
          </div>

          {/* ── Sub-tab: Tổng quan ── */}
          {reportSubTab === 'summary' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Tổng chi phí BHLĐ', value: formatVND(totalCostAllTime), sub: 'Tất cả phiếu cấp phát', color: 'bg-primary/10 text-primary', icon: TrendingUp },
                  { label: 'Chi phí Q1/2026', value: formatVND(PPE_DEPT_COSTS.reduce((s, d) => s + d.q1Cost, 0)), sub: 'Jan – Mar 2026', color: 'bg-blue-100 text-blue-600', icon: BarChart3 },
                  { label: 'Chi phí Q2/2026', value: formatVND(PPE_DEPT_COSTS.reduce((s, d) => s + d.q2Cost, 0)), sub: 'Apr 2026', color: 'bg-teal-100 text-teal-600', icon: BarChart3 },
                  { label: 'Tổng NV được cấp', value: SAMPLE_ISSUANCES.length, sub: `${SAMPLE_ISSUANCES.filter(i => i.status === 'active').length} đang sử dụng`, color: 'bg-green-100 text-green-600', icon: Users },
                ].map((s) => (
                  <Card key={s.label} className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${s.color}`}><s.icon className="w-5 h-5" /></div>
                      <div><p className="text-xs text-muted-foreground">{s.label}</p><p className="text-lg text-foreground leading-tight">{s.value}</p><p className="text-xs text-muted-foreground">{s.sub}</p></div>
                    </div>
                  </Card>
                ))}
              </div>
              <Card className="p-5">
                <h4 className="text-foreground mb-4 flex items-center gap-2"><Building2 className="w-4 h-4 text-primary" /> Chi phí BHLĐ theo Bộ phận – Năm 2026</h4>
                <div className="space-y-3">
                  {PPE_DEPT_COSTS.sort((a, b) => b.total - a.total).map((d) => {
                    const maxCost = Math.max(...PPE_DEPT_COSTS.map((x) => x.total));
                    const perPerson = Math.round(d.total / d.employees);
                    return (
                      <div key={d.dept}>
                        <div className="flex items-center justify-between mb-1 text-xs">
                          <span className="text-foreground">{d.dept}</span>
                          <div className="flex gap-4 text-muted-foreground">
                            <span>{d.employees} NV</span>
                            <span>TB/NV: {formatVND(perPerson)}</span>
                            <span className="text-primary">{formatVND(d.total)}</span>
                          </div>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2.5 flex overflow-hidden">
                          <div className="bg-primary h-2.5" style={{ width: `${Math.round((d.q1Cost / maxCost) * 100)}%` }} />
                          <div className="bg-teal-400 h-2.5" style={{ width: `${Math.round((d.q2Cost / maxCost) * 100)}%` }} />
                        </div>
                      </div>
                    );
                  })}
                  <div className="flex gap-4 text-xs text-muted-foreground pt-2">
                    <span className="flex items-center gap-1"><span className="w-3 h-2 rounded bg-primary inline-block" />Q1/2026</span>
                    <span className="flex items-center gap-1"><span className="w-3 h-2 rounded bg-teal-400 inline-block" />Q2/2026</span>
                  </div>
                </div>
              </Card>
              <Card className="p-5">
                <h4 className="text-foreground mb-4 flex items-center gap-2"><Star className="w-4 h-4 text-primary" /> Top vật tư BHLĐ theo chi phí</h4>
                <div className="space-y-2">
                  {[...PPE_CATALOG].map((item) => {
                    const totalQty = SAMPLE_ISSUANCES.flatMap((i) => i.items).filter((i) => i.ppeId === item.id).reduce((s, i) => s + i.quantity, 0);
                    return { item, totalCost: totalQty * item.unitCost, totalQty };
                  }).filter((x) => x.totalQty > 0).sort((a, b) => b.totalCost - a.totalCost).slice(0, 8).map(({ item, totalCost: tc, totalQty }) => (
                    <div key={item.id} className="flex items-center gap-3 text-xs">
                      <span className="text-base flex-shrink-0">{PPE_CATEGORY_ICONS[item.category]}</span>
                      <span className="flex-1 text-foreground truncate">{item.name}</span>
                      <span className="text-muted-foreground flex-shrink-0">{totalQty} {item.unit}</span>
                      <span className="text-primary flex-shrink-0">{formatVND(tc)}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {/* ── Sub-tab: Dự báo nhu cầu ── */}
          {reportSubTab === 'forecast' && (() => {
            const periodData = forecastPeriod === 'monthly' ? PPE_DEMAND_FORECAST.map(f => ({ ...f, forecastQty: f.forecast1mo, forecastLabel: '1 tháng tới' }))
              : forecastPeriod === 'quarterly' ? PPE_DEMAND_FORECAST.map(f => ({ ...f, forecastQty: f.forecast3mo, forecastLabel: 'Quý tới (3 tháng)' }))
              : PPE_DEMAND_FORECAST.map(f => ({ ...f, forecastQty: f.forecast12mo, forecastLabel: 'Năm tới (12 tháng)' }));
            const totalForecastCost = periodData.reduce((s, f) => s + f.forecastQty * f.unitCost, 0);
            const criticalCount = PPE_DEMAND_FORECAST.filter(f => f.alertLevel === 'critical').length;
            return (
              <div className="space-y-5">
                {/* Controls */}
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm text-muted-foreground">Kỳ dự báo:</span>
                  {([['monthly', 'Hàng tháng'], ['quarterly', 'Hàng quý'], ['yearly', 'Hàng năm']] as const).map(([key, label]) => (
                    <button key={key} onClick={() => setForecastPeriod(key)}
                      className={`px-4 py-1.5 rounded-lg text-sm border transition-colors ${forecastPeriod === key ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>
                      {label}
                    </button>
                  ))}
                </div>

                {/* Summary stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <StatCard icon={TrendingUp} label="Tổng chi phí dự báo" value={`${(totalForecastCost / 1_000_000).toFixed(1)}M`} sub={`VNĐ – ${periodData[0]?.forecastLabel}`} color="bg-primary/10 text-primary" />
                  <StatCard icon={Boxes} label="Tổng mặt hàng dự báo" value={periodData.reduce((s, f) => s + f.forecastQty, 0).toLocaleString('vi-VN')} sub="Đơn vị các loại" color="bg-teal-100 text-teal-600" />
                  <StatCard icon={AlertTriangle} label="Mặt hàng nguy cấp" value={criticalCount} sub="Tồn kho < 30 ngày" color="bg-red-100 text-red-600" urgent={criticalCount > 0} />
                  <StatCard icon={Users} label="Nhân viên cần cấp phát" value={DUE_FOR_ISSUANCE.length} sub="Theo định biên vị trí" color="bg-blue-100 text-blue-600" />
                </div>

                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700 flex items-start gap-2">
                  <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500" />
                  <div>
                    <strong>Phương pháp dự báo:</strong> Dựa trên trung bình tiêu thụ 6 tháng gần nhất, có hiệu chỉnh xu hướng tăng/giảm và hệ số mùa vụ. Dự báo năm 2026 có tính đến tăng trưởng sản xuất dự kiến +15%.
                  </div>
                </div>

                {/* Forecast table */}
                <Card className="overflow-hidden">
                  <div className="p-4 border-b border-border flex items-center justify-between">
                    <h4 className="text-foreground flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" /> Dự báo nhu cầu – {periodData[0]?.forecastLabel}</h4>
                    <span className="text-xs text-muted-foreground">{periodData.length} mặt hàng BHLĐ & Vật tư AT</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead className="bg-muted/30">
                        <tr className="border-b border-border">
                          <th className="text-left py-2.5 px-4 text-muted-foreground">Tên BHLĐ / Vật tư AT</th>
                          <th className="text-center py-2.5 px-3 text-muted-foreground">Xu hướng 6T</th>
                          <th className="text-right py-2.5 px-3 text-muted-foreground">TB/tháng</th>
                          <th className="text-right py-2.5 px-3 text-muted-foreground">Nhu cầu dự báo</th>
                          <th className="text-right py-2.5 px-3 text-muted-foreground">Chi phí dự kiến</th>
                          <th className="text-right py-2.5 px-3 text-muted-foreground">Tồn kho</th>
                          <th className="text-right py-2.5 px-3 text-muted-foreground">Thiếu hụt</th>
                          <th className="text-center py-2.5 px-3 text-muted-foreground">Mức độ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {[...periodData].sort((a, b) => {
                          const order = { critical: 0, warning: 1, ok: 2 };
                          return order[a.alertLevel] - order[b.alertLevel];
                        }).map((f) => {
                          const gap = Math.max(0, f.forecastQty - f.currentStock);
                          const maxH = Math.max(...f.history6mo);
                          return (
                            <tr key={f.ppeId} className={`hover:bg-muted/20 ${f.alertLevel === 'critical' ? 'bg-red-50/40' : f.alertLevel === 'warning' ? 'bg-yellow-50/20' : ''}`}>
                              <td className="py-2.5 px-4">
                                <div className="flex items-center gap-2">
                                  <span className="text-base">{PPE_CATEGORY_ICONS[f.category]}</span>
                                  <div>
                                    <p className="text-foreground">{f.ppeName}</p>
                                    <p className="text-muted-foreground">{formatVND(f.unitCost)}/{f.unit}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-2.5 px-3">
                                <div className="flex items-end gap-0.5 justify-center h-8">
                                  {f.history6mo.map((v, i) => (
                                    <div key={i} className={`w-3 rounded-sm ${i === f.history6mo.length - 1 ? 'bg-primary' : 'bg-primary/30'}`}
                                      style={{ height: `${maxH > 0 ? Math.max(4, Math.round((v / maxH) * 28)) : 4}px` }} />
                                  ))}
                                  <span className="ml-1 text-muted-foreground text-xs self-end">
                                    {f.trend === 'up' ? '↑' : f.trend === 'down' ? '↓' : '→'}
                                  </span>
                                </div>
                              </td>
                              <td className="py-2.5 px-3 text-right text-foreground">{f.avgMonthly.toFixed(1)} {f.unit}</td>
                              <td className="py-2.5 px-3 text-right">
                                <span className="text-foreground">{f.forecastQty.toLocaleString('vi-VN')} {f.unit}</span>
                              </td>
                              <td className="py-2.5 px-3 text-right text-primary">{formatVND(f.forecastQty * f.unitCost)}</td>
                              <td className="py-2.5 px-3 text-right">
                                <span className={f.currentStock <= f.forecastQty ? 'text-red-600' : 'text-green-600'}>
                                  {f.currentStock.toLocaleString('vi-VN')} {f.unit}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-right">
                                {gap > 0
                                  ? <span className="text-red-600">−{gap.toLocaleString('vi-VN')} {f.unit}</span>
                                  : <span className="text-green-600">Đủ</span>}
                              </td>
                              <td className="py-2.5 px-3 text-center">
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border ${f.alertLevel === 'critical' ? 'bg-red-100 text-red-700 border-red-200' : f.alertLevel === 'warning' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' : 'bg-green-100 text-green-700 border-green-200'}`}>
                                  {f.alertLevel === 'critical' ? '🔴 Nguy cấp' : f.alertLevel === 'warning' ? '🟡 Cảnh báo' : '🟢 Bình thường'}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot className="bg-muted/20 border-t-2 border-border">
                        <tr>
                          <td colSpan={3} className="py-2.5 px-4 text-muted-foreground">Tổng cộng ({periodData[0]?.forecastLabel})</td>
                          <td className="py-2.5 px-3 text-right text-foreground">{periodData.reduce((s,f)=>s+f.forecastQty,0).toLocaleString('vi-VN')}</td>
                          <td className="py-2.5 px-3 text-right text-primary">{formatVND(totalForecastCost)}</td>
                          <td colSpan={3} />
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </Card>

                {/* Quarterly/Annual projection summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {([
                    { label: 'Dự kiến tháng tới', cost: PPE_DEMAND_FORECAST.reduce((s,f)=>s+f.forecast1mo*f.unitCost,0), qty: PPE_DEMAND_FORECAST.reduce((s,f)=>s+f.forecast1mo,0), color: 'border-primary/30 bg-primary/5' },
                    { label: 'Dự kiến quý tới (3T)', cost: PPE_DEMAND_FORECAST.reduce((s,f)=>s+f.forecast3mo*f.unitCost,0), qty: PPE_DEMAND_FORECAST.reduce((s,f)=>s+f.forecast3mo,0), color: 'border-teal-300 bg-teal-50' },
                    { label: 'Dự kiến cả năm (12T)', cost: PPE_DEMAND_FORECAST.reduce((s,f)=>s+f.forecast12mo*f.unitCost,0), qty: PPE_DEMAND_FORECAST.reduce((s,f)=>s+f.forecast12mo,0), color: 'border-blue-300 bg-blue-50' },
                  ]).map((p) => (
                    <Card key={p.label} className={`p-4 border-2 ${p.color}`}>
                      <p className="text-xs text-muted-foreground mb-1">{p.label}</p>
                      <p className="text-xl text-foreground">{formatVND(p.cost)}</p>
                      <p className="text-xs text-muted-foreground mt-1">{p.qty.toLocaleString('vi-VN')} đơn vị các loại BHLĐ</p>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* ── Sub-tab: Cảnh báo tồn kho & sử dụng ── */}
          {reportSubTab === 'stock-alert' && (() => {
            const critical = PPE_DEMAND_FORECAST.filter(f => f.alertLevel === 'critical');
            const warning = PPE_DEMAND_FORECAST.filter(f => f.alertLevel === 'warning');
            const ok = PPE_DEMAND_FORECAST.filter(f => f.alertLevel === 'ok');
            const totalStockValue = PPE_DEMAND_FORECAST.reduce((s, f) => s + f.currentStock * f.unitCost, 0);
            const totalCriticalOrderValue = critical.reduce((s, f) => s + (f.forecast1mo - f.currentStock) * f.unitCost, 0);
            return (
              <div className="space-y-5">
                {/* Summary */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <StatCard icon={XCircle} label="Tồn kho nguy cấp" value={critical.length} sub="Cần đặt hàng ngay" color="bg-red-100 text-red-600" urgent={critical.length > 0} />
                  <StatCard icon={Clock} label="Cảnh báo thiếu hụt" value={warning.length} sub="< 90 ngày tồn" color="bg-yellow-100 text-yellow-600" />
                  <StatCard icon={ShieldCheck} label="Tồn kho bình thường" value={ok.length} sub="> 90 ngày tồn" color="bg-green-100 text-green-600" />
                  <StatCard icon={ShoppingCart} label="Giá trị cần đặt thêm" value={`${(totalCriticalOrderValue / 1_000_000).toFixed(1)}M`} sub="VNĐ – nhóm nguy cấp" color="bg-orange-100 text-orange-600" urgent={critical.length > 0} />
                </div>

                {/* Info banner */}
                <div className="p-3 bg-muted/20 border border-border rounded-xl text-xs text-muted-foreground flex items-start gap-2">
                  <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong>Ngưỡng cảnh báo:</strong> 🔴 <strong>Nguy cấp</strong> – Tồn kho đáp ứng &lt;30 ngày (cần đặt hàng ngay) · 🟡 <strong>Cảnh báo</strong> – 30–90 ngày (lên kế hoạch đặt hàng) · 🟢 <strong>Bình thường</strong> – &gt;90 ngày.
                    Tổng giá trị tồn kho hiện tại: <strong className="text-foreground">{formatVND(totalStockValue)}</strong>
                  </div>
                </div>

                {/* Critical items */}
                {critical.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <div className="w-3 h-3 rounded-full bg-red-500" />
                      <span className="text-red-700">Nhóm NGUY CẤP – Cần đặt hàng trong 7 ngày ({critical.length} mặt hàng)</span>
                    </div>
                    <div className="space-y-2">
                      {critical.map((f) => {
                        const recommended = f.forecast3mo;
                        const orderQty = Math.max(0, recommended - f.currentStock);
                        const orderCost = orderQty * f.unitCost;
                        return (
                          <Card key={f.ppeId} className="p-4 border-red-300 bg-red-50/30">
                            <div className="flex items-start gap-3">
                              <span className="text-2xl flex-shrink-0 mt-0.5">{PPE_CATEGORY_ICONS[f.category]}</span>
                              <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                  <span className="text-sm text-foreground">{f.ppeName}</span>
                                  <span className="px-2 py-0.5 rounded text-xs bg-red-100 text-red-700 border border-red-200 flex items-center gap-1">
                                    <XCircle className="w-3 h-3" />Còn {f.daysOfSupply} ngày
                                  </span>
                                  {f.trend === 'up' && <span className="text-xs text-red-600">↑ Tiêu thụ tăng</span>}
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                                  <div className="p-2 rounded bg-background border border-red-200">
                                    <p className="text-muted-foreground">Tồn kho hiện tại</p>
                                    <p className="text-red-600">{f.currentStock} {f.unit}</p>
                                    <p className="text-muted-foreground">{formatVND(f.currentStock * f.unitCost)}</p>
                                  </div>
                                  <div className="p-2 rounded bg-background border border-border">
                                    <p className="text-muted-foreground">Tiêu thụ TB/tháng</p>
                                    <p className="text-foreground">{f.avgMonthly.toFixed(1)} {f.unit}</p>
                                    <p className="text-muted-foreground">{formatVND(f.avgMonthly * f.unitCost)}/tháng</p>
                                  </div>
                                  <div className="p-2 rounded bg-orange-50 border border-orange-200">
                                    <p className="text-muted-foreground">Cần đặt thêm (3T)</p>
                                    <p className="text-orange-700">{orderQty} {f.unit}</p>
                                    <p className="text-orange-600">{formatVND(orderCost)}</p>
                                  </div>
                                  <div className="p-2 rounded bg-background border border-border">
                                    <p className="text-muted-foreground">Đơn giá</p>
                                    <p className="text-foreground">{formatVND(f.unitCost)}/{f.unit}</p>
                                    <p className="text-muted-foreground">Chu kỳ thay thế</p>
                                  </div>
                                </div>
                                {/* Usage bar */}
                                <div className="mt-2">
                                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                                    <span>Mức tồn kho</span>
                                    <span className="text-red-600">{Math.min(100, Math.round((f.currentStock / f.forecast3mo) * 100))}% nhu cầu 3 tháng</span>
                                  </div>
                                  <div className="w-full bg-gray-100 rounded-full h-2">
                                    <div className="bg-red-500 h-2 rounded-full" style={{ width: `${Math.min(100, Math.round((f.currentStock / f.forecast3mo) * 100))}%` }} />
                                  </div>
                                </div>
                              </div>
                              <Button size="sm" className="flex-shrink-0 h-8 text-xs gap-1 bg-red-600 hover:bg-red-700">
                                <ShoppingCart className="w-3.5 h-3.5" /> Đặt hàng
                              </Button>
                            </div>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Warning items */}
                {warning.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <div className="w-3 h-3 rounded-full bg-yellow-400" />
                      <span className="text-yellow-700">Nhóm CẢNH BÁO – Lên kế hoạch đặt hàng ({warning.length} mặt hàng)</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {warning.map((f) => {
                        const coveragePct = Math.min(100, Math.round((f.currentStock / f.forecast3mo) * 100));
                        return (
                          <Card key={f.ppeId} className="p-3 border-yellow-300 bg-yellow-50/20">
                            <div className="flex items-start gap-2">
                              <span className="text-xl flex-shrink-0 mt-0.5">{PPE_CATEGORY_ICONS[f.category]}</span>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                                  <span className="text-xs text-foreground">{f.ppeName}</span>
                                  <span className="text-xs text-yellow-700 bg-yellow-100 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                                    <Clock className="w-2.5 h-2.5" />{f.daysOfSupply} ngày
                                  </span>
                                  {f.trend === 'up' && <span className="text-xs text-orange-600">↑</span>}
                                </div>
                                <div className="flex gap-3 text-xs text-muted-foreground mb-1.5">
                                  <span>Tồn: <strong className="text-foreground">{f.currentStock} {f.unit}</strong></span>
                                  <span>TB: <strong>{f.avgMonthly.toFixed(1)}/tháng</strong></span>
                                  <span className="text-primary">{formatVND(f.currentStock * f.unitCost)}</span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-1.5">
                                  <div className={`h-1.5 rounded-full ${coveragePct < 50 ? 'bg-orange-400' : 'bg-yellow-400'}`} style={{ width: `${coveragePct}%` }} />
                                </div>
                                <p className="text-xs text-muted-foreground mt-0.5">{coveragePct}% đủ nhu cầu quý tới</p>
                              </div>
                            </div>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* OK items summary */}
                {ok.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                      <span className="text-green-700">Nhóm BÌNH THƯỜNG – Tồn kho đủ đáp ứng ({ok.length} mặt hàng)</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                      {ok.map((f) => (
                        <div key={f.ppeId} className="flex items-center gap-2 p-2.5 rounded-lg border border-green-200 bg-green-50/20 text-xs">
                          <span>{PPE_CATEGORY_ICONS[f.category]}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-foreground truncate">{f.ppeName}</p>
                            <p className="text-green-600">{f.daysOfSupply} ngày tồn · {f.currentStock} {f.unit}</p>
                          </div>
                          <ShieldCheck className="w-4 h-4 text-green-500 flex-shrink-0" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* ── Sub-tab: Chi phí mua & xuất ── */}
          {reportSubTab === 'cost-analysis' && (() => {
            const data = costPeriod === 'monthly' ? MONTHLY_COST_DATA : costPeriod === 'quarterly' ? QUARTERLY_COST_DATA : ANNUAL_COST_DATA;
            const maxVal = Math.max(...data.map(d => Math.max(d.purchaseCost, d.issueCost)));
            const actualData = data.filter(d => !d.isForecast);
            const totalPurchase = actualData.reduce((s, d) => s + d.purchaseCost, 0);
            const totalIssue = actualData.reduce((s, d) => s + d.issueCost, 0);
            const variance = totalPurchase - totalIssue;
            return (
              <div className="space-y-5">
                {/* Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Xem theo:</span>
                    {([['monthly', 'Tháng'], ['quarterly', 'Quý'], ['yearly', 'Năm']] as const).map(([key, label]) => (
                      <button key={key} onClick={() => setCostPeriod(key)}
                        className={`px-4 py-1.5 rounded-lg text-sm border transition-colors ${costPeriod === key ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5"><span className="w-3 h-2.5 rounded bg-primary inline-block" />Chi phí mua vào</span>
                    <span className="flex items-center gap-1.5"><span className="w-3 h-2.5 rounded bg-teal-400 inline-block" />Chi phí xuất dùng</span>
                    <span className="flex items-center gap-1.5"><span className="w-3 h-2.5 rounded-full border-2 border-dashed border-gray-400 inline-block" />Dự báo</span>
                  </div>
                </div>

                {/* Summary stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <StatCard icon={ShoppingCart} label="Tổng mua vào (thực tế)" value={`${(totalPurchase/1_000_000).toFixed(1)}M`} sub="VNĐ" color="bg-primary/10 text-primary" />
                  <StatCard icon={ArrowRight} label="Tổng xuất dùng (thực tế)" value={`${(totalIssue/1_000_000).toFixed(1)}M`} sub="VNĐ" color="bg-teal-100 text-teal-600" />
                  <StatCard icon={Boxes} label="Chênh lệch (tồn kho tăng)" value={`${(variance/1_000_000).toFixed(1)}M`} sub={variance >= 0 ? 'VNĐ – Nhập > Xuất' : 'VNĐ – Xuất > Nhập'} color={variance >= 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'} />
                  <StatCard icon={TrendingUp} label="Tỷ lệ xuất/mua" value={totalPurchase > 0 ? `${Math.round((totalIssue/totalPurchase)*100)}%` : 'N/A'} sub="Hiệu quả sử dụng" color="bg-blue-100 text-blue-600" />
                </div>

                {/* Bar chart */}
                <Card className="p-5">
                  <h4 className="text-foreground mb-5 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-primary" /> Biểu đồ Chi phí Mua vào / Xuất dùng</h4>
                  <div className="space-y-3">
                    {data.map((d, idx) => (
                      <div key={idx} className={`${d.isForecast ? 'opacity-70' : ''}`}>
                        <div className="flex items-center gap-2 mb-1 text-xs">
                          <span className={`w-20 flex-shrink-0 text-right ${d.isForecast ? 'text-muted-foreground italic' : 'text-foreground'}`}>{d.label}</span>
                          {d.isForecast && <span className="text-xs text-muted-foreground">(DK)</span>}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-20 flex-shrink-0 text-right text-xs text-muted-foreground">Mua vào:</span>
                          <div className="flex-1 bg-gray-100 rounded-full h-4 overflow-hidden">
                            <div
                              className={`h-4 rounded-full flex items-center justify-end pr-2 transition-all ${d.isForecast ? 'bg-primary/50' : 'bg-primary'}`}
                              style={{ width: `${maxVal > 0 ? Math.max(2, Math.round((d.purchaseCost / maxVal) * 100)) : 0}%` }}
                            >
                              {d.purchaseCost > maxVal * 0.1 && <span className="text-white text-xs">{(d.purchaseCost/1_000_000).toFixed(1)}M</span>}
                            </div>
                          </div>
                          <span className="w-20 flex-shrink-0 text-right text-xs text-primary">{d.purchaseCost > 0 ? formatVND(d.purchaseCost) : '—'}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="w-20 flex-shrink-0 text-right text-xs text-muted-foreground">Xuất dùng:</span>
                          <div className="flex-1 bg-gray-100 rounded-full h-4 overflow-hidden">
                            <div
                              className={`h-4 rounded-full flex items-center justify-end pr-2 transition-all ${d.isForecast ? 'bg-teal-300' : 'bg-teal-400'}`}
                              style={{ width: `${maxVal > 0 ? Math.max(2, Math.round((d.issueCost / maxVal) * 100)) : 0}%` }}
                            >
                              {d.issueCost > maxVal * 0.1 && <span className="text-white text-xs">{(d.issueCost/1_000_000).toFixed(1)}M</span>}
                            </div>
                          </div>
                          <span className="w-20 flex-shrink-0 text-right text-xs text-teal-600">{formatVND(d.issueCost)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Detail table */}
                <Card className="overflow-hidden">
                  <div className="p-4 border-b border-border">
                    <h4 className="text-foreground flex items-center gap-2"><FileText className="w-4 h-4 text-primary" /> Bảng chi tiết Chi phí Mua & Xuất</h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead className="bg-muted/30">
                        <tr className="border-b border-border">
                          <th className="text-left py-2.5 px-4 text-muted-foreground">Kỳ</th>
                          <th className="text-right py-2.5 px-3 text-muted-foreground">Chi phí mua vào</th>
                          <th className="text-right py-2.5 px-3 text-muted-foreground">Chi phí xuất dùng</th>
                          <th className="text-right py-2.5 px-3 text-muted-foreground">SL xuất (lượt)</th>
                          <th className="text-right py-2.5 px-3 text-muted-foreground">Chênh lệch</th>
                          <th className="text-right py-2.5 px-3 text-muted-foreground">Tỷ lệ XD/Mua</th>
                          <th className="text-center py-2.5 px-3 text-muted-foreground">Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {data.map((d, idx) => {
                          const diff = d.purchaseCost - d.issueCost;
                          const ratio = d.purchaseCost > 0 ? Math.round((d.issueCost / d.purchaseCost) * 100) : 100;
                          return (
                            <tr key={idx} className={`hover:bg-muted/20 ${d.isForecast ? 'opacity-75' : ''}`}>
                              <td className="py-2.5 px-4">
                                <div className="flex items-center gap-1.5">
                                  {d.isForecast && <span className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground text-xs">Dự kiến</span>}
                                  <span className={d.isForecast ? 'text-muted-foreground italic' : 'text-foreground'}>{d.label}</span>
                                </div>
                              </td>
                              <td className="py-2.5 px-3 text-right text-primary">{d.purchaseCost > 0 ? formatVND(d.purchaseCost) : <span className="text-muted-foreground">—</span>}</td>
                              <td className="py-2.5 px-3 text-right text-teal-600">{formatVND(d.issueCost)}</td>
                              <td className="py-2.5 px-3 text-right text-foreground">{d.issueQty.toLocaleString('vi-VN')}</td>
                              <td className="py-2.5 px-3 text-right">
                                {d.purchaseCost > 0
                                  ? <span className={diff >= 0 ? 'text-green-600' : 'text-red-600'}>{diff >= 0 ? '+' : ''}{formatVND(diff)}</span>
                                  : <span className="text-muted-foreground">—</span>}
                              </td>
                              <td className="py-2.5 px-3 text-right">
                                {d.purchaseCost > 0
                                  ? <div className="flex items-center justify-end gap-1.5">
                                      <div className="w-12 bg-gray-100 rounded-full h-1.5">
                                        <div className="bg-teal-400 h-1.5 rounded-full" style={{ width: `${ratio}%` }} />
                                      </div>
                                      <span className="text-muted-foreground">{ratio}%</span>
                                    </div>
                                  : <span className="text-muted-foreground">—</span>}
                              </td>
                              <td className="py-2.5 px-3 text-center">
                                {d.isForecast
                                  ? <span className="px-2 py-0.5 rounded text-xs bg-blue-100 text-blue-600">Dự báo</span>
                                  : <span className="px-2 py-0.5 rounded text-xs bg-green-100 text-green-700 flex items-center gap-1 justify-center"><CheckCircle2 className="w-3 h-3" />Thực tế</span>}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot className="bg-muted/20 border-t-2 border-border">
                        <tr>
                          <td className="py-2.5 px-4 text-muted-foreground">Tổng (thực tế)</td>
                          <td className="py-2.5 px-3 text-right text-primary">{formatVND(totalPurchase)}</td>
                          <td className="py-2.5 px-3 text-right text-teal-600">{formatVND(totalIssue)}</td>
                          <td className="py-2.5 px-3 text-right text-foreground">{actualData.reduce((s,d)=>s+d.issueQty,0).toLocaleString('vi-VN')}</td>
                          <td className="py-2.5 px-3 text-right">
                            <span className={variance >= 0 ? 'text-green-600' : 'text-red-600'}>{variance >= 0 ? '+' : ''}{formatVND(variance)}</span>
                          </td>
                          <td className="py-2.5 px-3 text-right text-muted-foreground">
                            {totalPurchase > 0 ? `${Math.round((totalIssue/totalPurchase)*100)}%` : '—'}
                          </td>
                          <td />
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </Card>

                {/* Per-category cost breakdown */}
                <Card className="p-5">
                  <h4 className="text-foreground mb-4 flex items-center gap-2"><Star className="w-4 h-4 text-primary" /> Phân tích chi phí theo danh mục BHLĐ</h4>
                  <div className="space-y-2">
                    {(['head','eye-face','hand','foot','body','respiratory','fall','hearing'] as const).map((cat) => {
                      const items = PPE_DEMAND_FORECAST.filter(f => f.category === cat);
                      if (!items.length) return null;
                      const catIssueCost = items.reduce((s, f) => s + f.avgMonthly * f.unitCost, 0) * 6;
                      const maxCatCost = Math.max(...(['head','eye-face','hand','foot','body','respiratory','fall','hearing'] as const).map(c =>
                        PPE_DEMAND_FORECAST.filter(f=>f.category===c).reduce((s,f)=>s+f.avgMonthly*f.unitCost,0)*6
                      ));
                      return (
                        <div key={cat} className="flex items-center gap-3 text-xs">
                          <span className="text-base flex-shrink-0">{PPE_CATEGORY_ICONS[cat]}</span>
                          <span className="text-foreground w-32 flex-shrink-0">{PPE_CATEGORY_LABELS[cat]}</span>
                          <div className="flex-1 bg-gray-100 rounded-full h-2.5">
                            <div className="bg-primary h-2.5 rounded-full" style={{ width: `${maxCatCost > 0 ? Math.round((catIssueCost/maxCatCost)*100) : 0}%` }} />
                          </div>
                          <span className="text-primary w-24 text-right flex-shrink-0">{formatVND(catIssueCost)}</span>
                          <span className="text-muted-foreground w-12 text-right flex-shrink-0">{items.length} loại</span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs text-muted-foreground mt-3">* Chi phí xuất dùng ước tính 6 tháng dựa trên lượng tiêu thụ trung bình</p>
                </Card>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
