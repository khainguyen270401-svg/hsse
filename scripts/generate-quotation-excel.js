import * as XLSX from 'xlsx';
import * as fs from 'node:fs';
import * as path from 'node:path';

const C = {
  HEADER_BG: 'FF1F4E78',
  HEADER_FG: 'FFFFFFFF',
  SECTION_BG: 'FF2F75B6',
  SECTION_FG: 'FFFFFFFF',
  MODULE_BG: 'FFD9E1F2',
  MODULE_FG: 'FF1F4E78',
  ROW_ALT_BG: 'FFF2F2F2',
  ROW_WHITE_BG: 'FFFFFFFF',
  TOTAL_MODULE_BG: 'FFA9D08E',
  TOTAL_MODULE_FG: 'FF000000',
  TOTAL_SECTION_BG: 'FF70AD47',
  TOTAL_SECTION_FG: 'FFFFFFFF',
  GRAND_BG: 'FF1F4E78',
  GRAND_FG: 'FFFFFFFF',
  BORDER: 'FFD3D3D3',
  MD_BG: 'FFFFE699',
  MD_FG: 'FF000000',
};

function setRowHeight(ws, rowIdx, hpt) {
  ws['!rows'] = ws['!rows'] || [];
  ws['!rows'][rowIdx] = { hpt };
}

const allModules = [
  {
    group: 'PHẦN 1: MODULE ĐÃ CÓ SẴN',
    groupBg: C.SECTION_BG,
    rows: [
      {
        stt: 1,
        module: 'TỔNG QUAN HSSE',
        subFunctions: [
          {
            name: 'Dashboard tổng hợp KPI',
            desc: 'Hiển thị 6 KPI cards đầu tiên trên màn hình chính: (1) Tổng số rủi ro đang mở, (2) Số sự cố chưa đóng, (3) Số CAPA quá hạn, (4) Giấy phép sắp hết hạn, (5) Đào tạo chưa hoàn thành, (6) Chứng chỉ sắp hết hạn. Mỗi card click để nhảy vào module tương ứng.',
            md: 3
          },
          {
            name: 'Biểu đồ tổng quan',
            desc: 'Hiển thị các chart: (1) Line chart xu hướng sự cố 12 tháng, (2) Bar chart phân bố sự cố theo loại, (3) Pie chart rủi ro theo mức độ, (4) Bar chart tuân thủ theo phòng ban. Chart tự động cập nhật khi có dữ liệu mới.',
            md: 2
          },
          {
            name: 'Cảnh báo toàn hệ thống',
            desc: 'Alert banner hiển thị ở đầu trang khi có: (1) Rủi ro Likelihood × Severity > 15 quá 30 ngày chưa có biện pháp, (2) Sự cố nghiêm trọng chưa có báo cáo điều tra trong 7 ngày, (3) Chứng chỉ nhân viên hết hạn, (4) Đào tạo bắt buộc chưa hoàn thành đúng hạn. Mỗi alert có nút "Xử lý ngay" nhảy vào module.',
            md: 2
          },
          {
            name: 'Thống kê nhanh (Quick Stats)',
            desc: 'Hiển thị số liệu tổng quan: Tổng nhân viên đang hoạt động, Tổng sự cố tháng này, Tỷ lệ tuân thủ %, Số CAPA hoàn thành/tổng. Sidebar hiển thị badge số lượng bên cạnh mỗi module để nhanh chóng thấy có bao nhiêu items cần xử lý.',
            md: 1
          },
          {
            name: 'Navigation sidebar',
            desc: 'Menu dọc bên trái: Logo công ty, Tổng quan, Chính sách, Văn bản PL, Kiểm định, Hợp đồng, Rủi ro, Sự cố, CAPA, Giấy phép, Kiểm tra, PCCC, Nhân sự, Đào tạo, PPE, Sức khỏe, Kho quỹ, Vật tư, Nhà thầu, Báo cáo. Sidebar collapse/expand, highlight module hiện tại, hiển thị badge số items chưa xử lý.',
            md: 2
          },
          {
            name: 'Responsive layout',
            desc: 'Giao diện tự động điều chỉnh: Desktop (1200px+) hiển thị sidebar đầy đủ, Tablet (768-1199px) sidebar thu nhỏ chỉ icon, Mobile (<768px) sidebar ẩn bấm hamburger để mở. Table/list tự động co giãn, card KPI xếp 2-3 cột tùy màn hình.',
            md: 2
          },
        ]
      },
      {
        stt: 2,
        module: 'CHÍNH SÁCH & TUÂN THỦ',
        subFunctions: [
          {
            name: 'CRUD Chính sách',
            desc: 'Tạo mới chính sách: Nhập tên, mã, loại, phạm vi, ngày ban hành, ngày hiệu lực, ngày hết hiệu lực, nội dung (rich text editor), file đính kèm. Xem danh sách chính sách với filter/search. Chỉnh sửa nội dung, cập nhật trạng thái. Xóa chính sách (chỉ xóa được khi không có điều khoản nào đang được sử dụng).',
            md: 3
          },
          {
            name: 'Phân loại chính sách',
            desc: 'Phân loại chính sách theo 4 lĩnh vực: (1) An toàn - liên quan đến ATLAĐ, PCCC, rủi ro, (2) Môi trường - liên quan đến xử lý chất thải, phí môi trường, (3) Sức khỏe - liên quan đến SKNN, bệnh nghề nghiệp, (4) Chất lượng - liên quan đến ISO, quy trình. Filter và thống kê theo từng loại.',
            md: 2
          },
          {
            name: 'Quản lý phiên bản',
            desc: 'Mỗi lần chỉnh sửa chính sách: (1) Tự động tạo phiên bản mới (v1.0, v1.1, v2.0...), (2) Lưu lại nội dung cũ, (3) Ghi nhận người sửa, thời gian, nội dung thay đổi, (4) So sánh 2 phiên bản side-by-side (highlight diff), (5) Rollback về phiên bản cũ nếu cần.',
            md: 3
          },
          {
            name: 'Phân loại phạm vi áp dụng',
            desc: 'Chọn phạm vi áp dụng cho chính sách: (1) Toàn nhà máy - áp dụng tất cả, (2) Khu vực A/B/C - chỉ áp dụng khu vực chỉ định, (3) Phòng ban cụ thể - chỉ áp dụng phòng ban được chọn, (4) Nhà thầu - áp dụng cho nhà thầu. Dashboard hiển thị % tuân thủ theo từng phạm vi.',
            md: 2
          },
          {
            name: 'Quản lý mức độ ưu tiên',
            desc: 'Gán mức độ ưu tiên cho chính sách: (1) Cao - cần tuân thủ ngay, có deadline cụ thể, (2) Trung bình - cần tuân thủ trong tháng, (3) Thấp - khuyến khích tuân thủ. Filter theo mức ưu tiên, cảnh báo chính sách Cao chưa tuân thủ.',
            md: 1
          },
          {
            name: 'Dashboard KPI tuân thủ',
            desc: 'Bảng điều khiển hiển thị: (1) Tổng số chính sách đang hiệu lực, (2) Số chính sách sắp hết hiệu lực (30 ngày), (3) Số chính sách đã hết hiệu lực, (4) % tuân thủ tổng thể, (5) Biểu đồ tuân thủ theo phòng ban, (6) Biểu đồ tuân thủ theo lĩnh vực (AT/MT/SK/CĐ). Click vào chart để xem chi tiết.',
            md: 2
          },
          {
            name: 'Cảnh báo hết hạn',
            desc: 'Hệ thống tự động cảnh báo: (1) 30 ngày trước hết hạn - badge màu vàng, (2) 7 ngày trước - badge màu cam, (3) Đã hết hạn - badge màu đỏ. Gửi email thông báo cho người phụ trách khi có cảnh báo. Dashboard hiển thị danh sách chính sách cần gia hạn.',
            md: 2
          },
          {
            name: 'Theo dõi điều khoản tuân thủ',
            desc: 'Mỗi chính sách có nhiều điều khoản (clauses): (1) Thêm/sửa/xóa điều khoản trong chính sách, (2) Đánh số điều khoản theo cấu trúc (1.1, 1.2, 2.1...), (3) Mỗi điều khoản ghi rõ yêu cầu cụ thể, (4) Gán mức độ ưu tiên cho từng điều khoản.',
            md: 2
          },
          {
            name: 'Đánh giá tuân thủ điều khoản',
            desc: 'Đánh giá từng điều khoản: (1) Chọn trạng thái: Tuân thủ hoàn toàn / Tuân thủ một phần / Không tuân thủ / Chưa đánh giá, (2) Ghi nhận bằng chứng tuân thủ (file đính kèm, link), (3) Ghi nhận kế hoạch khắc phục nếu không tuân thủ, (4) Tính % tuân thủ tự động cho toàn bộ chính sách và phòng ban.',
            md: 2
          },
          {
            name: 'Nhật ký hoạt động',
            desc: 'Ghi lại toàn bộ hoạt động: (1) Ai tạo/sửa/xóa chính sách, thời gian nào, (2) Ai đánh giá tuân thủ điều khoản nào, kết quả gì, (3) Ai duyệt/chỉnh sửa phiên bản nào. Nhật ký chỉ đọc, không sửa/xóa được. Lọc theo người dùng, ngày tháng, loại hoạt động.',
            md: 2
          },
        ]
      },
      {
        stt: 3,
        module: 'VĂN BẢN PHÁP LUẬT',
        subFunctions: [
          {
            name: 'CRUD Văn bản pháp luật',
            desc: 'Tạo mới văn bản: Nhập tên, số hiệu, loại văn bản, cơ quan ban hành, ngày ban hành, ngày có hiệu lực, ngày hết hiệu lực, nội dung (upload file PDF/scan hoặc rich text), tóm tắt nội dung. Xem danh sách, tìm kiếm, phân trang. Chỉnh sửa thông tin, cập nhật trạng thái. Xóa văn bản (chỉ xóa được khi không có điều khoản nào đang được sử dụng).',
            md: 3
          },
          {
            name: 'Phân loại loại văn bản',
            desc: 'Phân loại văn bản theo cấp: (1) Luật - do Quốc hội ban hành, (2) Nghị định - do Chính phủ ban hành, (3) Thông tư - do bộ/ngành ban hành, (4) Quyết định - do cơ quan cấp cao ban hành, (5) Công văn - của cơ quan nhà nước, (6) Quy chuẩn - QCVN, (7) Tiêu chuẩn - TCVN. Filter và thống kê theo từng loại.',
            md: 2
          },
          {
            name: 'Phân loại phạm vi áp dụng',
            desc: 'Chọn phạm vi áp dụng: (1) Quốc gia - áp dụng toàn quốc, (2) Tỉnh/Thành phố - áp dụng trong phạm vi địa phương, (3) Doanh nghiệp - áp dụng nội bộ công ty. Dashboard hiển thị số văn bản theo từng phạm vi.',
            md: 1
          },
          {
            name: 'Quản lý trạng thái văn bản',
            desc: 'Quản lý trạng thái: (1) Draft - đang soạn thảo, chưa có hiệu lực, (2) Active - đang có hiệu lực, (3) Superseded - đã được thay thế bằng văn bản mới, (4) Archived - lưu trữ, không còn áp dụng. Tự động cập nhật trạng thái khi ngày hết hiệu lực đến.',
            md: 2
          },
          {
            name: 'Dashboard văn bản',
            desc: 'Bảng điều khiển hiển thị: (1) Tổng số văn bản đang có hiệu lực, (2) Số văn bản sắp hết hiệu lực (30 ngày), (3) Số văn bản đã hết hiệu lực, (4) % tuân thủ tổng thể, (5) Biểu đồ văn bản theo loại, (6) Biểu đồ văn bản theo trạng thái. Click vào chart để xem chi tiết.',
            md: 2
          },
          {
            name: 'Quản lý điều khoản (Clauses)',
            desc: 'Mỗi văn bản có nhiều điều khoản: (1) Thêm/sửa/xóa điều khoản, (2) Mã hóa điều khoản (VD: Điều 5.1, Điều 5.2...), (3) Ghi rõ nội dung yêu cầu của điều khoản, (4) Gán lĩnh vực áp dụng (AT/MT/SK), (5) Gán mức độ bắt buộc (Bắt buộc / Khuyến khích).',
            md: 3
          },
          {
            name: 'Yêu cầu tuân thủ điều khoản',
            desc: 'Mỗi điều khoản có nhiều yêu cầu tuân thủ: (1) Liệt kê từng yêu cầu cụ thể, (2) Ghi rõ tần suất thực hiện (hàng ngày/hàng tuần/hàng tháng/hàng quý/hàng năm), (3) Ghi rõ bộ phận/phòng ban phụ trách, (4) Ghi rõ tài liệu bằng chứng cần có.',
            md: 2
          },
          {
            name: 'Đánh giá tuân thủ văn bản',
            desc: 'Đánh giá từng điều khoản: (1) Chọn trạng thái: Tuân thủ / Một phần / Không tuân thủ / Chưa đánh giá, (2) Upload bằng chứng tuân thủ (file, ảnh, link), (3) Ghi nhận người đánh giá, ngày đánh giá, (4) Tự động tính % tuân thủ của toàn văn bản và theo phòng ban.',
            md: 2
          },
          {
            name: 'Tìm kiếm & Filter nâng cao',
            desc: 'Tìm kiếm theo: (1) Tên văn bản - tìm kiếm text, (2) Số hiệu văn bản - tìm chính xác, (3) Ngày ban hành - chọn khoảng ngày, (4) Loại văn bản - dropdown chọn, (5) Trạng thái - dropdown chọn, (6) Lĩnh vực - dropdown chọn. Kết quả phân trang 20 items/trang.',
            md: 2
          },
          {
            name: 'Xem chi tiết văn bản',
            desc: 'Trang chi tiết hiển thị: (1) Thông tin đầy đủ văn bản, (2) Danh sách điều khoản có phân trang, (3) Từng điều khoản hiển thị nội dung + yêu cầu + đánh giá tuân thủ, (4) File đính kèm để download, (5) Nút chỉnh sửa nếu có quyền, (6) Nút in/xuất PDF văn bản.',
            md: 1
          },
        ]
      },
      {
        stt: 4,
        module: 'HỒ SƠ KIỂM ĐỊNH',
        subFunctions: [
          {
            name: 'CRUD chứng chỉ kiểm định',
            desc: 'Tạo mới kiểm định: Nhập tên thiết bị, loại kiểm định, số chứng chỉ, ngày cấp, ngày hết hạn, tổ chức cấp, file chứng chỉ đính kèm. Xem danh sách, tìm kiếm, phân trang. Chỉnh sửa thông tin. Xóa bản ghi (chỉ xóa được khi không có liên kết sự cố nào).',
            md: 2
          },
          {
            name: 'Phân loại chứng chỉ kiểm định',
            desc: 'Phân loại theo nhóm thiết bị: (1) PCCC - kiểm định bình chữa cháy, hệ thống báo cháy, (2) Điện - kiểm định thiết bị điện, cáp điện, (3) Thang máy - kiểm định thang máy, (4) Nồi hơi - kiểm định nồi hơi, bình chịu áp lực, (5) Nâng - cẩu, palang, (6) Khác - các loại khác. Filter theo nhóm.',
            md: 2
          },
          {
            name: 'Theo dõi hạn kiểm định',
            desc: 'Hiển thị thông tin hạn: (1) Ngày cấp, ngày hết hạn, số ngày còn lại, (2) Ngày gia hạn gần nhất, (3) Lịch sử gia hạn (3 lần gần nhất), (4) Tự động cập nhật trạng thái: Còn hạn / Sắp hết hạn (30 ngày) / Hết hạn.',
            md: 2
          },
          {
            name: 'Cảnh báo hết hạn',
            desc: 'Hệ thống tự động cảnh báo: (1) 30 ngày trước - badge vàng "Sắp hết hạn", (2) 7 ngày trước - badge cam "Cần gia hạn ngay", (3) Đã hết hạn - badge đỏ "Đã hết hạn". Gửi email cho người phụ trách. Dashboard hiển thị danh sách cần gia hạn.',
            md: 2
          },
          {
            name: 'Dashboard thống kê kiểm định',
            desc: 'Bảng điều khiển hiển thị: (1) Tổng số chứng chỉ đang có hiệu lực, (2) Số chứng chỉ sắp hết hạn (30 ngày), (3) Số chứng chỉ đã hết hạn, (4) Tỷ lệ còn hạn %, (5) Biểu đồ theo nhóm thiết bị, (6) Biểu đồ theo tháng/năm. Click vào chart để xem chi tiết.',
            md: 2
          },
          {
            name: 'Export Excel kiểm định',
            desc: 'Chọn 1 hoặc nhiều chứng chỉ → Bấm "Export Excel" → Tải file Excel chứa: STT, Tên thiết bị, Loại kiểm định, Số chứng chỉ, Ngày cấp, Ngày hết hạn, Số ngày còn lại, Trạng thái, Ghi chú. Có thể chọn export tất cả hoặc filter trước rồi export kết quả filter.',
            md: 1
          },
          {
            name: 'Export PDF báo cáo',
            desc: 'Bấm "Xuất PDF" → Tạo file PDF báo cáo kiểm định gồm: Header công ty, ngày xuất, danh sách chứng chỉ theo nhóm, thông tin chi tiết từng chứng chỉ, biểu đồ thống kê, footer với chữ ký người xuất. Hỗ trợ xuất theo filter hiện tại.',
            md: 1
          },
        ]
      },
      {
        stt: 5,
        module: 'HỢP ĐỒNG HSSE',
        subFunctions: [
          {
            name: 'CRUD hợp đồng HSSE',
            desc: 'Tạo mới hợp đồng: Nhập tên HĐ, số HĐ, loại hợp đồng, nhà thầu, ngày ký, ngày bắt đầu, ngày kết thúc, giá trị, phương thức thanh toán, file HĐ đính kèm. Xem danh sách, tìm kiếm, phân trang. Chỉnh sửa thông tin, cập nhật trạng thái. Xóa HĐ (chỉ xóa được khi không có đánh giá nào).',
            md: 3
          },
          {
            name: 'Phân loại loại hợp đồng',
            desc: 'Phân loại theo lĩnh vực: (1) Môi trường - xử lý chất thải, quan trắc môi trường, (2) PCCC - bảo dưỡng PCCC, (3) Y tế - y tế lao động, khám sức khỏe, (4) ATLD - an toàn lao động, (5) Vệ sinh - vệ sinh công nghiệp, (6) An ninh - bảo vệ, (7) Khác. Filter và thống kê theo loại.',
            md: 2
          },
          {
            name: 'Quản lý trạng thái hợp đồng',
            desc: 'Quản lý trạng thái: (1) Đang đàm phán - đang thương lượng, (2) Đang hiệu lực - đang thực hiện HĐ, (3) Sắp hết hạn (30 ngày) - cần gia hạn, (4) Hết hạn - đã kết thúc, (5) Đã thanh lý - đã hoàn thành thanh lý. Tự động cập nhật trạng thái theo ngày.',
            md: 2
          },
          {
            name: 'Phân loại phạm vi hợp đồng',
            desc: 'Chọn phạm vi áp dụng: (1) Toàn nhà máy, (2) Khu vực A/B/C, (3) Phòng ban cụ thể. Dashboard thống kê HĐ theo phạm vi, hiển thị % tuân thủ theo khu vực.',
            md: 1
          },
          {
            name: 'Quản lý phương thức thanh toán',
            desc: 'Quản lý phương thức thanh toán: (1) Chuyển khoản - TK ngân hàng, (2) Tiền mặt - thanh toán trực tiếp, (3) Công nợ - thanh toán sau. Ghi nhận thông tin thanh toán, lịch sử thanh toán.',
            md: 1
          },
          {
            name: 'Dashboard KPI hợp đồng',
            desc: 'Bảng điều khiển hiển thị: (1) Tổng số HĐ đang hiệu lực, (2) Số HĐ sắp hết hạn (30 ngày), (3) Số HĐ đã hết hạn, (4) Tổng giá trị HĐ đang hiệu lực, (5) Biểu đồ HĐ theo loại, (6) Biểu đồ HĐ theo trạng thái. Click vào chart để xem chi tiết.',
            md: 2
          },
          {
            name: 'Đánh giá tuân thủ hợp đồng',
            desc: 'Đánh giá tuân thủ điều khoản HĐ: (1) Mỗi HĐ có nhiều điều khoản cần tuân thủ, (2) Đánh giá từng điều khoản: Đạt / Không đạt / Chưa đánh giá, (3) Ghi nhận bằng chứng, (4) Tự động tính % tuân thủ HĐ.',
            md: 2
          },
          {
            name: 'Quản lý nhân sự chủ chốt',
            desc: 'Mỗi HĐ có danh sách nhân sự chủ chốt: (1) Thêm/sửa/xóa nhân sự (họ tên, chức vụ, email, điện thoại), (2) Ghi nhận chứng chỉ HSSE của từng người, (3) Theo dõi hạn chứng chỉ, (4) Cảnh báo chứng chỉ hết hạn.',
            md: 2
          },
          {
            name: 'Phân quyền HSSE Officer',
            desc: 'Đánh dấu nhân sự nào là HSSE Officer: (1) Người có chứng chỉ HSSE, (2) Được phân công phụ trách HSSE của nhà thầu, (3) Hiển thị badge "HSSE Officer" trên hồ sơ, (4) Filter nhân sự theo vai trò.',
            md: 1
          },
          {
            name: 'Theo dõi hết hạn hợp đồng',
            desc: 'Hệ thống tự động theo dõi: (1) 60 ngày trước - thông báo cần gia hạn, (2) 30 ngày trước - cảnh báo màu vàng, (3) 7 ngày trước - cảnh báo màu cam, (4) Đã hết hạn - cảnh báo màu đỏ. Gửi email cho người phụ trách.',
            md: 2
          },
          {
            name: 'Xem chi tiết hợp đồng',
            desc: 'Trang chi tiết hiển thị: (1) Thông tin đầy đủ HĐ, (2) Danh sách nhân sự chủ chốt, (3) Đánh giá tuân thủ các điều khoản, (4) Lịch sử thanh toán, (5) File đính kèm để download, (6) Nút chỉnh sửa, (7) Nút gia hạn HĐ.',
            md: 1
          },
          {
            name: 'Chỉnh sửa / Xóa hợp đồng',
            desc: 'Chỉnh sửa: Cập nhật thông tin HĐ, thêm/bớt nhân sự, cập nhật đánh giá tuân thủ. Xóa: Chỉ xóa được khi không có sự cố nào liên quan và không có đánh giá tuân thủ. Hệ thống ghi log khi có thay đổi.',
            md: 1
          },
        ]
      },
      {
        stt: 6,
        module: 'ĐÁNH GIÁ RỦI RO',
        subFunctions: [
          {
            name: 'Dashboard tổng quan rủi ro',
            desc: 'Bảng điều khiển hiển thị: (1) Biểu đồ phân bố rủi ro theo mức: Rất cao (≥20) đỏ, Cao (12-19) cam, Trung bình (6-11) vàng, Thấp (3-5) xanh lá, Rất thấp (<3) xanh dương, (2) Tổng số rủi ro đang mở, (3) Rủi ro quá hạn chưa review, (4) Rủi ro mới trong tháng, (5) Biểu đồ xu hướng rủi ro theo tháng.',
            md: 3
          },
          {
            name: 'Ma trận rủi ro 5x5',
            desc: 'Hiển thị ma trận Likelihood × Severity: Trục X = Likelihood (1-5: Hiếm khi/Dick có thể/ Có thể/Chắc chắn/Gần như chắc chắn), Trục Y = Severity (1-5: Không đáng kể/Nhẹ/Trung bình/Nghiêm trọng/Thảm họa). Mỗi ô có số lượng rủi ro, màu sắc tương ứng mức độ. Click vào ô để xem danh sách rủi ro trong ô đó.',
            md: 3
          },
          {
            name: 'Form đánh giá rủi ro',
            desc: 'Form nhập liệu đầy đủ: (1) Hoạt động/Tình huống gây rủi ro, (2) Mô tả chi tiết rủi ro, (3) Loại nguy hiểm (điện/cơ/hóa chất/cháy nổ/làm việc trên cao/bụi/nhiệt...), (4) Hậu quả nếu xảy ra, (5) Likelihood (1-5), (6) Severity (1-5), (7) Risk Score = L × S, (8) Vị trí/phòng ban liên quan, (9) Người tạo, ngày tạo.',
            md: 4
          },
          {
            name: 'Quản lý biện pháp kiểm soát',
            desc: 'Mỗi rủi ro có nhiều biện pháp kiểm soát: (1) Thêm/sửa/xóa biện pháp, (2) Phân loại biện pháp: Elimination (loại bỏ), Substitution (thay thế), Engineering controls (kỹ thuật), Administrative controls (hành chính), PPE (bảo hộ), (3) Mô tả chi tiết biện pháp, (4) Người phụ trách, ngày hoàn thành dự kiến, (5) Trạng thái: Đang thực hiện / Hoàn thành / Quá hạn.',
            md: 4
          },
          {
            name: 'Phân loại loại nguy hiểm',
            desc: 'Phân loại nguy hiểm theo danh mục: (1) Điện - điện giật, cháy điện, (2) Cơ học - kẹt, va đập, cắt, (3) Hóa chất - ngộ độc, bỏng hóa chất, (4) Cháy nổ - cháy, nổ, (5) Làm việc trên cao - rơi ngã, (6) Bụi - bụi phổi, (7) Nhiệt - bỏng, say nắng, (8) Sinh học - vi khuẩn, virus, (9) Tâm lý - stress, kiệt sức, (10) Khác. Filter và thống kê theo loại.',
            md: 2
          },
          {
            name: 'Heatmap theo khu vực',
            desc: 'Bản đồ nhiệt rủi ro theo khu vực nhà máy: (1) Upload sơ đồ mặt bằng nhà máy, (2) Đánh dấu vị trí rủi ro trên sơ đồ, (3) Màu sắc theo mức độ rủi ro (đỏ = cao, xanh = thấp), (4) Click vào vị trí để xem chi tiết rủi ro tại đó, (5) Zoom in/out sơ đồ, (6) Đánh dấu khu vực nguy hiểm cần chú ý.',
            md: 3
          },
          {
            name: 'Deadline tracker biện pháp',
            desc: 'Theo dõi tiến độ biện pháp: (1) Hiển thị danh sách biện pháp theo deadline, (2) Màu sắc: Xanh = đúng hạn, Vàng = sắp hết hạn (7 ngày), Cam = quá hạn < 30 ngày, Đỏ = quá hạn ≥ 30 ngày, (3) Progress bar % hoàn thành, (4) Cảnh báo khi biện pháp quá hạn, (5) Gửi email nhắc nhở cho người phụ trách.',
            md: 3
          },
          {
            name: 'Cảnh báo tự động',
            desc: 'Hệ thống tự động cảnh báo: (1) Biện pháp quá hạn - email + badge đỏ, (2) Rủi ro mới Likelihood × Severity ≥ 15 - cảnh báo ngay, (3) Rủi ro chưa được phê duyệt sau 7 ngày - nhắc phê duyệt, (4) Rủi ro cần review định kỳ - nhắc review. Mỗi cảnh báo có nút "Xử lý ngay" nhảy vào rủi ro tương ứng.',
            md: 2
          },
          {
            name: 'Tạo rủi ro từ sự cố',
            desc: 'Khi có sự cố nghiêm trọng (Severity ≥ 4): (1) Hệ thống tự động gợi ý tạo Đánh giá rủi ro mới, (2) Copy thông tin sự cố vào form đánh giá rủi ro, (3) Phân tích nguyên nhân gốc rễ để định nghĩa rủi ro tương tự, (4) Liên kết rủi ro mới với sự cố gốc.',
            md: 3
          },
          {
            name: 'Luồng phê duyệt rủi ro',
            desc: 'Workflow phê duyệt: (1) Draft - đang soạn thảo, chỉ người tạo thấy, (2) Chờ phê duyệt - gửi email cho người phê duyệt, (3) Đã phê duyệt - rủi ro chính thức được công nhận, (4) Từ chối - ghi rõ lý do từ chối, quay lại Draft để chỉnh sửa. Người phê duyệt: Trưởng phòng HSSE hoặc QHSE.',
            md: 2
          },
          {
            name: 'Theo dõi review định kỳ',
            desc: 'Mỗi rủi ro có lịch review: (1) Chu kỳ review: Hàng tháng / Hàng quý / Nửa năm / Hàng năm, (2) Ngày review tiếp theo tự động tính, (3) Hệ thống nhắc khi đến hạn review, (4) Form review: Cập nhật Likelihood/Severity mới (nếu thay đổi), ghi nhận kết quả review, cập nhật biện pháp nếu cần.',
            md: 2
          },
          {
            name: 'Liên kết vị trí công việc',
            desc: 'Liên kết rủi ro với: (1) Vị trí công việc cụ thể (job title), (2) Phòng ban phụ trách, (3) Khu vực/vị trí vật lý trong nhà máy. Dashboard thống kê rủi ro theo phòng ban, theo vị trí. Khi phê duyệt rủi ro, hệ thống tự động notify phòng ban liên quan.',
            md: 1
          },
          {
            name: 'Xem chi tiết rủi ro',
            desc: 'Trang chi tiết hiển thị: (1) Thông tin đầy đủ rủi ro, (2) Ma trận vị trí của rủi ro, (3) Danh sách biện pháp kiểm soát, (4) Lịch sử review, (5) Sự cố liên quan (nếu có), (6) File đính kèm, (7) Nút phê duyệt/từ chối, (8) Nút chỉnh sửa nếu chưa phê duyệt.',
            md: 1
          },
          {
            name: 'Chỉnh sửa / Xóa đánh giá rủi ro',
            desc: 'Chỉnh sửa: Cập nhật thông tin rủi ro, thêm/bớt biện pháp, cập nhật trạng thái. Xóa: Chỉ xóa được khi rủi ro chưa được phê duyệt. Rủi ro đã phê duyệt phải đóng (close) thay vì xóa. Hệ thống ghi log thay đổi.',
            md: 1
          },
        ]
      },
      {
        stt: 7,
        module: 'SỰ CỐ & TAI NẠN',
        subFunctions: [
          {
            name: 'Dashboard KPI sự cố',
            desc: 'Bảng điều khiển hiển thị: (1) LTIR (Lost Time Injury Rate) - số sự cố LTI/1 triệu giờ làm việc, (2) TRIR (Total Recordable Incident Rate), (3) Severity Rate - mức độ nghiêm trọng trung bình, (4) Total Days Lost - tổng ngày nghỉ do sự cố, (5) Biểu đồ xu hướng sự cố 12 tháng, (6) Biểu đồ phân bố theo loại. So sánh với cùng kỳ năm ngoái.',
            md: 3
          },
          {
            name: 'CRUD sự cố/tai nạn',
            desc: 'Tạo mới sự cố: Nhập tên sự cố, loại, ngày giờ xảy ra, địa điểm, mô tả chi tiết, người liên quan, nhân chứng. Xem danh sách sự cố, tìm kiếm, phân trang. Chỉnh sửa thông tin, cập nhật trạng thái. Xóa sự cố (chỉ xóa được khi không có CAPA nào).',
            md: 3
          },
          {
            name: 'Phân loại loại sự cố',
            desc: 'Phân loại theo bản chất: (1) Tai nạn lao động - gây thương tích, (2) Near-miss - suýt xảy ra nhưng không, (3) Hành vi KAT - unsafe behavior, (4) Điều kiện KAT - unsafe condition, (5) Sự cố môi trường - tràn dầu, rò rỉ, (6) Sự cố PCCC, (7) Khác. Filter và thống kê theo loại.',
            md: 2
          },
          {
            name: 'Phân loại mức độ sự cố',
            desc: 'Phân loại theo mức độ nghiêm trọng: (1) Nhẹ - sơ cứu, không nghỉ việc, (2) Trung bình - nghỉ 1-3 ngày, (3) Nghiêm trọng - nghỉ > 3 ngày hoặc cần điều trị, (4) Rất nghiêm trọng - thương tật vĩnh viễn, (5) Tử vong. Mỗi mức độ có ngưỡng số ngày nghỉ và chi phí ước tính khác nhau.',
            md: 2
          },
          {
            name: 'Form ghi nhận sự cố',
            desc: 'Form nhập liệu đầy đủ: (1) Thông tin cơ bản: Tên, loại, ngày giờ, địa điểm chính xác, (2) Mô tả sự cố: Diễn biến, nguyên nhân ban đầu, (3) Người bị ảnh hưởng: Họ tên, phòng ban, chức vụ, (4) Nhân chứng: Họ tên, thông tin liên lạc, (5) Hậu quả ban đầu: Thương tích, thiệt hại, (6) Hành động tức thì đã thực hiện.',
            md: 3
          },
          {
            name: 'Quản lý hành động khẩn cấp',
            desc: 'Ghi nhận hành động khắc phục ngay sau sự cố: (1) Mô tả hành động đã thực hiện, (2) Người thực hiện, thời gian bắt đầu/kết thúc, (3) Người giám sát xác nhận, (4) Trạng thái: Đang thực hiện / Hoàn thành / Cần hỗ trợ. Cảnh báo nếu hành động kéo dài quá 24h.',
            md: 2
          },
          {
            name: 'Điều tra nguyên nhân (RCA)',
            desc: 'Phân tích root cause: (1) Chọn phương pháp: 5 Whys (5 lần hỏi tại sao) hoặc Fishbone (sơ đồ xương cá Ishikawa), (2) 5 Whys: Hệ thống dẫn nhập câu hỏi "Tại sao?" và ghi câu trả lời, (3) Fishbone: Chọn nhánh (Machine/Man/Material/Method/Measurement/Environment), thêm nguyên nhân vào từng nhánh, (4) Xác định nguyên nhân gốc rễ (root cause) cuối cùng.',
            md: 3
          },
          {
            name: 'Workflow điều tra sự cố',
            desc: 'Luồng xử lý: (1) Mới - ghi nhận sự cố ban đầu, (2) Đang điều tra - tiến hành RCA, tạo CAPA, (3) Chờ phê duyệt báo cáo - gửi cho QHSE Manager, (4) Đã phê duyệt - báo cáo chính thức hoàn tất, (5) Đóng - sự cố kết thúc. Mỗi bước có deadline và người phụ trách.',
            md: 2
          },
          {
            name: 'Phân tích nguyên nhân gốc rễ',
            desc: 'Phân loại nguyên nhân theo 4 nhóm: (1) Thiết bị/Máy móc - hỏng hóc, bảo trì kém, (2) Con người - sai sót, không tuân thủ quy trình, (3) Môi trường - điều kiện làm việc không an toàn, (4) Quản lý - giám sát yếu, quy trình không phù hợp. Ghi rõ nguyên nhân cụ thể, bằng chứng.',
            md: 2
          },
          {
            name: 'Hành vi/Điều kiện KAT',
            desc: 'Ghi nhận KAT (Knder at Risk): (1) Hành vi không an toàn (Unsafe Behavior): Không đội mũ, không thắt dây, vội vàng..., (2) Điều kiện không an toàn (Unsafe Condition): Sàn ướt, ánh sáng kém, thiết bị hỏng..., (3) Mỗi KAT ghi rõ: Mô tả, ngày phát hiện, người phát hiện, vị trí, (4) Dashboard thống kê số KAT phát hiện, xu hướng giảm/ tăng.',
            md: 2
          },
          {
            name: 'Báo cáo thống kê sự cố',
            desc: 'Báo cáo đa chiều: (1) Theo thời gian: Ngày/tuần/tháng/quý/năm, (2) Theo loại: Tai nạn, near-miss, KAT..., (3) Theo mức độ: Nhẹ, trung bình, nghiêm trọng..., (4) Theo khu vực/phòng ban: Ai có nhiều sự cố nhất, (5) Xu hướng: So sánh với kỳ trước, với mục tiêu, (6) KPI: LTIR, TRIR, Severity, Days Lost. Export được cả Excel và PDF.',
            md: 2
          },
          {
            name: 'Xuất báo cáo sự cố',
            desc: 'Bấm "Xuất báo cáo" → Tạo file Excel/PDF báo cáo sự cố gồm: (1) Header: Công ty, ngày xuất, người xuất, (2) Tóm tắt KPI, (3) Danh sách chi tiết sự cố trong kỳ, (4) Biểu đồ minh họa, (5) Phân tích nguyên nhân chính, (6) Khuyến nghị, (7) Footer: Chữ ký, xác nhận.',
            md: 1
          },
          {
            name: 'Xem chi tiết sự cố',
            desc: 'Trang chi tiết hiển thị: (1) Thông tin đầy đủ sự cố, (2) Hành động khẩn cấp đã thực hiện, (3) Kết quả RCA với sơ đồ, (4) Danh sách CAPA đã tạo, (5) Nguyên nhân gốc rễ, (6) File đính kèm (ảnh, video), (7) Lịch sử trạng thái, (8) Nút in/xuất PDF.',
            md: 1
          },
        ]
      },
      {
        stt: 8,
        module: 'THEO DÕI CAPA',
        subFunctions: [
          {
            name: 'Dashboard CAPA',
            desc: 'Bảng điều khiển hiển thị: (1) Tổng CAPA đang mở, (2) Số CAPA đang thực hiện, (3) Số CAPA hoàn thành đúng hạn, (4) Số CAPA quá hạn, (5) Biểu đồ theo trạng thái, (6) Biểu đồ theo nguồn gốc (sự cố, audit, rủi ro), (7) CAPA quá hạn cần xử lý ngay hiển thị đầu tiên.',
            md: 2
          },
          {
            name: 'CRUD CAPA',
            desc: 'Tạo mới CAPA: Nhập tên, loại (Corrective/Preventive), mô tả vấn đề, nguồn gốc (sự cố/audit/rủi ro/khác), phòng ban phụ trách. Xem danh sách, tìm kiếm, phân trang. Chỉnh sửa thông tin. Xóa CAPA (chỉ xóa được khi chưa có hành động nào).',
            md: 3
          },
          {
            name: 'Liên kết Sự cố gốc',
            desc: 'Khi tạo CAPA từ sự cố: (1) Chọn sự cố gốc từ danh sách, (2) Tự động copy thông tin sự cố vào CAPA, (3) Hệ thống liên kết 2 chiều: Xem CAPA biết sự cố gốc, xem sự cố thấy CAPA liên quan, (4) Nhiều CAPA có thể liên kết 1 sự cố.',
            md: 2
          },
          {
            name: 'Quản lý nguồn gốc CAPA',
            desc: 'Phân loại nguồn gốc phát hiện: (1) Sự cố - phát hiện từ tai nạn/sự cố, (2) Audit nội bộ - phát hiện từ kiểm tra, (3) Audit bên ngoài - phát hiện từ khách hàng/tổ chức, (4) Đánh giá rủi ro - phát hiện từ đánh giá, (5) Phản ánh - phát hiện từ ý kiến nhân viên, (6) Khác. Filter và thống kê theo nguồn gốc.',
            md: 1
          },
          {
            name: 'Phân loại loại CAPA',
            desc: 'Phân loại theo mục đích: (1) Corrective - Khắc phục: Sửa chữa vấn đề đã xảy ra, (2) Preventive - Phòng ngừa: Ngăn chặn vấn đề chưa xảy ra. Mỗi loại có quy trình và deadline khác nhau.',
            md: 1
          },
          {
            name: 'Theo dõi trạng thái CAPA',
            desc: 'Trạng thái: (1) Mới - mới tạo, chưa phân công, (2) Đang thực hiện - đã phân công, đang làm, (3) Chờ phê duyệt - đã hoàn thành, chờ QHSE duyệt, (4) Hoàn thành - đã phê duyệt, (5) Quá hạn - deadline đã qua nhưng chưa xong, (6) Đóng - không còn theo dõi. Màu sắc: Xanh = OK, Vàng = đang làm, Đỏ = quá hạn.',
            md: 2
          },
          {
            name: 'Quản lý hành động CAPA',
            desc: 'Mỗi CAPA có nhiều hành động cụ thể: (1) Thêm/sửa/xóa hành động, (2) Mô tả chi tiết hành động cần thực hiện, (3) Người phụ trách từng hành động, (4) Ngày bắt đầu và deadline, (5) Tài nguyên cần thiết, (6) Bằng chứng hoàn thành (file/ảnh), (7) Trạng thái từng hành động.',
            md: 3
          },
          {
            name: 'Phân công trách nhiệm',
            desc: 'Giao việc cho cá nhân/phòng ban: (1) Chọn người phụ trách chính (PIC), (2) Thêm người phối hợp, (3) Gán vai trò: Người thực hiện / Người giám sát / Người phê duyệt, (4) Gửi email thông báo khi có CAPA mới hoặc deadline đến, (5) Dashboard cá nhân: "Công việc của tôi" hiển thị CAPA cần xử lý.',
            md: 2
          },
          {
            name: 'Theo dõi deadline',
            desc: 'Theo dõi tiến độ: (1) Ngày bắt đầu và ngày kết thúc dự kiến, (2) Progress bar % hoàn thành (cập nhật thủ công), (3) Ngày thực tế hoàn thành, (4) Số ngày chênh lệch so với deadline, (5) Cảnh báo: 7 ngày trước deadline - nhắc, đã quá deadline - cảnh báo đỏ. Gửi email nhắc nhở cho PIC.',
            md: 2
          },
          {
            name: 'Luồng phê duyệt CAPA',
            desc: 'Workflow: (1) PIC hoàn thành CAPA → Bấm "Gửi phê duyệt", (2) Hệ thống gửi email cho QHSE Manager, (3) QHSE xem chi tiết, bấm "Phê duyệt" hoặc "Từ chối" kèm lý do, (4) Nếu từ chối → Quay lại PIC để sửa và gửi lại, (5) Nếu phê duyệt → CAPA chính thức hoàn thành. Ghi log toàn bộ quá trình.',
            md: 1
          },
          {
            name: 'Báo cáo thống kê CAPA',
            desc: 'Báo cáo đa chiều: (1) Theo trạng thái: Đang mở / Hoàn thành / Quá hạn, (2) Theo nguồn gốc, (3) Theo loại (Corrective/Preventive), (4) Theo phòng ban, (5) Theo người phụ trách, (6) Xu hướng: Số CAPA theo tháng, tỷ lệ hoàn thành đúng hạn. Export Excel/PDF.',
            md: 1
          },
        ]
      },
      {
        stt: 9,
        module: 'GIẤY PHÉP LÀM VIỆC',
        subFunctions: [
          {
            name: 'Dashboard KPI giấy phép',
            desc: 'Bảng điều khiển hiển thị: (1) Số giấy phép đang thi công, (2) Số giấy phép chờ phê duyệt, (3) Số giấy phép đã xác nhận hiện trường, (4) Số giấy phép sắp hết hạn (24h), (5) Số giấy phép đóng hôm nay, (6) Biểu đồ theo loại giấy phép, (7) Biểu đồ theo trạng thái. Màu sắc cảnh báo rõ ràng.',
            md: 3
          },
          {
            name: 'Quản lý 8+ loại giấy phép',
            desc: 'Quản lý các loại work permit: (1) Giấy phép điện - làm việc với điện, (2) Giấy phép hàn - hàn cắt, (3) Giấy phép không gian hạn chế - vào bể chứa, hầm, (4) Giấy phép làm việc trên cao - leo trục, (5) Giấy phép nóng - làm việc với nhiệt độ cao, (6) Giấy phép lạnh - làm việc với nhiệt độ thấp, (7) Giấy phép hóa chất - sử dụng hóa chất nguy hiểm, (8) Giấy phép khác. Mỗi loại có form và checklist riêng.',
            md: 3
          },
          {
            name: 'CRUD giấy phép làm việc',
            desc: 'Tạo mới giấy phép: Chọn loại, nhập thông tin công việc, vị trí, thời gian bắt đầu/kết thúc, người thực hiện, người giám sát. Xem danh sách, tìm kiếm, phân trang. Chỉnh sửa thông tin (chỉ khi chưa phê duyệt). Xóa giấy phép (chỉ khi chưa phê duyệt). Mỗi loại giấy phép có form riêng với các trường và checklist khác nhau.',
            md: 3
          },
          {
            name: 'Phân loại nguồn phát hành',
            desc: 'Phân loại theo nguồn phát hành: (1) Nội bộ - nhân viên công ty tự làm, (2) Nhà thầu - nhà thầu bên ngoài thực hiện công việc, (3) Từ CMMS - tạo tự động từ hệ thống bảo trì. Filter và thống kê theo nguồn.',
            md: 2
          },
          {
            name: 'Luồng phê duyệt work permit',
            desc: 'Workflow: (1) Người đề nghị tạo GP → Bấm "Gửi phê duyệt", (2) Gửi email cho người phê duyệt (Supervisor/HSSE), (3) Người phê duyệt xem chi tiết, kiểm tra checklist, bấm "Duyệt" hoặc "Từ chối" kèm lý do, (4) Nếu từ chối → Quay lại để sửa, (5) Nếu duyệt → GP có hiệu lực, cho phép thi công. Log toàn bộ quá trình.',
            md: 3
          },
          {
            name: 'Xác nhận hiện trường (Mobile)',
            desc: 'Người giám sát xác nhận trước khi thi công: (1) Đăng nhập app mobile, (2) Xem danh sách GP đã duyệt chờ xác nhận, (3) Check-in vị trí GPS, (4) Chụp ảnh hiện trường trước khi thi công, (5) Kiểm tra các điều kiện an toàn theo checklist, (6) Bấm "Xác nhận OK" hoặc "Từ chối" kèm lý do, (7) Hệ thống ghi log thời gian và vị trí GPS.',
            md: 3
          },
          {
            name: 'Theo dõi trạng thái giấy phép',
            desc: 'Trạng thái: (1) Nháp - đang soạn, chưa gửi, (2) Chờ phê duyệt - đã gửi, chờ duyệt, (3) Đã duyệt - đã duyệt, chờ xác nhận hiện trường, (4) Field-setup - đang kiểm tra hiện trường, (5) Field-ready - đã xác nhận, được thi công, (6) Active - đang thi công, (7) Closed - đã hoàn thành, đóng GP. Màu sắc theo trạng thái.',
            md: 2
          },
          {
            name: 'Cảnh báo hết hạn giấy phép',
            desc: 'Hệ thống tự động cảnh báo: (1) 24 giờ trước - badge vàng "Sắp hết hạn", (2) Đã hết giờ kết thúc nhưng chưa đóng - badge đỏ "Quá hạn", (3) Không xác nhận hiện trường sau 2h từ giờ bắt đầu - cảnh báo. Gửi email cho người giám sát.',
            md: 2
          },
          {
            name: 'Filter & Search nâng cao',
            desc: 'Tìm kiếm và lọc: (1) Tìm theo số GP, tên công việc, (2) Lọc theo loại GP, (3) Lọc theo trạng thái, (4) Lọc theo người cấp, người thực hiện, (5) Lọc theo khoảng thời gian, (6) Lọc theo nguồn (nội bộ/nhà thầu). Kết quả phân trang, có thể export kết quả filter ra Excel.',
            md: 2
          },
          {
            name: 'Liên kết người dùng',
            desc: 'Liên kết nhiều người với 1 GP: (1) Người đề nghị - người tạo GP, (2) Người thực hiện - người làm công việc, (3) Người phê duyệt - người duyệt GP, (4) Người giám sát - người giám sát hiện trường, (5) Người xác nhận - người xác nhận hoàn thành. Mỗi vai trò có quyền khác nhau.',
            md: 2
          },
          {
            name: 'Xem chi tiết giấy phép',
            desc: 'Trang chi tiết hiển thị: (1) Thông tin đầy đủ GP, (2) Checklist theo loại GP, (3) Danh sách người liên quan, (4) Lịch sử trạng thái với thời gian, (5) Ảnh hiện trường (trước/sau), (6) File đính kèm, (7) Nút phê duyệt/xác nhận/đóng tùy trạng thái.',
            md: 1
          },
          {
            name: 'Chỉnh sửa / Xóa giấy phép',
            desc: 'Chỉnh sửa: Chỉ sửa được khi ở trạng thái Nháp hoặc bị Từ chối. Đã duyệt trở lên phải tạo GP mới hoặc gia hạn. Xóa: Chỉ xóa được khi ở trạng thái Nháp. Hệ thống ghi log thay đổi.',
            md: 1
          },
        ]
      },
      {
        stt: 10,
        module: 'KIỂM TRA HIỆN TRƯỜNG',
        subFunctions: [
          {
            name: 'Dashboard kiểm tra',
            desc: 'Bảng điều khiển hiển thị: (1) Tổng kế hoạch kiểm tra tháng/năm, (2) Số kế hoạch đã thực hiện, (3) Số kế hoạch quá hạn chưa thực hiện, (4) Số kế hoạch đang thực hiện, (5) Tỷ lệ hoàn thành %, (6) Biểu đồ theo loại kiểm tra, (7) Biểu đồ kết quả Pass/Fail/Conditional.',
            md: 2
          },
          {
            name: 'Quản lý loại kiểm tra',
            desc: 'Quản lý danh mục loại kiểm tra: (1) PCCC - kiểm tra phòng cháy chữa cháy, (2) Điện - kiểm tra an toàn điện, (3) An toàn chung - kiểm tra AT chung, (4) Môi trường - kiểm tra môi trường, (5) 5S - kiểm tra 5S, (6) Khác. Mỗi loại có checklist riêng. Thêm/sửa/xóa loại kiểm tra.',
            md: 2
          },
          {
            name: 'CRUD kế hoạch kiểm tra',
            desc: 'Tạo kế hoạch: Chọn loại kiểm tra, địa điểm, thời gian (ngày/giờ), đội kiểm tra (thành viên, trưởng đoàn), mục đích, phạm vi. Xem danh sách kế hoạch, tìm kiếm, phân trang. Chỉnh sửa kế hoạch (chỉ khi chưa thực hiện). Xóa kế hoạch.',
            md: 3
          },
          {
            name: 'Thực hiện kiểm tra',
            desc: 'Khi đến ngày kiểm tra: (1) Trưởng đoàn mở kế hoạch, bấm "Bắt đầu kiểm tra", (2) Check-in GPS để xác nhận vị trí, (3) Thực hiện kiểm tra theo checklist của loại kiểm tra, (4) Với mỗi mục checklist: Đánh dấu Pass/Fail/Conditional, chụp ảnh nếu Fail, ghi nhận ghi chú, (5) Tổng hợp kết quả, (6) Bấm "Hoàn thành kiểm tra".',
            md: 3
          },
          {
            name: 'Mobile Audit',
            desc: 'Ứng dụng di động cho kiểm tra: (1) Quét QR code tại vị trí kiểm tra để xác nhận đúng điểm, (2) Chụp ảnh minh chứng cho từng mục kiểm tra, (3) Ghi nhận kết quả ngay tại hiện trường, (4) Sync dữ liệu real-time lên server, (5) Xem kết quả kiểm tra trước đó của cùng vị trí, (6) Offline mode: Vẫn kiểm tra được khi không có mạng, sync sau.',
            md: 4
          },
          {
            name: 'Kế hoạch hàng năm',
            desc: 'Lập kế hoạch kiểm tra cho cả năm: (1) Chọn loại kiểm tra, (2) Chọn tần suất: Hàng tháng / Hàng quý / Nửa năm / Hàng năm, (3) Hệ thống tự động tạo các kế hoạch cho cả năm, (4) Gán đội kiểm tra cho từng kỳ, (5) Có thể chỉnh sửa/tắt bớt kỳ nếu cần, (6) Dashboard hiển thị tiến độ thực hiện kế hoạch năm.',
            md: 2
          },
          {
            name: 'Báo cáo thống kê kiểm tra',
            desc: 'Báo cáo đa chiều: (1) Theo loại kiểm tra, (2) Theo kết quả: Pass/Fail/Conditional, (3) Theo thời gian: Tháng/quý/năm, (4) Theo đội kiểm tra, (5) Theo khu vực/phòng ban, (6) Top các vấn đề phổ biến nhất, (7) Xu hướng: Tỷ lệ Pass giảm/tăng theo thời gian. Export Excel/PDF.',
            md: 2
          },
          {
            name: 'Theo dõi kết quả Pass/Fail',
            desc: 'Theo dõi chi tiết: (1) Pass - đạt yêu cầu, (2) Fail - không đạt, cần khắc phục, (3) Conditional - đạt có điều kiện. Dashboard hiển thị tỷ lệ %, danh sách mục Fail cần theo dõi. Mục Fail có thể tự động tạo CAPA.',
            md: 2
          },
          {
            name: 'Quản lý đội kiểm tra',
            desc: 'Quản lý thông tin đội: (1) Thêm/sửa/xóa thành viên, (2) Gán vai trò: Trưởng đoàn, thành viên, (3) Gán chuyên môn: PCCC, điện, môi trường..., (4) Theo dõi số lần tham gia kiểm tra, (5) Đánh giá hiệu suất đội kiểm tra.',
            md: 2
          },
          {
            name: 'Xem chi tiết kết quả kiểm tra',
            desc: 'Trang chi tiết hiển thị: (1) Thông tin kế hoạch, đội kiểm tra, (2) Checklist với kết quả từng mục, (3) Ảnh minh chứng, (4) Ghi chú, (5) Mục Fail cần khắc phục, (6) Tổng hợp kết quả Pass/Fail, (7) So sánh với kết quả kiểm tra lần trước cùng vị trí.',
            md: 1
          },
          {
            name: 'Chỉnh sửa / Xóa kế hoạch',
            desc: 'Chỉnh sửa: Cập nhật thông tin kế hoạch, thành viên, thời gian. Chỉ sửa được khi chưa bắt đầu kiểm tra. Xóa: Xóa kế hoạch (chỉ khi chưa thực hiện). Kết quả kiểm tra đã hoàn thành không xóa được, chỉ có thể đóng (close).',
            md: 1
          },
        ]
      },
      {
        stt: 11,
        module: 'PCCC',
        subFunctions: [
          {
            name: 'Dashboard PCCC',
            desc: 'Bảng điều khiển hiển thị: (1) Tổng thiết bị PCCC, (2) Số thiết bị cần bảo trì, (3) Số kiểm định sắp hết hạn, (4) Số sự cố cháy nổ trong tháng, (5) Số cuộc diễn tập đã thực hiện, (6) Biểu đồ theo loại thiết bị, (7) Biểu đồ trạng thái thiết bị. Màu sắc cảnh báo cho thiết bị cần chú ý.',
            md: 3
          },
          {
            name: 'Quản lý thiết bị PCCC',
            desc: 'CRUD thiết bị PCCC: (1) Bình chữa cháy: Loại (CO2/bột/bọt), dung tích, serial, vị trí, (2) Trụ nước chữa cháy: Đường kính, áp suất, vị trí, (3) Hệ thống báo cháy: Vị trí đầu báo, panel, (4) Hệ thống sprinkler: Số đầu phun, vị trí, (5) Thêm/sửa/xóa thiết bị, upload ảnh thiết bị.',
            md: 3
          },
          {
            name: 'Phân loại loại thiết bị PCCC',
            desc: 'Phân loại thiết bị: (1) Bình chữa cháy - các loại bình, (2) Trụ nước chữa cháy - trụ nước, (3) Hệ thống báo cháy - đầu báo, bảng điều khiển, (4) Hệ thống sprinkler - đầu phun, van, (5) Chăn chữa cháy, (6) Thiết bị thoát hiểm, (7) Khác. Filter và thống kê theo loại.',
            md: 2
          },
          {
            name: 'Quản lý trạng thái thiết bị',
            desc: 'Trạng thái thiết bị: (1) Hoạt động tốt - sẵn sàng sử dụng, (2) Cần bảo trì - có vấn đề nhỏ, (3) Hỏng - không hoạt động, (4) Hết hạn kiểm định. Tự động cập nhật theo ngày kiểm định. Dashboard hiển thị số thiết bị theo trạng thái.',
            md: 2
          },
          {
            name: 'Theo dõi vị trí thiết bị',
            desc: 'Quản lý vị trí lắp đặt: (1) Tòa nhà/tầng/khu vực, (2) Tọa độ GPS, (3) Sơ đồ vị trí trên mặt bằng, (4) Người phụ trách khu vực. Dashboard hiển thị bản đồ vị trí thiết bị. Cảnh báo khi thiết bị không đúng vị trí.',
            md: 2
          },
          {
            name: 'Lịch kiểm định PCCC',
            desc: 'Quản lý kiểm định định kỳ: (1) Mỗi thiết bị có lịch kiểm định riêng (bình chữa cháy: 1 năm, hệ thống báo cháy: 1 năm...), (2) Hệ thống tự tạo lịch kiểm định hàng năm, (3) Nhắc nhở trước 30/7/3 ngày, (4) Ghi nhận kết quả kiểm định: Đạt/Không đạt, ngày kiểm định tiếp theo, người thực hiện.',
            md: 3
          },
          {
            name: 'Quản lý sự cố cháy nổ',
            desc: 'CRUD sự cố cháy nổ: (1) Loại sự cố: Cháy, khói, báo động giả, rò rỉ gas, (2) Mức độ: Nhẹ / Trung bình / Nghiêm trọng / Thảm họa, (3) Mô tả chi tiết sự cố, (4) Thiệt hại: Tài sản, con người, (5) Nguyên nhân, (6) Hành động đã thực hiện, (7) Liên kết với sự cố chung trong module Sự cố.',
            md: 3
          },
          {
            name: 'Quản lý cuộc diễn tập PCCC',
            desc: 'CRUD cuộc diễn tập: (1) Loại diễn tập: Chữa cháy, sơ tán, cứu hộ, (2) Thời gian: Ngày, giờ bắt đầu/kết thúc, (3) Địa điểm, (4) Số người tham gia, (5) Kịch bản diễn tập, (6) Kết quả: Đạt/Không đạt, (7) Điểm mạnh, điểm yếu, (8) Khuyến nghị cải thiện. Nhắc nhở trước 7 ngày.',
            md: 3
          },
          {
            name: 'Phân loại mức độ sự cố PCCC',
            desc: 'Phân loại theo mức độ: (1) Nhẹ - không có thiệt hại, xử lý ngay, (2) Trung bình - thiệt hại nhỏ, cần báo cáo, (3) Nghiêm trọng - thiệt hại lớn, cần điều tra, (4) Thảm họa - thiệt hại nghiêm trọng về người và tài sản. Mỗi mức độ có quy trình xử lý và báo cáo khác nhau.',
            md: 2
          },
          {
            name: 'Chi tiết thiết bị PCCC',
            desc: 'Trang chi tiết thiết bị: (1) Thông tin đầy đủ: Tên, loại, serial, nhà sản xuất, ngày sản xuất, (2) Vị trí lắp đặt trên sơ đồ, (3) Lịch sử kiểm định, (4) Lịch sử bảo trì, (5) Sự cố liên quan, (6) Ảnh thiết bị, (7) Người phụ trách, (8) Nút chỉnh sửa, nút in thẻ thiết bị.',
            md: 1
          },
          {
            name: 'Chi tiết kiểm định PCCC',
            desc: 'Trang chi tiết kiểm định: (1) Ngày kiểm định, tổ chức thực hiện, (2) Kết quả: Đạt/Không đạt, (3) Các nội dung đã kiểm tra, (4) Khuyến nghị, (5) Ngày kiểm định tiếp theo, (6) File chứng chỉ kiểm định đính kèm, (7) Người thực hiện, chữ ký.',
            md: 1
          },
          {
            name: 'Chi tiết sự cố PCCC',
            desc: 'Trang chi tiết sự cố: (1) Thông tin đầy đủ sự cố, (2) Mức độ nghiêm trọng, (3) Thiệt hại chi tiết, (4) Nguyên nhân ban đầu, (5) Hành động đã thực hiện, (6) CAPA liên quan, (7) File đính kèm (ảnh, video), (8) Báo cáo điều tra, (9) Lịch sử cập nhật.',
            md: 1
          },
        ]
      },
      {
        stt: 12,
        module: 'NHÂN SỰ & NĂNG LỰC',
        subFunctions: [
          {
            name: 'Dashboard KPI nhân sự',
            desc: 'Bảng điều khiển hiển thị: (1) Tổng nhân viên đang hoạt động, (2) Số nhân viên có chứng chỉ hết hạn, (3) Số nhân viên sắp hết hạn chứng chỉ, (4) Số nhân viên có vấn đề sức khỏe, (5) Số nhân viên chưa hoàn thành đào tạo bắt buộc, (6) Số nhân viên có hạn chế công việc. Màu sắc cảnh báo rõ ràng.',
            md: 3
          },
          {
            name: 'CRUD hồ sơ nhân viên',
            desc: 'Tạo/cập nhật hồ sơ: Thông tin cá nhân (họ tên, mã NV, phòng ban, vị trí, ngày vào làm), thông tin liên lạc, thông tin chứng chỉ, thông tin sức khỏe. Xem danh sách, tìm kiếm, phân trang. Xóa hồ sơ (chỉ khi không có dữ liệu liên quan). Đồng bộ từ HRM nếu có.',
            md: 3
          },
          {
            name: 'Quản lý chứng chỉ nhân viên',
            desc: 'Quản lý chứng chỉ của từng nhân viên: (1) Thêm/sửa/xóa chứng chỉ, (2) Loại chứng chỉ: An toàn, PCCC, vận hành, chuyên môn..., (3) Số chứng chỉ, ngày cấp, ngày hết hạn, (4) Tổ chức cấp, (5) File chứng chỉ đính kèm, (6) Cảnh báo hết hạn: 30/7/3 ngày, (7) Dashboard thống kê chứng chỉ hết hạn.',
            md: 3
          },
          {
            name: 'Phân loại sức khỏe',
            desc: 'Phân loại sức khỏe theo kết quả khám: (1) Lớp I - Bình thường, đủ sức khỏe làm việc, (2) Lớp II - Có bệnh lý nhẹ, theo dõi, (3) Lớp III - Bệnh lý trung bình, hạn chế một số công việc, (4) Lớp IV - Bệnh lý nặng, hạn chế nhiều công việc, (5) Lớp V - Không đủ sức khỏe, không phù hợp công việc. Filter nhân viên theo lớp sức khỏe.',
            md: 2
          },
          {
            name: 'Quản lý đào tạo bắt buộc',
            desc: 'Theo dõi đào tạo bắt buộc theo vị trí: (1) Mỗi vị trí có danh sách khóa học bắt buộc, (2) Nhân viên mới phải hoàn thành trước ngày vào làm + 30 ngày, (3) Đào tạo định kỳ: Hàng năm/lớp học, (4) Dashboard hiển thị ai chưa hoàn thành đào tạo, (5) Cảnh báo khi đến hạn đào tạo lại.',
            md: 2
          },
          {
            name: 'Quản lý hạn chế công việc',
            desc: 'Ghi nhận hạn chế sức khỏe: (1) Bệnh mãn tính: Tiểu đường, tim mạch, hô hấp..., (2) Hạn chế thể chất: Không leo cao, không nâng nặng, không làm đêm..., (3) Dị ứng: Hóa chất, bụi, thực phẩm..., (4) Ghi rõ mức độ hạn chế, thời hạn, bác sĩ khuyến cáo, (5) Hệ thống tự động cảnh báo khi giao việc không phù hợp.',
            md: 2
          },
          {
            name: 'Đồng bộ HRM',
            desc: 'Kết nối với hệ thống HRM: (1) Import danh sách nhân viên từ HRM (API hoặc file Excel), (2) Đồng bộ: Họ tên, mã NV, phòng ban, vị trí, ngày vào làm, ngày nghỉ việc, (3) Tự động cập nhật khi có thay đổi trong HRM, (4) Xử lý xung đột nếu dữ liệu khác nhau. Chỉ đồng bộ nhân viên active trong HRM.',
            md: 3
          },
          {
            name: 'Quick filter',
            desc: 'Lọc nhanh các trường hợp cần chú ý: (1) "Chứng chỉ hết hạn" - hiển thị nhân viên cần gia hạn, (2) "Sức khỏe có vấn đề" - hiển thị nhân viên Lớp III trở lên, (3) "Đào tạo chưa xong" - hiển thị nhân viên chưa hoàn thành đào tạo bắt buộc, (4) "Có hạn chế công việc" - hiển thị nhân viên có giới hạn. Click để xem chi tiết từng nhân viên.',
            md: 2
          },
          {
            name: 'Tìm kiếm nâng cao',
            desc: 'Tìm kiếm và lọc: (1) Tìm theo họ tên, mã nhân viên, (2) Lọc theo phòng ban, vị trí, (3) Lọc theo trạng thái chứng chỉ (còn hạn/hết hạn/sắp hết hạn), (4) Lọc theo lớp sức khỏe, (5) Lọc theo trạng thái đào tạo. Kết quả phân trang, export được ra Excel.',
            md: 2
          },
          {
            name: 'Xem chi tiết nhân viên',
            desc: 'Trang chi tiết hiển thị: (1) Thông tin cá nhân đầy đủ, (2) Danh sách chứng chỉ với trạng thái, (3) Kết quả khám sức khỏe gần nhất, (4) Lớp sức khỏe, hạn chế công việc, (5) Lịch sử đào tạo, kết quả, (6) Lịch sử sự cố liên quan, (7) Nút chỉnh sửa hồ sơ.',
            md: 1
          },
          {
            name: 'Chỉnh sửa / Xóa nhân viên',
            desc: 'Chỉnh sửa: Cập nhật thông tin cá nhân, thêm/bớt chứng chỉ, cập nhật sức khỏe. Xóa: Chỉ xóa được khi nhân viên đã nghỉ việc và không có dữ liệu liên quan. Thường chỉ đánh dấu "Không hoạt động" thay vì xóa để giữ lịch sử.',
            md: 1
          },
        ]
      },
      {
        stt: 13,
        module: 'ĐÀO TẠO HSSE',
        subFunctions: [
          {
            name: 'Dashboard 7 tabs đào tạo',
            desc: 'Bảng điều khiển với 7 tab: (1) Tổng quan - KPI tổng thể, biểu đồ, (2) Kế hoạch - lịch đào tạo sắp tới, (3) Ma trận - ma trận đào tạo theo vị trí, (4) Gợi ý - nhân viên cần đào tạo gì, (5) Khóa học - danh sách khóa học, (6) Chứng chỉ - quản lý chứng chỉ đào tạo, (7) Báo cáo - thống kê chi tiết. Mỗi tab có dashboard riêng.',
            md: 3
          },
          {
            name: 'Ma trận đào tạo theo vị trí',
            desc: 'Ma trận vị trí × khóa học: (1) Hàng = Vị trí công việc (Nhân viên A, B, QC, Kỹ thuật...), (2) Cột = Khóa học bắt buộc cho vị trí đó, (3) Ô = Trạng thái: Đã hoàn thành / Chưa / Sắp hết hạn, (4) Màu sắc: Xanh = OK, Vàng = sắp hết hạn, Đỏ = chưa/hết hạn, (5) Click vào ô để xem chi tiết nhân viên, (6) Export ma trận ra Excel.',
            md: 3
          },
          {
            name: 'Gợi ý đào tạo',
            desc: 'Hệ thống tự động gợi ý: (1) Nhân viên mới - cần đào tạo ban đầu theo vị trí, (2) Chứng chỉ sắp hết hạn - cần đào tạo lại, (3) Nhân viên chuyển vị trí - cần đào tạo bổ sung, (4) Có sự cố liên quan - cần đào tạo an toàn cụ thể. Danh sách gợi ý với: Nhân viên, khóa học cần, lý do, mức ưu tiên.',
            md: 3
          },
          {
            name: 'CRUD khóa học',
            desc: 'Tạo khóa học: Nhập tên, loại (AT/MT/SK/CĐ/Khác), mô tả nội dung, thời lượng (giờ), hình thức (Offline/Online/Hybrid), tài liệu đính kèm, giảng viên, đối tượng tham gia. Xem danh sách, tìm kiếm, phân trang. Chỉnh sửa thông tin. Xóa khóa học (chỉ khi chưa có lịch đào tạo).',
            md: 4
          },
          {
            name: 'Phân loại loại hình thức đào tạo',
            desc: 'Phân loại theo hình thức: (1) An toàn - PCCC, ATLD, rủi ro, (2) Môi trường - xử lý chất thải, quan trắc, (3) Sức khỏe - SKNN, PPE, (4) Chất lượng - ISO, quy trình, (5) Chuyên môn - kỹ năng riêng, (6) Khác. Filter và thống kê theo loại.',
            md: 2
          },
          {
            name: 'Quản lý đối tượng đào tạo',
            desc: 'Quản lý đối tượng tham gia: (1) Nhân viên nội bộ - theo phòng ban, vị trí, (2) Nhà thầu - theo nhà thầu, loại công việc, (3) Khách hàng/đối tác - nếu cần. Mỗi khóa học có thể gán nhiều đối tượng khác nhau.',
            md: 1
          },
          {
            name: 'Nhập kết quả đào tạo',
            desc: 'Sau khi đào tạo: (1) Chọn danh sách học viên, (2) Nhập kết quả cho từng người: Pass (đạt) / Fail (không đạt) / Attendance (chỉ tham dự), (3) Điểm số (nếu có bài thi), (4) File bằng chứng: Giấy chứng nhận, ảnh, danh sách có chữ ký, (5) Hệ thống tự động cập nhật trạng thái đào tạo của nhân viên.',
            md: 3
          },
          {
            name: 'Quản lý chứng chỉ đào tạo',
            desc: 'Cấp chứng chỉ sau đào tạo: (1) Mỗi khóa học có thể cấp chứng chỉ riêng, (2) Ghi nhận số chứng chỉ, ngày cấp, ngày hết hạn, (3) Tự động cấp khi nhập kết quả Pass, (4) Liên kết với module Nhân sự để theo dõi, (5) Cảnh báo hết hạn chứng chỉ. Export danh sách chứng chỉ.',
            md: 2
          },
          {
            name: 'Quản lý kế hoạch đào tạo',
            desc: 'Lập kế hoạch đào tạo: (1) Chọn khóa học, ngày/giờ, địa điểm, giảng viên, (2) Gửi thông báo cho học viên (email/in-app), (3) Theo dõi số người đăng ký, (4) Reminder trước 7/3/1 ngày, (5) Điểm danh khi bắt đầu, (6) Cập nhật kết quả sau đào tạo. Lên lịch cho cả tháng/quý/năm.',
            md: 3
          },
          {
            name: 'Thống kê theo phòng ban',
            desc: 'Thống kê chi tiết theo phòng ban: (1) Tổng số nhân viên, (2) Số nhân viên đã đào tạo, (3) Tỷ lệ % hoàn thành đào tạo bắt buộc, (4) Biểu đồ so sánh giữa các phòng ban, (5) Nhận diện phòng ban có tỷ lệ thấp cần cải thiện. Export được ra Excel.',
            md: 2
          },
          {
            name: 'Báo cáo đào tạo',
            desc: 'Báo cáo tổng hợp: (1) Số khóa học đã tổ chức, tổng số giờ, (2) Số nhân viên tham gia, (3) Tỷ lệ Pass/Fail, (4) Chi phí đào tạo, (5) So sánh với kỳ trước, với mục tiêu, (6) Xu hướng đào tạo theo tháng/quý. Có thể lọc theo: Thời gian, phòng ban, loại khóa học. Export Excel/PDF.',
            md: 2
          },
          {
            name: 'Tìm kiếm & Filter khóa học',
            desc: 'Tìm kiếm: Theo tên khóa học, giảng viên. Filter: Theo loại (AT/MT/SK/CĐ), theo hình thức (Offline/Online), theo trạng thái (Đã tổ chức/Sắp tổ chức), theo thời gian. Kết quả phân trang, hiển thị nhanh thông tin tổng quát.',
            md: 2
          },
          {
            name: 'Xem chi tiết khóa học',
            desc: 'Trang chi tiết hiển thị: (1) Thông tin khóa học đầy đủ, (2) Nội dung chương trình, (3) Tài liệu đính kèm, (4) Danh sách học viên đã tham gia, (5) Kết quả: Pass/Fail, điểm số, (6) Chứng chỉ đã cấp, (7) Đánh giá của học viên (nếu có), (8) Lịch sử tổ chức.',
            md: 1
          },
          {
            name: 'Chỉnh sửa / Xóa khóa học',
            desc: 'Chỉnh sửa: Cập nhật thông tin khóa học, nội dung, tài liệu. Chỉ sửa được khi chưa có lịch đào tạo nào. Xóa: Chỉ xóa được khi chưa có nhân viên nào tham gia. Khóa học đã tổ chức thì không xóa, chỉ đánh dấu "Không còn áp dụng".',
            md: 1
          },
        ]
      },
      {
        stt: 14,
        module: 'BẢO HỘ LAO ĐỘNG (PPE)',
        subFunctions: [
          {
            name: 'Dashboard PPE',
            desc: 'Bảng điều khiển hiển thị: (1) Tổng thiết bị PPE đang quản lý, (2) Số PPE đã cấp phát, (3) Số PPE còn tồn kho, (4) Số PPE hư hỏng cần thay thế, (5) Số PPE hết hạn sử dụng, (6) Biểu đồ theo loại PPE, (7) Biểu đồ trạng thái. Màu sắc cảnh báo cho PPE cần chú ý.',
            md: 2
          },
          {
            name: 'CRUD thiết bị PPE',
            desc: 'Tạo PPE: Nhập tên, loại, mã SKU, mô tả, đơn vị tính, giá tham khảo. Xem danh sách PPE, tìm kiếm, phân trang. Chỉnh sửa thông tin. Xóa PPE (chỉ khi không có ai được cấp).',
            md: 3
          },
          {
            name: 'Phân loại loại PPE',
            desc: 'Phân loại theo danh mục: (1) Mũ bảo hộ - mũ cứng, mũ mềm, (2) Kính bảo hộ - kính chắn, kính râm, (3) Găng tay - găng da, cao su, chống cắt, (4) Giày bảo hộ - giày cứng, giày cách điện, (5) Bộ thoát hiểm - mặt nạ, bình dưỡng, (6) Áo phản quang, (7) Chống ồn - nút tai, (8) Khác. Filter và thống kê theo loại.',
            md: 2
          },
          {
            name: 'Theo dõi cấp phát PPE',
            desc: 'Quản lý cấp phát: (1) Tạo phiếu cấp phát: Chọn nhân viên, danh sách PPE, số lượng, ngày cấp, (2) Ghi nhận: Ai cấp, ai nhận, ngày nào, (3) QR code/Barcode trên PPE để tracking, (4) Lịch sử cấp phát của từng nhân viên, (5) Theo dõi cấp phát lại (PPE có thời hạn sử dụng).',
            md: 3
          },
          {
            name: 'Quản lý hạn sử dụng PPE',
            desc: 'Theo dõi hạn sử dụng: (1) Mỗi PPE có ngày sản xuất, hạn sử dụng, (2) Tự động tính ngày hết hạn, (3) Ghi nhận thời hạn bảo hành, (4) Cảnh báo trước khi hết hạn: 30/7/3 ngày, (5) Đề xuất thay thế khi hết hạn, (6) Lịch sử thay thế PPE.',
            md: 2
          },
          {
            name: 'Cảnh báo hết hạn PPE',
            desc: 'Hệ thống tự động cảnh báo: (1) PPE hết hạn sử dụng - badge đỏ, (2) PPE sắp hết hạn - badge vàng, (3) Nhân viên chưa nhận PPE bắt buộc - cảnh báo trên dashboard nhân sự. Gửi email cho người phụ trách và nhân viên.',
            md: 1
          },
          {
            name: 'Tìm kiếm & Filter PPE',
            desc: 'Tìm kiếm: Theo tên, mã PPE. Filter: Theo loại, theo trạng thái (còn hạn/hết hạn), theo nhân viên được cấp, theo khoảng thời gian cấp. Kết quả phân trang, hiển thị nhanh thông tin tổng quát.',
            md: 1
          },
          {
            name: 'Xem chi tiết PPE',
            desc: 'Trang chi tiết hiển thị: (1) Thông tin PPE đầy đủ, (2) Số lượng tồn kho, (3) Danh sách nhân viên đã cấp, (4) Hạn sử dụng, (5) Lịch sử cấp phát, (6) Nút chỉnh sửa, nút cấp phát, nút xuất kho.',
            md: 1
          },
          {
            name: 'Chỉnh sửa / Xóa PPE',
            desc: 'Chỉnh sửa: Cập nhật thông tin PPE. Xóa: Chỉ xóa được khi không có ai được cấp PPE đó. PPE đã cấp phát thì không xóa khỏi danh mục mà chỉ đánh dấu "Không còn sử dụng".',
            md: 1
          },
        ]
      },
      {
        stt: 15,
        module: 'SỨC KHỎE NGHỀ NGHIỆP',
        subFunctions: [
          {
            name: 'Dashboard 7 tabs sức khỏe',
            desc: 'Bảng điều khiển với 7 tab: (1) Tổng quan - KPI sức khỏe tổng thể, (2) Hồ sơ - danh sách hồ sơ sức khỏe, (3) Kế hoạch - lịch khám định kỳ, (4) Phơi nhiễm - theo dõi phơi nhiễm, (5) Bệnh nghề nghiệp - danh sách bệnh nghề, (6) TNLĐ - tai nạn lao động, (7) Báo cáo - thống kê chi tiết. Mỗi tab có dashboard riêng.',
            md: 3
          },
          {
            name: 'CRUD hồ sơ sức khỏe',
            desc: 'Tạo hồ sơ: Nhập thông tin nhân viên, kết quả khám sức khỏe gần nhất, bệnh lý đã biết, dị ứng. Xem danh sách hồ sơ, tìm kiếm, phân trang. Chỉnh sửa thông tin. Xóa hồ sơ (chỉ khi không có dữ liệu khám liên quan).',
            md: 4
          },
          {
            name: 'Quản lý khám định kỳ',
            desc: 'CRUD lịch khám: (1) Tạo kế hoạch khám: Chọn nhân viên/phòng ban, loại khám (định kỳ/đột xuất/trước khi vào làm), ngày khám, cơ sở y tế, (2) Gửi thông báo cho nhân viên, (3) Theo dõi đã khám/chưa khám, (4) Nhập kết quả khám: Kết luận, lớp sức khỏe, bệnh lý phát hiện, (5) Cảnh báo nhắc lịch khám.',
            md: 4
          },
          {
            name: 'Phân loại lớp sức khỏe',
            desc: 'Phân loại theo kết quả khám: (1) Lớp I (Bình thường) - đủ sức khỏe làm việc bình thường, (2) Lớp II - có bệnh lý nhẹ, theo dõi định kỳ, (3) Lớp III - bệnh lý trung bình, hạn chế một số công việc nặng, (4) Lớp IV - bệnh lý nặng, hạn chế nhiều công việc, (5) Lớp V - không đủ sức khỏe, cần điều trị. Dashboard thống kê theo lớp.',
            md: 2
          },
          {
            name: 'Quản lý phơi nhiễm',
            desc: 'Theo dõi phơi nhiễm: (1) Loại phơi nhiễm: Hóa chất (dung môi, axit, kiềm), Bụi (bụi phổi, silica), Tiếng ồn (≥85dB), Nhiệt (≥35°C), Tia phóng xạ, Sinh học (vi khuẩn, virus), (2) Vị trí làm việc có nguy cơ, (3) Thời gian tiếp xúc (giờ/ngày), (4) Cường độ/nồng độ, (5) Kết quả đo. Cảnh báo khi vượt ngưỡng cho phép.',
            md: 3
          },
          {
            name: 'Đánh giá mức độ phơi nhiễm',
            desc: 'Đánh giá chi tiết: (1) Thời gian phơi nhiễm: Số giờ/ngày, số ngày/năm, (2) Cường độ: Nồng độ/liều lượng đo được, (3) Tần suất: Liên tục/thỉnh thoảng/hiếm khi, (4) Kết hợp: Đánh giá tổng thể mức độ phơi nhiễm (Thấp/Trung bình/Cao/Rất cao), (5) So sánh với ngưỡng giới hạn cho phép (PEL/TLV), (6) Đề xuất biện pháp kiểm soát.',
            md: 2
          },
          {
            name: 'Quản lý bệnh nghề nghiệp',
            desc: 'CRUD bệnh nghề nghiệp: (1) Loại bệnh: Bụi phổi, viêm da nghề nghiệp, điếc nghề nghiệp, viêm phế quản, ung thư nghề nghiệp..., (2) Ngày phát hiện, ngày chẩn đoán, (3) Bác sĩ chẩn đoán, cơ sở y tế, (4) Mức độ: Nhẹ/Trung bình/Nặng, (5) Nhân viên bị bệnh, phòng ban, (6) Nguyên nhân nghề nghiệp liên quan, (7) Phương pháp điều trị, (8) Theo dõi tiến triển.',
            md: 3
          },
          {
            name: 'Quản lý TNLĐ (Tai nạn lao động)',
            desc: 'CRUD TNLĐ: (1) Thông tin TNLĐ: Ngày xảy ra, địa điểm, mô tả tai nạn, (2) Người bị nạn: Nhân viên, phòng ban, (3) Mức độ nghiêm trọng: Nhẹ/Trung bình/Nghiêm trọng/Tử vong, (4) Nguyên nhân: Thiết bị/Con người/Môi trường/Quản lý, (5) Thiệt hại: Ngày nghỉ, chi phí điều trị, (6) Liên kết với module Sự cố, (7) Theo dõi điều trị và phục hồi.',
            md: 3
          },
          {
            name: 'Quản lý hạn chế công việc',
            desc: 'Ghi nhận hạn chế: (1) Bệnh mãn tính: Tiểu đường, tim mạch, hô hấp, gan, thận..., (2) Hạn chế thể chất: Không leo cao >2m, không nâng >15kg, không làm đêm, không tiếp xúc hóa chất..., (3) Dị ứng: Hóa chất, bụi, thực phẩm, latex..., (4) Ghi rõ mức độ hạn chế (tạm thời/vĩnh viễn), thời hạn, bác sĩ khuyến cáo. Tự động cảnh báo khi giao việc không phù hợp.',
            md: 2
          },
          {
            name: 'Liên kết với sự cố tai nạn',
            desc: 'Tự động tạo hồ sơ sức khỏe từ TNLĐ: (1) Khi có TNLĐ → Hệ thống tự động tạo hồ sơ SKNN, (2) Copy thông tin nhân viên, (3) Tự động lên lịch khám định kỳ đặc biệt, (4) Theo dõi tiến trình điều trị TNLĐ, (5) Kết nối 2 chiều: Xem TNLĐ biết hồ sơ SK, xem hồ sơ SK thấy TNLĐ liên quan.',
            md: 2
          },
          {
            name: 'Báo cáo sức khỏe',
            desc: 'Báo cáo tổng hợp: (1) Thống kê lớp sức khỏe: Số nhân viên theo lớp I/II/III/IV/V, (2) Báo cáo bệnh nghề nghiệp: Số ca mới, tổng số ca, xu hướng, (3) Báo cáo phơi nhiễm: Số nhân viên có nguy cơ, mức độ, (4) Báo cáo TNLĐ: Số vụ, ngày nghỉ, chi phí, (5) So sánh với kỳ trước, với ngành. Export Excel/PDF.',
            md: 2
          },
          {
            name: 'Xuất báo cáo SKNN',
            desc: 'Xuất báo cáo: (1) Báo cáo năm theo quy định Nghị định 39/2016, (2) Báo cáo bệnh nghề nghiệp gửi cơ quan y tế, (3) Báo cáo TNLĐ gửi cơ quan lao động, (4) Báo cáo chi tiết theo yêu cầu. Hỗ trợ export Excel và PDF với format chuẩn.',
            md: 2
          },
          {
            name: 'Tìm kiếm & Filter hồ sơ SK',
            desc: 'Tìm kiếm: Theo họ tên, mã nhân viên. Filter: Theo phòng ban, lớp sức khỏe, trạng thái khám (đã khám/chưa khám), loại bệnh nghề nghiệp, mức độ phơi nhiễm. Kết quả phân trang, hiển thị nhanh thông tin tổng quát.',
            md: 2
          },
          {
            name: 'Xem chi tiết hồ sơ sức khỏe',
            desc: 'Trang chi tiết hiển thị: (1) Thông tin nhân viên, (2) Lớp sức khỏe hiện tại, (3) Lịch sử khám: Ngày khám, kết quả, bác sĩ, cơ sở, (4) Bệnh lý hiện tại, (5) Mức độ phơi nhiễm, (6) Bệnh nghề nghiệp (nếu có), (7) TNLĐ liên quan, (8) Hạn chế công việc, (9) Nút in hồ sơ.',
            md: 1
          },
        ]
      },
      {
        stt: 16,
        module: 'GIÁM SÁT KHO QUỸ (VAULT)',
        subFunctions: [
          {
            name: 'Dashboard 4 tabs giám sát',
            desc: 'Bảng điều khiển với 4 tab: (1) Tổng quan - KPI tổng thể, (2) Tài sản - theo dõi tài sản trong kho, (3) Báo cáo - thống kê cảnh báo, (4) Cấu hình - thiết lập thiết bị. Mỗi tab hiển thị số liệu và biểu đồ tương ứng. Real-time update.',
            md: 3
          },
          {
            name: 'CRUD kho quỹ',
            desc: 'Tạo kho quỹ: Nhập tên, mã kho, địa chỉ, loại kho (tiền mặt/vàng/tài liệu/tổng), người quản lý. Xem danh sách kho, tìm kiếm. Chỉnh sửa thông tin. Xóa kho (chỉ khi không có tài sản).',
            md: 3
          },
          {
            name: 'Giám sát Camera',
            desc: 'Quản lý camera: (1) Thêm/sửa/xóa camera: Tên, vị trí, IP/URL, loại (IP/Analog), (2) Xem real-time: Mở nhiều camera cùng lúc, (3) Xem lại: Phát lại footage theo thời gian, (4) Phân loại camera: Kho tiền, cửa ra vào, hành lang..., (5) Cảnh báo khi camera offline, (6) PTZ control nếu camera hỗ trợ.',
            md: 3
          },
          {
            name: 'Giám sát FaceID',
            desc: 'Nhận diện khuôn mặt: (1) Kết nối camera với AI nhận diện, (2) Ghi nhận người ra/vào: Thời gian, khuôn mặt, camera, (3) Đếm số người trong kho: So sánh với số người cho phép, (4) Cảnh báo khi có người lạ (không có trong database), (5) Lưu trữ ảnh khuôn mặt khi có cảnh báo.',
            md: 3
          },
          {
            name: 'Giám sát Terminal',
            desc: 'Quản lý terminal POS: (1) Thêm/sửa terminal: Mã terminal, IP, vị trí, (2) Theo dõi giao dịch: Số giao dịch, số tiền, thời gian, (3) Đối soát số tiền: So sánh terminal với thực tế trong kho, (4) Cảnh báo chênh lệch, (5) Báo cáo tổng hợp theo ngày/giờ.',
            md: 2
          },
          {
            name: 'Giám sát DoorCam (Cửa)',
            desc: 'Giám sát cửa kho: (1) Camera chuyên dụng ghi hình cửa ra vào, (2) Phát hiện mở cửa: Ghi nhận thời gian, camera, (3) Cảnh báo cửa mở bất thường (ngoài giờ làm việc, khi không có ai), (4) Liên kết với FaceID: Biết ai mở cửa, (5) Lưu footage khi có sự kiện.',
            md: 2
          },
          {
            name: 'Cảnh báo 5 loại',
            desc: 'Hệ thống cảnh báo tự động: (1) Đột nhập - phát hiện người lạ, (2) Mở cửa trái phép - cửa mở ngoài giờ, (3) Thiết bị offline - camera/terminal mất kết nối, (4) Hành vi bất thường - số người trong kho vượt cho phép, (5) Sai số người - vào/ra không khớp. Mỗi cảnh báo có mức độ: Thấp/Trung bình/Cao/Nghiêm trọng.',
            md: 3
          },
          {
            name: 'Xác nhận/xử lý cảnh báo',
            desc: 'Quản lý cảnh báo: (1) Danh sách cảnh báo: Thời gian, loại, mức độ, trạng thái, (2) Xem chi tiết: Camera ghi hình, ảnh khuôn mặt, thông tin liên quan, (3) Acknowledge - xác nhận đã xem, (4) Resolve - đánh dấu đã xử lý xong, (5) Ghi chú lý do, hành động đã thực hiện, (6) Cảnh báo chưa xử lý hiển thị đỏ trên dashboard.',
            md: 2
          },
          {
            name: 'Nhật ký hoạt động kho quỹ',
            desc: 'Ghi lại toàn bộ hoạt động: (1) Mở/đóng kho: Ai mở, giờ nào, có ai vào cùng không, (2) Nhập/xuất tài sản: Ai nhập/xuất, gì, số lượng, thời gian, (3) Ra/vào người: Ai vào, giờ vào, giờ ra, camera ghi hình. Log chỉ đọc, không sửa/xóa. Filter theo người, thời gian, loại hoạt động.',
            md: 2
          },
          {
            name: 'CRUD tài sản trong kho',
            desc: 'Quản lý tài sản: (1) Thêm/sửa/xóa tài sản: Tiền mặt (tờ, hộp), Vàng (loại, trọng lượng), Chứng từ (loại, số lượng), Thiết bị (tên, serial), (2) Ghi nhận số lượng tồn, vị trí trong kho, (3) QR code để tracking, (4) Lịch sử nhập/xuất từng tài sản.',
            md: 3
          },
          {
            name: 'Theo dõi trạng thái tài sản',
            desc: 'Trạng thái tài sản: (1) Trong kho - đang được lưu trữ, (2) Đã xuất - đã được đưa ra ngoài, (3) Bảo trì - đang sửa chữa, (4) Thanh lý - đã loại bỏ. Theo dõi: Ngày nhập, ngày xuất, người nhận, mục đích xuất.',
            md: 2
          },
          {
            name: 'Báo cáo kho quỹ',
            desc: 'Báo cáo đa chiều: (1) Báo cáo hoạt động: Số lần mở kho, vào/ra, (2) Báo cáo cảnh báo: Số cảnh báo theo loại, mức độ, (3) Báo cáo tài sản: Biến động tồn kho, (4) Báo cáo FaceID: Danh sách vào/ra, (5) So sánh với kỳ trước. Export Excel/PDF.',
            md: 1
          },
          {
            name: 'Cấu hình thiết bị giám sát',
            desc: 'Thiết lập thiết bị: (1) Thêm/sửa/xóa camera: IP, credentials, vị trí, (2) Thêm/sửa terminal POS: IP, cấu hình, (3) Cấu hình ngưỡng cảnh báo: Số người cho phép, giờ mở cửa bình thường, (4) Cấu hình AI: Độ nhạy nhận diện, ngưỡng phát hiện bất thường.',
            md: 1
          },
        ]
      },
      {
        stt: 17,
        module: 'VẬT TƯ & CHI PHÍ Y TẾ',
        subFunctions: [
          {
            name: 'Dashboard 5 tabs vật tư',
            desc: 'Bảng điều khiển với 5 tab: (1) Kho - tồn kho tổng thể, (2) Nhật ký - lịch sử nhập/xuất, (3) Chi phí - chi phí y tế, (4) Cảnh báo - hàng cần nhập, (5) Mua hàng - đề xuất và phê duyệt. Mỗi tab hiển thị KPI và biểu đồ tương ứng.',
            md: 3
          },
          {
            name: 'CRUD vật tư y tế',
            desc: 'Tạo vật tư: Nhập tên, loại, mã SKU, đơn vị tính, giá, số lượng tồn, ngưỡng tối thiểu, nhà cung cấp. Xem danh sách vật tư, tìm kiếm, phân trang. Chỉnh sửa thông tin. Xóa vật tư (chỉ khi tồn = 0).',
            md: 4
          },
          {
            name: 'Phân loại vật tư',
            desc: 'Phân loại theo danh mục: (1) Thuốc - thuốc thông thường, thuốc đặc trị, (2) Băng gạc - băng, gạc, bông, (3) Thiết bị - máy đo huyết áp, nhiệt kế, (4) Vật dụng tiêu hao - khẩu trang, găng tay, (5) Thuốc giải độc - theo danh mục, (6) Dụng cụ - kéo, panh, (7) Khác. Filter và thống kê theo loại.',
            md: 2
          },
          {
            name: 'Nhập kho vật tư',
            desc: 'Tạo phiếu nhập kho: (1) Chọn vật tư, số lượng nhập, đơn giá, (2) Ghi nhận nhà cung cấp, số hóa đơn, ngày nhập, (3) Upload hóa đơn đính kèm, (4) Hệ thống tự động cộng số lượng vào tồn kho, (5) Ghi log nhập kho. Cập nhật tồn kho real-time.',
            md: 2
          },
          {
            name: 'Xuất kho vật tư',
            desc: 'Tạo phiếu xuất kho: (1) Chọn vật tư, số lượng xuất, (2) Ghi nhận người nhận, phòng ban, mục đích sử dụng, (3) Kiểm tra tồn kho trước khi xuất, (4) Hệ thống tự động trừ số lượng khỏi tồn kho, (5) Ghi log xuất kho. Cảnh báo nếu xuất vượt tồn.',
            md: 2
          },
          {
            name: 'Điều chỉnh tồn kho',
            desc: 'Điều chỉnh số lượng: (1) Chọn vật tư, số lượng điều chỉnh (tăng/giảm), (2) Ghi rõ lý do: Kiểm kê phát hiện chênh lệch, hàng hỏng, hết hạn, mất mát..., (3) Cần approval từ quản lý nếu số lượng lớn, (4) Hệ thống cập nhật tồn kho. Ghi log điều chỉnh.',
            md: 2
          },
          {
            name: 'CRUD nhà cung cấp',
            desc: 'Tạo nhà cung cấp: Nhập tên, địa chỉ, email, điện thoại, người liên hệ, mã số thuế. Xem danh sách NCC, tìm kiếm. Chỉnh sửa thông tin. Xóa NCC (chỉ khi không có giao dịch).',
            md: 2
          },
          {
            name: 'Quản lý chi phí y tế',
            desc: 'CRUD chi phí: (1) Loại chi phí: Khám bệnh, điều trị nội trú, điều trị ngoại trú, thuốc, TNLĐ, tai nạn, khám tuyển dụng, khám định kỳ, (2) Nhập chi phí: Ngày, nhân viên, loại, số tiền, nhà cung cấp, mô tả, (3) Theo dõi nguồn chi trả: Công ty, bảo hiểm, nhân viên tự chi, (4) Dashboard chi phí theo tháng/quý.',
            md: 3
          },
          {
            name: 'Theo dõi nguồn chi trả',
            desc: 'Quản lý nguồn chi trả: (1) Công ty - chi phí do công ty chịu, (2) Bảo hiểm - chi phí bảo hiểm chi trả, (3) Nhân viên - nhân viên tự chi, (4) Khác. Dashboard thống kê chi phí theo nguồn, tỷ lệ công ty/bảo hiểm/nhân viên.',
            md: 2
          },
          {
            name: 'Cảnh báo tồn kho',
            desc: 'Hệ thống tự động cảnh báo: (1) Hết hàng - tồn = 0, cần nhập ngay, (2) Sắp hết - tồn ≤ ngưỡng tối thiểu, (3) Sắp hết hạn - hàng sắp hết hạn sử dụng (30 ngày), (4) Nguy cấp - tồn = 0 và là vật tư thiết yếu. Gửi email cho người quản lý kho.',
            md: 3
          },
          {
            name: 'Đề xuất mua hàng',
            desc: 'Tự động đề xuất: (1) Khi tồn kho ≤ ngưỡng → Hệ thống tự tạo đề xuất mua, (2) Thủ công: Người dùng tạo đề xuất, chọn vật tư, số lượng, nhà cung cấp, (3) Ghi mục đích mua, người đề xuất, ngày, (4) Hệ thống gửi notification cho người phê duyệt.',
            md: 3
          },
          {
            name: 'Phê duyệt đề xuất',
            desc: 'Workflow phê duyệt: (1) Người đề xuất gửi phê duyệt, (2) Email thông báo cho quản lý, (3) Quản lý xem chi tiết, bấm "Duyệt" hoặc "Từ chối" kèm lý do, (4) Nếu duyệt → Đề xuất chuyển sang trạng thái "Đã duyệt", có thể tạo đơn đặt hàng, (5) Nếu từ chối → Quay lại để sửa. Ghi log.',
            md: 2
          },
          {
            name: 'Nhật ký giao dịch kho',
            desc: 'Ghi lại toàn bộ giao dịch: (1) Nhập kho: Ai nhập, vật tư, số lượng, ngày, (2) Xuất kho: Ai xuất, vật tư, số lượng, ai nhận, ngày, (3) Điều chỉnh: Ai điều chỉnh, vật tư, số lượng, lý do, ngày. Filter theo loại giao dịch, ngày, vật tư, người.',
            md: 2
          },
          {
            name: 'Tìm kiếm & Filter vật tư',
            desc: 'Tìm kiếm: Theo tên, mã vật tư. Filter: Theo loại, theo trạng thái tồn kho (còn hạn/hết hạn/sắp hết), theo nhà cung cấp, theo khoảng thời gian. Kết quả phân trang.',
            md: 1
          },
        ]
      },
      {
        stt: 18,
        module: 'NHÀ THẦU HSSE',
        subFunctions: [
          {
            name: 'Dashboard 4 views nhà thầu',
            desc: 'Bảng điều khiển với 4 view: (1) Danh sách - toàn bộ nhà thầu, (2) Blacklist - nhà thầu bị cấm, (3) Sắp hết hạn - giấy tờ cần gia hạn, (4) Báo cáo - thống kê hiệu suất. Mỗi view hiển thị số liệu và danh sách tương ứng.',
            md: 3
          },
          {
            name: 'Đăng ký nhà thầu (Form multi-step)',
            desc: 'Form đăng ký 4 bước: (1) Bước 1 - Thông tin: Tên công ty, MST, địa chỉ, người đại diện, (2) Bước 2 - Hồ sơ pháp lý: Giấy phép kinh doanh, đăng ký kinh doanh, chứng chỉ HSSE, (3) Bước 3 - Nhân sự: Người phụ trách HSSE, chứng chỉ, danh sách nhân viên làm việc, (4) Bước 4 - Xác nhận: Kiểm tra thông tin, upload bổ sung, bấm đăng ký. Mỗi bước có validation.',
            md: 4
          },
          {
            name: 'CRUD hồ sơ pháp lý nhà thầu',
            desc: 'Quản lý giấy tờ: (1) Thêm/sửa/xóa giấy tờ: Loại (ĐKKD, GPLĐ, PCCC, ATLD, BHXH...), số, ngày cấp, ngày hết hạn, file đính kèm, (2) Cảnh báo hết hạn: 30/7/3 ngày, (3) Dashboard thống kê giấy tờ hết hạn, sắp hết hạn, (4) Upload file scan/PDF.',
            md: 3
          },
          {
            name: 'Quản lý nhân sự chủ chốt',
            desc: 'CRUD nhân sự nhà thầu: (1) Thông tin: Họ tên, chức vụ, email, điện thoại, (2) Chứng chỉ HSSE: Loại, số, ngày cấp, ngày hết hạn, (3) Cảnh báo chứng chỉ hết hạn, (4) Gán vai trò: Người phụ trách HSSE, người giám sát, công nhân, (5) Số lần làm việc tại công ty.',
            md: 3
          },
          {
            name: 'Đánh giá HSSE rating',
            desc: 'Đánh giá nhà thầu: (1) Rating 1-5 sao dựa trên: Tuân thủ ATLD, số sự cố, chất lượng công việc, phối hợp..., (2) Ghi nhận đánh giá: Ngày, người đánh giá, nội dung, điểm, (3) Lịch sử đánh giá: Xem các lần đánh giá trước, xu hướng tăng/giảm, (4) Dashboard hiển thị nhà thầu có rating thấp cần chú ý.',
            md: 2
          },
          {
            name: 'Quản lý trạng thái nhà thầu',
            desc: 'Trạng thái: (1) Chờ duyệt - đang chờ xét duyệt hồ sơ, (2) Điều kiện - đạt yêu cầu, được phép hoạt động, (3) Tạm dừng - tạm ngừng do vi phạm, (4) Đã duyệt - đã qua đánh giá, (5) Blacklist - bị cấm vĩnh viễn. Tự động cập nhật trạng thái theo kết quả đánh giá.',
            md: 2
          },
          {
            name: 'Theo dõi hết hạn nhà thầu',
            desc: 'Hệ thống tự động theo dõi: (1) Giấy tờ hết hạn: GPLĐ, chứng chỉ, BHXH..., (2) 60 ngày trước - thông báo cần gia hạn, (3) 30 ngày trước - cảnh báo màu vàng, (4) 7 ngày trước - cảnh báo màu cam, (5) Đã hết hạn - cảnh báo màu đỏ, không cho phép hoạt động. Gửi email nhắc nhở.',
            md: 2
          },
          {
            name: 'Quản lý sự cố nhà thầu',
            desc: 'Ghi nhận sự cố: (1) Khi nhà thầu gây ra sự cố → Ghi nhận vào hồ sơ, (2) Thông tin: Ngày, mô tả, mức độ, thiệt hại, (3) Liên kết với module Sự cố, (4) Ảnh hưởng đến rating nhà thầu, (5) Dashboard thống kê sự cố theo nhà thầu.',
            md: 2
          },
          {
            name: 'Phân quyền HSSE Officer nhà thầu',
            desc: 'Đánh dấu người có chứng chỉ: (1) Nhân sự nhà thầu có chứng chỉ ATLD/PCCC được đánh dấu "HSSE Officer", (2) Chỉ những người này mới được phê duyệt giấy phép làm việc cho nhà thầu, (3) Dashboard hiển thị số HSSE Officer còn hạn/chứng chỉ.',
            md: 1
          },
          {
            name: 'Quản lý Blacklist nhà thầu',
            desc: 'CRUD blacklist: (1) Thêm nhà thầu vào blacklist: Chọn nhà thầu, ghi lý do, ngày thêm, (2) Lý do: Vi phạm ATLD nghiêm trọng, sự cố gây chết/nghiêm trọng, gian lận, (3) Nhà thầu trong blacklist không được phép đăng ký mới, (4) Có thể xóa khỏi blacklist sau khi xem xét (admin duyệt), (5) Dashboard hiển thị số nhà thầu trong blacklist.',
            md: 2
          },
          {
            name: 'Báo cáo hiệu suất nhà thầu',
            desc: 'Báo cáo tổng hợp: (1) Số nhà thầu theo trạng thái, rating, (2) Số sự cố theo nhà thầu, (3) Giấy tờ hết hạn/sắp hết hạn, (4) Đánh giá HSSE: Trung bình rating theo nhà thầu, xu hướng, (5) So sánh giữa các nhà thầu cùng lĩnh vực, (6) Nhận diện nhà thầu cần cải thiện. Export Excel/PDF.',
            md: 2
          },
          {
            name: 'Tìm kiếm & Filter nhà thầu',
            desc: 'Tìm kiếm: Theo tên, MST, người đại diện. Filter: Theo trạng thái, rating (1-5 sao), lĩnh vực, ngày đăng ký, có giấy tờ hết hạn hay không. Kết quả phân trang, hiển thị nhanh thông tin tổng quát.',
            md: 1
          },
          {
            name: 'Xem chi tiết nhà thầu',
            desc: 'Trang chi tiết hiển thị: (1) Thông tin công ty đầy đủ, (2) Hồ sơ pháp lý với trạng thái, (3) Nhân sự chủ chốt với chứng chỉ, (4) Rating và lịch sử đánh giá, (5) Sự cố liên quan, (6) Hợp đồng đang thực hiện, (7) Giấy phép làm việc gần đây, (8) Nút chỉnh sửa, đánh giá, blacklist.',
            md: 1
          },
        ]
      },
    ]
  },
  {
    group: 'PHẦN 2: MODULE BỔ SUNG',
    groupBg: 'FF5B3A8C',
    rows: [
      {
        stt: 19,
        module: 'QUẢN TRỊ & PHÂN QUYỀN',
        subFunctions: [
          {
            name: 'CRUD người dùng',
            desc: 'Tạo tài khoản: Nhập họ tên, email, mật khẩu tạm, phòng ban, vị trí, vai trò, trạng thái (Active/Inactive/Locked). Xem danh sách users, tìm kiếm, phân trang. Chỉnh sửa thông tin, cập nhật vai trò. Vô hiệu hóa (khóa) user mà không xóa để giữ lịch sử. Xóa user (chỉ khi không có dữ liệu liên quan).',
            md: 4
          },
          {
            name: 'CRUD vai trò (Role)',
            desc: 'Quản lý vai trò: (1) Admin - toàn quyền, (2) QHSE Manager - quản lý toàn bộ HSSE, (3) HSSE Officer - nhân viên HSSE, (4) Department Manager - quản lý phòng ban, (5) User - người dùng thường, (6) Viewer - chỉ xem. Thêm/sửa/xóa vai trò tùy chỉnh. Mỗi vai trò có danh sách quyền riêng.',
            md: 3
          },
          {
            name: 'Phân quyền theo module',
            desc: 'Cấu hình quyền truy cập: (1) Với mỗi role, chọn module nào được phép truy cập, (2) 21 modules: Tổng quan, Chính sách, Văn bản PL, Kiểm định, Hợp đồng, Rủi ro, Sự cố, CAPA, Giấy phép, Kiểm tra, PCCC, Nhân sự, Đào tạo, PPE, Sức khỏe, Kho quỹ, Vật tư, Nhà thầu, Báo cáo, Quản trị, Thông báo, (3) Nếu không có quyền → Module không hiển thị trong menu.',
            md: 3
          },
          {
            name: 'Phân quyền theo chức năng (CRUD)',
            desc: 'Cấu hình quyền chi tiết trong mỗi module: (1) Create - tạo mới, (2) Read - xem, (3) Update - chỉnh sửa, (4) Delete - xóa, (5) Approve - phê duyệt, (6) Export - xuất dữ liệu. Ví dụ: User có thể xem sự cố nhưng không được tạo mới. Viewer chỉ có quyền Read và Export.',
            md: 4
          },
          {
            name: 'Phân quyền theo phòng ban',
            desc: 'Giới hạn xem dữ liệu theo phòng ban: (1) User chỉ thấy dữ liệu của phòng ban mình, (2) Department Manager thấy dữ liệu phòng ban mình quản lý, (3) QHSE Manager thấy tất cả hoặc theo cấu hình, (4) Admin thấy tất cả. Cấu hình: Cho phép xem tất cả / Chỉ phòng ban của mình / Nhiều phòng ban được chỉ định.',
            md: 3
          },
          {
            name: 'Quản lý menu theo quyền',
            desc: 'Menu động theo quyền: (1) User chỉ thấy menu của module được phép truy cập, (2) Không hiển thị menu của module không có quyền, (3) Sidebar tự động ẩn/hiện theo role, (4) Breadcrumb và page title cũng thay đổi theo quyền.',
            md: 2
          },
          {
            name: 'Đăng nhập (Login)',
            desc: 'Form đăng nhập: (1) Email + Mật khẩu, (2) "Quên mật khẩu" → Gửi email reset password, (3) "Ghi nhớ đăng nhập" - lưu token, (4) Xác thực: Kiểm tra credentials với database, (5) JWT token: Tạo token chứa user_id, role, permissions khi đăng nhập thành công, (6) Redirect về dashboard sau khi login.',
            md: 3
          },
          {
            name: 'Đăng xuất (Logout)',
            desc: 'Đăng xuất: (1) Xóa JWT token khỏi client (localStorage/cookie), (2) Xóa session phía server, (3) Redirect về trang login, (4) Ghi log đăng xuất (thời gian, user). Auto logout khi token hết hạn (24h).',
            md: 1
          },
          {
            name: 'Đổi mật khẩu',
            desc: 'Form đổi mật khẩu: (1) Nhập mật khẩu cũ + mật khẩu mới + xác nhận mật khẩu mới, (2) Validation: Mật khẩu mới ≥ 8 ký tự, có chữ hoa, chữ thường, số, ký tự đặc biệt, (3) Không trùng với 5 mật khẩu gần nhất, (4) Đổi mật khẩu bắt buộc lần đầu đăng nhập, (5) Gửi email thông báo khi đổi mật khẩu thành công.',
            md: 2
          },
          {
            name: 'Khóa/mở khóa tài khoản',
            desc: 'Quản lý trạng thái tài khoản: (1) Khóa tài khoản: Admin khóa user vi phạm hoặc không hoạt động > 90 ngày, (2) Auto lock: Khóa tự động sau 5 lần đăng nhập sai, (3) Mở khóa: Admin mở khóa, user phải đổi mật khẩu sau khi mở, (4) Gửi email thông báo khi bị khóa/mở khóa.',
            md: 2
          },
          {
            name: 'Nhật ký truy cập (Audit log)',
            desc: 'Ghi lại toàn bộ hoạt động: (1) Ai đăng nhập/đăng xuất, thời gian, IP, (2) Ai tạo/sửa/xóa dữ liệu gì, thời gian nào, (3) Ai truy cập module nào, (4) Ai phê duyệt/từ chối gì. Log chỉ đọc, không sửa/xóa. Filter theo người dùng, ngày, module, loại hoạt động. Lưu trữ 12 tháng.',
            md: 3
          },
          {
            name: 'Permission matrix',
            desc: 'Ma trận phân quyền: (1) Hàng = Role (Admin, QHSE Manager, HSSE Officer, User, Viewer...), (2) Cột = Module, (3) Ô = Quyền (Create/Read/Update/Delete/Approve/Export), (4) Checkbox cho phép/từ chối mỗi quyền. Export ma trận ra Excel. Import ma trận từ Excel để cấu hình nhanh.',
            md: 3
          },
          {
            name: 'Quản lý phiên làm việc',
            desc: 'Quản lý session: (1) Session timeout: 30 phút không hoạt động → Tự động logout, (2) Cảnh báo: 5 phút trước khi timeout → Hiển thị popup "Bạn sẽ bị đăng xuất sau X phút. Tiếp tục?", (3) Single session: 1 user chỉ đăng nhập 1 nơi (hoặc cho phép multi-device trong cấu hình), (4) Dashboard quản lý: Xem danh sách user đang online, force logout nếu cần.',
            md: 2
          },
          {
            name: 'Phân quyền dữ liệu (Row-level security)',
            desc: 'Bảo mật dữ liệu cấp dòng: (1) User chỉ thấy dữ liệu của phòng ban mình, (2) User chỉ thấy dữ liệu mình tạo (hoặc được chia sẻ), (3) Manager thấy dữ liệu team, (4) Cấu hình rules: Module nào áp dụng, điều kiện lọc nào. Rule được apply tự động vào mọi query, không cần code thủ công.',
            md: 2
          },
          {
            name: 'Import/Export users',
            desc: 'Import users: (1) Upload file Excel theo template (Email, Họ tên, Phòng ban, Vai trò), (2) Validate dữ liệu trước khi import, (3) Preview dữ liệu sẽ import, (4) Xử lý xung đột: Tạo mới/Update nếu đã tồn tại, (5) Báo cáo kết quả: Bao nhiêu thành công, bao nhiêu lỗi. Export users: Download file Excel danh sách users hiện tại.',
            md: 2
          },
        ]
      },
      {
        stt: 20,
        module: 'BÁO CÁO TỔNG HỢP',
        subFunctions: [
          {
            name: 'Dashboard báo cáo tổng hợp',
            desc: 'Bảng điều khiển tổng hợp: (1) KPI tổng thể HSSE: Số rủi ro, sự cố, CAPA, tuân thủ..., (2) Biểu đồ so sánh: Tháng này vs tháng trước, vs cùng kỳ năm ngoái, (3) Alert: Những chỉ số vượt ngưỡng, cần chú ý, (4) Quick access: Truy cập nhanh các báo cáo thường dùng, (5) Filter theo thời gian, phòng ban.',
            md: 3
          },
          {
            name: 'Báo cáo theo thời gian',
            desc: 'Báo cáo theo khoảng thời gian: (1) Ngày - báo cáo ngày, (2) Tuần - báo cáo tuần, (3) Tháng - báo cáo tháng, (4) Quý - báo cáo quý, (5) Năm - báo cáo năm, (6) Tùy chọn: Chọn ngày bắt đầu và kết thúc tùy ý. So sánh giữa các kỳ: Tháng này vs tháng trước, Quý này vs Quý trước.',
            md: 3
          },
          {
            name: 'Báo cáo theo phòng ban',
            desc: 'Báo cáo chi tiết theo phòng ban: (1) Chọn 1 hoặc nhiều phòng ban, (2) KPI theo phòng ban: Số rủi ro, sự cố, CAPA, tuân thủ, đào tạo..., (3) So sánh giữa các phòng ban, (4) Nhận diện phòng ban có vấn đề cần cải thiện, (5) Biểu đồ cột, biểu đồ tròn. Export Excel/PDF theo từng phòng ban.',
            md: 3
          },
          {
            name: 'Báo cáo rủi ro',
            desc: 'Báo cáo đánh giá rủi ro: (1) Tổng số rủi ro theo mức độ, (2) Ma trận rủi ro: Số rủi ro trong mỗi ô, (3) Xu hướng rủi ro theo tháng, (4) Biện pháp: Đã hoàn thành / Đang thực hiện / Quá hạn, (5) Top rủi ro nghiêm trọng nhất, (6) Rủi ro mới phát sinh trong kỳ. Export Excel/PDF.',
            md: 2
          },
          {
            name: 'Báo cáo sự cố',
            desc: 'Báo cáo sự cố chi tiết: (1) KPI: LTIR, TRIR, Severity Rate, Days Lost, (2) Số sự cố theo loại, mức độ, khu vực, (3) Xu hướng sự cố theo tháng/quý, (4) So sánh với mục tiêu năm, với cùng kỳ năm ngoái, (5) Top nguyên nhân gây sự cố, (6) CAPA liên quan: Tiến độ hoàn thành. Export Excel/PDF.',
            md: 3
          },
          {
            name: 'Báo cáo đào tạo',
            desc: 'Báo cáo đào tạo HSSE: (1) Số khóa học đã tổ chức, tổng giờ đào tạo, (2) Số nhân viên tham gia, tỷ lệ %, (3) Tỷ lệ Pass/Fail, điểm trung bình, (4) Đào tạo bắt buộc: Tỷ lệ hoàn thành theo phòng ban, (5) Chi phí đào tạo, chi phí/nhân viên, (6) So sánh với kỳ trước, với mục tiêu. Export Excel/PDF.',
            md: 2
          },
          {
            name: 'Báo cáo sức khỏe',
            desc: 'Báo cáo sức khỏe nghề nghiệp: (1) Số nhân viên khám định kỳ, tỷ lệ %, (2) Phân bố lớp sức khỏe, (3) Số ca bệnh nghề nghiệp mới, tổng số, (4) Mức độ phơi nhiễm: Số nhân viên theo mức, (5) TNLĐ: Số vụ, ngày nghỉ, chi phí, (6) So sánh với kỳ trước, với ngành. Export Excel/PDF.',
            md: 2
          },
          {
            name: 'Báo cáo môi trường',
            desc: 'Báo cáo môi trường: (1) Chất thải: Số lượng theo loại (rác thường, rác nguy hại, nước thải...), (2) Quan trắc: Kết quả đo theo thông số (bụi, nước, khí...), (3) Phí môi trường: Số tiền đã nộp, sắp đến hạn, (4) Tuân thủ: Điều kiện cấp phép, giấy phép môi trường. Export Excel/PDF.',
            md: 2
          },
          {
            name: 'Báo cáo PCCC',
            desc: 'Báo cáo PCCC: (1) Thiết bị: Số thiết bị, trạng thái, kiểm định, (2) Sự cố cháy nổ: Số vụ, mức độ, thiệt hại, (3) Diễn tập: Số cuộc đã thực hiện, kết quả, (4) Nhân viên: Số nhân viên được đào tạo PCCC, (5) Tuân thủ: Tỷ lệ thiết bị đạt kiểm định. Export Excel/PDF.',
            md: 2
          },
          {
            name: 'Báo cáo nhà thầu',
            desc: 'Báo cáo nhà thầu HSSE: (1) Số nhà thầu đang hoạt động, theo trạng thái, rating, (2) Sự cố: Số sự cố theo nhà thầu, (3) Tuân thủ: Tỷ lệ giấy tờ còn hạn, (4) Đánh giá: Trung bình rating theo nhà thầu, xu hướng, (5) Top nhà thầu tốt nhất/xấu nhất. Export Excel/PDF.',
            md: 2
          },
          {
            name: 'Export Excel báo cáo',
            desc: 'Xuất báo cáo Excel: (1) Click nút "Export Excel" trên báo cáo, (2) Hệ thống tạo file Excel với: Header (công ty, ngày xuất, tiêu đề), Dữ liệu (table, biểu đồ), Footer (người xuất, chữ ký), (3) Định dạng: Có borders, màu sắc header, auto-fit columns, (4) Có thể chọn export toàn bộ hoặc filter trước.',
            md: 2
          },
          {
            name: 'Export PDF báo cáo',
            desc: 'Xuất báo cáo PDF: (1) Click nút "Export PDF" trên báo cáo, (2) Hệ thống tạo file PDF chuyên nghiệp: Header (logo, công ty, ngày), Tiêu đề báo cáo, Dữ liệu + biểu đồ, Footer (số trang, người xuất, ngày xuất), (3) Font, layout chuẩn in ấn, (4) Bảo mật: Có thể đặt password cho file PDF.',
            md: 2
          },
          {
            name: 'Gửi email báo cáo tự động',
            desc: 'Cấu hình gửi báo cáo tự động: (1) Chọn loại báo cáo, tần suất (ngày/tuần/tháng), (2) Chọn người nhận (email), (3) Hệ thống tự động tạo báo cáo và gửi email theo lịch, (4) Email có file đính kèm (Excel/PDF) hoặc nội dung trực tiếp, (5) CC/BCC nhiều người, (6) Dashboard quản lý: Lịch sử gửi, trạng thái thành công/thất bại.',
            md: 2
          },
          {
            name: 'Lịch sử báo cáo đã xuất',
            desc: 'Lưu trữ báo cáo đã xuất: (1) Hệ thống lưu lại tất cả báo cáo đã xuất: Ngày xuất, người xuất, loại báo cáo, kỳ báo cáo, file đã xuất, (2) Xem lại: Truy cập nhanh các báo cáo cũ, (3) Download lại file đã xuất, (4) So sánh báo cáo giữa các kỳ, (5) Filter theo người xuất, loại báo cáo, ngày.',
            md: 1
          },
        ]
      },
      {
        stt: 21,
        module: 'THÔNG BÁO & NHẮC NHỞ',
        subFunctions: [
          {
            name: 'CRUD thông báo hệ thống',
            desc: 'Tạo thông báo: Nhập tiêu đề, nội dung, loại thông báo, mức độ ưu tiên, ngày bắt đầu, ngày kết thúc, người nhận (tất cả/nhóm/phòng ban/cá nhân). Xem danh sách thông báo. Chỉnh sửa thông báo. Xóa thông báo (chỉ khi chưa gửi).',
            md: 2
          },
          {
            name: 'Nhắc hạn chứng chỉ nhân viên',
            desc: 'Hệ thống tự động nhắc: (1) 30 ngày trước: "Chứng chỉ [tên] của bạn sẽ hết hạn sau 30 ngày. Vui lòng liên hệ HR để gia hạn.", (2) 7 ngày trước: Cảnh báo khẩn hơn, (3) 3 ngày trước: Thông báo cuối cùng, (4) Đã hết hạn: "Chứng chỉ đã hết hạn. Bạn có thể bị hạn chế công việc cho đến khi gia hạn." Gửi email + in-app notification.',
            md: 3
          },
          {
            name: 'Nhắc hạn kiểm định thiết bị',
            desc: 'Hệ thống tự động nhắc: (1) 30 ngày trước: "[Thiết bị] sẽ hết hạn kiểm định sau 30 ngày. Vui lòng liên hệ đơn vị kiểm định.", (2) 7 ngày trước: Cảnh báo khẩn, (3) Đã hết hạn: "[Thiết bị] đã hết hạn kiểm định. Thiết bị không được phép sử dụng." Gửi cho: Người quản lý thiết bị, QHSE Manager.',
            md: 2
          },
          {
            name: 'Nhắc lịch đào tạo',
            desc: 'Hệ thống tự động nhắc: (1) Khi có khóa học mới: "Bạn được xếp tham gia khóa học [tên] vào ngày [ngày]. Vui lòng sắp xếp tham dự.", (2) 7 ngày trước: Reminder, (3) 1 ngày trước: Thông báo cuối, (4) Nếu chưa đăng ký: "Bạn chưa xác nhận tham gia khóa học [tên]. Vui lòng đăng ký trước [ngày]." Gửi email + in-app.',
            md: 2
          },
          {
            name: 'Nhắc lịch khám sức khỏe',
            desc: 'Hệ thống tự động nhắc: (1) Khi có lịch khám: "Bạn có lịch khám sức khỏe định kỳ vào ngày [ngày] tại [địa điểm]. Vui lòng đến đúng giờ.", (2) 7 ngày trước: Reminder, (3) 1 ngày trước: Thông báo cuối, (4) Nếu chưa khám: "Bạn chưa hoàn thành khám sức khỏe định kỳ. Vui lòng liên hệ Y tế để đặt lịch." Gửi email + in-app.',
            md: 2
          },
          {
            name: 'Cảnh báo rủi ro',
            desc: 'Hệ thống tự động cảnh báo: (1) Rủi ro mới Likelihood × Severity ≥ 15: "[Rủi ro] được đánh giá ở mức [điểm]. Cần biện pháp kiểm soát ngay." Gửi cho: Người phụ trách, QHSE Manager, (2) Biện pháp quá hạn: "[Biện pháp] đã quá hạn [X] ngày. Vui lòng hoàn thành hoặc cập nhật tiến độ." Gửi cho: Người phụ trách biện pháp, quản lý.',
            md: 2
          },
          {
            name: 'Thông báo sự cố mới',
            desc: 'Hệ thống tự động thông báo: (1) Khi có sự cố mới: "Có sự cố mới được ghi nhận: [tên]. Mức độ: [mức độ]. Ngày: [ngày]." Gửi cho: QHSE Manager, người phụ trách phòng ban liên quan, (2) Khi sự cố được phê duyệt: "Sự cố [tên] đã được phê duyệt. CAPA đã được tạo." Gửi cho: Người tạo, người phụ trách CAPA.',
            md: 2
          },
          {
            name: 'Cấu hình loại thông báo nhận',
            desc: 'Cấu hình cá nhân: (1) User chọn loại thông báo muốn nhận: Chứng chỉ hết hạn / Lịch đào tạo / Lịch khám SK / Cảnh báo rủi ro / Thông báo sự cố / Cảnh báo kho quỹ..., (2) Chọn kênh nhận: In-app notification / Email / SMS (nếu có), (3) Thiết lập thời gian im lặng (quiet hours). Admin có thể cấu hình mặc định cho tất cả user.',
            md: 2
          },
          {
            name: 'Lịch sử thông báo',
            desc: 'Xem lại thông báo: (1) Danh sách tất cả thông báo đã nhận, (2) Filter theo: Loại thông báo, ngày, trạng thái (đã đọc/chưa đọc), (3) Nội dung đầy đủ: Tiêu đề, nội dung, ngày gửi, người gửi, (4) Click vào thông báo → Nhảy vào module/record liên quan, (5) Đánh dấu đã đọc (auto khi click, hoặc thủ công).',
            md: 2
          },
          {
            name: 'Đánh dấu đã đọc/chưa đọc',
            desc: 'Quản lý trạng thái: (1) Auto: Khi user click vào thông báo → Tự động đánh dấu "Đã đọc", (2) Thủ công: User đánh dấu đã đọc mà không cần click, (3) Đánh dấu tất cả đã đọc: 1 click đánh dấu tất cả thông báo, (4) Badge số thông báo chưa đọc hiển thị trên icon Bell, (5) Filter: "Chưa đọc" để xem nhanh các thông báo mới.',
            md: 1
          },
          {
            name: 'Thông báo real-time (Push)',
            desc: 'Cập nhật tức thì: (1) Sử dụng WebSocket/SSE để push notification real-time, (2) Khi có sự kiện mới → Notification xuất hiện ngay lập tức mà không cần refresh trang, (3) Browser notification: Trình duyệt hiển thị notification ngay cả khi không mở app (sau khi user cho phép), (4) Sound: Có thể bật/tắt âm thông báo.',
            md: 2
          },
          {
            name: 'Lịch gửi thông báo tự động',
            desc: 'Cấu hình lịch: (1) Thiết lập thời gian gửi tự động cho từng loại thông báo, (2) Ví dụ: Nhắc chứng chỉ gửi lúc 8h sáng thứ 2 hàng tuần, (3) Batch: Gửi nhiều thông báo cùng lúc thay vì gửi từng cái, (4) Retry: Nếu gửi thất bại → Thử lại sau 5 phút, 3 lần, (5) Dashboard: Xem lịch sử gửi, trạng thái thành công/thất bại.',
            md: 2
          },
          {
            name: 'Thống kê thông báo',
            desc: 'Báo cáo notification: (1) Tổng thông báo đã gửi theo loại, (2) Tỷ lệ mở (open rate): Bao nhiêu % được đọc, (3) Tỷ lệ click (click-through rate): Bao nhiêu % user click vào thông báo để xem chi tiết, (4) So sánh: Thông báo nào hiệu quả nhất, (5) User nào nhận nhiều thông báo nhất. Export Excel/PDF.',
            md: 1
          },
        ]
      },
    ]
  }
];

const workbook = XLSX.utils.book_new();
const border = {
  top: { style: 'thin', color: { rgb: C.BORDER } },
  bottom: { style: 'thin', color: { rgb: C.BORDER } },
  left: { style: 'thin', color: { rgb: C.BORDER } },
  right: { style: 'thin', color: { rgb: C.BORDER } },
};

// ============================================================
// SHEET 1: CHI TIẾT CHỨC NĂNG (mỗi sub-function 1 dòng)
// ============================================================
const ws1 = {};
const wsData1 = [];

// Header
wsData1.push(['STT', 'Module', 'Tên chức năng', 'Mô tả chi tiết chức năng thực hiện/gì', 'Man-day', 'Ghi chú']);
setRowHeight(ws1, 0, 22);

let rowIdx = 1;

for (const section of allModules) {
  // Section header
  wsData1.push([section.group, '', '', '', '', '']);
  setRowHeight(ws1, rowIdx, 24);
  rowIdx++;

  for (const module of section.rows) {
    // Module header
    wsData1.push([`  Module ${module.stt}`, module.module, '', '', '', '']);
    setRowHeight(ws1, rowIdx, 20);
    rowIdx++;

    for (const fn of module.subFunctions) {
      wsData1.push([`${module.stt}.${fn.name}`, module.module, fn.name, fn.desc, fn.md, '']);
      setRowHeight(ws1, rowIdx, 40);
      rowIdx++;
    }

    // Module total
    const moduleTotal = module.subFunctions.reduce((sum, fn) => sum + fn.md, 0);
    wsData1.push([`Tổng Module ${module.stt}`, module.module, '', '', moduleTotal, '']);
    setRowHeight(ws1, rowIdx, 18);
    rowIdx++;
  }

  // Section total
  const sectionTotal = section.rows.reduce((sum, m) => sum + m.subFunctions.reduce((s, f) => s + f.md, 0), 0);
  wsData1.push([`Tổng ${section.group.replace('PHẦN ', 'P')}`, '', '', '', sectionTotal, '']);
  setRowHeight(ws1, rowIdx, 24);
  rowIdx++;
}

// Grand total
const grandTotal = allModules.reduce((sum, s) => sum + s.rows.reduce((ss, m) => ss + m.subFunctions.reduce((sss, f) => sss + f.md, 0), 0), 0);
const totalFns = allModules.reduce((sum, s) => sum + s.rows.reduce((ss, m) => ss + m.subFunctions.length, 0), 0);
wsData1.push(['TỔNG CỘNG', `${allModules.length} modules / ${totalFns} chức năng`, '', '', grandTotal, '']);
setRowHeight(ws1, rowIdx, 26);
rowIdx++;

wsData1.push(['Quy đổi', `${grandTotal} man-day ≈ ${(grandTotal / 22).toFixed(1)} man-month ≈ ${(grandTotal / 22 / 2).toFixed(1)} tháng (2 devs) / ${(grandTotal / 22 / 3).toFixed(1)} tháng (3 devs)`, '', '', '', '']);
setRowHeight(ws1, rowIdx, 18);
rowIdx++;

wsData1.push(['Ghi chú', 'Chưa bao gồm UI/UX design, BA, QA, deployment, training, documentation. Ước tính chênh lệch ±20% tùy độ phức tạp nghiệp vụ.', '', '', '', '']);
setRowHeight(ws1, rowIdx, 18);

// Convert to sheet
const aoa = XLSX.utils.aoa_to_sheet(wsData1);

// Apply styles
const totalRows = wsData1.length;
for (let r = 0; r < totalRows; r++) {
  const row0 = String(wsData1[r][0] ?? '');
  const mdVal = wsData1[r][4];

  for (let c = 0; c < 6; c++) {
    const addr = XLSX.utils.encode_cell({ r, c });
    if (!aoa[addr]) aoa[addr] = { v: wsData1[r][c], t: 's' };
    else { aoa[addr].v = wsData1[r][c]; aoa[addr].t = 's'; }
    aoa[addr].border = border;

    if (r === 0) {
      aoa[addr].fill = { type: 'pattern', pattern: 'solid', fgColor: { rgb: C.HEADER_BG } };
      aoa[addr].font = { bold: true, sz: 12, color: { rgb: C.HEADER_FG } };
      aoa[addr].alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    } else if (row0.startsWith('PHẦN')) {
      aoa[addr].fill = { type: 'pattern', pattern: 'solid', fgColor: { rgb: C.SECTION_BG } };
      aoa[addr].font = { bold: true, sz: 12, color: { rgb: C.SECTION_FG } };
      aoa[addr].alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
    } else if (row0.startsWith('  Module')) {
      aoa[addr].fill = { type: 'pattern', pattern: 'solid', fgColor: { rgb: C.MODULE_BG } };
      aoa[addr].font = { bold: true, sz: 11, color: { rgb: C.MODULE_FG } };
      aoa[addr].alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
    } else if (row0.startsWith('Tổng Module')) {
      aoa[addr].fill = { type: 'pattern', pattern: 'solid', fgColor: { rgb: C.TOTAL_MODULE_BG } };
      aoa[addr].font = { bold: true, sz: 11, color: { rgb: C.TOTAL_MODULE_FG } };
      aoa[addr].alignment = { horizontal: 'right', vertical: 'middle' };
    } else if (row0.startsWith('Tổng P')) {
      aoa[addr].fill = { type: 'pattern', pattern: 'solid', fgColor: { rgb: C.TOTAL_SECTION_BG } };
      aoa[addr].font = { bold: true, sz: 12, color: { rgb: C.TOTAL_SECTION_FG } };
      aoa[addr].alignment = { horizontal: 'right', vertical: 'middle' };
    } else if (row0 === 'TỔNG CỘNG') {
      aoa[addr].fill = { type: 'pattern', pattern: 'solid', fgColor: { rgb: C.GRAND_BG } };
      aoa[addr].font = { bold: true, sz: 13, color: { rgb: C.GRAND_FG } };
      aoa[addr].alignment = { horizontal: 'center', vertical: 'middle' };
    } else if (row0 === 'Quy đổi' || row0 === 'Ghi chú') {
      aoa[addr].fill = { type: 'pattern', pattern: 'solid', fgColor: { rgb: 'FF7F7F7F' } };
      aoa[addr].font = { bold: true, sz: 11, color: { rgb: 'FFFFFFFF' } };
      aoa[addr].alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
    } else {
      const altBg = r % 2 === 0 ? C.ROW_WHITE_BG : C.ROW_ALT_BG;
      aoa[addr].fill = { type: 'pattern', pattern: 'solid', fgColor: { rgb: altBg } };
      aoa[addr].alignment = { horizontal: 'left', vertical: 'top', wrapText: true };
      aoa[addr].font = { sz: 10 };

      if (c === 4 && typeof mdVal === 'number') {
        aoa[addr].fill = { type: 'pattern', pattern: 'solid', fgColor: { rgb: C.MD_BG } };
        aoa[addr].font = { bold: true, sz: 10, color: { rgb: C.MD_FG } };
        aoa[addr].alignment = { horizontal: 'center', vertical: 'center' };
      }
    }
  }
}

aoa['!cols'] = [
  { wch: 36 },
  { wch: 28 },
  { wch: 36 },
  { wch: 90 },
  { wch: 10 },
  { wch: 28 }
];

aoa['!rows'] = aoa['!rows'] || [];

XLSX.utils.book_append_sheet(workbook, aoa, 'Chi tiet chuc nang');

// ============================================================
// SHEET 2: TỔNG HỢP THEO MODULE
// ============================================================
const ws2Data = [
  ['STT', 'Module', 'Số chức năng con', 'Man-day', 'Tương đương (tuần, 5 MD/tuần)', 'Tương đương (tháng, 22 MD/tháng)'],
];

let row2 = 1;
const section1 = allModules[0];
const section2 = allModules[1];

ws2Data.push([section1.group, '', '', '', '', '']);
ws2Data.push(['', '', '', '', '', '']);

let part1TotalFns = 0;
let part1TotalMd = 0;
for (const m of section1.rows) {
  const md = m.subFunctions.reduce((s, f) => s + f.md, 0);
  part1TotalFns += m.subFunctions.length;
  part1TotalMd += md;
  ws2Data.push([m.stt, m.module, m.subFunctions.length, md, `=D${row2 + 1}/5`, `=D${row2 + 1}/22`]);
  row2++;
}
ws2Data.push(['Tổng Phần 1', '', part1TotalFns, part1TotalMd, `=SUM(E2:E${row2})`, `=SUM(F2:F${row2})`]);
row2++;

ws2Data.push([section2.group, '', '', '', '', '']);
ws2Data.push(['', '', '', '', '', '']);

let part2TotalFns = 0;
let part2TotalMd = 0;
for (const m of section2.rows) {
  const md = m.subFunctions.reduce((s, f) => s + f.md, 0);
  part2TotalFns += m.subFunctions.length;
  part2TotalMd += md;
  ws2Data.push([m.stt, m.module, m.subFunctions.length, md, `=D${row2 + 1}/5`, `=D${row2 + 1}/22`]);
  row2++;
}
ws2Data.push(['Tổng Phần 2', '', part2TotalFns, part2TotalMd, `=SUM(E${row2 - part2TotalFns}:E${row2 - 1})`, `=SUM(F${row2 - part2TotalFns}:F${row2 - 1})`]);
row2++;

ws2Data.push(['TỔNG CỘNG', '', part1TotalFns + part2TotalFns, part1TotalMd + part2TotalMd, '=E' + (row2 - 4) + '+E' + (row2 - 1), '=F' + (row2 - 4) + '+F' + (row2 - 1)]);

const ws2 = XLSX.utils.aoa_to_sheet(ws2Data);
ws2['!cols'] = [
  { wch: 6 },
  { wch: 35 },
  { wch: 20 },
  { wch: 12 },
  { wch: 28 },
  { wch: 32 },
];

for (let r = 0; r < ws2Data.length; r++) {
  const v0 = String(ws2Data[r][0] ?? '');
  for (let c = 0; c < 6; c++) {
    const addr = XLSX.utils.encode_cell({ r, c });
    if (!ws2[addr]) ws2[addr] = { v: ws2Data[r][c], t: 's' };
    else { ws2[addr].v = ws2Data[r][c]; ws2[addr].t = 's'; }
    ws2[addr].border = border;

    if (r === 0) {
      ws2[addr].fill = { type: 'pattern', pattern: 'solid', fgColor: { rgb: C.HEADER_BG } };
      ws2[addr].font = { bold: true, sz: 12, color: { rgb: C.HEADER_FG } };
      ws2[addr].alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    } else if (v0.startsWith('PHẦN')) {
      ws2[addr].fill = { type: 'pattern', pattern: 'solid', fgColor: { rgb: C.SECTION_BG } };
      ws2[addr].font = { bold: true, sz: 12, color: { rgb: C.SECTION_FG } };
      ws2[addr].alignment = { horizontal: 'left', vertical: 'middle' };
    } else if (v0.includes('Tổng Phần')) {
      ws2[addr].fill = { type: 'pattern', pattern: 'solid', fgColor: { rgb: C.TOTAL_SECTION_BG } };
      ws2[addr].font = { bold: true, sz: 12, color: { rgb: C.TOTAL_SECTION_FG } };
      ws2[addr].alignment = { horizontal: 'right', vertical: 'middle' };
    } else if (v0 === 'TỔNG CỘNG') {
      ws2[addr].fill = { type: 'pattern', pattern: 'solid', fgColor: { rgb: C.GRAND_BG } };
      ws2[addr].font = { bold: true, sz: 13, color: { rgb: C.GRAND_FG } };
      ws2[addr].alignment = { horizontal: 'center', vertical: 'middle' };
    } else if (v0 === '') {
      ws2[addr].fill = { type: 'pattern', pattern: 'solid', fgColor: { rgb: 'FF4472C4' } };
      ws2[addr].font = { bold: true, sz: 11, color: { rgb: 'FFFFFFFF' } };
    } else {
      const altBg = r % 2 === 0 ? C.ROW_WHITE_BG : C.ROW_ALT_BG;
      ws2[addr].fill = { type: 'pattern', pattern: 'solid', fgColor: { rgb: altBg } };
      ws2[addr].alignment = { horizontal: 'left', vertical: 'middle' };
      ws2[addr].font = { sz: 11 };
      if (c === 3 && typeof ws2Data[r][3] === 'number') {
        ws2[addr].fill = { type: 'pattern', pattern: 'solid', fgColor: { rgb: C.MD_BG } };
        ws2[addr].font = { bold: true, sz: 11 };
        ws2[addr].alignment = { horizontal: 'center', vertical: 'middle' };
      }
    }
  }
}

XLSX.utils.book_append_sheet(workbook, ws2, 'Tong hop theo Module');

// ============================================================
// SHEET 3: FILE COPY-PASTE
// ============================================================
const ws3Data = [
  ['STT', 'Module', 'Chuc_nang_con', 'So_MD', 'Ghi_chu'],
];

let stt = 1;
for (const section of allModules) {
  for (const m of section.rows) {
    for (const fn of m.subFunctions) {
      ws3Data.push([stt, m.module, fn.name + ': ' + fn.desc, fn.md, '']);
      stt++;
    }
  }
}
ws3Data.push(['TONG', `${allModules.length} modules, ${stt - 1} chuc nang`, '', stt - 1, '']);

const ws3 = XLSX.utils.aoa_to_sheet(ws3Data);
ws3['!cols'] = [
  { wch: 6 },
  { wch: 30 },
  { wch: 100 },
  { wch: 10 },
  { wch: 15 },
];

for (let r = 0; r < ws3Data.length; r++) {
  for (let c = 0; c < 5; c++) {
    const addr = XLSX.utils.encode_cell({ r, c });
    if (!ws3[addr]) ws3[addr] = { v: ws3Data[r][c], t: 's' };
    else { ws3[addr].v = ws3Data[r][c]; ws3[addr].t = 's'; }
    ws3[addr].border = border;

    if (r === 0) {
      ws3[addr].fill = { type: 'pattern', pattern: 'solid', fgColor: { rgb: C.HEADER_BG } };
      ws3[addr].font = { bold: true, sz: 11, color: { rgb: C.HEADER_FG } };
      ws3[addr].alignment = { horizontal: 'center', vertical: 'middle' };
    } else if (String(ws3Data[r][0]) === 'TONG') {
      ws3[addr].fill = { type: 'pattern', pattern: 'solid', fgColor: { rgb: C.GRAND_BG } };
      ws3[addr].font = { bold: true, sz: 12, color: { rgb: C.GRAND_FG } };
      ws3[addr].alignment = { horizontal: 'center', vertical: 'middle' };
    } else {
      ws3[addr].fill = { type: 'pattern', pattern: 'solid', fgColor: { rgb: r % 2 === 0 ? C.ROW_WHITE_BG : C.ROW_ALT_BG } };
      ws3[addr].alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
      ws3[addr].font = { sz: 10 };
    }
  }
}

XLSX.utils.book_append_sheet(workbook, ws3, 'Data copy-paste');

const outPath = path.join(process.cwd(), 'Bao_gia_HSSE_chi_tiet.xlsx');
fs.writeFileSync(outPath, XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' }));
console.log('Da tao file:', outPath);
console.log('Sheet 1: Chi tiet chuc nang (moi sub-function 1 dong)');
console.log('Sheet 2: Tong hop theo Module');
console.log('Sheet 3: Data copy-paste');
console.log('Tong cong:', grandTotal, 'MD /', totalFns, 'chuc nang /', allModules.length, 'modules');
