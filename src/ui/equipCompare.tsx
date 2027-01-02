import type { EquipCompare } from '@/domain/autoequip/autoequip';
import { Icon } from './icons';
import { STAT_ICON } from './setBenefits';
import './equipCompare.css';

const WHY: Record<string, string> = {
  LEVEL_TOO_LOW: 'Chưa đủ cấp',
  WRONG_CLASS: 'Sai nghề',
  SHIELD_LOCKED: 'Đang cầm vũ khí 2 tay',
  NOT_EQUIPPABLE: 'Không mặc được',
  NOT_FOUND: 'Không mặc được',
  NOT_OWNED: 'Không mặc được',
};
const r2 = (n: number) => Math.round(n * 100) / 100;
const sign = (n: number) => {
  n = r2(n);
  return <><Icon atlas="icons_ui" frame={n > 0 ? 'cmp_up' : n < 0 ? 'cmp_down' : 'cmp_same'} size={16} />{n !== 0 && ` ${Math.abs(n)}`}</>;
};
const cls = (n: number) => (n > 0 ? 'up' : n < 0 ? 'down' : '');

/** IN-44 (K-251228-246): bảng so với món đang mặc cùng ô. Chỉ trình bày kết quả `compareEquip`; icon trước, chữ ngắn. */
export function EquipCompareBox({ c, itemId, statName, setLines = true }: { c: EquipCompare; itemId: string; statName: (k: string) => string; setLines?: boolean }) {
  const changed = c.stats.filter((s) => s.delta !== 0);
  return (
    <div class="eq-cmp" data-testid="equip-compare" data-item={itemId}>
      <div class="eq-cmp-row eq-cmp-power" data-testid="ec-power" data-delta={c.power.delta}>
        <span aria-hidden="true"><Icon atlas="icons_ui" frame="stat_power" size={22} /></span>
        <b>{r2(c.power.before)} → {r2(c.power.after)}</b>
        <em class={cls(c.power.delta)}>{sign(c.power.delta)}</em>
      </div>
      {changed.length > 0 && (
        <div class="eq-cmp-row wrap">
          {changed.map((s) => (
            <span key={s.key} class="eq-cmp-stat" data-testid={`ec-stat-${s.key}`} data-delta={s.delta} title={statName(s.key)}>
              <span aria-hidden="true">{STAT_ICON[s.key] ?? ''}</span> <small>{statName(s.key)}</small> {r2(s.before)} → {r2(s.after)} <em class={cls(s.delta)}>{sign(s.delta)}</em>
            </span>
          ))}
        </div>
      )}
      {setLines && <SetDeltaLines c={c} />}
      <div class={`eq-cmp-row ${c.canEquip ? 'up' : 'down'}`} data-testid="ec-can" data-can={c.canEquip}>
        {c.canEquip ? '✅ Mặc được' : `🚫 ${WHY[c.reason ?? ''] ?? 'Không mặc được'}`}
      </div>
    </div>
  );
}

/** Dòng bộ thêm / mất. Khung chi tiết đưa xuống vùng cuộn (#62) nên tách khỏi bảng so. */
export function SetDeltaLines({ c }: { c: EquipCompare }) {
  return (
    <>
      {c.setsBroken.map((x) => (
        <div key={x.setId} class="eq-cmp-row eq-cmp-set down" data-testid="ec-set-broken">⚠️ {x.name} {x.piecesBefore}→{x.piecesAfter}</div>
      ))}
      {c.setsGained.map((x) => (
        <div key={x.setId} class="eq-cmp-row eq-cmp-set up" data-testid="ec-set-gained">✨ {x.name} {x.piecesBefore}→{x.piecesAfter}</div>
      ))}
    </>
  );
}
