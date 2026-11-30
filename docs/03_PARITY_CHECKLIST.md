# PARITY VERIFICATION CHECKLIST (BẮT BUỘC ĐẠT 25/25)

## A. Giao diện & Hệ thống thị giác
- [ ] 1. Màu sắc, font Inter, Material Symbols Rounded (opsz=20, wght=400) khớp 100% `docs/reference/Index.html`.
- [ ] 2. Pricing Cards thẳng hàng tuyệt đối, có vạch trên `3px` khi hover/featured, nút CTA đổi màu và mũi tên trượt `translateX(4px)`.
- [ ] 3. Khi nhóm có 1 gói tự chuyển layout ngang (`.horizontal`), 2 gói tự căn giữa (`cols-2`), 0 gói hiện `.cat-spotlight`.
- [ ] 4. Cột trái của Form Brief KHÔNG có danh sách link liên hệ lặp lại và KHÔNG có Behance/Portfolio.
- [ ] 5. Responsive Mobile (<= 640px): không vỡ lưới, không tràn ngang, thanh Date Range xếp dọc gọn gàng.

## B. Deep-link & Bộ lọc 2 tầng
- [ ] 6. Mở trang chủ mặc định chọn `Phổ biến nhất` và hiện đúng 3 gói đại diện (không có màn hình trống).
- [ ] 7. Mở `/?cat=branding`, `/?cat=ecommerce`,... chọn đúng nhóm ở Tầng 1 và tick sẵn nhóm đó ở Form Brief.
- [ ] 8. Bấm `Cần làm lẻ 1–2 hạng mục` lọc đúng `db_services` theo nhóm Tầng 1 đang chọn.
- [ ] 9. Bấm `Cần mức đầu tư tối ưu hơn` parse được giá dạng `"Từ 3 – 5 triệu"` và sắp xếp từ thấp lên cao.
- [ ] 10. Bấm `Cần gộp nhiều mảng` hiện hộp Scope riêng với 2 nút hành động (xuống Form Brief / mở Contact Modal).
- [ ] 11. Bấm `Xem toàn bộ 8 nhóm dịch vụ` bật/tắt lưới `catGrid` mượt mà.

## C. Contact Modal (5 kênh) & Layering
- [ ] 12. Mở Contact Modal không làm trang bị cuộn khỏi vị trí đang đứng.
- [ ] 13. Hiển thị đủ 5 kênh đúng thứ tự: Telegram -> Facebook/Messenger -> Instagram -> Email -> Zalo với đủ 4 link mặc định + Email.
- [ ] 14. Mỗi kênh có nút Copy nằm NGAY BÊN TRÁI icon mở tab/mail; bấm Copy sao chép đúng URL/email thuần và hiện Toast.
- [ ] 15. Mở Drawer -> bấm `Liên hệ tư vấn` -> Contact Modal mở đè lên trên Drawer (`z-index: 95`); bấm `Escape` chỉ đóng Contact Modal, giữ nguyên Drawer và trạng thái khóa cuộn.

## D. Form Brief 2 tầng & Time-to-Time
- [ ] 16. Chọn chip Tầng 1 bung ra chip Tầng 2 (`[Gói]` + `[Lẻ]`), cho phép chọn nhiều mục xuyên nhiều danh mục.
- [ ] 17. Badge số lượng (`cnt-dot`) trên chip Tầng 1 cập nhật đúng số mục đang chọn trong danh mục đó.
- [ ] 18. Hover (desktop) hoặc Tap (mobile) vào nút `(?)` trên MỌI chip đều hiện `floatingTip` đúng thông tin (tên, giá, mô tả) và không bị cắt/tràn mép màn hình.
- [ ] 19. Bấm Quick Chips (`3 ngày`, `1 tuần`, `2 tuần`, `1 tháng`) tự điền `Từ ngày -> Đến ngày`; bấm `Linh hoạt` xóa ngày; chỉnh tay ô ngày tự bỏ active Quick Chips và cập nhật dòng tóm tắt.
- [ ] 20. Không cho submit nếu chưa chọn ít nhất 1 dịch vụ (hiện Toast warning).
- [ ] 21. Submit thành công: lưu đủ 3 bảng (`db_contacts`, `db_quotations`, `db_brief_logs`), tự động mở Contact Modal với `message_template` khớp 100% các hạng mục & thời gian khách vừa chọn.

## E. Inline CMS (`?edit=1`) & Toast
- [ ] 22. Truy cập `/?edit=1` bật PIN Modal; nhập sai PIN báo lỗi Toast, nhập đúng `1123` mở Edit Banner và mở lưới 8 nhóm + nút sửa/xóa.
- [ ] 23. Không lộ `ADMIN_PIN` hay `SUPABASE_SERVICE_ROLE_KEY` trong mã nguồn phía Client.
- [ ] 24. Thêm/sửa/xóa Settings (5 kênh), Gói, Hạng mục lẻ, Showcase đồng bộ thẳng xuống Supabase và reload trang vẫn còn dữ liệu.
- [ ] 25. Toast Notification có thanh tiến trình đếm ngược, tự tạm dừng khi rê chuột vào, chạy tiếp khi rời chuột và đóng ngay khi bấm `×`.