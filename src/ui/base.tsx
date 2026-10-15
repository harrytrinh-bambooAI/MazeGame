// Căn cứ: Balo (nhân vật + trang bị + tự bán + lịch sử bán), Cửa hàng (8 ô + ghim + quầy), Xưởng (công thức + đổi huy hiệu).
// Toàn bộ thao tác bằng bàn phím: ↑↓←→ chọn, Enter bấm, Esc quay lại. Logic nằm ở domain; UI chỉ gọi lệnh.
import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { App, BaseTab } from '@/app/App';
import type { ItemStatId, RarityId, SlotId } from '@/content';
import { KEEP_REASON_TEXT, previewAutosell, protection } from '@/domain/autosell/autosell';
import { recipesFor, recipeStatus, WORKSHOP_FLAG, type RecipeStatus } from '@/domain/craft/craft';
import { BAG_GROUPS, bagCounts, isRecommended, querySales, queryEquipment, queryStacks, type EquipmentFilter } from '@/domain/inventory/query';
import { characterStats, equipmentBonuses, equippedItems, shieldLocked } from '@/domain/items/equipment';
import { EQUIP_SLOTS, itemName, sellPrice, totalStats } from '@/domain/items/items';
import { offerUsableNow, savingProgress } from '@/domain/shop/shop';
import type { ItemRecord, OfferRecord } from '@/domain/records';
import { useKeyboardNav, useStore } from './hooks';
import { Icon, itemIconFrame, RarityBadge, stackIconFrame } from './icons';

const fmt = (n: number) => n.toLocaleString('vi-VN');
const PAGE = 40;

function useChar(app: App) {
  useStore(app.store, (s) => s.rev);
  const charId = useStore(app.store, (s) => s.charId);
  const view = charId ? app.service.view(charId) : undefined;
  return view;
}

export function BaseScreen({ app, inMaze }: { app: App; inMaze: boolean }) {
  const tab = useStore(app.store, (s) => s.baseTab);
  const view = useChar(app);
  const back = useCallback(() => (inMaze ? app.closeBag() : app.closeBase()), [app, inMaze]);
  const ref = useKeyboardNav(back);
  useEffect(() => {
    // Tab trong balo đóng balo (giống phím mở).
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab' && inMaze) {
        e.preventDefault();
        back();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [back, inMaze]);
  if (!view) return null;
  const c = view.character;
  const workshop = c.flags[WORKSHOP_FLAG] === true;
  const tabs: { id: BaseTab; label: string; disabled?: boolean }[] = inMaze
    ? [{ id: 'bag', label: 'Balo' }]
    : [
        { id: 'bag', label: 'Balo' },
        { id: 'shop', label: 'Cửa hàng' },
        { id: 'craft', label: workshop ? 'Xưởng' : 'Xưởng (khóa)' },
        { id: 'pet', label: c.level >= 10 ? 'Đồng hành' : 'Đồng hành (cấp 10)' },
      ];
  return (
    <div class="overlay base" ref={ref}>
      <div class="base-panel">
        <header class="base-head">
          <div>
            <div class="eyebrow">{inMaze ? 'Balo · đồng hồ mê cung đã dừng' : 'Căn cứ Đội Thám Hiểm'}</div>
            <h2>
              {c.name} · Cấp {c.level}
            </h2>
          </div>
          <nav class="tabs">
            {tabs.map((t) => (
              <button key={t.id} class={`chip ${tab === t.id ? 'selected' : ''}`} data-nav onClick={() => app.store.set({ baseTab: t.id })}>
                {t.label}
              </button>
            ))}
          </nav>
          <div class="gold-box">
            <Icon atlas="icons_core" frame="coin" size={24} /> <b>{fmt(c.gold)}</b> vàng
          </div>
          <button class="btn ghost" data-nav data-testid="base-close" onClick={back}>
            {inMaze ? 'Đóng (Tab)' : 'Về ▶'}
          </button>
        </header>
        {tab === 'bag' && <BagTab app={app} />}
        {tab === 'shop' && <ShopTab app={app} />}
        {tab === 'craft' && <CraftTab app={app} />}
        {tab === 'pet' && <PetTab app={app} />}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Balo

function statName(app: App, stat: string) {
  return app.content.itemization.affixes[stat as ItemStatId]?.name ?? stat;
}

function ItemLine({ app, item, onPick, selected, extra }: { app: App; item: Readonly<ItemRecord> | OfferRecord; onPick: () => void; selected: boolean; extra?: preact.ComponentChildren }) {
  const r = app.content.rarityById.get(item.rarity)!;
  return (
    <button class={`item-line ${selected ? 'selected' : ''}`} style={{ '--rc': r.color }} data-nav onClick={onPick}>
      <Icon atlas="icons_items" frame={itemIconFrame(app.content, item)} size={36} />
      <span class="grow">
        <b style={{ color: r.color }}>{itemName(app.content, item)}</b>
        <small>
          <Icon atlas="icons_core" frame={`rarity_${item.rarity}`} size={12} /> {r.name} · Cấp {item.level}
          {item.setId ? ' · Đồ bộ' : ''}
        </small>
      </span>
      {extra}
    </button>
  );
}

function StatsBlock({ app, item, compareTo }: { app: App; item: { stats: readonly { stat: string; value: number }[]; affixes: readonly { stat: string; value: number }[] }; compareTo?: Readonly<ItemRecord> }) {
  const mine = totalStats(item);
  const other = compareTo ? totalStats(compareTo) : null;
  const keys = new Set([...mine.keys(), ...(other?.keys() ?? [])]);
  return (
    <ul class="stats-list">
      {[...keys].map((k) => {
        const v = mine.get(k) ?? 0;
        const d = other ? v - (other.get(k) ?? 0) : 0;
        return (
          <li key={k}>
            <span>{statName(app, k)}</span>
            <b>+{fmt(Math.round(v * 100) / 100)}</b>
            {other && d !== 0 && <em class={d > 0 ? 'up' : 'down'}>{d > 0 ? `▲ ${fmt(Math.round(d * 100) / 100)}` : `▼ ${fmt(Math.round(-d * 100) / 100)}`}</em>}
          </li>
        );
      })}
    </ul>
  );
}

function BagTab({ app }: { app: App }) {
  const view = useChar(app)!;
  const c = view.character;
  const [group, setGroup] = useState<string>('equipment');
  const [filter, setFilter] = useState<EquipmentFilter>({ sort: 'newest' });
  const [limit, setLimit] = useState(PAGE);
  const [selId, setSelId] = useState<string | null>(null);
  const counts = bagCounts(view);
  const worn = equippedItems(c, view.items);
  const stats = characterStats(app.content, c, view.items);
  const bonuses = equipmentBonuses(app.content, c, view.items);
  const page = useMemo(
    () =>
      group === 'equipment' || group === 'favorite'
        ? queryEquipment(app.content, view, { ...filter, lockedOrFavorite: group === 'favorite' || undefined, excludeEquipped: true }, { offset: 0, limit })
        : null,
    [view, filter, group, limit, view.items.size, c.equipment],
  );
  const sel = selId ? view.items.get(selId) : undefined;

  return (
    <div class="base-body">
      <section class="col equip-col">
        <h3>Trang bị</h3>
        <div class="slots">
          {EQUIP_SLOTS.map((slot: SlotId) => {
            const it = worn.get(slot);
            const locked = slot === 'shield' && shieldLocked(app.content, c, view.items);
            const def = app.content.slots.find((s) => s.id === slot)!;
            return (
              <button key={slot} class={`slot ${it ? '' : 'empty'} ${locked ? 'locked' : ''}`} data-nav onClick={() => it && setSelId(it.id)} title={def.name}>
                {it ? <Icon atlas="icons_items" frame={itemIconFrame(app.content, it)} size={40} /> : <Icon atlas="icons_items" frame={slot} size={30} />}
                <small style={it ? { color: app.content.rarityById.get(it.rarity)!.color } : undefined}>{locked ? 'Khóa (2 tay)' : def.name}</small>
              </button>
            );
          })}
        </div>
        <ul class="stats-list char-stats">
          <li><span>HP</span><b>{fmt(stats.hp)}</b></li>
          <li><span>Mana</span><b>{fmt(stats.mana)}</b></li>
          <li><span>Tấn công</span><b>{fmt(stats.atk)}</b></li>
          <li><span>Phòng thủ</span><b>{fmt(stats.def)}</b></li>
          <li><span>Tốc độ</span><b>{Math.round(stats.speed)}</b></li>
        </ul>
        {bonuses.sets.filter((s) => s.pieces > 0).map((s) => (
          <div key={s.setId} class="set-status">
            <b>{s.name}</b> · {s.pieces}/6 món · ×{s.multiplier.toFixed(2)}
            {s.active.map((a) => (
              <small key={a}> · mốc {a} đang bật</small>
            ))}
          </div>
        ))}
      </section>

      <section class="col list-col">
        <nav class="tabs small">
          {BAG_GROUPS.filter((g) => g.id !== 'pet' && g.id !== 'quest').map((g) => (
            <button key={g.id} class={`chip ${group === g.id ? 'selected' : ''}`} data-nav onClick={() => (setGroup(g.id), setSelId(null))}>
              {g.name} <small>{counts[g.id]}</small>
            </button>
          ))}
          <button class={`chip ${group === 'autosell' ? 'selected' : ''}`} data-nav onClick={() => setGroup('autosell')}>
            Tự bán
          </button>
        </nav>
        {page && (
          <>
            <div class="row filters">
              <input
                class="name"
                placeholder="Tìm tên (gõ không dấu cũng được)"
                data-nav
                value={filter.search ?? ''}
                onInput={(e) => setFilter({ ...filter, search: (e.target as HTMLInputElement).value })}
              />
              <select data-nav value={filter.slot ?? ''} onChange={(e) => setFilter({ ...filter, slot: ((e.target as HTMLSelectElement).value || undefined) as SlotId | undefined })}>
                <option value="">Mọi ô</option>
                {app.content.slots.filter((s) => s.id !== 'pet').map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <select data-nav value={filter.sort} onChange={(e) => setFilter({ ...filter, sort: (e.target as HTMLSelectElement).value as EquipmentFilter['sort'] })}>
                <option value="newest">Mới nhất</option>
                <option value="rarity">Độ hiếm</option>
                <option value="level">Cấp</option>
                <option value="name">Tên</option>
              </select>
              <button class={`chip ${filter.recommended ? 'selected' : ''}`} data-nav onClick={() => setFilter({ ...filter, recommended: !filter.recommended || undefined })}>
                Gợi ý
              </button>
            </div>
            <div class="item-list" data-testid="bag-list">
              {page.items.length === 0 && <p class="muted">Chưa có món nào ở đây.</p>}
              {page.items.map((it) => (
                <ItemLine
                  key={it.id}
                  app={app}
                  item={it}
                  selected={it.id === selId}
                  onPick={() => setSelId(it.id)}
                  extra={
                    <span class="tags">
                      {it.isNew && <em class="tag new">Mới</em>}
                      {isRecommended(app.content, view, it) && <em class="tag up">Phù hợp hơn</em>}
                      {it.level > c.level && <em class="tag">Cần cấp {it.level}</em>}
                      {(it.locked || it.favorite) && <em class="tag">★</em>}
                    </span>
                  }
                />
              ))}
              {page.total > page.items.length && (
                <button class="btn ghost" data-nav onClick={() => setLimit(limit + PAGE)}>
                  Xem thêm ({fmt(page.total - page.items.length)} món)
                </button>
              )}
            </div>
          </>
        )}
        {(group === 'consumable' || group === 'material' || group === 'book') && <StackList app={app} group={group} />}
        {group === 'sold' && <SalesList app={app} />}
        {group === 'autosell' && <AutosellPanel app={app} />}
      </section>

      <section class="col detail-col">{sel ? <ItemDetail app={app} item={sel} /> : <p class="muted">Chọn một món để xem chi tiết và so sánh.</p>}</section>
    </div>
  );
}

function ItemDetail({ app, item }: { app: App; item: Readonly<ItemRecord> }) {
  const view = useChar(app)!;
  const c = view.character;
  const worn = equippedItems(c, view.items);
  const current = worn.get(item.slot);
  const isWorn = current?.id === item.id;
  const t = app.content.itemTemplates.get(item.templateId);
  const keep = protection(app.content, c, view.items, item);
  useEffect(() => {
    if (item.isNew) void app.cmd('item.setFlags', { itemIds: [item.id], isNew: false });
  }, [item.id]);
  const sell = async () => {
    const rare = app.content.rarityById.get(item.rarity)!.tier >= 2 || item.favorite;
    if (rare && !window.confirm(`Bán ${itemName(app.content, item)}? Đây là đồ hiếm/ưa thích. Bạn có thể mua lại trong Lịch sử bán.`)) return;
    await app.cmd('item.sell', { itemIds: [item.id], confirm: rare });
  };
  return (
    <div class="detail">
      <Icon atlas="icons_items" frame={itemIconFrame(app.content, item)} size={64} />
      <h3 style={{ color: app.content.rarityById.get(item.rarity)!.color }}>{itemName(app.content, item)}</h3>
      <RarityBadge content={app.content} rarity={item.rarity} />
      <p class="muted">
        {app.content.slots.find((s) => s.id === item.slot)?.name}
        {t?.weaponType ? ` · ${app.content.weaponTypes.get(t.weaponType)?.name} (${app.content.weaponTypes.get(t.weaponType)?.hands === 2 ? '2 tay' : '1 tay'})` : ''} · Cấp yêu cầu {item.level}
        {item.setId ? ` · Bộ ${app.content.sets.get(item.setId)?.name ?? ''}` : ''}
      </p>
      {item.level > c.level && (
        <p class="warn">
          Bạn đang cấp {c.level}. Món này được giữ trong balo để dùng sau.
        </p>
      )}
      <StatsBlock app={app} item={item} compareTo={!isWorn ? current : undefined} />
      {!isWorn && current && <p class="muted small">So với {itemName(app.content, current)} đang mặc.</p>}
      <div class="row wrap">
        {isWorn ? (
          <button class="btn" data-nav onClick={() => void app.cmd('item.unequip', { slot: item.slot })}>Tháo ra</button>
        ) : (
          <button class="btn primary" data-nav data-testid="equip" onClick={() => void app.cmd('item.equip', { itemId: item.id })}>
            Mặc vào
          </button>
        )}
        <button class="btn ghost" data-nav onClick={() => void app.cmd('item.setFlags', { itemIds: [item.id], locked: !item.locked })}>
          {item.locked ? 'Mở khóa' : 'Khóa'}
        </button>
        <button class="btn ghost" data-nav onClick={() => void app.cmd('item.setFlags', { itemIds: [item.id], favorite: !item.favorite })}>
          {item.favorite ? 'Bỏ ưa thích' : '★ Ưa thích'}
        </button>
        {!isWorn && !item.locked && (
          <button class="btn ghost" data-nav onClick={() => void sell()}>
            Bán · {fmt(sellPrice(app.content, item))} vàng
          </button>
        )}
      </div>
      {keep && <p class="muted small">Tự bán sẽ giữ món này: {KEEP_REASON_TEXT[keep]}.</p>}
    </div>
  );
}

function StackList({ app, group }: { app: App; group: 'consumable' | 'material' | 'book' }) {
  const view = useChar(app)!;
  const list = queryStacks(app.content, view, group);
  if (!list.length) return <p class="muted">Chưa có món nào ở đây.</p>;
  return (
    <div class="item-list">
      {list.map((s) => (
        <div key={s.key} class="item-line static">
          <Icon atlas="icons_items" frame={stackIconFrame(app.content, s.key)} size={36} />
          <span class="grow">
            <b>{s.name}</b>
          </span>
          <b>× {fmt(s.qty)}</b>
        </div>
      ))}
    </div>
  );
}

function SalesList({ app }: { app: App }) {
  const view = useChar(app)!;
  const { items } = querySales(view, { offset: 0, limit: 100 });
  if (!items.length) return <p class="muted">Chưa bán món nào. Đồ đã bán luôn mua lại được với đúng số vàng đã nhận.</p>;
  return (
    <div class="item-list">
      {items.map(({ sale, item, canBuyBack }) => (
        <div key={sale.id} class="item-line static">
          {item && <Icon atlas="icons_items" frame={itemIconFrame(app.content, item)} size={32} />}
          <span class="grow">
            <b>{item ? itemName(app.content, item) : '?'}</b>
            <small>
              {sale.auto ? 'Tự bán' : 'Bán tay'} · +{fmt(sale.gold)} vàng
            </small>
          </span>
          {canBuyBack ? (
            <button class="btn ghost" data-nav onClick={() => void app.cmd('sales.buyback', { saleId: sale.id })}>
              Mua lại · {fmt(sale.gold)}
            </button>
          ) : (
            <small class="muted">Đã mua lại</small>
          )}
        </div>
      ))}
    </div>
  );
}

function AutosellPanel({ app }: { app: App }) {
  const view = useChar(app)!;
  const policy = view.character.autosell;
  const [preview, setPreview] = useState<ReturnType<typeof previewAutosell> | null>(null);
  const setPolicy = (p: Partial<typeof policy>) => {
    setPreview(null);
    void app.cmd('autosell.setPolicy', { policy: { ...policy, ...p } });
  };
  const toggleRarity = (r: RarityId) =>
    setPolicy({ rarities: policy.rarities.includes(r) ? policy.rarities.filter((x) => x !== r) : [...policy.rarities, r] });
  return (
    <div class="autosell">
      <p>Đồ trắng không cần sẽ đổi thành vàng. Đồ hiếm, đồ bộ và đồ bạn khóa luôn được giữ.</p>
      <label class="row">
        <input type="checkbox" data-nav checked={policy.enabled} onChange={() => setPolicy({ enabled: !policy.enabled })} /> Bật tự bán khi nhặt đồ
      </label>
      <div class="row">
        {(['common', 'uncommon'] as RarityId[]).map((r) => (
          <label key={r} class="row">
            <input type="checkbox" data-nav checked={policy.rarities.includes(r)} onChange={() => toggleRarity(r)} />
            <RarityBadge content={app.content} rarity={r} />
          </label>
        ))}
      </div>
      <p class="muted small">Đổi quy tắc không tự bán đồ cũ. Muốn dọn balo hiện tại, bấm xem trước rồi xác nhận.</p>
      <button class="btn ghost" data-nav disabled={!policy.enabled} onClick={() => setPreview(previewAutosell(app.content, view))}>
        Xem trước áp dụng cho balo hiện tại
      </button>
      {preview && (
        <div class="preview">
          <p>
            Sẽ bán <b>{preview.items.length}</b> món · +{fmt(preview.totalGold)} vàng
          </p>
          <div class="item-list short">
            {preview.items.map((p) => {
              const it = view.items.get(p.itemId)!;
              return <ItemLine key={p.itemId} app={app} item={it} selected={false} onPick={() => {}} extra={<small>+{p.gold}</small>} />;
            })}
          </div>
          <button
            class="btn primary"
            data-nav
            disabled={!preview.items.length}
            onClick={() => void app.cmd('autosell.apply', { itemIds: preview.items.map((i) => i.itemId) }).then(() => setPreview(null))}
          >
            Xác nhận bán {preview.items.length} món
          </button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Cửa hàng

interface ShopStateView {
  visitId: string;
  offers: OfferRecord[];
  pins: OfferRecord[];
}

function ShopTab({ app }: { app: App }) {
  const view = useChar(app)!;
  const c = view.character;
  const [opened, setOpened] = useState(false);
  const [selId, setSelId] = useState<string | null>(null);
  useEffect(() => {
    // Mỗi lần mở cửa hàng = một lượt ghé mới, 8 ô mới (Input 15.2).
    void app.cmd<ShopStateView>('shop.open').then(() => setOpened(true));
  }, []);
  const shop = view.shop;
  if (!opened || !shop) return <p class="muted">Đang mở cửa hàng…</p>;
  const all = [...shop.offers, ...shop.pins];
  const sel = all.find((o) => o.offerId === selId);
  const pinned = (o: OfferRecord) => shop.pins.some((p) => p.offerId === o.offerId);
  return (
    <div class="base-body">
      <section class="col list-col wide">
        <h3>Quầy trang bị · lượt ghé #{shop.visitCount}</h3>
        <div class="item-list" data-testid="shop-offers">
          {shop.offers.map((o) => (
            <ItemLine
              key={o.offerId}
              app={app}
              item={o}
              selected={o.offerId === selId}
              onPick={() => setSelId(o.offerId)}
              extra={
                <span class="tags">
                  {o.purchased ? <em class="tag">Đã bán</em> : <b class="price">{fmt(o.price)}</b>}
                  {!offerUsableNow(app.content, c, o) && <em class="tag">Chưa dùng được</em>}
                  {pinned(o) && <em class="tag up">Đã ghim</em>}
                </span>
              }
            />
          ))}
        </div>
        <h3>Kệ ghim ({shop.pins.length}/{app.content.shop.maxPins}) — giữ nguyên giá, không hết hạn</h3>
        <div class="item-list">
          {shop.pins.length === 0 && <p class="muted small">Ghim món muốn tích góp để không mất khi quầy đổi hàng.</p>}
          {shop.pins.map((o) => {
            const sp = savingProgress(c.gold, o.price);
            return (
              <ItemLine
                key={o.offerId}
                app={app}
                item={o}
                selected={o.offerId === selId}
                onPick={() => setSelId(o.offerId)}
                extra={<small>{sp.missing > 0 ? `Bạn có ${fmt(sp.have)} / ${fmt(sp.price)} vàng — còn thiếu ${fmt(sp.missing)}` : `Đủ vàng · ${fmt(o.price)}`}</small>}
              />
            );
          })}
        </div>
        <h3>Quầy thiết yếu</h3>
        <div class="item-list">
          {app.content.shop.counter.map((e) => (
            <div key={e.consumableId} class="item-line static">
              <Icon atlas="icons_items" frame={stackIconFrame(app.content, `use:${e.consumableId}`)} size={32} />
              <span class="grow">
                <b>{app.content.consumables.get(e.consumableId)?.name}</b>
                <small>Có {view.stacks.get(`use:${e.consumableId}`)?.qty ?? 0}</small>
              </span>
              <button class="btn ghost" data-nav onClick={() => void app.cmd('shop.buyConsumable', { consumableId: e.consumableId })}>
                Mua · {fmt(e.price)}
              </button>
            </div>
          ))}
        </div>
      </section>
      <section class="col detail-col">
        {sel ? (
          <div class="detail">
            <Icon atlas="icons_items" frame={itemIconFrame(app.content, sel)} size={64} />
            <h3 style={{ color: app.content.rarityById.get(sel.rarity)!.color }}>{itemName(app.content, sel)}</h3>
            <RarityBadge content={app.content} rarity={sel.rarity} />
            <p class="muted">Cấp yêu cầu {sel.level}{sel.level > c.level ? ` · bạn đang cấp ${c.level}` : ''}</p>
            <StatsBlock app={app} item={sel} compareTo={equippedItems(c, view.items).get(sel.slot)} />
            <p>
              Giá <b class="gold">{fmt(sel.price)}</b> vàng
            </p>
            <div class="row wrap">
              <button
                class="btn primary"
                data-nav
                data-testid="buy"
                disabled={sel.purchased || c.gold < sel.price}
                onClick={() => void app.cmd('shop.buy', { offerId: sel.offerId, visitId: shop.visitId })}
              >
                {sel.purchased ? 'Đã mua' : c.gold < sel.price ? `Thiếu ${fmt(sel.price - c.gold)} vàng` : 'Mua'}
              </button>
              {!sel.purchased &&
                (pinned(sel) ? (
                  <button class="btn ghost" data-nav onClick={() => void app.cmd('shop.unpin', { offerId: sel.offerId })}>
                    Bỏ ghim
                  </button>
                ) : (
                  <button class="btn ghost" data-nav onClick={() => void app.cmd('shop.pin', { offerId: sel.offerId })}>
                    Ghim để tích góp
                  </button>
                ))}
            </div>
          </div>
        ) : (
          <p class="muted">Chọn một món để xem chi tiết. Đóng rồi mở lại cửa hàng sẽ có hàng mới.</p>
        )}
      </section>
    </div>
  );
}

// ---------------------------------------------------------------- Xưởng

function CraftTab({ app }: { app: App }) {
  const view = useChar(app)!;
  const c = view.character;
  const [selId, setSelId] = useState<string | null>(null);
  const [variant, setVariant] = useState<string | undefined>(undefined);
  if (c.flags[WORKSHOP_FLAG] !== true) {
    return (
      <div class="base-body single">
        <p>
          Xưởng chế tạo đang tắt lửa. Hoàn thành nhiệm vụ <b>"Ánh Lửa Trong Xưởng"</b>: thanh tẩy <b>Gấu Rêu</b> ở cuối Rừng Đom Đóm để thợ rèn khôi phục lò.
        </p>
      </div>
    );
  }
  const qty = (key: string) => view.stacks.get(key)?.qty ?? 0;
  const statuses: RecipeStatus[] = recipesFor(app.content, c).map((r) => recipeStatus(app.content, c, qty, r, r.id === selId ? (variant as never) : undefined));
  const sel = statuses.find((s) => s.recipe.id === selId);
  const regions = [...new Set([...app.content.materials.values()].map((m) => m.regionId))];
  return (
    <div class="base-body">
      <section class="col list-col wide">
        <h3>Công thức</h3>
        <div class="item-list" data-testid="recipes">
          {statuses.map((s) => (
            <button key={s.recipe.id} class={`item-line ${s.recipe.id === selId ? 'selected' : ''} ${s.unlocked ? '' : 'dim'}`} data-nav onClick={() => setSelId(s.recipe.id)}>
              <Icon atlas="icons_items" frame={itemIconFrame(app.content, s.output)} size={36} />
              <span class="grow">
                <b style={{ color: app.content.rarityById.get(s.output.rarity)!.color }}>{itemName(app.content, s.output)}</b>
                <small>
                  {s.unlocked ? (s.canCraft ? 'Đủ điều kiện chế tạo' : 'Thiếu nguyên liệu hoặc vàng') : 'Chưa mở — phần thưởng nhiệm vụ thợ rèn'}
                  {s.recipe.tutorial ? ' · Lượt hướng dẫn miễn phí' : ''}
                </small>
              </span>
            </button>
          ))}
        </div>
        <h3>Đổi huy hiệu → lõi (4 : 1)</h3>
        <div class="item-list">
          {regions.map((r) => {
            const badge = [...app.content.materials.values()].find((m) => m.regionId === r && m.kind === 'badge')!;
            const core = [...app.content.materials.values()].find((m) => m.regionId === r && m.kind === 'core')!;
            const have = qty(`mat:${badge.id}`);
            if (!have) return null;
            return (
              <div key={r} class="item-line static">
                <Icon atlas="icons_items" frame={`mat_${r}_badge`} size={32} />
                <span class="grow">
                  <b>{badge.name}</b> × {have}
                </span>
                <button class="btn ghost" data-nav disabled={have < 4} onClick={() => void app.cmd('craft.exchangeBadges', { regionId: r })}>
                  Đổi 4 → 1 {core.name}
                </button>
              </div>
            );
          })}
        </div>
      </section>
      <section class="col detail-col">
        {sel ? (
          <div class="detail">
            <h3 style={{ color: app.content.rarityById.get(sel.output.rarity)!.color }}>{itemName(app.content, sel.output)}</h3>
            <RarityBadge content={app.content} rarity={sel.output.rarity} />
            <p class="muted">
              Cấp yêu cầu {sel.output.level} · {sel.canWear ? 'bạn mặc được' : `chưa mặc được (bạn cấp ${c.level})`}
            </p>
            <div class="row wrap">
              {Object.entries(app.content.itemization.craftVariants).map(([id, v]) => (
                <button key={id} class={`chip ${(variant ?? app.content.itemization.defaultVariant[c.classId]) === id ? 'selected' : ''}`} data-nav onClick={() => setVariant(id)}>
                  {v.name}
                </button>
              ))}
            </div>
            <StatsBlock app={app} item={sel.output} />
            <h4>Nguyên liệu</h4>
            <ul class="stats-list">
              {sel.materials.map((m) => (
                <li key={m.materialId} class={m.have >= m.need ? '' : 'missing'}>
                  <span>{m.name}</span>
                  <b>
                    {m.have} / {m.need}
                  </b>
                </li>
              ))}
              <li class={sel.enoughGold ? '' : 'missing'}>
                <span>Phí</span>
                <b>{fmt(sel.fee)} vàng</b>
              </li>
            </ul>
            {!sel.enoughMaterials && <p class="warn">Còn thiếu nguyên liệu — đánh boss vùng hoặc đổi huy hiệu tại xưởng.</p>}
            <button
              class="btn primary"
              data-nav
              data-testid="craft"
              disabled={!sel.canCraft}
              onClick={() => void app.cmd('craft.make', { recipeId: sel.recipe.id, variant: variant ?? undefined })}
            >
              Chế tạo (thành công 100%)
            </button>
          </div>
        ) : (
          <p class="muted">Chọn công thức để xem nguyên liệu và kết quả trước khi chế tạo.</p>
        )}
      </section>
    </div>
  );
}

// ---------------------------------------------------------------- Đồng hành (pet)

const PETS = [
  { id: 'drone', name: 'Drone Đom Đóm', move: 'Bay ngang vai, đi xuyên góc tường — bám sát nhất.', color: '#9BFF3C' },
  { id: 'fox', name: 'Cáo Máy Đèn Lồng', move: 'Chạy bốn chân theo bạn; lạc xa thì hóa vệt sáng bắt kịp.', color: '#FF7A1A' },
  { id: 'turtle', name: 'Rùa Pha Lê Hộ Tống', move: 'Lơ lửng trôi chậm bên cạnh — vùng sáng rộng nhất.', color: '#C08BFF' },
] as const;

function PetTab({ app }: { app: App }) {
  const view = useChar(app)!;
  const c = view.character;
  if (c.level < 10) {
    return (
      <div class="base-body single">
        <p>
          Bạn đồng hành mở ở <b>cấp 10</b> (bạn đang cấp {c.level}). Ba pet có chức năng như nhau — soi sáng, báo bí mật gần, bắn tia hỗ trợ nhẹ — chỉ khác cách di chuyển. Chọn miễn phí, đổi được ở căn cứ bất cứ lúc nào.
        </p>
      </div>
    );
  }
  return (
    <div class="base-body single">
      <p class="muted">Chọn bạn đồng hành yêu thích. Không có pet "mạnh hơn"; đổi miễn phí ở căn cứ. Pet không đói, không buồn khi bạn nghỉ.</p>
      <div class="classes">
        {PETS.map((p) => (
          <button
            key={p.id}
            class={`class-card ${c.petId === p.id ? 'selected' : ''}`}
            style={{ '--class-color': p.color }}
            data-nav
            data-testid={`pet-${p.id}`}
            onClick={() => void app.cmd('pet.choose', { petId: p.id })}
          >
            <span class="class-name">{p.name}</span>
            <span class="class-blurb">{p.move}</span>
            {c.petId === p.id && <span class="soon">Đang đi cùng</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
