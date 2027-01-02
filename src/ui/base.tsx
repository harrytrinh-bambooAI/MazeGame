import { canEquip } from '@/domain/items/equipment';
import { HERO_GATE } from '@/domain/commands/heroCommands';
// Căn cứ: Balo (nhân vật + trang bị + tự bán + lịch sử bán), Cửa hàng (8 ô + ghim + quầy), Xưởng (công thức + đổi huy hiệu).
// Toàn bộ thao tác bằng bàn phím: ↑↓←→ chọn, Enter bấm, Esc quay lại. Logic nằm ở domain; UI chỉ gọi lệnh.
import { SALE_HISTORY_MAX } from '@/domain/inventory/soldHistory';
import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { createPortal } from 'preact/compat';
import { VARIANT_ICON } from './craftVariantIcon';
import type { App, BaseTab } from '@/app/App';
import type { CharacterRecord } from '@/domain/records';
import type { ItemStatId, RarityId, SlotId } from '@/content';
import { powerOfStats } from '@/domain/character/power';
import { CLASS_KIT_LIVE, kitCombat, kitWeaponOf } from '@/domain/character/classKit';
import { talentEffectsOf, talentLive } from '@/domain/character/talents';
import { BookWithTalent } from './talentTab';
import { KEEP_REASON_TEXT, protection } from '@/domain/autosell/autosell';
import type { CraftResult } from '@/domain/commands/craftCommands';
import { recipesFor, recipeStatus, WORKSHOP_FLAG, type RecipeStatus } from '@/domain/craft/craft';
import { BAG_GROUPS, bagCounts, isRecommended, querySales, queryEquipment, queryStacks, type EquipmentFilter } from '@/domain/inventory/query';
import { compareEquip, equipPowerDelta } from '@/domain/autoequip/autoequip';
import { EquipCompareBox, SetDeltaLines } from './equipCompare';
import { DtScroll, PowerChip, SetRow } from './itemDetail';
import { statValue } from './statText';
import { SetBenefits, SetTierMark } from './setBenefits';
import { OutfitMark, OutfitNote, outfitClasses } from './outfitMark';
import { boundIds, characterStats, equipmentBonuses, equippedItems, SET_TIER_LIVE, setTierOfRarity, shieldLocked, wornSlotOf, type SetStatus } from '@/domain/items/equipment';
import { unlockedSet, unlockLevel, unlockReady } from '@/domain/character/skills';
import { bookFits, ownsVariant, packSkills, PAGE_KEY, runeKey, runeOf, tierOf, usesVariant, variantOfSkill } from '@/domain/character/skillBooks';
import { EQUIP_SLOTS, isQuestItem, itemName, QUEST_ITEM_REASON, sellPrice, totalStats } from '@/domain/items/items';
import { heldItemIds } from '@/domain/trade/trade';
import { shouldAutoRead, speech } from '@/app/speech';
import { offerUsableNow, savingProgress } from '@/domain/shop/shop';
import type { ItemRecord, OfferRecord } from '@/domain/records';
import { useCompact, useKeyboardNav, useMedia860, usePhoneLand, useStore } from './hooks';
import { underDrawer } from '@/app/drawerCover';
import { PaperDoll } from './paperDoll';
import { PetDetail } from './petDetail';
import { MapSkinTab } from './mapSkinTab';
import { MAP_SKIN_LIVE } from '@/domain/mapSkin';
import { Icon, itemIconFrame, RarityBadge, stackIconFrame } from './icons';
import { bindSkillPopup } from './skillPopup';
import { LOCK_COLOR, popupAtk, skillPopupInfo, type PopupInfo } from '@/app/skillPopupApi';
import { KitVault } from './kitVault';
import { AtlasSprite } from './atlasSprite';
import { CollectionTab } from './collection';
import { ForgeGame, Sparkle, type ForgeItem } from './forgeGame';
import { petStageOf } from '@/domain/album';
import { bagMark } from './bagMarks';
import './uiShared.css';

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
  // Balo mở từ mê cung: Tab là phím đóng balo (giống phím mở) → đi giữa các nút bằng mũi tên.
  const ref = useKeyboardNav(back, { tab: !inMaze });
  const compact = useCompact();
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
  const petOpen = c.level >= app.content.pets.minLevel;
  // Màn nhỏ: nhãn tab ngắn (khóa = 🔒) để cả hàng tab vừa một dòng trên điện thoại ngang.
  // R14-1: tab có icon trước chữ; điện thoại ngang chỉ còn icon (chữ vào aria-label), khoá = 🔒 cạnh icon.
  const tabs: { id: BaseTab; ico: string; label: string; locked?: boolean }[] = inMaze
    ? [{ id: 'bag', ico: 'bag', label: 'Balo' }]
    : [
        { id: 'bag', ico: 'bag', label: 'Balo' },
        { id: 'shop', ico: 'shop', label: 'Cửa hàng' },
        { id: 'craft', ico: 'forge', label: 'Xưởng', locked: !workshop },
        { id: 'pet', ico: 'pet', label: 'Đồng hành', locked: !petOpen },
        ...(MAP_SKIN_LIVE ? [{ id: 'mapskin' as const, ico: '🎨', label: 'Trang trí map' }] : []),
        { id: 'collection', ico: 'collection', label: compact ? 'Sưu tập' : 'Bộ sưu tập' },
      ];
  return (
    <div class={`overlay base${compact ? ' compact' : ''}${inMaze ? ' in-maze' : ''}`} ref={ref}>
      <div class="base-panel">
        <header class="base-head">
          <div class="base-title">
            <div class="eyebrow">{inMaze ? 'Balo · đồng hồ mê cung đã dừng' : 'Căn cứ Đội Thám Hiểm'}</div>
            <h2>
              {c.name} · Cấp {c.level}
            </h2>
          </div>
          <nav class={`tabs base-tabs${tabs.length < 2 ? ' single' : ''}`}>
            {tabs.map((t) => (
              <button
                key={t.id}
                class={`chip base-tab ${tab === t.id ? 'selected' : ''}`}
                data-nav
                data-testid={`base-tab-${t.id}`}
                aria-label={t.locked ? `${t.label} (khóa)` : t.label}
                title={t.label}
                onClick={() => app.store.set({ baseTab: t.id })}
              >
                <span class="bt-ico" aria-hidden="true">{t.id === 'mapskin' ? t.ico : <Icon atlas="icons_ui" frame={t.ico} size={26} />}</span>
                {t.locked && <span class="bt-lock" aria-hidden="true"><Icon atlas="icons_ui" frame="lock" size={16} /></span>}
                <span class="bt-lbl">{t.label}</span>
              </button>
            ))}
          </nav>
          <div class="gold-box">
            <Icon atlas="icons_core" frame="coin" size={24} /> <b>{fmt(c.gold)}</b> <span class="gold-word">vàng</span>
          </div>
          <button class="btn close-x inbar" data-nav data-testid="base-close" aria-label={inMaze ? 'Đóng Balo' : 'Về làng'} title={inMaze ? 'Đóng (Tab)' : 'Về làng'} onClick={back}>
            <span aria-hidden="true">✖</span>
          </button>
        </header>
        {tab === 'bag' && <BagTab app={app} inMaze={inMaze} />}
        {tab === 'shop' && <ShopTab app={app} />}
        {tab === 'craft' && <CraftTab app={app} />}
        {tab === 'pet' && <PetTab app={app} />}
        {tab === 'mapskin' && MAP_SKIN_LIVE && <MapSkinTab app={app} />}
        {tab === 'collection' && <CollectionTab app={app} />}
      </div>
    </div>
  );
}

/** #57: điện thoại ngang (667, 932) — chi tiết là ngăn phủ từ phải; màn máy tính giữ cột riêng (PD-1126). */
function useDrawer(): boolean {
  const land = usePhoneLand();
  const wide = useMedia860();
  return land && !wide;
}

/** Khung «Chạm một món»: ngăn (điện thoại ngang) · cột luôn hiện (máy tính) · tấm trượt có nút quay lại (màn dưới 600 px). */
function DetailCol({ compact, open, onClose, empty, children }: { compact: boolean; open: boolean; onClose: () => void; empty: string; children: preact.ComponentChildren }) {
  const land = usePhoneLand();
  const drawer = useDrawer();
  const ref = useRef<HTMLElement>(null);
  // AC-103G-57-3: đóng xong, focus về đúng món đang chọn (viền chọn vẫn giữ).
  const close = () => {
    const root = ref.current?.closest('.base-body');
    onClose();
    // Món trong danh sách trước: ô trên hình nhân vật cũng sáng khi đang lọc theo ô.
    if (root) setTimeout(() => (root.querySelector<HTMLElement>('.bag-item.selected, .item-line.selected') ?? root.querySelector<HTMLElement>('.doll-slot.chosen'))?.focus(), 0);
  };
  const covering = open && (drawer || (compact && !land));
  useEffect(() => {
    if (!covering) return;
    // Esc / nút quay lại tay cầm đóng ngăn trước (không đóng cả Balo).
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      close();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [covering, onClose]);
  // Món đang focus bị ngăn che hoặc vừa biến mất → đưa focus vào nút đầu của ngăn cho phím / tay cầm.
  useEffect(() => {
    if (!drawer || !open) return;
    const a = document.activeElement;
    if (a && a !== document.body && !underDrawer(a)) return;
    (ref.current?.querySelector<HTMLElement>('.actions [data-nav]') ?? ref.current?.querySelector<HTMLElement>('[data-nav]'))?.focus();
  });
  if (drawer) {
    if (!open) return null;
    return (
      <section class="col detail-col pane drawer" data-testid="detail-pane" role="region" aria-label="Chi tiết món" ref={ref}>
        <button class="btn drawer-x" data-nav data-testid="detail-back" aria-label="Đóng chi tiết" onClick={close}>
          ✖
        </button>
        {children}
      </section>
    );
  }
  // Máy tính: cột riêng, luôn hiện.
  if (land) {
    return (
      <section class="col detail-col pane" data-testid="detail-pane">
        {open ? children : <p class="pane-empty">👈 Chạm một món để xem</p>}
      </section>
    );
  }
  if (compact) {
    if (!open) return null;
    return (
      <section class="col detail-col sheet" data-testid="detail-sheet" ref={ref}>
        <button class="btn ghost sheet-back" data-nav data-testid="detail-back" onClick={close}>
          ‹ Quay lại danh sách
        </button>
        {children}
      </section>
    );
  }
  return <section class="col detail-col">{open ? children : <p class="muted">{empty}</p>}</section>;
}

/** Món đang chọn (viền giữ nguyên sau khi đóng ngăn) và ngăn đang mở hay không. */
function usePick() {
  const [selId, setSelId] = useState<string | null>(null);
  const [shown, setShown] = useState(false);
  const pick = useCallback((id: string | null) => (setSelId(id), setShown(id !== null)), []);
  const hide = useCallback(() => setShown(false), []);
  return { selId, shown, pick, hide };
}

// ---------------------------------------------------------------- Balo

function statName(app: App, stat: string) {
  return app.content.itemization.affixes[stat as ItemStatId]?.name ?? stat;
}

function ItemLine({ app, item, onPick, selected, extra, setMark = true }: { app: App; item: Readonly<ItemRecord> | OfferRecord; onPick: () => void; selected: boolean; extra?: preact.ComponentChildren; setMark?: boolean }) {
  const r = app.content.rarityById.get(item.rarity)!;
  const land = usePhoneLand();
  return (
    <button class={`item-line ${selected ? 'selected' : ''}`} style={{ '--rc': r.color }} data-nav onClick={onPick}>
      <Sparkle on={'sparkle' in item && item.sparkle}>
        <Icon atlas="icons_items" frame={itemIconFrame(app.content, item)} size={land ? 40 : 36} />
      </Sparkle>
      <span class="grow">
        <b style={{ color: r.color }}>{itemName(app.content, item)}</b>
        <small>
          <Icon atlas="icons_core" frame={`rarity_${item.rarity}`} size={12} /> {land ? `Cấp ${item.level}` : `${r.name} · Cấp ${item.level}${item.setId ? ' · Đồ bộ' : ''}`}
        </small>
        {land && extra && <span class="meta-row">{extra}</span>}
      </span>
      {!land && extra}
      {setMark && SET_TIER_LIVE && item.setId && <span class="il-setmark"><SetTierMark app={app} tier={setTierOfRarity(app.content, item.rarity)} setId={item.setId} testid="item-set-mark" /></span>}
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
            <b>+{statValue(k, v)}</b>
            {other && d !== 0 ? <em class={d > 0 ? 'up' : 'down'}><Icon atlas="icons_ui" frame={d > 0 ? 'cmp_up' : 'cmp_down'} size={12} />{statValue(k, Math.abs(d)).replace('%', '')}</em> : <em />}
          </li>
        );
      })}
    </ul>
  );
}

/** IN-35 / DR-11: so Chiến lực với món đang mặc. Chỉ vẽ ▲; yếu hơn thì ô tối nhẹ, ngang không có dấu. Logic so sánh ở autoequip.equipPowerDelta. */
type PowerDelta = 'up' | 'same' | 'down';
/** K-245 (IN-38): khung icons_ui thay emoji nhóm Balo. */
const GROUP_FRAME: Record<string, string> = { equipment: 'bag_gear', consumable: 'bag_potion', book: 'bag_book', material: 'bag_material', favorite: 'bag_favorite', sold: 'bag_history' };
/** S98-23: nhóm Balo trống trên điện thoại = icon nhóm + chữ ngắn. */
function BagEmpty({ group, text = 'Trống' }: { group: string; text?: string }) {
  return <p class="bag-empty" data-testid="bag-empty"><Icon atlas="icons_ui" frame={GROUP_FRAME[group] ?? 'bag_gear'} size={64} /> {text}</p>;
}
function powerDelta(app: App, view: NonNullable<ReturnType<typeof useChar>>, it: Readonly<ItemRecord>): PowerDelta | undefined {
  return equipPowerDelta(app.content, view.character, view.items, it, CLASS_KIT_LIVE, SET_TIER_LIVE) ?? undefined;
}

/** IN-44: so với món đang mặc cùng ô (Balo + Cửa hàng; món cửa hàng = offer, id = offerId). Chính món đang mặc thì không so. */
function compareOf(app: App, view: NonNullable<ReturnType<typeof useChar>>, it: Readonly<ItemRecord> | OfferRecord) {
  const item = ('id' in it ? it : { ...it, id: it.offerId }) as Readonly<ItemRecord>;
  if (view.character.equipment[item.slot] === item.id) return null;
  return { itemId: item.id, c: compareEquip(app.content, view.character, view.items, item, CLASS_KIT_LIVE, SET_TIER_LIVE) };
}

/** #62: phần đầu khung chi tiết — hình + tên + «độ hiếm · loại · cấp», rồi chip Chiến lực và bảng so (món đang mặc thì không có). */
function DetailTop({ app, item, icon, extra, cmp }: { app: App; item: { templateId: string; slot: SlotId; rarity: ItemRecord['rarity']; level: number }; icon: preact.ComponentChildren; extra?: string; cmp: ReturnType<typeof compareOf> }) {
  const r = app.content.rarityById.get(item.rarity)!;
  const w = app.content.weaponTypes.get(app.content.itemTemplates.get(item.templateId)?.weaponType ?? ('' as never));
  const name = itemName(app.content, item as ItemRecord);
  return (
    <>
      <div class="detail-head">
        <span class="dt-ico" style={{ '--rc': r.color }}>{icon}</span>
        <div class="detail-title">
          <h3 class={name.length > 18 ? 'long' : ''} style={{ color: r.color }}>{name}</h3>
          <p class="muted dt-sub">
            <RarityBadge content={app.content} rarity={item.rarity} /> · {w ? `${w.name} ${w.hands} tay` : app.content.slots.find((s) => s.id === item.slot)?.name} · Cấp {item.level}
            {extra}
          </p>
        </div>
      </div>
      {cmp && (
        <div class="dt-top">
          <PowerChip c={cmp.c} />
          <EquipCompareBox itemId={cmp.itemId} c={cmp.c} statName={(k) => statName(app, k)} setLines={false} />
        </div>
      )}
    </>
  );
}

/** 🧥 Mặc đồ tốt nhất ngay trong Balo (EQ-AUTO-03). Công tắc Tự mặc đồ nằm ở Cài đặt (IN-12). */
function AutoEquipBar({ app }: { app: App }) {
  return (
    <span class="auto-equip-bar" data-testid="auto-equip-bar">
      <button class="chip" data-nav data-testid="equip-best" aria-label="Mặc đồ tốt nhất" title="Mặc đồ tốt nhất" onClick={() => void app.equipBest()}>
        <Icon atlas="icons_ui" frame="tb_autoequip" size={30} />
      </button>
    </span>
  );
}

export function BagTab({ app, inMaze }: { app: App; inMaze: boolean }) {
  return usePhoneLand() ? <BagLand app={app} inMaze={inMaze} /> : <BagTabClassic app={app} inMaze={inMaze} />;
}

/** Bảng Sắp xếp / Bán nhanh phủ toàn màn (lớp #ui), không bị kẹt trong cột phải của Balo (UR-09/10). */
const PANEL_HOST = (): HTMLElement => document.getElementById('ui') ?? document.body;

const SORTS: { id: NonNullable<EquipmentFilter['sort']>; icon: string; name: string }[] = [
  { id: 'newest', icon: 'tb_sort', name: 'Mới nhất' },
  { id: 'rarity', icon: 'gem', name: 'Độ hiếm' },
  { id: 'level', icon: '🎚️', name: 'Cấp' },
  { id: 'name', icon: '🔤', name: 'Tên' },
  { id: 'slot', icon: '🧩', name: 'Loại' },
];
/** Chiều mặc định cũ của từng kiểu (khớp query.ts): tên/loại tăng dần, còn lại giảm dần. */
const sortDir = (f: EquipmentFilter): 'asc' | 'desc' => f.dir ?? (f.sort === 'name' || f.sort === 'slot' ? 'asc' : 'desc');

/** IN-30: MỘT nút sắp xếp → bảng chọn kiểu + chiều ↑ tăng / ↓ giảm. */
function SortMenu({ filter, setFilter, withName }: { filter: EquipmentFilter; setFilter: (f: EquipmentFilter) => void; withName?: boolean }) {
  const [open, setOpen] = useState(false);
  const cur = SORTS.find((x) => x.id === filter.sort) ?? SORTS[0]!;
  const dir = sortDir(filter);
  const icon = (x: (typeof SORTS)[number]) => (x.icon === 'gem' ? <Icon atlas="icons_ui" frame="gem" size={18} /> : x.icon === 'tb_sort' ? <Icon atlas="icons_ui" frame="tb_sort" size={22} /> : x.icon);
  const dirIcon = (d: 'asc' | 'desc') => <Icon atlas="icons_ui" frame={d === 'asc' ? 'cmp_up' : 'cmp_down'} size={16} />;
  const ref = useKeyboardNav(() => setOpen(false));
  return (
    <>
      <button class="chip" data-nav data-testid="bag-sort" aria-label={`Sắp xếp: ${cur.name} ${dir === 'asc' ? 'tăng' : 'giảm'}`} title="Sắp xếp" onClick={() => setOpen(true)}>
        {icon(cur)} {dirIcon(dir)}{withName ? ` ${cur.name}` : ''}
      </button>
      {open &&
        createPortal(
        <div class="overlay center dim" ref={ref} data-testid="sort-panel">
          <div class="panel sort-panel">
            <div class="row wrap sort-opts">
              {SORTS.map((x) => (
                <button key={x.id} class={`chip ${x.id === cur.id ? 'selected' : ''}`} data-nav data-testid={`sort-${x.id}`} aria-pressed={x.id === cur.id} onClick={() => setFilter({ ...filter, sort: x.id })}>
                  {icon(x)} {x.name}
                </button>
              ))}
            </div>
            <div class="row sort-foot">
              {(['asc', 'desc'] as const).map((d) => (
                <button key={d} class={`chip ${d === dir ? 'selected' : ''}`} data-nav data-testid={`sort-dir-${d}`} aria-pressed={d === dir} aria-label={d === 'asc' ? 'Tăng dần' : 'Giảm dần'} onClick={() => setFilter({ ...filter, dir: d })}>
                  {dirIcon(d)} {d === 'asc' ? 'Tăng' : 'Giảm'}
                </button>
              ))}
              <button class="btn primary" data-nav data-testid="sort-close" onClick={() => setOpen(false)}>
                Xong
              </button>
            </div>
          </div>
        </div>,
        PANEL_HOST(),
        )}
    </>
  );
}

/** 💰 Bán nhanh (K-251228-247): chọn theo loại (Thường/Tốt/Tím/Huyền thoại), bỏ chọn từng món, bán đúng danh sách chọn bằng lệnh item.sell. Không bao giờ có đồ mặc/bộ nghề khác/khoá/ưa thích. */
function QuickSell({ app }: { app: App }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button class="chip" data-nav data-testid="bag-quicksell" aria-label="Bán nhanh" title="Bán nhanh" onClick={() => setOpen(true)}>
        <Icon atlas="icons_ui" frame="tb_quicksell" size={30} />
      </button>
      {open && <QuickSellConfirm app={app} onClose={() => setOpen(false)} />}
    </>
  );
}

/** 4 loại Bán nhanh theo độ hiếm thật của game (5 bậc): Thường · Tốt · Tím = Hiếm · Huyền thoại gồm cả Thần thoại. */
const QS_CATS: { id: string; name: string; rarities: RarityId[] }[] = [
  { id: 'common', name: 'Thường', rarities: ['common'] },
  { id: 'uncommon', name: 'Tốt', rarities: ['uncommon'] },
  { id: 'rare', name: 'Tím', rarities: ['rare'] },
  { id: 'legendary', name: 'Huyền thoại', rarities: ['legendary', 'mythic'] },
];

function QuickSellConfirm({ app, onClose }: { app: App; onClose: () => void }) {
  const view = useChar(app)!;
  const ref = useKeyboardNav(onClose);
  const [cats, setCats] = useState<string[]>([]);
  const [off, setOff] = useState<string[]>([]); // món đã bỏ chọn
  // Chỉ món bán được: không đang mặc, không khoá, không ★ ưa thích, không giữ cho đổi đồ, không bạn đồng hành, không vật nhiệm vụ.
  const eligible = useMemo(() => {
    const bound = boundIds(view.character); // đang mặc + bộ của nghề khác
    const held = heldItemIds(view.character);
    return [...view.items.values()].filter(
      (it) => it.state === 'OWNED' && !bound.has(it.id) && !held.has(it.id) && !it.locked && !it.favorite && it.slot !== 'pet' && !isQuestItem(app.content, it),
    );
  }, [view]);
  const catOf = (it: Readonly<ItemRecord>) => QS_CATS.find((c) => c.rarities.includes(it.rarity))?.id;
  const count = (id: string) => eligible.filter((it) => catOf(it) === id).length;
  const shown = eligible.filter((it) => cats.includes(catOf(it) ?? '')).sort((x, y) => sellPrice(app.content, y) - sellPrice(app.content, x));
  const chosen = shown.filter((it) => !off.includes(it.id));
  const total = chosen.reduce((n, it) => n + sellPrice(app.content, it), 0);
  const toggleCat = (id: string) => {
    const ids = eligible.filter((it) => catOf(it) === id).map((it) => it.id);
    setOff(off.filter((x) => !ids.includes(x))); // bấm loại = chọn lại tất cả món loại đó
    setCats(cats.includes(id) ? cats.filter((c) => c !== id) : [...cats, id]);
  };
  const toggleItem = (id: string) => setOff(off.includes(id) ? off.filter((x) => x !== id) : [...off, id]);
  const sell = async () => {
    await app.cmd('item.sell', { itemIds: chosen.map((i) => i.id), confirm: true });
    onClose();
  };
  return createPortal(
    <div class="overlay center dim" ref={ref} data-testid="quicksell-panel">
      <div class="panel quicksell">
        <div class="qs-head">
          <b class="qs-title"><Icon atlas="icons_ui" frame="tb_quicksell" size={24} /> Bán nhanh</b>
          <p data-testid="quicksell-summary">
            <b data-testid="quicksell-count">{chosen.length}</b> món · +<b data-testid="quicksell-gold">{fmt(total)}</b> vàng
          </p>
        </div>
        <div class="qs-cats">
          {QS_CATS.map((c) => {
            const r = app.content.rarityById.get(c.rarities[0])!;
            const n = count(c.id);
            return (
              <button
                key={c.id}
                class={`chip qs-cat${cats.includes(c.id) ? ' on' : ''}`}
                style={{ '--rc': r.color } as never}
                data-nav
                data-testid={`qs-cat-${c.id}`}
                aria-pressed={cats.includes(c.id)}
                disabled={n === 0}
                onClick={() => toggleCat(c.id)}
              >
                {c.name} <b data-testid={`qs-cat-n-${c.id}`}>{n}</b>
              </button>
            );
          })}
        </div>
        <div class="qs-grid item-list short" data-testid="qs-grid">
          {shown.length === 0 && <small class="muted">Bấm loại đồ để chọn món bán.</small>}
          {shown.map((it) => (
            <button
              key={it.id}
              class={`bag-item qs-item${off.includes(it.id) ? ' dim' : ' picked'}`}
              style={{ '--rc': app.content.rarityById.get(it.rarity)!.color } as never}
              data-nav
              data-testid="qs-item"
              aria-label={itemName(app.content, it)}
              aria-pressed={!off.includes(it.id)}
              onClick={() => toggleItem(it.id)}
            >
              <Icon atlas="icons_items" frame={itemIconFrame(app.content, it)} size={34} />
              <i class="lv" aria-hidden="true">{it.level}</i>
            </button>
          ))}
        </div>
        <div class="row">
          <button class="btn ghost" data-nav data-testid="quicksell-close" onClick={onClose}>Hủy</button>
          <button class="btn primary qs-confirm" data-nav data-testid="autosell-confirm" disabled={!chosen.length} onClick={() => void sell()}>
            ✓ Xác nhận
          </button>
        </div>
      </div>
    </div>,
    document.getElementById('ui') ?? document.body,
  );
}

/** Điện thoại ngang: búp bê giấy + lưới đồ icon (DES-BAG-01). Chạm ô trống = lọc lưới theo ô; chi tiết thay lưới (điện thoại) hoặc cột riêng (iPad / PC). */
function BagLand({ app, inMaze }: { app: App; inMaze: boolean }) {
  const view = useChar(app)!;
  const c = view.character;
  const [group, setGroup] = useState<string>(app.hintReturn ? 'book' : 'equipment');
  const [filter, setFilter] = useState<EquipmentFilter>({ sort: 'newest' });
  const [limit, setLimit] = useState(PAGE);
  const { selId, shown, pick: pickItem, hide } = usePick();
  const [setOpen, setSetOpen] = useState(false);
  const counts = bagCounts(view);
  const worn = equippedItems(c, view.items);
  const stats = characterStats(app.content, { ...c, classKit: CLASS_KIT_LIVE, setTier: SET_TIER_LIVE }, view.items);
  const bonuses = equipmentBonuses(app.content, c, view.items, SET_TIER_LIVE);
  const page = useMemo(
    () =>
      group === 'equipment' || group === 'favorite'
        ? queryEquipment(app.content, view, { ...filter, slot: undefined, lockedOrFavorite: group === 'favorite' || undefined, excludeEquipped: true }, { offset: 0, limit })
        : null,
    [view, filter, group, limit, view.items.size, c.equipment],
  );
  const picked = selId ? view.items.get(selId) : undefined;
  const sel = picked?.state === 'OWNED' ? picked : undefined; // đã bán / đã đổi đi: ngăn đóng, không còn nút Mặc / Bán
  const lockedShield = shieldLocked(app.content, c, view.items);
  const recSlots = useMemo(() => {
    const out = new Set<SlotId>();
    for (const it of queryEquipment(app.content, view, { sort: 'newest', excludeEquipped: true }, { offset: 0, limit: 400 }).items) if (isRecommended(app.content, view, it)) out.add(it.slot);
    return out;
  }, [view, view.items.size, c.equipment]);
  const best = bonuses.sets.reduce((m, s) => Math.max(m, s.pieces), 0);
    const slotName = filter.slot ? app.content.slots.find((s) => s.id === filter.slot)?.name ?? '' : '';
  const showSet = setOpen && !sel && best > 0;
  const showItem = shown && !!sel && (group === 'equipment' || group === 'favorite');
  const detailOpen = showItem || showSet;
  const pick = (id: string | null) => (pickItem(id), setSetOpen(false));
  const closeSheet = useCallback(() => (hide(), setSetOpen(false)), []);
  return (
    <div class="base-body bag-doll-body drawer-host" data-testid="bag-body">
      <PaperDoll
        app={app}
        c={c}
        worn={worn}
        shieldLocked={lockedShield}
        selItemId={selId}
        filterSlot={filter.slot}
        recSlots={recSlots}
        stats={stats}
        power={powerOfStats(stats, CLASS_KIT_LIVE)}
        kit={CLASS_KIT_LIVE ? kitCombat(app.content, c.classId, c.level, talentEffectsOf(app.content, c.classId, c.flags, kitWeaponOf(app.content, c, view.items))) : null}
        setPieces={best > 0 ? `⭐ ${best}/6` : ''}
        setInfo={bonuses.sets}
        setOpen={showSet}
        onSetToggle={() => (setSetOpen(!showSet), pickItem(null))}
        onWorn={(it) => (setGroup('equipment'), pick(it.id), setFilter({ ...filter, slot: undefined }))}
        onEmpty={(slot) => (setGroup('equipment'), pick(null), setFilter({ ...filter, slot: filter.slot === (slot === 'ring2' ? 'ring' : slot) ? undefined : slot === 'ring2' ? 'ring' : slot }))}
      />
      <section class="col bag-right">
        <nav class="bag-groups-row" data-testid="bag-groups">
          {BAG_GROUPS.filter((g) => g.id !== 'pet' && g.id !== 'quest').map((g) => (
            <button key={g.id} class={`chip ${group === g.id ? 'selected' : ''}`} data-nav aria-label={g.name} title={g.name} onClick={() => (setGroup(g.id), pick(null))}>
              <span class="gi"><Icon atlas="icons_ui" frame={GROUP_FRAME[g.id] ?? 'bag_gear'} size={30} /></span>
              <small>{counts[g.id]}</small>
            </button>
          ))}
        </nav>
        {page && (
          <>
            <div class="bag-grid" data-testid="bag-list">
              {page.items.length === 0 && <BagEmpty group={group} />}
              {page.items.map((it) => {
                const r = app.content.rarityById.get(it.rarity)!;
                const dim = !!filter.slot && it.slot !== filter.slot;
                const delta = powerDelta(app, view, it);
                const mark = bagMark(delta, SET_TIER_LIVE && !!it.setId);
                return (
                  <button
                    key={it.id}
                    class={`bag-item${it.id === selId ? ' selected' : ''}${dim ? ' dim' : ''}${delta === 'down' ? ' weak' : ''}`}
                    style={{ '--rc': r.color } as never}
                    data-nav
                    data-testid="bag-item"
                    data-item={it.id}
                    aria-label={itemName(app.content, it)}
                    onClick={() => pick(it.id)}
                  >
                    <Sparkle on={it.sparkle}>
                      <Icon atlas="icons_items" frame={itemIconFrame(app.content, it)} size={34} />
                    </Sparkle>
                    <i class="lv" aria-hidden="true" data-testid="bag-item-lv">{it.level}</i>
                    {mark === 'up' && <i class="pw up" data-testid="bag-item-power" data-delta="up" aria-hidden="true"><Icon atlas="icons_ui" frame="cmp_up" size={16} /></i>}
                    {it.level > c.level && <i class="lk" aria-hidden="true"><Icon atlas="icons_ui" frame="lock" size={14} /></i>}
                    <OutfitMark classes={outfitClasses(app, c, it.id)} />
                    {mark === 'set' && it.setId && <span class="il-setmark tile"><SetTierMark app={app} tier={setTierOfRarity(app.content, it.rarity)} setId={it.setId} testid="item-set-mark" /></span>}
                  </button>
                );
              })}
              {page.total > page.items.length && (
                <button class="btn ghost" data-nav onClick={() => setLimit(limit + PAGE)}>
                  Xem thêm ({fmt(page.total - page.items.length)} món)
                </button>
              )}
            </div>
            <div class="bag-tools">
              <SortMenu filter={filter} setFilter={setFilter} />
              <button class={`chip ${filter.recommended ? 'selected' : ''}`} data-nav data-testid="bag-recommended" aria-pressed={!!filter.recommended} aria-label="Gợi ý" title="Gợi ý" onClick={() => setFilter({ ...filter, recommended: !filter.recommended || undefined })}>
                💡
              </button>
              <QuickSell app={app} />
              <AutoEquipBar app={app} />
              {filter.slot && (
                <button class="chip selected" data-nav data-testid="bag-slot-filter" aria-label={`Bỏ lọc ${slotName}`} onClick={() => setFilter({ ...filter, slot: undefined })}>
                  <Icon atlas="icons_items" frame={filter.slot} size={26} />
                  <span class="x" aria-hidden="true">✕</span>
                </button>
              )}
            </div>
          </>
        )}
        {group === 'book' && <SkillBooksPanel app={app} inMaze={inMaze} />}
        {(group === 'consumable' || group === 'material' || (group === 'book' && !CLASS_KIT_LIVE)) && <StackList app={app} group={group} inMaze={inMaze} />}
        {group === 'sold' && <SalesList app={app} />}
      </section>
      <DetailCol compact open={detailOpen} onClose={closeSheet} empty="">
        {showItem && sel ? <ItemDetail app={app} item={sel} /> : showSet && <div class="detail set-detail" data-testid="set-detail"><SetBenefits app={app} sets={bonuses.sets} /></div>}
      </DetailCol>
    </div>
  );
}

function BagTabClassic({ app, inMaze }: { app: App; inMaze: boolean }) {
  const view = useChar(app)!;
  const c = view.character;
  const [group, setGroup] = useState<string>(app.hintReturn ? 'book' : 'equipment');
  const [filter, setFilter] = useState<EquipmentFilter>({ sort: 'newest' });
  const [limit, setLimit] = useState(PAGE);
  const [selId, setSelId] = useState<string | null>(null);
  const compact = useCompact();
  const land = usePhoneLand();
  const counts = bagCounts(view);
  const worn = equippedItems(c, view.items);
  const stats = characterStats(app.content, { ...c, classKit: CLASS_KIT_LIVE, setTier: SET_TIER_LIVE }, view.items);
  const bonuses = equipmentBonuses(app.content, c, view.items, SET_TIER_LIVE);
  const kit = CLASS_KIT_LIVE ? kitCombat(app.content, c.classId, c.level, talentEffectsOf(app.content, c.classId, c.flags, kitWeaponOf(app.content, c, view.items))) : null;
  const page = useMemo(
    () =>
      group === 'equipment' || group === 'favorite'
        ? queryEquipment(app.content, view, { ...filter, lockedOrFavorite: group === 'favorite' || undefined, excludeEquipped: true }, { offset: 0, limit })
        : null,
    [view, filter, group, limit, view.items.size, c.equipment],
  );
  const picked = selId ? view.items.get(selId) : undefined;
  const sel = picked?.state === 'OWNED' ? picked : undefined; // đã bán / đã đổi đi: ngăn đóng, không còn nút Mặc / Bán

  // Màn nhỏ: cột trái là thanh nhóm dọc (thêm "Đang mặc" = cột trang bị), nội dung một cột, chi tiết là tấm trượt.
  const showEquip = !compact || group === 'worn';
  // Điện thoại ngang: nhóm là lưới biểu tượng 2 cột (tên nằm ở aria-label + tiêu đề cột), để không phải cuộn thanh nhóm.
    const GROUP_NAME: Record<string, string> = { worn: 'Đang mặc', ...Object.fromEntries(BAG_GROUPS.map((g) => [g.id, g.name])) };
  const groupNav = (
    <nav class={`tabs small${compact ? ' rail' : ''}${land ? ' icons' : ''}`} data-testid="bag-groups">
      {compact && (
        <button class={`chip ${group === 'worn' ? 'selected' : ''}`} data-nav data-testid="bag-worn" aria-label="Đang mặc" title="Đang mặc" onClick={() => setGroup('worn')}>
          {land ? <span class="gi">🧍</span> : 'Đang mặc'}
        </button>
      )}
      {BAG_GROUPS.filter((g) => g.id !== 'pet' && g.id !== 'quest').map((g) => (
        <button key={g.id} class={`chip ${group === g.id ? 'selected' : ''}`} data-nav aria-label={g.name} title={g.name} onClick={() => (setGroup(g.id), setSelId(null))}>
          {land ? (
            <>
              <span class="gi"><Icon atlas="icons_ui" frame={GROUP_FRAME[g.id] ?? 'bag_gear'} size={30} /></span>
              <small>{counts[g.id]}</small>
            </>
          ) : (
            <>
              {g.name} <small>{counts[g.id]}</small>
            </>
          )}
        </button>
      ))}
    </nav>
  );
  return (
    <div class={`base-body${compact ? ' compact-bag' : ''}`}>
      {compact && groupNav}
      {showEquip && <section class="col equip-col">
        <h3>Trang bị</h3>
        <div class="slots">
          {EQUIP_SLOTS.map((slot: SlotId) => {
            const it = worn.get(slot);
            const locked = slot === 'shield' && shieldLocked(app.content, c, view.items);
            const def = app.content.slots.find((s) => s.id === slot)!;
            return (
              <button key={slot} class={`slot ${it ? '' : 'empty'} ${locked ? 'locked' : ''}`} data-nav onClick={() => it && setSelId(it.id)} title={def.name}>
                {it ? (
                  <Sparkle on={it.sparkle}>
                    <Icon atlas="icons_items" frame={itemIconFrame(app.content, it)} size={40} />
                  </Sparkle>
                ) : (
                  <Icon atlas="icons_items" frame={slot} size={30} />
                )}
                <small style={it ? { color: app.content.rarityById.get(it.rarity)!.color } : undefined}>{locked ? 'Khóa (2 tay)' : def.name}</small>
              </button>
            );
          })}
        </div>
        <ul class="stats-list char-stats">
          <li data-testid="power"><span>⚡ Chiến lực</span><b>{fmt(powerOfStats(stats, CLASS_KIT_LIVE))}</b></li>
          <li><span>HP</span><b>{fmt(stats.hp)}</b></li>
          <li><span>Mana</span><b>{fmt(stats.mana)}</b></li>
          <li><span>Tấn công</span><b>{fmt(stats.atk)}</b></li>
          <li><span>Phòng thủ</span><b>{fmt(stats.def)}</b></li>
          <li><span>Tốc độ</span><b>{Math.round(stats.speed)}</b></li>
          {kit && kit.critRate > 0 && <li data-testid="kit-crit"><span>💥 Chí mạng</span><b>{Math.round(kit.critRate * 100)}%</b></li>}
          {kit && kit.cdr > 0 && <li data-testid="kit-cdr"><span>⏱ Giảm hồi chiêu</span><b>−{Math.round(kit.cdr * 100)}%</b></li>}
        </ul>
        {passivesFor(app, c).map((ps) => (
          <div key={ps.unlock} class={`set-status ${ps.on ? '' : 'muted'}`} data-testid={`passive-${ps.unlock}`}>
            <b>{ps.name}</b><span class="ps-desc"> · {ps.desc}</span>
            <small> · {ps.on ? 'đang bật' : ps.need}</small>
          </div>
        ))}
        <SetBenefits app={app} sets={bonuses.sets} />
      </section>}

      {(!compact || group !== 'worn') && <section class="col list-col">
        {!compact && groupNav}
        <AutoEquipBar app={app} />
        {land && <h3 class="group-title">{GROUP_NAME[group]}</h3>}
        {page && (
          <>
            <div class="row filters">
              {!land && <input
                class="name"
                placeholder="Tìm tên (gõ không dấu cũng được)"
                data-nav
                value={filter.search ?? ''}
                onInput={(e) => setFilter({ ...filter, search: (e.target as HTMLInputElement).value })}
              />}
              <select data-nav value={filter.slot ?? ''} onChange={(e) => setFilter({ ...filter, slot: ((e.target as HTMLSelectElement).value || undefined) as SlotId | undefined })}>
                <option value="">Mọi ô</option>
                {app.content.slots.filter((s) => s.id !== 'pet' && s.id !== 'ring2').map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <SortMenu filter={filter} setFilter={setFilter} withName={!land} />
              <button class={`chip ${filter.recommended ? 'selected' : ''}`} data-nav data-testid="bag-recommended" aria-pressed={!!filter.recommended} aria-label="Gợi ý" title="Gợi ý" onClick={() => setFilter({ ...filter, recommended: !filter.recommended || undefined })}>
                💡{land ? '' : ' Gợi ý'}
              </button>
              <QuickSell app={app} />
            </div>
            <div class="item-list" data-testid="bag-list">
              {page.items.length === 0 && <p class="muted">{land ? 'Trống' : `Chưa có món nào ở đây.${compact && worn.size > 0 ? ' Đồ đang mặc nằm ở mục "Đang mặc".' : ''}`}</p>}
              {page.items.map((it) => {
                const delta = powerDelta(app, view, it);
                const mark = bagMark(delta, SET_TIER_LIVE && !!it.setId, it.locked || it.favorite);
                return (
                <ItemLine
                  key={it.id}
                  app={app}
                  item={it}
                  selected={it.id === selId}
                  setMark={mark === 'set'}
                  onPick={() => setSelId(it.id)}
                  extra={
                    <span class="tags">
                      {it.isNew && <em class="tag new">Mới</em>}
                      {mark === 'up' && <em class="tag pw up" data-testid="bag-item-power" data-delta="up"><Icon atlas="icons_ui" frame="cmp_up" size={16} /></em>}
                      {it.level > c.level && <em class="tag">{land ? `🔒${it.level}` : `Cần cấp ${it.level}`}</em>}
                      {mark === 'star' && <em class="tag">★</em>}
                    </span>
                  }
                />
                );
              })}
              {page.total > page.items.length && (
                <button class="btn ghost" data-nav onClick={() => setLimit(limit + PAGE)}>
                  Xem thêm ({fmt(page.total - page.items.length)} món)
                </button>
              )}
            </div>
          </>
        )}
        {group === 'book' && <SkillBooksPanel app={app} inMaze={inMaze} />}
        {(group === 'consumable' || group === 'material' || (group === 'book' && !CLASS_KIT_LIVE)) && <StackList app={app} group={group} inMaze={inMaze} />}
        {group === 'sold' && <SalesList app={app} />}
      </section>}

      <DetailCol compact={compact} open={!!sel} onClose={() => setSelId(null)} empty="Chọn một món để xem chi tiết và so sánh.">
        {sel && <ItemDetail app={app} item={sel} />}
      </DetailCol>
    </div>
  );
}

/** Tooltip món: trạng thái bộ của món (đang mặc mấy món); chưa mặc món nào → bộ 0/12 với nấc của món này. */
function tipSet(app: App, view: NonNullable<ReturnType<typeof useChar>>, item: { setId: string | null; rarity: string }): SetStatus {
  const cur = equipmentBonuses(app.content, view.character, view.items, SET_TIER_LIVE).sets.find((x) => x.setId === item.setId);
  return cur ?? { setId: item.setId!, name: app.content.sets.get(item.setId!)?.name ?? '', pieces: 0, active: [], multiplier: 1, tiers: {}, color: setTierOfRarity(app.content, item.rarity) };
}

function ItemDetail({ app, item }: { app: App; item: Readonly<ItemRecord> }) {
  const view = useChar(app)!;
  const c = view.character;
  const worn = equippedItems(c, view.items);
  const wslot = wornSlotOf(c, item);
  const current = worn.get(wslot ?? item.slot);
  const isWorn = !!wslot;
  // #62: bảng mốc đóng mặc định; đổi món thì gọn lại (khoá theo id món).
  const [openSet, setOpenSet] = useState<string | null>(null);
  const set = SET_TIER_LIVE && item.setId ? tipSet(app, view, item) : null;
  const cmp = compareOf(app, view, item);
  const keep = protection(app.content, c, view.items, item);
  useEffect(() => {
    if (item.isNew) void app.cmd('item.setFlags', { itemIds: [item.id], isNew: false });
  }, [item.id]);
  const quest = isQuestItem(app.content, item);
  const outfit = isWorn ? [] : outfitClasses(app, c, item.id); // DN-10: đồ của bộ nghề khác
  const wrongClass = HERO_GATE.live && !isWorn && canEquip(app.content, c, view.items, item) === 'WRONG_CLASS';
  const sell = async () => {
    // Vật nhiệm vụ (PD-426): nút mờ nhưng vẫn bấm được → nghiệp vụ từ chối, hiện lý do (toast) + đọc to.
    if (outfit.length) return void app.cmd('item.sell', { itemIds: [item.id] }); // lệnh từ chối, hiện lý do
    if (quest) {
      const st = app.store.get().settings;
      if (shouldAutoRead({ readAloud: st.readAloud, status: speech.status, unlocked: speech.unlocked })) speech.speak(QUEST_ITEM_REASON);
      await app.cmd('item.sell', { itemIds: [item.id] });
      return;
    }
    const rare = app.content.rarityById.get(item.rarity)!.tier >= 2 || item.favorite;
    if (rare && !window.confirm(`Bán ${itemName(app.content, item)}? Đây là đồ hiếm/ưa thích. Bạn có thể mua lại trong Lịch sử bán.`)) return;
    await app.cmd('item.sell', { itemIds: [item.id], confirm: rare });
  };
  return (
    <div class="detail dt">
      <DetailTop app={app} item={item} cmp={cmp} icon={<Sparkle on={item.sparkle}><Icon atlas="icons_items" frame={itemIconFrame(app.content, item)} size={44} /></Sparkle>} />
      {set && <SetRow app={app} s={set} open={openSet === item.id} onToggle={() => setOpenSet(openSet === item.id ? null : item.id)} />}
      <DtScroll key={item.id}>
        {set && openSet === item.id && (
          <div class="set-tip" data-testid="set-tip">
            <SetBenefits app={app} sets={[set]} />
          </div>
        )}
        {cmp && <SetDeltaLines c={cmp.c} />}
        {item.level > c.level && (
          <p class="warn">
            Bạn đang cấp {c.level}. Món này được giữ trong balo để dùng sau.
          </p>
        )}
        <OutfitNote c={c} classes={outfit} />
        <StatsBlock app={app} item={item} compareTo={!isWorn ? current : undefined} />
        {!isWorn && current && <p class="muted small more-text">So với {itemName(app.content, current)} đang mặc.</p>}
      </DtScroll>
      <div class="row wrap actions">
        {isWorn ? (
          <button class="btn" data-nav onClick={() => void app.cmd('item.unequip', { slot: wslot ?? item.slot })}>Tháo ra</button>
        ) : (
          /* Sai nghề (món bộ nghề khác): nút mờ, bấm vẫn hiện lý do như nút Bán. Cờ đổi nghề tắt: y như cũ. */
          <button class="btn primary" data-nav data-testid="equip" aria-disabled={wrongClass} style={wrongClass ? { opacity: 0.5 } : undefined} onClick={() => void app.cmd('item.equip', { itemId: item.id })}>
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
          <button class={`btn ghost${quest ? ' muted' : ''}`} data-nav data-testid="sell" aria-label={outfit.length ? 'Bán, đang khoá' : quest ? undefined : `Bán ${fmt(sellPrice(app.content, item))} vàng`} aria-disabled={quest || outfit.length > 0} style={quest || outfit.length ? { opacity: 0.5 } : undefined} onClick={() => void sell()}>
            {outfit.length ? '🔒 Bán' : quest ? QUEST_ITEM_REASON : `Bán · ${fmt(sellPrice(app.content, item))}`}
          </button>
        )}
      </div>
      {keep && <p class="muted small more-text">Tự bán sẽ giữ món này: {KEEP_REASON_TEXT[keep]}.</p>}
    </div>
  );
}

/** Dòng kỹ năng ở màn kỹ năng: rê chuột / giữ ngón ~0,5 s → pop-up mô tả chiêu (DES-SKILL-01). */
function SkillRow({ info, skillId, class: cls, children }: { info: () => PopupInfo; skillId: string; class: string; children: preact.ComponentChildren }) {
  const ref = useRef<HTMLDivElement>(null);
  const get = useRef(info);
  get.current = info;
  useEffect(() => (ref.current ? bindSkillPopup(ref.current, () => get.current()) : undefined), []);
  return (
    <div ref={ref} class={cls} data-testid={`skill-row-${skillId}`}>
      {children}
    </div>
  );
}

/** Sách kỹ năng (Docs/product/PROPOSAL-SACH.md): bậc bằng trang · dạng biến thể · ô Ấn ở bậc 3. Đổi dạng/Ấn chỉ ở làng. */
function SkillBooksPanel({ app, inMaze }: { app: App; inMaze: boolean }) {
  const view = useChar(app)!;
  const c = view.character;
  const cfg = app.content.progression.skillBooks;
  const qty = (k: string) => view.stacks.get(k)?.qty ?? 0;
  const pages = qty(PAGE_KEY);
  const unlocked = unlockedSet(app.content, c.level, c.flags);
  const books = ['book:variant_1', 'book:variant_2', 'book:variant'];
  const runesOwned = cfg.runes.filter((r) => qty(runeKey(r.id)) > 0);
  if (CLASS_KIT_LIVE)
    return (
      <div class="skill-books" data-testid="skill-books">
        {talentLive(app.content) ? (
          <BookWithTalent app={app} c={c} inMaze={inMaze}>
            <KitVault app={app} c={c} inMaze={inMaze} qty={qty} />
          </BookWithTalent>
        ) : (
          <KitVault app={app} c={c} inMaze={inMaze} qty={qty} />
        )}
      </div>
    );
  return (
    <div class="skill-books" data-testid="skill-books">
      <h3>Sách kỹ năng · {fmt(pages)} trang</h3>
      <p class="muted small">Trang nâng bậc kỹ năng (−{Math.round(cfg.tierCdr * 100)}% hồi chiêu, +{Math.round(cfg.tierPower * 100)}% hiệu lực mỗi bậc). Sách biến thể mở dạng thứ hai. Bậc 3 có ô Ấn.</p>
      {packSkills(app.content, c.classId).map((s) => {
        const open = unlocked.has(s.unlock);
        const tier = tierOf(c.flags, s.id);
        const cost = tier < 3 ? cfg.tierCost[tier - 1]! : 0;
        const v = variantOfSkill(app.content, s.id);
        const owns = ownsVariant(c.flags, s.id);
        const using = usesVariant(c.flags, s.id);
        const rune = runeOf(c.flags, s.id);
        if (!open)
          return (
            <SkillRow key={s.id} skillId={s.id} class="item-line static dim" info={() => ({ ...skillPopupInfo(s, { content: app.content }), color: LOCK_COLOR, lockLevel: unlockLevel(app.content, s.unlock) })}>
              <Icon atlas="icons_skills" frame={s.id} size={36} />
              <span class="grow">
                <b>{s.name}</b>
                <small>Mở ở cấp {unlockLevel(app.content, s.unlock)} + nghi thức cốt truyện</small>
              </span>
            </SkillRow>
          );
        return (
          <div key={s.id} class="skill-book">
            <SkillRow skillId={s.id} class="item-line static" info={() => skillPopupInfo(using && v ? v : s, { content: app.content, atk: popupAtk(app.content, c, view.items), tier })}>
              <Icon atlas="icons_skills" frame={using && v ? v.id : s.id} size={36} />
              <span class="grow">
                <b>{using && v ? v.name : s.name}</b> · Bậc {tier}/3
                <small>{(using && v ? v : s).desc}</small>
              </span>
              {tier < 3 && (
                <button class="btn" data-nav disabled={pages < cost} onClick={() => void app.cmd('skill.upgrade', { skillId: s.id })}>
                  Nâng bậc · {cost} trang
                </button>
              )}
            </SkillRow>
            {v && (
              <div class="row wrap indent">
                {owns ? (
                  <>
                    <button class={`chip ${!using ? 'selected' : ''}`} data-nav disabled={inMaze} onClick={() => void app.cmd('skill.setForm', { skillId: s.id, variant: false })}>
                      {s.name}
                    </button>
                    <button class={`chip ${using ? 'selected' : ''}`} data-nav disabled={inMaze} onClick={() => void app.cmd('skill.setForm', { skillId: s.id, variant: true })}>
                      {v.name}
                    </button>
                    {inMaze && <small class="muted">Đổi dạng ở làng</small>}
                  </>
                ) : (
                  <>
                    <small class="muted grow">
                      Biến thể <b>{v.name}</b>: {v.desc}
                    </small>
                    {books
                      .filter((b) => qty(b) > 0 && bookFits(b, s.unlock))
                      .slice(0, 1)
                      .map((b) => (
                        <button key={b} class="btn primary" data-nav onClick={() => void app.cmd('skill.learnVariant', { skillId: s.id, using: b })}>
                          Học bằng sách
                        </button>
                      ))}
                    <button class="btn ghost" data-nav disabled={pages < cfg.pagesPerBook} onClick={() => void app.cmd('skill.learnVariant', { skillId: s.id, using: 'pages' })}>
                      Đổi {cfg.pagesPerBook} trang
                    </button>
                  </>
                )}
              </div>
            )}
            <div class="row wrap indent">
              {tier < 3 ? (
                <small class="muted">Ô Ấn mở ở bậc 3</small>
              ) : (
                <>
                  {rune && <Icon atlas="icons_items" frame={stackIconFrame(app.content, runeKey(rune))} size={20} />}
                  <small>Ấn: {rune ? cfg.runes.find((r) => r.id === rune)?.name : 'trống'}</small>
                  {!inMaze &&
                    runesOwned.map((r) => (
                      <button key={r.id} class="chip" data-nav title={r.desc} onClick={() => void app.cmd('rune.equip', { skillId: s.id, runeId: r.id })}>
                        <Icon atlas="icons_items" frame={stackIconFrame(app.content, runeKey(r.id))} size={18} /> Gắn {r.name}
                      </button>
                    ))}
                  {!inMaze && rune && (
                    <button class="btn ghost" data-nav onClick={() => void app.cmd('rune.equip', { skillId: s.id, runeId: null })}>
                      Tháo Ấn
                    </button>
                  )}
                  {inMaze && <small class="muted">Gắn/tháo Ấn ở làng</small>}
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function StackList({ app, group, inMaze = false }: { app: App; group: 'consumable' | 'material' | 'book'; inMaze?: boolean }) {
  const view = useChar(app)!;
  const list = queryStacks(app.content, view, group);
  const land = usePhoneLand();
  if (!list.length) return land ? <BagEmpty group={group} /> : <p class="muted">Chưa có món nào ở đây.</p>;
  // US-VIS-05: trong mê cung, món có hiệu ứng mê cung (đèn lồng) có nút Dùng; dùng xong đóng balo để bé thấy ngay.
  const usable = (key: string) => {
    if (!inMaze || group !== 'consumable' || !key.startsWith('use:')) return null;
    const id = key.slice(4);
    return app.canUseInMaze(id) ? id : null;
  };
  return (
    <div class="item-list">
      {list.map((s) => {
        const useId = usable(s.key);
        return (
          <div key={s.key} class="item-line static" data-testid={`stack-${s.key}`}>
            <Icon atlas="icons_items" frame={stackIconFrame(app.content, s.key)} size={36} />
            <span class="grow">
              <b>{s.name}</b>
            </span>
            {s.qty > 1 && <b>× {fmt(s.qty)}</b>}
            {useId && (
              <button class="btn" data-nav data-testid={`use-${useId}`} onClick={() => void app.useInMaze(useId).then((ok) => ok && app.closeBag())}>
                {useId === 'lantern' ? '🏮 ' : ''}Dùng
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

function SalesList({ app }: { app: App }) {
  const view = useChar(app)!;
  const { items } = querySales(view, { offset: 0, limit: 100 });
  const land = usePhoneLand();
  if (!items.length) return land ? <BagEmpty group="sold" text="Chưa bán" /> : <p class="muted">Chưa bán món nào. Mua lại được {SALE_HISTORY_MAX} món bán gần nhất, đúng giá.</p>;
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

// ---------------------------------------------------------------- Cửa hàng

interface ShopStateView {
  visitId: string;
  offers: OfferRecord[];
  pins: OfferRecord[];
}

export function ShopTab({ app }: { app: App }) {
  const view = useChar(app)!;
  const c = view.character;
  const [opened, setOpened] = useState(false);
  const { selId, shown, pick, hide } = usePick();
  const drawer = useDrawer();
  const [sub, setSub] = useState<'offers' | 'pins' | 'counter'>('offers');
  const [openSet, setOpenSet] = useState<string | null>(null);
  const compact = useCompact();
  const land = usePhoneLand();
  useEffect(() => {
    // Mỗi lần mở cửa hàng = một lượt ghé mới, 8 ô mới (Input 15.2).
    void app.cmd<ShopStateView>('shop.open').then(() => setOpened(true));
  }, []);
  const shop = view.shop;
  if (!opened || !shop) return <p class="muted">Đang mở cửa hàng…</p>;
  // IN-19: làm mới = một lượt ghé mới (cùng tỷ lệ độ hiếm; món ghim giữ nguyên; miễn phí).
  const refresh = (
    <button class="btn ghost shop-refresh" data-nav data-testid="shop-refresh" aria-label="Làm mới hàng" title="Làm mới hàng" onClick={() => void app.cmd<ShopStateView>('shop.open')}>
      🔄
    </button>
  );
  const all = [...shop.offers, ...shop.pins];
  const sel = all.find((o) => o.offerId === selId);
  const set = SET_TIER_LIVE && sel?.setId ? tipSet(app, view, sel) : null;
  const cmp = sel ? compareOf(app, view, sel) : null;
  const pinned = (o: OfferRecord) => shop.pins.some((p) => p.offerId === o.offerId);
  return (
    <div class={`base-body${drawer ? ' drawer-host drawer-body' : ''}`}>
      <section class={`col list-col wide${land ? ' shop-land' : ''}`}>
        {land && (
          <nav class="tabs small shop-subtabs" data-testid="shop-subtabs">
            <button class={`chip ${sub === 'offers' ? 'selected' : ''}`} data-nav onClick={() => setSub('offers')}>
              ⚔️ Trang bị
            </button>
            <button class={`chip ${sub === 'pins' ? 'selected' : ''}`} data-nav onClick={() => setSub('pins')}>
              <Icon atlas="icons_ui" frame="pin" size={22} /> Ghim {shop.pins.length}/{app.content.shop.maxPins}
            </button>
            <button class={`chip ${sub === 'counter' ? 'selected' : ''}`} data-nav onClick={() => setSub('counter')}>
              🧪 Bình
            </button>
            {refresh}
          </nav>
        )}
        {(!land || sub === 'offers') && <>
        {!land && (
          <div class="row shop-head">
            <h3 class="grow">Quầy trang bị · lượt ghé #{shop.visitCount}</h3>
            {refresh}
          </div>
        )}
        <div class="item-list shop-grid" data-testid="shop-offers">
          {shop.offers.map((o) => (
            <ItemLine
              key={o.offerId}
              app={app}
              item={o}
              selected={o.offerId === selId}
              onPick={() => pick(o.offerId)}
              extra={
                <span class="tags">
                  {o.purchased ? <em class="tag">Đã bán</em> : <b class="price">{fmt(o.price)}</b>}
                  {!offerUsableNow(app.content, c, o) && <em class="tag">{land ? '🔒' : 'Chưa dùng được'}</em>}
                  {pinned(o) && <em class="tag up">{land ? <Icon atlas="icons_ui" frame="pin" size={16} /> : 'Đã ghim'}</em>}
                </span>
              }
            />
          ))}
        </div>
        </>}
        {(!land || sub === 'pins') && <>
        {!land && <h3>Kệ ghim ({shop.pins.length}/{app.content.shop.maxPins}) — giữ nguyên giá, không hết hạn</h3>}
        <div class="item-list shop-grid">
          {shop.pins.length === 0 && (land
            ? <p class="muted pin-empty" data-testid="pin-empty"><Icon atlas="icons_ui" frame="pin" size={64} /> Chưa ghim</p>
            : <p class="muted small">Ghim món muốn tích góp để không mất khi quầy đổi hàng.</p>)}
          {shop.pins.map((o) => {
            const sp = savingProgress(c.gold, o.price);
            return (
              <ItemLine
                key={o.offerId}
                app={app}
                item={o}
                selected={o.offerId === selId}
                onPick={() => pick(o.offerId)}
                extra={land ? <b class="price">{fmt(o.price)}</b> : <small>{sp.missing > 0 ? `Bạn có ${fmt(sp.have)} / ${fmt(sp.price)} vàng — còn thiếu ${fmt(sp.missing)}` : `Đủ vàng · ${fmt(o.price)}`}</small>}
              />
            );
          })}
        </div>
        </>}
        {(!land || sub === 'counter') && <>
        {!land && <h3>Quầy thiết yếu</h3>}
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
        </>}
      </section>
      <DetailCol compact={compact} open={shown && !!sel} onClose={hide} empty="Chọn một món để xem chi tiết. Đóng rồi mở lại cửa hàng sẽ có hàng mới.">
        {sel && (
          <div class="detail dt">
            <DetailTop app={app} item={sel} cmp={cmp} extra={sel.level > c.level ? ` · bạn đang cấp ${c.level}` : ''} icon={<Icon atlas="icons_items" frame={itemIconFrame(app.content, sel)} size={44} />} />
            {set && <SetRow app={app} s={set} open={openSet === sel.offerId} onToggle={() => setOpenSet(openSet === sel.offerId ? null : sel.offerId)} />}
            <DtScroll key={sel.offerId}>
              {set && openSet === sel.offerId && (
                <div class="set-tip" data-testid="set-tip">
                  <SetBenefits app={app} sets={[set]} />
                </div>
              )}
              {cmp && <SetDeltaLines c={cmp.c} />}
              <StatsBlock app={app} item={sel} compareTo={equippedItems(c, view.items).get(sel.slot)} />
            </DtScroll>
            <p class="price-line more-text">
              Giá <b class="gold">{fmt(sel.price)}</b> vàng
            </p>
            <div class="row wrap actions two">
              <button
                class="btn primary"
                data-nav
                data-testid="buy"
                disabled={sel.purchased || c.gold < sel.price}
                onClick={() => void app.cmd('shop.buy', { offerId: sel.offerId, visitId: shop.visitId })}
              >
                {sel.purchased ? 'Đã mua' : c.gold < sel.price ? `Thiếu ${fmt(sel.price - c.gold)} vàng` : `Mua · ${fmt(sel.price)}`}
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
        )}
      </DetailCol>
    </div>
  );
}

// ---------------------------------------------------------------- Xưởng

/** Chế Ấn (sách kỹ năng lớp 3): mảnh boss + huy hiệu của một vùng → 1 Ấn. */
function RuneCraft({ app }: { app: App }) {
  const view = useChar(app)!;
  const cfg = app.content.progression.skillBooks;
  const qty = (key: string) => view.stacks.get(key)?.qty ?? 0;
  const [rune, setRune] = useState(cfg.runes[0]!.id);
  const regions = [...app.content.materialsByRegion.entries()].filter(([, m]) => qty(`mat:${m.shard.id}`) > 0 || qty(`mat:${m.badge.id}`) > 0);
  return (
    <>
      <h3>Chế Ấn kỹ năng</h3>
      <p class="muted small">Mỗi Ấn: {cfg.rune.shards} mảnh boss + {cfg.rune.badges} huy hiệu cùng vùng. Gắn Ấn vào kỹ năng bậc 3 (Balo → Sách).</p>
      <div class="row wrap">
        {cfg.runes.map((r) => (
          <button key={r.id} class={`chip ${rune === r.id ? 'selected' : ''}`} data-nav title={r.desc} onClick={() => setRune(r.id)}>
            <Icon atlas="icons_items" frame={stackIconFrame(app.content, runeKey(r.id))} size={18} /> {r.name} {qty(runeKey(r.id)) ? `× ${qty(runeKey(r.id))}` : ''}
          </button>
        ))}
      </div>
      <p class="small">{cfg.runes.find((r) => r.id === rune)?.desc}</p>
      <div class="item-list">
        {regions.length === 0 && <p class="muted small">Chưa có mảnh boss — thắng boss vùng để nhận.</p>}
        {regions.map(([r, m]) => {
          const ok = qty(`mat:${m.shard.id}`) >= cfg.rune.shards && qty(`mat:${m.badge.id}`) >= cfg.rune.badges;
          return (
            <div key={r} class="item-line static">
              <Icon atlas="icons_items" frame={`mat_${r}_shard`} size={32} />
              <span class="grow">
                {m.shard.name} × {qty(`mat:${m.shard.id}`)} · {m.badge.name} × {qty(`mat:${m.badge.id}`)}
              </span>
              <button class="btn" data-nav disabled={!ok} onClick={() => void app.cmd('rune.craft', { runeId: rune, regionId: r })}>
                Chế
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}


export function CraftTab({ app }: { app: App }) {
  const view = useChar(app)!;
  const c = view.character;
  const { selId, shown, pick, hide } = usePick();
  const drawer = useDrawer();
  const [variant, setVariant] = useState<string | undefined>(undefined);
  const [forge, setForge] = useState<ForgeItem | null>(null);
  const compact = useCompact();
  const land = usePhoneLand();
  if (c.flags[WORKSHOP_FLAG] !== true) {
    return (
      <div class="base-body single lock-pane" data-testid="craft-locked">
        <div class="lock-art" aria-hidden="true">
          <Icon atlas="icons_ui" frame="map" size={40} />
          <span class="lock-arrow">➜</span>
          <AtlasSprite group="npc_bear" names={['idle_down']} size={72} />
          <span class="lock-arrow">➜</span>
          <span class="lock-furnace">
            <Icon atlas="icons_ui" frame="forge" size={48} />
            <span class="lock-pad"><Icon atlas="icons_ui" frame="lock" size={20} /></span>
          </span>
        </div>
        <div class="lock-recipes" aria-hidden="true" data-testid="craft-locked-recipes">
          {recipesFor(app.content, c).slice(0, 6).map((r) => (
            <span class="lock-recipe" key={r.id}>
              <Icon atlas="icons_items" frame={itemIconFrame(app.content, recipeStatus(app.content, c, () => 0, r).output)} size={32} />
            </span>
          ))}
        </div>
        <p class="lock-line">
          Cần thanh tẩy <b>Gấu Rêu</b> ở cuối Rừng Đom Đóm.
        </p>
        <button class="btn" data-nav data-testid="craft-go-journey" aria-label="Mở Hành trình" onClick={() => app.openJourneys('forest')}>
          🗺️ Đi
        </button>
      </div>
    );
  }
  const qty = (key: string) => view.stacks.get(key)?.qty ?? 0;
  const statuses: RecipeStatus[] = recipesFor(app.content, c).map((r) => recipeStatus(app.content, c, qty, r, r.id === selId ? (variant as never) : undefined));
  const sel = statuses.find((s) => s.recipe.id === selId);
  const regions = [...new Set([...app.content.materials.values()].map((m) => m.regionId))];
  return (
    <div class={`base-body${drawer ? ' drawer-host drawer-body' : ''}`}>
      <section class="col list-col wide">
        <h3>Công thức</h3>
        <div class="item-list" data-testid="recipes">
          {statuses.map((s) => (
            <button key={s.recipe.id} class={`item-line ${s.recipe.id === selId ? 'selected' : ''} ${s.unlocked ? '' : 'dim'}`} data-nav onClick={() => pick(s.recipe.id)}>
              <Icon atlas="icons_items" frame={itemIconFrame(app.content, s.output)} size={36} />
              <span class="grow">
                <b style={{ color: app.content.rarityById.get(s.output.rarity)!.color }}>{itemName(app.content, s.output)}</b>
                <small>
                  {land
                    ? s.unlocked ? (s.canCraft ? '✅ Chế được' : '⏳ Thiếu đồ') : '🔒 Chưa mở'
                    : `${s.unlocked ? (s.canCraft ? 'Đủ điều kiện chế tạo' : 'Thiếu nguyên liệu hoặc vàng') : 'Chưa mở — phần thưởng nhiệm vụ thợ rèn'}${s.recipe.tutorial ? ' · Lượt hướng dẫn miễn phí' : ''}`}
                </small>
              </span>
            </button>
          ))}
        </div>
        <RuneCraft app={app} />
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
      <DetailCol compact={compact} open={shown && !!sel} onClose={hide} empty="Chọn công thức để xem nguyên liệu và kết quả trước khi chế tạo.">
        {sel && (
          <div class="detail split">
            {/* BUG-H-17: nội dung cuộn trong khung riêng, nút Chế tạo nằm dưới khung (không đè dòng chỉ số cuối). */}
            <div class="detail-scroll" data-testid="craft-detail-scroll">
              <h3 style={{ color: app.content.rarityById.get(sel.output.rarity)!.color }}>{itemName(app.content, sel.output)}</h3>
              <RarityBadge content={app.content} rarity={sel.output.rarity} />
              <p class="muted">
                Cấp yêu cầu {sel.output.level} · {sel.canWear ? 'bạn mặc được' : `chưa mặc được (bạn cấp ${c.level})`}
              </p>
              <div class="row wrap craft-variants" data-testid="craft-variants">
                {Object.entries(app.content.itemization.craftVariants).map(([id, v]) => (
                  <button key={id} class={`chip ${(variant ?? app.content.itemization.defaultVariant[c.classId]) === id ? 'selected' : ''}`} data-nav data-testid={`craft-variant-${id}`} onClick={() => setVariant(id)}>
                    {VARIANT_ICON[id] ? <Icon atlas={VARIANT_ICON[id].atlas} frame={VARIANT_ICON[id].frame} size={22} /> : null} {v.name}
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
            </div>
            {/* BUG-H-18: icon trước, nhãn ngắn 1 dòng, "100%" là dòng phụ nhỏ; class riêng (không dùng .actions — nền tối của .actions đè gradient). */}
            <button
              class="btn primary craft-go"
              data-nav
              data-testid="craft"
              aria-label="Chế tạo (thành công 100%)"
              disabled={!sel.canCraft}
              onClick={async () => {
                const r = await app.cmd<CraftResult>('craft.make', { recipeId: sel.recipe.id, variant: variant ?? undefined });
                // Chế tạo đã xong (luôn thành công, đúng chỉ số). Mini-game nhịp búa chỉ thêm viền lấp lánh.
                if (r) setForge({ itemId: r.itemId, icon: itemIconFrame(app.content, r.item), color: app.content.rarityById.get(r.item.rarity)!.color });
              }}
            >
              <span class="craft-go-ic" aria-hidden="true">
                ⚒
              </span>
              <span>Chế tạo</span>
              <small aria-hidden="true">✓ 100%</small>
            </button>
          </div>
        )}
      </DetailCol>
      {forge && <ForgeGame app={app} item={forge} onClose={() => setForge(null)} />}
    </div>
  );
}

// ---------------------------------------------------------------- Đồng hành (pet)

/** 3 sao "ánh sáng" của pet (đợt 3A): sáng dần theo chiến công khi đi cùng bé. Không có chữ. */
function PetPips({ app, petId, points }: { app: App; petId: string; points: number }) {
  const stage = petStageOf(app.content, points);
  return (
    <span class="pet-pips" data-testid={`pet-stage-${petId}`} data-stage={stage} role="img" aria-label={`${stage}/3`}>
      {[1, 2, 3].map((n) => (
        <span key={n} class={n <= stage ? 'on' : 'off'} aria-hidden="true">
          ★
        </span>
      ))}
    </span>
  );
}

function PetTab({ app }: { app: App }) {
  const view = useChar(app)!;
  const [focus, setFocus] = useState<string | null>(null);
  const c = view.character;
  const P = app.content.pets;
  if (c.level < P.minLevel) {
    return (
      <div class="base-body single lock-pane" data-testid="pet-locked">
        <div class="pet-row" aria-hidden="true">
          {P.pets.map((p) => (
            <span class="pet-lock" key={p.id}>
              <AtlasSprite group={`pet_${p.id}`} names={['idle_down']} size={56} silhouette />
            </span>
          ))}
        </div>
        <p class="lock-line">
          <Icon atlas="icons_ui" frame="lock" size={18} /> Mở ở <b>cấp {P.minLevel}</b> · bạn đang cấp {c.level}
        </p>
      </div>
    );
  }
  const skins = P.skins.filter((s) => c.flags[s.flag]);
  const shown = P.pets.find((p) => p.id === (focus ?? c.petId)) ?? P.pets[0]!;
  return (
    <div class="base-body single pet-tab">
      <p class="muted">Chọn bạn đồng hành yêu thích. Không có pet "mạnh hơn"; đổi miễn phí ở căn cứ. Pet không đói, không buồn khi bạn nghỉ.</p>
      <div class="pet-split">
        <div class="classes">
          {P.pets.map((p) => (
            <button
              key={p.id}
              class={`class-card ${c.petId === p.id ? 'selected' : ''}`}
              style={{ '--class-color': p.color }}
              data-nav
              data-testid={`pet-${p.id}`}
              title={p.move}
              onClick={() => {
                setFocus(p.id);
                void app.cmd('pet.choose', { petId: p.id });
              }}
            >
              <AtlasSprite group={`pet_${p.id}`} names={['idle_down']} size={48} testid={`pet-sprite-${p.id}`} />
              <span class="class-name">{p.name}</span>
              <PetPips app={app} petId={p.id} points={c.petDeeds?.[p.id] ?? 0} />
              {c.petId === p.id && (
                <span class="soon pet-with" data-testid="pet-with">
                  ✅ Đang đi cùng
                </span>
              )}
            </button>
          ))}
        </div>
        <div class="pet-side">
          <PetDetail app={app} pet={shown} c={c} />
          <h3>Ngoại hình pet</h3>
          {skins.length === 0 ? (
            <small class="muted">Làm nhiệm vụ của bạn đồng hành (nhiệm vụ Pet) để mở ngoại hình: {P.skins.map((s) => s.name).join(', ')}.</small>
          ) : (
            <div class="row wrap">
              <button class={`chip ${!c.petSkin ? 'selected' : ''}`} data-nav onClick={() => void app.cmd('pet.skin', { skinId: null })}>
                Mặc định
              </button>
              {skins.map((s) => (
                <button
                  key={s.id}
                  class={`chip ${c.petSkin === s.id ? 'selected' : ''}`}
                  style={{ borderColor: s.tint }}
                  data-nav
                  data-testid={`pet-skin-${s.id}`}
                  onClick={() => void app.cmd('pet.skin', { skinId: s.id })}
                >
                  <Icon atlas="icons_items" frame={`skin_${s.id}`} size={20} /> {s.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Nội tại các gói kỹ năng của nghề: đã bật (đủ cấp + nghi thức) hoặc còn cần gì. */
function passivesFor(app: App, c: CharacterRecord) {
  const P = app.content.progression;
  return P.passives
    .filter((p) => p.classId === c.classId)
    .map((p) => {
      const u = P.skillUnlocks.find((x) => x.unlock === p.unlock);
      const on = !!u && unlockReady(app.content, u, c.level, c.flags);
      const ritual = u?.story ? app.content.storyById.get(u.story)?.title : undefined;
      const need = !u ? '' : c.level < u.level ? `mở ở cấp ${u.level}` : ritual ? `đủ cấp — tiếp tục tới "${ritual}"` : '';
      return { unlock: p.unlock, name: p.name, desc: p.desc, on, need };
    });
}
