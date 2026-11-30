'use client';

import Link from 'next/link';
import { getCategorySlug, getShowcaseSlug } from '@/lib/constants';
import { useServiceGuide } from './AppShellContext';

export default function ProjectDetailModal() {
  const {
    projectModalItem,
    closeProjectModal,
    openContactModal,
    openEditModal,
    confirmDeleteShowcase,
  } = useServiceGuide();

  const slug = projectModalItem ? getCategorySlug(projectModalItem.category_name) : '';
  const pricingHref = slug ? `/pricing?cat=${encodeURIComponent(slug)}` : '/pricing';
  const projectPageHref = projectModalItem
    ? `/projects/${encodeURIComponent(getShowcaseSlug(projectModalItem))}`
    : '/projects';

  return (
    <div
      className={`modal-backdrop sub-modal-layer${projectModalItem ? '' : ' hidden'}`}
      id="projectDetailModal"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeProjectModal();
      }}
    >
      {projectModalItem ? (
        <div className="modal-card wide-card">
          <div className="modal-head">
            <div>
              <span className="project-cat-tag" style={{ marginTop: 0, marginBottom: 6 }}>
                {projectModalItem.category_name}
              </span>
              <h3>{projectModalItem.title}</h3>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={closeProjectModal}
              aria-label="Đóng"
            >
              <span className="ms">close</span>
            </button>
          </div>

          <div className="modal-body">
            <img
              className="project-modal-img"
              src={projectModalItem.image_url}
              alt={projectModalItem.title}
            />

            <div className="project-meta-strip">
              <div className="project-meta-cell">
                <span className="project-meta-k">Vai trò</span>
                <span className="project-meta-v">
                  {projectModalItem.role || 'Graphic Designer'}
                </span>
              </div>
              <div className="project-meta-cell">
                <span className="project-meta-k">Hạng mục</span>
                <span className="project-meta-v">{projectModalItem.category_name}</span>
              </div>
              <div className="project-meta-cell">
                <span className="project-meta-k">Ngành hàng</span>
                <span className="project-meta-v">
                  {projectModalItem.industry || 'Thương hiệu'}
                </span>
              </div>
              <div className="project-meta-cell">
                <span className="project-meta-k">Năm</span>
                <span className="project-meta-v nums">
                  {projectModalItem.project_year || '2026'}
                </span>
              </div>
            </div>

            <p
              style={{
                margin: 0,
                fontSize: 14,
                color: 'var(--text-secondary)',
                lineHeight: 1.6,
                whiteSpace: 'pre-line',
              }}
            >
              {projectModalItem.description ||
                `Dự án thiết kế thuộc mảng ${projectModalItem.category_name}.`}
            </p>
          </div>

          <div className="modal-foot" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <Link
                href={projectPageHref}
                className="btn-outline"
                style={{ fontSize: 12, padding: '6px 10px', textDecoration: 'none' }}
                onClick={closeProjectModal}
              >
                Mở URL riêng
              </Link>
              <button
                type="button"
                className="mini-icon-btn edit-only"
                onClick={() => openEditModal({ kind: 'showcase', item: projectModalItem })}
                title="Sửa dự án"
              >
                <span className="ms" style={{ fontSize: 15 }}>
                  edit
                </span>
              </button>
              <button
                type="button"
                className="mini-icon-btn del edit-only"
                onClick={() => confirmDeleteShowcase(projectModalItem.showcase_id)}
                title="Xóa dự án"
              >
                <span className="ms" style={{ fontSize: 15 }}>
                  delete
                </span>
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <Link
                href={pricingHref}
                className="btn-outline"
                style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                onClick={closeProjectModal}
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
                  openContactModal(
                    `[Dự án tham khảo] ${projectModalItem.title} (${projectModalItem.category_name})`,
                    {
                      source: 'project_modal',
                      briefContext: {
                        label: `[Dự án] ${projectModalItem.title}`,
                        category: projectModalItem.category_name,
                      },
                    }
                  )
                }
              >
                <span className="ms" style={{ fontSize: 16 }}>
                  forum
                </span>{' '}
                Liên hệ trao đổi
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
