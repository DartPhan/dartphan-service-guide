'use client';

import { useMemo, useState } from 'react';
import { fmtVnd, getServiceNumericRate } from '@/lib/constants';
import { useServiceGuide } from './AppShellContext';

function AddonsModalBody({ initialCat }: { initialCat: string }) {
  const {
    services,
    isEditing,
    openEditModal,
    confirmDeleteService,
    openContactModal,
    closeAddonsModal,
  } = useServiceGuide();

  const serviceCats = useMemo(
    () => [...new Set(services.map((s) => s.category_name).filter(Boolean))],
    [services]
  );

  const [selectedCat, setSelectedCat] = useState(() =>
    initialCat && serviceCats.includes(initialCat) ? initialCat : 'ALL'
  );

  const activeCat =
    selectedCat === 'ALL' || serviceCats.includes(selectedCat) ? selectedCat : 'ALL';

  const filteredServices = useMemo(
    () =>
      activeCat === 'ALL' ? services : services.filter((s) => s.category_name === activeCat),
    [services, activeCat]
  );

  return (
    <div className="modal-card wide-card">
      <div className="modal-head">
        <div>
          <h3>Bảng giá thiết kế lẻ</h3>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            Đơn giá NET tham khảo theo từng hạng mục cụ thể
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="btn-add-inline edit-only"
            onClick={() =>
              openEditModal({
                kind: 'service',
                item: null,
              })
            }
          >
            <span className="ms" style={{ fontSize: 16 }}>
              add
            </span>{' '}
            Thêm hạng mục lẻ
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={closeAddonsModal}
            aria-label="Đóng"
          >
            <span className="ms">close</span>
          </button>
        </div>
      </div>

      <div className="modal-body">
        <div className="f-chip-group" style={{ marginBottom: 4 }}>
          <button
            type="button"
            className={`tq-chip${activeCat === 'ALL' ? ' active' : ''}`}
            onClick={() => setSelectedCat('ALL')}
          >
            Tất cả ({services.length})
          </button>
          {serviceCats.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`tq-chip${activeCat === cat ? ' active' : ''}`}
              onClick={() => setSelectedCat(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div>
          {!filteredServices.length ? (
            <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              Chưa có hạng mục lẻ nào trong nhóm này.
            </div>
          ) : (
            filteredServices.map((s) => {
              const rate = getServiceNumericRate(s);
              const isInactive = String(s.status || 'Active').toLowerCase() === 'inactive';

              return (
                <div className="addon-row" key={s.service_id}>
                  <div>
                    <div className="addon-name">
                      {s.service_name}
                      {activeCat === 'ALL' ? (
                        <span style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: 12 }}>
                          {' '}
                          · {s.category_name}
                        </span>
                      ) : null}
                      {isEditing && isInactive ? (
                        <span className="status-pill-inactive" style={{ marginLeft: 6 }}>
                          Inactive
                        </span>
                      ) : null}
                    </div>
                    <div className="addon-desc">{s.client_explanation || s.scope_notes || ''}</div>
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
                      title="Sửa hạng mục"
                    >
                      <span className="ms" style={{ fontSize: 15 }}>
                        edit
                      </span>
                    </button>
                    <button
                      type="button"
                      className="mini-icon-btn del edit-only"
                      onClick={() => confirmDeleteService(s.service_id)}
                      title="Xóa hạng mục"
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
                          source: 'addons_modal',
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
          )}
        </div>
      </div>
    </div>
  );
}

export default function AddonsModal() {
  const { addonsModalOpen, addonsInitialCat, closeAddonsModal } = useServiceGuide();

  return (
    <div
      className={`modal-backdrop sub-modal-layer${addonsModalOpen ? '' : ' hidden'}`}
      id="addonsModal"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAddonsModal();
      }}
    >
      {addonsModalOpen ? (
        <AddonsModalBody key={addonsInitialCat || 'all'} initialCat={addonsInitialCat} />
      ) : null}
    </div>
  );
}
