---

## 4. Tài liệu 2: `docs/02_SUPABASE_SCHEMA.sql`

File SQL này giữ nguyên 100% tên cột `snake_case` của Google Sheets để bạn dễ import CSV trực tiếp từ Sheet cũ sang Supabase, đồng thời thiết lập sẵn RLS bảo mật và dữ liệu 5 kênh liên hệ của bạn[cite: 8].

```sql
-- ============================================================================
-- SUPABASE SCHEMA — DIGITAL SERVICE GUIDE & INLINE CMS (d.artphan)
-- Giữ nguyên 100% tên bảng & tên cột snake_case từ Google Sheets
-- ============================================================================

-- 1. DB_Settings
create table if not exists public.db_settings (
  setting_key text primary key,
  group_name text default 'WebUI',
  value text default '',
  notes text default '',
  updated_at timestamptz default now()
);

-- 2. DB_Packages
create table if not exists public.db_packages (
  package_id text primary key,
  category_name text not null,
  package_name text not null,
  slug text default '',
  target_client text default '',
  base_price_vnd text default '',
  scope_rules text default '',
  cta_label text default '',
  is_featured boolean default false,
  is_popular boolean default false,
  status text default 'Active',
  sort_order integer default 100,
  created_at timestamptz default now()
);

-- 3. DB_Services
create table if not exists public.db_services (
  service_id text primary key,
  category_id text default 'CAT-00',
  category_name text not null,
  service_name text not null,
  unit text default 'Hạng mục',
  my_rate_vnd text default '',
  ref_price_vnd text default '',
  client_explanation text default '',
  scope_notes text default '',
  status text default 'Active',
  sort_order integer default 100,
  created_at timestamptz default now()
);

-- 4. DB_Showcase
create table if not exists public.db_showcase (
  showcase_id text primary key,
  category_name text not null,
  title text not null,
  slug text default '',
  description text default '',
  role text default '',
  industry text default '',
  project_year text default '',
  image_url text not null,
  sort_order integer default 100,
  created_at timestamptz default now()
);

-- 5. DB_Contacts
create table if not exists public.db_contacts (
  contact_id text primary key,
  client_name text default '',
  brand_name text default '',
  phone_zalo text default '',
  email text default '',
  role_title text default '',
  notes text default '',
  created_at timestamptz default now()
);

-- 6. DB_Quotations
create table if not exists public.db_quotations (
  quote_id text primary key,
  parent_quote_id text default '',
  version text default 'V1',
  doc_type text default 'BRIEF',
  issue_date date default current_date,
  valid_until text default '',
  client_display text default '',
  brand_name text default '',
  contact_id text default '',
  interested_service text default '',
  pricing_model text default 'Project-based',
  title text default 'Brief Request',
  subtotal numeric default 0,
  discount numeric default 0,
  tax_note text default '0% (NET)',
  tax_amount numeric default 0,
  grand_total numeric default 0,
  deposit_amount numeric default 0,
  balance_amount numeric default 0,
  status text default 'Lead / Requested',
  notes text default '',
  created_at timestamptz default now()
);

-- 7. DB_Brief_Logs (Bảng truy soát hồ sơ Brief đầy đủ)
create table if not exists public.db_brief_logs (
  lead_id text primary key,
  submitted_at timestamptz default now(),
  client_name text default '',
  contact_handle text default '',
  brand_name text default '',
  email text default '',
  selected_categories text default '',
  selected_items text default '',
  timeline_range text default '',
  budget text default '',
  notes text default '',
  message_template text default ''
);

-- Sequence sinh mã LEAD-YYYY-XXX an toàn khi concurrent trên Supabase
create sequence if not exists public.lead_code_seq start with 1 increment by 1;

create or replace function public.next_lead_code_seq()
returns bigint
language sql
security definer
as $$
  select nextval('public.lead_code_seq');
$$;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Nguyên tắc:
--   - Catalog (settings, packages, services, showcase): Public READ, chỉ Server (Service Role) được WRITE.
--   - Leads (contacts, quotations, brief_logs): Không cho Public đọc dữ liệu khách khác; toàn bộ ghi/đọc qua API Server.
-- ============================================================================

alter table public.db_settings enable row level security;
alter table public.db_packages enable row level security;
alter table public.db_services enable row level security;
alter table public.db_showcase enable row level security;
alter table public.db_contacts enable row level security;
alter table public.db_quotations enable row level security;
alter table public.db_brief_logs enable row level security;

drop policy if exists "public_read_settings" on public.db_settings;
create policy "public_read_settings" on public.db_settings for select using (true);

drop policy if exists "public_read_packages" on public.db_packages;
create policy "public_read_packages" on public.db_packages for select using (true);

drop policy if exists "public_read_services" on public.db_services;
create policy "public_read_services" on public.db_services for select using (true);

drop policy if exists "public_read_showcase" on public.db_showcase;
create policy "public_read_showcase" on public.db_showcase for select using (true);

-- ============================================================================
-- SEED MẶC ĐỊNH: 5 KÊNH LIÊN HỆ & THÔNG TIN CHUNG
-- ============================================================================

insert into public.db_settings (setting_key, group_name, value, notes) values
  ('hero_title', 'WebUI', 'Hồ Sơ Dịch Vụ & Khung Đầu Tư', 'Tiêu đề chính'),
  ('hero_subtitle', 'WebUI', 'Tổng hợp các gói giải pháp thiết kế, quy trình làm việc tiêu chuẩn và mức đầu tư tham khảo giúp thương hiệu của bạn dễ dàng lựa chọn phương án phù hợp.', 'Mô tả mở đầu'),
  ('contact_telegram_url', 'Contact', 'https://t.me/dartphan', 'Link Telegram'),
  ('contact_telegram_text', 'Contact', '@dartphan · Trao đổi nhanh, gửi file gốc', 'Nhãn Telegram'),
  ('contact_facebook_url', 'Contact', 'https://www.facebook.com/d.art.phan', 'Link Facebook'),
  ('contact_facebook_text', 'Contact', 'facebook.com/d.art.phan', 'Nhãn Facebook'),
  ('contact_instagram_url', 'Contact', 'https://www.instagram.com/d.artphan', 'Link Instagram'),
  ('contact_instagram_text', 'Contact', '@d.artphan', 'Nhãn Instagram'),
  ('contact_email', 'Contact', 'd.artphan@gmail.com', 'Email chính'),
  ('contact_zalo_url', 'Contact', 'https://zalo.me/0966862673', 'Link Zalo'),
  ('contact_zalo_text', 'Contact', '0966.862.673 · Đạt Phan (d.artphan)', 'Nhãn Zalo'),
  ('footer_text', 'WebUI', '© 2026 d.artphan (Đạt Phan) · Senior Graphic Designer · Đơn giá tham khảo là chi phí thực nhận (NET).', 'Chân trang'),
  ('preproduction_addons', 'Pricing', '', 'Khối hỗ trợ chuẩn hóa đầu vào (JSON — để trống tự fallback mặc định)')
on conflict (setting_key) do nothing;