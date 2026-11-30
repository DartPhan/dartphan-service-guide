'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { DEFAULT_FOOTER_TEXT } from '@/lib/constants';
import type { BootstrapPayload } from '@/lib/types';
import AddonsModal from './AddonsModal';
import { ServiceGuideProvider, useServiceGuide } from './AppShellContext';
import ContactModal from './ContactModal';
import EditModal from './EditModal';
import PackageDrawer from './PackageDrawer';
import PinModal from './PinModal';
import ProjectDetailModal from './ProjectDetailModal';
import ToastContainer from './ToastContainer';

const NAV_ITEMS = [
  { href: '/projects', label: 'Dự án' },
  { href: '/pricing', label: 'Bảng giá' },
  { href: '/about', label: 'Giới thiệu' },
];

const MOBILE_NAV_ITEMS = [
  { href: '/', label: 'Trang chủ' },
  { href: '/projects', label: 'Dự án' },
  { href: '/pricing', label: 'Bảng giá' },
  { href: '/about', label: 'Giới thiệu' },
];

function AppShellInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const {
    settingsMap,
    allCats,
    isEditing,
    pinModalOpen,
    openPinModal,
    closePinModal,
    unlockEditMode,
    exitEditMode,
    editModalConfig,
    openEditModal,
    closeEditModal,
    onSavedSettings,
    onSavedPackage,
    onSavedService,
    onSavedShowcase,
    drawerPackage,
    closePackageDrawer,
    contactModal,
    openContactModal,
    closeContactModal,
    jumpToBriefFromContact,
    toasts,
    showToast,
    removeToast,
  } = useServiceGuide();

  return (
    <>
      {/* ==================== EDIT MODE TOP BAR ==================== */}
      <div className={`edit-banner${isEditing ? '' : ' hidden'}`} id="editBanner">
        <div className="edit-banner-left">
          <span className="edit-dot" />
          <strong>Chế độ Chỉnh sửa (d.artphan)</strong>
          <span style={{ color: '#a1a1aa' }}>· Lưu trực tiếp (Local DB / Supabase)</span>
        </div>
        <div className="edit-banner-actions">
          <button
            type="button"
            className="btn-eb"
            onClick={() => openEditModal({ kind: 'settings' })}
          >
            <span className="ms" style={{ fontSize: 15 }}>
              tune
            </span>{' '}
            Sửa thông tin chung & 5 kênh
          </button>
          <button type="button" className="btn-eb" onClick={exitEditMode}>
            <span className="ms" style={{ fontSize: 15 }}>
              visibility
            </span>{' '}
            Xem như khách
          </button>
        </div>
      </div>

      {/* ==================== STICKY NAVBAR (z-index: 30) ==================== */}
      <nav className="nav">
        <div className="nav-inner">
          <Link href="/" className="brand">
            d.artphan <span>Senior Graphic Designer</span>
          </Link>

          <div className="nav-links">
            {NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href === '/projects' && pathname?.startsWith('/projects/'));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-link${isActive ? ' active' : ''}`}
                >
                  {item.label}
                </Link>
              );
            })}
            <button
              type="button"
              className="nav-cta"
              onClick={() => openContactModal('', { source: 'navbar' })}
            >
              <span className="ms" style={{ fontSize: 16 }}>
                forum
              </span>{' '}
              Liên hệ
            </button>
          </div>
        </div>

        <div className="nav-mobile-bar">
          {MOBILE_NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href === '/projects' && pathname?.startsWith('/projects/'));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-mobile-link${isActive ? ' active' : ''}`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* ==================== PAGE CONTENT ==================== */}
      <main className="container">{children}</main>

      {/* ==================== SHARED FOOTER ==================== */}
      <footer id="footerText">{settingsMap.footer_text || DEFAULT_FOOTER_TEXT}</footer>

      {/* ==================== CONTEXTUAL TASK BAR (BOTTOM) ==================== */}
      <div
        className="contextual-task-bar"
        id="contextualTaskBar"
        role="region"
        aria-label="Chuyển đổi chế độ chỉnh sửa"
      >
        <span className="ctb-status">
          <span className={`ctb-dot${isEditing ? ' active' : ''}`} />
          <span className="ctb-label-text">{isEditing ? 'Edit Mode' : 'Chế độ Khách'}</span>
        </span>

        {isEditing ? (
          <>
            <span className="ctb-sep" />
            {pathname?.startsWith('/projects') ? (
              <button
                type="button"
                className="ctb-btn"
                onClick={() => openEditModal({ kind: 'showcase', item: null })}
              >
                <span className="ms" style={{ fontSize: 15 }}>
                  add_photo_alternate
                </span>
                Dự án
              </button>
            ) : pathname === '/pricing' ? (
              <>
                <button
                  type="button"
                  className="ctb-btn"
                  onClick={() => openEditModal({ kind: 'package', item: null })}
                >
                  <span className="ms" style={{ fontSize: 15 }}>
                    add
                  </span>
                  Gói
                </button>
                <button
                  type="button"
                  className="ctb-btn"
                  onClick={() => openEditModal({ kind: 'service', item: null })}
                >
                  <span className="ms" style={{ fontSize: 15 }}>
                    add
                  </span>
                  Giá lẻ
                </button>
              </>
            ) : (
              <button
                type="button"
                className="ctb-btn"
                onClick={() => openEditModal({ kind: 'settings' })}
              >
                <span className="ms" style={{ fontSize: 15 }}>
                  tune
                </span>
                Sửa chung
              </button>
            )}
            <button type="button" className="ctb-btn primary" onClick={exitEditMode}>
              <span className="ms" style={{ fontSize: 15 }}>
                visibility
              </span>
              Chế độ Khách
            </button>
          </>
        ) : (
          <>
            <span className="ctb-sep" />
            <button
              type="button"
              className="ctb-btn primary"
              id="ctbToggleEdit"
              onClick={openPinModal}
            >
              <span className="ms" style={{ fontSize: 15 }}>
                edit_square
              </span>
              Bật Edit Mode
            </button>
          </>
        )}
      </div>

      {/* ==================== GLOBAL OVERLAYS & LAYERS ==================== */}
      <PackageDrawer
        pkg={drawerPackage}
        onClose={closePackageDrawer}
        onOpenContact={(pkg) =>
          openContactModal(`[Gói] ${pkg.package_name}`, {
            source: 'package_drawer',
            briefContext: {
              label: `[Gói] ${pkg.package_name}`,
              category: pkg.category_name,
              packageId: pkg.package_id,
            },
          })
        }
      />

      <AddonsModal />
      <ProjectDetailModal />

      <PinModal
        open={pinModalOpen}
        onClose={closePinModal}
        onSuccess={unlockEditMode}
        onShowToast={showToast}
      />

      <EditModal
        config={editModalConfig}
        allCats={allCats}
        activeCat=""
        settingsMap={settingsMap}
        onClose={closeEditModal}
        onSavedSettings={onSavedSettings}
        onSavedPackage={onSavedPackage}
        onSavedService={onSavedService}
        onSavedShowcase={onSavedShowcase}
        onShowToast={showToast}
      />

      <ContactModal
        state={contactModal}
        settingsMap={settingsMap}
        onClose={closeContactModal}
        onJumpToBrief={jumpToBriefFromContact}
        onShowToast={showToast}
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}

export default function AppShell({
  initialData,
  initialIsAdmin = false,
  children,
}: {
  initialData: BootstrapPayload;
  initialIsAdmin?: boolean;
  children: ReactNode;
}) {
  return (
    <ServiceGuideProvider initialData={initialData} initialIsAdmin={initialIsAdmin}>
      <AppShellInner>{children}</AppShellInner>
    </ServiceGuideProvider>
  );
}
