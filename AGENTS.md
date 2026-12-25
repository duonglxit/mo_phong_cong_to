# AGENTS.md — Quy ước phát triển dự án Mô Phỏng Đào Tạo Điện

## 1. Định hướng dự án
- Dự án xây dựng tập hợp các bài mô phỏng tương tác phục vụ đào tạo nghề điện.
- Hiện tại mới triển khai **module demo đầu tiên**: đấu nối công tơ điện tử 1 pha (`index.html`).
- Các giai đoạn tiếp theo sẽ mở rộng thêm: trang chủ chọn bài mô phỏng, công tơ 3 pha trực tiếp, công tơ 3 pha gián tiếp qua TI/TU, aptomat chống giật (RCBO)...

## 2. Kiến trúc và triển khai
- Ưu tiên **web tĩnh không cần backend / build step** (HTML5, CSS3, SVG, Vanilla JavaScript, Web Audio API).
- Triển khai trực tiếp qua **GitHub Pages** từ nhánh `main` (thư mục gốc `/`).
  - Repo: `https://github.com/duonglxit/mo_phong_cong_to`
  - Trang live: `https://duonglxit.github.io/mo_phong_cong_to/`
- Giữ đường dẫn tài nguyên tương đối để chạy ổn định dưới subpath `/mo_phong_cong_to/`.
- Khi bổ sung module mô phỏng thứ hai trở đi, nên tách `index.html` thành cổng chọn bài và tái sử dụng các phần lõi dùng chung (vẽ dây SVG, phân tích đồ thị BFS, âm thanh Web Audio, zoom/pan cảm ứng).

## 3. Quy ước nghiệp vụ điện và UX
- Toàn bộ giao diện, nhãn thiết bị, chẩn đoán lỗi và thông báo dùng **tiếng Việt**, đúng thuật ngữ ngành điện (`CB Tổng`, `CB sau công tơ`, sơ đồ `1-3 vào, 2-4 ra`, `Pha L` màu đỏ, `Trung tính N` màu xanh).
- Đảm bảo an toàn thao tác mô phỏng: **không cho đấu/tháo dây khi `CB Tổng` đang `ON`**.
- Dùng thông báo toast nội bộ, không dùng `alert()` / `confirm()` của trình duyệt.
- Thiết kế tương thích cả máy tính và điện thoại:
  - Vùng chạm cực đấu đủ lớn (tối thiểu `r="24"` trong SVG).
  - Hỗ trợ zoom/pan, chụm 2 ngón (pinch-to-zoom) theo trung điểm ngón tay và chế độ toàn màn hình (`100dvh`).
  - Hỗ trợ phím `Escape` để hủy chọn cực, tắt chế độ tháo dây hoặc thoát toàn màn hình.

## 4. Quy ước kỹ thuật khi chỉnh sửa code
- **Không xóa/vẽ lại toàn bộ `wiresLayer`** khi chỉ thay đổi trạng thái hover/highlight; toggle class trực tiếp trên `<path>` tương ứng (qua `data-wire-id`) để không làm giật animation dòng điện/công suất.
- **Reset chỉ số đo (`kWh`)** khi xóa toàn bộ dây hoặc chuyển tình huống mẫu (`loadPreset`).
- **Phân tích mạch bằng đồ thị BFS**: tách rõ lượt duyệt trước `CB2` và có `CB2` để mô phỏng đúng bảo vệ chọn lọc và phát hiện đấu tắt qua CB tải.
- **Chế độ Hướng dẫn**: kiểm tra cả cặp cực đấu nối lẫn màu dây (`preferredColor`); phản hồi rõ khi học viên nối đúng cực nhưng sai màu dây.
- **Ngược cực (`direction === -1`)**: không cộng `kWh`, đảm bảo đèn `REV`/`IMP` hiển thị cảnh báo rõ ràng.
- Khi thay đổi giao diện HTML/CSS, giữ thay đổi tối thiểu đúng yêu cầu để tránh xô lệch bố cục hiện có.

## 5. Kiểm tra và Git
- Trước khi hoàn tất thay đổi JavaScript trong file HTML, kiểm tra cú pháp bằng `node --check` (trích block `<script>` ra file tạm rồi xóa sau khi kiểm tra).
- Cập nhật `README.md` và `MO_TA_DU_AN.md` khi thêm module mới hoặc thay đổi chức năng chính.
- Chỉ commit/push lên GitHub khi người dùng yêu cầu.
