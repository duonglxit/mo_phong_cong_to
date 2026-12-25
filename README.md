# Mô Phỏng Đào Tạo Điện

Dự án xây dựng các bài mô phỏng tương tác chạy trực tiếp trên trình duyệt phục vụ đào tạo nghề điện.

Hiện tại dự án đang triển khai **bản demo đầu tiên: đấu nối công tơ điện tử 1 pha (220V AC - 50Hz)** theo sơ đồ chuẩn **1-3 vào, 2-4 ra**, kèm CB tổng và CB sau công tơ. Các bài mô phỏng khác (như công tơ 3 pha, TI/TU, RCBO...) sẽ được bổ sung dần trong các giai đoạn tiếp theo.

## Tính năng bản demo hiện tại (Công tơ 1 pha)
- **Đấu/tháo dây trực quan**: chạm 2 cực để nối dây Pha (`L` – đỏ) / Trung tính (`N` – xanh), hỗ trợ tháo từng sợi dây và hoàn tác.
- **Chẩn đoán mạch bằng đồ thị (BFS)**: phát hiện ngắn mạch (nhảy chọn lọc CB Tổng / CB sau công tơ), đấu ngược cực 1–2 (`REV`), đảo pha L/N, mất trung tính, đấu tắt công tơ, đấu tắt qua CB tải...
- **2 chế độ hiển thị**: Dòng điện (`I`, mạch kín) và Công suất (`P`, chiều truyền năng lượng).
- **2 chế độ học**: Hướng dẫn (7 bước có gợi ý màu dây & vòng sáng) và Tự thực hành.
- **Chế độ Mạch trong (X-Ray)** và **7 tình huống mẫu** cho giảng viên minh họa nhanh.
- Hỗ trợ máy tính và điện thoại (zoom/pan, chụm 2 ngón, toàn màn hình).

## Sử dụng trực tuyến
Mở trang GitHub Pages của dự án để dùng thử trực tiếp trên trình duyệt (không cần cài đặt):
**https://duonglxit.github.io/mo_phong_cong_to/**

Xem mô tả chi tiết dự án tại [MO_TA_DU_AN.md](MO_TA_DU_AN.md).
