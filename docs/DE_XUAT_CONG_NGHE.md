# Đề Xuất Công Nghệ Mục Tiêu Cho Hệ Thống Mô Phỏng Đào Tạo Điện

**Trạng thái:** Định hướng nâng cấp dài hạn (đã rà soát kỹ thuật).  
**Giai đoạn hiện tại:** Tiếp tục dùng khung web tĩnh (`index.html` + `shared/` + `modules/` Vanilla JS) để hoàn thiện các bản demo đầu tiên và chờ chuyên viên duyệt danh mục.

## 1. Khi nào nên chuyển đổi sang khung mới

Chưa cần chuyển đổi ngay khi mới có 1-2 bài demo. Nên bắt đầu migrate sang `React + TypeScript + Vite` khi đạt một trong các mốc sau:
- Số lượng bài mô phỏng tăng lên từ **3-4 bài trở lên** (đặc biệt khi bắt đầu **Bài 03/04: công tơ 3 pha trực tiếp & gián tiếp qua TI**).
- Cần đóng gói **SCORM 1.2 / xAPI** để đưa lên hệ thống E-Learning của đơn vị.
- Cần **PWA cài offline**, xác thực tài khoản hoặc backend lưu điểm thi sát hạch nội bộ.

## 2. Bộ công nghệ mục tiêu (Tech Stack)

| Thành phần | Công nghệ đề xuất | Vai trò và lý do lựa chọn |
| :--- | :--- | :--- |
| **Giao diện (Frontend)** | **React + TypeScript + Vite** | Tách thiết bị thành component tái sử dụng. TypeScript kiểm soát chặt tên cực, sơ đồ pha và kiểu số phức, giảm lỗi ngầm khi mở rộng sang mạch 3 pha. |
| **Định kiểu / Responsive** | **Tailwind CSS (đóng gói cục bộ)** | Build sẵn CSS tĩnh vào gói ứng dụng, loại bỏ phụ thuộc CDN để chạy ổn định khi mất mạng. |
| **Đồ họa mô phỏng 2D** | **SVG tương tác trực tiếp** | Giữ độ sắc nét khi phóng to 300% trên điện thoại để thao tác cực đấu dây, dễ vẽ dây cong, hiệu ứng dòng điện và Biểu đồ Vector. Không cần 3D (Unity/Three.js) cho bài đấu nối hàng kẹp. |
| **Quản lý trạng thái** | **Zustand** *(hoặc React state cho bài đơn giản)* | Nhẹ, phù hợp khi một màn hình có nhiều công cụ tương tác cùng lúc (bảng dây + Ampe kìm + VOM + biểu đồ Vector). |
| **Lõi tính toán mạch điện** | **Pure TypeScript Engine (3 lớp)** | Tách độc lập khỏi UI: `graphSolver.ts` (BFS đồ thị), `phasorSolver.ts` (số phức 3 pha & mạng nút), và `fsmSolver.ts` (máy trạng thái cho PTT, 5 biện pháp an toàn, Contactor, ATS, RCBO). Không cần dùng SPICE. |
| **Hỗ trợ thiết bị di động** | **PWA (Progressive Web App)** | Cài vào màn hình chính điện thoại và cache offline khi mở qua HTTPS. |
| **Backend & Lưu điểm** | **Docker On-Premise** (Node.js + PostgreSQL) hoặc **SCORM 1.2 / xAPI** | Ưu tiên đóng gói SCORM cho bài luyện tập trên E-Learning sẵn có của EVN; triển khai backend nội bộ cho kỳ thi sát hạch chính thức và nghiệp vụ KTGSMBĐ. |

## 3. Lưu ý an toàn và triển khai thực tế

- **Thận trọng với Supabase gói miễn phí:** chỉ dùng dữ liệu giả (mock data) để thử nghiệm kỹ thuật. Không đưa tài khoản nhân viên thật hoặc kịch bản KTGSMBĐ lên cloud bên thứ ba khi chưa được phòng CNTT phê duyệt. Lưu ý gói miễn phí tự tạm dừng sau 7 ngày không có truy cập.
- **Bảo mật SCORM và KTGSMBĐ:** gói SCORM chạy phía trình duyệt (client-side), vì vậy người am hiểu DevTools vẫn có thể xem đáp án trong mã JS. SCORM phù hợp cho bồi huấn/luyện tập nội bộ; các bài thi sát hạch nghiêm túc và ngân hàng đề KTGSMBĐ cần chấm điểm ở máy chủ nội bộ.
- **Hạn chế của PWA trên `file://`:** Service Worker bắt buộc chạy trên HTTPS (như GitHub Pages hoặc server nội bộ), không hoạt động khi mở trực tiếp bằng `file://`. Trên iOS Safari, bộ nhớ cache offline có thể bị hệ thống dọn nếu lâu không truy cập.

## 4. Cấu trúc dự án mục tiêu sau khi nâng cấp

```text
evn-virtual-lab/
├── src/
│   ├── engine/                  # Lõi tính toán điện độc lập (Pure TypeScript, không dính DOM)
│   │   ├── graphSolver.ts       # Migrate từ shared/js/solvers/bfs.js
│   │   ├── phasorSolver.ts      # Tính số phức 3 pha, góc lệch pha, công suất P/Q, lệch trung tính
│   │   └── fsmSolver.ts         # Máy trạng thái cho PTT, 5 biện pháp an toàn, Contactor, ATS, RCBO
│   ├── components/
│   │   ├── devices/             # Thiết bị SVG tái sử dụng (Meter1P, Meter3P, Breaker, CTBlock...)
│   │   ├── tools/               # Dụng cụ đo ảo (ClampMeter, VoltMeter, TestPen...)
│   │   └── board/               # WiringBoard chung (Zoom, Pan, Pinch, Vẽ/Tháo dây)
│   ├── lessons/                 # Dữ liệu cấu hình từng bài học (TS/JSON)
│   └── App.tsx                  # Trang chủ chọn bài và chế độ luyện tập
└── package.json
```

*(Các module nghiệp vụ KTGSMBĐ **Bài 02 & Bài 06** đặt trên kho mã nguồn / máy chủ nội bộ riêng, không đưa lên GitHub Pages công khai.)*

## 5. Nguyên tắc chuẩn bị ngay từ giai đoạn hiện tại

Để việc chuyển đổi về sau chỉ mất vài giờ đến 1-2 buổi:
1. Tách riêng hàm tính toán điện trong `shared/js/solvers/` (không gọi `document.getElementById` hay sửa DOM bên trong solver).
2. Gom tọa độ cực đấu, bước hướng dẫn và tình huống mẫu thành dữ liệu cấu hình rõ ràng (`TERMINALS`, `GUIDE_STEPS`, presets).
3. Đóng gói các tiện ích UI dùng chung trong `shared/js/` để dễ đối chiếu khi chuyển sang component React.
