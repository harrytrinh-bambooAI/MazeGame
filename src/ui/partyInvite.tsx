// Mời vào tổ (US-SOC-3). Đội trưởng: nút ➕ mỗi bạn ⏳ đang chờ ở phòng đang chơi → `inviteToParty` gửi `inv`; bạn thấy khung ✔/✖ (`InviteCard`, ở sảnh) → ✔ thì host `addMember`.
// Chỉ icon + tên nhân vật, không chat chữ. Nút ≥ 44 px. `inviteToParty` / `inviteBlock` là CỔNG DUY NHẤT để mời (thẻ thông tin SOC-5 gọi lại đúng hai hàm này).
import { TURN_LINE, waitsTurn } from '@/party/modes';
import { speech } from '@/app/speech';
import { portraitFrame } from '@/domain/character/look';
import { useEffect, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import type { LanSession } from '@/net/session';
import { CLS2_FLAG, CLS3_FLAG, CLS4_FLAG, SOC_FLAG } from '@/net/protocol';
import { canJoinMatch, seatSlot, type Member } from '@/net/room';
import { classesForParty } from '@/party/summary';
import { INVITE_MS, Inviter, InviteInbox, type InviteEnd } from '@/party/invite';
import type { PartyContext } from '@/party/context';
import { infoCard, infoCardActions } from '@/app/infoCardApi';
import { useStore } from './hooks';
import { Icon } from './icons';
import './partyInvite.css';

const inviters = new WeakMap<PartyContext, Inviter>();
const END_ICON: Record<InviteEnd, string> = { declined: '✖', expired: '⌛', lost: '📡' };

/** Đưa bạn `seat` vào ván đang chạy (bấm ✔ lời mời, hoặc «↩ Về đội»). false = không còn đưa vào được. */
function addMate(app: App, party: PartyContext, seat: number, failed?: () => void): boolean {
  const m = party.session.room.members.find((x) => x.seat === seat);
  if (!m?.sum || !party.host || classBlocked(party, m)) return false; // hỏi lại lúc ✔: tổ có thể đã đổi sau lời mời
  void (async () => {
    const mod = await import('@/party/summary');
    if (party.host?.addMember(seat, mod.seatFromSummary(m.sum!), mod.baseOf(m.sum!), m.sum)) return;
    app.toast('😕', 'warn');
    failed?.();
  })();
  return true;
}

const returned = new WeakMap<PartyContext, Set<number>>();

/** V1c (AC-101-6-10): chủ phòng nhận `ready` của bé ⏳ đã ở trong nhóm ván liền trước thì đưa vào; mỗi lần xin xử lý một lần. */
export function returnMates(app: App, party: PartyContext): void {
  const { room, lastParty } = party.session;
  if (!party.host || room.phase !== 'started') return;
  const done = returned.get(party) ?? new Set<number>();
  returned.set(party, done);
  for (const m of room.members) {
    if (!m.ready) done.delete(m.seat);
    else if (!done.has(m.seat) && !m.away && m.sum && lastParty.has(m.seat) && !party.info.party.includes(m.seat) && [null, '⏳'].includes(inviteBlock(app, m.seat))) {
      done.add(m.seat);
      // K-199 L-9: hai bé cùng ↩ còn một chỗ — bé trượt vì hết chỗ thì còn được đưa vào khi có chỗ trống lại.
      addMate(app, party, m.seat, () => {
        if (seatSlot(party.session.room, party.session.leftSeats) === null) done.delete(m.seat);
      });
    }
  }
}

function inviterOf(app: App, party: PartyContext): Inviter {
  let v = inviters.get(party);
  if (!v) {
    v = new Inviter(
      party.session,
      (seat) => addMate(app, party, seat),
      (_seat, why) => app.toast(END_ICON[why], 'warn'),
    );
    inviters.set(party, v);
  }
  return v;
}

/**
 * Tổ + bạn sắp vào có nghề mới mà có máy thiếu cờ (máy cũ từ chối tin `seat` / `start`). Nghề lấy theo bé đang có trong ván;
 * bạn đã rời phòng không còn máy để thiếu cờ, nhưng bé của bạn vẫn nằm trong ván.
 */
function classBlocked(party: PartyContext, invitee: Member): boolean {
  const { room } = party.session;
  const team = party.info.party.map((ls, i) => ({ seat: ls, hero: party.info.profiles[i], f: room.members.find((x) => x.seat === ls)?.f ?? (room.members.some((x) => x.seat === ls) ? [] : [CLS2_FLAG, CLS3_FLAG, CLS4_FLAG]) }));
  const all = { me: room.me, members: [...team, invitee] as Member[] };
  return !classesForParty(all, party.session);
}

/** Vì sao KHÔNG mời được bạn `seat` (icon huy hiệu xám) hoặc null = mời được: 👑 không phải đội trưởng, 🚫 tổ đủ, 🔄 máy cũ (thiếu cờ `mid`/`soc`, hoặc thiếu cờ nghề mới cho tổ này), ⏳ đang chờ trả lời. */
export function inviteBlock(app: App, seat: number): '👑' | '🚫' | '🔄' | '⏳' | null {
  const party = app.party;
  if (!party?.host) return '👑';
  // K-909: số ghế còn trong `room.party` nhưng bé đó đã rời (`leftSeats`) → ghế đã cấp lại cho bé mới, vẫn mời được (`addToParty` đổi số cũ thành số trống).
  const { room, leftSeats } = party.session;
  if (seatSlot(room, leftSeats) === null || (room.party.includes(seat) && !leftSeats.has(seat))) return '🚫';
  const m = party.session.room.members.find((x) => x.seat === seat);
  if (!m?.f?.includes('mid') || !m.f.includes(SOC_FLAG) || classBlocked(party, m) || !canJoinMatch(party.session.room, seat)) return '🔄'; // Giữ Cổng: máy không có trò (AC-102-7-8)
  return inviterOf(app, party).waiting(seat) ? '⏳' : null;
}

/** Mời bạn `seat` vào tổ (gửi `inv`); true = đã gửi. Một lời mời mở mỗi bạn một lúc. */
export function inviteToParty(app: App, seat: number): boolean {
  if (inviteBlock(app, seat) !== null || !app.party) return false;
  return inviterOf(app, app.party).invite(seat);
}

export function PartyInvite({ app }: { app: App }) {
  const screen = useStore(app.store, (s) => s.screen);
  const party = app.party;
  const [, force] = useState(0);
  useEffect(() => {
    if (!party) return;
    const inv = inviterOf(app, party);
    const offInv = inv.subscribe(() => force((n) => n + 1));
    const off = party.session.subscribe(() => {
      const r = party.session.room;
      if (r.phase === 'closed') inv.dispose();
      else for (const seat of inv.pending()) if (r.members.find((m) => m.seat === seat)?.away !== false) inv.drop(seat); // rớt mạng / rời phòng → đóng (AC-SOC-3-7)
      returnMates(app, party);
      force((n) => n + 1);
    });
    return () => (off(), offInv());
  }, [party]);
  // Thẻ thông tin bạn (SOC-5): nút ➕ gọi lại đúng cổng `inviteToParty`.
  useEffect(() => {
    infoCardActions.invite = (seat) => {
      infoCard.close();
      inviteToParty(app, seat);
    };
    return () => {
      infoCardActions.invite = undefined;
    };
  }, [app]);
  if (screen !== 'playing' || !party?.host) return null;
  const r = party.session.room;
  if (r.phase !== 'started') return null;
  const inv = inviterOf(app, party);
  const waiting = r.members.filter((m) => !m.away && m.hero && m.sum && !party.info.party.includes(m.seat) && ['⏳', '🔄', null].includes(inviteBlock(app, m.seat)));
  if (!waiting.length) return null; // tổ đủ thì `inviteBlock` trả 🚫 nên danh sách rỗng
  return (
    <div class={`party-invite${waiting.length > 3 ? ' many' : ''}`} data-testid="party-invite" role="group" aria-label="Bạn đang chờ vào đội">
      {waiting.map((m) => {
        const wait = inv.waiting(m.seat);
        const old = inviteBlock(app, m.seat) === '🔄'; // máy cũ (không có cờ soc): xám 🔄 thay vì ẩn
        const name = m.hero!.n ?? 'bạn';
        return (
          <button key={m.seat} class={`pinv-btn${wait ? ' wait' : ''}${old ? ' old' : ''}`} data-nav data-testid={`party-invite-${m.seat}`} data-inv={wait ? 'wait' : (inv.lastEnd(m.seat) ?? 'idle')} aria-disabled={wait || old ? 'true' : undefined} aria-label={wait ? `Đang chờ ${name} trả lời` : old ? `${name} chưa hỗ trợ mời` : `Mời ${name} vào ván`} title="Mời vào ván" onClick={() => void inviteToParty(app, m.seat)}>
            <Icon atlas="icons_portraits" frame={portraitFrame(m.hero!.cls, m.hero!.g, m.hero!.lk)} size={32} />
            <i aria-hidden="true">{wait ? '⏳' : old ? '🔄' : '➕'}</i>
            {wait && <b class="pinv-bar" style={{ animationDuration: `${INVITE_MS}ms` }} />}
          </button>
        );
      })}
    </div>
  );
}

/** «↩ Về đội» (AC-101-6-10) ở đúng chỗ ⏳; chạm rồi thì về lại ⏳ tới khi chủ phòng đưa vào. */
export function ReturnButton({ s, cls }: { s: LanSession; cls: string }) {
  const sent = !!s.room.members.find((m) => m.seat === s.room.me)?.ready;
  if (!s.canReturn || sent) return null;
  return (
    <button type="button" class={cls} data-nav data-testid="return-team" aria-label="Về đội" onClick={() => s.returnToTeam()}>
      ↩
    </button>
  );
}

const toldTurn = new WeakSet<LanSession>();

/**
 * Bé chờ ⏳ đang ở làng riêng trên máy mình (tổ 6 AC-092-11-6; hoặc còn giữ phòng sau ván mà lỡ ván kế, AC-101-6-10):
 * icon ⏳ (không số, không chữ) hoặc ↩, kèm nhận lời mời ✔ / ✖ như ở sảnh.
 */
export function WaitVillage({ app }: { app: App }) {
  const wait = useStore(app.store, (s) => s.partyWait);
  const screen = useStore(app.store, (s) => s.screen);
  const levelId = useStore(app.store, (s) => s.levelId);
  useStore(app.store, (s) => s.partyAutoOpen); // phiên giữ lại được gắn cùng lúc với cờ này
  const s = wait ? app.waitSession : levelId === 'village' ? app.keptLobby : null;
  const [, force] = useState(0);
  useEffect(() => s?.subscribe(() => force((n) => n + 1)), [s]);
  const full = !!s && waitsTurn(app.content.modes, s.room);
  // Đọc một lần mỗi phiên lúc bé ở lại (màn có thể dựng lại khi tạm dừng / mở Balo); chạm ⏳ thì nghe lại.
  useEffect(() => {
    if (!s) return;
    if (!full) return void (s.room.waiting || toldTurn.delete(s));
    if (toldTurn.has(s)) return;
    toldTurn.add(s);
    if (app.store.get().settings.readAloud) speech.speak(TURN_LINE);
  }, [s, full]);
  if (!s || screen !== 'playing' || (!wait && !s.room.waiting)) return null;
  return (
    <>
      {s.canReturn && !s.room.members.find((m) => m.seat === s.room.me)?.ready ? (
        <ReturnButton s={s} cls="wait-chip back" />
      ) : (
        full ? (
          <button type="button" class="wait-chip turn" data-nav data-testid="wait-village" aria-label={`Chờ tới lượt. ${TURN_LINE}`} onClick={() => speech.speak(TURN_LINE)}>⏳</button>
        ) : (
          <span class="wait-chip" data-testid="wait-village" role="img" aria-label="Chờ tới lượt">⏳</span>
        )
      )}
      <InviteCard s={s} />
    </>
  );
}

/** Phía bạn được mời (ở sảnh): khung lớn "👑➕" với ✔ / ✖; 30 s hết thì tự đóng. */
export function InviteCard({ s }: { s: LanSession }) {
  const [inbox] = useState(() => new InviteInbox(s, () => s.room.host));
  const [, force] = useState(0);
  useEffect(() => {
    const a = inbox.subscribe(() => force((n) => n + 1));
    const b = s.subscribe(() => (inbox.sync(), force((n) => n + 1)));
    return () => (a(), b(), inbox.dispose());
  }, []);
  if (inbox.from === null) return null;
  const room = s.room;
  const hostM = room.members.find((m) => m.seat === inbox.from);
  const meM = room.members.find((m) => m.seat === room.me);
  const face = (h: typeof hostM) => (h?.hero ? <Icon atlas="icons_portraits" frame={portraitFrame(h.hero.cls, h.hero.g, h.hero.lk)} size={48} /> : <span aria-hidden="true">🙂</span>);
  return (
    <div class="req-wrap">
      <div class="req" data-testid="req-invite" role="alertdialog" aria-label="Đội trưởng mời vào tổ">
        <div class="req-row">
          <span class="req-face" data-testid="req-from">{face(hostM)}<small>{hostM?.hero?.n ?? ''}</small></span>
          <span class="req-ic" aria-hidden="true">👑➕</span>
          <span class="req-face">{face(meM)}<small>{meM?.hero?.n ?? ''}</small></span>
        </div>
        <div class="req-time" aria-hidden="true"><b style={{ animationDuration: `${INVITE_MS}ms` }} /></div>
        <div class="req-btns">
          <button class="req-ok" data-nav data-testid="req-accept" aria-label="Đồng ý" onClick={() => inbox.answer(true)}>✔</button>
          <button class="req-no" data-nav data-testid="req-decline" aria-label="Không" onClick={() => inbox.answer(false)}>✖</button>
        </div>
      </div>
    </div>
  );
}
