# Tài Liệu Mô Tả Dự Án: Hệ Thống Mô Phỏng Đào Tạo Điện

**Địa chỉ dùng thử trực tuyến:** https://duonglxit.github.io/mo_phong_cong_to/  
**Kho mã nguồn GitHub:** https://github.com/duonglxit/mo_phong_cong_to  
**Module hiện tại:** Trang chủ chọn bài (`index.html`) + Bài 01 công tơ 1 pha (`modules/meter-1p/index.html`) + Bài 05 biểu đồ Vector 3 pha (`modules/phasor-trainer/index.html`), dùng chung `shared/`, không cần backend hay bước build

## 1. Mục tiêu và phạm vi

Dự án hướng đến xây dựng tập hợp các bài mô phỏng tương tác phục vụ đào tạo nghề điện. Hiện tại, dự án đã triển khai **2 module công khai**:
- **Bài 01:** thực hành đấu nối **công tơ điện tử 1 pha (220V AC - 50Hz)** theo sơ đồ chuẩn **1-3 vào, 2-4 ra** (lõi BFS).
- **Bài 05:** phòng tập đọc **Biểu đồ Vector 3 pha (Phasor Diagram)** cho công tơ 3 pha 4 dây (lõi số phức Phasor thuần).

Khi mở rộng về sau, dự án sẽ bổ sung thêm các module khác như công tơ 3 pha trực tiếp, công tơ 3 pha gián tiếp qua TI/TU, đứt dây trung tính tổng, thao tác PTT/RMU và aptomat chống giật (RCBO).

### Module demo hiện tại: Công tơ điện tử 1 pha

Mô hình gồm 4 thiết bị lắp trên thanh ray DIN:

| Thiết bị | Ký hiệu trong mã | Các cực đấu nối | Vai trò |
| --- | --- | --- | --- |
| Aptomat tổng 2P C40 | `deviceMCB1` | `SRC_L`, `SRC_N` | Cấp và cắt nguồn lưới 220V trước công tơ, nhảy bảo vệ khi ngắn mạch trước CB tải |
| Công tơ điện tử 1 pha 220V 10(40)A | `deviceMeter` | `M1`, `M2`, `M3`, `M4` | Đo đếm điện năng kWh, hiển thị đèn `NGUỒN`, `XUNG (IMP)`, `NGƯỢC (REV)` |
| Aptomat sau công tơ 2P C32 | `deviceMCB2` | `CB2_IN_L`, `CB2_IN_N`, `CB2_OUT_L`, `CB2_OUT_N` | Đóng cắt và bảo vệ chọn lọc phía tải |
| Tải tiêu thụ 1kW | `deviceLoad` | `LOAD_L`, `LOAD_N` | Gồm bóng đèn chiếu sáng và quạt quay để phản ánh trạng thái cấp điện |

## 2. Những chức năng đã hoàn thành

### 2.1. Tương tác đấu nối và tháo dây
- Chọn màu dây trước khi nối: dây Pha `L` (đỏ) và dây Trung tính `N` (xanh dương).
- Chạm lần lượt 2 cực để tạo dây dẫn cong/gấp khúc tự động (tránh chồng lấp đường dây bằng các làn `lane`).
- Khóa thao tác đấu/tháo dây khi `CB Tổng` đang ở trạng thái `ON`, hiển thị cảnh báo an toàn bằng thông báo toast thay cho hộp thoại `alert()`.
- Hỗ trợ 3 cách tháo dây: bật chế độ tháo dây riêng (`toggleRemoveTool`), bấm dấu `x` trong danh sách dây đang đấu bên dưới bảng, hoặc hoàn tác dây vừa nối gần nhất (`undoLastWire`).
- Di chuột vào từng chip dây trong danh sách bên dưới sẽ làm nổi bật sợi dây tương ứng trực tiếp trên SVG mà không reset hiệu ứng chuyển động dòng điện.
- Nút **Xóa tất cả** (`clearAllWires`) gỡ toàn bộ dây và đưa chỉ số `kWh` về `0000.00`.

### 2.2. Bộ phân tích mạch dựa trên đồ thị (BFS)
Hàm `analyzeCircuit()` xây dựng đồ thị gồm 12 cực đấu nối cùng các đường dẫn nội bộ (cuộn dòng `M1-M2`, cầu trung tính `M3-M4`, tiếp điểm `CB2` khi đóng). Thuật toán duyệt BFS hai lượt (có và không có tiếp điểm `CB2`) để phân loại 11 trạng thái mạch:

| Mã trạng thái | Điều kiện nhận diện | Phản hồi của mô phỏng |
| --- | --- | --- |
| `SHORT_CIRCUIT` (`CB1`) | Có đường nối trực tiếp `SRC_L` tới `SRC_N` khi bỏ qua `CB2` | Rung bảng, phát tia lửa tại `CB1`, nhảy `CB Tổng` về `TRIP`, báo nguy hiểm |
| `SHORT_CIRCUIT` (`CB2`) | Chỉ có đường chập khi đóng `CB2` | Phát tia lửa tại `CB2`, nhảy chọn lọc `CB sau công tơ`, `CB Tổng` và công tơ vẫn an toàn |
| `SAME_POTENTIAL` | Cả `LOAD_L` và `LOAD_N` đều nối về `SRC_L` | Cảnh báo hiệu điện thế 0V, tải không chạy |
| `LIVE_LOAD_WHEN_CB2_OFF` | `CB2` đang `OFF` nhưng một đầu tải vẫn thông với `SRC_L` | Cảnh báo nguy hiểm do dây pha đấu tắt không qua CB tải |
| `WAITING_CB2` | Công tơ đã có nguồn 220V, `CB2` đang `OFF` | Báo chờ đóng CB sau công tơ |
| `OPEN_LOAD` | Công tơ có nguồn, `CB2` đang `ON`, mạch tải chưa kín | Báo hở mạch phía tải |
| `OPEN_CIRCUIT` | Công tơ chưa có nguồn | Báo hở mạch hoàn toàn |
| `BYPASS` | Có đường cấp tải không đi qua cuộn dòng `M1-M2` | Tải chạy nhưng cảnh báo đấu tắt công tơ |
| `NO_METER_NEUTRAL` | Tải chạy qua `M1-M2` nhưng cực `M3` không khép về `N` | Màn hình công tơ tắt do cuộn áp hở |
| `SWAPPED_LN` | Dây `L` đấu vào cực `3-4` và `N` đấu vào cực `1-2` | Cảnh báo đảo pha L/N |
| `REVERSE_POLARITY` | Pha nóng vào cực `2`, ra cực `1` | Đèn `REV` và `IMP` nhấp nháy cảnh báo, `P = -1.0 kW`, không cộng kWh |
| `BYPASS_CB2` / `BYPASS_CB2_L` / `BYPASS_CB2_N` | Một hoặc cả hai dây từ công tơ ra tải bỏ qua tiếp điểm `CB2` | Cảnh báo CB tải không cắt được điện |
| `CORRECT` | Đúng trình tự CB Tổng -> Công tơ (1-3 vào, 2-4 ra) -> CB tải -> Tải | Đèn sáng, quạt quay, `IMP` nhấp nháy, cộng dồn `kWh`, `U = 220V`, `I = 4.5A`, `P = 1.0 kW` |

### 2.3. Chế độ trực quan hóa phục vụ giảng dạy
- **Dòng điện (`I`) và Công suất (`P`):** chuyển đổi qua lại giữa hiệu ứng dòng chạy mạch kín (pha vàng, trung tính xanh lam) và mũi tên truyền năng lượng một chiều màu xanh lá từ nguồn đến tải.
- **Mạch trong (X-Ray):** hiển thị lớp phủ cuộn dòng (`I`), cuộn áp (`U`), cầu trung tính bên trong công tơ và hai đường tiếp điểm bên trong `CB2`.
- **Chế độ Hướng dẫn (7 bước):** hiển thị tiến độ lắp đặt, vòng tròn nhấp nháy gợi ý 2 cực cần nối, tự chuyển màu dây phù hợp và cảnh báo nếu học viên nối đúng cực nhưng sai màu dây.
- **Chế độ Tự thực hành:** ẩn các vòng gợi ý cực đấu để học viên tự kiểm tra kiến thức.
- **7 tình huống mẫu (`loadPreset`):** dựng sẵn mạch và đóng điện ngay cho giảng viên minh họa nhanh (đấu đúng chuẩn, ngắn mạch tại công tơ, ngắn mạch phía tải, ngược cực 1-2, đảo pha L/N, mất trung tính công tơ, đấu tắt qua công tơ).

### 2.4. Trải nghiệm thiết bị và âm thanh
- **Hỗ trợ di động:** vùng chạm cực đấu rộng (`r = 24`), nút phóng to/thu nhỏ, chụm 2 ngón (pinch-to-zoom) theo đúng trung điểm ngón tay, kéo trượt khi đã phóng to và chế độ toàn màn hình dạng overlay (`100dvh`).
- **Phím tắt bàn phím:** nhấn `Escape` để hủy chọn cực đang nối, tắt chế độ tháo dây hoặc thoát toàn màn hình.
- **Âm thanh mô phỏng:** tổng hợp bằng Web Audio API (tiếng click nối dây, gạt aptomat, hoàn thành đúng, cảnh báo lỗi và tiếng ngắn mạch), có nút bật/tắt trên thanh tiêu đề.

### 2.5. Bài 05 — Phòng tập đọc Biểu đồ Vector 3 pha (`modules/phasor-trainer/`)
- **Lõi tính toán tách riêng (`shared/js/solvers/phasor.js`):** cung cấp các phép toán số phức thuần (không gọi DOM) và hàm `solveMeter3P4W()` tính toán `U, I, φ, P, Q, S, cosφ` từng pha và tổng, nhận diện thứ tự pha (`Thuận A-B-C`, `Nghịch A-C-B`, thiếu/trùng pha) và tỷ lệ sai số đo đếm.
- **Biểu đồ SVG trực quan:** quy ước màu pha theo TCVN/EVN (Pha A: Vàng, Pha B: Xanh lá, Pha C: Đỏ, tách biệt với Trung tính N: Xanh dương); áp `U` vẽ nét liền đầu đặc, dòng `I` vẽ nét đứt đầu chữ V mở để không bị lẫn khi trùng góc; có cung góc `φ_k`, mũi tên `+ω (CCW)`, zoom/pan cảm ứng và toàn màn hình `100dvh`.
- **Hai gốc tham chiếu:** `Gốc nguồn` (`U_A` nguồn ở 0° đỉnh 12 giờ) giúp thấy rõ dây nào bị hoán đổi, và `Gốc U_A đo` xoay theo cực `U_A` công tơ giống màn hình máy đo thực tế tại hiện trường.
- **Chế độ Khám phá:** 14 tình huống mẫu (đúng chuẩn, tải dung kháng, đảo TI 1/2/3 pha, hoán đổi áp A–B / B–C, chéo dòng A–B, chéo vòng 120°, mất áp C, mất dòng A, ngược thứ tự pha A-C-B), thanh trượt góc `φ` từ `-60°` đến `+60°`, bảng chỉnh tay từng pha và bảng thông số tức thời.
- **Chế độ Kiểm tra nhanh:** 10 câu hỏi ngẫu nhiên (30 giây/câu), biến thiên góc `φ` mỗi lượt, ẩn chỉ số `P, Q, cosφ` và sai số trước khi trả lời, hỗ trợ phím tắt `1–4` / `Enter`, đánh dấu gợi ý trực tiếp trên biểu đồ sau khi trả lời và tổng kết cuối bài.

## 3. Công nghệ sử dụng

- **HTML5 / CSS3 / SVG:** toàn bộ tủ điện, thiết bị, dây dẫn, tia lửa và hiệu ứng dòng chảy được dựng bằng vector SVG sắc nét ở mọi mức phóng to.
- **Tailwind CSS CDN và Google Fonts (`Inter`, `JetBrains Mono`):** định kiểu giao diện và phông chữ LCD công tơ.
- **JavaScript thuần (ES6+):** quản lý trạng thái (`state`), thuật toán đồ thị BFS và cập nhật DOM trực tiếp.
- **Web Audio API:** tạo hiệu ứng âm thanh không cần tải file `.mp3`.
- **GitHub Pages:** triển khai tự động từ nhánh `main` của repository.

## 4. Các giới hạn hiện tại và định hướng mở rộng

### Giới hạn của bản demo 1 pha
- **Phụ thuộc mạng:** trang hiện tải Tailwind CSS và Google Fonts từ CDN. Khi dùng ở phòng học không có internet, giao diện sẽ mất kiểu dáng.
- **Mạch song song:** thuật toán `bfsPath` chỉ trả về 1 đường đi ngắn nhất nên khi người học đấu song song cả đường đúng lẫn đường tắt, hiệu ứng dòng chỉ sáng trên một nhánh.
- **Lưu trữ trạng thái:** chưa lưu tiến độ thực hành hoặc cấu hình dây vào `localStorage`.

### Định hướng mở rộng tiếp theo
- **Bổ sung module mới:** phòng tập đọc biểu đồ Vector 3 pha, công tơ 3 pha trực tiếp, công tơ 3 pha gián tiếp qua biến dòng (TI) / biến áp (TU), đứt dây trung tính tổng, thao tác PTT/RMU và aptomat chống giật (RCBO).
- **Mở rộng lõi tính toán:** bổ sung lõi máy trạng thái (FSM) trong `shared/js/solvers/` song song với `bfs.js` và `phasor.js` đã tách.
- **Hỗ trợ đánh giá học viên:** bổ sung chế độ chấm điểm hoặc xuất kết quả bài thực hành.
- **Tách phạm vi bảo mật:** các bài nghiệp vụ KTGSMBĐ (Bài 02 & Bài 06) triển khai trên kho riêng / hạ tầng nội bộ có xác thực tài khoản.

## 5. Cấu trúc thư mục hiện tại

```text
mo_phong_cong_to/
├── index.html                            # Trang chủ chọn bài mô phỏng (Public)
├── shared/                               # CSS và lõi JS dùng chung (classic script, chạy được offline file://)
│   ├── css/base.css
│   └── js/
│       ├── audio-toast.js
│       ├── svg-wiring.js
│       ├── canvas-zoom-pan.js
│       └── solvers/
│           ├── bfs.js                    # Lõi 1: Đồ thị liên thông BFS
│           └── phasor.js                 # Lõi 2: Số phức / Phasor 3 pha
├── modules/
│   ├── meter-1p/index.html               # Bài 01: Đấu nối công tơ điện tử 1 pha
│   └── phasor-trainer/index.html         # Bài 05: Biểu đồ Vector 3 pha (Phasor)
├── docs/                                 # Tài liệu và đề xuất danh mục bài mô phỏng
│   ├── MO_TA_DU_AN.md                    # Tài liệu mô tả chi tiết dự án (file này)
│   ├── DE_XUAT_CONG_NGHE.md              # Định hướng công nghệ mục tiêu (React + TS + PWA/SCORM)
│   ├── DE_XUAT_DANH_MUC_BAI_MO_PHONG.md  # Đặc tả chi tiết 12 bài mô phỏng đề xuất
│   └── DE_XUAT_DANH_MUC_BAI_MO_PHONG.pdf # Bản PDF A4 gửi chuyên viên đánh giá
├── AGENTS.md                             # Quy ước phát triển dự án
├── README.md                             # Giới thiệu dự án và link dùng thử
└── .gitignore
```
