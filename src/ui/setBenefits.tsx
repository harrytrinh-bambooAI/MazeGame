// IN-25: lợi ích từng mốc bộ (2/4/6…): icon thông số + số, mốc đã bật sáng, chưa bật mờ. Dữ liệu từ sets.json + SetStatus.
import type { App } from '@/app/App';
import type { RarityId } from '@/content';
import { SET_TIER_LIVE, setBonusTable, type SetStatus } from '@/domain/items/equipment';
import './setBenefits.css';

export const STAT_ICON: Record<string, string> = { hp: '❤️', mana: '💧', atk: '⚔️', def: '🛡️', speed: '👟' };

function effectLabel(app: App, e: Record<string, unknown>, mult: number, fallback: string): string {
  if ('special' in e) return `✨ ${fallback}`;
  const stat = String(e.stat);
  const v = Number(e.value) * mult;
  const num = e.kind === 'pct' ? `+${Math.round(v * 100)}%` : `+${Math.round(v)}`;
  const name = (app.content.itemization.affixes as Record<string, { name: string } | undefined>)[stat]?.name ?? stat;
  return `${STAT_ICON[stat] ?? name} ${num}`;
}

export function SetBenefits({ app, sets }: { app: App; sets: SetStatus[] }) {
  const list = sets.filter((s) => s.pieces > 0);
  return (
    <div class="set-benefits" data-testid="set-benefits">
      {list.map((s) => {
        const def = app.content.sets.get(s.setId);
        if (!def) return null;
        const table = setBonusTable(app.content, def, SET_TIER_LIVE);
        const total = table.bonuses.reduce((m, b) => Math.max(m, b.pieces), 0);
        const rar = table.color ? app.content.rarityById.get(table.color as RarityId) : undefined;
        return (
          <section key={s.setId} class="sb-set" data-testid={`set-benefit-${s.setId}`} data-color={table.color ?? ''}>
            <h4>⭐ {s.name} <b>{s.pieces}/{total}</b>
              {rar && <i class="sb-chip" data-testid={`sb-color-${s.setId}`} style={{ '--sb-color': rar.color }}>{table.colorName}</i>}
              {rar && <em class="sb-next" data-testid={`sb-next-${s.setId}`}>{s.next ? `mốc kế ${s.next}` : '✅ đủ mốc'}</em>}
            </h4>
            {table.bonuses.map((b) => {
              const on = s.active.includes(b.pieces);
              return (
                <p key={b.pieces} class={`sb-row${on ? ' on' : ''}`} data-testid={`sb-${s.setId}-${b.pieces}`} data-on={on ? '1' : '0'}>
                  <i aria-hidden="true">{on ? '✅' : '🔒'}</i>
                  <b>{b.pieces}</b>
                  <span>{b.effects.map((e, i) => <span key={i} class="sb-eff">{effectLabel(app, e as Record<string, unknown>, s.multiplier, b.text)}</span>)}</span>
                </p>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
