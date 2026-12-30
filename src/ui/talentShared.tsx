// Phần dùng chung của tab Trấn Phái (giao diện cũ theo Lối và cây vòng tròn): đường icon, lớp màu hệ, hộp xác nhận tẩy điểm / đổi Lối.
import { useEffect } from 'preact/hooks';
import type { LaneChip, LoiView } from './talentModel';

export const loiIcon = (key: string, k: string) => `icons/talent/${key}_${k}.svg`;
export const elClass = (el: string) => `el-${el}`;

/** Hộp xác nhận 1 bước: tẩy điểm (`to` rỗng) hoặc đổi Lối (`to` = Lối mới); cả hai miễn phí, giữ ⭐ và đồ (US-091-8, US-092-5). */
export function ResetDialog({ v, to, onOk, onCancel }: { v: LoiView; to?: LaneChip; onOk: () => void; onCancel: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onCancel();
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [onCancel]);
  const from = v.lanes.find((l) => l.chosen) ?? v.lanes[0]!;
  return (
    <div class={`tp-veil ${elClass(v.el)}`} onPointerDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div class="tp-dlg" role="dialog" aria-label={to ? 'Đổi Lối Trấn Phái' : 'Tẩy điểm Trấn Phái'} data-testid={to ? 'talent-swap-confirm' : 'talent-reset-confirm'}>
        <div class="row">
          {to ? (
            <>
              <img src={loiIcon(from.key, 'loi')} alt="" />
              <span class="big" aria-hidden="true">⇄</span>
              <img src={loiIcon(to.key, 'loi')} alt="" />
            </>
          ) : (
            <>
              <span class="big" aria-hidden="true">↺</span>
              <img src={loiIcon(v.key, 'loi')} alt="" />
              <span class="tp-pips" aria-hidden="true">
                {Array.from({ length: Math.min(3, v.spent) }, (_, i) => <i key={i} class="tp-pip spent" />)}
                <span class="arrow">→</span>
                {Array.from({ length: Math.min(3, v.spent) }, (_, i) => <i key={i} class="tp-pip free" />)}
              </span>
            </>
          )}
        </div>
        <h3>{to ? 'Đổi Lối?' : 'Tẩy điểm?'}</h3>
        <div class="keep">
          <span>🪙 Miễn phí</span>
          <span>⭐ Giữ nguyên</span>
          <span>🎒 Giữ đồ</span>
        </div>
        <div class="btns">
          <button class="tp-btn buy" data-nav data-testid={to ? 'talent-swap-ok' : 'talent-reset-ok'} aria-label={to ? 'Đổi Lối' : 'Tẩy điểm'} onClick={onOk}>{to ? '⇄ Đổi' : '↺ Tẩy'}</button>
          <button class="tp-btn" data-nav data-testid={to ? 'talent-swap-cancel' : 'talent-reset-cancel'} aria-label="Thôi" onClick={onCancel}>✖ Thôi</button>
        </div>
      </div>
    </div>
  );
}
