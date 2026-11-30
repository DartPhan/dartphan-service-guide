'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { CORE_DISCIPLINES, parseWorkflowSteps } from '@/lib/constants';
import { useServiceGuide } from './AppShellContext';

const PRINCIPLES = [
  {
    icon: 'payments',
    title: 'Đơn giá NET minh bạch theo Scope',
    desc: 'Chi phí được xác định rõ theo phạm vi công việc ngay từ đầu, không phát sinh phụ phí ngoài thỏa thuận.',
  },
  {
    icon: 'account_balance_wallet',
    title: 'Thanh toán 50% / 50%',
    desc: '50% Deposit trước khi khởi động dự án và 50% Final Payment trước khi bàn giao bộ file hoàn chỉnh.',
  },
  {
    icon: 'tune',
    title: 'Chỉnh sửa rõ ràng theo giai đoạn',
    desc: 'Concept (1 vòng), Sketch / Phát triển (1–2 vòng), Hoàn thiện & Ứng dụng (0–1 vòng) để đảm bảo tiến độ.',
  },
  {
    icon: 'folder_zip',
    title: 'Bàn giao File sử dụng & File thiết kế gốc',
    desc: 'Bao gồm Export Files và Source Files theo gói đã chốt, không phụ thu thêm chi phí bàn giao.',
  },
];

export default function AboutView() {
  const { settingsMap, openContactModal } = useServiceGuide();
  const workflowSteps = useMemo(
    () => parseWorkflowSteps(settingsMap.drawer_workflow_steps),
    [settingsMap.drawer_workflow_steps]
  );

  return (
    <div className="about-stack">
      <header className="page-head" style={{ marginBottom: 4 }}>
        <div>
          <span className="project-cat-tag" style={{ marginBottom: 10 }}>
            Senior Graphic Designer
          </span>
          <h1>Đạt Phan (d.artphan)</h1>
          <p
            style={{
              margin: '10px 0 0',
              fontSize: 15,
              color: 'var(--text-secondary)',
              maxWidth: 680,
            }}
          >
            Thiết kế giải pháp hình ảnh có cấu trúc cho thương hiệu, sàn thương mại điện tử và chiến
            dịch truyền thông — tối ưu đồng thời thẩm mỹ thị giác và khả năng ứng dụng thực tế.
          </p>
        </div>
      </header>

      {/* NĂNG LỰC CỐT LÕI */}
      <section className="about-panel">
        <h2>Năng lực chuyên môn cốt lõi</h2>
        <div className="disciplines-grid">
          {CORE_DISCIPLINES.map((item) => (
            <Link
              key={item.title}
              href={`/pricing?cat=${encodeURIComponent(item.slug)}`}
              className="discipline-item"
            >
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* QUY TRÌNH TIÊU CHUẨN (Đồng bộ từ settings) */}
      <section className="about-panel" id="about-workflow">
        <h2>Quy trình {workflowSteps.length} bước tiêu chuẩn</h2>
        <div className="workflow-grid">
          {workflowSteps.map((step, i) => (
            <div className="wf-step" key={step.id} style={{ alignItems: 'flex-start' }}>
              <span className="wf-num" style={{ marginTop: 1 }}>
                {i + 1}
              </span>
              <div>
                <div style={{ fontWeight: 600, color: 'var(--text)' }}>{step.title}</div>
                {step.desc ? (
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    {step.desc}
                  </div>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* NGUYÊN TẮC HỢP TÁC */}
      <section className="about-panel" id="about-principles">
        <h2>Nguyên tắc hợp tác</h2>
        <div className="principles-grid">
          {PRINCIPLES.map((item) => (
            <div className="principle-card" key={item.title}>
              <span className="principle-icon">
                <span className="ms" style={{ fontSize: 18 }}>
                  {item.icon}
                </span>
              </span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA FOOTER */}
      <section className="about-cta-panel">
        <div>
          <h2 style={{ margin: '0 0 4px', fontSize: 18 }}>Sẵn sàng cho dự án tiếp theo?</h2>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Tham khảo khung đầu tư theo gói hoặc trao đổi trực tiếp về Scope riêng.
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <Link
            href="/pricing"
            className="btn-outline"
            style={{
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            Xem khung giá & gói dịch vụ{' '}
            <span className="ms" style={{ fontSize: 16 }}>
              arrow_forward
            </span>
          </Link>
          <button
            type="button"
            className="nav-cta"
            onClick={() =>
              openContactModal('trao đổi về dự án thiết kế mới', { source: 'about_cta' })
            }
          >
            <span className="ms" style={{ fontSize: 16 }}>
              forum
            </span>{' '}
            Liên hệ trao đổi
          </button>
        </div>
      </section>
    </div>
  );
}
