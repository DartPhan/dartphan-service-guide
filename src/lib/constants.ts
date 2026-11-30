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

export const DESIGN_ICONS_PRESET: string[] = [
  'draw',
  'palette',
  'font_download',
  'menu_book',
  'layers',
  'folder_zip',
  'auto_awesome',
  'grid_view',
  'brush',
  'design_services',
  'style',
  'category',
  'storefront',
  'inventory_2',
  'devices',
  'campaign',
  'movie',
  'view_in_ar',
  'photo_library',
  'hub',
  'description',
  'checklist',
  'verified',
  'bolt',
  'tune',
  'dashboard',
  'space_dashboard',
  'language',
  'support_agent',
  'schedule',
];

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
  if (t.includes('logo')) return 'draw';
  if (t.includes('guideline') || t.includes('brandbook')) return 'menu_book';
  if (t.includes('source') || t.includes('file')) return 'folder_zip';
  if (t.includes('ứng dụng') || t.includes('stationery') || t.includes('posm')) return 'layers';
  if (t.includes('graphic') || t.includes('direction')) return 'palette';
  if (t.includes('kv') || t.includes('key visual')) return 'auto_awesome';
  if (t.includes('post') || t.includes('tháng')) return 'calendar_month';
  if (t.includes('banner') || t.includes('khung') || t.includes('adapt')) return 'view_carousel';
  if (t.includes('out of scope') || t.includes('phức tạp')) return 'rule';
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
