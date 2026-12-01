import type {
  DbPackage,
  DbService,
  DbShowcase,
  DeliverableItem,
  FaqItem,
  PreproductionAddonsData,
  PreproductionColumn,
  WorkflowStepItem,
} from './types';

export const DEFAULT_CTA_LABEL = 'Chi tiết & Quy trình';

export type IconCategoryId = 'all' | 'brand' | 'ecommerce' | 'visual' | 'ops';

export interface IconCatalogEntry {
  name: string;
  category: Exclude<IconCategoryId, 'all'>;
  label: string;
  keywords: string;
}

export const ICON_CATEGORIES: Array<{ id: IconCategoryId; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'brand', label: 'Thương hiệu' },
  { id: 'ecommerce', label: 'TMĐT & Sale' },
  { id: 'visual', label: 'Đồ họa & UI' },
  { id: 'ops', label: 'Vận hành' },
];

export const DESIGN_ICON_CATALOG: IconCatalogEntry[] = [
  // ==================== THƯƠNG HIỆU & CHIẾN LƯỢC ====================
  { name: 'draw', category: 'brand', label: 'Thiết kế Logo', keywords: 'logo draw vet ve phac thao bieu tuong' },
  { name: 'stylus_note', category: 'brand', label: 'Phác thảo nét vẽ', keywords: 'stylus but ve logo concept phac thao' },
  { name: 'gesture', category: 'brand', label: 'Nét vẽ & Vector', keywords: 'gesture duong net vector logo' },
  { name: 'design_services', category: 'brand', label: 'Giải pháp thiết kế', keywords: 'design services dung cu thiet ke logo' },
  { name: 'architecture', category: 'brand', label: 'Grid & Tỉ lệ Logo', keywords: 'architecture luoi grid ti le chuan hoa bien the' },
  { name: 'straighten', category: 'brand', label: 'Quy chuẩn kích thước', keywords: 'straighten thuoc kich thuoc quy chuan' },
  { name: 'pentagon', category: 'brand', label: 'Biểu tượng hình khối', keywords: 'pentagon icon hinh khoi bieu tuong' },
  { name: 'hexagon', category: 'brand', label: 'Cấu trúc hình học', keywords: 'hexagon hinh hoc modular logo' },
  { name: 'interests', category: 'brand', label: 'Họa tiết & Icon System', keywords: 'interests hoa tiet graphic elements icon pattern' },
  { name: 'shapes', category: 'brand', label: 'Hệ hình khối nhận diện', keywords: 'shapes pattern graphic elements do hoa' },
  { name: 'polyline', category: 'brand', label: 'Hệ đường nét vector', keywords: 'polyline vector node ket noi' },
  { name: 'palette', category: 'brand', label: 'Hệ thống màu sắc', keywords: 'palette bang mau sac color system' },
  { name: 'color_lens', category: 'brand', label: 'Bảng màu mở rộng', keywords: 'color lens mau sac phoi mau brand' },
  { name: 'gradient', category: 'brand', label: 'Dải chuyển màu', keywords: 'gradient chuyen sac do hoa' },
  { name: 'contrast', category: 'brand', label: 'Tương phản thị giác', keywords: 'contrast tuong phan thi giac' },
  { name: 'format_color_fill', category: 'brand', label: 'Phủ màu & Tông hiệu', keywords: 'format color fill to mau dong bo tong thuong hieu' },
  { name: 'font_download', category: 'brand', label: 'Hệ thống Typography', keywords: 'font typography phong chu kieu chu' },
  { name: 'text_fields', category: 'brand', label: 'Quy chuẩn chữ viết', keywords: 'text fields chu tieu de noi dung' },
  { name: 'match_case', category: 'brand', label: 'Cặp font & Thứ bậc chữ', keywords: 'match case font hierarchy typography' },
  { name: 'spellcheck', category: 'brand', label: 'Chuẩn hóa câu chữ', keywords: 'spellcheck bien tap noi dung chu' },
  { name: 'auto_awesome', category: 'brand', label: 'Key Visual & Định hướng', keywords: 'auto awesome key visual kv concept sang tao' },
  { name: 'mood', category: 'brand', label: 'Moodboard & Cảm xúc', keywords: 'mood moodboard cam xuc art direction' },
  { name: 'collections', category: 'brand', label: 'Moodboard & Art Direction', keywords: 'collections moodboard art direction huong thi giac' },
  { name: 'collections_bookmark', category: 'brand', label: 'Bộ sưu tập nhận diện', keywords: 'collections bookmark luu tru bo suu tap' },
  { name: 'pattern', category: 'brand', label: 'Pattern thương hiệu', keywords: 'pattern hoa tiet nhan dien nen' },
  { name: 'texture', category: 'brand', label: 'Chất liệu & Bề mặt', keywords: 'texture chat lieu be mat in an' },
  { name: 'style', category: 'brand', label: 'Phong cách thị giác', keywords: 'style phong cach thi giac concept' },
  { name: 'strategy', category: 'brand', label: 'Chiến lược thương hiệu', keywords: 'strategy chien luoc dinh huong audit' },
  { name: 'target', category: 'brand', label: 'Định vị mục tiêu', keywords: 'target dinh vi doi thu thi truong muc tieu' },
  { name: 'query_stats', category: 'brand', label: 'Nghiên cứu thị trường', keywords: 'query stats nghien cuu thi truong doi thu phan tich' },
  { name: 'analytics', category: 'brand', label: 'Brand Audit & Phân tích', keywords: 'analytics brand audit du lieu phan tich' },
  { name: 'manage_search', category: 'brand', label: 'Audit & Soi đối thủ', keywords: 'manage search brand audit kiem tra doi thu' },
  { name: 'explore', category: 'brand', label: 'Định hướng tiếp cận', keywords: 'explore huong tiep can thi giac kham pha' },
  { name: 'compass_calibration', category: 'brand', label: 'Cân chỉnh định vị', keywords: 'compass dinh vi thuong hieu' },
  { name: 'psychology', category: 'brand', label: 'Insight & Tâm lý', keywords: 'psychology insight tam ly khach hang chien luoc' },
  { name: 'lightbulb', category: 'brand', label: 'Ý tưởng & Concept', keywords: 'lightbulb y tuong sang tao concept' },
  { name: 'crisis_alert', category: 'brand', label: 'Điểm nghẽn & Bài toán', keywords: 'crisis alert bai toan noi dau van de' },
  { name: 'flag', category: 'brand', label: 'Cột mốc định vị', keywords: 'flag cot moc thuong hieu' },
  { name: 'crown', category: 'brand', label: 'Định vị cao cấp', keywords: 'crown cao cap flagship premium thuong hieu' },
  { name: 'diamond', category: 'brand', label: 'Giá trị cốt lõi', keywords: 'diamond gia tri cot loi ecosystem' },
  { name: 'award_star', category: 'brand', label: 'Dấu ấn thương hiệu', keywords: 'award star dau an noi bat' },
  { name: 'menu_book', category: 'brand', label: 'Brand Guideline', keywords: 'menu book guideline mini brandbook quy chuan' },
  { name: 'auto_stories', category: 'brand', label: 'Master Brandbook', keywords: 'auto stories master brandbook chuyen sau tai lieu' },
  { name: 'book_2', category: 'brand', label: 'Cẩm nang nội bộ', keywords: 'book cam nang doi ngu noi bo guideline' },
  { name: 'library_books', category: 'brand', label: 'Hệ tài liệu chuẩn', keywords: 'library books ho so tai lieu an pham' },
  { name: 'badge', category: 'brand', label: 'Thẻ & Ấn phẩm VP', keywords: 'badge stationery namecard the nhan vien' },
  { name: 'id_card', category: 'brand', label: 'Bộ Stationery / Namecard', keywords: 'id card danh thiep stationery an pham' },
  { name: 'card_membership', category: 'brand', label: 'Thẻ thành viên / Voucher', keywords: 'card membership voucher the tich diem' },
  { name: 'event', category: 'brand', label: 'Ấn phẩm Sự kiện', keywords: 'event su kien ra mat booth' },
  { name: 'festival', category: 'brand', label: 'POSM & Triển lãm', keywords: 'festival posm su kien khong gian trien lam' },
  { name: 'store', category: 'brand', label: 'Không gian & Điểm bán', keywords: 'store khong gian cua hang posm offline' },
  { name: 'location_city', category: 'brand', label: 'Hệ sinh thái điểm chạm', keywords: 'location city he sinh thai da diem cham doanh nghiep' },
  { name: 'signpost', category: 'brand', label: 'Bảng chỉ dẫn & Không gian', keywords: 'signpost bien bang chi dan khong gian' },

  // ==================== TMĐT, CHUYỂN ĐỔI & CAMPAIGN ====================
  { name: 'storefront', category: 'ecommerce', label: 'Trang chủ gian hàng', keywords: 'storefront decor trang chu gian hang shopee lazada tiktok' },
  { name: 'local_mall', category: 'ecommerce', label: 'Chuẩn Mall / Sàn TMĐT', keywords: 'local mall gian hang chinh hang shopee mall launch' },
  { name: 'shopping_bag', category: 'ecommerce', label: 'Sản phẩm chủ lực', keywords: 'shopping bag san pham chu luc ban chay' },
  { name: 'shopping_cart', category: 'ecommerce', label: 'Tối ưu giỏ hàng & Mua', keywords: 'shopping cart mua hang chuyen doi don hang' },
  { name: 'shoppingmode', category: 'ecommerce', label: 'Trải nghiệm mua sắm', keywords: 'shoppingmode mua sam ecom san' },
  { name: 'inventory_2', category: 'ecommerce', label: 'Bao bì & Hệ SKU', keywords: 'inventory bao bi packaging sku hop san pham' },
  { name: 'package_2', category: 'ecommerce', label: 'Đóng gói & Sản phẩm', keywords: 'package dong goi bao bi san pham' },
  { name: 'box', category: 'ecommerce', label: 'Hộp & Dieline bao bì', keywords: 'box hop giay dieline bao bi' },
  { name: 'ads_click', category: 'ecommerce', label: 'Tối ưu tỷ lệ Click (CTR)', keywords: 'ads click ctr ty le bam anh bia quang cao' },
  { name: 'conversion_path', category: 'ecommerce', label: 'Luồng tâm lý chuyển đổi', keywords: 'conversion path chuyen doi ke chuyen tam ly noi dau giai phap' },
  { name: 'trending_up', category: 'ecommerce', label: 'Tăng tỷ lệ chuyển đổi', keywords: 'trending up tang truong chuyen doi doanh so' },
  { name: 'touch_app', category: 'ecommerce', label: 'Tương tác Mobile & Bấm xem', keywords: 'touch app bam vao xem mobile tuong tac' },
  { name: 'smartphone', category: 'ecommerce', label: 'Bố cục Mobile-first', keywords: 'smartphone mobile first dien thoai gian hang' },
  { name: 'ad_units', category: 'ecommerce', label: 'Ảnh bìa & Hiển thị Mobile', keywords: 'ad units anh bia mobile thumbnail' },
  { name: 'insights', category: 'ecommerce', label: 'Phân tích điểm bán USP', keywords: 'insights usp phan tich diem ban thuyet phuc' },
  { name: 'psychology_alt', category: 'ecommerce', label: 'Thuyết phục khách mua', keywords: 'psychology alt thuyet phuc tam ly khach mua' },
  { name: 'compare', category: 'ecommerce', label: 'So sánh Trước / Sau', keywords: 'compare so sanh truoc sau chinh anh' },
  { name: 'compare_arrows', category: 'ecommerce', label: 'Đối chiếu tính năng', keywords: 'compare arrows doi chieu thong so' },
  { name: 'price_check', category: 'ecommerce', label: 'Chốt giá & Chuyển đổi', keywords: 'price check gia tri chot don' },
  { name: 'payments', category: 'ecommerce', label: 'Thanh toán & Doanh thu', keywords: 'payments thanh toan tao ra tien coc' },
  { name: 'monetization_on', category: 'ecommerce', label: 'Hạng mục tạo ra tiền', keywords: 'monetization tao ra tien doanh thu dau tu' },
  { name: 'local_fire_department', category: 'ecommerce', label: 'Flash Sale / Sản phẩm Hot', keywords: 'local fire flash sale hot best seller ban chay' },
  { name: 'bolt', category: 'ecommerce', label: 'Mega Sale / Bứt tốc', keywords: 'bolt mega sale double day toc do flash' },
  { name: 'flash_on', category: 'ecommerce', label: 'Khuyến mãi chớp nhoáng', keywords: 'flash on khuyen mai giam gia double day' },
  { name: 'campaign', category: 'ecommerce', label: 'Chiến dịch Mega Sale', keywords: 'campaign chien dich mega sale social truyen thong' },
  { name: 'celebration', category: 'ecommerce', label: 'Double Day / Ra mắt mới', keywords: 'celebration double day 11.11 12.12 ra mat' },
  { name: 'new_releases', category: 'ecommerce', label: 'Ra mắt sản phẩm mới', keywords: 'new releases launch re skin moi' },
  { name: 'sell', category: 'ecommerce', label: 'Tem giá & Tag sàn', keywords: 'sell tag tem gia nhan khuyen mai' },
  { name: 'local_offer', category: 'ecommerce', label: 'Badge ưu đãi / Deal', keywords: 'local offer uu dai deal voucher badge' },
  { name: 'percent', category: 'ecommerce', label: 'Ưu đãi giảm giá %', keywords: 'percent giam gia phan tram net vat' },
  { name: 'redeem', category: 'ecommerce', label: 'Tặng kèm / Bonus', keywords: 'redeem tang kem qua tang bonus' },
  { name: 'featured_seasonal_and_gifts', category: 'ecommerce', label: 'Combo quà tặng / Mùa vụ', keywords: 'featured seasonal gifts combo mua vu tang kem' },
  { name: 'loyalty', category: 'ecommerce', label: 'Giữ chân & Khách hàng', keywords: 'loyalty khach quen than thiet' },
  { name: 'qr_code_2', category: 'ecommerce', label: 'Tem QR / Truy xuất', keywords: 'qr code tem nhan truy xuat' },
  { name: 'aspect_ratio', category: 'ecommerce', label: 'Resize đa kích thước sàn', keywords: 'aspect ratio resize kich thuoc san thu 2 adapt' },
  { name: 'swap_horiz', category: 'ecommerce', label: 'Chuyển đổi sang sàn thứ 2', keywords: 'swap horiz chuyen doi da san lazada tiktok shopee' },
  { name: 'fit_screen', category: 'ecommerce', label: 'Khung hiển thị chuẩn sàn', keywords: 'fit screen khung chuan hien thi' },

  // ==================== ĐỒ HỌA, ẢNH, TEMPLATE, UI & 3D ====================
  { name: 'photo_camera', category: 'visual', label: 'Art Direction ảnh chụp', keywords: 'photo camera art direction anh chup studio' },
  { name: 'photo_filter', category: 'visual', label: 'Chỉnh màu & Retouch ảnh', keywords: 'photo filter chinh mau retouch anh' },
  { name: 'auto_fix_high', category: 'visual', label: 'Cắt ghép & Dựng bối cảnh AI', keywords: 'auto fix high cat ghep ai retouch' },
  { name: 'content_cut', category: 'visual', label: 'Tách nền & Cắt ghép', keywords: 'content cut tach nen cat ghep anh' },
  { name: 'center_focus_strong', category: 'visual', label: 'Bố cục trọng tâm sản phẩm', keywords: 'center focus strong bo cuc trung tam' },
  { name: 'frame_inspect', category: 'visual', label: 'Soi chi tiết khung hình', keywords: 'frame inspect kiem tra khung hinh' },
  { name: 'visibility', category: 'visual', label: 'Nổi bật thị giác', keywords: 'visibility thu hut anh nhin khong chim' },
  { name: 'hdr_strong', category: 'visual', label: 'Ánh sáng & Độ nét', keywords: 'hdr strong anh sang do net' },
  { name: 'exposure', category: 'visual', label: 'Cân sáng & Tương phản', keywords: 'exposure can sang anh san pham' },
  { name: 'vignette', category: 'visual', label: 'Hậu cảnh & Bối cảnh', keywords: 'vignette boi canh nen anh' },
  { name: 'crop', category: 'visual', label: 'Cắt khung & Tỉ lệ', keywords: 'crop cat khung ti le' },
  { name: 'photo_size_select_large', category: 'visual', label: 'Ảnh bìa / Hero Banner', keywords: 'photo size anh bia hero banner' },
  { name: 'photo_library', category: 'visual', label: 'Bộ ảnh sản phẩm PDP', keywords: 'photo library bo anh pdp chi tiet san pham' },
  { name: 'burst_mode', category: 'visual', label: 'Chuỗi 06–08 ảnh kể chuyện', keywords: 'burst mode chuoi anh ke chuyen pdp' },
  { name: 'view_carousel', category: 'visual', label: 'Banner & Khung trượt', keywords: 'view carousel banner khung anh slide' },
  { name: 'view_agenda', category: 'visual', label: 'Cấu trúc luồng nội dung', keywords: 'view agenda luong noi dung section' },
  { name: 'splitscreen', category: 'visual', label: 'Bố cục chia module', keywords: 'splitscreen chia bo cuc so sanh' },
  { name: 'table_chart', category: 'visual', label: 'Bảng thông số & So sánh', keywords: 'table chart bang thong so cam ket' },
  { name: 'bar_chart', category: 'visual', label: 'Biểu đồ & Số liệu', keywords: 'bar chart bieu do chung minh' },
  { name: 'list_alt', category: 'visual', label: 'Danh sách thông tin chuẩn', keywords: 'list alt thong tin chi tiet' },
  { name: 'dashboard_customize', category: 'visual', label: 'Master Template (Figma/PSD/Canva)', keywords: 'dashboard customize master template figma psd canva tu nhan ban' },
  { name: 'auto_awesome_mosaic', category: 'visual', label: 'Module Decor Gian hàng', keywords: 'mosaic module decor gian hang' },
  { name: 'view_quilt', category: 'visual', label: 'Layout System đồng bộ', keywords: 'view quilt layout system bo cuc he thong' },
  { name: 'grid_view', category: 'visual', label: 'Hệ lưới Layout', keywords: 'grid view luoi bo cuc template' },
  { name: 'grid_on', category: 'visual', label: 'Lưới căn chỉnh chuẩn', keywords: 'grid on can chinh pixel' },
  { name: 'dashboard', category: 'visual', label: 'Module danh mục & chính sách', keywords: 'dashboard module danh muc chinh sach' },
  { name: 'space_dashboard', category: 'visual', label: 'Phân bổ bố cục trang', keywords: 'space dashboard layout trang chu' },
  { name: 'view_module', category: 'visual', label: 'Bộ module tái sử dụng', keywords: 'view module tai su dung' },
  { name: 'view_compact', category: 'visual', label: 'Template gọn nhẹ', keywords: 'view compact template de thay anh' },
  { name: 'copy_all', category: 'visual', label: 'Nhân bản nhanh cho Team', keywords: 'copy all nhan ban template tu thay' },
  { name: 'dynamic_feed', category: 'visual', label: 'Hệ thống post đồng bộ', keywords: 'dynamic feed social post template' },
  { name: 'layers', category: 'visual', label: 'File tách lớp & Ứng dụng', keywords: 'layers an pham ung dung psd figma tach lop' },
  { name: 'devices', category: 'visual', label: 'Đa nền tảng & Kích thước', keywords: 'devices desktop mobile da kich thuoc' },
  { name: 'laptop_mac', category: 'visual', label: 'Giao diện Web / Desktop', keywords: 'laptop mac website ui ux desktop' },
  { name: 'web', category: 'visual', label: 'Landing Page / Web UI', keywords: 'web landing page giao dien' },
  { name: 'wysiwyg', category: 'visual', label: 'Trang đích & Dàn trang', keywords: 'wysiwyg dan trang giao dien' },
  { name: 'branding_watermark', category: 'visual', label: 'Khung nhận diện trên ảnh', keywords: 'branding watermark khung anh thuong hieu' },
  { name: 'transform', category: 'visual', label: 'Chuyển đổi định dạng', keywords: 'transform bien the resize' },
  { name: 'open_in_full', category: 'visual', label: 'Xuất file khổ lớn', keywords: 'open in full kho lon posm in an' },
  { name: 'print', category: 'visual', label: 'Chuẩn xuất file in ấn', keywords: 'print in an cmyk die line' },
  { name: 'view_in_ar', category: 'visual', label: 'Mockup 3D thực tế', keywords: 'view in ar mockup 3d thuc te truc quan' },
  { name: 'deployed_code', category: 'visual', label: 'Đóng gói hệ thống 3D', keywords: 'deployed code 3d dong goi he thong' },
  { name: 'movie', category: 'visual', label: 'Video & Motion Graphic', keywords: 'movie video motion chuyen dong' },
  { name: 'animation', category: 'visual', label: 'Hiệu ứng chuyển động', keywords: 'animation motion logo chuyen dong' },
  { name: 'play_circle', category: 'visual', label: 'Video sản phẩm ngắn', keywords: 'play circle video ngan tmdt' },
  { name: 'folder_zip', category: 'visual', label: 'Bàn giao full Source Files', keywords: 'folder zip source working file goc export' },
  { name: 'cloud_download', category: 'visual', label: 'Tải & Bàn giao tài nguyên', keywords: 'cloud download ban giao link tai' },
  { name: 'token', category: 'visual', label: 'Design Token & Quy chuẩn', keywords: 'token design system quy chuan' },

  // ==================== VẬN HÀNH, TIẾN ĐỘ & CAM KẾT ====================
  { name: 'schedule', category: 'ops', label: 'Thời gian làm việc', keywords: 'schedule thoi gian ngay lam viec tuan tien do' },
  { name: 'timer', category: 'ops', label: 'Triển khai nhanh gọn', keywords: 'timer toc do nhanh chong deadline' },
  { name: 'hourglass_top', category: 'ops', label: 'Thời lượng theo giai đoạn', keywords: 'hourglass thoi luong giai doan' },
  { name: 'calendar_month', category: 'ops', label: 'Lịch trình hàng tháng', keywords: 'calendar month retainer hang thang' },
  { name: 'date_range', category: 'ops', label: 'Mốc thời gian bàn giao', keywords: 'date range lich ban giao' },
  { name: 'tune', category: 'ops', label: 'Số vòng tinh chỉnh', keywords: 'tune vong tinh chinh sua revision' },
  { name: 'sync', category: 'ops', label: 'Phối hợp & Đồng bộ', keywords: 'sync phoi hop dong bo trao doi' },
  { name: 'autorenew', category: 'ops', label: 'Cải thiện & Tối ưu vòng lặp', keywords: 'autorenew cap nhat tinh chinh' },
  { name: 'published_with_changes', category: 'ops', label: 'Chốt định hướng từng bước', keywords: 'published changes chot dinh huong duyet' },
  { name: 'edit_note', category: 'ops', label: 'Biên tập & Chỉnh sửa', keywords: 'edit note bien tap chinh sua ghi chu' },
  { name: 'fact_check', category: 'ops', label: 'Nghiệm thu & Kiểm duyệt', keywords: 'fact check nghiem thu chot bai' },
  { name: 'checklist', category: 'ops', label: 'Danh mục bàn giao chuẩn', keywords: 'checklist danh muc chuan hang muc' },
  { name: 'rule', category: 'ops', label: 'Khóa phạm vi (Scope)', keywords: 'rule khoa pham vi gioi han scope' },
  { name: 'assignment_turned_in', category: 'ops', label: 'Hoàn thiện & Duyệt mẫu', keywords: 'assignment turned in hoan thien duyet ban giao' },
  { name: 'verified', category: 'ops', label: 'Chuẩn chất lượng', keywords: 'verified chuan chat luong bai ban' },
  { name: 'verified_user', category: 'ops', label: 'Cam kết minh bạch', keywords: 'verified user cam ket uy tin bao ve' },
  { name: 'gpp_good', category: 'ops', label: 'Đảm bảo chất lượng', keywords: 'gpp good bao dam chat luong' },
  { name: 'shield', category: 'ops', label: 'Bảo hành & Cam kết', keywords: 'shield bao hanh cam ket quyen loi' },
  { name: 'handshake', category: 'ops', label: 'Hợp tác & Đồng hành', keywords: 'handshake hop tac dong hanh' },
  { name: 'thumb_up', category: 'ops', label: 'Tin cậy & Hài lòng', keywords: 'thumb up hai long tin cay' },
  { name: 'workspace_premium', category: 'ops', label: 'Tiêu chuẩn Mid–Senior', keywords: 'workspace premium senior chat luong cao' },
  { name: 'rocket_launch', category: 'ops', label: 'Ra mắt nhanh', keywords: 'rocket launch ra mat nhanh khoi tao' },
  { name: 'groups', category: 'ops', label: 'Bàn giao cho team nội bộ', keywords: 'groups team noi bo doi ngu' },
  { name: 'group_work', category: 'ops', label: 'Phối hợp nhóm vận hành', keywords: 'group work phoi hop nhom' },
  { name: 'hub', category: 'ops', label: 'Kết nối đa điểm chạm', keywords: 'hub ket noi he thong' },
  { name: 'schema', category: 'ops', label: 'Quy trình 8 bước bài bản', keywords: 'schema quy trinh he thong' },
  { name: 'support_agent', category: 'ops', label: 'Hỗ trợ & Tư vấn', keywords: 'support agent ho tro tu van' },
  { name: 'description', category: 'ops', label: 'Hồ sơ & Mô tả phạm vi', keywords: 'description tai lieu mo ta' },
  { name: 'receipt_long', category: 'ops', label: 'Báo giá & Thanh toán NET', keywords: 'receipt long bao gia hoa don net' },
  { name: 'star', category: 'ops', label: 'Hạng mục nổi bật', keywords: 'star noi bat de xuat' },
  { name: 'language', category: 'ops', label: 'Đa kênh / Trực tuyến', keywords: 'language online web da kenh' },
];

export const DESIGN_ICONS_PRESET: string[] = DESIGN_ICON_CATALOG.map((item) => item.name);

export const SLUG_MAP: Record<string, string> = {
  branding: 'Branding & Visual Identity',
  social: 'Social Media & Digital',
  ecommerce: 'E-commerce Storefront',
  editorial: 'Editorial & Presentation',
  event: 'Event & Exhibition',
  uiux: 'Website UI/UX',
  packaging: 'Packaging & Print',
  '3d': '3D & Motion Support',
};

export function slugify(text: string): string {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getCategorySlug(categoryName: string): string {
  const found = Object.entries(SLUG_MAP).find(([, val]) => val === categoryName);
  return found ? found[0] : '';
}

export function parseMultiCatSlugs(catQuery: string): string[] {
  const raw = String(catQuery || '').trim();
  if (!raw) return [];
  const cats: string[] = [];
  raw.split(',').forEach((part) => {
    const slug = part.trim().toLowerCase();
    const mapped = SLUG_MAP[slug];
    if (mapped && !cats.includes(mapped)) {
      cats.push(mapped);
    }
  });
  return cats;
}

export function getPackageSlug(p: Pick<DbPackage, 'package_id' | 'package_name' | 'slug'>): string {
  const explicit = String(p.slug || '').trim();
  if (explicit) return explicit;
  return slugify(p.package_name) || p.package_id.toLowerCase();
}

export function getShowcaseSlug(s: Pick<DbShowcase, 'showcase_id' | 'title' | 'slug'>): string {
  const explicit = String(s.slug || '').trim();
  if (explicit) return explicit;
  return slugify(s.title) || s.showcase_id.toLowerCase();
}

export interface IntentItem {
  id: string;
  label: string;
  icon: string;
  cats: string[] | null;
}

export const INTENTS: IntentItem[] = [
  {
    id: 'popular',
    label: 'Phổ biến nhất',
    icon: 'auto_awesome',
    cats: null,
  },
  {
    id: 'branding',
    label: 'Thương hiệu',
    icon: 'draw',
    cats: ['Branding & Visual Identity'],
  },
  {
    id: 'ecommerce',
    label: 'Shopee / Sàn TMĐT',
    icon: 'storefront',
    cats: ['E-commerce Storefront'],
  },
  {
    id: 'social',
    label: 'Social & Digital',
    icon: 'campaign',
    cats: ['Social Media & Digital'],
  },
  {
    id: 'packaging',
    label: 'Bao bì & Sự kiện',
    icon: 'inventory_2',
    cats: ['Packaging & Print', 'Event & Exhibition'],
  },
  {
    id: 'other',
    label: 'Web, Ấn phẩm & 3D',
    icon: 'deployed_code',
    cats: ['Website UI/UX', 'Editorial & Presentation', '3D & Motion Support'],
  },
];

export interface BriefNeedChip {
  id: string;
  label: string;
  category: string;
}

export const BRIEF_NEED_CHIPS: BriefNeedChip[] = [
  { id: 'logo', label: 'Logo / Nhận diện', category: 'Branding & Visual Identity' },
  { id: 'ecommerce', label: 'Gian hàng Shopee / Sàn', category: 'E-commerce Storefront' },
  { id: 'social', label: 'Social / Key Visual', category: 'Social Media & Digital' },
  { id: 'packaging', label: 'Bao bì / In ấn', category: 'Packaging & Print' },
  { id: 'event', label: 'Sự kiện / Triển lãm', category: 'Event & Exhibition' },
  { id: 'uiux', label: 'Website UI/UX', category: 'Website UI/UX' },
  { id: '3d', label: '3D & Motion', category: '3D & Motion Support' },
  {
    id: 'combo',
    label: 'Hạng mục lẻ / Combo nhiều mảng',
    category: 'Hạng mục lẻ / Combo nhiều mảng',
  },
];

export function resolveBriefChipLabelForCategory(categoryName: string): string {
  const direct = BRIEF_NEED_CHIPS.find((c) => c.category === categoryName);
  if (direct) return direct.label;
  if (categoryName === 'Editorial & Presentation') {
    return 'Hạng mục lẻ / Combo nhiều mảng';
  }
  return '';
}

export const CORE_DISCIPLINES = [
  {
    title: 'Branding & Visual Identity',
    desc: 'Logo System, bảng màu, Typography, Brand Guideline và bộ ứng dụng thương hiệu.',
    slug: 'branding',
  },
  {
    title: 'E-commerce Storefront',
    desc: 'Trang trí gian hàng Shopee Mall / Lazada / TikTok Shop và khung ảnh SKU tăng chuyển đổi.',
    slug: 'ecommerce',
  },
  {
    title: 'Social Media & Key Visual',
    desc: 'Key Visual chiến dịch ra mắt sản phẩm, template truyền thông và banner đa kích thước.',
    slug: 'social',
  },
  {
    title: 'Packaging & Print',
    desc: 'Thiết kế bao bì hộp giấy, nhãn tem, dieline chuẩn nhà in và mockup 3D trình bày.',
    slug: 'packaging',
  },
  {
    title: 'Event & Exhibition',
    desc: 'Nhận diện không gian sự kiện, sân khấu, booth triển lãm và bộ POSM đón khách.',
    slug: 'event',
  },
  {
    title: 'Website UI/UX & 3D/Motion',
    desc: 'Giao diện Landing Page chuẩn Figma, ấn phẩm hồ sơ năng lực, dựng 3D sản phẩm & Motion ngắn.',
    slug: 'uiux',
  },
];

export const DEFAULT_CONTACTS = {
  telegram_url: 'https://t.me/dartphan',
  telegram_text: '@dartphan · Trao đổi nhanh, gửi file gốc',
  facebook_url: 'https://www.facebook.com/d.art.phan',
  facebook_text: 'facebook.com/d.art.phan',
  instagram_url: 'https://www.instagram.com/d.artphan',
  instagram_text: '@d.artphan',
  email: 'd.artphan@gmail.com',
  zalo_url: 'https://zalo.me/0966862673',
  zalo_text: '0966.862.673 · Đạt Phan (d.artphan)',
};

export const LEGACY_HERO_TITLE = 'Hồ Sơ Dịch Vụ & Khung Đầu Tư';
export const LEGACY_HERO_SUBTITLE =
  'Tổng hợp các gói giải pháp thiết kế, quy trình làm việc tiêu chuẩn và mức đầu tư tham khảo giúp thương hiệu của bạn dễ dàng lựa chọn phương án phù hợp.';

export const DEFAULT_HERO_TITLE = 'd.artphan — Thiết kế & Định hướng Thị giác';
export const DEFAULT_HERO_SUBTITLE =
  'Giải pháp nhận diện thương hiệu, gian hàng TMĐT và ấn phẩm đồng bộ.';

export const DEFAULT_FOOTER_TEXT =
  '© 2026 d.artphan (Đạt Phan) · Senior Graphic Designer · Đơn giá tham khảo là chi phí thực nhận (NET).';

export const DEFAULT_CAT_THUMB =
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80';

export const FALLBACK_RANGES: Record<string, string> = {
  'PKG-01': 'Từ 10 – 15 triệu',
  'PKG-02': 'Từ 15 – 25 triệu',
  'PKG-03': 'Báo giá theo Brief',
  'PKG-04': 'Từ 7.5 – 10 triệu / tháng',
  'PKG-05': 'Từ 6 – 10 triệu',
  'PKG-06': 'Từ 10 – 15 triệu',
  'PKG-07': 'Từ 3 – 5 triệu',
};

export const WORKFLOW_8 = [
  'Tiếp nhận & Phân tích Brief',
  'Nghiên cứu & Insight',
  'Khám phá ý tưởng',
  'Định hướng thị giác',
  'Phát triển bản thảo',
  'Tinh chỉnh & Duyệt mẫu',
  'Ứng dụng đa điểm chạm',
  'Hoàn thiện & Bàn giao Source',
];

export const DEFAULT_DRAWER_USP_TITLE = 'Cam kết bàn giao File';
export const DEFAULT_DRAWER_USP_BODY =
  'Bàn giao trọn bộ File sử dụng (Export) & File thiết kế gốc (Source Files) không thu thêm phí. Tài nguyên bản quyền bên thứ ba (nếu có yêu cầu riêng) tính theo giấy phép nhà cung cấp.';

export const DEFAULT_DRAWER_WORKFLOW_STEPS: WorkflowStepItem[] = [
  { id: 'wf_1', title: 'Tiếp nhận & Phân tích Brief', desc: 'Làm rõ mục tiêu, tệp khách hàng và phạm vi đầu ra.' },
  { id: 'wf_2', title: 'Nghiên cứu & Insight', desc: 'Rà soát bối cảnh ngành hàng và điểm khác biệt cốt lõi.' },
  { id: 'wf_3', title: 'Khám phá ý tưởng', desc: 'Phác thảo hướng tiếp cận và cấu trúc thị giác chủ đạo.' },
  { id: 'wf_4', title: 'Định hướng thị giác', desc: 'Trình bày Concept mẫu để thống nhất phong cách trước khi dàn rộng.' },
  { id: 'wf_5', title: 'Phát triển bản thảo', desc: 'Triển khai đầy đủ các hạng mục theo đúng Scope đã chốt.' },
  { id: 'wf_6', title: 'Tinh chỉnh & Duyệt mẫu', desc: 'Rà soát chi tiết và hoàn thiện theo số vòng chỉnh sửa thỏa thuận.' },
  { id: 'wf_7', title: 'Ứng dụng đa điểm chạm', desc: 'Đồng bộ hệ thống lên các kích thước, định dạng sử dụng thực tế.' },
  { id: 'wf_8', title: 'Hoàn thiện & Bàn giao Source', desc: 'Đóng gói trọn bộ file sử dụng (Export) và file gốc (Source Files).' },
];

export const DEFAULT_DRAWER_POLICY =
  '• Chỉnh sửa theo giai đoạn: Concept (1 vòng), Sketch (1–2 vòng), Hoàn thiện & Ứng dụng (0–1 vòng).\n• Thanh toán: 50% Deposit trước khi triển khai, 50% Final Payment trước khi bàn giao file gốc.';

export const DEFAULT_SCOPE_BAR_TITLE = 'Cần thiết kế lẻ hoặc gộp nhiều mảng theo Scope riêng?';
export const DEFAULT_SCOPE_BAR_DESC = 'Tùy biến linh hoạt theo ngân sách và lộ trình ra mắt thực tế.';
export const DEFAULT_SCOPE_BAR_BTN_ADDONS = 'Xem bảng giá lẻ';
export const DEFAULT_SCOPE_BAR_BTN_BRIEF = 'Nhận báo giá Scope riêng';

export const DEFAULT_PREPRODUCTION_ADDONS: PreproductionAddonsData = {
  title: 'Hỗ trợ chuẩn hóa đầu vào (Ảnh sản phẩm & Nội dung)',
  subtitle:
    'Chỉ tính khi phát sinh — không thu thêm phí nếu thương hiệu đã có sẵn ảnh sạch & nội dung đã duyệt.',
  columns: [
    {
      id: 'col_image',
      icon: 'photo_filter',
      title: 'Chuẩn hóa Hình ảnh',
      items: [
        {
          id: 'pp_img_1',
          name: 'Xử lý ảnh cơ bản (Basic Prep)',
          price: '50.000 – 100.000 đ / ảnh',
          description:
            'Tách nền sạch, cân sáng/màu đồng đều, xóa chữ hoặc chi tiết thừa nhẹ trên ảnh có sẵn.',
        },
        {
          id: 'pp_img_2',
          name: 'Retouch & Dựng bối cảnh AI',
          price: '150.000 – 300.000 đ / ảnh',
          description:
            'Chỉnh lỗi bề mặt, tạo bối cảnh/ánh sáng mới bằng AI hoặc ghép mockup đồng bộ tông thương hiệu.',
        },
      ],
    },
    {
      id: 'col_content',
      icon: 'edit_note',
      title: 'Chuẩn hóa Nội dung',
      items: [
        {
          id: 'pp_cnt_1',
          name: 'Biên tập & cấu trúc nội dung',
          price: '100.000 – 200.000 đ / bài',
          description:
            'Từ ý thô của khách, trao đổi làm rõ, rút gọn tiêu đề và chia bố cục chữ dễ đọc cho thiết kế.',
        },
        {
          id: 'pp_cnt_2',
          name: 'Sáng tạo ý tưởng & Viết mới',
          price: '300.000 – 500.000 đ / bài',
          description:
            'Đề xuất góc tiếp cận (angle), viết trọn vẹn tiêu đề và nội dung chính cho bài đăng/banner.',
        },
      ],
    },
  ],
  footerNote:
    'Lưu ý: Xử lý ảnh/AI giúp tối ưu khoảng 70–80% thẩm mỹ so với ảnh gốc với chi phí tiết kiệm hơn chụp studio; chất lượng phụ thuộc độ nét ảnh gốc. Khách hàng chịu trách nhiệm bản quyền đối với hình ảnh đầu vào tự cung cấp.',
};

export function parsePreproductionAddons(rawJson?: string): PreproductionAddonsData {
  const raw = String(rawJson || '').trim();
  if (raw.startsWith('{')) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const obj = parsed as Partial<PreproductionAddonsData>;
        const cols: PreproductionColumn[] = Array.isArray(obj.columns)
          ? obj.columns.map((c, cIdx) => ({
              id: String(c?.id || `col_${cIdx + 1}`),
              icon: String(c?.icon || (cIdx === 0 ? 'photo_filter' : 'edit_note')),
              title: String(c?.title ?? ''),
              items: Array.isArray(c?.items)
                ? c.items.map((it, iIdx) => ({
                    id: String(it?.id || `pp_${cIdx}_${iIdx + 1}`),
                    name: String(it?.name ?? ''),
                    price: String(it?.price ?? ''),
                    description: String(it?.description ?? ''),
                  }))
                : [],
            }))
          : DEFAULT_PREPRODUCTION_ADDONS.columns;

        return {
          title: String(obj.title ?? DEFAULT_PREPRODUCTION_ADDONS.title),
          subtitle: String(obj.subtitle ?? DEFAULT_PREPRODUCTION_ADDONS.subtitle),
          columns: cols.length ? cols : DEFAULT_PREPRODUCTION_ADDONS.columns,
          footerNote: String(obj.footerNote ?? DEFAULT_PREPRODUCTION_ADDONS.footerNote),
        };
      }
    } catch {
      // Fallback below
    }
  }
  return DEFAULT_PREPRODUCTION_ADDONS;
}

export const DEFAULT_PRICING_FAQ: FaqItem[] = [
  {
    id: 'faq_1',
    question: 'Thời gian thực hiện dự kiến tính như thế nào?',
    answer:
      'Tính từ lúc nhận cọc 50% và đủ thông tin Brief; thời gian chờ phản hồi từ khách không tính vào tiến độ thiết kế.',
  },
  {
    id: 'faq_2',
    question: 'Chính sách chỉnh sửa (Revision) áp dụng ra sao?',
    answer:
      'Mỗi gói đều ghi rõ số vòng chỉnh sửa trong phạm vi đã duyệt; thay đổi hướng ý tưởng sau khi chốt hoặc thêm hạng mục sẽ báo giá bổ sung.',
  },
  {
    id: 'faq_3',
    question: 'Bàn giao File gốc (Source Files) gồm những gì?',
    answer:
      'Gồm đầy đủ file sử dụng Export và file thiết kế gốc Source Files .AI/.PSD/.FIG sau khi hoàn tất thanh toán 100%.',
  },
  {
    id: 'faq_4',
    question: 'Bản quyền Font chữ và hình ảnh Stock thì sao?',
    answer:
      'Các gói tiêu chuẩn ưu tiên sử dụng font miễn phí bản quyền thương mại; trường hợp thương hiệu yêu cầu font/stock trả phí sẽ tính theo chi phí bản quyền của nhà cung cấp.',
  },
  {
    id: 'faq_5',
    question: 'Đơn giá niêm yết đã bao gồm thuế VAT chưa?',
    answer:
      'Đơn giá niêm yết là giá NET, chưa bao gồm VAT và thuế TNCN nếu phát sinh. Nhu cầu chứng từ/hóa đơn sẽ được trao đổi cụ thể trong báo giá.',
  },
  {
    id: 'faq_6',
    question: 'Điều khoản thanh toán và trường hợp tạm dừng dự án?',
    answer:
      'Đặt cọc 50% trước khi triển khai, 50% trước khi bàn giao file gốc; trường hợp dừng dự án giữa chừng sẽ nghiệm thu theo khối lượng công việc đã hoàn thành.',
  },
];

export function parseWorkflowSteps(rawJson?: string): WorkflowStepItem[] {
  const raw = String(rawJson || '').trim();
  if (raw.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const items: WorkflowStepItem[] = [];
        parsed.forEach((entry, idx) => {
          if (entry && typeof entry === 'object' && 'title' in entry) {
            const obj = entry as { id?: unknown; title?: unknown; desc?: unknown };
            items.push({
              id: String(obj.id || `wf_${idx + 1}`),
              title: String(obj.title ?? ''),
              desc: String(obj.desc ?? ''),
            });
          }
        });
        if (items.length) return items;
      }
    } catch {
      // Fallback below
    }
  }
  return DEFAULT_DRAWER_WORKFLOW_STEPS;
}

export function parsePricingFaq(rawJson?: string): FaqItem[] {
  const raw = String(rawJson || '').trim();
  if (raw.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const items: FaqItem[] = [];
        parsed.forEach((entry, idx) => {
          if (entry && typeof entry === 'object' && 'question' in entry) {
            const obj = entry as { id?: unknown; question?: unknown; answer?: unknown };
            items.push({
              id: String(obj.id || `faq_${idx + 1}`),
              question: String(obj.question ?? ''),
              answer: String(obj.answer ?? ''),
            });
          }
        });
        return items;
      }
    } catch {
      // Fallback below
    }
  }
  return DEFAULT_PRICING_FAQ;
}

export function fmtVnd(n: number): string {
  return (Number(n) || 0).toLocaleString('vi-VN') + ' ₫';
}

export function getPkgDisplayPrice(p: Pick<DbPackage, 'package_id' | 'base_price_vnd'>): string {
  const raw = String(p.base_price_vnd || '').trim();
  if (!raw || raw.toUpperCase() === 'NEED INPUT') {
    return FALLBACK_RANGES[p.package_id] || 'Liên hệ tư vấn';
  }
  if (raw.toUpperCase() === 'CUSTOM') return 'Báo giá theo Brief';
  return /^\d+$/.test(raw.replace(/[.,\s]/g, ''))
    ? fmtVnd(Number(raw.replace(/[^0-9]/g, '')))
    : raw;
}

export function getServiceNumericRate(s: Pick<DbService, 'my_rate_vnd' | 'ref_price_vnd'>): number {
  return Number(String(s.my_rate_vnd || s.ref_price_vnd || '').replace(/[^0-9]/g, '')) || 0;
}

export function getServiceDisplayPrice(
  s: Pick<DbService, 'my_rate_vnd' | 'ref_price_vnd' | 'unit'>
): string {
  const p = getServiceNumericRate(s);
  const unit = s.unit ? ` / ${s.unit}` : '';
  return p > 0 ? `Từ ${fmtVnd(p)}${unit}` : `Theo Brief${unit}`;
}

export function extractMinPrice(priceStr: string): number {
  const s = String(priceStr || '').toLowerCase().trim();
  if (!s || s.includes('brief') || s.includes('custom') || s.includes('liên hệ')) return Infinity;
  const m = s.match(/(\d+(?:[.,]\d+)?)/);
  if (!m) return Infinity;
  if (s.includes('triệu') || s.includes('tr')) {
    return parseFloat(m[1].replace(',', '.')) * 1000000;
  }
  const digits = Number(s.replace(/[^0-9]/g, ''));
  return digits > 0 ? digits : Infinity;
}

export function pickIcon(text: string): string {
  const t = text.toLowerCase();
  if (t.includes('moodboard') || t.includes('art direction')) return 'collections';
  if (t.includes('brand audit') || t.includes('nghiên cứu thị trường')) return 'query_stats';
  if (t.includes('chiến lược') || t.includes('định vị') || t.includes('audit')) return 'strategy';
  if (t.includes('usp') || t.includes('tâm lý') || t.includes('thuyết phục')) return 'insights';
  if (t.includes('tỷ lệ click') || t.includes('ctr')) return 'ads_click';
  if (t.includes('chuyển đổi') || t.includes('nỗi đau')) return 'conversion_path';
  if (t.includes('logo')) return 'draw';
  if (t.includes('màu') || t.includes('color')) return 'palette';
  if (t.includes('typography') || t.includes('phông chữ') || t.includes('font')) return 'font_download';
  if (t.includes('họa tiết') || t.includes('pattern') || t.includes('icon')) return 'interests';
  if (t.includes('guideline') || t.includes('brandbook')) return 'menu_book';
  if (t.includes('source') || t.includes('file gốc') || t.includes('working file')) return 'folder_zip';
  if (t.includes('mockup') || t.includes('3d')) return 'view_in_ar';
  if (t.includes('chỉnh màu') || t.includes('cắt ghép') || t.includes('retouch')) return 'photo_filter';
  if (t.includes('template') || t.includes('figma') || t.includes('psd') || t.includes('canva')) return 'dashboard_customize';
  if (t.includes('mega sale') || t.includes('flash sale') || t.includes('double day')) return 'bolt';
  if (t.includes('resize') || t.includes('sàn thứ') || t.includes('đa kích thước')) return 'aspect_ratio';
  if (t.includes('decor') || t.includes('gian hàng') || t.includes('storefront') || t.includes('mall')) return 'storefront';
  if (t.includes('pdp') || t.includes('ảnh chi tiết') || t.includes('ảnh bìa')) return 'photo_library';
  if (t.includes('ứng dụng') || t.includes('stationery') || t.includes('posm') || t.includes('ấn phẩm')) return 'layers';
  if (t.includes('bao bì') || t.includes('packaging') || t.includes('sku')) return 'inventory_2';
  if (t.includes('key visual') || t.includes('kv') || t.includes('graphic')) return 'auto_awesome';
  if (t.includes('post') || t.includes('tháng')) return 'calendar_month';
  if (t.includes('banner') || t.includes('khung') || t.includes('adapt')) return 'view_carousel';
  if (t.includes('vòng tinh chỉnh') || t.includes('vòng chỉnh sửa') || t.includes('tinh chỉnh') || t.includes('revision')) return 'tune';
  if (t.includes('ngày làm việc') || t.includes('tuần làm việc') || t.includes('tiến độ')) return 'schedule';
  if (t.includes('out of scope') || t.includes('giới hạn') || t.includes('phức tạp')) return 'rule';
  if (t.includes('cam kết') || t.includes('bảo hành')) return 'verified_user';
  return 'widgets';
}

export function splitFeatures(text: string): string[] {
  if (!text) return [];
  return String(text)
    .split(/\s*\+\s*|\.\s+|\r?\n/)
    .map((s) => s.replace(/\.$/, '').trim())
    .filter(Boolean);
}

export function parseDeliverables(scopeRules: string): DeliverableItem[] {
  const raw = String(scopeRules || '').trim();
  if (!raw) return [];

  if (raw.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const items: DeliverableItem[] = [];
        for (let idx = 0; idx < parsed.length; idx++) {
          const entry = parsed[idx];
          if (entry && typeof entry === 'object' && 'text' in entry) {
            const record = entry as { id?: unknown; icon?: unknown; text?: unknown };
            const text = String(record.text ?? '');
            const icon = String(record.icon ?? '').trim() || pickIcon(text);
            const id = String(record.id ?? '').trim() || `del_${idx + 1}`;
            items.push({ id, icon, text });
          }
        }
        return items;
      }
    } catch {
      // Fallback to legacy string parser below
    }
  }

  return splitFeatures(raw).map((text, idx) => ({
    id: `del_${idx + 1}`,
    icon: pickIcon(text),
    text,
  }));
}

export function serializeDeliverables(items: DeliverableItem[]): string {
  const normalized = items
    .map((it, idx) => ({
      id: String(it.id || '').trim() || `del_${idx + 1}`,
      icon: String(it.icon || '').trim() || pickIcon(it.text || ''),
      text: String(it.text ?? ''),
    }))
    .filter((it) => it.text.trim().length > 0);
  return JSON.stringify(normalized);
}

export function getPkgCtaLabel(p: Pick<DbPackage, 'cta_label'>): string {
  return String(p.cta_label || '').trim() || DEFAULT_CTA_LABEL;
}

export function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatVnDate(iso: string): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

export function buildBriefMessage(
  leadId: string,
  data: {
    client_name?: string;
    brand_name?: string;
    interested_service?: string;
    timeline_range?: string;
    budget?: string;
    notes?: string;
  }
): string {
  const lines = [`Chào Đạt, mình vừa gửi Brief (${leadId}):`];
  const sender = [data.client_name, data.brand_name ? `(${data.brand_name})` : '']
    .filter(Boolean)
    .join(' ');
  if (sender) lines.push(`• Khách hàng: ${sender}`);
  if (data.interested_service) lines.push(`• Hạng mục quan tâm: ${data.interested_service}`);
  if (data.timeline_range) lines.push(`• Tiến độ mong muốn: ${data.timeline_range}`);
  if (data.budget) lines.push(`• Ngân sách dự kiến: ${data.budget}`);
  if (data.notes) lines.push(`• Ghi chú: ${data.notes}`);
  return lines.join('\n');
}
