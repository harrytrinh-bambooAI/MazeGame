// Màn ĐỔI ĐỒ giữa các bé (PD-477, DES-BAG-01 §7, AC-PARTY-23): 6 khung, không cuộn (chỉ lưới món khung 1), icon trước chữ ngắn.
// Luồng mạng + hai pha lưu nằm ở src/party/trade.ts (TradeEngine) và tradeVault.ts; ở đây chỉ là máy trạng thái giao diện.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import type { App } from '@/app/App';
import type { RarityId } from '@/content';
import type { ItemRecord } from '@/domain/records';
import { buyPrice, itemName } from '@/domain/items/items';
import { checkItemWire, itemToWire, tradeNeedsWarn, tradePriceTiers, whyNotTradable } from '@/domain/trade/trade';
import type { ItemWire } from '@/net/protocol';
import type { LanSession } from '@/net/session';
import { TRADE_COUNT_MS, TradeEngine, type TradeEvent } from '@/party/trade';
import { tradePortFromSession } from '@/party/trade';
import { createTradeVault } from '@/party/tradeVault';
import { useKeyboardNav, useStore } from './hooks';
import { Icon, itemIconFrame } from './icons';
import { useAutoRead } from './readAloud';
import './trade.css';

/** ⚠ phải GIỮ nút bấy lâu (TRD-01 M-11). */
export const HOLD_MS = 1500;
/** Kết quả tự đóng sau bấy lâu (DES-BAG-01 §7.2 khung 6). */
const RESULT_MS = 2000;

type Res = 'ok' | 'nogold' | 'full' | 'busy' | 'no' | 'net';
interface Deal {
  friend: number;
  wire: ItemWire;
  gold: number;
  seller: boolean;
}
type Ui =
  | { k: 'idle' }
  | { k: 'pick'; friend: number | null; item: string | null }
  | { k: 'price'; friend: number; item: string; tier: number | null }
  | { k: 'sending'; d: Deal }
  | { k: 'invite'; id: string; d: Deal }
  | { k: 'wait'; id: string; d: Deal }
  | { k: 'confirm'; id: string; d: Deal }
  | { k: 'count'; id: string; d: Deal; endAt: number }
  | { k: 'result'; r: Res; d?: Deal };

const RES: Record<Res, { icon: ComponentChildren; text: string; speech: string }> = {
  ok: { icon: <Icon atlas="icons_ui" frame="ok" size={28} />, text: 'Xong', speech: 'Đổi xong rồi!' },
  nogold: { icon: '🪙✖', text: 'Thiếu vàng', speech: 'Chưa đủ vàng.' },
  full: { icon: '🎒✖', text: 'Balo đầy', speech: 'Balo đầy.' },
  busy: { icon: '⏳', text: 'Bạn đang đổi', speech: 'Bạn đang đổi với người khác.' },
  no: { icon: <Icon atlas="icons_ui" frame="close" size={28} />, text: 'Chưa đổi', speech: 'Chưa đổi.' },
  net: { icon: '📡✖', text: 'Mất mạng: huỷ', speech: 'Mất mạng, đã huỷ.' },
};

const fmt = (n: number) => n.toLocaleString('vi-VN');
const CLS_G = (c: { cls: string; g: 'm' | 'f' }) => `${c.cls}_${c.g === 'f' ? 'female' : 'male'}`;

export interface TradeApi {
  /** Mở màn đổi với bạn ở chỗ `seat`. */
  open(seat: number): void;
  /** Đang có màn đổi (ẩn các nút khác ở sảnh nếu cần). */
  active: boolean;
  node: preact.VNode | null;
}

/** Móc nối TradeEngine với sảnh. `active` = phòng ở pha sảnh (engine chỉ sống trong pha này). */
export function useTrade(p: { app: App; s: LanSession; charId: string | undefined; active: boolean }): TradeApi {
  const { app, s } = p;
  const tradeOn = useStore(app.store, (st) => st.settings.tradeOn);
  const onRef = useRef(tradeOn);
  onRef.current = tradeOn;
  const charRef = useRef(p.charId ?? '');
  charRef.current = p.charId ?? '';
  const [ui, setUi] = useState<Ui>({ k: 'idle' });
  const uiRef = useRef<Ui>(ui);
  const go = (u: Ui) => {
    uiRef.current = u;
    setUi(u);
  };
  const eng = useRef<TradeEngine | null>(null);

  useEffect(() => {
    if (!p.active || !s.room.members.length) return;
    const vault = createTradeVault(app.service as never, app.content, () => charRef.current);
    const port = tradePortFromSession(s, { enabled: () => onRef.current, canTrade: () => !s.room.count && !s.room.waiting });
    const e = new TradeEngine(port, vault, app.content);
    eng.current = e;
    const off = e.on((ev) => onEvent(ev));
    return () => {
      off();
      e.close();
      eng.current = null;
      go({ k: 'idle' });
    };
  }, [p.active, s]);

  const myGold = () => app.service.view(charRef.current)?.character.gold ?? 0;

  function onEvent(ev: TradeEvent) {
    const u = uiRef.current;
    const e = eng.current;
    if (!e) return;
    switch (ev.type) {
      case 'offer': {
        // Chỉ nhận lời mời "bạn đưa món, mình trả vàng"; công tắc phụ huynh tắt → từ chối (TRADE M-10).
        const w = ev.give.items[0];
        if (!onRef.current || !w || ev.give.gold !== 0 || ev.want.items.length) return e.answer(ev.id, false);
        return go({ k: 'invite', id: ev.id, d: { friend: ev.from, wire: w, gold: ev.want.gold, seller: false } });
      }
      case 'asked':
        if (u.k !== 'sending') return e.answer(ev.id, false); // đã bỏ màn trước khi host trả lời
        return go({ k: 'wait', id: ev.id, d: u.d });
      case 'accepted':
        if (u.k === 'wait') go({ k: 'confirm', id: ev.id, d: u.d });
        return;
      case 'count':
        if (u.k === 'wait' || u.k === 'confirm' || u.k === 'invite') go({ k: 'count', id: ev.id, d: u.d, endAt: Date.now() + ev.ms });
        return;
      case 'done':
        if (u.k !== 'idle') go({ k: 'result', r: 'ok', d: 'd' in u ? u.d : undefined });
        return;
      case 'error':
        if (u.k !== 'idle') go({ k: 'result', r: 'net', d: 'd' in u ? u.d : undefined });
        return;
      case 'stopped': {
        if (u.k === 'idle' || u.k === 'result') return;
        const d = 'd' in u ? u.d : undefined;
        if (u.k === 'sending') return go({ k: 'result', r: 'busy', d });
        if (ev.why === 'bagFull') return go({ k: 'result', r: 'full', d }); // balo bên nhận đầy: cả hai bé thấy 🎒✖ (TRD-02)
        if (ev.why === 'no') return go({ k: 'result', r: 'no', d });
        const gold = d && !d.seller ? d.gold : 0;
        const online = s.connState === 'open';
        return go({ k: 'result', r: gold > myGold() ? 'nogold' : online ? 'no' : 'net', d });
      }
    }
  }

  const close = () => {
    const u = uiRef.current;
    if ('id' in u && eng.current) eng.current.answer(u.id, false);
    go({ k: 'idle' });
  };

  const api: TradeApi = {
    open: (seat) => {
      if (eng.current && uiRef.current.k === 'idle') go({ k: 'pick', friend: seat, item: null });
    },
    active: ui.k !== 'idle',
    node: ui.k === 'idle' ? null : <TradeView app={app} s={s} charId={charRef.current} ui={ui} go={go} close={close} engine={eng.current} />,
  };
  return api;
}

function Portrait({ cls, g, size = 40 }: { cls: string; g: 'm' | 'f'; size?: number }) {
  return <Icon atlas="icons_portraits" frame={CLS_G({ cls, g })} size={size} />;
}

function Coins({ n, size = 28 }: { n: number; size?: number }) {
  return (
    <span class="tr-coins" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <Icon key={i} atlas="icons_core" frame="coin" size={size} />
      ))}
    </span>
  );
}

function SwapIcon({ size = 28 }: { size?: number }) {
  return (
    <svg class="tr-swap" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M4 10h20m0 0-5-5m5 5-5 5" fill="none" stroke="var(--cyan)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M28 22H8m0 0 5-5m-5 5 5 5" fill="none" stroke="var(--orange)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="16" cy="16" r="4.5" fill="var(--gold)" />
    </svg>
  );
}

interface ViewProps {
  app: App;
  s: LanSession;
  charId: string;
  ui: Ui;
  go: (u: Ui) => void;
  close: () => void;
  engine: TradeEngine | null;
}

function dotsOf(u: Ui): number {
  return u.k === 'pick' ? 1 : u.k === 'price' ? 2 : 3;
}

function TradeView({ app, s, charId, ui, go, close, engine }: ViewProps) {
  const reduce = useStore(app.store, (st) => st.settings.reduceMotion);
  const ref = useKeyboardNav(close);
  const view = app.service.view(charId);
  const members = s.room.members;
  const heroOf = (seat: number) => members.find((m) => m.seat === seat)?.hero ?? null;
  const me = members.find((m) => m.seat === s.room.me)?.hero ?? null;
  const dealOf = 'd' in ui ? ui.d : undefined;
  const friendHero = dealOf ? heroOf(dealOf.friend) : null;
  const gold = view?.character.gold ?? 0;

  // Lời đọc to theo trạng thái (dùng câu ngắn).
  const speech = ui.k === 'invite' ? 'Bạn nhận được lời mời đổi đồ.' : ui.k === 'result' ? RES[ui.r].speech : ui.k === 'confirm' ? 'Bạn đồng ý đổi chưa?' : '';
  useAutoRead(app, speech);

  // Tự đóng kết quả sau 2 s.
  useEffect(() => {
    if (ui.k !== 'result') return;
    const t = setTimeout(() => go({ k: 'idle' }), RESULT_MS);
    return () => clearTimeout(t);
  }, [ui.k]);

  const back = () => {
    if (ui.k === 'price') go({ k: 'pick', friend: ui.friend, item: ui.item });
    else close();
  };

  const body =
    ui.k === 'pick' ? <PickFrame app={app} s={s} charId={charId} ui={ui} go={go} /> :
    ui.k === 'price' ? <PriceFrame app={app} s={s} charId={charId} ui={ui} go={go} engine={engine} /> :
    ui.k === 'invite' ? <InviteFrame app={app} ui={ui} gold={gold} friendHero={friendHero} engine={engine} close={close} go={go} charId={charId} /> :
    ui.k === 'sending' || ui.k === 'wait' ? <WaitFrame ui={ui} friendHero={friendHero} app={app} close={close} /> :
    ui.k === 'confirm' ? <ConfirmFrame app={app} ui={ui} friendHero={friendHero} engine={engine} close={close} charId={charId} /> :
    ui.k === 'count' ? <CountFrame app={app} ui={ui} friendHero={friendHero} me={me} close={close} reduce={reduce} /> :
    ui.k === 'result' ? <ResultFrame ui={ui} friendHero={friendHero} reduce={reduce} onClose={() => go({ k: 'idle' })} /> :
    null;

  return (
    <div class={`tr-root${reduce ? ' tr-rm' : ''}`} data-testid="trade" data-step={ui.k} role="dialog" aria-label="Đổi đồ" ref={ref}>
      <header class="tr-top">
        <button class="tr-btn icon" data-nav data-testid="trade-back" aria-label="Quay lại" onClick={back}>◀</button>
        {me && <Portrait cls={me.cls} g={me.g} size={36} />}
        <SwapIcon />
        <b class="tr-title">Đổi đồ</b>
        <span class="tr-dots" aria-hidden="true">
          {[1, 2, 3].map((i) => (
            <i key={i} class={i <= dotsOf(ui) ? 'on' : ''} />
          ))}
        </span>
        <span class="grow" />
        <span class="tr-gold" data-testid="trade-gold" aria-label={`${fmt(gold)} vàng`}>
          <Icon atlas="icons_core" frame="coin" size={22} /> <b>{fmt(gold)}</b>
        </span>
        <button class="tr-btn icon tr-x" data-nav data-testid="trade-close" aria-label="Đóng" onClick={close}>✕</button>
      </header>
      <div class="tr-body">{body}</div>
    </div>
  );
}

// ───────────── Khung 1: chọn bạn + món

function tradableItems(app: App, charId: string): ItemRecord[] {
  const v = app.service.view(charId);
  if (!v) return [];
  const out: ItemRecord[] = [];
  for (const it of v.items.values()) {
    if (whyNotTradable(app.content, v.character, it) !== null) continue;
    if (!checkItemWire(app.content, itemToWire(it)).ok) continue;
    if (!tradePriceTiers(app.content, it).length || buyPrice(app.content, it) <= 0) continue;
    out.push(it);
  }
  return out.sort((a, b) => b.level - a.level || a.templateId.localeCompare(b.templateId));
}

function ItemIcon({ app, it, size }: { app: App; it: Pick<ItemRecord, 'templateId' | 'slot' | 'rarity'>; size: number }) {
  return <Icon atlas="icons_items" frame={itemIconFrame(app.content, it)} size={size} />;
}

function PickFrame({ app, s, charId, ui, go }: { app: App; s: LanSession; charId: string; ui: Extract<Ui, { k: 'pick' }>; go: (u: Ui) => void }) {
  const items = useMemo(() => tradableItems(app, charId), [app, charId]);
  const friends = s.room.members.filter((m) => m.seat !== s.room.me && !m.away && m.hero);
  const friend = friends.find((m) => m.seat === ui.friend) ?? friends[0];
  const fh = friend?.hero;
  return (
    <div class="tr-pick">
      <div class="tr-friends" role="group" aria-label="Bạn">
        {friends.map((m) => (
          <button
            key={m.seat}
            class={`tr-friend${friend?.seat === m.seat ? ' sel' : ''}${friends.length > 2 ? ' small' : ''}`}
            data-nav
            data-testid={`trade-friend-${m.seat}`}
            aria-label={m.hero!.n ?? 'Bạn'}
            aria-pressed={friend?.seat === m.seat}
            onClick={() => go({ ...ui, friend: m.seat })}
          >
            <Portrait cls={m.hero!.cls} g={m.hero!.g} size={friends.length > 2 ? 40 : 52} />
            <small>{m.hero!.n ?? '🙈'}</small>
          </button>
        ))}
      </div>
      <div class="tr-items" data-testid="trade-items" role="group" aria-label="Chưa mặc">
        {items.length === 0 && (
          <p class="tr-empty" data-testid="trade-empty" aria-label="Chưa có đồ để đổi">
            🎒<b>✖</b>
          </p>
        )}
        {items.map((it) => {
          const rc = app.content.rarityById.get(it.rarity)?.color;
          const sel = ui.item === it.id;
          return (
            <button
              key={it.id}
              class={`tr-item${sel ? ' sel' : ''}`}
              style={rc ? ({ '--rc': rc } as never) : undefined}
              data-nav
              data-testid="trade-item"
              data-id={it.id}
              aria-label={`${itemName(app.content, it)}, ${app.content.rarityById.get(it.rarity)?.name ?? it.rarity}`}
              aria-pressed={sel}
              onClick={() => go({ ...ui, item: it.id })}
            >
              <ItemIcon app={app} it={it} size={40} />
            </button>
          );
        })}
      </div>
      <button
        class="tr-send"
        data-nav
        data-testid="trade-next"
        aria-label={fh ? `Chọn giá cho ${fh.n ?? 'bạn'}` : 'Chọn giá'}
        disabled={!ui.item || !friend}
        onClick={() => friend && ui.item && go({ k: 'price', friend: friend.seat, item: ui.item, tier: null })}
      >
        {fh && <Portrait cls={fh.cls} g={fh.g} size={40} />}
        <span aria-hidden="true">▶</span>
      </button>
    </div>
  );
}

// ───────────── Khung 2: chọn giá

function ItemCard({ app, rec, wire, compact }: { app: App; rec?: ItemRecord; wire?: ItemWire; compact?: boolean }) {
  const content = app.content;
  const tpl = content.itemTemplates.get(rec?.templateId ?? wire?.id ?? '');
  const rar = content.rarityById.get((rec?.rarity ?? wire?.rarity ?? 'common') as RarityId);
  const w = wire ?? (rec ? itemToWire(rec) : undefined);
  const main = w?.lines[0];
  const name = rec ? itemName(content, rec) : (tpl?.name ?? '?');
  const slot = rec?.slot ?? tpl?.slot;
  return (
    <div class="tr-card" style={rar ? ({ '--rc': rar.color } as never) : undefined}>
      <span class="tr-card-ico">{slot && <Icon atlas="icons_items" frame={itemIconFrame(content, { templateId: tpl?.id ?? '', slot })} size={compact ? 64 : 88} />}</span>
      <b class="tr-card-name" style={{ color: rar?.color }}>
        <Icon atlas="icons_core" frame={`rarity_${rar?.id ?? 'common'}`} size={16} /> {name}
      </b>
      {main && <small class="tr-card-stat">{main.s.toUpperCase()} {Math.round(main.v)}</small>}
    </div>
  );
}

function PriceFrame({ app, s, charId, ui, go, engine }: { app: App; s: LanSession; charId: string; ui: Extract<Ui, { k: 'price' }>; go: (u: Ui) => void; engine: TradeEngine | null }) {
  const view = app.service.view(charId);
  const rec = view?.items.get(ui.item);
  const fh = s.room.members.find((m) => m.seat === ui.friend)?.hero;
  if (!rec) return null;
  const tiers = tradePriceTiers(app.content, rec);
  const shop = buyPrice(app.content, rec);
  const send = () => {
    if (ui.tier === null || !engine) return;
    const price = tiers[ui.tier]!;
    const d: Deal = { friend: ui.friend, wire: itemToWire(rec), gold: price, seller: true };
    go({ k: 'sending', d });
    if (!engine.offer(ui.friend, { items: [d.wire], gold: 0 }, { items: [], gold: price })) go({ k: 'result', r: 'busy', d });
  };
  return (
    <div class="tr-price">
      <div class="tr-left">
        <ItemCard app={app} rec={rec} />
        <small class="tr-shop" aria-label={`Giá ở cửa hàng ${shop}`}>
          🏪<Icon atlas="icons_core" frame="coin" size={16} /> {fmt(shop)}
        </small>
      </div>
      <div class="tr-tiers" role="radiogroup" aria-label="Giá">
        {tiers.map((g, i) => (
          <button
            key={g}
            class={`tr-tier${ui.tier === i ? ' sel' : ''}`}
            role="radio"
            aria-checked={ui.tier === i}
            aria-label={`${g} vàng`}
            data-nav
            data-testid={`trade-price-${i + 1}`}
            onClick={() => go({ ...ui, tier: i })}
          >
            <Coins n={i + 1} />
            <b>{fmt(g)}</b>
            {i === tiers.length - 1 && <span class="tr-shopmark" aria-hidden="true">= 🏪</span>}
          </button>
        ))}
      </div>
      <button class="tr-send" data-nav data-testid="trade-send" aria-label={`Gửi cho ${fh?.n ?? 'bạn'}`} disabled={ui.tier === null} onClick={send}>
        {fh && <Portrait cls={fh.cls} g={fh.g} size={44} />}
        <span aria-hidden="true">➤</span>
      </button>
    </div>
  );
}

// ───────────── Khung 3: lời mời (bạn nhận)

/** Hiệu số chỉ số chính so với món đang mặc cùng ô (▲ tốt hơn). */
function betterBy(app: App, charId: string, w: ItemWire): number {
  const v = app.service.view(charId);
  const tpl = app.content.itemTemplates.get(w.id);
  if (!v || !tpl) return 0;
  const worn = v.items.get(v.character.equipment[tpl.slot] ?? '');
  const main = w.lines[0];
  const cur = worn?.stats[0];
  if (!main) return 0;
  if (!cur || cur.stat !== main.s) return worn ? 0 : Math.round(main.v);
  return Math.round(main.v - cur.value);
}

function InviteFrame({ app, ui, gold, friendHero, engine, close, go, charId }: { go: (u: Ui) => void; charId: string; app: App; ui: Extract<Ui, { k: 'invite' }>; gold: number; friendHero: { cls: string; g: 'm' | 'f' } | null; engine: TradeEngine | null; close: () => void }) {
  const enough = gold >= ui.d.gold;
  const up = betterBy(app, charId, ui.d.wire);
  const tpl = app.content.itemTemplates.get(ui.d.wire.id);
  const rar = app.content.rarityById.get(ui.d.wire.rarity as RarityId);
  const main = ui.d.wire.lines[0];
  return (
    <div class="tr-invite">
      <div class="tr-offer" data-testid="trade-offer">
        {friendHero && <Portrait cls={friendHero.cls} g={friendHero.g} size={72} />}
        <span class="tr-arrow" aria-hidden="true">➜</span>
        <span class="tr-offer-item" style={rar ? ({ '--rc': rar.color } as never) : undefined} aria-label={`${tpl?.name ?? 'Món'}, ${rar?.name ?? ''}`}>
          {tpl && <Icon atlas="icons_items" frame={itemIconFrame(app.content, { templateId: tpl.id, slot: tpl.slot })} size={72} />}
          <small>{main ? `${main.s.toUpperCase()} ${Math.round(main.v)}` : ''}{up > 0 && <em class="tr-up"> ▲{up}</em>}</small>
        </span>
        <span class="tr-price-tag" aria-label={`${ui.d.gold} vàng`}>
          <Icon atlas="icons_core" frame="coin" size={36} />
          <b>{fmt(ui.d.gold)}</b>
        </span>
      </div>
      <p class="tr-mygold" aria-label={enough ? 'Đủ vàng' : 'Thiếu vàng'}>
        <Icon atlas="icons_core" frame="coin" size={20} /> <b>{fmt(gold)}</b> {enough ? <span class="tr-ok"><Icon atlas="icons_ui" frame="ok" size={20} /></span> : <span class="tr-no">🪙✖</span>}
      </p>
      <div class="tr-actions">
        <button class="tr-yn no" data-nav data-testid="trade-cancel" aria-label="Huỷ" onClick={close}><Icon atlas="icons_ui" frame="close" size={28} /></button>
        <button
          class="tr-yn yes"
          data-nav
          data-testid="trade-accept"
          aria-label="Đồng ý"
          disabled={!enough}
          onClick={() => {
            if (!engine) return;
            engine.answer(ui.id, true);
            go({ k: 'wait', id: ui.id, d: ui.d });
          }}
        >
          <Icon atlas="icons_ui" frame="ok" size={28} />
        </button>
      </div>
    </div>
  );
}

// ───────────── Chờ bạn trả lời

function WaitFrame({ ui, friendHero, app, close }: { ui: Extract<Ui, { k: 'sending' | 'wait' }>; friendHero: { cls: string; g: 'm' | 'f' } | null; app: App; close: () => void }) {
  const tpl = app.content.itemTemplates.get(ui.d.wire.id);
  return (
    <div class="tr-wait" data-testid="trade-wait" role="status" aria-label="Đang chờ bạn">
      {friendHero && <Portrait cls={friendHero.cls} g={friendHero.g} size={72} />}
      <span class="tr-spin" aria-hidden="true">⏳</span>
      {tpl && <Icon atlas="icons_items" frame={itemIconFrame(app.content, { templateId: tpl.id, slot: tpl.slot })} size={56} />}
      <Coins n={1} />
      <b class="tr-big">{fmt(ui.d.gold)}</b>
      <button class="tr-yn no wide" data-nav data-testid="trade-cancel" aria-label="Huỷ" onClick={close}><Icon atlas="icons_ui" frame="close" size={28} /></button>
    </div>
  );
}

// ───────────── Khung 4: xác nhận cuối (bé bán) + nút giữ 1,5 s ở ca ⚠

/** Nút phải GIỮ `ms` mới tính; nhả sớm về 0; chạm nhanh không tác dụng. Bàn phím: giữ Enter/Space. */
export function HoldButton({ ms = HOLD_MS, onDone, label, testid, children }: { ms?: number; onDone: () => void; label: string; testid: string; children: preact.ComponentChildren }) {
  const ref = useRef<HTMLButtonElement>(null);
  const raf = useRef(0);
  const t0 = useRef(0);
  const done = useRef(false);
  const set = (p: number) => ref.current?.style.setProperty('--hold', String(p));
  const stop = () => {
    cancelAnimationFrame(raf.current);
    t0.current = 0;
    set(0);
  };
  const tick = () => {
    const p = Math.min(1, (performance.now() - t0.current) / ms);
    set(p);
    if (p >= 1) {
      t0.current = 0;
      if (!done.current) {
        done.current = true;
        onDone();
      }
    } else raf.current = requestAnimationFrame(tick);
  };
  const start = () => {
    if (t0.current || done.current) return;
    t0.current = performance.now();
    raf.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return (
    <button
      ref={ref}
      class="tr-yn yes hold"
      data-nav
      data-testid={testid}
      data-hold="1"
      aria-label={label}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
          e.preventDefault();
          e.stopPropagation();
          start();
        }
      }}
      onKeyUp={(e) => (e.key === 'Enter' || e.key === ' ') && stop()}
      onClick={(e) => e.preventDefault()}
    >
      {children}
    </button>
  );
}

function ConfirmFrame({ app, ui, friendHero, engine, close, charId }: { app: App; ui: Extract<Ui, { k: 'confirm' }>; friendHero: { cls: string; g: 'm' | 'f' } | null; engine: TradeEngine | null; close: () => void; charId: string }) {
  const v = app.service.view(charId);
  const rec = [...(v?.items.values() ?? [])].find((it) => itemToWireEq(it, ui.d.wire));
  const warn = !!rec && tradeNeedsWarn(app.content, rec, ui.d.gold);
  const tpl = app.content.itemTemplates.get(ui.d.wire.id);
  const rar = app.content.rarityById.get(ui.d.wire.rarity as RarityId);
  const accept = () => engine?.answer(ui.id, true);
  return (
    <div class="tr-confirm" data-warn={warn ? '1' : '0'}>
      <div class="tr-row">
        <span class="tr-who">
          {friendHero && <Portrait cls={friendHero.cls} g={friendHero.g} size={64} />}
          <i class="tr-badge" aria-hidden="true"><Icon atlas="icons_ui" frame="ok" size={16} /></i>
        </span>
        <span class="tr-offer-item" style={rar ? ({ '--rc': rar.color } as never) : undefined}>
          {tpl && <Icon atlas="icons_items" frame={itemIconFrame(app.content, { templateId: tpl.id, slot: tpl.slot })} size={64} />}
        </span>
        <span class="tr-price-tag">
          <Icon atlas="icons_core" frame="coin" size={32} />
          <b>{fmt(ui.d.gold)}</b>
        </span>
        {warn && (
          <span class="tr-warn" data-testid="trade-warn" role="img" aria-label="Món mạnh, ít vàng">
            <b>⚠</b>
            <Icon atlas="icons_core" frame={`rarity_${ui.d.wire.rarity}`} size={24} />
            <span>🪙↓</span>
          </span>
        )}
      </div>
      <div class="tr-actions">
        <button class="tr-yn no" data-nav data-testid="trade-cancel" aria-label="Huỷ" onClick={close}><Icon atlas="icons_ui" frame="close" size={28} /></button>
        {warn ? (
          <HoldButton testid="trade-accept" label="Giữ để đồng ý" onDone={accept}>
            <span class="tr-holdhint" aria-hidden="true">giữ 1,5 s</span>
            <Icon atlas="icons_ui" frame="ok" size={28} />
          </HoldButton>
        ) : (
          <button class="tr-yn yes" data-nav data-testid="trade-accept" aria-label="Đồng ý" onClick={accept}><Icon atlas="icons_ui" frame="ok" size={28} /></button>
        )}
      </div>
    </div>
  );
}

function itemToWireEq(it: ItemRecord, w: ItemWire): boolean {
  const a = itemToWire(it);
  return a.id === w.id && a.rarity === w.rarity && a.lv === w.lv && a.lines.length === w.lines.length && a.lines.every((l, i) => l.s === w.lines[i]!.s && l.v === w.lines[i]!.v);
}

// ───────────── Khung 5: đếm 5 s

function CountFrame({ app, ui, friendHero, me, close, reduce }: { app: App; ui: Extract<Ui, { k: 'count' }>; friendHero: { cls: string; g: 'm' | 'f' } | null; me: { cls: string; g: 'm' | 'f' } | null; close: () => void; reduce: boolean }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), reduce ? 250 : 100);
    return () => clearInterval(t);
  }, [reduce]);
  const left = Math.max(0, ui.endAt - now);
  const secs = Math.ceil(left / 1000);
  // Giảm chuyển động: vòng nhảy theo giây; bình thường rút mượt.
  const frac = reduce ? secs / (TRADE_COUNT_MS / 1000) : left / TRADE_COUNT_MS;
  const R = 62;
  const C = 2 * Math.PI * R;
  const tpl = app.content.itemTemplates.get(ui.d.wire.id);
  const sellerH = ui.d.seller ? me : friendHero;
  const buyerH = ui.d.seller ? friendHero : me;
  return (
    <div class="tr-count">
      <span class="tr-who">
        {sellerH && <Portrait cls={sellerH.cls} g={sellerH.g} size={64} />}
        <i class="tr-badge" aria-hidden="true"><Icon atlas="icons_ui" frame="ok" size={16} /></i>
      </span>
      <span class="tr-arrow" aria-hidden="true">➜</span>
      <div class="tr-ring" data-testid="trade-countdown" role="timer" aria-live="polite" aria-label={`Còn ${secs} giây`} data-secs={secs}>
        <svg width="150" height="150" viewBox="0 0 150 150" aria-hidden="true">
          <circle cx="75" cy="75" r={R} fill="none" stroke="var(--line)" stroke-width="9" />
          <circle cx="75" cy="75" r={R} fill="none" stroke="var(--cyan)" stroke-width="9" stroke-linecap="round" stroke-dasharray={C} stroke-dashoffset={C * (1 - frac)} transform="rotate(-90 75 75)" />
        </svg>
        <b class="tr-secs">{left > 0 ? secs : '…'}</b>
        <span class="tr-mini" aria-hidden="true">
          {tpl && <Icon atlas="icons_items" frame={itemIconFrame(app.content, { templateId: tpl.id, slot: tpl.slot })} size={22} />}
          <Icon atlas="icons_core" frame="coin" size={18} />
        </span>
      </div>
      <span class="tr-arrow" aria-hidden="true">➜</span>
      <span class="tr-who">
        {buyerH && <Portrait cls={buyerH.cls} g={buyerH.g} size={64} />}
        <i class="tr-badge" aria-hidden="true"><Icon atlas="icons_ui" frame="ok" size={16} /></i>
      </span>
      <button class="tr-yn no wide orange" data-nav data-testid="trade-cancel" aria-label="Huỷ" disabled={left <= 0} onClick={close}><Icon atlas="icons_ui" frame="close" size={28} /></button>
    </div>
  );
}

// ───────────── Khung 6: kết quả

function ResultFrame({ ui, friendHero, reduce, onClose }: { ui: Extract<Ui, { k: 'result' }>; friendHero: { cls: string; g: 'm' | 'f' } | null; reduce: boolean; onClose: () => void }) {
  const r = RES[ui.r];
  return (
    <button class={`tr-result ${ui.r}${reduce ? '' : ' fx'}`} data-nav data-testid="trade-result" data-res={ui.r} aria-label={r.text} onClick={onClose}>
      {ui.r === 'no' && friendHero && <Portrait cls={friendHero.cls} g={friendHero.g} size={64} />}
      <span class="tr-result-ico" aria-hidden="true">{r.icon}</span>
      <b>{r.text}</b>
    </button>
  );
}
