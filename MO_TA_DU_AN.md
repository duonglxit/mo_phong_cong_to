# Tài Liệu Mô Tả Dự Án: Hệ Thống Mô Phỏng Đào Tạo Điện

**Địa chỉ dùng thử trực tuyến:** https://duonglxit.github.io/mo_phong_cong_to/  
**Kho mã nguồn GitHub:** https://github.com/duonglxit/mo_phong_cong_to  
**Module hiện tại:** Demo mô phỏng đấu nối công tơ 1 pha (`index.html`, chạy trực tiếp trên trình duyệt, không cần backend hay bước build)

## 1. Mục tiêu và phạm vi

Dự án hướng đến xây dựng tập hợp các bài mô phỏng tương tác phục vụ đào tạo nghề điện. Ở giai đoạn hiện tại, dự án triển khai **một module demo đầu tiên** là bài thực hành đấu nối **công tơ điện tử 1 pha (220V AC - 50Hz)** theo sơ đồ chuẩn **1-3 vào, 2-4 ra**.

Khi mở rộng về sau, dự án có thể bổ sung thêm các module khác như công tơ 3 pha trực tiếp, công tơ 3 pha gián tiếp qua TI/TU, aptomat chống giật (RCBO) hoặc các sơ đồ lưới hạ áp thường gặp trong đào tạo.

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
- **Cấu trúc đơn file:** mã nguồn hiện gom toàn bộ trong một file `index.html`, tiện chia sẻ nhanh nhưng sẽ cần tách module khi thêm nhiều bài mô phỏng mới.

### Định hướng mở rộng tiếp theo
- **Trang chủ chọn bài mô phỏng:** tách `index.html` thành cổng chọn bài, đưa bài công tơ 1 pha vào thư mục riêng để dễ quản lý khi tăng số lượng module.
- **Bổ sung module mới:** công tơ 3 pha trực tiếp, công tơ 3 pha gián tiếp qua biến dòng (TI) / biến áp (TU), aptomat chống giật (RCBO) và các bài kiểm tra tình huống sự cố.
- **Tái sử dụng lõi dùng chung:** tách phần vẽ dây SVG, bộ phân tích đồ thị BFS, âm thanh Web Audio và zoom/pan cảm ứng thành module dùng chung cho các bài mô phỏng sau.
- **Hỗ trợ đánh giá học viên:** bổ sung chế độ chấm điểm hoặc xuất kết quả bài thực hành.

## 5. Cấu trúc thư mục hiện tại

```text
mo_phong_cong_to/
├── index.html       # Bản demo hiện tại: mô phỏng đấu nối công tơ 1 pha
├── README.md        # Giới thiệu dự án và link dùng thử
└── MO_TA_DU_AN.md   # Tài liệu mô tả chi tiết dự án (file này)
```
