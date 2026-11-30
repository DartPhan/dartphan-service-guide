export interface DbSetting {
  setting_key: string;
  group_name?: string;
  value: string;
  notes?: string;
  updated_at?: string;
}

export interface DeliverableItem {
  id: string;
  icon: string;
  text: string;
}

export interface WorkflowStepItem {
  id: string;
  title: string;
  desc: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface PreproductionItem {
  id: string;
  name: string;
  price: string;
  description: string;
}

export interface PreproductionColumn {
  id: string;
  icon: string;
  title: string;
  items: PreproductionItem[];
}

export interface PreproductionAddonsData {
  title: string;
  subtitle: string;
  columns: PreproductionColumn[];
  footerNote: string;
}

export interface DbPackage {
  package_id: string;
  category_name: string;
  package_name: string;
  slug?: string;
  target_client: string;
  base_price_vnd: string;
  scope_rules: string;
  cta_label?: string;
  is_featured?: boolean;
  is_popular?: boolean;
  status?: string;
  sort_order?: number;
  created_at?: string;
}

export interface DbService {
  service_id: string;
  category_id: string;
  category_name: string;
  service_name: string;
  unit: string;
  my_rate_vnd: string;
  ref_price_vnd: string;
  client_explanation: string;
  scope_notes: string;
  status?: string;
  sort_order?: number;
  created_at?: string;
}

export interface DbShowcase {
  showcase_id: string;
  category_name: string;
  title: string;
  slug?: string;
  description: string;
  role?: string;
  industry?: string;
  project_year?: string;
  image_url: string;
  sort_order?: number;
  created_at?: string;
}

export interface DbContact {
  contact_id: string;
  client_name: string;
  brand_name: string;
  phone_zalo: string;
  email: string;
  role_title: string;
  notes: string;
  created_at?: string;
}

export interface DbQuotation {
  quote_id: string;
  parent_quote_id: string;
  version: string;
  doc_type: string;
  issue_date: string;
  valid_until: string;
  client_display: string;
  brand_name: string;
  contact_id: string;
  interested_service: string;
  pricing_model: string;
  title: string;
  subtotal: number;
  discount: number;
  tax_note: string;
  tax_amount: number;
  grand_total: number;
  deposit_amount: number;
  balance_amount: number;
  status: string;
  notes: string;
  created_at?: string;
}

export interface DbBriefLog {
  lead_id: string;
  submitted_at?: string;
  client_name: string;
  contact_handle: string;
  brand_name: string;
  email: string;
  selected_categories: string;
  selected_items: string;
  timeline_range: string;
  budget: string;
  notes: string;
  message_template: string;
}

export interface BootstrapPayload {
  settings: DbSetting[];
  services: DbService[];
  packages: DbPackage[];
  showcases: DbShowcase[];
  data_source?: 'supabase' | 'local';
}

export interface BriefSubmitPayload {
  client_name: string;
  phone_zalo: string;
  brand_name: string;
  email: string;
  selected_categories: string;
  interested_service: string;
  timeline_range: string;
  budget: string;
  notes: string;
  website_url?: string;
}

export interface BriefSubmitResponse {
  success: boolean;
  lead_id: string;
  message_template: string;
  notification_warning?: string;
}
