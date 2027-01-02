// Tab "Bộ sưu tập" ở Căn cứ (B13): Sổ Tem Đường Về, kỷ vật & danh hiệu, ngoại hình pet, trang trí làng.
// IN-16: lưới đều, icon trước, đã mở/chưa mở rõ, tiến độ từng nhóm. IN-17: mỗi món mở khoá cộng thuộc tính nhỏ (bảng ở domain/character/collection.ts). Thẻ tên xe hàng: đặt tên hiện trên xe hộ tống.
import { useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { bonusText, decos, earnedTitles, keepsakes, petSkins, stamps, STAT_LABEL, type Collectible } from '@/domain/character/collection';
import { albumTotals } from '@/domain/album';
import { Album } from './album';
import { Icon } from './icons';
import { usePhoneLand, useStore } from './hooks';

function Progress({ list }: { list: Collectible[] }) {
  const n = list.filter((x) => x.owned).length;
  return (
    <span class="coll-prog" role="progressbar" aria-valuemin={0} aria-valuemax={list.length} aria-valuenow={n}>
      <i style={{ width: `${list.length ? (100 * n) / list.length : 0}%` }} />
    </span>
  );
}

/** Tổng thuộc tính đang được cộng từ các món đã mở, ví dụ "+3 Phòng thủ · +2 Tấn công". */
function bonusTotal(list: Collectible[]): string {
  const sum: Record<string, number> = {};
  for (const x of list) if (x.owned) sum[x.bonus.stat] = (sum[x.bonus.stat] ?? 0) + x.bonus.value;
  const parts = Object.entries(sum).map(([k, v]) => `+${v} ${STAT_LABEL[k as keyof typeof STAT_LABEL]}`);
  return parts.length ? parts.join(' · ') : 'Chưa mở món nào';
}

function Grid({ list, testid, titles = [] }: { list: Collectible[]; testid: string; titles?: ReturnType<typeof earnedTitles> }) {
  const phone = usePhoneLand();
  return (
    <div class="collect-grid" data-testid={testid}>
      {list.map((x) => (
        <div key={x.id} class={`collect ${x.owned ? 'owned' : 'missing'}`} data-testid="collect-item" title={x.owned ? `${x.name} — ${bonusText(x.bonus)}` : `${x.name} — ${x.how}`}>
          <Icon atlas="icons_items" frame={x.icon} size={phone ? 36 : 52} />
          <b>{x.name}</b>
          <em class="collect-bonus" data-testid="collect-bonus">{x.owned ? '✓ ' : '🔒 '}{bonusText(x.bonus)}</em>
          {!x.owned && <small>{x.how}</small>}
        </div>
      ))}
      {titles.map((x) => (
        <div key={x.id} class="collect owned" data-testid="collect-title" title={`Danh hiệu ${x.name}`}>
          <Icon atlas="icons_items" frame={x.icon} size={phone ? 36 : 52} />
          <b>{x.name}</b>
          <em class="collect-bonus">✓ Danh hiệu</em>
        </div>
      ))}
    </div>
  );
}

export function CollectionTab({ app }: { app: App }) {
  useStore(app.store, (s) => s.rev);
  const c = app.character;
  const [cart, setCart] = useState(c?.cartName ?? '');
  const phone = usePhoneLand();
  const [tab, setTab] = useState<'stamps' | 'keep' | 'skins' | 'decos' | 'album'>('stamps');
  if (!c) return null;
  const st = stamps(app.content, c);
  const ks = keepsakes(app.content, c);
  const sk = petSkins(app.content, c);
  const dc = decos(app.content, c);
  const titles = earnedTitles(c);
  const total = [...st, ...ks, ...sk, ...dc];
  const owned = total.filter((x) => x.owned).length;
  const al = albumTotals(app.content, c);
  const cartRow = c.flags['item:cart_tag'] && (
    <div class="row">
      <label class="grow">
        {phone ? '🚚 ' : 'Tên xe hàng (hiện trên xe khi hộ tống): '}
        <input class="name" data-nav maxLength={16} value={cart} placeholder="Ví dụ: Xe Đom Đóm" onInput={(e) => setCart((e.target as HTMLInputElement).value)} onKeyDown={(e) => e.stopPropagation()} />
      </label>
      <button class="btn" data-nav data-testid="cart-name-save" onClick={() => void app.cmd('cart.name', { name: cart })}>
        Lưu tên
      </button>
    </div>
  );
  if (phone) {
    const TABS = [
      ['stamps', '🗺', 'Tem', st, 'stamps'],
      ['keep', '🏅', 'Kỷ vật', ks, 'keepsakes'],
      ['skins', '🐾', 'Pet', sk, 'pet-skins'],
      ['decos', '🏡', 'Làng', dc, 'decos'],
    ] as const;
    const cur = TABS.find((t) => t[0] === tab) ?? TABS[0];
    return (
      <div class="base-body single collection collection-phone" data-testid="collection">
        <div class="coll-tabs" role="tablist">
          {TABS.map(([id, ic, name, list]) => (
            <button key={id} role="tab" aria-selected={tab === id} class={`chip ${tab === id ? 'selected' : ''}`} data-nav data-testid={`coll-tab-${id}`} onClick={() => setTab(id)}>
              <span class="ct-name">{ic} {name}</span>
              <span class="ct-n">{list.filter((x) => x.owned).length}/{list.length}</span>
            </button>
          ))}
          <button role="tab" aria-selected={tab === 'album'} class={`chip ${tab === 'album' ? 'selected' : ''}`} data-nav data-testid="coll-tab-album" onClick={() => setTab('album')}>
            <span class="ct-name">📖 Quái</span>
            <span class="ct-n">{al.owned}/{al.total}</span>
          </button>
        </div>
        <div class="coll-sum" data-testid="coll-sum">
          <span class="coll-star">⭐ {owned}/{total.length}</span>
          {owned > 0 && <Progress list={total} />}
          <span class="coll-bonus">⚡ {bonusTotal(total)}</span>
        </div>
        <div class="collect-pane">
          {tab === 'album' ? (
            <Album app={app} />
          ) : (
            <>
              <Grid list={cur[3]} testid={cur[4]} titles={tab === 'keep' ? titles : undefined} />
              {tab === 'keep' && cartRow}
            </>
          )}
        </div>
      </div>
    );
  }
  return (
    <div class="base-body single collection" data-testid="collection">
      <p class="muted">
        Bộ sưu tập · {owned}/{total.length} món. Mỗi món mở khoá cộng một chút thuộc tính (tính vào ⚡ Chiến lực).
      </p>
      <p class="coll-sum" data-testid="coll-sum">
        <Progress list={total} />
        <span>⚡ {bonusTotal(total)}</span>
      </p>
      <h3>🗺 Sổ Tem Đường Về · {st.filter((x) => x.owned).length}/{st.length}</h3>
      <Grid list={st} testid="stamps" />
      <h3>🏅 Kỷ vật & danh hiệu · {ks.filter((x) => x.owned).length}/{ks.length}</h3>
      <Grid list={ks} testid="keepsakes" titles={titles} />
      {cartRow}
      <h3>🐾 Ngoại hình pet · {sk.filter((x) => x.owned).length}/{sk.length}</h3>
      <Grid list={sk} testid="pet-skins" />
      {sk.some((x) => x.owned) && <small class="muted">Đổi ngoại hình ở tab Đồng hành.</small>}
      <h3>🏡 Trang trí làng · {dc.filter((x) => x.owned).length}/{dc.length}</h3>
      <Grid list={dc} testid="decos" />
      {dc.some((x) => x.owned) && <small class="muted">Đồ trang trí đã có tự đặt ở quảng trường làng.</small>}
      <h3>Sổ Quái · {al.owned}/{al.total} tem</h3>
      <Album app={app} desktop />
    </div>
  );
}
