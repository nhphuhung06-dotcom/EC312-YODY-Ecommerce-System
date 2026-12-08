# YODY Omnichannel Fashion — Design System Specification
*(Xây dựng theo phương pháp luận **UI/UX Pro Max v2.0** — `nextlevelbuilder/ui-ux-pro-max-skill`)*

---

## 1. Product & Style Reasoning (Suy luận kiến trúc giao diện)
- **Domain:** Fashion E-Commerce / Retail Omnichannel (`E-commerce` + `Wardrobe & Outfit Planner` rules).
- **Selected Style:** **Swiss Editorial Clean + Vibrant Block-based Showcase**
  - Nền trung tính sạch sẽ (`#FAFAFA` / `#FFFFFF`) để tôn vinh màu sắc thực tế của **500 sản phẩm thời trang YODY**.
  - Độ sâu phân lớp rõ ràng qua viền mảnh `1px solid #E2E8F0` và đổ bóng mềm (`shadow-sm` → `shadow-md` khi hover).
  - Hiệu ứng chuyển động có ngữ cảnh (`200ms cubic-bezier(0.16, 1, 0.3, 1)`), tôn trọng `prefers-reduced-motion`.
- **Anti-Patterns cần tránh (Theo quy chuẩn UI/UX Pro Max):**
  - Không dùng Emoji làm icon điều hướng hoặc trạng thái hệ thống → Dùng **SVG Vector Icons (Lucide)** thống nhất nét `stroke-width: 1.75`.
  - Không dùng `alert()` / `prompt()` của trình duyệt gây gián đoạn trải nghiệm → Dùng **Toast Notification** và **Inline Validation / Modal**.
  - Không tạo nút bấm nhỏ hơn `44×44px` trên các thao tác chạm chính (Touch Target Accessibility).
  - Không bỏ `focus-visible` ring → Toàn bộ interactive controls có ring lấy nét rõ ràng đạt chuẩn WCAG 2.1 AA.

---

## 2. Color Palette & Semantic Tokens (Đạt chuẩn tương phản WCAG 4.5:1+)

| Token | Hex | Vai trò (Semantic Role) | Độ tương phản (Contrast) |
| :--- | :--- | :--- | :--- |
| `--color-brand-navy` | `#0F2942` | Primary Surface / CTA chính / Header Text | > 12.5:1 trên nền trắng |
| `--color-brand-navy-hover` | `#1A3B5C` | Trạng thái Hover của nút Navy | > 10:1 trên nền trắng |
| `--color-brand-gold` | `#FCAF17` | Điểm nhấn thương hiệu YODY (Badges, Highlights) | Kết hợp chữ `#0F2942` (> 8.5:1) |
| `--color-brand-gold-dark` | `#B45309` | Chữ nhấn màu vàng trên nền sáng (Accessibility) | > 5.0:1 trên nền `#FFFBEB` |
| `--color-bg-canvas` | `#F8FAFC` | Nền trang tổng thể (Canvas) | — |
| `--color-bg-surface` | `#FFFFFF` | Nền thẻ sản phẩm, Drawer, Modal | — |
| `--color-text-primary` | `#0F172A` | Tiêu đề, nội dung chính | 17.4:1 trên nền trắng |
| `--color-text-secondary` | `#475569` | Mô tả phụ, nhãn danh mục | 7.5:1 trên nền trắng |
| `--color-danger` | `#DC2626` | Giá khuyến mãi, thông báo lỗi, cảnh báo hết hàng | 4.8:1 trên nền trắng |
| `--color-success` | `#059669` | Trạng thái Freeship, Đặt hàng thành công, Tồn kho tốt | 4.5:1 trên nền trắng |

---

## 3. Typography Scale (Cặp font Editorial + Clean UI)
- **Heading Font:** `Playfair Display` (Serif) hoặc `Plus Jakarta Sans` (Geometric Bold) cho tiêu đề chiến dịch Hero, tạo cảm giác thương hiệu thời trang cao cấp.
- **Body & UI Font:** `Plus Jakarta Sans` (Sans-serif) — hỗ trợ tiếng Việt đầy đủ, `tabular-nums` cho giá tiền và mã SKU để các con số thẳng hàng tuyệt đối.
- **Base Size:** `16px` (`1rem`), `line-height: 1.5` cho văn bản thân bài. Không dùng chữ quá nhỏ dưới `11px` cho thông tin quan trọng.

---

## 4. Layout, Spacing & Accessibility Checklist (Pre-Delivery)
- [x] **Accessibility (Priority 1):** Đầy đủ `aria-label`, `aria-expanded`, `role="dialog"`, `aria-modal="true"`, phím `Escape` đóng modal/drawer, `focus-visible` ring 2px.
- [x] **Touch & Interaction (Priority 2):** Các nút bấm chính, phân trang, nút chọn size, nút đóng modal đạt tối thiểu `44×44px` hoặc vùng chạm mở rộng (`min-h-[44px]`).
- [x] **Performance (Priority 3):** `loading="lazy"`, `aspect-[3/4]` cố định khung ảnh chống giật bố cục (**CLS < 0.1**).
- [x] **Forms & Feedback (Priority 8):** Nhãn hiển thị rõ ràng (`<label for="...">`), báo lỗi ngay bên dưới từng ô nhập liệu khi thanh toán/tra cứu, không dùng `alert()` mặc định của trình duyệt.
- [x] **Navigation (Priority 9):** Breadcrumb/Tabs rõ ràng, nút quay lại đầu trang, Drawer giỏ hàng và Modal có nút đóng nhất quán ở góc phải trên.
