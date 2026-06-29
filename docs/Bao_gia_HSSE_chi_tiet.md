# BÁO GIÁ HSSE CHI TIẾT - MÔ TẢ TÍNH NĂNG

## PHẦN 1: MODULE NHÂN SỰ VÀ NĂNG LỰC

### 1.1 Tính năng đã có trong hệ thống

#### A. Quản lý Hồ sơ Nhân viên
- [x] Danh sách nhân viên với thông tin cá nhân
- [x] Phân loại sức khỏe (Loại I - V)
- [x] Chứng chỉ và thời hạn
- [x] Đào tạo đã tham gia
- [x] Bệnh nghề nghiệp (BNN)
- [x] Rủi ro được giao

#### B. Kế hoạch & Lịch sử Khám Sức khỏe NLĐ
- [x] Tab "Kế hoạch & Đợt khám" - Quản lý các đợt khám
- [x] Tab "Lịch sử Khám" - Theo dõi lịch sử khám của NLĐ
- [x] Tab "Theo dõi SK Cá nhân" - Xu hướng sức khỏe
- [x] Tab "Thống kê & Báo cáo" - Báo cáo tổng hợp

#### C. Các loại khám đã hỗ trợ
- [x] Khám tuyển dụng (initial)
- [x] Khám định kỳ (periodic)
- [x] Khám sau TNLĐ (post_accident)
- [x] Khám chuyển vị trí (transfer)
- [x] Khám bệnh nghề nghiệp (occ_disease)

---

### 1.2 Tính năng CÒN THIẾU cần bổ sung

#### A. Bổ sung Module Bảo hộ Lao động (BHLĐ/PPE)

Mặc dù đã có `PPEDashboard.tsx`, cần mở rộng thêm:

| STT | Tính năng | Mô tả chi tiết | Ưu tiên |
|-----|------------|----------------|----------|
| 1 | Quản lý kho BHLĐ | Tồn kho, vị trí lưu trữ, nhà cung cấp | Cao |
| 2 | Cấp phát BHLĐ | Phiếu cấp phát, theo dõi cấp phát, ngày hết hạn | Cao |
| 3 | Kiểm tra BHLĐ | Lên lịch kiểm tra định kỳ, kết quả kiểm tra | Cao |
| 4 | Bảo trì BHLĐ | Lịch sử bảo trì, chi phí bảo trì | Trung bình |
| 5 | Nhà cung cấp BHLĐ | Danh sách NCC, đánh giá, sản phẩm | Trung bình |
| 6 | Báo cáo BHLĐ | Tổng hợp tồn kho, chi phí, vi phạm | Trung bình |

#### B. Module Rủi ro và BHLĐ (Bổ sung)

| STT | Tính năng | Mô tả chi tiết | Ưu tiên |
|-----|------------|----------------|----------|
| 1 | Ma trận Phân công BHLĐ | Gán BHLĐ theo vị trí/công việc | Cao |
| 2 | Cảnh báo Hết hạn BHLĐ | Thông báo trước khi BHLĐ hết hạn | Cao |
| 3 | Lịch sử Sử dụng BHLĐ | Theo dõi quá trình sử dụng của từng CBNV | Trung bình |
| 4 | Yêu cầu Cấp phát Mới | CBNV đề xuất cấp phát BHLĐ | Trung bình |
| 5 | Quy trình Xử lý Mất/Hỏng BHLĐ | Báo cáo, xử lý bồi thường | Trung bình |

#### C. Module Phân loại Sức khỏe NLĐ

| STT | Tính năng | Mô tả chi tiết | Ưu tiên |
|-----|------------|----------------|----------|
| 1 | Tự động Tạo Kế hoạch KSK | Theo QĐ 32/2023/QĐ-BHXH | Cao |
| 2 | Phân loại BNN theo Danh mục | Đối chiếu QĐ 965/2019/BYT | Cao |
| 3 | Theo dõi Điều trị BNN | Quá trình điều trị, thuốc | Trung bình |
| 4 | Bồi thường BNN | Tính toán, quản lý hồ sơ bồi thường | Trung bình |
| 5 | Cảnh báo Tái khám | NLĐ cần tái khám theo lịch | Cao |

#### D. Module Đào tạo & Chứng chỉ

| STT | Tính năng | Mô tả chi tiết | Ưu tiên |
|-----|------------|----------------|----------|
| 1 | Quản lý Chứng chỉ | Lưu trữ, gia hạn, cảnh báo | Cao |
| 2 | Lịch sử Đào tạo | Theo dõi đào tạo qua các năm | Cao |
| 3 | Yêu cầu Đào tạo | CBNV đề xuất khóa học | Trung bình |
| 4 | Ma trận Năng lực | Đánh giá năng lực CBNV theo vị trí | Trung bình |
| 5 | Báo cáo Đào tạo | Tổng hợp chi phí, kết quả | Trung bình |

---

## PHẦN 2: BẢO HỘ LAO ĐỘNG (BHLĐ)

### 2.1 Tính năng đã có (PPEDashboard.tsx)

- [x] PPE Catalog - Danh mục trang bị BHLĐ
- [x] PPE Issuance - Phiếu cấp phát
- [x] PPE Matrix - Ma trận phân công BHLĐ
- [x] PPE Inventory - Tồn kho
- [x] PPE Lifecycle - Vòng đời trang bị
- [x] PPE Reports - Báo cáo thống kê

### 2.2 Tính năng CÒN THIẾU

| STT | Tính năng | Mô tả | Ưu tiên |
|-----|------------|--------|----------|
| 1 | **Kho BHLĐ Nâng cao** | Quản lý kho theo vị trí, khu vực | Cao |
| 2 | **Kiểm tra BHLĐ định kỳ** | Lịch kiểm tra, kết quả, xử lý vi phạm | Cao |
| 3 | **Bảo trì BHLĐ** | Lịch bảo trì, chi phí, nhà cung cấp | Trung bình |
| 4 | **Cấp phát theo quy trình** | Workflow phê duyệt cấp phát | Trung bình |
| 5 | **In mã vạch/QR** | Quản lý thiết bị bằng mã vạch | Trung bình |

---

## PHẦN 3: RỦI RO VÀ TAI NẠN

### 3.1 Tính năng đã có

- [x] Quản lý Rủi ro
- [x] Sự cố & Tai nạn Lao động (TNLĐ)
- [x] CAPA - Corrective Action

### 3.2 Tính năng CÒN THIẾU

| STT | Tính năng | Mô tả | Ưu tiên |
|-----|------------|--------|----------|
| 1 | **Theo dõi TNLĐ Chi tiết** | Hồ sơ TNLĐ đầy đủ | Cao |
| 2 | **Phân loại Mức độ TNLĐ** | Theo Thông tư 28/2016/TT-BYT | Cao |
| 3 | **Chi phí TNLĐ** | Theo dõi chi phí điều trị, bồi thường | Cao |
| 4 | **Điều tra Nguyên nhân** | Công cụ Root Cause Analysis | Trung bình |
| 5 | **Dashboard An toàn** | KPIs, biểu đồ xu hướng | Trung bình |

---

## PHẦN 4: PHÒNG CHÁY CHỮA CHÁY (PCCC)

### 4.1 Tính năng Đã hoàn thiện

- [x] Quản lý Thiết bị PCCC
- [x] Kiểm tra PCCC
- [x] Sự cố PCCC
- [x] Diễn tập PCCC
- [x] Dashboard tổng quan
- [x] **THÊM MỚI SỰ CỐ** (PCCCIncidentForm.tsx)
- [x] **THÊM MỚI THIẾT BỊ** (PCCCDeviceForm.tsx)
- [x] **LÊN LỊCH KIỂM TRA** (PCCCInspectionForm.tsx)

### 4.2 Tính năng CÒN THIẾU

| STT | Tính năng | Mô tả | Ưu tiên |
|-----|------------|--------|----------|
| 1 | **Quản lý Giấy phép PCCC** | Theo dõi thời hạn, gia hạn | Cao |
| 2 | **Báo cáo PCCC định kỳ** | Xuất báo cáo theo quy định | Trung bình |
| 3 | **Cảnh báo Thiết bị** | SMS/Email khi thiết bị cần bảo trì | Trung bình |

---

## PHẦN 5: CÁC MODULE KHÁC

### 5.1 Giấy phép Làm việc

| STT | Tính năng | Mô tả | Ưu tiên |
|-----|------------|--------|----------|
| 1 | Workflow Phê duyệt | Quy trình duyệt GPVL | Cao |
| 2 | Gia hạn GPVL | Tự động nhắc gia hạn | Trung bình |
| 3 | Chữ ký điện tử | Ký số trên GPVL | Trung bình |

### 5.2 Kiểm tra Hiện trường

| STT | Tính năng | Mô tả | Ưu tiên |
|-----|------------|--------|----------|
| 1 | Checklist Động | Theo loại hình kiểm tra | Cao |
| 2 | Ảnh/Chứng từ | Đính kèm bằng chứng | Trung bình |
| 3 | Cảnh báo Vi phạm | Thông báo SMS/Email | Trung bình |

### 5.3 Quan trắc Môi trường

| STT | Tính năng | Mô tả | Ưu tiên |
|-----|------------|--------|----------|
| 1 | Dữ liệu Quan trắc | Nhập liệu, biểu đồ | Cao |
| 2 | Cảnh báo Ngưỡng | SMS/Email khi vượt quy chuẩn | Cao |
| 3 | Báo cáo Môi trường | Xuất báo cáo định kỳ | Trung bình |

---

## TỔNG HỢP CHI PHÍ PHÁT TRIỂN

### Module Nhân Sự & Năng lực (Mở rộng)
| STT | Hạng mục | Giờ ước tính | Ghi chú |
|-----|----------|--------------|----------|
| 1 | Module BHLĐ Nâng cao | 40h | Kho, kiểm tra, bảo trì |
| 2 | Module Phân loại SK | 32h | Theo QĐ 32/2023 |
| 3 | Module Đào tạo Nâng cao | 24h | Chứng chỉ, năng lực |
| 4 | Dashboard Tổng hợp | 16h | KPIs, biểu đồ |
| **Tổng** | | **112h** | |

### Module BHLĐ Chi tiết
| STT | Hạng mục | Giờ ước tính | Ghi chú |
|-----|----------|--------------|----------|
| 1 | Kho BHLĐ Nâng cao | 24h | |
| 2 | Kiểm tra & Bảo trì | 32h | |
| 3 | Workflow Cấp phát | 16h | |
| 4 | Báo cáo BHLĐ | 16h | |
| **Tổng** | | **88h** | |

### Module Rủi ro & TNLĐ
| STT | Hạng mục | Giờ ước tính | Ghi chú |
|-----|----------|--------------|----------|
| 1 | Hồ sơ TNLĐ Chi tiết | 24h | |
| 2 | Dashboard An toàn | 16h | |
| 3 | Báo cáo TNLĐ | 16h | |
| **Tổng** | | **56h** | |

---

## GHI CHÚ

1. Chi phí trên chưa bao gồm: Testing, Deployment, Training, Documentation
2. Thời gian phát triển có thể thay đổi tùy theo yêu cầu chi tiết
3. Khuyến nghị phát triển theo thứ tự ưu tiên đã liệt kê
4. Các tính năng đánh dấu [x] đã có trong hệ thống hiện tại

---

**Ngày cập nhật:** 28/05/2026
**Người cập nhật:** Cursor AI Assistant
**Phiên bản:** 2.0
