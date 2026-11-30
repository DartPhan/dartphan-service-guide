'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useMemo, useState } from 'react';
import { getCategorySlug, parseMultiCatSlugs } from '@/lib/constants';
import { useServiceGuide } from './AppShellContext';

const CATEGORY_ORDER = [
  'Branding & Visual Identity',
  'E-commerce Storefront',
  'Social Media & Digital',
  'Packaging & Print',
  'Event & Exhibition',
  'Website UI/UX',
  'Editorial & Presentation',
  '3D & Motion Support',
];

function ProjectsInner({ initialCat }: { initialCat: string }) {
  const {
    showcases,
    openProjectModal,
    openEditModal,
    confirmDeleteShowcase,
  } = useServiceGuide();

  const availableCategories = useMemo(() => {
    const present = new Set(showcases.map((s) => s.category_name).filter(Boolean));
    const ordered = CATEGORY_ORDER.filter((c) => present.has(c));
    present.forEach((c) => {
      if (!ordered.includes(c)) ordered.push(c);
    });
    return ordered;
  }, [showcases]);

  const [selectedCats, setSelectedCats] = useState<string[]>(() => {
    const parsed = parseMultiCatSlugs(initialCat);
    return parsed.filter((c) => availableCategories.includes(c));
  });

  const activeCats = useMemo(
    () => selectedCats.filter((c) => availableCategories.includes(c)),
    [availableCategories, selectedCats]
  );

  const isAll = activeCats.length === 0;

  const filteredShowcases = useMemo(
    () =>
      isAll
        ? showcases
        : showcases.filter((s) => activeCats.includes(s.category_name)),
    [activeCats, isAll, showcases]
  );

  const handleSelectCat = (cat: string) => {
    const next = cat === 'ALL' ? [] : [cat];
    setSelectedCats(next);
    if (typeof window !== 'undefined') {
      const slugs = next.map(getCategorySlug).filter(Boolean);
      const params = new URLSearchParams(window.location.search);
      if (slugs.length) params.set('cat', slugs.join(','));
      else params.delete('cat');
      const qs = params.toString();
      const nextUrl = qs ? `/projects?${qs}` : '/projects';
      window.history.replaceState(null, '', nextUrl);
    }
  };

  return (
    <div>
      <header className="page-head">
        <div>
          <h1>Dự án tiêu biểu</h1>
        </div>
        <button
          type="button"
          className="btn-add-inline edit-only"
          onClick={() => openEditModal({ kind: 'showcase', item: null })}
        >
          <span className="ms" style={{ fontSize: 16 }}>
            add_photo_alternate
          </span>{' '}
          Thêm dự án Showcase
        </button>
      </header>

      {/* Single Filter Tab Bar */}
      <div className="intent-pills" style={{ justifyContent: 'flex-start', marginBottom: 28 }}>
        <button
          type="button"
          className={`intent-pill${isAll ? ' active' : ''}`}
          onClick={() => handleSelectCat('ALL')}
        >
          Tất cả ({showcases.length})
        </button>
        {availableCategories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`intent-pill${activeCats.includes(cat) ? ' active' : ''}`}
            onClick={() => handleSelectCat(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Showcase Large Image Grid */}
      <section id="showcase">
        <div className="showcase-grid" id="showcaseGrid">
          {!filteredShowcases.length ? (
            <div
              style={{
                gridColumn: '1 / -1',
                padding: 36,
                textAlign: 'center',
                background: 'var(--surface)',
                border: '1px dashed var(--border-strong)',
                borderRadius: 16,
                color: 'var(--text-muted)',
                fontSize: 13.5,
              }}
            >
              Chưa có dự án nào trong nhóm này.
            </div>
          ) : (
            filteredShowcases.map((item) => (
              <div className="project-card" key={item.showcase_id}>
                <div className="card-edit-tools edit-only">
                  <button
                    type="button"
                    className="mini-icon-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditModal({ kind: 'showcase', item });
                    }}
                    title="Sửa dự án"
                  >
                    <span className="ms" style={{ fontSize: 15 }}>
                      edit
                    </span>
                  </button>
                  <button
                    type="button"
                    className="mini-icon-btn del"
                    onClick={(e) => {
                      e.stopPropagation();
                      confirmDeleteShowcase(item.showcase_id);
                    }}
                    title="Xóa dự án"
                  >
                    <span className="ms" style={{ fontSize: 15 }}>
                      delete
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  className="project-card-btn"
                  onClick={() => openProjectModal(item)}
                >
                  <div className="project-img-wrap">
                    <img
                      className="project-img"
                      src={item.image_url}
                      alt={item.title}
                      loading="lazy"
                    />
                  </div>
                  <div className="project-info">
                    <div className="project-title">{item.title}</div>
                    <span className="project-cat-tag">{item.category_name}</span>
                  </div>
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

function ProjectsUrlSync({ fallbackCat }: { fallbackCat: string }) {
  const searchParams = useSearchParams();
  const catParam = searchParams?.get('cat');
  const resolvedCat = (catParam !== null ? catParam : fallbackCat).toLowerCase().trim();
  return <ProjectsInner key={resolvedCat || 'all'} initialCat={resolvedCat} />;
}

export default function ProjectsView({ initialCat }: { initialCat: string }) {
  return (
    <Suspense fallback={<ProjectsInner initialCat={initialCat} />}>
      <ProjectsUrlSync fallbackCat={initialCat} />
    </Suspense>
  );
}
