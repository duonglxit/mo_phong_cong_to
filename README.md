# Mô Phỏng Đào Tạo Điện (Virtual Lab)

Dự án xây dựng các bài mô phỏng tương tác chạy trực tiếp trên trình duyệt phục vụ đào tạo nghề điện.

Hiện tại dự án đã tách thành **trang chủ chọn bài (`index.html`)**, **thư viện lõi dùng chung (`shared/`)**, và **2 bài mô phỏng đang hoạt động**:
- **Bài 01 (`modules/meter-1p/`):** đấu nối công tơ điện tử 1 pha chuẩn **1-3 vào, 2-4 ra** (220V AC - 50Hz).
- **Bài 05 (`modules/phasor-trainer/`):** phòng tập đọc **Biểu đồ Vector 3 pha (Phasor Diagram)** trên nền lõi số phức thuần `shared/js/solvers/phasor.js`.

Các bài khác (công tơ 3 pha trực tiếp/gián tiếp, đứt dây trung tính, PTT, RCBO...) sẽ được bổ sung dần theo lộ trình.

## Cấu trúc thư mục
```text
mo_phong_cong_to/
├── index.html                            # Trang chủ chọn bài mô phỏng (Public)
├── shared/                               # CSS và lõi JS dùng chung
│   ├── css/base.css
│   └── js/
│       ├── audio-toast.js
│       ├── svg-wiring.js
│       ├── canvas-zoom-pan.js
│       └── solvers/
│           ├── bfs.js                    # Lõi 1: Phân tích đồ thị BFS
│           └── phasor.js                 # Lõi 2: Toán số phức / Phasor 3 pha
├── modules/
│   ├── meter-1p/index.html               # Bài 01: Đấu nối công tơ điện tử 1 pha
│   └── phasor-trainer/index.html         # Bài 05: Biểu đồ Vector 3 pha (Phasor)
├── docs/                                 # Tài liệu dự án & đề xuất (MD + PDF)
│   ├── MO_TA_DU_AN.md
│   ├── DE_XUAT_CONG_NGHE.md
│   ├── DE_XUAT_DANH_MUC_BAI_MO_PHONG.md
│   └── DE_XUAT_DANH_MUC_BAI_MO_PHONG.pdf
├── AGENTS.md                             # Quy ước phát triển dự án
└── README.md
```

## Tính năng Bài 01 (Công tơ 1 pha)
- **Đấu/tháo dây trực quan**: chạm 2 cực để nối dây Pha (`L` – đỏ) / Trung tính (`N` – xanh), hỗ trợ tháo từng sợi dây và hoàn tác.
- **Chẩn đoán mạch bằng đồ thị (BFS)**: phát hiện ngắn mạch (nhảy chọn lọc CB Tổng / CB sau công tơ), đấu ngược cực 1–2 (`REV`), đảo pha L/N, mất trung tính, đấu tắt công tơ, đấu tắt qua CB tải...
- **2 chế độ hiển thị**: Dòng điện (`I`, mạch kín) và Công suất (`P`, chiều truyền năng lượng).
- **2 chế độ học**: Hướng dẫn (7 bước có gợi ý màu dây & vòng sáng) và Tự thực hành.
- **Chế độ Mạch trong (X-Ray)** và **7 tình huống mẫu** cho giảng viên minh họa nhanh.
- Hỗ trợ máy tính và điện thoại (zoom/pan, chụm 2 ngón, toàn màn hình).

## Tính năng Bài 05 (Biểu đồ Vector 3 pha)
- **Lõi số phức thuần (`shared/js/solvers/phasor.js`)**: tính toán `U, I, φ, P, Q, S, cosφ` từng pha và tổng, nhận diện thứ tự pha (`Thuận A-B-C`, `Nghịch A-C-B`, thiếu/trùng pha) và sai số đo đếm so với tải cân bằng.
- **Quy ước màu pha TCVN/EVN**: Pha A (`Vàng`), Pha B (`Xanh lá`), Pha C (`Đỏ`), Trung tính N (`Xanh dương`).
- **2 gốc tham chiếu**: chuyển đổi giữa `Gốc nguồn` (`U_A` nguồn = 0°) và `Gốc U_A đo` (xoay theo cực `U_A` công tơ giống màn hình máy đo hiện trường).
- **2 chế độ học**: **Khám phá** (14 tình huống mẫu: đảo TI 1/2/3 pha, hoán đổi áp, chéo dòng, chéo vòng 120°, mất áp/dòng, ngược thứ tự pha, tải dung kháng + thanh trượt `φ` và bảng chỉnh tay từng pha) và **Kiểm tra nhanh** (10 câu, 30 giây/câu, ẩn chỉ số trước khi trả lời, highlight gợi ý sau khi trả lời).

## Sử dụng trực tuyến
Mở trang GitHub Pages của dự án để dùng thử trực tiếp trên trình duyệt (không cần cài đặt):
- **Trang chủ chọn bài:** https://duonglxit.github.io/mo_phong_cong_to/
- **Bài 01 (Công tơ 1 pha):** https://duonglxit.github.io/mo_phong_cong_to/modules/meter-1p/
- **Bài 05 (Biểu đồ Vector 3 pha):** https://duonglxit.github.io/mo_phong_cong_to/modules/phasor-trainer/

Xem tài liệu chi tiết tại [docs/MO_TA_DU_AN.md](docs/MO_TA_DU_AN.md) và [docs/DE_XUAT_DANH_MUC_BAI_MO_PHONG.pdf](docs/DE_XUAT_DANH_MUC_BAI_MO_PHONG.pdf).
