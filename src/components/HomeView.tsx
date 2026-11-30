'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import {
  DEFAULT_HERO_SUBTITLE,
  DEFAULT_HERO_TITLE,
  LEGACY_HERO_SUBTITLE,
  LEGACY_HERO_TITLE,
  extractMinPrice,
  fmtVnd,
  getCategorySlug,
  getPkgDisplayPrice,
} from '@/lib/constants';
import { useServiceGuide } from './AppShellContext';

const SPECIALTY_BADGES = ['Graphic Design', 'Visual Identity', 'Art Direction', '3D & Motion'];

export default function HomeView() {
  const { settingsMap, packages, showcases, allCats } = useServiceGuide();

  const rawTitle = settingsMap.hero_title || '';
  const heroTitle =
    !rawTitle || rawTitle === LEGACY_HERO_TITLE ? DEFAULT_HERO_TITLE : rawTitle;

  const rawSub = settingsMap.hero_subtitle || '';
  const heroSubtitle =
    !rawSub || rawSub === LEGACY_HERO_SUBTITLE ? DEFAULT_HERO_SUBTITLE : rawSub;

  const previewShowcases = useMemo(() => showcases.slice(0, 3), [showcases]);

  const minStartingPriceLabel = useMemo(() => {
    let minVal = Infinity;
    for (const pkg of packages) {
      const val = extractMinPrice(getPkgDisplayPrice(pkg));
      if (val < minVal) minVal = val;
    }
    if (minVal === Infinity) return 'Báo giá theo Scope';
    if (minVal >= 1_000_000) {
      const tr = minVal / 1_000_000;
      const formatted = Number.isInteger(tr) ? String(tr) : tr.toFixed(1).replace('.', ',');
      return `Khởi điểm từ ${formatted} triệu`;
    }
    return `Khởi điểm từ ${fmtVnd(minVal)}`;
  }, [packages]);

  const serviceTags = useMemo(() => {
    const base = allCats.length
      ? allCats
      : [
          'Branding & Visual Identity',
          'E-commerce Storefront',
          'Social Media & Digital',
          'Packaging & Print',
          'Event & Exhibition',
          'Website UI/UX',
        ];
    return base.slice(0, 6);
  }, [allCats]);

  return (
    <div>
      {/* HERO BANNER */}
      <section className="home-hero">
        <h1 id="heroTitle">{heroTitle}</h1>
        <p id="heroSubtitle">{heroSubtitle}</p>
        <div className="home-hero-actions">
          <Link href="/pricing" className="nav-cta btn-hero-lg">
            Xem bảng giá{' '}
            <span className="ms" style={{ fontSize: 16 }}>
              arrow_forward
            </span>
          </Link>
          <Link href="/projects" className="btn-outline btn-hero-lg">
            Xem dự án
          </Link>
        </div>
      </section>

      {/* BENTO PORTAL HUB (3 DOORS) */}
      <section className="bento-grid" aria-label="Điều hướng chính">
        {/* Door 1: Dự án tiêu biểu */}
        <div className="bento-card bento-wide">
          <div className="bento-head">
            <div>
              <h2 className="bento-title">Dự án tiêu biểu</h2>
            </div>
            <span className="bento-meta">
              <span className="ms" style={{ fontSize: 15 }}>
                photo_library
              </span>
              {showcases.length} dự án
            </span>
          </div>

          <div className="home-bento-thumbs">
            {previewShowcases.map((item) => {
              const slug = getCategorySlug(item.category_name);
              const href = slug ? `/projects?cat=${encodeURIComponent(slug)}` : '/projects';
              return (
                <Link
                  key={item.showcase_id}
                  href={href}
                  className="home-bento-thumb"
                  title={`${item.title} — ${item.category_name}`}
                >
                  <img src={item.image_url} alt={item.title} loading="lazy" />
                </Link>
              );
            })}
          </div>

          <div className="bento-foot">
            <span style={{ color: 'var(--text-muted)' }}>
              Đa dạng mảng: Branding, Gian hàng TMĐT, Bao bì, Sự kiện & 3D
            </span>
            <Link href="/projects" className="cross-link">
              Xem tất cả dự án{' '}
              <span className="ms" style={{ fontSize: 16 }}>
                arrow_forward
              </span>
            </Link>
          </div>
        </div>

        {/* Door 2: Khung giá & Gói dịch vụ */}
        <div className="bento-card bento-half">
          <div className="bento-head">
            <h2 className="bento-title">Khung giá & Gói dịch vụ</h2>
            <span className="bento-meta nums">{minStartingPriceLabel}</span>
          </div>

          <div className="bento-tags">
            {serviceTags.map((cat) => {
              const slug = getCategorySlug(cat);
              const href = slug ? `/pricing?cat=${encodeURIComponent(slug)}` : '/pricing';
              return (
                <Link key={cat} href={href} className="bento-tag">
                  {cat}
                </Link>
              );
            })}
          </div>

          <div className="bento-foot">
            <span style={{ color: 'var(--text-muted)' }}>
              {packages.length} gói trọn bộ & danh mục thiết kế lẻ
            </span>
            <Link href="/pricing" className="cross-link">
              Xem bảng giá{' '}
              <span className="ms" style={{ fontSize: 16 }}>
                arrow_forward
              </span>
            </Link>
          </div>
        </div>

        {/* Door 3: Về d.artphan & Quy trình */}
        <div className="bento-card bento-half">
          <div className="bento-head">
            <h2 className="bento-title">Về d.artphan & Quy trình</h2>
            <span className="bento-meta">Quy trình 8 bước</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
              Đạt Phan — Senior Graphic Designer tập trung vào tính hệ thống, ứng dụng thực tế và
              tiêu chuẩn bàn giao Source Files đầy đủ.
            </p>
            <div className="bento-tags">
              {SPECIALTY_BADGES.map((label) => (
                <span key={label} className="bento-tag">
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="bento-foot">
            <span style={{ color: 'var(--text-muted)' }}>
              Chính sách hợp tác & bàn giao
            </span>
            <Link href="/about" className="cross-link">
              Xem giới thiệu{' '}
              <span className="ms" style={{ fontSize: 16 }}>
                arrow_forward
              </span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
