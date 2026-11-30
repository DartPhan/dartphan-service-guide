'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { trackEvent } from '@/lib/analytics';
import { getPackageSlug } from '@/lib/constants';
import type {
  BootstrapPayload,
  DbPackage,
  DbService,
  DbSetting,
  DbShowcase,
} from '@/lib/types';
import type { ContactModalState } from './ContactModal';
import type { EditModalConfig } from './EditModal';
import type { ToastItem, ToastType } from './ToastContainer';

export interface BriefContextItem {
  label: string;
  category?: string;
  packageId?: string;
}

export interface OpenContactOptions {
  rawMessage?: boolean;
  title?: string;
  subtitle?: string;
  hideBriefBridge?: boolean;
  briefContext?: BriefContextItem | null;
  source?: string;
}

interface ServiceGuideContextValue {
  settings: DbSetting[];
  settingsMap: Record<string, string>;
  packages: DbPackage[];
  services: DbService[];
  showcases: DbShowcase[];
  allCats: string[];
  isEditing: boolean;
  pinModalOpen: boolean;
  openPinModal: () => void;
  closePinModal: () => void;
  unlockEditMode: () => Promise<void>;
  exitEditMode: () => Promise<void>;
  editModalConfig: EditModalConfig;
  openEditModal: (cfg: EditModalConfig) => void;
  closeEditModal: () => void;
  onSavedSettings: (updates: Record<string, string>) => void;
  onSavedPackage: (item: DbPackage) => void;
  onReorderedPackages: (updates: Array<{ package_id: string; sort_order: number }>) => void;
  onSavedService: (item: DbService) => void;
  onSavedShowcase: (item: DbShowcase) => void;
  confirmDeletePackage: (pkgId: string) => Promise<void>;
  confirmDeleteService: (srvId: string) => Promise<void>;
  confirmDeleteShowcase: (shwId: string) => Promise<void>;
  drawerPackage: DbPackage | null;
  openPackageDrawer: (packageId: string, opts?: { silentHistory?: boolean }) => void;
  closePackageDrawer: () => void;
  addonsModalOpen: boolean;
  addonsInitialCat: string;
  openAddonsModal: (initialCat?: string) => void;
  closeAddonsModal: () => void;
  projectModalItem: DbShowcase | null;
  openProjectModal: (item: DbShowcase) => void;
  closeProjectModal: () => void;
  contactModal: ContactModalState;
  openContactModal: (contextText?: string, opts?: OpenContactOptions) => void;
  closeContactModal: () => void;
  jumpToBriefFromContact: () => void;
  briefContext: BriefContextItem | null;
  setBriefContext: (ctx: BriefContextItem | null) => void;
  toasts: ToastItem[];
  showToast: (title: string, message?: string, type?: ToastType, duration?: number) => void;
  removeToast: (id: number) => void;
}

const ServiceGuideContext = createContext<ServiceGuideContextValue | null>(null);

export function useServiceGuide() {
  const ctx = useContext(ServiceGuideContext);
  if (!ctx) {
    throw new Error('useServiceGuide must be used inside ServiceGuideProvider');
  }
  return ctx;
}

function isActiveRecord(status?: string): boolean {
  return String(status || 'Active').trim().toLowerCase() !== 'inactive';
}

function sortByOrderAndId<T extends { sort_order?: number }>(
  list: T[],
  getId: (item: T) => string
): T[] {
  return [...list].sort((a, b) => {
    const diff = (a.sort_order ?? 100) - (b.sort_order ?? 100);
    return diff !== 0 ? diff : getId(a).localeCompare(getId(b));
  });
}

function EditParamWatcher({
  isEditing,
  suppressAutoPinRef,
  onRequirePin,
}: {
  isEditing: boolean;
  suppressAutoPinRef: React.MutableRefObject<boolean>;
  onRequirePin: () => void;
}) {
  const searchParams = useSearchParams();

  useEffect(() => {
    const requestedEdit = searchParams?.get('edit') === '1';
    if (!requestedEdit) {
      suppressAutoPinRef.current = false;
      return;
    }

    if (requestedEdit && !isEditing && !suppressAutoPinRef.current) {
      onRequirePin();
    }
  }, [isEditing, onRequirePin, searchParams, suppressAutoPinRef]);

  return null;
}

export function ServiceGuideProvider({
  initialData,
  initialIsAdmin = false,
  children,
}: {
  initialData: BootstrapPayload;
  initialIsAdmin?: boolean;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [settings, setSettings] = useState<DbSetting[]>(() => initialData.settings || []);
  const [rawPackages, setRawPackages] = useState<DbPackage[]>(() => initialData.packages || []);
  const [rawServices, setRawServices] = useState<DbService[]>(() => initialData.services || []);
  const [showcases, setShowcases] = useState<DbShowcase[]>(() => initialData.showcases || []);

  // Admin / Edit state backed by server-side HttpOnly cookie
  const [isEditing, setIsEditing] = useState(initialIsAdmin);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [editModalConfig, setEditModalConfig] = useState<EditModalConfig>(null);
  const suppressAutoPinRef = useRef(false);

  // Overlays
  const [drawerPackageId, setDrawerPackageId] = useState<string | null>(null);
  const [addonsModalOpen, setAddonsModalOpen] = useState(false);
  const [addonsInitialCat, setAddonsInitialCat] = useState('');
  const [projectModalItem, setProjectModalItem] = useState<DbShowcase | null>(null);

  const [contactModal, setContactModal] = useState<ContactModalState>({
    open: false,
    contextMessage: '',
    title: 'Liên hệ d.artphan',
    subtitle: 'Chọn kênh thuận tiện nhất để gửi tin nhắn cho mình',
    hideBriefBridge: false,
  });

  // Brief context preserved across PackageDrawer/Project/Addons -> ContactModal -> /pricing#briefSection
  const [pendingBriefContext, setPendingBriefContext] = useState<BriefContextItem | null>(null);
  const [briefContext, setBriefContext] = useState<BriefContextItem | null>(null);

  // Mobile Back Button History Tracking
  const overlayHistoryDepthRef = useRef(0);
  const ignoringPopstateRef = useRef(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastIdRef = useRef(0);

  const showToast = useCallback(
    (title: string, message = '', type: ToastType = 'info', duration = 4000) => {
      const id = ++toastIdRef.current;
      setToasts((prev) => [...prev, { id, title, message, type, duration }]);
    },
    []
  );

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushOverlayHistory = useCallback((overlayName: string) => {
    if (typeof window === 'undefined') return;
    window.history.pushState(
      { ...(window.history.state || {}), __dartphanOverlay: overlayName },
      ''
    );
    overlayHistoryDepthRef.current += 1;
  }, []);

  const consumeOverlayHistoryOnClose = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (overlayHistoryDepthRef.current > 0) {
      overlayHistoryDepthRef.current -= 1;
      ignoringPopstateRef.current = true;
      window.history.back();
    }
  }, []);

  const fetchBootstrap = useCallback(async (includeInactive = false) => {
    try {
      const url = includeInactive ? '/api/bootstrap?include_inactive=1' : '/api/bootstrap';
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as BootstrapPayload;
      setSettings(data.settings || []);
      setRawPackages(data.packages || []);
      setRawServices(data.services || []);
      setShowcases(data.showcases || []);
    } catch {
      // Keep existing SSR hydrated state
    }
  }, []);

  const stripEditQueryParam = useCallback(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.has('edit')) {
      params.delete('edit');
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname || '/', { scroll: false });
    }
  }, [pathname, router]);

  const openPinModal = useCallback(() => {
    setPinModalOpen((prev) => {
      if (!prev) pushOverlayHistory('pinModal');
      return true;
    });
  }, [pushOverlayHistory]);

  const closePinModal = useCallback(() => {
    suppressAutoPinRef.current = true;
    setPinModalOpen(false);
    consumeOverlayHistoryOnClose();
    stripEditQueryParam();
  }, [consumeOverlayHistoryOnClose, stripEditQueryParam]);

  const unlockEditMode = useCallback(async () => {
    setIsEditing(true);
    setPinModalOpen(false);
    consumeOverlayHistoryOnClose();
    await fetchBootstrap(true);
    showToast(
      'Đã mở khóa Chế độ Chỉnh sửa',
      'Phiên bảo mật HttpOnly Cookie sẽ được giữ giữa các trang.',
      'success'
    );
  }, [consumeOverlayHistoryOnClose, fetchBootstrap, showToast]);

  const exitEditMode = useCallback(async () => {
    suppressAutoPinRef.current = true;
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } catch {
      // ignore network error on logout
    }
    setIsEditing(false);
    setEditModalConfig(null);
    overlayHistoryDepthRef.current = 0;
    stripEditQueryParam();
    await fetchBootstrap(false);
    showToast(
      'Đã chuyển sang chế độ xem khách',
      'Dữ liệu nháp chưa lưu đã được ẩn.',
      'info'
    );
  }, [fetchBootstrap, showToast, stripEditQueryParam]);

  // Sync body.is-editing class
  useEffect(() => {
    document.body.classList.toggle('is-editing', isEditing);
    return () => {
      document.body.classList.remove('is-editing');
    };
  }, [isEditing]);

  // Sync body.locked class across all drawers & modals
  useEffect(() => {
    const anyOpen =
      contactModal.open ||
      Boolean(editModalConfig) ||
      pinModalOpen ||
      addonsModalOpen ||
      Boolean(projectModalItem) ||
      Boolean(drawerPackageId);
    document.body.classList.toggle('locked', anyOpen);
    return () => {
      document.body.classList.remove('locked');
    };
  }, [
    contactModal.open,
    editModalConfig,
    pinModalOpen,
    addonsModalOpen,
    projectModalItem,
    drawerPackageId,
  ]);

  const closeTopmostOverlay = useCallback(
    (syncHistory: boolean) => {
      if (contactModal.open) {
        setContactModal((prev) => ({ ...prev, open: false }));
        if (syncHistory) consumeOverlayHistoryOnClose();
        return true;
      }
      if (editModalConfig) {
        setEditModalConfig(null);
        if (syncHistory) consumeOverlayHistoryOnClose();
        return true;
      }
      if (pinModalOpen) {
        suppressAutoPinRef.current = true;
        setPinModalOpen(false);
        if (syncHistory) consumeOverlayHistoryOnClose();
        stripEditQueryParam();
        return true;
      }
      if (addonsModalOpen) {
        setAddonsModalOpen(false);
        if (syncHistory) consumeOverlayHistoryOnClose();
        return true;
      }
      if (projectModalItem) {
        setProjectModalItem(null);
        if (syncHistory) consumeOverlayHistoryOnClose();
        return true;
      }
      if (drawerPackageId) {
        setDrawerPackageId(null);
        if (syncHistory) consumeOverlayHistoryOnClose();
        return true;
      }
      return false;
    },
    [
      addonsModalOpen,
      consumeOverlayHistoryOnClose,
      contactModal.open,
      drawerPackageId,
      editModalConfig,
      pinModalOpen,
      projectModalItem,
      stripEditQueryParam,
    ]
  );

  // Escape key & Browser Mobile Back (popstate) closes topmost overlay
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      closeTopmostOverlay(true);
    };

    const onPopState = () => {
      if (ignoringPopstateRef.current) {
        ignoringPopstateRef.current = false;
        return;
      }
      if (overlayHistoryDepthRef.current > 0) {
        overlayHistoryDepthRef.current -= 1;
      }
      closeTopmostOverlay(false);
    };

    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('popstate', onPopState);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('popstate', onPopState);
    };
  }, [closeTopmostOverlay]);

  const settingsMap = useMemo(() => {
    const map: Record<string, string> = {};
    settings.forEach((s) => {
      map[s.setting_key] = s.value;
    });
    return map;
  }, [settings]);

  const packages = useMemo(() => {
    const sorted = sortByOrderAndId(rawPackages, (p) => p.package_id);
    return isEditing ? sorted : sorted.filter((p) => isActiveRecord(p.status));
  }, [isEditing, rawPackages]);

  const services = useMemo(() => {
    const sorted = sortByOrderAndId(rawServices, (s) => s.service_id);
    return isEditing ? sorted : sorted.filter((s) => isActiveRecord(s.status));
  }, [isEditing, rawServices]);

  const allCats = useMemo(() => {
    return [
      ...new Set(
        [
          ...packages.map((p) => p.category_name),
          ...services.map((s) => s.category_name),
          ...showcases.map((sh) => sh.category_name),
        ].filter(Boolean)
      ),
    ];
  }, [packages, services, showcases]);

  const drawerPackage = useMemo(
    () => (drawerPackageId ? packages.find((p) => p.package_id === drawerPackageId) || null : null),
    [drawerPackageId, packages]
  );

  const openPackageDrawer = useCallback(
    (packageId: string, opts: { silentHistory?: boolean } = {}) => {
      const target = rawPackages.find((p) => p.package_id === packageId);
      setDrawerPackageId((prev) => {
        if (!prev && !opts.silentHistory) pushOverlayHistory('drawer');
        return packageId;
      });
      if (target) {
        trackEvent('package_drawer_open', {
          package_id: target.package_id,
          package_name: target.package_name,
          slug: getPackageSlug(target),
        });
      }
    },
    [pushOverlayHistory, rawPackages]
  );

  const closePackageDrawer = useCallback(() => {
    setDrawerPackageId(null);
    consumeOverlayHistoryOnClose();
  }, [consumeOverlayHistoryOnClose]);

  const openAddonsModal = useCallback(
    (initialCat = '') => {
      setAddonsInitialCat(initialCat);
      setAddonsModalOpen((prev) => {
        if (!prev) pushOverlayHistory('addons');
        return true;
      });
    },
    [pushOverlayHistory]
  );

  const closeAddonsModal = useCallback(() => {
    setAddonsModalOpen(false);
    consumeOverlayHistoryOnClose();
  }, [consumeOverlayHistoryOnClose]);

  const openProjectModal = useCallback(
    (item: DbShowcase) => {
      setProjectModalItem((prev) => {
        if (!prev) pushOverlayHistory('project');
        return item;
      });
    },
    [pushOverlayHistory]
  );

  const closeProjectModal = useCallback(() => {
    setProjectModalItem(null);
    consumeOverlayHistoryOnClose();
  }, [consumeOverlayHistoryOnClose]);

  const openEditModal = useCallback(
    (cfg: EditModalConfig) => {
      setEditModalConfig((prev) => {
        if (!prev && cfg) pushOverlayHistory('editModal');
        return cfg;
      });
    },
    [pushOverlayHistory]
  );

  const closeEditModal = useCallback(() => {
    setEditModalConfig(null);
    consumeOverlayHistoryOnClose();
  }, [consumeOverlayHistoryOnClose]);

  const openContactModal = useCallback(
    (contextText = '', opts: OpenContactOptions = {}) => {
      const isRaw = Boolean(opts.rawMessage);
      const msg = contextText
        ? isRaw
          ? contextText
          : `Chào Đạt, mình quan tâm ${contextText}`
        : '';

      setPendingBriefContext(opts.briefContext !== undefined ? opts.briefContext : null);
      setContactModal((prev) => {
        if (!prev.open) pushOverlayHistory('contactModal');
        return {
          open: true,
          contextMessage: msg,
          title: opts.title || 'Liên hệ d.artphan',
          subtitle: opts.subtitle || 'Chọn kênh thuận tiện nhất để gửi tin nhắn cho mình',
          hideBriefBridge: Boolean(opts.hideBriefBridge),
        };
      });
      trackEvent('contact_modal_open', {
        source: opts.source || (contextText ? 'context' : 'navbar'),
        has_context: Boolean(msg),
      });
    },
    [pushOverlayHistory]
  );

  const closeContactModal = useCallback(() => {
    setContactModal((prev) => ({ ...prev, open: false }));
    consumeOverlayHistoryOnClose();
  }, [consumeOverlayHistoryOnClose]);

  const jumpToBriefFromContact = useCallback(() => {
    if (pendingBriefContext) {
      setBriefContext(pendingBriefContext);
    }
    overlayHistoryDepthRef.current = 0;
    setContactModal((prev) => ({ ...prev, open: false }));
    setDrawerPackageId(null);
    setAddonsModalOpen(false);
    setProjectModalItem(null);

    if (pathname === '/pricing') {
      document.getElementById('briefSection')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      router.push('/pricing#briefSection');
    }
  }, [pathname, pendingBriefContext, router]);

  const onSavedSettings = useCallback((updates: Record<string, string>) => {
    setSettings((prev) => {
      const next = [...prev];
      Object.entries(updates).forEach(([k, v]) => {
        const idx = next.findIndex((s) => s.setting_key === k);
        if (idx >= 0) next[idx] = { ...next[idx], value: v };
        else next.push({ setting_key: k, value: v });
      });
      return next;
    });
  }, []);

  const onSavedPackage = useCallback((saved: DbPackage) => {
    setRawPackages((prev) => {
      const idx = prev.findIndex((x) => x.package_id === saved.package_id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [...prev, saved];
    });
  }, []);

  const onReorderedPackages = useCallback(
    (updates: Array<{ package_id: string; sort_order: number }>) => {
      const orderMap = new Map(updates.map((u) => [u.package_id, u.sort_order]));
      setRawPackages((prev) =>
        prev.map((p) => {
          const nextOrder = orderMap.get(p.package_id);
          return typeof nextOrder === 'number' ? { ...p, sort_order: nextOrder } : p;
        })
      );
    },
    []
  );

  const onSavedService = useCallback((saved: DbService) => {
    setRawServices((prev) => {
      const idx = prev.findIndex((x) => x.service_id === saved.service_id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [...prev, saved];
    });
  }, []);

  const onSavedShowcase = useCallback((saved: DbShowcase) => {
    setShowcases((prev) => {
      const idx = prev.findIndex((x) => x.showcase_id === saved.showcase_id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [...prev, saved];
    });
  }, []);

  const confirmDeletePackage = useCallback(
    async (pkgId: string) => {
      if (!confirm('Xóa gói dịch vụ này khỏi hệ thống?')) return;
      try {
        const res = await fetch(`/api/admin/packages?package_id=${encodeURIComponent(pkgId)}`, {
          method: 'DELETE',
        });
        const data = (await res.json()) as { success?: boolean; error?: string };
        if (res.status === 401) {
          setIsEditing(false);
          throw new Error(data.error || 'Phiên hết hạn. Vui lòng nhập lại mã PIN.');
        }
        if (!res.ok || !data.success) throw new Error(data.error || 'Không thể xóa gói.');
        setRawPackages((prev) => prev.filter((x) => x.package_id !== pkgId));
        if (drawerPackageId === pkgId) setDrawerPackageId(null);
        showToast('Đã xóa gói dịch vụ', '', 'warning');
      } catch (err) {
        showToast(
          'Lỗi khi xóa',
          err instanceof Error ? err.message : 'Lỗi không xác định',
          'error'
        );
      }
    },
    [drawerPackageId, showToast]
  );

  const confirmDeleteService = useCallback(
    async (srvId: string) => {
      if (!confirm('Xóa hạng mục lẻ này khỏi hệ thống?')) return;
      try {
        const res = await fetch(`/api/admin/services?service_id=${encodeURIComponent(srvId)}`, {
          method: 'DELETE',
        });
        const data = (await res.json()) as { success?: boolean; error?: string };
        if (res.status === 401) {
          setIsEditing(false);
          throw new Error(data.error || 'Phiên hết hạn. Vui lòng nhập lại mã PIN.');
        }
        if (!res.ok || !data.success) throw new Error(data.error || 'Không thể xóa hạng mục.');
        setRawServices((prev) => prev.filter((x) => x.service_id !== srvId));
        showToast('Đã xóa hạng mục lẻ', '', 'warning');
      } catch (err) {
        showToast(
          'Lỗi khi xóa',
          err instanceof Error ? err.message : 'Lỗi không xác định',
          'error'
        );
      }
    },
    [showToast]
  );

  const confirmDeleteShowcase = useCallback(
    async (shwId: string) => {
      if (!confirm('Xóa dự án Showcase này?')) return;
      try {
        const res = await fetch(
          `/api/admin/showcases?showcase_id=${encodeURIComponent(shwId)}`,
          {
            method: 'DELETE',
          }
        );
        const data = (await res.json()) as { success?: boolean; error?: string };
        if (res.status === 401) {
          setIsEditing(false);
          throw new Error(data.error || 'Phiên hết hạn. Vui lòng nhập lại mã PIN.');
        }
        if (!res.ok || !data.success) throw new Error(data.error || 'Không thể xóa dự án.');
        setShowcases((prev) => prev.filter((x) => x.showcase_id !== shwId));
        if (projectModalItem?.showcase_id === shwId) setProjectModalItem(null);
        showToast('Đã xóa dự án Showcase', '', 'warning');
      } catch (err) {
        showToast(
          'Lỗi khi xóa',
          err instanceof Error ? err.message : 'Lỗi không xác định',
          'error'
        );
      }
    },
    [projectModalItem, showToast]
  );

  const value: ServiceGuideContextValue = {
    settings,
    settingsMap,
    packages,
    services,
    showcases,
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
    onReorderedPackages,
    onSavedService,
    onSavedShowcase,
    confirmDeletePackage,
    confirmDeleteService,
    confirmDeleteShowcase,
    drawerPackage,
    openPackageDrawer,
    closePackageDrawer,
    addonsModalOpen,
    addonsInitialCat,
    openAddonsModal,
    closeAddonsModal,
    projectModalItem,
    openProjectModal,
    closeProjectModal,
    contactModal,
    openContactModal,
    closeContactModal,
    jumpToBriefFromContact,
    briefContext,
    setBriefContext,
    toasts,
    showToast,
    removeToast,
  };

  return (
    <ServiceGuideContext.Provider value={value}>
      <Suspense fallback={null}>
        <EditParamWatcher
          isEditing={isEditing}
          suppressAutoPinRef={suppressAutoPinRef}
          onRequirePin={openPinModal}
        />
      </Suspense>
      {children}
    </ServiceGuideContext.Provider>
  );
}
