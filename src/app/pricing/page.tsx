import type { Metadata } from 'next';
import PricingView from '@/components/PricingView';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Bảng giá & Gói dịch vụ — d.artphan',
  description:
    'Khung đầu tư tham khảo theo gói giải pháp, bảng giá thiết kế lẻ và gửi Brief Scope riêng tại d.artphan.',
};

interface PricingPageProps {
  searchParams: Promise<{
    cat?: string;
    pkg?: string;
  }>;
}

export default async function PricingPage({ searchParams }: PricingPageProps) {
  const params = await searchParams;
  const initialCat = String(params?.cat || '').toLowerCase().trim();
  const initialPkg = String(params?.pkg || '').toLowerCase().trim();

  return <PricingView initialCat={initialCat} initialPkg={initialPkg} />;
}
