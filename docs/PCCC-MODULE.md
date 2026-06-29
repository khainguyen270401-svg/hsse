# Module PCCC - Phòng cháy chữa cháy

> **Phiên bản:** 1.0
> **Ngày phát hành:** 2026-05-28
> **Trạng thái:** Đang phát triển

---

## 1. Giới thiệu tổng quan

**Module PCCC (Phòng cháy chữa cháy)** là một phần của hệ thống quản lý HSSE (An toàn - Sức khỏe - Môi trường), được thiết kế để quản lý toàn diện các hoạt động liên quan đến phòng cháy chữa cháy trong doanh nghiệp.

### 1.1 Vị trí trong hệ thống

```
HSSE App
├── Quản lý Rủi ro
├── Sự cố & Tai nạn
├── Theo dõi CAPA
├── Giấy phép Làm việc
├── Kiểm tra Hiện trường
├── Nhân sự & Năng lực
├── Đào tạo HSSE
├── Bảo hộ Lao động
├── Sức khỏe Nghề nghiệp
├── Quan trắc Môi trường
├── Trình ký Điện tử
└── Phòng cháy chữa cháy (PCCC) ← Mới
```

---

## 2. Mục tiêu

| Mục tiêu | Mô tả |
|-----------|--------|
| **Tuân thủ pháp luật** | Đáp ứng các quy định về PCCC theo Nghị định 136/2020/NĐ-CP |
| **Quản lý thiết bị** | Theo dõi tình trạng, lịch bảo trì thiết bị PCCC |
| **Phòng ngừa** | Kiểm tra định kỳ, phát hiện vi phạm sớm |
| **Ứng phó sự cố** | Ghi nhận, điều tra và xử lý sự cố cháy |
| **Đào tạo** | Quản lý diễn tập PCCC định kỳ |

---

## 3. Các tính năng chính

### 3.1. Dashboard tổng quan

**4 KPI cards** hiển thị tức thì:
- **Tổng thiết bị** - Số lượng thiết bị PCCC đang quản lý
- **Sẵn sàng (%)** - Tỷ lệ thiết bị hoạt động tốt
- **Cần bảo dưỡng** - Số thiết bị cần bảo trì, hết hạn, hỏng
- **Sự cố** - Số sự cố trong tháng và đang xử lý

**4 tabs điều hướng:**
- Tổng quan (Overview)
- Thiết bị (Devices)
- Kiểm tra (Inspections)
- Sự cố (Incidents)

### 3.2. Quản lý thiết bị PCCC

| Tính năng | Chi tiết |
|------------|----------|
| **Danh mục thiết bị** | Bình chữa cháy (CO2, bột, foam, nước), sprinkler, bơm, van, đầu báo khói/nhiệt, đèn exit... |
| **Mã thiết bị** | Mã duy nhất theo quy chuẩn (VD: PCCC-EX-CO2-001) |
| **Vị trí** | Tòa nhà, tầng, khu vực cụ thể |
| **Tình trạng** | Hoạt động tốt / Cần bảo dưỡng / Hỏng / Hết hạn |
| **Lịch bảo trì** | Tự động nhắc nhở trước 30 ngày |

**Các loại thiết bị được hỗ trợ:**

```
├── Bình chữa cháy
│   ├── Bình CO2 (extinguisher_co2)
│   ├── Bình bột (extinguisher_powder)
│   ├── Bình foam (extinguisher_foam)
│   └── Bình nước (extinguisher_water)
├── Hệ thống chữa cháy
│   ├── Đầu phun sprinkler (sprinkler)
│   ├── Bơm chữa cháy (fire_pump)
│   ├── Van chữa cháy (fire_valve)
│   └── Họng nước (hose_reel)
├── Hệ thống báo cháy
│   ├── Đầu báo khói (smoke_detector)
│   ├── Đầu báo nhiệt (heat_detector)
│   └── Bảng điều khiển (fire_alarm_panel)
└── Thiết bị chiếu sáng
    ├── Đèn exit (exit_light)
    └── Đèn chiếu sáng sự cố (emergency_light)
```

### 3.3. Kiểm tra PCCC

| Loại kiểm tra | Mục đích |
|----------------|----------|
| **Định kỳ (scheduled)** | Kiểm tra theo lịch trình (tháng/quý) |
| **Đột xuất (surprise)** | Kiểm tra không báo trước |
| **Sau sự cố (post_incident)** | Kiểm tra sau khi xảy ra sự cố |

**Kết quả kiểm tra:**
- **Đạt (pass)** - Tất cả tiêu chí đều đạt
- **Không đạt (fail)** - Có vi phạm nghiêm trọng
- **Có điều kiện (conditional)** - Đạt nhưng cần khắc phục một số điểm

### 3.4. Quản lý sự cố cháy

| Thông tin | Mô tả |
|-----------|--------|
| **Phân loại** | Cháy, khói, báo động giả, còi báo kích hoạt |
| **Mức độ nghiêm trọng** | Nhẹ, Trung bình, Nghiêm trọng, Thảm họa |
| **Thiệt hại** | Về người (tử vong/thương tích), về tài sản (mô tả + chi phí) |
| **Điều tra** | Ghi nhận nguyên nhân, kết luận điều tra |

### 3.5. Diễn tập PCCC

| Loại | Mô tả |
|------|--------|
| **Sơ tán (evacuation)** | Diễn tập sơ tán khẩn cấp |
| **Chữa cháy (fire_suppression)** | Sử dụng thiết bị chữa cháy |
| **Kết hợp (combined)** | Kết hợp sơ tán và chữa cháy |
| **Lớp học (classroom)** | Đào tạo lý thuyết PCCC |

---

## 4. Kiến trúc dữ liệu

### 4.1. Entity Relationship

```mermaid
erDiagram
    PCCCInspection ||--o{ PCCCDevice : checks
    PCCCIncident }o--|| PCCCInspection : linked_to
    PCCCDevice ||--o{ MaintenanceLog : has
    PCCCDrill ||--o{ DrillParticipant : has
```

### 4.2. Data Models

#### PCCCDevice
```typescript
interface PCCCDevice {
  id: string;
  code: string;                    // Mã thiết bị (VD: PCCC-EX-CO2-001)
  name: string;                    // Tên thiết bị
  type: PCCCDeviceType;            // Loại thiết bị
  model: string;                   // Model
  manufacturer: string;             // Hãng sản xuất
  serialNumber: string;            // Số serial
  location: {
    building: string;             // Tòa nhà
    floor: string;                // Tầng
    area: string;                 // Khu vực
  };
  installDate: string;            // Ngày lắp đặt
  expiryDate: string;             // Ngày hết hạn
  lastMaintenanceDate: string;    // Ngày bảo trì cuối
  nextMaintenanceDate: string;   // Ngày bảo trì tiếp
  status: PCCCDeviceStatus;       // Tình trạng
  capacity?: number;              // Dung tích (kg/L)
  pressure?: number;              // Áp suất (PSI)
}
```

#### PCCCInspection
```typescript
interface PCCCInspection {
  id: string;
  code: string;                    // Mã phiên kiểm tra
  type: PCCCInspectionType;        // Loại kiểm tra
  scheduledDate: string;           // Ngày dự kiến
  conductedDate?: string;         // Ngày thực hiện
  inspector: {
    id: string;
    name: string;
    certificate?: string;          // Chứng chỉ PCCC
  };
  location: {
    building: string;
    floor: string;
    area: string;
  };
  result?: PCCCInspectionResult;  // Kết quả
  status: PCCCInspectionStatus;    // Trạng thái
  violations: number;             // Số vi phạm
  devicesChecked: number;          // Số thiết bị đã kiểm tra
  notes?: string;                 // Ghi chú
}
```

#### PCCCIncident
```typescript
interface PCCCIncident {
  id: string;
  code: string;                    // Mã sự cố
  incidentDate: string;            // Ngày xảy ra
  incidentTime: string;           // Giờ xảy ra
  location: {
    building: string;
    floor: string;
    area: string;
  };
  type: PCCCIncidentType;         // Loại sự cố
  severity: PCCCIncidentSeverity;   // Mức độ nghiêm trọng
  cause: string;                   // Nguyên nhân
  casualties: {
    deaths: number;               // Tử vong
    injuries: number;             // Thương tích
  };
  propertyDamage: {
    description: string;
    estimatedCost: number;         // Chi phí ước tính (VND)
  };
  status: PCCCIncidentStatus;      // Trạng thái
  investigationNotes?: string;    // Kết quả điều tra
}
```

---

## 5. Cấu trúc thư mục

```
src/app/
├── components/
│   ├── PCCCTypes.tsx              # Types, labels, mock data
│   ├── PCCCDashboard.tsx          # Dashboard chính
│   ├── PCCCDeviceDetail.tsx       # Modal chi tiết thiết bị
│   ├── PCCCInspectionDetail.tsx   # Modal chi tiết kiểm tra
│   └── PCCCIncidentDetail.tsx     # Modal chi tiết sự cố
├── services/
│   └── PCCCService.ts             # Business logic, helper functions
└── App.tsx                        # Main app (updated)
```

---

## 6. Giao diện người dùng

### 6.1. Dashboard PCCC

```
┌─────────────────────────────────────────────────────────────┐
│ 🔥 Phòng cháy chữa cháy                                    │
│    Quản lý thiết bị PCCC - Kiểm tra - Sự cố - Diễn tập     │
├─────────────────────────────────────────────────────────────┤
│ [+ Thiết bị mới] [Lên lịch kiểm tra] [⚠️ Báo sự cố]       │
├─────────────────────────────────────────────────────────────┤
│ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐           │
│ │ 🔧      │ │ ✅      │ │ ⚠️      │ │ 🔥      │           │
│ │ Thiết bị│ │ Sẵn sàng│ │ Cần bảo │ │ Sự cố   │           │
│ │   10    │ │   70%   │ │    3    │ │   2     │           │
│ └─────────┘ └─────────┘ └─────────┘ └─────────┘           │
├─────────────────────────────────────────────────────────────┤
│ [Tổng quan] [Thiết bị] [Kiểm tra] [Sự cố]                │
├─────────────────────────────────────────────────────────────┤
│ Tab "Tổng quan":                                           │
│ ┌─────────────────────────┐ ┌─────────────────────────┐    │
│ │ Thiết bị cần bảo dưỡng │ │ Lịch kiểm tra sắp tới  │    │
│ │ • Bình bột #002 - Hết   │ │ • KT-2026-002 - 15/06  │    │
│ │ • Bình CO2 #006 - Hỏng  │ │ • KT-2026-005 - 01/07  │    │
│ └─────────────────────────┘ └─────────────────────────┘    │
│ ┌─────────────────────────┐ ┌─────────────────────────┐    │
│ │ Sự cố gần đây          │ │ Diễn tập PCCC          │    │
│ │ • PCCC-2026-001 - Nhẹ  │ │ • DN-2026-002 - 20/07   │    │
│ │ • PCCC-2026-002 - TB   │ │ • DN-2026-003 - 10/06   │    │
│ └─────────────────────────┘ └─────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

### 6.2. Modal chi tiết thiết bị

```
┌─────────────────────────────────────────────────────────────┐
│ 🔧 Bình chữa cháy CO2 - Tầng 1                    [X]      │
├─────────────────────────────────────────────────────────────┤
│ ✅ Hoạt động tốt    |    Bình CO2                         │
├─────────────────────────────────────────────────────────────┤
│ ┌──────────────────┐  ┌──────────────────┐                │
│ │ Hãng: Tyco       │  │ Model: ABC 5kg   │                │
│ │ Serial: TC-...   │  │ Dung tích: 5kg   │                │
│ └──────────────────┘  └──────────────────┘                │
├─────────────────────────────────────────────────────────────┤
│ 📍 Vị trí lắp đặt                                        │
│ Tòa nhà: Nhà máy A | Tầng: Tầng 1 | Khu vực: Hành lang   │
├─────────────────────────────────────────────────────────────┤
│ 🔧 Lịch bảo trì                                          │
│ ┌──────────────────────┐ ┌──────────────────────┐          │
│ │ 📅 Ngày hết hạn    │ │ ⏰ Bảo trì tiếp     │          │
│ │ 2027-01-15         │ │ 2026-01-15          │          │
│ │ Còn 595 ngày       │ │ Còn 232 ngày        │          │
│ └──────────────────────┘ └──────────────────────┘          │
├─────────────────────────────────────────────────────────────┤
│ [Chỉnh sửa]              [Ghi nhận bảo trì]              │
└─────────────────────────────────────────────────────────────┘
```

---

## 7. Kết nối với các module khác

| Module | Điểm kết nối |
|--------|-------------|
| **CAPA** | Tạo CAPA từ sự cố PCCC khi cần hành động khắc phục |
| **Signing Workflow** | Biên bản kiểm tra PCCC cần ký số để lưu trữ |
| **Incident** | Sự cố cháy có thể liên kết với incident chung của hệ thống |

---

## 8. Mock data (Development)

Module đi kèm với mock data cho development và testing:

| Loại | Số lượng | Mô tả |
|------|----------|--------|
| Thiết bị PCCC | 10 | Các loại: bình CO2, bình bột, đầu báo khói... |
| Phiên kiểm tra | 5 | 3 đã hoàn thành, 2 sắp tới |
| Sự cố cháy | 3 | Các mức độ: nhẹ, trung bình |
| Diễn tập PCCC | 3 | 1 đã đánh giá, 2 sắp tới |

---

## 9. Roadmap

| Ưu tiên | Tính năng | Trạng thái |
|---------|-----------|------------|
| Cao | Form thêm thiết bị mới | Cần implement |
| Cao | Form tạo kiểm tra PCCC | Cần implement |
| Cao | Form báo sự cố cháy | Cần implement |
| Cao | Lưu dữ liệu (state management) | Cần implement |
| Trung bình | QR code scanning | Tương lai |
| Trung bình | Xuất báo cáo PDF/Excel | Tương lai |
| Trung bình | Nhắc nhở tự động (notifications) | Tương lai |
| Thấp | Tích hợp cảm biến IoT | Tương lai |
| Thấp | Bản đồ vị trí thiết bị | Tương lai |

---

## 10. Phiên bản & lịch sử thay đổi

| Phiên bản | Ngày | Mô tả |
|-----------|------|--------|
| 1.0 | 2026-05-28 | Phát hành ban đầu với Dashboard, thiết bị, kiểm tra, sự cố |

---

## 11. Quy định pháp lý liên quan

- **Nghị định 136/2020/NĐ-CP** - Quy định về phòng cháy chữa cháy
- **Thông tư 16/2021/TT-BCA** - Quy định tiêu chuẩn thiết bị PCCC
- **Luật PCCC sửa đổi** - Các quy định về PCCC cho doanh nghiệp

---

## 12. Hướng dẫn sử dụng

### 12.1. Thêm thiết bị mới
1. Vào tab PCCC
2. Nhấn nút "Thêm thiết bị mới"
3. Điền thông tin thiết bị
4. Nhấn "Lưu"

### 12.2. Tạo lịch kiểm tra
1. Vào tab PCCC
2. Nhấn nút "Lên lịch kiểm tra"
3. Chọn loại kiểm tra, địa điểm, người kiểm tra
4. Nhấn "Tạo"

### 12.3. Báo sự cố
1. Nhấn nút "Báo sự cố"
2. Điền thông tin sự cố (ngày, giờ, địa điểm, mức độ)
3. Mô tả nguyên nhân ban đầu
4. Nhấn "Báo cáo"

---

## 13. Liên hệ hỗ trợ

- **Phòng ATMT:** Bộ phận An toàn - Môi trường
- **Hotline PCCC:** [Số điện thoại công ty]
- **Email:** [email-hsse@congty.vn]
