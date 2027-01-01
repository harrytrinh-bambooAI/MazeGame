// Thẻ thông tin bạn (US-SOC-2, LAN-SOCIAL-UI Màn 1): chạm bạn trong ván chung → gửi iAsk → thẻ 10 ô đồ + ⚡ + chỉ số (chụp lúc hỏi).
// Trạng thái: loading ⏳ (≤ 3 s) → full | few (🙈 ẩn tên) | error ❓ (gói sai / quá 3 s) | old 📵 (máy bạn chưa có tin v6). Không chat, không nhập chữ.
// Máy mình trả iCard cho bạn hỏi qua serveInfoCards (InfoCardHost, gắn vào screens.tsx). Nút ➕ Mời / 🔁 Đổi gọi qua infoCardActions (một chỗ).
import { portraitFrame } from '@/domain/character/look';
import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { inviteBlock } from './partyInvite';
import { infoCard, infoCardActions, type InfoCardTarget } from '@/app/infoCardApi';
import { SOC_FLAG, type InfoCard, type ItemWire } from '@/net/protocol';
import { acceptInfoCard, buildInfoCard, serveInfoCards } from '@/party/infoCard';
import { useKeyboardNav, useStore } from './hooks';
import { Icon, itemIconFrame } from './icons';
import './infoCard.css';

/** Thẻ chờ tối đa bấy lâu rồi hiện ❓ (spec: quá 3 s). */
export const INFO_CARD_WAIT_MS = 3000;
const SLOTS = ['weapon', 'shield', 'helmet', 'armor', 'pants', 'gloves', 'boots', 'belt', 'ring', 'necklace'] as const;
const HIDE_KEY = 'mca.lan.hidename'; // cùng công tắc 🙈 của sảnh (lobby.tsx)
const fmt = (n: number) => n.toLocaleString('vi-VN');

type St = { k: 'loading' } | { k: 'error' } | { k: 'old' } | { k: 'full'; card: InfoCard };

const hideNameOn = () => {
  try {
    return localStorage.getItem(HIDE_KEY) === '1';
  } catch {
    return false;
  }
};

/** Máy mình trả iCard khi bạn hỏi (iAsk). Gắn một lần ở screens.tsx; sống theo ván chung (`app.party`). */
export function InfoCardHost({ app }: { app: App }) {
  const screen = useStore(app.store, (s) => s.screen);
  const party = app.party;
  const live = screen === 'playing' && !!party;
  useEffect(() => {
    if (!live || !party) return;
    return serveInfoCards(party.session, () => {
      const charId = app.store.get().charId;
      const view = charId ? app.service.view(charId) : undefined;
      return view ? buildInfoCard(app.content, view.character, view.items, hideNameOn()) : null;
    });
  }, [live, party]);
  // Rời ván thì đóng thẻ.
  useEffect(() => {
    if (!live) infoCard.close();
  }, [live]);
  const [, tick] = useState(0);
  useEffect(() => infoCard.subscribe(() => tick((n) => n + 1)), []);
  const t = infoCard.current();
  return live && t ? <InfoCardView app={app} t={t} /> : null;
}

function useAsk(app: App, t: InfoCardTarget): St {
  const [st, setSt] = useState<St>({ k: 'loading' });
  useEffect(() => {
    const s = app.party?.session;
    if (!s) return setSt({ k: 'error' });
    const m = s.room.members.find((x) => x.seat === t.lan);
    if (!m?.f?.includes(SOC_FLAG)) return setSt({ k: 'old' }); // máy cũ (v5): không hỏi, không chờ
    setSt({ k: 'loading' });
    const off = s.onApp((from, d) => {
      if (from !== t.lan || d.k !== 'iCard') return;
      const c = acceptInfoCard(app.content, d.c);
      setSt(c ? { k: 'full', card: c } : { k: 'error' });
    });
    const timer = setTimeout(() => setSt((p) => (p.k === 'loading' ? { k: 'error' } : p)), INFO_CARD_WAIT_MS);
    if (!s.sendApp({ k: 'iAsk' }, t.lan)) setSt({ k: 'error' });
    return () => {
      off();
      clearTimeout(timer);
    };
  }, [t]);
  return st;
}

function Cell({ app, w }: { app: App; w: ItemWire }) {
  const tpl = app.content.itemTemplates.get(w.id);
  const rar = app.content.rarityById.get(w.rarity as never);
  return (
    <span class="ic-cell" data-testid="pcard-item" style={{ '--rc': rar?.color ?? '#C9D1DE' } as never} role="img" aria-label={`${tpl?.name ?? '?'} cấp ${w.lv}`}>
      {tpl && <Icon atlas="icons_items" frame={itemIconFrame(app.content, { templateId: tpl.id, slot: tpl.slot })} size={30} />}
      <small>{w.lv}</small>
    </span>
  );
}

function Body({ app, card, portrait }: { app: App; card: InfoCard; portrait: ComponentChildren }) {
  const bySlot = new Map<string, ItemWire>();
  for (const w of card.eq) {
    const slot = app.content.itemTemplates.get(w.id)?.slot;
    if (slot) bySlot.set(slot, w);
  }
  const st = card.st;
  return (
    <>
      <div class="ic-head">
        {portrait}
        <span class="ic-who">
          <span class="ic-name" data-testid="pcard-name">{card.n ?? '🙈'}</span>
          <small>Cấp {card.lv}</small>
        </span>
        <span class="ic-power" data-testid="pcard-power" aria-label={`Chiến lực ${card.pw}`}>⚡ <b>{fmt(card.pw)}</b></span>
      </div>
      <div class="ic-mid">
        <div class="ic-equip" data-testid="pcard-equip" role="list" aria-label="Đồ đang mặc">
          {SLOTS.map((s) => {
            const w = bySlot.get(s);
            return w ? <Cell key={s} app={app} w={w} /> : <span key={s} class="ic-cell empty" data-testid="pcard-empty" aria-hidden="true" />;
          })}
        </div>
        <ul class="ic-stats" data-testid="pcard-stats" aria-label="Chỉ số">
          <li title="HP"><Icon atlas="icons_core" frame="potion_hp" size={18} /><b>{fmt(st['hp'] ?? 0)}</b></li>
          <li title="Mana"><Icon atlas="icons_core" frame="mana" size={18} /><b>{fmt(st['mana'] ?? 0)}</b></li>
          <li><small>ATK</small><b>{fmt(st['atk'] ?? 0)}</b></li>
          <li><small>DEF</small><b>{fmt(st['def'] ?? 0)}</b></li>
          <li><small>SPD</small><b>{Math.round(st['speed'] ?? 0)}</b></li>
        </ul>
      </div>
    </>
  );
}

function InfoCardView({ app, t }: { app: App; t: InfoCardTarget }) {
  const st = useAsk(app, t);
  const close = () => infoCard.close();
  const ref = useKeyboardNav(close);
  // Chạm ngoài thẻ → đóng, nhưng KHÔNG chặn chạm (cần ảo / nút hành động vẫn dùng được, game không dừng).
  useEffect(() => {
    const f = (e: PointerEvent) => {
      if (e.target instanceof Node && !(ref.current as HTMLElement | null)?.contains(e.target)) infoCard.close();
    };
    addEventListener('pointerdown', f, true);
    return () => removeEventListener('pointerdown', f, true);
  }, []);
  const party = app.party;
  // Lý do nút xám (chấm góc trên phải): ➕ chỉ đội trưởng mời được (👑) và bạn đã chung tổ rồi (🚫); 🔁 không đổi giữa ván (⚔).
  const blk = inviteBlock(app, t.lan);
  const inviteWhy = blk === '👑' ? blk : party?.info.party.includes(t.lan) ? '🚫' : (blk ?? ''); // 👑 trước: bé không đội trưởng thấy đúng lý do (BUG-SOC8-05)
  const tradeWhy = app.store.get().inVillage ? '' : '⚔';
  const canInvite = !inviteWhy && !!infoCardActions.invite && st.k === 'full';
  const canTrade = !tradeWhy.length && !!infoCardActions.trade && st.k === 'full';
  const portrait = (
    <span class="ic-portrait" aria-hidden="true">
      <Icon atlas="icons_portraits" frame={portraitFrame(t.cls, t.g, t.lk)} size={44} />
    </span>
  );
  return (
    <div class="ic-back">
      <div class="ic-card" ref={ref} data-testid="pcard" data-state={st.k === 'full' && !st.card.n ? 'few' : st.k} role="dialog" aria-label="Thẻ bạn">
        {st.k === 'full' ? (
          <Body app={app} card={st.card} portrait={portrait} />
        ) : (
          <div class="ic-head">
            {portrait}
            {st.k === 'loading' && <span class="ic-wait" data-testid="pcard-loading" role="status" aria-label="Đang tải">⏳</span>}
            {st.k === 'error' && <span class="ic-wait" data-testid="pcard-error" role="alert" aria-label="Không xem được">❓</span>}
            {st.k === 'old' && <span class="ic-wait" data-testid="pcard-old" role="alert" aria-label="Máy bạn này chưa hỗ trợ">📵</span>}
          </div>
        )}
        <div class="ic-btns">
          {st.k === 'full' && (
            <>
              <button class="btn ic-btn" data-nav data-testid="pcard-invite" disabled={!canInvite} aria-label="Mời vào tổ" onClick={() => infoCardActions.invite?.(t.lan)}>
                ➕ <span>Mời</span>
                {inviteWhy && <i class="ic-why" aria-hidden="true">{inviteWhy}</i>}
              </button>
              <button class="btn ic-btn" data-nav data-testid="pcard-trade" disabled={!canTrade} aria-label="Đổi đồ" onClick={() => infoCardActions.trade?.(t.lan)}>
                🔁 <span>Đổi</span>
                {tradeWhy && <i class="ic-why" aria-hidden="true">{tradeWhy}</i>}
              </button>
            </>
          )}
          <button class="btn ic-btn" data-nav data-autofocus data-testid="pcard-close" aria-label="Đóng" onClick={close}>
            ✖ <span>Đóng</span>
          </button>
        </div>
      </div>
    </div>
  );
}
