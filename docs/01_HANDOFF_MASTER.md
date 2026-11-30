# HANDOFF SPECIFICATION — DIGITAL SERVICE GUIDE & INLINE CMS (d.artphan)

## 0. QUY TẮC TUYỆT ĐỐI (STRICT MIGRATION RULES)
1. **Nguồn đối chiếu gốc (Single Source of Truth):** Mọi giao diện, khoảng cách, màu sắc, hiệu ứng chuyển động và luồng tương tác PHẢI bám sát 100% file `/docs/reference/Index.html` và `/docs/reference/Code.gs`.
2. **Cấm tự ý "làm đẹp lại" hoặc đổi cấu trúc UI:**
   - KHÔNG chuyển đổi hệ thống CSS sang Tailwind nếu việc đó làm thay đổi bất kỳ giá trị nào về màu sắc, border-radius, shadow, font-size, spacing, hover state hay animation.
   - BẮT BUỘC giữ nguyên toàn bộ CSS variables và class styling từ `Index.html` trong `src/app/globals.css` (hoặc tương đương).
3. **Khóa cứng tên trường dữ liệu:** Giữ nguyên 100% tên cột `snake_case` giống Google Sheets (chi tiết ở `02_SUPABASE_SCHEMA.sql`).
4. **Không lộ bí mật ở Client:** `ADMIN_PIN` và `SUPABASE_SERVICE_ROLE_KEY` chỉ được tồn tại ở Server (Next.js Route Handlers). Tuyệt đối không đưa vào `NEXT_PUBLIC_*`.

---

## 1. TECH STACK MỤC TIÊU
- **Framework:** Next.js (App Router, TypeScript).
- **Styling:** Port nguyên vẹn CSS từ `/docs/reference/Index.html` vào `globals.css`. Load Google Fonts: `Inter (400, 500, 600, 700)` và `Material Symbols Rounded (opsz,wght,FILL,GRAD@20,400,0,0)`.
- **Database:** Supabase (PostgreSQL) theo schema `02_SUPABASE_SCHEMA.sql`.
- **Email Notification (Optional, Fail-Safe):** Resend (`RESEND_API_KEY`). Nếu chưa cấu hình key, hệ thống vẫn lưu DB thành công và không văng lỗi (giống cơ chế `try/catch` của GAS).
- **Deploy:** Vercel.

---

## 2. BIẾN MÔI TRƯỜNG (`.env.local`)
```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ADMIN_PIN=1123
OWNER_EMAIL=d.artphan@gmail.com
RESEND_API_KEY=
```

---

## 3. DESIGN SYSTEM & TOKENS (KHÔNG ĐƯỢC THAY ĐỔI)
- **Palette:**
  - `--bg: #fafafa` | `--surface: #ffffff` | `--surface-muted: #f4f4f5`
  - `--text: #09090b` | `--text-secondary: #52525b` | `--text-muted: #71717a`
  - `--border: #e4e4e7` | `--border-strong: #d4d4d8`
  - Semantic: `--blue: #2563eb`, `--green: #16a34a`, `--amber: #d97706`, `--red: #dc2626`
- **Motion:** `--ease: cubic-bezier(0.22, 1, 0.36, 1)`.
- **Z-Index Hierarchy (Bắt buộc giữ đúng thứ tự xếp lớp):**
  - Sticky Nav: `30` (khi bật Edit Mode: `top: 41px`)
  - Edit Mode Banner: `45` (`top: 0`)
  - Drawer Backdrop: `50` | Package Detail Drawer: `60`
  - PIN Modal & Edit Modal: `80`
  - Contact Modal (5 kênh): `95` (phải mở đè được lên trên Package Detail Drawer mà không đóng Drawer)
  - Floating Chip Tooltip: `140`
  - Toast Container: `150`

---

## 4. ĐẶC TẢ TÍNH NĂNG & MICRO-INTERACTIONS (100% PARITY)

### 4.1. URL Parameters & Deep-link
- `?cat=<slug>`: Hỗ trợ đúng 8 slug:
  - `branding` -> `Branding & Visual Identity`
  - `social` -> `Social Media & Digital`
  - `ecommerce` -> `E-commerce Storefront`
  - `editorial` -> `Editorial & Presentation`
  - `event` -> `Event & Exhibition`
  - `uiux` -> `Website UI/UX`
  - `packaging` -> `Packaging & Print`
  - `3d` -> `3D & Motion Support`
- Hành vi khi có `?cat=`:
  - Tự động chọn đúng nhóm ở bộ lọc Tầng 1 (nếu khớp 1-1 với intent thì active intent đó, nếu không thì dùng trạng thái `exact_cat`).
  - Tự động tick sẵn nhóm đó trong `FORM_SELECTED_CATS` ở Form Brief.
- `?edit=1`: Tự động mở PIN Gate Modal để nhập mã PIN quản trị.

### 4.2. Bộ lọc 2 tầng (Client-side instant filter)
- **Tầng 1 (6 Intent Pills ngay dưới Hero):**
  1. `popular` (`Phổ biến nhất`): Chấm điểm ưu tiên gói có chữ `"Standard"` (+2) và thuộc `Branding & Visual Identity` hoặc `E-commerce Storefront` (+1); lấy tối đa 3 gói ưu tiên khác danh mục rồi mới lấp đầy đủ 3 gói.
  2. `branding` (`Làm mới thương hiệu`) -> `['Branding & Visual Identity']`
  3. `ecommerce` (`Gian hàng Shopee / Sàn`) -> `['E-commerce Storefront']`
  4. `social` (`Social & Digital`) -> `['Social Media & Digital']`
  5. `packaging` (`Bao bì & Sự kiện`) -> `['Packaging & Print', 'Event & Exhibition']`
  6. `other` (`Web UI/UX, Ấn phẩm & 3D`) -> `['Website UI/UX', 'Editorial & Presentation', '3D & Motion Support']`
  - Khi ở chế độ khách: tối đa 3 gói/view. Khi ở chế độ `?edit=1`: hiện đầy đủ để chỉnh sửa.
  - Layout tự co giãn: 3 gói -> 3 cột; 2 gói -> `cols-2` căn giữa (`max-width: 780px`); 1 gói -> `cols-1` + layout ngang `.horizontal`; 0 gói -> hiện khung `.cat-spotlight` liệt kê hạng mục lẻ của nhóm đó.
- **Tầng 2 (4 Chips điều hướng ngay dưới khu vực gói):**
  1. `addons` (`Cần làm lẻ 1–2 hạng mục`): Lọc `db_services` theo đúng nhóm Tầng 1 đang chọn (tối đa 6 dòng, fallback tất cả nếu rỗng).
  2. `budget` (`Cần mức đầu tư tối ưu hơn`): Dùng `extractMinPrice()` (nhận diện `"Từ X – Y triệu"`, `"X tr"`, số VND, còn `"Brief"/"Custom"` = `Infinity`) để lấy 2 gói khởi điểm thấp nhất + 3 hạng mục lẻ giá thấp nhất cùng nhóm.
  3. `hybrid` (`Cần gộp nhiều mảng`): Hiện callout Scope riêng + nút cuộn xuống Form Brief chọn nhiều hạng mục + nút mở Contact Modal.
  4. `all_cats` (`Xem toàn bộ 8 nhóm dịch vụ`): Bật/tắt lưới `catGrid` đầy đủ 8 danh mục (có thumbnail từ Showcase).

### 4.3. Package Detail Drawer
- Mở trượt từ phải sang (`width: 520px`, `max-width: 100vw`).
- Nội dung gồm đúng 5 phần: Phù hợp với ai -> Kết quả bàn giao (tách bằng `+` hoặc `. ` kèm icon theo từ khóa) -> Hộp xanh USP cam kết bàn giao full Export + Source + Working Files -> Lưới Quy trình 8 bước (`WORKFLOW_8`) -> Chính sách chỉnh sửa & Thanh toán 50/50.
- Nút CTA dưới chân Drawer (`Liên hệ tư vấn`) mở **Contact Modal đè lên Drawer** với ngữ cảnh `[Gói] <Tên gói>`, KHÔNG đóng Drawer và KHÔNG làm trượt vị trí cuộn trang.

### 4.4. Contact Modal 5 kênh + Nút Copy phụ
- Thứ tự hiển thị cố định (fallback bằng hằng số `DEFAULT_CONTACTS` nếu `db_settings` chưa có):
  1. **Telegram:** `[https://t.me/dartphan](https://t.me/dartphan)` | `@dartphan · Trao đổi nhanh, gửi file gốc`
  2. **Facebook / Messenger:** `[https://www.facebook.com/d.art.phan](https://www.facebook.com/d.art.phan)` | `[facebook.com/d.art.phan](https://facebook.com/d.art.phan)`
  3. **Instagram:** `[https://www.instagram.com/d.artphan](https://www.instagram.com/d.artphan)` | `@d.artphan`
  4. **Email:** `d.artphan@gmail.com` (`mailto:d.artphan@gmail.com`)
  5. **Zalo:** `[https://zalo.me/0966862673](https://zalo.me/0966862673)` | `0966.862.673 · Đạt Phan (d.artphan)`
- Mỗi hàng kênh gồm:
  - Vùng trái click được để mở link/email.
  - Vùng phải có **2 nút icon cạnh nhau**: bên trái là icon **`content_copy`** (chép đúng URL hoặc địa chỉ email thuần, không kèm `mailto:`), bên phải là icon **`open_in_new`** (hoặc **`mail`** cho Email).
- Khi có `CONTACT_CONTEXT`: hiện hộp `Tin nhắn mẫu` kèm nút `Chép tin nhắn`.
- Khi bấm phím `Escape`: đóng theo thứ tự ưu tiên từ lớp cao nhất xuống (Contact Modal -> Edit Modal -> Drawer) và chỉ gỡ `body.locked` khi TẤT CẢ modal/drawer đều đã đóng.

### 4.5. Form Brief (Cột trái sạch + Chips 2 tầng + Time-to-Time)
- **Cột trái:** KHÔNG chứa danh sách link liên hệ lặp lại, KHÔNG chứa link Behance/Portfolio. Chỉ hiển thị tiêu đề, mô tả ngắn và 3 bước hướng dẫn (`1 -> 2 -> 3`).
- **Chọn dịch vụ (Chips 2 tầng chọn nhiều):**
  - Tầng 1: Toàn bộ các danh mục; hiện badge số lượng (`cnt-dot`) các mục Tầng 2 đã chọn bên trong danh mục đó.
  - Tầng 2: Tự bung các gói (`[Gói]`) và hạng mục lẻ (`[Lẻ]`) thuộc các danh mục Tầng 1 đang mở. Cho phép chọn nhiều mục xuyên nhiều danh mục.
  - Mỗi chip Tầng 1 & Tầng 2 đều có nút **`(?)`**: Hover (desktop) hoặc Tap (mobile) sẽ bật `floatingTip` (`position: fixed`, tự canh lề không bị tràn màn hình, tự ẩn khi cuộn hoặc click ra ngoài) hiện Tên + Giá + Mô tả ngắn.
  - Thanh tóm tắt `Đã chọn (N)` có nút `×` bỏ từng mục + ô input phụ cho hạng mục ngoài danh sách.
- **Thời gian dự kiến (Time to Time + Quick Chips):**
  - 5 nút chọn nhanh: `3 ngày`, `1 tuần`, `2 tuần`, `1 tháng`, `Linh hoạt`. Bấm nút sẽ tự điền `Từ ngày` (hôm nay) và `Đến ngày` (`hôm nay + N ngày`), còn `Linh hoạt` sẽ xóa trắng 2 ô ngày.
  - Nếu khách tự chỉnh 2 ô `<input type="date">`, tự bỏ active ở Quick Chips và tính dòng tóm tắt `dd/mm/yyyy → dd/mm/yyyy (X ngày)`.
- **Luồng Submit Brief:**
  1. Bắt buộc đã chọn ít nhất 1 chip dịch vụ hoặc nhập ô dịch vụ khác.
  2. Gửi `POST /api/brief` -> lưu đồng thời vào `db_contacts`, `db_quotations` và `db_brief_logs`, trả về `lead_id` (`LEAD-YYYY-XXX`) và `message_template` (liệt kê CHÍNH XÁC tên khách, thương hiệu, toàn bộ hạng mục đã chọn, khoảng thời gian, ngân sách, ghi chú).
  3. Ẩn form, hiện hộp xanh xác nhận kèm nút `Chọn kênh gửi ngay` và `Gửi Brief khác`.
  4. **Tự động mở Contact Modal** chứa đúng `message_template` vừa tạo (`rawMessage: true`, ẩn dòng bridge điền form).

### 4.6. Inline CMS (`?edit=1`) & Toast Notification
- Xác thực PIN qua `POST /api/admin/verify-pin`. Khi thành công: hiện thanh đen `.edit-banner` ở đỉnh, bật `body.is-editing`, tự động mở `catGrid` và hiển thị nút thêm/sửa/xóa trên các thẻ.
- Toàn bộ CRUD gửi header `x-admin-pin` lên server kiểm tra trước khi dùng `SUPABASE_SERVICE_ROLE_KEY` ghi DB.
- **Toast Notification:** Phải có thanh progress bar đếm ngược (`requestAnimationFrame`), tự tạm dừng khi hover chuột (`mouseenter`/`mouseleave`) và có nút `×` tắt nhanh.

---

## 5. HỢP ĐỒNG API (NEXT.JS ROUTE HANDLERS)
| Endpoint | Method | Xác thực | Chức năng |
| :--- | :--- | :--- | :--- |
| `/api/bootstrap` | `GET` | Public | Trả về `{ settings, services, packages, showcases }` |
| `/api/brief` | `POST` | Public | Lưu vào `db_contacts`, `db_quotations`, `db_brief_logs`, gửi mail (nếu có key), trả về `{ success, lead_id, message_template }` |
| `/api/admin/verify-pin` | `POST` | PIN in body | Trả về `{ ok: boolean }` |
| `/api/admin/settings` | `POST` | Header `x-admin-pin` | Upsert nhiều cặp `setting_key / value` vào `db_settings` |
| `/api/admin/packages` | `POST` / `DELETE` | Header `x-admin-pin` | Tạo/cập nhật/xóa gói trong `db_packages` |
| `/api/admin/services` | `POST` / `DELETE` | Header `x-admin-pin` | Tạo/cập nhật/xóa hạng mục lẻ trong `db_services` |
| `/api/admin/showcases` | `POST` / `DELETE` | Header `x-admin-pin` | Tạo/cập nhật/xóa dự án trong `db_showcase` |

---

## 6. OPEN GRAPH & METADATA (LỢI THẾ KHI LÊN VERCEL)
Cấu hình `metadata` trong `layout.tsx` (Title, Description, OpenGraph) để khi gửi link qua Telegram/Facebook/Zalo hiển thị thẻ xem trước chuyên nghiệp cho thương hiệu **d.artphan**.