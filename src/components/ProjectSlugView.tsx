'use client';

import Link from 'next/link';
import { getCategorySlug, getShowcaseSlug } from '@/lib/constants';
import type { DbShowcase } from '@/lib/types';
import { useServiceGuide } from './AppShellContext';

export default function ProjectSlugView({
  initialProject,
  slug,
}: {
  initialProject: DbShowcase;
  slug: string;
}) {
  const { showcases, openEditModal, openContactModal, confirmDeleteShowcase } = useServiceGuide();

  const project =
    showcases.find(
      (s) =>
        getShowcaseSlug(s) === slug ||
        s.showcase_id.toLowerCase() === slug.toLowerCase() ||
        s.showcase_id === initialProject.showcase_id
    ) || initialProject;

  const catSlug = getCategorySlug(project.category_name);
  const pricingHref = catSlug ? `/pricing?cat=${encodeURIComponent(catSlug)}` : '/pricing';

  return (
    <div style={{ maxWidth: 880, margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 20,
          flexWrap: 'wrap',
        }}
      >
        <Link href="/projects" className="cross-link">
          <span className="ms" style={{ fontSize: 16 }}>
            arrow_back
          </span>{' '}
          Tất cả dự án
        </Link>

        <div className="edit-only" style={{ gap: 8, alignItems: 'center' }}>
          <button
            type="button"
            className="btn-outline"
            onClick={() => openEditModal({ kind: 'showcase', item: project })}
          >
            <span className="ms" style={{ fontSize: 15 }}>
              edit
            </span>{' '}
            Sửa dự án
          </button>
          <button
            type="button"
            className="btn-outline"
            style={{ color: 'var(--red)', borderColor: 'var(--red)' }}
            onClick={() => confirmDeleteShowcase(project.showcase_id)}
          >
            <span className="ms" style={{ fontSize: 15 }}>
              delete
            </span>{' '}
            Xóa
          </button>
        </div>
      </div>

      <article
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 20,
          padding: 28,
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        <div>
          <span className="project-cat-tag" style={{ marginTop: 0, marginBottom: 8 }}>
            {project.category_name}
          </span>
          <h1
            style={{
              margin: 0,
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: '-0.03em',
              lineHeight: 1.2,
            }}
          >
            {project.title}
          </h1>
        </div>

        <img
          src={project.image_url}
          alt={project.title}
          style={{
            width: '100%',
            maxHeight: 520,
            objectFit: 'cover',
            borderRadius: 14,
            background: 'var(--surface-muted)',
            display: 'block',
          }}
        />

        <div className="project-meta-strip">
          <div className="project-meta-cell">
            <span className="project-meta-k">Vai trò</span>
            <span className="project-meta-v">{project.role || 'Graphic Designer'}</span>
          </div>
          <div className="project-meta-cell">
            <span className="project-meta-k">Hạng mục</span>
            <span className="project-meta-v">{project.category_name}</span>
          </div>
          <div className="project-meta-cell">
            <span className="project-meta-k">Ngành hàng</span>
            <span className="project-meta-v">{project.industry || 'Thương hiệu'}</span>
          </div>
          <div className="project-meta-cell">
            <span className="project-meta-k">Năm</span>
            <span className="project-meta-v nums">{project.project_year || '2026'}</span>
          </div>
        </div>

        <p
          style={{
            margin: 0,
            fontSize: 15,
            color: 'var(--text-secondary)',
            lineHeight: 1.65,
            whiteSpace: 'pre-line',
          }}
        >
          {project.description || `Dự án thuộc mảng ${project.category_name}.`}
        </p>

        <div
          style={{
            borderTop: '1px solid var(--border)',
            paddingTop: 18,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <Link
            href={pricingHref}
            className="btn-outline"
            style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            Xem khung giá mảng này{' '}
            <span className="ms" style={{ fontSize: 16 }}>
              arrow_forward
            </span>
          </Link>

          <button
            type="button"
            className="nav-cta"
            onClick={() =>
              openContactModal(`[Dự án tham khảo] ${project.title} (${project.category_name})`, {
                source: 'project_slug_page',
                briefContext: {
                  label: `[Dự án] ${project.title}`,
                  category: project.category_name,
                },
              })
            }
          >
            <span className="ms" style={{ fontSize: 16 }}>
              forum
            </span>{' '}
            Liên hệ trao đổi
          </button>
        </div>
      </article>
    </div>
  );
}
