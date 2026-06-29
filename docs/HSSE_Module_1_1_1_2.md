# HSSE Module 1.1 & 1.2 - Chi tiết nghiệp vụ

> Document chứa thông tin chi tiết về Module 1.1 (Chính sách & Tuân thủ) và Module 1.2 (Hợp đồng HSSE)

---

## Mục lục

1. [Module 1.1: Chính sách & Tuân thủ](#module-11-chính-sách--tuân-thủ)
2. [Module 1.2: Hợp đồng HSSE](#module-12-hợp-đồng-hsse)

---

## Module 1.1: Chính sách & Tuân thủ

### 1.1.1 Mô tả nghiệp vụ

Quản lý giấy phép, kiểm định thiết bị AT nghiêm ngặt. Theo dõi trạng thái, cảnh báo hết hạn, và quản lý thông tin chi tiết của từng giấy phép.

### 1.1.2 Các trường dữ liệu

| Trường | Kiểu | Bắt buộc | Mô tả |
|---------|------|:---------:|--------|
| code | String | ✅ | Mã giấy phép (VD: "GP001") |
| name | String | ✅ | Tên giấy phép |
| type | String | ✅ | Loại giấy phép |
| licenseNumber | String | | Số giấy phép |
| issuer | String | | Đơn vị cấp |
| issueDate | Date | | Ngày cấp |
| expDate | Date | ✅ | Ngày hết hạn |
| renewalDate | Date | | Ngày gia hạn tiếp theo |
| status | String | | Trạng thái |
| scope | Array | | Phạm vi áp dụng (multi-select) |
| description | String | | Mô tả/Nội dung |
| requirements | String | | Yêu cầu thực hiện |
| fee | Number | | Phí/Running tiền (VNĐ) |
| priority | String | | Mức ưu tiên |
| daysLeft | Number | - | Số ngày còn lại (computed) |
| createdAt | Date | | Ngày tạo |

### 1.1.3 Loại giấy phép

```javascript
const licenseTypes = [
  'Giấy phép PCCC',
  'Giấy phép ATLĐ',
  'Giấy phép môi trường',
  'Giấy phép phóng xạ',
  'Kiểm định thiết bị',
  'Giấy phép xả thải',
  'Giấy phép quan trắc'
]
```

### 1.1.4 Trạng thái giấy phép

| Trạng thái | Điều kiện | Màu hiển thị |
|-------------|-----------|--------------|
| Còn hạn | daysLeft > 30 | Xanh (success) |
| Sắp hết hạn | 0 < daysLeft <= 30 | Vàng (warning) |
| Hết hạn | daysLeft <= 0 | Đỏ (error) |
| Đang chờ | status === 'Đang chờ' | Xám (grey) |

### 1.1.5 Phạm vi áp dụng

```javascript
const scopeOptions = [
  'Toàn nhà máy',
  'Khu vực A',
  'Khu vực B',
  'Phòng ban'
]
```

### 1.1.6 Mức ưu tiên

```javascript
const priorityOptions = [
  'Cao',
  'Trung bình',
  'Thấp'
]
```

### 1.1.7 Tính toán ngày còn lại

```javascript
const daysLeft = computed(() => {
  if (!expDate) return 999
  return Math.ceil((new Date(expDate) - new Date()) / (1000 * 60 * 60 * 24))
})
```

### 1.1.8 Các chức năng

- [x] CRUD giấy phép (Create, Read, Update, Delete)
- [x] Tìm kiếm theo tên, mã, số giấy phép
- [x] Lọc theo loại giấy phép
- [x] Lọc theo trạng thái
- [x] Xem chi tiết với timeline hoạt động
- [x] Đặt nhắc nhở
- [x] Xóa với xác nhận

### 1.1.9 Giao diện

**Trang chính:**
- Header: Tiêu đề + mô tả
- 4 KPI cards: Còn hiệu lực, Sắp hết hạn, Đã hết hạn, Đang chờ
- Action bar: Search, Filter loại, Filter trạng thái, Nút Thêm mới
- Data table với các cột: Mã, Tên, Loại, Đơn vị cấp, Số GP, Ngày cấp, Ngày hết hạn, Còn lại, Trạng thái, Thao tác

**Dialog Thêm/Sửa:**
- Form 2 cột
- Các trường như bảng 1.1.2
- Buttons: Hủy, Lưu mới/Cập nhật

**Dialog Chi tiết:**
- 3 cards trạng thái: Trạng thái, Ngày hết hạn, Còn lại
- 2 columns thông tin chi tiết
- Timeline nhật ký hoạt động
- Actions: Đặt nhắc nhở, Sửa, Xóa

### 1.1.10 Mock Data

```javascript
const licenses = ref([
  {
    code: 'GP001',
    name: 'Giấy phép PCCC số 123/GP-PCCC',
    type: 'Giấy phép PCCC',
    issuer: 'Cục Cảnh sát PCCC',
    licenseNumber: '123/GP-PCCC',
    issueDate: '2024-01-15',
    expDate: '2027-01-15',
    renewalDate: '2026-10-15',
    status: 'Đang hiệu lực',
    scope: ['Toàn nhà máy'],
    description: 'Giấy phép PCCC cho khu vực sản xuất chính',
    requirements: 'Kiểm tra PCCC định kỳ 6 tháng/lần',
    fee: 5000000,
    priority: 'Cao',
    daysLeft: 296,
    createdAt: '2024-01-15'
  },
  {
    code: 'GP002',
    name: 'Giấy phép ATLĐ số 456/GP-ATLD',
    type: 'Giấy phép ATLĐ',
    issuer: 'Sở LĐ-TB&XH',
    licenseNumber: '456/GP-ATLD',
    issueDate: '2025-06-01',
    expDate: '2026-05-31',
    renewalDate: '2026-03-31',
    status: 'Đang hiệu lực',
    scope: ['Toàn nhà máy'],
    description: 'Giấy phép hoạt động ATLĐ theo quy định',
    requirements: 'Đào tạo ATLĐ định kỳ cho NLĐ',
    fee: 3000000,
    priority: 'Cao',
    daysLeft: 67,
    createdAt: '2025-06-01'
  },
  {
    code: 'GP003',
    name: 'Giấy phép môi trường',
    type: 'Giấy phép môi trường',
    issuer: 'Sở TN&MT',
    licenseNumber: 'GP-MT-789',
    issueDate: '2023-03-20',
    expDate: '2026-03-20',
    renewalDate: '2026-01-20',
    status: 'Hết hạn',
    scope: ['Khu vực A', 'Khu vực B'],
    description: 'Giấy phép môi trường theo Nghị định 08/2022/NĐ-CP',
    requirements: 'Báo cáo MT hàng quý',
    fee: 10000000,
    priority: 'Cao',
    daysLeft: -4,
    createdAt: '2023-03-20'
  },
  {
    code: 'GP004',
    name: 'Kiểm định cẩu trục 10 tấn',
    type: 'Kiểm định thiết bị',
    issuer: 'Trung tâm Kiểm định',
    licenseNumber: 'KT-001',
    issueDate: '2025-04-10',
    expDate: '2026-04-10',
    renewalDate: '2026-03-10',
    status: 'Sắp hết hạn',
    scope: ['Khu vực B'],
    description: 'Kiểm định an toàn cẩu trục',
    requirements: 'Kiểm định hàng năm',
    fee: 2000000,
    priority: 'Trung bình',
    daysLeft: 16,
    createdAt: '2025-04-10'
  }
])
```

### 1.1.11 Routing

```
/nhom1/11  ->  Module11View.vue
```

---

## Module 1.2: Hợp đồng HSSE

### 1.2.1 Mô tả nghiệp vụ

Quản lý hợp đồng về môi trường, PCCC, y tế, ATLĐ. Theo dõi trạng thái, giá trị, và lịch sử hợp đồng.

### 1.2.2 Các trường dữ liệu

| Trường | Kiểu | Bắt buộc | Mô tả |
|---------|------|:---------:|--------|
| code | String | ✅ | Mã hợp đồng (VD: "HD001") |
| name | String | ✅ | Tên hợp đồng |
| type | String | ✅ | Loại hợp đồng |
| contractNumber | String | | Số hợp đồng |
| contractor | String | ✅ | Nhà thầu/Công ty |
| contractorContact | String | | Người liên hệ |
| contractorPhone | String | | Điện thoại |
| contractorEmail | String | | Email |
| signDate | Date | | Ngày ký |
| startDate | Date | | Ngày bắt đầu |
| endDate | Date | ✅ | Ngày kết thúc |
| value | Number | | Giá trị hợp đồng (VNĐ) |
| paymentMethod | String | | Phương thức thanh toán |
| status | String | | Trạng thái |
| scope | Array | | Phạm vi áp dụng (multi-select) |
| description | String | | Mô tả/Nội dung công việc |
| scopeOfWork | String | | Phạm vi công việc |
| deliveryDate | Date | | Ngày nghiệm thu |
| warranty | String | | Bảo hành |
| priority | String | | Mức ưu tiên |
| daysLeft | Number | - | Số ngày còn lại (computed) |

### 1.2.3 Loại hợp đồng

```javascript
const contractTypes = [
  'Môi trường',
  'PCCC',
  'Y tế',
  'ATLĐ',
  'Vệ sinh',
  'An ninh',
  'Khác'
]
```

### 1.2.4 Trạng thái hợp đồng

| Trạng thái | Điều kiện | Màu hiển thị |
|-------------|-----------|--------------|
| Đang hiệu lực | daysLeft > 30 | Xanh (success) |
| Sắp hết hạn | 0 < daysLeft <= 30 | Vàng (warning) |
| Hết hạn | daysLeft <= 0 | Đỏ (error) |
| Đang đàm phán | status === 'Đang đàm phán' | Xám (grey) |

### 1.2.5 Phương thức thanh toán

```javascript
const paymentMethods = [
  'Chuyển khoản',
  'Tiền mặt',
  'Công nợ'
]
```

### 1.2.6 Phạm vi áp dụng

```javascript
const scopeOptions = [
  'Toàn nhà máy',
  'Khu vực A',
  'Khu vực B',
  'Phòng ban'
]
```

### 1.2.7 Mức ưu tiên

```javascript
const priorityOptions = [
  'Cao',
  'Trung bình',
  'Thấp'
]
```

### 1.2.8 Tính toán

```javascript
// Số ngày còn lại
const daysLeft = computed(() => {
  if (!endDate) return 999
  return Math.ceil((new Date(endDate) - new Date()) / (1000 * 60 * 60 * 24))
})

// Tổng giá trị hợp đồng
const totalValue = computed(() => {
  return contracts.value.reduce((sum, c) => sum + c.value, 0)
})

// Format tiền tệ
const formatCurrency = (value) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)
}
```

### 1.2.9 Các chức năng

- [x] CRUD hợp đồng
- [x] Tìm kiếm theo tên, mã, nhà thầu
- [x] Lọc theo loại hợp đồng
- [x] Lọc theo trạng thái
- [x] Thống kê theo trạng thái
- [x] Thống kê tổng giá trị
- [x] Xem chi tiết với timeline lịch sử
- [x] Đặt nhắc nhở
- [x] Xóa với xác nhận

### 1.2.10 Giao diện

**Trang chính:**
- Header: Tiêu đề + mô tả
- 4 KPI cards: Đang hiệu lực, Sắp hết hạn, Đã hết hạn, Tổng giá trị
- Action bar: Search, Filter loại, Filter trạng thái, Nút Thêm hợp đồng
- Data table với các cột: Mã HĐ, Tên, Loại, Nhà thầu, Giá trị, Ngày ký, Hết hạn, Còn lại, Trạng thái, Thao tác

**Dialog Thêm/Sửa:**
- Form 2 cột với 20 trường
- Buttons: Hủy, Lưu mới/Cập nhật

**Dialog Chi tiết:**
- 3 cards: Trạng thái, Giá trị, Còn lại
- 2 columns: Thông tin hợp đồng, Thông tin nhà thầu
- 2 columns: Mô tả, Phạm vi công việc
- 4 columns: Phạm vi, Ngày nghiệm thu, Bảo hành, Mức ưu tiên
- Timeline lịch sử hợp đồng
- Actions: Đặt nhắc nhở, Sửa, Xóa

### 1.2.11 Mock Data

```javascript
const contracts = ref([
  {
    code: 'HD001',
    name: 'Hợp đồng thu gom chất thải nguy hại',
    type: 'Môi trường',
    contractNumber: 'MT/2025/001',
    contractor: 'Công ty TNHH MTV Môi trường Xanh',
    contractorContact: 'Nguyễn Văn Xanh',
    contractorPhone: '0901234567',
    contractorEmail: 'xanh@moitruong.vn',
    signDate: '2025-01-15',
    startDate: '2025-02-01',
    endDate: '2026-01-15',
    value: 120000000,
    paymentMethod: 'Chuyển khoản',
    status: 'Đang hiệu lực',
    scope: ['Toàn nhà máy'],
    description: 'Thu gom và xử lý chất thải nguy hại theo quy định',
    scopeOfWork: 'Thu gom chất thải nguy hại 2 tháng/lần, vận chuyển đến cơ sở xử lý được cấp phép',
    deliveryDate: '2026-01-15',
    warranty: '12 tháng',
    priority: 'Cao',
    daysLeft: 296
  },
  {
    code: 'HD002',
    name: 'Dịch vụ kiểm tra PCCC hàng năm',
    type: 'PCCC',
    contractNumber: 'PCCC/2025/002',
    contractor: 'Công ty PCCC An toàn Việt',
    contractorContact: 'Trần Thị An',
    contractorPhone: '0912345678',
    contractorEmail: 'antoan@pccc.vn',
    signDate: '2025-03-01',
    startDate: '2025-03-15',
    endDate: '2026-03-01',
    value: 85000000,
    paymentMethod: 'Chuyển khoản',
    status: 'Hết hạn',
    scope: ['Toàn nhà máy'],
    description: 'Kiểm tra, bảo dưỡng hệ thống PCCC định kỳ',
    scopeOfWork: 'Kiểm tra hệ thống báo cháy, chữa cháy, thay thế linh kiện hết hạn',
    deliveryDate: '2026-03-01',
    warranty: '6 tháng',
    priority: 'Cao',
    daysLeft: -24
  },
  {
    code: 'HD003',
    name: 'Khám sức khỏe định kỳ cho NLĐ',
    type: 'Y tế',
    contractNumber: 'YT/2025/003',
    contractor: 'Bệnh viện Đa khoa Sài Gòn',
    contractorContact: 'BS. Lê Hoàng Nam',
    contractorPhone: '02812345678',
    contractorEmail: 'nam@bvdk.vn',
    signDate: '2025-06-20',
    startDate: '2025-07-01',
    endDate: '2026-06-20',
    value: 200000000,
    paymentMethod: 'Chuyển khoản',
    status: 'Đang hiệu lực',
    scope: ['Toàn nhà máy'],
    description: 'Khám sức khỏe định kỳ cho toàn bộ NLĐ',
    scopeOfWork: 'Khám sức khỏe tổng quát, xét nghiệm máu, chụp X-quang, điện tim',
    deliveryDate: '2026-06-20',
    warranty: '',
    priority: 'Cao',
    daysLeft: 422
  },
  {
    code: 'HD004',
    name: 'Đào tạo an toàn lao động chuyên ngành',
    type: 'ATLĐ',
    contractNumber: 'ATLD/2025/004',
    contractor: 'Trung tâm Đào tạo ATLĐ Việt Nam',
    contractorContact: 'TS. Phạm Văn Hùng',
    contractorPhone: '0945678901',
    contractorEmail: 'hung@datld.vn',
    signDate: '2025-08-10',
    startDate: '2025-09-01',
    endDate: '2025-12-31',
    value: 45000000,
    paymentMethod: 'Chuyển khoản',
    status: 'Hết hạn',
    scope: ['Khu vực A', 'Khu vực B'],
    description: 'Đào tạo ATLĐ cho 50 nhân viên mới',
    scopeOfWork: 'Đào tạo lý thuyết và thực hành, cấp chứng chỉ',
    deliveryDate: '2025-12-31',
    warranty: '',
    priority: 'Trung bình',
    daysLeft: -115
  },
  {
    code: 'HD005',
    name: 'Bảo trì hệ thống PCCC',
    type: 'PCCC',
    contractNumber: 'PCCC/2025/005',
    contractor: 'Công ty CP Thiết bị PCCC Duyên Hà',
    contractorContact: 'Hoàng Văn Duy',
    contractorPhone: '0934567890',
    contractorEmail: 'duy@duyenhapccc.vn',
    signDate: '2025-09-01',
    startDate: '2025-09-15',
    endDate: '2026-09-01',
    value: 60000000,
    paymentMethod: 'Công nợ',
    status: 'Đang hiệu lực',
    scope: ['Khu vực A'],
    description: 'Bảo trì, kiểm tra hệ thống PCCC tự động',
    scopeOfWork: 'Kiểm tra định kỳ hàng tháng, thay thế đầu báo cháy, bình chữa cháy',
    deliveryDate: '2026-09-01',
    warranty: '12 tháng',
    priority: 'Trung bình',
    daysLeft: 525
  },
  {
    code: 'HD006',
    name: 'Vệ sinh công nghiệp',
    type: 'Vệ sinh',
    contractNumber: 'VS/2025/006',
    contractor: 'Dịch vụ VS Hòa Bình',
    contractorContact: 'Bà Nguyễn Thị Hòa',
    contractorPhone: '0967890123',
    contractorEmail: 'hoa@vesinhhb.vn',
    signDate: '2025-10-01',
    startDate: '2025-10-15',
    endDate: '2026-10-01',
    value: 36000000,
    paymentMethod: 'Chuyển khoản',
    status: 'Đang hiệu lực',
    scope: ['Toàn nhà máy'],
    description: 'Vệ sinh khu vực văn phòng và nhà xưởng',
    scopeOfWork: 'Vệ sinh hàng ngày văn phòng, vệ sinh tổng thể nhà xưởng hàng tuần',
    deliveryDate: '2026-10-01',
    warranty: '',
    priority: 'Thấp',
    daysLeft: 555
  },
  {
    code: 'HD007',
    name: 'An ninh bảo vệ',
    type: 'An ninh',
    contractNumber: 'AN/2025/007',
    contractor: 'Công ty TNHH DV Bảo vệ Thanh Bình',
    contractorContact: 'Đại tá Trần Thanh Bình',
    contractorPhone: '0912341234',
    contractorEmail: 'binh@baove.vn',
    signDate: '2025-11-01',
    startDate: '2025-11-15',
    endDate: '2026-11-01',
    value: 180000000,
    paymentMethod: 'Chuyển khoản',
    status: 'Đang hiệu lực',
    scope: ['Toàn nhà máy'],
    description: 'Dịch vụ bảo vệ 24/7',
    scopeOfWork: 'Cử 6 nhân viên bảo vệ trực 3 ca, tuần tra kiểm soát ra vào',
    deliveryDate: '2026-11-01',
    warranty: '',
    priority: 'Cao',
    daysLeft: 585
  }
])
```

### 1.2.12 Routing

```
/nhom1/12  ->  Module12View.vue
```

---

## So sánh Module 1.1 và 1.2

| Đặc điểm | Module 1.1 (Giấy phép) | Module 1.2 (Hợp đồng) |
|-----------|------------------------|------------------------|
| **Đối tượng** | Giấy phép, kiểm định | Hợp đồng dịch vụ |
| **Số trường** | 16 trường chính | 20 trường chính |
| **Thông tin bên thứ 3** | Đơn vị cấp (issuer) | Nhà thầu đầy đủ (contact, phone, email) |
| **Tài chính** | Phí (fee) | Giá trị (value), Phương thức thanh toán |
| **Bảo hành** | Không | Có (warranty) |
| **Nghiệm thu** | Không | Có (deliveryDate) |
| **KPI đặc biệt** | 4 cards (theo trạng thái) | 4 cards (+ tổng giá trị) |

---

## UI/UX Design System

### CSS Classes

```css
.page-container {
  padding: 24px;
}

.page-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.page-subtitle {
  color: #666;
  margin-top: 4px;
}

.hsse-card {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

.action-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  flex-wrap: wrap;
}

.detail-card {
  background: #f5f5f5;
  padding: 16px;
  border-radius: 8px;
  text-align: center;
}

.detail-card.success-bg { background: #E8F5E9; }
.detail-card.warning-bg { background: #FFF3E0; }
.detail-card.error-bg { background: #FFEBEE; }

.detail-label {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.detail-value {
  font-weight: 600;
  color: #333;
}

.detail-section {
  margin-bottom: 16px;
}

.detail-section-title {
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
  font-size: 14px;
}

.detail-section-content {
  color: #666;
  font-size: 14px;
  line-height: 1.6;
}
```

### Vuetify Components

```javascript
// Layout
v-card, v-row, v-col

// Table
v-data-table

// Form
v-text-field, v-textarea, v-select, v-slider

// Actions
v-btn, v-icon-btn

// Feedback
v-chip, v-snackbar, v-alert

// Dialog
v-dialog

// Navigation
v-tabs

// Timeline
v-timeline, v-timeline-item
```

---

## Hướng dẫn tái tạo

### 1. Module 1.1 cần đảm bảo:
- [ ] Form với 16 trường như bảng 1.1.2
- [ ] Tự động tính daysLeft từ expDate
- [ ] Auto-generate code (GP001, GP002, ...)
- [ ] Lọc theo type và status
- [ ] Dialog chi tiết với timeline
- [ ] Snackbar thông báo khi đặt nhắc nhở

### 2. Module 1.2 cần đảm bảo:
- [ ] Form với 20 trường như bảng 1.2.2
- [ ] Tự động tính daysLeft từ endDate
- [ ] Auto-generate code (HD001, HD002, ...)
- [ ] Tính tổng giá trị hợp đồng
- [ ] Format tiền tệ VNĐ
- [ ] Dialog chi tiết với thông tin nhà thầu đầy đủ

### 3. Dependencies

```json
{
  "vue": "^3.5.0",
  "vue-router": "^4.0.0",
  "vuetify": "^4.0.0"
}
```

---

*Document được tạo: 2026-05-28*
*Phiên bản: 1.0*
