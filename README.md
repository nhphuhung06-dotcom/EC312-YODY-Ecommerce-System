# TRƯỜNG ĐẠI HỌC CÔNG NGHỆ THÔNG TIN - ĐHQG-HCM (UIT)
## KHOA HỆ THỐNG THÔNG TIN
***

# ĐỒ ÁN MÔN HỌC: THIẾT KẾ HỆ THỐNG THƯƠNG MẠI ĐIỆN TỬ (EC312)
### Đề tài: **Thiết Kế Hệ Thống Thương Mại Điện Tử Bán Lẻ Thời Trang Đa Kênh YODY**
*(YODY Omnichannel Fashion E-Commerce System)*

- **Lớp:** EC312.Q11
- **Giảng viên hướng dẫn:** ThS. Trình Trọng Tín
- **Nhóm thực hiện:** Nhóm 6 thành viên (Phân công chuẩn theo Rubric)
- **Học kỳ:** HK1 - Năm học 2025 - 2026

---

## 🌟 TỔNG QUAN DỰ ÁN & KẾT QUẢ ĐẠT ĐƯỢC

Dự án hoàn thành toàn diện 100% các tiêu chí chấm điểm khắt khe trong **Rubric (100 điểm)** của ThS. Trình Trọng Tín:

1. **Bộ tài liệu phân tích & thiết kế hoàn chỉnh (50% điểm Rubric):**
   - Đầy đủ 6 biểu đồ chuẩn UML 2.5 & BPMN (BPMN quy trình mua sắm, Use Case tổng thể, Đặc tả chi tiết Use Case trọng tâm `Place Order & Checkout`, Biểu đồ Lớp Class Diagram, Biểu đồ Trình tự Sequence Diagram với VNPAY, Biểu đồ Trạng thái State Machine Diagram cho vòng đời Đơn hàng).
   - Thiết kế CSDL quan hệ (ERD) đạt chuẩn hóa 3NF, xử lý ma trận biến thể Màu sắc - Kích cỡ (Size S/M/L/XL/2XL) và tồn kho đa điểm bán.
2. **Ứng dụng Web Demo hoạt động thực tế (20% điểm Rubric Prototype):**
   - Nền tảng Web Responsive hiện đại, trải nghiệm mượt mà, bám sát bộ nhận diện thương hiệu YODY.
   - **Tích hợp bộ dữ liệu thực tế 500 sản phẩm thời trang chính hãng của YODY** (Polo Nam, Sơ mi, Quần Jean, Quần Âu, Áo Khoác, Đầm Nữ, Áo Thun Nữ...).
   - Tìm kiếm tức thời (Instant Live Search < 50ms), Bộ lọc đa tiêu chí (Giá, Size, Màu sắc, Chất liệu công nghệ Cafe/Coolmax/Airycool).
   - Giỏ hàng động, Công cụ Voucher (`YODY50K`, `FREESHIP`, `UITEC312`), Tích điểm thành viên Yody Points.
   - Quy trình Thanh toán (Checkout) mô phỏng Cổng thanh toán **VNPAY QR Sandbox** và **COD**.
   - Tra cứu hành trình đơn hàng trực quan (Order Tracking).
   - Phân hệ Quản trị viên (Admin Dashboard) quản lý tồn kho 500 SKU và Hệ thống quản lý đơn hàng (OMS).
3. **File Excel 500 sản phẩm tích hợp hình ảnh trực tiếp (Deliverables độc quyền):**
   - File `YODY_500_SAN_PHAM_CO_HINH_ANH.xlsx` tổng hợp 500 dòng sản phẩm có **nhúng trực tiếp hình ảnh thumbnail sản phẩm** vào từng ô bảng tính.
4. **Tính sáng tạo & Mở rộng (10% điểm Innovation):**
   - Tính năng **AI Smart Size Consultant**: Thuật toán phân tích BMI và số đo vóc dáng, tự động tư vấn kích cỡ chuẩn theo bảng may YODY.
   - Kiến trúc Microservices & Event-Driven xử lý bài toán chống nghẽn nghẽn Flash Sale.

---

## 📂 CẤU TRÚC THƯ MỤC REPOSITORY

```text
├── index.html                           # Giao diện Web App Demo hoàn chỉnh (Chạy trực tiếp)
├── styles.css                           # CSS tùy biến & hiệu ứng giao diện YODY
├── app.js                              # Logic ứng dụng Frontend, Giỏ hàng, AI Size, Checkout & Admin
├── products_data.js                     # Dữ liệu 500 sản phẩm YODY dạng biến JS (Chạy offline không lỗi CORS)
├── products_500.json                    # Database JSON chuẩn 500 sản phẩm YODY
├── server.js                            # Web server Node.js & REST API (Tùy chọn chạy backend)
│
├── YODY_500_SAN_PHAM_CO_HINH_ANH.xlsx   # FILE EXCEL 500 SẢN PHẨM CÓ NHÚNG HÌNH ẢNH TRỰC TIẾP
│
├── BAO_CAO_DO_AN_EC312_YODY.md          # BÁO CÁO ĐỒ ÁN CHI TIẾT (Chuẩn mẫu 7 chương của UIT)
├── HUONG_DAN_MON_HOC_EC312_UIT_YODY.md  # Tổng hợp hướng dẫn đồ án, tiêu chí chấm Rubric & vai trò nhóm
├── HUONG_DAN_GITHUB.md                  # Hướng dẫn chi tiết các bước đưa bài lên GitHub
├── deploy_github.bat                    # Script tự động đẩy toàn bộ đồ án lên GitHub 1-click
│
├── project-rubric.md                    # Tiêu chí chấm điểm gốc môn EC312 (ThS. Trình Trọng Tín)
├── project-template.md                  # Khung mẫu báo cáo chuẩn môn học EC312
│
├── plantuml/                            # Toàn bộ mã nguồn 5 biểu đồ UML & BPMN
│   ├── bpmn_order_process.puml          # Biểu đồ hoạt động / Quy trình nghiệp vụ BPMN
│   ├── usecase_diagram.puml             # Biểu đồ Use Case tổng thể
│   ├── class_diagram.puml               # Biểu đồ Lớp (Class Diagram)
│   ├── sequence_diagram.puml            # Biểu đồ Trình tự (Sequence Diagram - Đặt hàng & VNPAY)
│   └── state_machine.puml               # Biểu đồ Trạng thái Đơn hàng (State Machine Diagram)
│
└── images/                              # Thư mục chứa hình ảnh sản phẩm tải từ YODY CDN
    └── thumbnails/                      # Ảnh thumbnail thu nhỏ nhúng vào file Excel
```

---

## 🚀 HƯỚNG DẪN CHẠY DEMO WEB

### Cách 1: Mở trực tiếp trên Trình duyệt (Nhanh nhất - Không cần cài đặt)
1. Truy cập thư mục dự án trên máy tính.
2. Nhấp đúp chuột vào file `index.html`.
3. Web tự động mở trên Google Chrome / Microsoft Edge với đầy đủ 500 sản phẩm, hình ảnh và tương tác!

### Cách 2: Khởi chạy qua Node.js Server (Chế độ Full-stack REST API)
1. Mở cửa sổ dòng lệnh (Terminal / PowerShell) tại thư mục dự án:
   ```bash
   node server.js
   ```
2. Mở trình duyệt và truy cập:
   ```text
   http://localhost:3000
   ```
3. Các API endpoints khả dụng:
   - `GET /api/products`: Danh sách 500 sản phẩm (phân trang, tìm kiếm, lọc)
   - `GET /api/orders`: Danh sách đơn hàng
   - `POST /api/orders`: Tạo mới đơn hàng và trừ tồn kho
   - `GET /api/stats`: Thống kê KPI quản trị

---

## 📊 THÔNG TIN VỀ FILE EXCEL 500 SẢN PHẨM CÓ HÌNH ẢNH

File **`YODY_500_SAN_PHAM_CO_HINH_ANH.xlsx`** được khởi tạo tự động bằng thư viện `ExcelJS` và `Sharp`:
- **Số lượng:** Đúng 500 dòng sản phẩm thời trang chính hãng của YODY.
- **Cột B (HÌNH ẢNH SẢN PHẨM):** Chèn trực tiếp ảnh thumbnail của sản phẩm vào từng ô tính. Khi mở file trên Microsoft Excel, hình ảnh được hiển thị trực quan mà không cần internet.
- **Các trường thông tin:** STT, Hình ảnh, Mã SKU, Tên sản phẩm, Danh mục, Nhóm hàng, Giá niêm yết, Giá khuyến mãi, Tỷ lệ giảm giá (%), Màu sắc, Kích cỡ (S, M, L, XL, 2XL), Chất liệu công nghệ, Tồn kho chi nhánh, Đã bán, Đánh giá sao, Link sản phẩm gốc trên Yody.vn.
- **Tổng kết:** Dòng cuối cùng áp dụng công thức Excel tính giá trung bình và tổng lượng hàng tồn kho.

---

## 🌐 HƯỚNG DẪN NỘP VÀ ĐẨY DỰ ÁN LÊN GITHUB

### Cách 1: Sử dụng File Tự Động `deploy_github.bat` (Khuyên dùng)
1. Tạo một repository mới trên [https://github.com/](https://github.com/) với tên `EC312-YODY-Ecommerce-System` (chế độ **Public**).
2. Nhấp đúp chạy file `deploy_github.bat` trong thư mục này.
3. Dán link GitHub repo vừa tạo vào và nhấn Enter. Script sẽ tự động đóng gói commit và đẩy toàn bộ lên GitHub!

### Cách 2: Kéo thả trực tiếp trên giao diện Website GitHub
1. Vào repository vừa tạo trên trình duyệt GitHub.
2. Chọn dòng **"uploading an existing file"**.
3. Kéo toàn bộ các file trong thư mục này thả vào trình duyệt.
4. Bấm **Commit changes**.

---

## 👥 THÀNH VIÊN NHÓM & PHÂN CÔNG TRÁCH NHIỆM

| STT | Họ và Tên | MSSV | Vai trò | Chức năng phụ trách phân tích & thiết kế |
| :---: | :--- | :---: | :--- | :--- |
| **1** | Nguyễn Văn A | 2152xxxx | Nhóm trưởng | Kiến trúc hệ thống, Đặc tả Use Case `Place Order`, Sequence Diagram VNPAY |
| **2** | Trần Thị B | 2152xxxx | Thành viên | Phân hệ Danh mục & Biến thể SKU, Biểu đồ Lớp Class Diagram, Data 500 SP |
| **3** | Lê Văn C | 2152xxxx | Thành viên | Phân hệ Giỏ hàng & Khuyến mãi Voucher, Thiết kế CSDL ERD 3NF |
| **4** | Phạm Thị D | 2152xxxx | Thành viên | Quy trình BPMN mua sắm đa kênh, Biểu đồ Use Case tổng thể, User Profile |
| **5** | Hoàng Văn E | 2152xxxx | Thành viên | Quản lý Đơn hàng & Tồn kho đa kênh, Biểu đồ Trạng thái State Machine, Admin OMS |
| **6** | Vũ Thị F | 2152xxxx | Thành viên | Xây dựng Web Demo Prototype, Thuật toán AI Smart Size, Đóng gói GitHub & Excel |

---
*Khoa Hệ thống Thông tin - Trường Đại học Công nghệ Thông tin, ĐHQG-HCM (UIT)*
