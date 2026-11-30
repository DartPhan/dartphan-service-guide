'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import {
  DEFAULT_CAT_THUMB,
  INTENTS,
  SLUG_MAP,
  fmtVnd,
  getCategorySlug,
  getPackageSlug,
  getServiceNumericRate,
  parseMultiCatSlugs,
} from '@/lib/constants';
import type { DbPackage } from '@/lib/types';
import { useServiceGuide } from './AppShellContext';
import BriefSection from './BriefSection';
import PreproductionAddonsSection from './PreproductionAddonsSection';
import PricingFaqSection from './PricingFaqSection';
import PricingPlanCard from './PricingPlanCard';
import ScopeBarSection from './ScopeBarSection';

function findIntentForCategory(categoryName: string): string {
  const exactSingle = INTENTS.find(
    (it) => it.cats && it.cats.length === 1 && it.cats[0] === categoryName
  );
  if (exactSingle) return exactSingle.id;
  return 'exact_cat';
}

function resolvePricingInitialState(
  initialCatParam: string,
  initialPkgParam: string,
  packages: DbPackage[],
  allCats: string[]
): { intentId: string; multiCats: string[]; targetPkgId: string | null } {
  if (initialPkgParam) {
    const matchedPkg = packages.find(
      (p) =>
        getPackageSlug(p) === initialPkgParam ||
        p.package_id.toLowerCase() === initialPkgParam
    );
    if (matchedPkg) {
      return {
        intentId: findIntentForCategory(matchedPkg.category_name),
        multiCats: [matchedPkg.category_name],
        targetPkgId: matchedPkg.package_id,
      };
    }
  }

  const parsedCats = parseMultiCatSlugs(initialCatParam);
  if (parsedCats.length === 1) {
    const single = parsedCats[0];
    if (allCats.includes(single) || Object.values(SLUG_MAP).includes(single)) {
      return {
        intentId: findIntentForCategory(single),
        multiCats: [single],
        targetPkgId: null,
      };
    }
  } else if (parsedCats.length > 1) {
    // Check if multi-cat matches a multi-cat intent (e.g. packaging,event)
    const matchedMultiIntent = INTENTS.find(
      (it) =>
        it.cats &&
        it.cats.length === parsedCats.length &&
        parsedCats.every((c) => it.cats?.includes(c))
    );
    return {
      intentId: matchedMultiIntent ? matchedMultiIntent.id : 'multi_cats',
      multiCats: parsedCats,
      targetPkgId: null,
    };
  }

  return { intentId: 'popular', multiCats: [], targetPkgId: null };
}

function PricingInner({
  initialCat,
  initialPkg,
}: {
  initialCat: string;
  initialPkg: string;
}) {
  const {
    packages,
    services,
    showcases,
    allCats,
    isEditing,
    openPackageDrawer,
    openContactModal,
    openEditModal,
    onReorderedPackages,
    confirmDeleteService,
    showToast,
  } = useServiceGuide();

  const initialState = resolvePricingInitialState(initialCat, initialPkg, packages, allCats);
  const [activeIntent, setActiveIntent] = useState<string>(initialState.intentId);
  const [activeCats, setActiveCats] = useState<string[]>(initialState.multiCats);
  const [showAllCats, setShowAllCats] = useState(false);

  const handledPkgRef = useRef<string | null>(null);

  // Open PackageDrawer automatically if ?pkg=<slug> matched
  useEffect(() => {
    if (initialState.targetPkgId && handledPkgRef.current !== initialPkg) {
      handledPkgRef.current = initialPkg;
      openPackageDrawer(initialState.targetPkgId, { silentHistory: true });
    }
  }, [initialPkg, initialState.targetPkgId, openPackageDrawer]);

  // Smooth scroll when navigated to /pricing#briefSection
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#briefSection') {
      const timer = setTimeout(() => {
        document.getElementById('briefSection')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return () => clearTimeout(timer);
    }
  }, []);

  const highlightedTabId = useMemo(() => {
    if (activeIntent !== 'exact_cat' && activeIntent !== 'multi_cats') return activeIntent;
    if (activeCats.length) {
      const parentIntent = INTENTS.find((it) =>
        it.cats?.some((c) => activeCats.includes(c))
      );
      if (parentIntent) return parentIntent.id;
    }
    return '';
  }, [activeIntent, activeCats]);

  const currentIntentObj = useMemo(
    () => INTENTS.find((i) => i.id === highlightedTabId) || null,
    [highlightedTabId]
  );

  const activeCategoryScope = useMemo(() => {
    if ((activeIntent === 'exact_cat' || activeIntent === 'multi_cats') && activeCats.length) {
      return activeCats;
    }
    if (!currentIntentObj || !currentIntentObj.cats) return allCats;
    return currentIntentObj.cats;
  }, [activeIntent, activeCats, currentIntentObj, allCats]);

  // Purely data-driven filtering & sorting (A1):
  // - Always sorted by sort_order ASC, package_id ASC (via context)
  // - Tab "popular": strictly packages with is_popular === true
  const filteredPackages = useMemo(() => {
    if ((activeIntent === 'exact_cat' || activeIntent === 'multi_cats') && activeCats.length) {
      return packages.filter((p) => activeCats.includes(p.category_name));
    }

    const intent = INTENTS.find((i) => i.id === activeIntent);
    if (!intent || intent.id === 'popular') {
      const popularList = packages.filter((p) => Boolean(p.is_popular));
      return isEditing ? popularList : popularList.slice(0, 3);
    }

    const list = packages.filter((p) => intent.cats?.includes(p.category_name));
    return isEditing ? list : list.slice(0, 3);
  }, [activeIntent, activeCats, packages, isEditing]);

  const spotlightServices = useMemo(
    () => services.filter((s) => activeCategoryScope.includes(s.category_name)),
    [services, activeCategoryScope]
  );

  const pkgSectionTitle =
    (activeIntent === 'exact_cat' || activeIntent === 'multi_cats') && activeCats.length
      ? activeCats.join(' & ')
      : currentIntentObj
        ? currentIntentObj.label
        : 'Phổ biến nhất';

  const similarProjectsHref = useMemo(() => {
    if ((activeIntent === 'exact_cat' || activeIntent === 'multi_cats') && activeCats.length) {
      const slugs = activeCats.map(getCategorySlug).filter(Boolean);
      return slugs.length ? `/projects?cat=${encodeURIComponent(slugs.join(','))}` : '/projects';
    }
    if (currentIntentObj?.cats?.length) {
      const slugs = currentIntentObj.cats.map(getCategorySlug).filter(Boolean);
      return slugs.length ? `/projects?cat=${encodeURIComponent(slugs.join(','))}` : '/projects';
    }
    return '/projects';
  }, [activeIntent, activeCats, currentIntentObj]);

  const addonsDefaultCat = activeCats.length === 1 ? activeCats[0] : '';

  const colClass =
    filteredPackages.length === 1 ? 'cols-1' : filteredPackages.length === 2 ? 'cols-2' : '';
  const isHorizontal = filteredPackages.length === 1;

  const selectIntent = (intentId: string) => {
    setActiveIntent(intentId);
    const intent = INTENTS.find((i) => i.id === intentId);
    const nextCats = intent?.cats?.length ? intent.cats : [];
    setActiveCats(nextCats);

    trackEvent('pricing_tab_select', { tab: intentId });

    if (typeof window !== 'undefined') {
      const slugs =
        intentId === 'popular'
          ? []
          : nextCats.map(getCategorySlug).filter(Boolean);
      const params = new URLSearchParams(window.location.search);
      params.delete('pkg');
      if (slugs.length) params.set('cat', slugs.join(','));
      else params.delete('cat');
      const qs = params.toString();
      window.history.replaceState(null, '', qs ? `/pricing?${qs}` : '/pricing');
    }
  };

  const handleMovePackage = async (index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= filteredPackages.length) return;

    // Normalize sort orders among visible group first so swapping is always clean
    const reordered = [...filteredPackages];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);

    const baseOrders = filteredPackages
      .map((p) => p.sort_order ?? 100)
      .sort((a, b) => a - b);

    // Ensure strictly increasing unique numbers if duplicates existed
    const distinctOrders: number[] = [];
    for (let i = 0; i < baseOrders.length; i++) {
      const candidate = i === 0 ? baseOrders[0] : Math.max(baseOrders[i], distinctOrders[i - 1] + 5);
      distinctOrders.push(candidate);
    }

    const updates = reordered.map((p, i) => ({
      package_id: p.package_id,
      sort_order: distinctOrders[i],
    }));

    const previousSnapshot = filteredPackages.map((p) => ({
      package_id: p.package_id,
      sort_order: p.sort_order ?? 100,
    }));

    onReorderedPackages(updates);

    try {
      const res = await fetch('/api/admin/packages/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: updates }),
      });
      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Không thể lưu thứ tự gói.');
      }
      showToast('Đã cập nhật vị trí gói', '', 'success', 2200);
    } catch (err) {
      onReorderedPackages(previousSnapshot);
      showToast('Lỗi sắp xếp', err instanceof Error ? err.message : 'Lỗi không xác định', 'error');
    }
  };

  const scrollToBrief = () => {
    document.getElementById('briefSection')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      <header className="page-head">
        <h1>Bảng giá & Gói dịch vụ</h1>
      </header>

      {/* SINGLE-ROW 6-TAB FILTER BAR */}
      <div className="intent-wrap" style={{ textAlign: 'left', marginBottom: 24 }}>
        <div className="intent-pills pricing-tabs" style={{ justifyContent: 'flex-start' }}>
          {INTENTS.map((it) => (
            <button
              key={it.id}
              type="button"
              className={`intent-pill${highlightedTabId === it.id ? ' active' : ''}`}
              onClick={() => selectIntent(it.id)}
            >
              <span className="ms">{it.icon}</span> {it.label}
            </button>
          ))}
        </div>
      </div>

      {/* ADMIN-ONLY COLLAPSIBLE 8-CATEGORY GRID */}
      {isEditing ? (
        <div style={{ marginBottom: 22 }}>
          <div className="admin-cats-toggle-bar">
            <span>
              <strong>Admin · 8 nhóm chuyên môn</strong>
            </span>
            <button
              type="button"
              className="btn-outline"
              style={{ padding: '4px 12px', fontSize: 12 }}
              onClick={() => setShowAllCats((prev) => !prev)}
            >
              {showAllCats ? 'Thu gọn' : 'Mở 8 danh mục'}
            </button>
          </div>

          {showAllCats ? (
            <div className="cat-grid-wrap" id="catGridWrap" style={{ marginBottom: 0 }}>
              <div className="cat-grid" id="catGrid">
                {allCats.map((c) => {
                  const shw = showcases.find((x) => x.category_name === c);
                  const thumb = shw?.image_url || DEFAULT_CAT_THUMB;
                  const pCount = packages.filter((p) => p.category_name === c).length;
                  const sCount = services.filter((s) => s.category_name === c).length;
                  const isCatActive = activeIntent === 'exact_cat' && activeCats.includes(c);

                  return (
                    <button
                      key={c}
                      type="button"
                      className={`cat-card${isCatActive ? ' active' : ''}`}
                      onClick={() => {
                        setActiveCats([c]);
                        setActiveIntent('exact_cat');
                      }}
                    >
                      <img className="cat-thumb" src={thumb} alt={c} loading="lazy" />
                      <div>
                        <div className="cat-title">{c}</div>
                        <div className="cat-sub">
                          {pCount > 0 ? `${pCount} gói giải pháp` : `${sCount} hạng mục`}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* SECTION HEAD WITH MULTI-CAT CROSS-LINK */}
      <div className="sec-head">
        <div>
          <h2 id="pkgSectionTitle">{pkgSectionTitle}</h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <Link href={similarProjectsHref} className="cross-link">
            Xem dự án tương tự{' '}
            <span className="ms" style={{ fontSize: 16 }}>
              arrow_forward
            </span>
          </Link>
          <button
            type="button"
            className="btn-add-inline edit-only"
            onClick={() => openEditModal({ kind: 'package', item: null })}
          >
            <span className="ms" style={{ fontSize: 16 }}>
              add
            </span>{' '}
            Thêm gói mới
          </button>
        </div>
      </div>

      {/* PACKAGES GRID */}
      <section id="packages">
        {!filteredPackages.length ? (
          <div className="cat-spotlight">
            <div className="spotlight-head">
              <h3>Hạng mục triển khai theo Scope</h3>
              <span>Báo giá linh hoạt theo yêu cầu thực tế</span>
            </div>
            {spotlightServices.length ? (
              spotlightServices.map((s) => {
                const rate = getServiceNumericRate(s);
                return (
                  <div className="addon-row" key={s.service_id}>
                    <div>
                      <div className="addon-name">{s.service_name}</div>
                      <div className="addon-desc">{s.client_explanation || ''}</div>
                    </div>
                    <div className="addon-price nums">
                      {rate > 0 ? `Từ ${fmtVnd(rate)}` : 'Theo Brief'}{' '}
                      <span style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: 12 }}>
                        / {s.unit}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <button
                        type="button"
                        className="mini-icon-btn edit-only"
                        onClick={() => openEditModal({ kind: 'service', item: s })}
                        title="Sửa"
                      >
                        <span className="ms" style={{ fontSize: 15 }}>
                          edit
                        </span>
                      </button>
                      <button
                        type="button"
                        className="mini-icon-btn del edit-only"
                        onClick={() => confirmDeleteService(s.service_id)}
                        title="Xóa"
                      >
                        <span className="ms" style={{ fontSize: 15 }}>
                          delete
                        </span>
                      </button>
                      <button
                        type="button"
                        className="btn-outline"
                        onClick={() =>
                          openContactModal(`[Thiết kế lẻ] ${s.service_name}`, {
                            source: 'pricing_spotlight',
                            briefContext: {
                              label: `[Thiết kế lẻ] ${s.service_name}`,
                              category: s.category_name,
                            },
                          })
                        }
                      >
                        Liên hệ
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div style={{ padding: '20px 0', color: 'var(--text-muted)', fontSize: 13 }}>
                Chưa có gói hoặc hạng mục nào trong nhóm này.
              </div>
            )}
          </div>
        ) : (
          <div className={`plans-grid${colClass ? ` ${colClass}` : ''}`}>
            {filteredPackages.map((p, idx) => {
              const revKey = `${p.package_id}|${isEditing ? '1' : '0'}|${p.package_name}|${p.target_client}|${p.base_price_vnd}|${p.cta_label || ''}|${p.scope_rules}|${p.status || 'Active'}|${p.is_featured ? '1' : '0'}|${p.is_popular ? '1' : '0'}`;

              return (
                <PricingPlanCard
                  key={revKey}
                  pkg={p}
                  activeIntent={activeIntent}
                  isHorizontal={isHorizontal}
                  canMoveLeft={idx > 0}
                  canMoveRight={idx < filteredPackages.length - 1}
                  onMoveDirection={(dir) => handleMovePackage(idx, dir)}
                />
              );
            })}
          </div>
        )}
      </section>

      {/* EDITABLE CUSTOM SCOPE BAR */}
      <ScopeBarSection addonsDefaultCat={addonsDefaultCat} onScrollToBrief={scrollToBrief} />

      {/* SCREENSHOT-READY PREPRODUCTION ADDONS CARD */}
      <PreproductionAddonsSection />

      {/* EDITABLE 6-QUESTION FAQ ACCORDION */}
      <PricingFaqSection />

      {/* MINIMAL 1-COLUMN CENTERED BRIEF FORM */}
      <BriefSection initialCatSlug={initialCat} />
    </div>
  );
}

function PricingUrlSync({
  fallbackCat,
  fallbackPkg,
}: {
  fallbackCat: string;
  fallbackPkg: string;
}) {
  const searchParams = useSearchParams();
  const catParam = searchParams?.get('cat');
  const pkgParam = searchParams?.get('pkg');
  const resolvedCat = (catParam !== null ? catParam : fallbackCat).toLowerCase().trim();
  const resolvedPkg = (pkgParam !== null ? pkgParam : fallbackPkg).toLowerCase().trim();
  return (
    <PricingInner
      key={`${resolvedCat || 'popular'}::${resolvedPkg || 'none'}`}
      initialCat={resolvedCat}
      initialPkg={resolvedPkg}
    />
  );
}

export default function PricingView({
  initialCat,
  initialPkg = '',
}: {
  initialCat: string;
  initialPkg?: string;
}) {
  return (
    <Suspense fallback={<PricingInner initialCat={initialCat} initialPkg={initialPkg} />}>
      <PricingUrlSync fallbackCat={initialCat} fallbackPkg={initialPkg} />
    </Suspense>
  );
}
