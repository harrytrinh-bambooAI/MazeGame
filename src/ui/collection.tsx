// Tab "Bộ sưu tập" ở Căn cứ (B13): Sổ Tem Đường Về, kỷ vật & danh hiệu, ngoại hình pet, trang trí làng.
// Chỉ để ngắm/khoe — không thêm chỉ số. Thẻ tên xe hàng: đặt tên hiện trên xe hộ tống.
import { useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { decos, keepsakes, petSkins, stamps, type Collectible } from '@/domain/character/collection';
import { albumTotals } from '@/domain/album';
import { Album } from './album';
import { Icon } from './icons';
import { usePhoneLand, useStore } from './hooks';

function Grid({ list, testid }: { list: Collectible[]; testid: string }) {
  return (
    <div class="collect-grid" data-testid={testid}>
      {list.map((x) => (
        <div key={x.id} class={`collect ${x.owned ? 'owned' : 'missing'}`} title={x.owned ? x.name : `${x.name} — ${x.how}`}>
          <Icon atlas="icons_items" frame={x.icon} size={52} />
          <b>{x.name}</b>
          <small>{x.owned ? '✓ Đã có' : x.how}</small>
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
              {ic} {name} {list.filter((x) => x.owned).length}/{list.length}
            </button>
          ))}
          <button role="tab" aria-selected={tab === 'album'} class={`chip ${tab === 'album' ? 'selected' : ''}`} data-nav data-testid="coll-tab-album" onClick={() => setTab('album')}>
            📖 Quái {al.owned}/{al.total}
          </button>
          <span class="muted coll-total">
            ⭐ {owned}/{total.length}
          </span>
        </div>
        <div class="collect-pane">
          {tab === 'album' ? (
            <Album app={app} />
          ) : (
            <>
              <Grid list={cur[3]} testid={cur[4]} />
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
        Bộ sưu tập · {owned}/{total.length} món. Đồ sưu tập không tăng sức mạnh — chỉ để nhớ lại hành trình.
      </p>
      <h3>Sổ Tem Đường Về · {st.filter((x) => x.owned).length}/{st.length} tem</h3>
      <Grid list={st} testid="stamps" />
      <h3>Kỷ vật & danh hiệu</h3>
      <Grid list={ks} testid="keepsakes" />
      {cartRow}
      <h3>Ngoại hình pet</h3>
      <Grid list={sk} testid="pet-skins" />
      {sk.some((x) => x.owned) && <small class="muted">Đổi ngoại hình ở tab Đồng hành.</small>}
      <h3>Trang trí làng</h3>
      <Grid list={dc} testid="decos" />
      {dc.some((x) => x.owned) && <small class="muted">Đồ trang trí đã có tự đặt ở quảng trường làng.</small>}
      <h3>Sổ Quái · {al.owned}/{al.total} tem</h3>
      <Album app={app} desktop />
    </div>
  );
}
