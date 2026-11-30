import type { Metadata } from 'next';
import AboutView from '@/components/AboutView';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Giới thiệu & Quy trình — d.artphan',
  description:
    'Chuyên môn thiết kế, quy trình làm việc 8 bước và nguyên tắc hợp tác minh bạch của Đạt Phan (d.artphan).',
};

export default function AboutPage() {
  return <AboutView />;
}
