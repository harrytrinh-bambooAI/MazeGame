// #62 / #57 (NGAN-GON-103): mảnh của khung «Chạm một món» — chip Chiến lực, dòng bộ thu gọn, vùng cuộn mờ đáy.
import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import type { EquipCompare } from '@/domain/autoequip/autoequip';
import { SET_TIER_LIVE, setBonusTable, type SetStatus } from '@/domain/items/equipment';
import { SetTierMark } from './setBenefits';
import './itemDetail.css';

/** AC-103G-62-3: % so Chiến lực đang có. «=» chỉ khi bằng thật (cùng sai số với mũi tên trong lưới); khác mà dưới 0,5 % vẫn là 1 %. */
export function powerPct(p: { before: number; rawDelta: number }): number {
  if (Math.abs(p.rawDelta) <= 1e-9) return 0;
  return Math.sign(p.rawDelta) * Math.max(1, Math.round((Math.abs(p.rawDelta) / (p.before || 1)) * 100));
}

/** Chip lớn ▲ +x % (xanh) / ▼ −x % (đỏ) / =; không mặc được thì chỉ viền. Mũi vẽ bằng CSS, không dùng ký tự theo font. */
export function PowerChip({ c }: { c: EquipCompare }) {
  const n = powerPct(c.power);
  const kind = n > 0 ? 'up' : n < 0 ? 'down' : 'same';
  const label = n > 0 ? `Mạnh hơn ${n} phần trăm` : n < 0 ? `Yếu hơn ${-n} phần trăm` : 'Bằng món đang mặc';
  return (
    <div class={`dt-chip ${kind}${c.canEquip ? '' : ' no'}${Math.abs(n) >= 100 ? ' big' : ''}`} role="img" aria-label={label} data-testid="power-chip">
      {n !== 0 && <i aria-hidden="true" />}
      <b aria-hidden="true">{n === 0 ? '=' : `${n > 0 ? '+' : '−'}${Math.abs(n)} %`}</b>
    </div>
  );
}

/** Mốc kế của bộ; đủ mốc cao nhất thì không có. */
export function setNext(app: App, s: SetStatus): number | undefined {
  const def = app.content.sets.get(s.setId);
  if (!def) return undefined;
  return s.next ?? setBonusTable(app.content, def, SET_TIER_LIVE, s.tiers).bonuses.find((b) => !s.active.includes(b.pieces) && !b.needSlot)?.pieces;
}

/** AC-103G-62-1/2: «🛡 Bộ n/12 · ▲ mốc kế m», chạm để mở / gọn bảng mốc. */
export function SetRow({ app, s, open, onToggle }: { app: App; s: SetStatus; open: boolean; onToggle: () => void }) {
  const next = setNext(app, s);
  return (
    <button class={`dt-set${open ? ' open' : ''}`} data-nav data-testid="set-row" aria-expanded={open} aria-label={`Bộ ${s.pieces} trên 12${next ? `, mốc kế ${next}` : ''}`} onClick={onToggle}>
      <span aria-hidden="true">🛡</span>
      <b>Bộ {s.pieces}/12</b>
      {s.color && <SetTierMark app={app} tier={s.color} setId={s.setId} testid="set-row-mark" />}
      {next !== undefined && (
        <span class="dt-next">
          <span aria-hidden="true">•</span>
          <i class="dt-tri" aria-hidden="true" />
          mốc kế {next}
        </span>
      )}
      <i class="dt-chev" aria-hidden="true" />
    </button>
  );
}

/** Phần duy nhất của khung được cuộn; còn nội dung bên dưới thì mờ dần ở đáy. */
export function DtScroll({ children }: { children: ComponentChildren }) {
  const ref = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  const measure = () => {
    const el = ref.current;
    if (el) setMore(el.scrollHeight - el.clientHeight - el.scrollTop > 2);
  };
  useLayoutEffect(measure);
  return (
    <div class={`dt-scroll${more ? ' more' : ''}`} ref={ref} onScroll={measure} role="group" aria-label="Chỉ số" data-testid="detail-scroll">
      {children}
    </div>
  );
}
