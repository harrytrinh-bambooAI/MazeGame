// IN-25 + SET-TIER-COLOR: lợi ích từng mốc bộ (luôn đủ 6 mốc, mốc chưa đạt khoá mờ) + dấu combo (biểu tượng nấc + màu viền + n/12).
import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { SET_TIER_LIVE, setBonusTable, type SetStatus } from '@/domain/items/equipment';
import { Icon } from './icons';
import { statMeta } from './statText';
import './setBenefits.css';

export const STAT_ICON: Record<string, ComponentChildren> = { hp: <Icon atlas="icons_core" frame="potion_hp" size={14} />, mana: '💧', atk: '⚔️', def: '🛡️', speed: '👟' };
const SET_TOTAL = 12;

export function effectLabel(app: App, e: Record<string, unknown>, mult: number, fallback: string, element?: string): ComponentChildren {
  if ('special' in e) return `✨ ${fallback}`;
  const stat = String(e.stat);
  const v = Number(e.value) * mult;
  // manaRegen trong dữ liệu ghi kind pct nhưng sim cộng thẳng mana/giây.
  const num = e.kind === 'pct' && stat !== 'manaRegen' ? `${v < 0 ? '−' : '+'}${(Math.round(Math.abs(v) * 1000) / 10).toLocaleString('vi-VN')}%` : `+${Math.round(v)}`;
  if (STAT_ICON[stat]) return <>{STAT_ICON[stat]} {num}</>;
  const m = statMeta(app.content, stat, element);
  return <>{m.icon} {m.name}{'\u00a0'}{num}</>; // số dính chữ, không đứng riêng một dòng
}

/** Màu nấc; bộ có hệ trong setTiers.colorByElement (Bóng Đêm Sao = Ám, K-251231-611) dùng màu của hệ. */
export function tierColor(app: App, tier: string, setId?: string): string | undefined {
  const el = setId ? app.content.sets.get(setId)?.element : undefined;
  return (el && app.content.setTiers.colorByElement?.[el]?.[tier]) || app.content.setTiers.tiers[tier]?.color;
}

/** Dấu nấc: biểu tượng khác hình cho từng nấc (không chỉ dựa vào màu) + màu viền; tên nấc chỉ ở title/aria. */
export function SetTierMark({ app, tier, setId, testid }: { app: App; tier: string | undefined; setId?: string; testid?: string }) {
  const t = tier ? app.content.setTiers.tiers[tier] : undefined;
  if (!t) return null;
  return (
    <i class="stm" data-testid={testid ?? 'set-tier-mark'} data-tier={tier} title={t.name} aria-label={t.name} role="img" style={{ '--tc': tierColor(app, tier!, setId) }}>{t.icon}</i>
  );
}

/** Chip bộ: [biểu tượng nấc cao nhất đang bật] n/12 (+ 6 chấm mốc nếu `dots`). */
export function SetChip({ app, s, dots }: { app: App; s: SetStatus | null; dots?: boolean }) {
  const mark = s?.color ? <SetTierMark app={app} tier={s.color} setId={s.setId} testid={`set-chip-mark-${s.setId}`} /> : <i class="stm none" aria-hidden="true">◇</i>;
  return (
    <span class="stc" data-testid={s ? `set-chip-${s.setId}` : 'set-chip-none'} data-tier={s?.color ?? ''} data-n={s?.pieces ?? 0}>
      {mark}
      <b>{s?.pieces ?? 0}/{SET_TOTAL}</b>
      {dots && s && (
        <span class="std" aria-hidden="true">
          {app.content.setTiers.display.alwaysShowMilestones.map((k) => (
            <u key={k} class={s.active.includes(k) ? 'on' : ''} style={s.tiers?.[k] ? { '--tc': tierColor(app, s.tiers[k]!, s.setId) } : undefined} />
          ))}
        </span>
      )}
    </span>
  );
}

export function SetBenefits({ app, sets, fit }: { app: App; sets: SetStatus[]; fit?: boolean }) {
  // S99-17 (PD-820): `fit` = trong khung chi tiết món. Màn thấp mà 6 mốc lấn xuống dưới hàng nút → chỉ mốc đang bật cao nhất + mốc kế + 6 chấm.
  const box = useRef<HTMLDivElement>(null);
  const [short, setShort] = useState(false);
  const key = sets.map((s) => `${s.setId}:${s.pieces}`).join();
  const [size, setSize] = useState(0);
  useLayoutEffect(() => {
    if (!fit) return;
    const onResize = () => (setShort(false), setSize((n) => n + 1));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [fit]);
  useLayoutEffect(() => setShort(false), [key]);
  useLayoutEffect(() => {
    const el = box.current;
    const detail = el?.closest<HTMLElement>('.detail');
    const actions = detail?.querySelector('.actions');
    if (!fit || short || !el || !detail || !actions || window.innerHeight > 500) return;
    // Đo theo vị trí khi chưa cuộn.
    if (el.getBoundingClientRect().bottom + detail.scrollTop > actions.getBoundingClientRect().top + 1) setShort(true);
  }, [fit, short, key, size]);
  return (
    <div class="set-benefits" data-testid="set-benefits" ref={box}>
      {sets.map((s) => {
        const def = app.content.sets.get(s.setId);
        if (!def) return null;
        const table = setBonusTable(app.content, def, SET_TIER_LIVE, s.tiers);
        const tier = s.color ? app.content.setTiers.tiers[s.color] : undefined;
        const next = s.next ?? table.bonuses.find((b) => !s.active.includes(b.pieces) && !b.needSlot)?.pieces; // chưa mặc món nào: status không có `next`
        return (
          <section key={s.setId} class="sb-set" data-testid={`set-benefit-${s.setId}`} data-color={s.color ?? ''}>
            <h4>⭐ {s.name} {table.tiered ? <SetChip app={app} s={s} dots={short} /> : <b>{s.pieces}/{table.bonuses.reduce((m, b) => Math.max(m, b.pieces), 0)}</b>}
              {tier && <i class="sb-chip" data-testid={`sb-color-${s.setId}`} style={{ '--sb-color': tierColor(app, s.color!, s.setId) }}>{tier.name}</i>}
              {table.tiered && !short && <em class="sb-next" data-testid={`sb-next-${s.setId}`}>{s.next ? `mốc kế ${s.next}` : '✅'}</em>}
            </h4>
            {table.bonuses.filter((b) => !short || !table.tiered || b.pieces === Math.max(0, ...s.active) || b.pieces === next).map((b) => {
              const on = s.active.includes(b.pieces);
              return (
                <p key={b.pieces} class={`sb-row${on ? ' on' : ''}${b.effects.some((e) => 'special' in (e as object) || (short && !STAT_ICON[String((e as { stat?: string }).stat)])) ? ' wide' : ''}`} data-testid={`sb-${s.setId}-${b.pieces}`} data-on={on ? '1' : '0'} data-tier={on ? (b.tier ?? '') : ''}>
                  <i aria-hidden="true">{on ? '✅' : '🔒'}</i>
                  <b>{b.pieces}</b>
                  {on && <SetTierMark app={app} tier={b.tier} setId={s.setId} testid={`sb-mark-${s.setId}-${b.pieces}`} />}
                  <span>{b.effects.map((e, i) => <span key={i} class="sb-eff">{effectLabel(app, e as Record<string, unknown>, s.multiplier, b.text, def.element)}</span>)}</span>
                  {b.needSlot && <small class="sb-need" data-testid={`sb-need-${s.setId}-${b.pieces}`}>cần ô mới</small>}
                </p>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
