# AGENTS.md — Quy ước phát triển dự án Mô Phỏng Đào Tạo Điện

## 1. Định hướng dự án
- Dự án xây dựng tập hợp các bài mô phỏng tương tác phục vụ đào tạo nghề điện.
- Cấu trúc hiện tại đã tách thành trang chủ chọn bài (`index.html`), thư viện dùng chung (`shared/`), thư mục module (`modules/`), và tài liệu (`docs/`).
- Module đang hoạt động đầu tiên là **Bài 01: đấu nối công tơ điện tử 1 pha (`modules/meter-1p/index.html`)**.
- Các giai đoạn tiếp theo bổ sung thêm: biểu đồ Vector 3 pha, công tơ 3 pha trực tiếp, công tơ 3 pha gián tiếp qua TI/TU, đứt dây trung tính tổng, thao tác PTT/RMU, aptomat chống giật (RCBO)...
- **Tách phạm vi bảo mật:** các bài nghiệp vụ KTGSMBĐ (Bài 02 & Bài 06) không đưa lên repo GitHub Pages public mà triển khai trên hạ tầng nội bộ.

## 2. Kiến trúc và triển khai
- Ưu tiên **web tĩnh không cần backend / build step** (HTML5, CSS3, SVG, Vanilla JavaScript, Web Audio API).
- Triển khai trực tiếp qua **GitHub Pages** từ nhánh `main` (thư mục gốc `/`).
  - Repo: `https://github.com/duonglxit/mo_phong_cong_to`
  - Trang live: `https://duonglxit.github.io/mo_phong_cong_to/`
- Giữ đường dẫn tài nguyên tương đối để chạy ổn định dưới subpath `/mo_phong_cong_to/` và khi mở trực tiếp bằng `file://`.
- Dùng **classic `<script>` gắn namespace toàn cục** (`SimBFS`, `SimAudioToast`, `SimSvgWiring`, `SimCanvasView`) thay vì ES `type="module"` để tránh lỗi CORS khi mở offline bằng `file://`.
- Khi thêm bài mô phỏng mới, tạo thư mục con `modules/<ten-module>/index.html`, liên kết từ `index.html` ở gốc và tái sử dụng các file trong `shared/`.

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
- Trước khi hoàn tất thay đổi JavaScript (cả file `.js` trong `shared/` lẫn block `<script>` trong HTML), kiểm tra cú pháp bằng `node --check`.
- Cập nhật `README.md` và `docs/MO_TA_DU_AN.md` khi thêm module mới hoặc thay đổi cấu trúc chính.
- Chỉ commit/push lên GitHub khi người dùng yêu cầu.

## 6. Định hướng nâng cấp công nghệ dài hạn
- Giai đoạn hiện tại giữ **khung web tĩnh** (`index.html` + `shared/` + `modules/` Vanilla JS) để ra nhanh bản demo và mở được trực tiếp bằng `file://`.
- Giữ kỷ luật tách sạch **lõi tính toán trong `shared/js/solvers/`** (không gọi DOM bên trong solver) và dữ liệu bài học dạng object cấu hình để sẵn sàng chuyển đổi.
- Khi dự án đạt **3-4 bài trở lên** (hoặc cần **PWA / SCORM 1.2 / backend nội bộ**), nâng cấp theo lộ trình trong `docs/DE_XUAT_CONG_NGHE.md`: **React + TypeScript + Vite + Tailwind CSS + SVG + Zustand** (3 lõi `graphSolver.ts`, `phasorSolver.ts`, `fsmSolver.ts`).
- Không đưa dữ liệu nhân viên thật hoặc kịch bản KTGSMBĐ lên cloud bên thứ ba (kể cả Supabase free) hay repo public GitHub.
