import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProjectSlugView from '@/components/ProjectSlugView';
import { getShowcaseSlug } from '@/lib/constants';
import { getBootstrapData } from '@/lib/server/data-service';

export const dynamic = 'force-dynamic';

interface ProjectSlugPageProps {
  params: Promise<{
    slug: string;
  }>;
}

async function findProjectBySlug(slug: string) {
  const normalized = decodeURIComponent(slug || '').toLowerCase().trim();
  const data = await getBootstrapData();
  return (
    data.showcases.find(
      (s) =>
        getShowcaseSlug(s).toLowerCase() === normalized ||
        s.showcase_id.toLowerCase() === normalized
    ) || null
  );
}

export async function generateMetadata({ params }: ProjectSlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await findProjectBySlug(slug);

  if (!project) {
    return {
      title: 'Không tìm thấy dự án — d.artphan',
    };
  }

  const desc =
    project.description ||
    `Dự án ${project.title} thuộc mảng ${project.category_name} thực hiện bởi d.artphan.`;

  return {
    title: `${project.title} — Dự án d.artphan`,
    description: desc,
    openGraph: {
      title: `${project.title} — d.artphan`,
      description: desc,
      images: project.image_url ? [{ url: project.image_url, alt: project.title }] : undefined,
      type: 'article',
      locale: 'vi_VN',
    },
  };
}

export default async function ProjectSlugPage({ params }: ProjectSlugPageProps) {
  const { slug } = await params;
  const project = await findProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return <ProjectSlugView initialProject={project} slug={slug} />;
}
