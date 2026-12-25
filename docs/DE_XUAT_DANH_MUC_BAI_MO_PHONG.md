# Đề Xuất Danh Mục Các Bài Mô Phỏng Đào Tạo Ngành Điện

**Mục đích tài liệu:** Trình bày chi tiết từng bài mô phỏng dự kiến trong hệ thống Phòng thí nghiệm ảo (Virtual Lab) phục vụ đào tạo nghề điện, sát hạch định kỳ, ôn luyện Thợ giỏi và bồi huấn Kiểm tra giám sát mua bán điện (KTGSMBĐ), để chuyên viên kỹ thuật đánh giá về độ chính xác nghiệp vụ và thứ tự ưu tiên triển khai.  
**Bản demo nền tảng đã triển khai:** https://duonglxit.github.io/mo_phong_cong_to/  
**Kho mã nguồn tham chiếu:** https://github.com/duonglxit/mo_phong_cong_to  
**Ngày lập:** 25/12/2026

---

## 1. Tổng quan kiến trúc và nguyên tắc triển khai

### 1.1. Ba lõi tính toán kỹ thuật

Bản demo công tơ 1 pha hiện tại dùng đồ thị liên thông BFS (logic đóng/hở `0/1` với thông số cố định). Khi mở rộng sang 12 bài dưới đây, giao diện dùng chung phần khung (bảng SVG, zoom/pan cảm ứng, âm thanh Web Audio, thông báo toast, chế độ toàn màn hình), nhưng phần tính toán cần tách thành **3 lõi riêng**:

- **Lõi 1 (Đồ thị liên thông BFS):** dùng cho đấu nối cơ bản, phát hiện ngắn mạch, hở mạch, đấu tắt CB/công tơ.
- **Lõi 2 (Số phức / Phasor & mạng nút):** dùng cho mạch 3 pha, cực tính TI/TU, Biểu đồ Vector, chia dòng qua dây nối tắt (shunt) và tính điện áp lệch trung tính.
- **Lõi 3 (Máy trạng thái / State Machine):** dùng cho Phiếu thao tác (PTT), quy trình 5 biện pháp an toàn, mạch Contactor, ATS có trễ thời gian và bảo vệ RCBO.

### 1.2. Phân tách phạm vi công khai (Public) và nội bộ

Kho GitHub Pages hiện tại là **mã nguồn công khai (public)**, không có máy chủ backend. Các bài đào tạo đấu nối chuẩn có thể đặt trên GitHub Pages để công nhân truy cập nhanh bằng điện thoại. Riêng các bài **KTGSMBĐ (mô phỏng thủ đoạn gian lận và ngân hàng đề sát hạch)** phải triển khai trên **hạ tầng nội bộ** (kho private, mạng nội bộ hoặc LMS của đơn vị) có xác thực máy chủ và watermark theo mã nhân viên.

### 1.3. Bảng tổng hợp 12 bài mô phỏng đề xuất

| Mã | Tên bài mô phỏng | Nhóm | Lõi kỹ thuật | Phạm vi | Ưu tiên | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Bài 01** | Đấu nối công tơ điện tử 1 pha chuẩn | Đo đếm | Lõi 1 (BFS) | Public | Cao (GĐ1) | Đã có demo |
| **Bài 02** | KTGSMBĐ 1 pha: chẩn đoán bất thường | KTGSMBĐ | Lõi 1 + Lõi 2 | Nội bộ | Cao (GĐ1) | Đề xuất |
| **Bài 03** | Đấu nối công tơ 3 pha trực tiếp (hạ áp) | Đo đếm | Lõi 2 (Phasor) | Public | Trung bình (GĐ2) | Đề xuất |
| **Bài 04** | Đấu nối công tơ 3 pha gián tiếp qua TI | Đo đếm | Lõi 2 (Phasor) | Public | Trung bình (GĐ2) | Đề xuất |
| **Bài 05** | Phòng tập đọc Biểu đồ Vector 3 pha | Đo đếm | Lõi 2 (Phasor) | Public | Cao (GĐ1) | Đề xuất |
| **Bài 06** | KTGSMBĐ 3 pha (TI/TU trung & hạ áp) | KTGSMBĐ | Lõi 2 (Phasor) | Nội bộ | Trung bình (GĐ2) | Đề xuất |
| **Bài 07** | Thao tác TBA phân phối / RMU theo PTT | QLVH | Lõi 3 (FSM) | Public | Trung bình (GĐ2) | Đề xuất |
| **Bài 08** | 5 biện pháp kỹ thuật an toàn trên lưới | QLVH | Lõi 3 (FSM) | Public | Mở rộng (GĐ3) | Đề xuất |
| **Bài 09** | Sự cố đứt dây trung tính tổng (lệch pha) | QLVH | Lõi 2 (Phasor) | Public | Cao có điều kiện (GĐ1)* | Đề xuất |
| **Bài 10** | Mạch điều khiển động cơ & Contactor | Nhị thứ | Lõi 3 (FSM) | Public | Mở rộng (GĐ3) | Đề xuất |
| **Bài 11** | Mạch chuyển nguồn tự động ATS | Nhị thứ | Lõi 3 (FSM) | Public | Mở rộng (GĐ3) | Đề xuất |
| **Bài 12** | Aptomat chống giật RCBO & tiếp địa PE | An toàn | Lõi 3 (FSM) | Public | Trung bình (GĐ2) | Đề xuất |

*\*Ghi chú cách xếp mức ưu tiên: **Cao (GĐ1)** làm ngay để có bộ demo cốt lõi; **Cao có điều kiện (GĐ1)\*** đẩy lên Giai đoạn 1 nếu đơn vị ưu tiên mảng QLVH (thay cho Bài 02); **Trung bình (GĐ2)** triển khai tiếp cho sát hạch nghề và thi Thợ giỏi; **Mở rộng (GĐ3)** bổ sung để hoàn thiện dần hệ thống.*

<!-- pagebreak -->

## 2. Chi tiết từng bài mô phỏng

### Nhóm A: Kinh doanh, Kỹ thuật Đo đếm & KTGSMBĐ

#### Bài 01: Đấu nối công tơ điện tử 1 pha chuẩn (1-3 vào, 2-4 ra)
- **Đối tượng:** công nhân mới, học viên nghề điện, nhân viên treo tháo công tơ.
- **Lõi kỹ thuật:** Lõi 1 (BFS hai lượt có và không có tiếp điểm `CB2`).
- **Phạm vi / Trạng thái:** Public (GitHub Pages), **đã có bản demo chạy thử**.
- **Thiết bị trên bảng ảo:** CB Tổng 2P C40 (`SRC_L`, `SRC_N`), công tơ điện tử 1 pha 220V 10(40)A (`M1`-`M4`, đèn `NGUỒN`, `XUNG IMP`, `NGƯỢC REV`), CB sau công tơ 2P C32 (`CB2`), tải đèn và quạt 1kW (`LOAD_L`, `LOAD_N`).
- **Nội dung đã mô phỏng:**
  - Chế độ Hướng dẫn 7 bước (kiểm tra cả cặp cực và màu dây đỏ `L` / xanh `N`) và chế độ Tự thực hành.
  - Chế độ nhìn xuyên mạch trong (X-Ray) hiển thị cuộn dòng (`1-2`), cuộn áp (`1-3`), cầu trung tính (`3-4`) và tiếp điểm `CB2`.
  - Hai chế độ hiển thị: dòng điện mạch kín (`I`) và chiều truyền công suất một chiều (`P`).
  - Phân tích 11 trạng thái mạch: ngắn mạch trước/sau `CB2` (nhảy chọn lọc), hai đầu tải cùng pha, `CB2` đang `OFF` nhưng tải vẫn có điện pha, hở mạch, đấu tắt công tơ, mất trung tính công tơ, đảo pha `L`/`N`, ngược cực `1-2` (`REV`, `P = -1.0 kW`, không cộng kWh), đấu tắt qua tiếp điểm `CB2` và đấu đúng chuẩn.
- **Hạng mục cần hoàn thiện thêm:** đóng gói CSS/font nội bộ để chạy hoàn toàn khi mất mạng; hỗ trợ hiển thị dòng chảy trên cả hai nhánh khi đấu song song; lưu tiến độ cục bộ (`localStorage`).

#### Bài 02: KTGSMBĐ 1 pha - Chẩn đoán bất thường đo đếm
- **Đối tượng:** cán bộ, công nhân làm công tác KTGSMBĐ.
- **Lõi kỹ thuật:** Lõi 1 kết hợp Lõi 2 (tính chia dòng trên nhánh rẽ/shunt theo điện trở nhánh).
- **Phạm vi / Ưu tiên:** Nội bộ, mức **Cao (GĐ1)**.
- **Cách tiếp cận:** đóng vai kiểm tra viên tại hiện trường. Một phần dây đi ngầm hoặc bên trong hộp công tơ bị che khuất; học viên dùng **Ampe kìm ảo**, **Đồng hồ vạn năng (VOM)**, **Bút thử điện** và đọc màn hình công tơ để tìm nguyên nhân sai số và ước tính tỷ lệ điện năng thất thoát.
- **Các tình huống cần mô phỏng:**
  1. **Câu móc trực tiếp trước công tơ (rẽ nhánh ngầm):** kẹp Ampe kìm sau CB Tổng thấy $I_{\text{tổng}} = 15\text{A}$, nhưng dòng hiển thị trên công tơ chỉ là $I_{\text{đo}} = 4.5\text{A}$.
  2. **Đảo pha/nguội kết hợp tiếp địa giả:** học viên cần phân biệt rõ hai loại công tơ trong thực tế:
     - *Công tơ cơ 1 phần tử đo (cuộn dòng ở cực `1-2`):* nếu chỉ đưa nguội tải xuống đất còn dây Pha `L` vẫn qua cực `1-2` và cuộn áp còn nhận điện áp thì công tơ **vẫn quay**. Công tơ chỉ ngừng đếm khi đồng thời **đảo dây Pha `L` sang cầu nối thẳng `3-4` (đưa `N` sang `1-2`)** hoặc **cắt dây nguội nguồn nuôi cuộn áp**, rồi dùng cọc tiếp địa giả làm đường về.
     - *Công tơ điện tử đo cả 2 dây `L` và `N`:* phát hiện lệch dòng $I_L \neq I_N$ và bật đèn cảnh báo `Earth/Tamper`.
  3. **Nối tắt (shunt) cực `1-2`:** dòng điện tải chia nhánh qua cầu dây nối tắt điện trở nhỏ, làm công tơ đo thiếu sản lượng.
  4. **Cắt dây trung tính nuôi cuộn áp công tơ:** tải trong nhà vẫn hoạt động qua đường trung tính khác, nhưng màn hình công tơ tắt do hở cuộn áp.
- **Tiêu chí đánh giá:** chọn đúng bản chất thủ đoạn, chỉ đúng vị trí đo chứng minh và nhập đúng tỷ lệ tổn thất (sai số cho phép theo đáp án bài thi).

#### Bài 03: Đấu nối công tơ 3 pha trực tiếp (hạ áp 380/220V)
- **Đối tượng:** công nhân treo tháo công tơ, thí nghiệm viên đo đếm.
- **Lõi kỹ thuật:** Lõi 2 (Phasor 3 pha 4 dây).
- **Phạm vi / Ưu tiên:** Public, mức **Trung bình (GĐ2)**.
- **Thiết bị trên bảng ảo:** CB Tổng 3P/4P, công tơ điện tử 3 pha trực tiếp, CB tải và phụ tải 3 pha (tùy chọn tải cân bằng hoặc lệch pha).
- **Quy ước màu dây (chuẩn Việt Nam):**
  - Pha A: **Vàng**
  - Pha B: **Xanh lá** *(cần chọn tông màu tách biệt rõ với dây Trung tính trên màn hình điện thoại)*
  - Pha C: **Đỏ**
  - Trung tính N: **Xanh dương**
- **Các tình huống cần mô phỏng:** đấu đúng thứ tự pha thuận A-B-C; đấu sai thứ tự pha (ngược chiều quay pha A-C-B); đảo nhầm dây áp giữa 2 pha; mất trung tính chung; đảo cực vào/ra trên từng pha riêng lẻ.
- **Tiêu chí đánh giá:** đúng thứ tự cực vào/ra, đúng màu dây theo TCVN/EVN, công tơ không báo cảnh báo ngược pha hay ngược cực.

#### Bài 04: Đấu nối công tơ 3 pha gián tiếp qua TI (hạ áp)
- **Đối tượng:** công nhân đo đếm, đội quản lý khách hàng chuyên dùng, thí sinh Thợ giỏi.
- **Lõi kỹ thuật:** Lõi 2 (Phasor, tỷ số biến dòng $K_I$).
- **Phạm vi / Ưu tiên:** Public, mức **Trung bình (GĐ2)**.
- **Thiết bị trên bảng ảo:** 3 biến dòng hạ áp (TI), hộp nối dây thử nghiệm (Test Block), công tơ điện tử 3 pha gián tiếp, thanh tiếp địa an toàn, dây nối đất thứ cấp TI.
- **Ký hiệu cực tính (theo IEC 61869-2):**
  - Cuộn sơ cấp: **$P_1 - P_2$** (ghi chú kèm ký hiệu cũ $K - L$ để đối chiếu thiết bị đời cũ).
  - Cuộn thứ cấp: **$S_1 - S_2$** (ký hiệu cũ $k - l$).
- **Các tình huống & cảnh báo an toàn:**
  - Nối đất an toàn một điểm cho mạch thứ cấp TI (tại cực $S_2$ theo sơ đồ đơn vị quy định).
  - **Cảnh báo nguy hiểm đặc biệt:** hở mạch thứ cấp TI khi mạch sơ cấp đang mang dòng tải → mô phỏng quá điện áp cao nguy hiểm tại 2 cực $S_1-S_2$, phóng điện đánh thủng cách điện và báo lỗi nghiêm trọng.
  - Nhầm cực tính $S_1/S_2$ ở 1 hoặc nhiều pha; chéo mạch dòng pha A sang mạch áp pha B; quên thao tác cầu thử nghiệm trên Test Block.
- **Tiêu chí đánh giá:** đúng cực tính $P_1-P_2 / S_1-S_2$, nối đất thứ cấp hợp lệ, không gây hở mạch TI khi có tải, không chạm chập mạch áp.

#### Bài 05: Phòng tập đọc Biểu đồ Vector (Phasor Diagram) công tơ 3 pha
- **Đối tượng:** công nhân đo đếm, cán bộ KTGSMBĐ, thí sinh hội thi Thợ giỏi.
- **Lõi kỹ thuật:** Lõi 2 (Phasor thuần, không cần kéo thả nhiều dây trên màn hình nhỏ).
- **Phạm vi / Ưu tiên:** Public, **mức Cao (GĐ1, đề xuất triển khai sớm ngay sau Bài 01)**.
- **Thiết bị & giao diện:** Biểu đồ Vector động ($\dot{U}_A, \dot{U}_B, \dot{U}_C, \dot{I}_A, \dot{I}_B, \dot{I}_C$), bảng góc lệch pha $\varphi_A, \varphi_B, \varphi_C$, thông số $P, Q, \cos\varphi$ từng pha và công suất tổng.
- **Cơ chế luyện tập:**
  - *Chế độ khám phá:* người học chọn lỗi đấu dây (hoán đổi áp A-B, đảo TI pha B, mất áp pha C, đứt dòng pha A...) để thấy ngay biểu đồ Vector quay và biến dạng theo góc lệch thực tế.
  - *Chế độ kiểm tra nhanh (30 giây/câu):* hệ thống hiển thị một biểu đồ Vector bất thường; học viên phải xác định đúng lỗi đấu nối hoặc loại tải (cảm kháng/dung kháng).
- **Lý do xếp mức Cao (GĐ1):** thời gian phát triển ngắn hơn Bài 04 nhiều do tối ưu thao tác trên điện thoại, nhưng giá trị thực tiễn cao cho công tác kiểm tra hiện trường và thi Thợ giỏi.

#### Bài 06: KTGSMBĐ 3 pha - Chẩn đoán gian lận & sai sót đo đếm qua TI/TU
- **Đối tượng:** kiểm tra viên KTGSMBĐ, kỹ sư quản lý đo đếm trạm chuyên dùng và trung áp 22kV/35kV.
- **Lõi kỹ thuật:** Lõi 2 (Phasor + mô hình sai số 3 pha 4 dây và 3 pha 3 dây).
- **Phạm vi / Ưu tiên:** Nội bộ, mức **Trung bình (GĐ2)**.
- **Dụng cụ ảo:** Ampe kìm sơ cấp/thứ cấp, VOM, màn hình thông số công tơ điện tử và Biểu đồ Vector.
- **Các tình huống cần mô phỏng:**
  1. **Nối tắt thứ cấp TI ($S_1 - S_2$)** một hoặc nhiều pha: kẹp dòng sơ cấp thấy $I_1$ lớn nhưng dòng vào công tơ bằng $0\text{A}$ hoặc giảm mạnh.
  2. **Đảo cực tính TI (đảo $S_1/S_2$ hoặc luồn ngược dây qua cửa sổ TI):** công suất pha bị đảo mang dấu âm ($-P_B$). Với giả thiết **phụ tải 3 pha cân bằng và $\cos\varphi$ đồng đều**, tổng công suất đo được là:
     $$P_{\text{đo}} = P_A - P_B + P_C = P \quad \text{(so với } P_{\text{thực}} = 3P\text{)}$$
     tức sản lượng đo giảm **còn 1/3** (thất thoát $2/3 \approx 66,7$%). Với công tơ 3 pha 3 dây (2 phần tử đo), hệ thống cần mô phỏng riêng sai số phụ thuộc góc $\varphi$.
  3. **Hở mạch áp / cắt cầu áp 1 pha ($U_A, U_B$ hoặc $U_C$):** công tơ mất biểu tượng pha và báo $U_{\text{pha}} = 0\text{V}$, trong khi đo phía tải vẫn đủ $220\text{V}$.
  4. **Đo đếm trung áp 22kV/35kV qua TU-TI:** kiểm tra chéo pha giữa mạch áp TU và mạch dòng TI, phát hiện đứt cầu chì TU trung áp hoặc nhầm thứ tự pha.
- **Tiêu chí đánh giá:** kết luận đúng hiện tượng, khoanh vùng pha lỗi và tính đúng hệ số truy thu/sản lượng thất thoát theo bài toán giả định.

---

### Nhóm B: Quản lý Vận hành Lưới điện (QLVH)

#### Bài 07: Thao tác đóng cắt TBA phân phối / Tủ RMU 22kV theo Phiếu thao tác (PTT)
- **Đối tượng:** trực vận hành, công nhân QLVH đường dây và trạm biến áp.
- **Lõi kỹ thuật:** Lõi 3 (FSM kiểm soát thứ tự bước, cờ mang tải và liên động).
- **Phạm vi / Ưu tiên:** Public, mức **Trung bình (GĐ2)** (có thể đẩy lên GĐ1 nếu đơn vị ưu tiên mảng QLVH).
- **Thiết bị trên sơ đồ một sợi (Single-line Diagram):** máy cắt / Recloser, LBS, Dao cách ly (DCL), cầu chì tự rơi (FCO), đèn chỉ thị trạng thái đóng/mở, đồng hồ dòng điện tải $I$.
- **Quy tắc bắt buộc:** thực hiện đúng trình tự thao tác (ví dụ khi cô lập thiết bị: *cắt Máy cắt/LBS trước $\rightarrow$ kiểm tra trạng thái mở và $I = 0\text{A}$ $\rightarrow$ mới cắt DCL*).
- **Hậu quả sai thao tác:** nếu cắt/đóng DCL khi đang mang dòng tải, hệ thống phát hiệu ứng hồ quang điện chớp nổ, âm thanh cảnh báo, ghi nhận lỗi nghiêm trọng và dừng bài thi.

#### Bài 08: Thực hành 5 biện pháp kỹ thuật an toàn khi làm việc trên lưới
- **Đối tượng:** toàn bộ công nhân QLVH, sửa chữa lưới điện.
- **Lõi kỹ thuật:** Lõi 3 (FSM kiểm tra trình tự bước).
- **Phạm vi / Ưu tiên:** Public, mức **Mở rộng (GĐ3)**.
- **Quy trình bắt buộc:**
  1. Cắt điện (cắt thiết bị đóng cắt, kiểm tra bằng mắt khoảng hở).
  2. Ngăn chặn đóng điện trở lại và treo biển báo *"Cấm đóng điện! Có người đang làm việc"*.
  3. Kiểm tra không còn điện bằng bút thử điện cao áp (có bước thử bút trên nguồn mẫu trước và sau khi thử).
  4. Đặt tiếp địa di động (bắt buộc đúng thứ tự: **nối kẹp dây đất vào cọc tiếp địa trước, móc lên dây pha sau**; khi tháo làm ngược lại).
  5. Làm rào chắn an toàn và treo biển báo khu vực công tác.
- **Tiêu chí đánh giá:** đúng thứ tự toàn bộ bước; sai thứ tự đặt/tháo tiếp địa hoặc bỏ qua bước thử điện bị trừ điểm tối đa.

#### Bài 09: Xử lý sự cố lưới hạ áp - Đứt dây trung tính tổng (Lệch pha)
- **Đối tượng:** công nhân QLVH hạ áp, nhân viên kinh doanh/dịch vụ khách hàng.
- **Lõi kỹ thuật:** Lõi 2 (giải mạng nút số phức cho tải 3 pha không đối xứng).
- **Phạm vi / Ưu tiên:** Public, **mức Cao có điều kiện (GĐ1, nếu ưu tiên mảng QLVH)**.
- **Cơ sở tính toán:** với điện áp nguồn đối xứng $\dot{U}_A, \dot{U}_B, \dot{U}_C$ và tổng trở phụ tải 3 hộ dân $Z_A, Z_B, Z_C$, điện áp dịch điểm trung tính khi đứt dây trung tính tổng là:

<div>
$$\dot{U}_N = \frac{\frac{\dot{U}_A}{Z_A} + \frac{\dot{U}_B}{Z_B} + \frac{\dot{U}_C}{Z_C}}{\frac{1}{Z_A} + \frac{1}{Z_B} + \frac{1}{Z_C}}, \qquad \dot{U}_{A'} = \dot{U}_A - \dot{U}_N$$
</div>

- **Tương tác mô phỏng:**
  - Cho phép điều chỉnh công suất tiêu thụ từng hộ (ví dụ hộ A rất nhẹ, hộ B-C nặng).
  - Nút **"Làm đứt dây Trung tính tổng"** thể hiện ngay điện áp hộ tải nhẹ tăng vọt lên vùng **300V-360V** (tiệm cận **380V** nếu pha đó gần như không tải) và làm quá áp/hỏng thiết bị gia dụng; hộ tải nặng bị sụt áp đèn mờ.
  - Công tắc bật/tắt **tiếp địa lặp lại** và công cụ **cân pha** để học viên quan sát mức giảm lệch điện áp.

---

### Nhóm C: Thí nghiệm điện & Mạch Nhị thứ (Tủ điều khiển)

#### Bài 10: Đấu nối mạch điều khiển động cơ & Khởi động từ (Contactor)
- **Đối tượng:** thí nghiệm viên, công nhân bảo trì tự dùng trạm, học viên nghề điện công nghiệp.
- **Lõi kỹ thuật:** Lõi 3 (FSM + mô phỏng dòng cuộn hút, tiếp điểm NO/NC, rơ le nhiệt).
- **Phạm vi / Ưu tiên:** Public, mức **Mở rộng (GĐ3)**.
- **Các sơ đồ con:**
  1. Khởi động trực tiếp (DOL) có mạch tự giữ và bảo vệ quá tải.
  2. Đảo chiều quay động cơ 3 pha có **khóa liên động chéo** (bằng tiếp điểm NC và nút nhấn kép).
  3. Khởi động **Sao - Tam giác ($Y / \Delta$)** có rơ le thời gian (Timer) và khóa liên động giữa Contactor Sao và Tam giác (tránh ngắn mạch nguồn nếu đóng đồng thời).

#### Bài 11: Mạch chuyển nguồn tự động ATS (Lưới - Máy phát)
- **Đối tượng:** nhân viên vận hành tự dùng trạm, kỹ thuật viên điện công nghiệp/dân dụng.
- **Lõi kỹ thuật:** Lõi 3 (FSM có bộ đếm thời gian trễ và cờ khóa liên động).
- **Phạm vi / Ưu tiên:** Public, mức **Mở rộng (GĐ3)**.
- **Kịch bản mô phỏng:**
  - *Mất điện lưới:* ngắt contactor lưới → đếm trễ → khởi động máy phát → kiểm tra ổn định áp/tần số → đóng contactor máy phát.
  - *Có điện lưới trở lại:* đếm trễ xác nhận lưới ổn định → ngắt máy phát → đóng lại lưới → chạy làm mát máy phát rồi dừng.
  - *Lỗi liên động:* nếu thiếu khóa liên động điện/cơ khiến hai nguồn đóng đồng thời, cảnh báo nguy cơ **hòa ngược lên lưới điện** gây tai nạn cho công nhân sửa chữa.

---

### Nhóm D: An toàn điện & Dịch vụ Khách hàng

#### Bài 12: Nguyên lý Aptomat chống giật (RCBO/ELCB) và dây tiếp địa PE
- **Đối tượng:** công nhân mới, khách hàng sử dụng điện (tuyên truyền an toàn điện).
- **Lõi kỹ thuật:** Lõi 3 (FSM kết hợp mô hình dòng rò chạm vỏ $I_{\Delta}$).
- **Phạm vi / Ưu tiên:** Public, mức **Trung bình (GĐ2)**.
- **Hai kịch bản so sánh song song:**
  1. **Có dây nối đất PE đạt chuẩn + RCBO:** khi thiết bị (máy nước nóng / máy bơm) chạm vỏ, dòng rò chạy xuống đất làm $I_{\Delta} \ge 30\text{mA}$, RCBO cắt nguồn trong thời gian $< 30\text{ms}$, người chạm vào vỏ được bảo vệ.
  2. **Không có dây tiếp địa PE (hoặc dùng CB thường không chống giật):** vỏ thiết bị mang điện áp nguy hiểm, dòng rò đi qua cơ thể người xuống đất khi chạm phải, mô phỏng cảnh báo điện giật.

<!-- pagebreak -->

## 3. Lộ trình triển khai gọn nhẹ và cấu trúc thư mục đề xuất

### 3.1. Ba giai đoạn triển khai

| Giai đoạn | Phạm vi | Kết quả đầu ra |
| :--- | :--- | :--- |
| **Giai đoạn 1 (MVP - 2 đến 3 tuần)** | Tách cấu trúc đa module; hoàn thiện **Bài 01** (chạy offline); làm **Bài 05** (Biểu đồ Vector 3 pha) và **1 bài đại diện mảng phụ trách** (Bài 09 nếu QLVH, hoặc Bài 02 bản cơ bản trên môi trường nội bộ nếu Kinh doanh) | Bộ demo 3 bài đủ trình diễn khi bảo vệ sáng kiến |
| **Giai đoạn 2** | **Bài 03**, **Bài 04** (3 pha trực tiếp & gián tiếp qua TI), **Bài 06** (KTGSMBĐ 3 pha - nội bộ), **Bài 07** (PTT RMU 22kV), **Bài 12** (RCBO) | Phủ các bài cốt lõi cho thi Thợ giỏi và sát hạch nghề |
| **Giai đoạn 3** | **Bài 08** (5 biện pháp an toàn), **Bài 10** (Contactor $Y/\Delta$), **Bài 11** (ATS), bổ sung chấm điểm/xuất báo cáo trên LMS nội bộ | Hoàn chỉnh hệ sinh thái 12 bài mô phỏng |

### 3.2. Cấu trúc thư mục dự kiến (tái sử dụng mã nguồn)

```text
mo_phong_cong_to/
├── index.html                  # Trang chủ chọn bài mô phỏng (bản Public)
├── shared/                     # Thư viện dùng chung (CSS nội bộ, không phụ thuộc CDN)
│   ├── svg-wiring.js           # Vẽ dây cong/gấp khúc, highlight không giật animation
│   ├── canvas-zoom-pan.js      # Zoom, pan, pinch-to-zoom, toàn màn hình 100dvh
│   ├── audio-toast.js          # Web Audio API & thông báo toast nội bộ
│   └── solvers/                # 3 lõi tính toán: bfs.js, phasor.js, fsm.js
└── modules/
    ├── meter-1p/               # Bài 01 (chuyển từ index.html hiện tại)
    ├── phasor-trainer/         # Bài 05
    ├── neutral-break/          # Bài 09
    ├── meter-3p-direct/        # Bài 03
    ├── meter-3p-ti/            # Bài 04
    ├── ptt-rmu/                # Bài 07
    └── rcbo-pe/                # Bài 12
```
*(Các bài KTGSMBĐ **Bài 02** và **Bài 06** đặt tại kho riêng / máy chủ nội bộ của đơn vị.)*

---

## 4. Phiếu ghi nhận ý kiến chuyên viên đánh giá

| Nội dung đánh giá | Đạt | Cần chỉnh sửa | Ghi chú cụ thể của chuyên viên |
| :--- | :---: | :---: | :--- |
| 1. Tính đúng đắn của các kịch bản đo đếm (Bài 01-06) | ☐ | ☐ | |
| 2. Ký hiệu cực tính TI ($P_1-P_2 / S_1-S_2$) và quy ước màu pha A-B-C | ☐ | ☐ | |
| 3. Quy trình thao tác PTT và 5 biện pháp an toàn (Bài 07-08) | ☐ | ☐ | |
| 4. Phân tách phạm vi Public và Nội bộ (bảo mật KTGSMBĐ) | ☐ | ☐ | |
| 5. Thứ tự ưu tiên 3 bài MVP ở Giai đoạn 1 | ☐ | ☐ | |

**Đề xuất bài cần bổ sung hoặc lược bỏ:**

1. ................................................................................................................................................
2. ................................................................................................................................................
3. ................................................................................................................................................

**Chuyên viên đánh giá:** ............................................. &nbsp;&nbsp;&nbsp;&nbsp; **Ngày đánh giá:** ....../....../2026
