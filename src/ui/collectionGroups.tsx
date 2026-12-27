// Dải 4 nhóm Bộ sưu tập (Tem / Kỷ vật / Pet / Làng): icon nhóm + tiến độ + thuộc tính đang cộng. Chỉ dùng dữ liệu sẵn có của collection.ts.
import { STAT_LABEL, type Collectible } from '@/domain/character/collection';
import { Icon } from './icons';
import './collectionGroups.css';

const sum = (list: Collectible[]): string => {
  const t: Record<string, number> = {};
  for (const x of list) if (x.owned) t[x.bonus.stat] = (t[x.bonus.stat] ?? 0) + x.bonus.value;
  const parts = Object.entries(t).map(([k, v]) => `+${v} ${STAT_LABEL[k as keyof typeof STAT_LABEL]}`);
  return parts.length ? parts.join(' · ') : '—';
};

export function CollectionGroups({ groups }: { groups: readonly (readonly [string, string, Collectible[]])[] }) {
  return (
    <div class="coll-groups" data-testid="coll-groups">
      {groups.map(([emoji, name, list]) => {
        const n = list.filter((x) => x.owned).length;
        return (
          <div class="coll-group" key={name} data-testid="coll-group" title={name}>
            <span class="coll-group-ico" aria-hidden="true">{emoji}</span>
            <span class="coll-group-row">
              <b>{n}/{list.length}</b>
              <span class="coll-prog" role="progressbar" aria-valuemin={0} aria-valuemax={list.length} aria-valuenow={n}>
                <i style={{ width: `${list.length ? (100 * n) / list.length : 0}%` }} />
              </span>
            </span>
            <small>⚡ {sum(list)}</small>
            <span class="coll-group-preview" aria-hidden="true">
              {list.slice(0, 3).map((x) => (
                <span key={x.id} class={x.owned ? 'on' : 'off'}>
                  <Icon atlas="icons_items" frame={x.icon} size={22} />
                </span>
              ))}
            </span>
          </div>
        );
      })}
    </div>
  );
}
