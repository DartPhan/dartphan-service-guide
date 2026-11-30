import type { Metadata } from 'next';
import ProjectsView from '@/components/ProjectsView';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Dự án tiêu biểu — d.artphan',
  description:
    'Tuyển chọn các dự án Branding, Gian hàng TMĐT, Bao bì, Sự kiện và Digital của Đạt Phan (d.artphan).',
};

interface ProjectsPageProps {
  searchParams: Promise<{
    cat?: string;
  }>;
}

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const params = await searchParams;
  const initialCat = String(params?.cat || '').toLowerCase().trim();

  return <ProjectsView initialCat={initialCat} />;
}
