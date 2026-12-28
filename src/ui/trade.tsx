// Màn ĐỔI ĐỒ giữa các bé (SOC-6, LAN-SOCIAL-UI Màn 2 + Màn 3): mở yêu cầu → bạn ✔ → cửa sổ giao dịch (tradeWindow.tsx).
// Luồng mạng + hai pha lưu nằm ở src/party/trade.ts (TradeEngine) và tradeVault.ts; ở đây chỉ là máy trạng thái giao diện.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import type { App } from '@/app/App';
import type { LanSession } from '@/net/session';
import { emptySide, itemKey, TradeEngine, type TradeEvent, type WindowView } from '@/party/trade';
import { tradePortFromSession } from '@/party/trade';
import { createTradeVault } from '@/party/tradeVault';
import { useKeyboardNav, useStore } from './hooks';
import { Icon } from './icons';
import { useAutoRead } from './readAloud';
import { infoCard, infoCardActions } from '@/app/infoCardApi';
import { Portrait, TradeWindow, type Hero, type WinUi } from './tradeWindow';
import './trade.css';

/** Kết quả tự đóng sau bấy lâu (DES-BAG-01 §7.2 khung 6). */
const RESULT_MS = 2000;
/** Toast "đã hủy / ✔ bị bỏ" và viền món mới tắt sau bấy lâu (AC-SOC-4-17/18). */
const TOAST_MS = 2000;

type Res = 'ok' | 'nogold' | 'full' | 'busy' | 'no' | 'net';
type Ui =
  | { k: 'idle' }
  | { k: 'sending'; friend: number }
  | { k: 'invite'; id: string; friend: number }
  | { k: 'wait'; id: string; friend: number }
  | ({ k: 'window'; friend: number } & WinUi)
  | { k: 'result'; r: Res; friend?: number; sum?: { got: number; gave: number; gold: number } };

const RES: Record<Res, { icon: ComponentChildren; text: string; speech: string }> = {
  ok: { icon: <Icon atlas="icons_ui" frame="ok" size={28} />, text: 'Xong', speech: 'Đổi xong rồi!' },
  nogold: { icon: '🪙✖', text: 'Thiếu vàng', speech: 'Chưa đủ vàng.' },
  full: { icon: '🎒✖', text: 'Balo đầy', speech: 'Balo đầy.' },
  busy: { icon: '⏳', text: 'Bạn đang đổi', speech: 'Bạn đang đổi với người khác.' },
  no: { icon: <Icon atlas="icons_ui" frame="close" size={28} />, text: 'Chưa đổi', speech: 'Chưa đổi.' },
  net: { icon: '📡✖', text: 'Mất mạng: huỷ', speech: 'Mất mạng, đã huỷ.' },
};

const keysOf = (v: WindowView) => v.theirs.items.map(itemKey);

export interface TradeApi {
  /** Mở yêu cầu đổi đồ với bạn ở chỗ `seat`. */
  open(seat: number): void;
  /** Đang có màn đổi (ẩn các nút khác ở sảnh nếu cần). */
  active: boolean;
  /** Lý do nút 🔁 tới `seat` xám (🔒 công tắc tắt, ⏳ bên kia đang giao dịch) hoặc null. */
  block(seat: number): '🔒' | '⏳' | null;
  node: preact.VNode | null;
}

/** Móc nối TradeEngine với sảnh. `active` = phòng ở pha sảnh (engine chỉ sống trong pha này). */
export function useTrade(p: { app: App; s: LanSession; charId: string | undefined; active: boolean; village?: () => boolean }): TradeApi {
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
  const [, bump] = useState(0);
  useEffect(() => eng.current?.announce(true), [tradeOn]); // host: công tắc đổi → báo cả phòng (nút 🔁 xám 🔒)

  useEffect(() => {
    if (!p.active || !s.room.members.length) return;
    const vault = createTradeVault(app.service as never, app.content, () => charRef.current);
    const port = tradePortFromSession(s, { enabled: () => onRef.current, canTrade: () => !s.room.count && !s.room.waiting, village: p.village });
    const e = new TradeEngine(port, vault, app.content);
    eng.current = e;
    const off = e.on((ev) => onEvent(ev));
    const offNote = e.onNote(() => bump((n) => n + 1));
    return () => {
      off();
      offNote();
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
        // Chỉ nhận yêu cầu mở cửa sổ (hai bên rỗng); công tắc phụ huynh tắt → từ chối (TRADE M-10).
        if (!onRef.current || ev.give.items.length || ev.want.items.length || ev.give.gold || ev.want.gold || u.k !== 'idle') return e.answer(ev.id, false);
        return go({ k: 'invite', id: ev.id, friend: ev.from });
      }
      case 'asked':
        if (u.k !== 'sending') return e.answer(ev.id, false); // đã bỏ màn trước khi host trả lời
        return go({ k: 'wait', id: ev.id, friend: u.friend });
      case 'window': {
        if (u.k !== 'wait' && u.k !== 'invite' && u.k !== 'window') return;
        const prev = u.k === 'window' ? u : null;
        const v = ev.view;
        // Mỗi view mới tắt "đang chờ ✔" (rev chống ✔ cũ): trạng thái khóa lấy từ host.
        const old = prev ? new Set(keysOf(prev.v)) : new Set<string>();
        const fresh = prev ? keysOf(v).filter((k) => !old.has(k)) : [];
        const theirsChanged = !!prev && (fresh.length > 0 || prev.v.theirs.items.length !== v.theirs.items.length || prev.v.theirs.gold !== v.theirs.gold);
        const toast = prev && prev.v.counting && !v.counting ? 'cancelled' : prev && prev.v.myLocked && !v.myLocked && theirsChanged ? 'reset' : null;
        return go({
          k: 'window',
          friend: u.friend,
          id: ev.id,
          v,
          endAt: v.counting ? (prev?.endAt ?? null) : null,
          pend: false,
          sub: prev?.sub ?? 'none',
          toast,
          fresh: [...new Set([...(prev?.fresh ?? []), ...fresh])],
          closing: false,
        });
      }
      case 'count':
        if (u.k === 'window') go({ ...u, endAt: Date.now() + ev.ms });
        return;
      case 'done': {
        if (u.k === 'idle') return;
        const sum = u.k === 'window' ? { got: u.v.theirs.items.length, gave: u.v.mine.items.length, gold: u.v.theirs.gold - u.v.mine.gold } : undefined;
        return go({ k: 'result', r: 'ok', friend: 'friend' in u ? u.friend : undefined, sum });
      }
      case 'error':
        if (u.k !== 'idle') go({ k: 'result', r: 'net', friend: 'friend' in u ? u.friend : undefined });
        return;
      case 'stopped': {
        if (u.k === 'idle' || u.k === 'result') return;
        if (u.k === 'window' && u.closing) return go({ k: 'idle' });
        const friend = 'friend' in u ? u.friend : undefined;
        if (u.k === 'sending') return go({ k: 'result', r: 'busy', friend });
        if (ev.why === 'bagFull') return go({ k: 'result', r: 'full', friend }); // balo bên nhận đầy: cả hai bé thấy 🎒✖ (TRD-02)
        if (ev.why === 'no') return go({ k: 'result', r: 'no', friend });
        const online = s.connState === 'open';
        return go({ k: 'result', r: u.k === 'window' && u.v.mine.gold > myGold() ? 'nogold' : online ? 'no' : 'net', friend });
      }
    }
  }

  const close = () => {
    const u = uiRef.current;
    if (u.k === 'window') {
      // 🚪: host quyết (chỉ đóng khi chưa ai khóa); đóng thật khi nhận `stopped`.
      eng.current?.answer(u.id, false);
      return go({ ...u, closing: true });
    }
    if ('id' in u && eng.current) eng.current.answer(u.id, false);
    go({ k: 'idle' });
  };

  const api: TradeApi = {
    open: (seat) => {
      const e = eng.current;
      if (!e || uiRef.current.k !== 'idle') return;
      go(e.offer(seat, emptySide(), emptySide()) ? { k: 'sending', friend: seat } : { k: 'result', r: 'busy', friend: seat });
    },
    block: (seat) => eng.current?.blockOf(seat) ?? (tradeOn ? null : '🔒'),
    active: ui.k !== 'idle',
    node: ui.k === 'idle' ? null : <TradeView app={app} s={s} charId={charRef.current} ui={ui} go={go} cur={() => uiRef.current} close={close} engine={eng.current} />,
  };
  return api;
}

function TradeView({ app, s, charId, ui, go, cur, close, engine }: { app: App; s: LanSession; charId: string; ui: Ui; go: (u: Ui) => void; cur: () => Ui; close: () => void; engine: TradeEngine | null }) {
  const reduce = useStore(app.store, (st) => st.settings.reduceMotion);
  const ref = useKeyboardNav(ui.k === 'window' && (ui.v.myLocked || ui.v.theirLocked) ? undefined : close);
  const members = s.room.members;
  const heroOf = (seat: number | undefined): Hero => (seat === undefined ? null : (members.find((m) => m.seat === seat)?.hero ?? null));
  const me = members.find((m) => m.seat === s.room.me)?.hero ?? null;
  const friendSeat = 'friend' in ui ? ui.friend : undefined;
  const friend = heroOf(friendSeat);

  const speech = ui.k === 'invite' ? 'Bạn nhận được lời mời đổi đồ.' : ui.k === 'result' ? RES[ui.r].speech : '';
  useAutoRead(app, speech);

  // Kết quả tự đóng sau 2 s.
  useEffect(() => {
    if (ui.k !== 'result') return;
    const t = setTimeout(() => go({ k: 'idle' }), RESULT_MS);
    return () => clearTimeout(t);
  }, [ui.k]);

  // Toast và viền "món mới" tắt sau 2 s.
  const tick = ui.k === 'window' ? `${ui.toast}|${ui.fresh.join(',')}` : '';
  useEffect(() => {
    if (ui.k !== 'window' || (!ui.toast && !ui.fresh.length)) return;
    const t = setTimeout(() => {
      const c = cur();
      if (c.k === 'window') go({ ...c, toast: null, fresh: [] });
    }, TOAST_MS);
    return () => clearTimeout(t);
  }, [tick]);

  return (
    <div class={`tr-root${reduce ? ' tr-rm' : ''}`} data-testid="trade" data-step={ui.k} role="dialog" aria-label="Đổi đồ" ref={ref}>
      {ui.k === 'window' ? (
        <TradeWindow app={app} charId={charId} ui={ui} me={me} you={friend} engine={engine} reduce={reduce} onClose={close} set={(w) => {
          const c = cur();
          if (c.k === 'window') go({ ...c, ...w });
        }} />
      ) : ui.k === 'invite' ? (
        <div class="tr-mid" role="alertdialog" aria-label="Bạn muốn đổi đồ">
          <div class="tr-offer">
            <Portrait h={friend} size={64} />
            <span class="tr-arrow" aria-hidden="true">🔁</span>
            <Portrait h={me} size={64} />
          </div>
          <div class="tr-actions">
            <button class="tr-yn no" data-nav data-testid="req-decline" aria-label="Không" onClick={close}>
              <Icon atlas="icons_ui" frame="close" size={28} />
            </button>
            <button
              class="tr-yn yes"
              data-nav
              data-testid="req-accept"
              aria-label="Đồng ý"
              onClick={() => {
                engine?.answer(ui.id, true);
                go({ k: 'wait', id: ui.id, friend: ui.friend });
              }}
            >
              <Icon atlas="icons_ui" frame="ok" size={28} />
            </button>
          </div>
        </div>
      ) : ui.k === 'sending' || ui.k === 'wait' ? (
        <div class="tr-mid" data-testid="trade-wait" role="status" aria-label="Đang chờ bạn">
          <div class="tr-offer">
            <Portrait h={friend} size={64} />
            <span class="tr-spin" aria-hidden="true">⏳</span>
          </div>
          <button class="tr-yn no" data-nav data-testid="trade-cancel" aria-label="Huỷ" onClick={close}>
            <Icon atlas="icons_ui" frame="close" size={28} />
          </button>
        </div>
      ) : ui.k === 'result' ? (
        <button class={`tr-result ${ui.r}${reduce ? '' : ' fx'}`} data-nav data-testid="trade-result" data-res={ui.r} aria-label={RES[ui.r].text} onClick={() => go({ k: 'idle' })}>
          {ui.r === 'no' && friend && <Portrait h={friend} size={64} />}
          <span class="tr-result-ico" aria-hidden="true">{RES[ui.r].icon}</span>
          {ui.sum ? <b data-testid="trade-done-ok">{`🎒＋${ui.sum.got} · 🪙${ui.sum.gold >= 0 ? '+' : ''}${ui.sum.gold}`}</b> : <b>{RES[ui.r].text}</b>}
        </button>
      ) : null}
    </div>
  );
}

/** Đổi đồ ở làng chung (PD-482): engine sống theo phiên ván chung khi `inVillage`; nút 🔁 trên thẻ thông tin (SOC-5) cắm vào đây. Trong ván chiến đấu không cắm → nút giữ ⚔. */
export function TradeHost({ app }: { app: App }) {
  const party = app.party;
  const screen = useStore(app.store, (st) => st.screen);
  const inVillage = useStore(app.store, (st) => st.inVillage);
  const charId = useStore(app.store, (st) => st.charId);
  const on = screen === 'playing' && !!party && inVillage;
  if (!on || !party) return null;
  return <VillageTrade app={app} s={party.session} charId={charId ?? undefined} />;
}

function VillageTrade({ app, s, charId }: { app: App; s: LanSession; charId: string | undefined }) {
  const trade = useTrade({ app, s, charId, active: true, village: () => true });
  const openRef = useRef(trade.open);
  openRef.current = trade.open;
  useEffect(() => {
    infoCardActions.trade = (lan) => {
      infoCard.close();
      openRef.current(lan);
    };
    return () => {
      infoCardActions.trade = undefined;
    };
  }, []);
  return trade.node;
}
