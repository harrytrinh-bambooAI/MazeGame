// Cửa sổ giao dịch (SOC-6, LAN-SOCIAL-UI Màn 3): 3 cột mình · giữa · bạn, 20 ô mỗi bên + ô vàng. Không có chữ nhập, không chat.
// Dữ liệu cửa sổ do TradeEngine phát (sự kiện `window`); ở đây chỉ vẽ và gửi yêu cầu (put/take/gold/lock).
import { portraitFrame, type Kid } from '@/domain/character/look';
import { useEffect, useMemo, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import type { SlotId } from '@/content';
import { queryEquipment } from '@/domain/inventory/query';
import { itemToWire, TRADE_MAX_GOLD, TRADE_MAX_ITEMS, whyNotTradable } from '@/domain/trade/trade';
import type { ItemWire } from '@/net/protocol';
import { itemKey, TRADE_COUNT_MS, type TradeEngine, type WindowView } from '@/party/trade';
import { useKeyboardNav } from './hooks';
import { Icon, itemIconFrame, slotIconFrame } from './icons';

export type Hero = { cls: string; g: 'm' | 'f'; lk?: Kid | undefined; n?: string | undefined } | null;
export interface WinUi {
  id: string;
  v: WindowView;
  endAt: number | null;
  /** Đã bấm ✔, chờ host phát lại (tắt khi nhận view mới: ✔ cũ không được giữ). */
  pend: boolean;
  sub: 'none' | 'pick' | 'gold';
  toast: 'cancelled' | 'reset' | null;
  fresh: string[];
  closing: boolean;
}

const fmt = (n: number) => n.toLocaleString('vi-VN');
const WHY: Record<string, string> = { EQUIPPED: '👕', LOCKED: '⭐', QUEST_ITEM: '📜', FORBIDDEN: '🐾', HELD: '🔁' };
const WHY_TEXT: Record<string, string> = { EQUIPPED: 'đang mặc', LOCKED: 'đã khóa', QUEST_ITEM: 'nhiệm vụ', FORBIDDEN: 'không đổi được', HELD: 'đang giữ chỗ' };

export function Portrait({ h, size }: { h: Hero; size: number }) {
  return h ? <Icon atlas="icons_portraits" frame={portraitFrame(h.cls, h.g, h.lk)} size={size} /> : <span class="tw-noface">🙈</span>;
}

function Cell({ app, w, size, fresh }: { app: App; w: ItemWire; size: number; fresh: boolean }) {
  const tpl = app.content.itemTemplates.get(w.id);
  return (
    <>
      {tpl && <Icon atlas="icons_items" frame={itemIconFrame(app.content, { templateId: tpl.id, slot: tpl.slot })} size={size} />}
      <i class="tw-lv" aria-hidden="true">{w.lv}</i>
      {fresh && <i class="tw-new" aria-hidden="true" />}
    </>
  );
}

function Half({ app, who, hero, side, locked, engine, id, fresh, onPick, onGold }: { app: App; who: 'my' | 'your'; hero: Hero; side: { items: ItemWire[]; gold: number }; locked: boolean; engine: TradeEngine | null; id: string; fresh: string[]; onPick: () => void; onGold: () => void }) {
  const mine = who === 'my';
  const size = 40;
  const nameOf = (w: ItemWire) => app.content.itemTemplates.get(w.id)?.name ?? 'Món';
  const slots = Array.from({ length: TRADE_MAX_ITEMS }, (_, i) => side.items[i]);
  return (
    <section class={`tw-half ${who}${locked ? ' locked' : ''}`} aria-label={mine ? 'Phần của mình' : 'Phần của bạn'}>
      <header class="tw-head">
        <Portrait h={hero} size={size} />
        {!mine && hero?.n && <b class="tw-name">{hero.n}</b>}
        <span class="grow" />
        <span class="tw-state" data-testid={`trade-${mine ? 'my' : 'your'}-state`} aria-label={locked ? 'đã khóa' : 'đang chỉnh'}>
          {locked ? '🔒✔' : '✏️'}
        </span>
      </header>
      <div class="tw-grid">
        {slots.map((w, i) => {
          const rc = w ? (app.content.rarityById.get(w.rarity as never) as { color: string } | undefined)?.color : undefined;
          const st = rc ? ({ '--rc': rc } as never) : undefined;
          const key = w ? itemKey(w) : '';
          if (w && mine)
            return (
              <button key={key} class="tw-slot item" style={st} data-nav data-testid={`trade-my-slot-${i}`} aria-label={`Bỏ ${nameOf(w)} ra`} aria-disabled={locked} disabled={locked} onClick={() => engine?.take(id, key)}>
                <Cell app={app} w={w} size={30} fresh={false} />
              </button>
            );
          if (w)
            return (
              <div key={key} class={`tw-slot item${fresh.includes(key) ? ' fresh' : ''}`} style={st} data-testid={`trade-your-slot-${i}`} role="img" aria-label={`${nameOf(w)} cấp ${w.lv}`}>
                <Cell app={app} w={w} size={30} fresh={fresh.includes(key)} />
              </div>
            );
          return mine ? (
            <button key={`e${i}`} class="tw-slot" data-nav data-testid={`trade-my-slot-${i}`} aria-label="Thêm đồ" disabled={locked} onClick={onPick}>
              <span aria-hidden="true">＋</span>
            </button>
          ) : (
            <div key={`e${i}`} class="tw-slot" data-testid={`trade-your-slot-${i}`} aria-label="Ô trống" />
          );
        })}
        {locked && <span class="tw-lock" aria-hidden="true">🔒</span>}
      </div>
      {mine ? (
        <button class="tw-gold" data-nav data-testid="trade-my-gold" aria-label={`Vàng của mình ${side.gold}`} aria-disabled={locked} disabled={locked} onClick={onGold}>
          <Icon atlas="icons_core" frame="coin" size={28} />
          <b>{fmt(side.gold)}</b>
        </button>
      ) : (
        <div class="tw-gold dashed" data-testid="trade-your-gold" aria-label={`Vàng của bạn ${side.gold}`} aria-disabled="true">
          <Icon atlas="icons_core" frame="coin" size={28} />
          <b>{fmt(side.gold)}</b>
        </div>
      )}
    </section>
  );
}

function Count({ endAt, reduce, onCancel }: { endAt: number | null; reduce: boolean; onCancel: () => void }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), reduce ? 250 : 100);
    return () => clearInterval(t);
  }, [reduce]);
  const left = endAt === null ? TRADE_COUNT_MS : Math.max(0, endAt - now);
  const secs = Math.max(1, Math.ceil(left / 1000));
  const frac = reduce ? 0 : left / TRADE_COUNT_MS;
  return (
    <>
      <div class="tw-ring" data-testid="trade-count" role="timer" aria-live="off" aria-label={`còn ${secs} giây`} data-secs={secs} style={{ '--p': `${frac * 360}deg` } as never}>
        <b>{secs}</b>
      </div>
      <button class="tw-btn no" data-nav data-testid="trade-cancel" aria-label="Hủy" onClick={onCancel}>
        <Icon atlas="icons_ui" frame="close" size={30} />
      </button>
    </>
  );
}

export function TradeWindow({ app, charId, ui, me, you, engine, reduce, onClose, set }: { app: App; charId: string; ui: WinUi; me: Hero; you: Hero; engine: TradeEngine | null; reduce: boolean; onClose: () => void; set: (p: Partial<WinUi>) => void }) {
  const { v } = ui;
  const locked = v.myLocked || ui.pend;
  const empty = v.mine.items.length === 0 && v.theirs.items.length === 0 && v.mine.gold === 0 && v.theirs.gold === 0;
  const gold = app.service.view(charId)?.character.gold ?? 0;
  return (
    <main class="tw" data-testid="trade-window" aria-label="Đổi đồ">
      <Half app={app} who="my" hero={me} side={v.mine} locked={locked} engine={engine} id={ui.id} fresh={[]} onPick={() => set({ sub: 'pick' })} onGold={() => set({ sub: 'gold' })} />
      <div class="tw-mid">
        {v.counting ? (
          <Count endAt={ui.endAt} reduce={reduce} onCancel={() => engine?.lock(ui.id, false)} />
        ) : locked ? (
          <>
            <span class="tw-wait" role="status" aria-label="Chờ bạn">
              ⏳
              <Portrait h={you} size={36} />
            </span>
            <button class="tw-btn no" data-nav data-testid="trade-unlock" aria-label="Mở khóa, sửa lại" onClick={() => engine?.lock(ui.id, false)}>
              <Icon atlas="icons_ui" frame="close" size={30} />
            </button>
          </>
        ) : (
          <>
            <svg class="tw-swap" width="36" height="36" viewBox="0 0 32 32" aria-hidden="true">
              <path d="M4 10h20m0 0-5-5m5 5-5 5" fill="none" stroke="var(--cyan)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M28 22H8m0 0 5-5m-5 5 5 5" fill="none" stroke="var(--orange)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <button
              class="tw-btn yes"
              data-nav
              data-testid="trade-confirm"
              aria-label="Xác nhận"
              disabled={empty}
              onClick={() => {
                if (engine?.lock(ui.id, true)) set({ pend: true });
              }}
            >
              <span aria-hidden="true">✔</span>
            </button>
            {!v.theirLocked && (
              <button class="tw-btn" data-nav data-testid="trade-close" aria-label="Đóng cửa sổ" onClick={onClose}>
                <span aria-hidden="true">🚪</span>
              </button>
            )}
          </>
        )}
      </div>
      <Half app={app} who="your" hero={you} side={v.theirs} locked={v.theirLocked} engine={null} id={ui.id} fresh={ui.fresh} onPick={() => {}} onGold={() => {}} />
      {ui.toast && (
        <p class="tw-toast" role="status" data-testid={ui.toast === 'reset' ? 'trade-reset' : 'trade-cancelled'} aria-label={ui.toast === 'reset' ? 'Bạn đổi đồ, ✔ bị bỏ' : 'Đã hủy, mở khóa'}>
          {ui.toast === 'reset' ? '🛡️✏️🔓' : '🛡️✖🔓'}
        </p>
      )}
      {ui.sub === 'pick' && <Picker app={app} charId={charId} ui={ui} engine={engine} onClose={() => set({ sub: 'none' })} />}
      {ui.sub === 'gold' && <Keypad app={app} ui={ui} engine={engine} available={gold} onClose={() => set({ sub: 'none' })} />}
    </main>
  );
}

// ───────────── Bộ chọn đồ từ Balo (lọc theo ô của Balo: queryEquipment + slot)

function Picker({ app, charId, ui, engine, onClose }: { app: App; charId: string; ui: WinUi; engine: TradeEngine | null; onClose: () => void }) {
  const ref = useKeyboardNav(onClose);
  const [slot, setSlot] = useState<SlotId | undefined>(undefined);
  const view = app.service.view(charId);
  const placed = new Set(ui.v.mine.items.map(itemKey));
  const slots = app.content.slots.filter((s) => s.id !== 'pet' && s.id !== 'ring2');
  const list = useMemo(() => {
    if (!view) return [];
    return queryEquipment(app.content, view, { slot, sort: 'slot' }, { offset: 0, limit: 400 }).items.filter((it) => !placed.has(itemKey(itemToWire(it))));
  }, [view, slot, ui.v.mine.items.length]);
  return (
    <div class="tw-ov" ref={ref} role="dialog" aria-label="Chọn đồ từ balo" data-testid="trade-picker">
      <div class="tw-filters" role="group" aria-label="Loại ô">
        <button class={`tw-chip${slot ? '' : ' sel'}`} data-nav data-testid="pick-filter-0" aria-label="Mọi ô" aria-pressed={!slot} onClick={() => setSlot(undefined)}>
          🎒
        </button>
        {slots.map((s, i) => (
          <button key={s.id} class={`tw-chip${slot === s.id ? ' sel' : ''}`} data-nav data-testid={`pick-filter-${i + 1}`} aria-label={s.name} aria-pressed={slot === s.id} onClick={() => setSlot(slot === s.id ? undefined : s.id)}>
            <Icon atlas="icons_items" frame={slotIconFrame(app.content, s.id, view?.character.classId)} size={26} />
          </button>
        ))}
        <span class="grow" />
        <button class="tw-chip close" data-nav data-testid="pick-close" aria-label="Đóng" onClick={onClose}>
          <Icon atlas="icons_ui" frame="close" size={26} />
        </button>
      </div>
      <div class="tw-pgrid">
        {list.length === 0 && <p class="tw-empty" aria-label="Chưa có đồ">🎒</p>}
        {list.map((it, n) => {
          const why = view ? whyNotTradable(app.content, view.character, it) : 'NOT_OWNED';
          const rc = (app.content.rarityById.get(it.rarity) as { color: string } | undefined)?.color;
          return (
            <button
              key={it.id}
              class={`tw-slot item${why ? ' off' : ''}`}
              style={rc ? ({ '--rc': rc } as never) : undefined}
              data-nav
              data-testid={`pick-item-${n}`}
              aria-label={`${app.content.itemTemplates.get(it.templateId)?.name ?? 'Món'}${why ? `, ${WHY_TEXT[why] ?? 'không đổi được'}` : ''}`}
              aria-disabled={!!why}
              onClick={() => {
                if (why || !engine) return;
                if (engine.put(ui.id, itemToWire(it))) onClose();
              }}
            >
              <Icon atlas="icons_items" frame={itemIconFrame(app.content, it)} size={30} />
              <i class="tw-lv" aria-hidden="true">{it.level}</i>
              {why && <i class="tw-why" aria-hidden="true">{WHY[why] ?? '✖'}</i>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ───────────── Bàn số vàng

function Keypad({ app, ui, engine, available, onClose }: { app: App; ui: WinUi; engine: TradeEngine | null; available: number; onClose: () => void }) {
  const ref = useKeyboardNav(onClose);
  const cap = Math.min(available, TRADE_MAX_GOLD);
  const [val, setVal] = useState(ui.v.mine.gold);
  const [warn, setWarn] = useState(false);
  const put = (n: number) => {
    setWarn(n > cap);
    setVal(Math.min(n, cap));
  };
  void app;
  return (
    <div class="tw-ov keypad" ref={ref} role="dialog" aria-label="Nhập vàng" data-testid="trade-keypad">
      <div class="tw-pad">
        <div class={`tw-val${warn ? ' warn' : ''}`} data-testid="keypad-value" role="status" aria-label={`${val} vàng`}>
          <Icon atlas="icons_core" frame="coin" size={32} />
          <b>{fmt(val)}</b>
          {warn && <span aria-hidden="true">⚠🎒🪙</span>}
        </div>
        <div class="tw-keys">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
            <button key={d} class="tw-key" data-nav data-testid={`key-${d}`} aria-label={String(d)} onClick={() => put(val * 10 + d)}>
              {d}
            </button>
          ))}
          <button class="tw-key" data-nav data-testid="key-clear" aria-label="Xóa hết" onClick={() => put(0)}>
            <Icon atlas="icons_ui" frame="close" size={26} />
          </button>
          <button class="tw-key" data-nav data-testid="key-0" aria-label="0" onClick={() => put(val * 10)}>
            0
          </button>
          <button class="tw-key" data-nav data-testid="key-back" aria-label="Xóa một số" onClick={() => put(Math.floor(val / 10))}>
            ⌫
          </button>
          <button
            class="tw-key ok"
            data-nav
            data-testid="key-ok"
            aria-label="Xong"
            onClick={() => {
              if (engine?.gold(ui.id, val, available)) onClose();
            }}
          >
            ✔
          </button>
        </div>
      </div>
    </div>
  );
}
