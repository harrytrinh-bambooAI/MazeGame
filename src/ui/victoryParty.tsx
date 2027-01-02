// PARTY-NEXT-01: màn thắng khi chơi chung — Chơi tiếp cả đội. Đội trưởng bấm → mọi máy cùng vào màn kế (phòng/đội giữ nguyên);
// bé nào chưa đủ điều kiện → Chơi tiếp mờ + 🔒 trên ảnh bé đó; khách thấy 👑⏳. Logic thuần ở `party/nextRound.ts`.
import { portraitFrame, type Kid } from '@/domain/character/look';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { regionOf, roomSeatLook } from '@/net/room';
import { mainOrder, partyStoryQuest, storyIndex } from '@/domain/story/partyStory';
import { createPartyContext } from '@/party/context';
import { ELIG_WAIT_MS, buildNextStart, canShareVillage, eligibleFor, nextState, type NextState } from '@/party/nextRound';
import { useStore } from './hooks';
import { ConfirmBtn, kickMember } from './partyControls';
import { Icon } from './icons';
import { SeatNo, seatStyle } from './seatNo';
import { seatOf } from '@/domain/seatColors';

const hexSeed = () => Array.from({ length: 12 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');

export interface VictoryParty {
  st: NextState;
  /** Đã vào ván kế (phiên giao cho App) hoặc lệnh Bắt đầu đang chạy. */
  moving: boolean;
  mates: { seat: number; cls: string; g: 'm' | 'f'; lk?: Kid | undefined; name: string; blocked: boolean; host: boolean; me: boolean }[];
  /** Đội trưởng: cả đội sang màn mới của cùng vùng / chơi lại đúng màn này. false = chưa dựng được (thiếu tóm tắt / mất sóng). */
  next: () => boolean;
  replay: () => boolean;
  /** Đội trưởng: báo cả đội về làng (gọi trước khi tự về). */
  homeAll: () => void;
  /** K-223: đội trưởng đưa cả đội vào LÀNG CHUNG (ván `village`) khi mọi bạn có cờ `vlg`. false = có máy cũ / chưa dựng được → dùng `homeAll`. */
  villageAll: () => boolean;
  /** IN-08: bản đồ cả đội sẽ chơi tiếp + danh sách bản đồ đội trưởng đã mở; đội trưởng chọn (khách tự theo qua `pick`). */
  region: string;
  regions: { id: string; name: string; index: number; range: readonly [number, number] }[];
  choose: (regionId: string) => void;
  /** IN-54: đội trưởng kick bạn (👢). false = chưa làm được. */
  kick: (seat: number) => boolean;
  /** Số, màu theo ghế phòng (mọi máy bản này). */
  roomSeat: boolean;
}

const party_moving = (room?: { phase: string }) => !!room && room.phase === 'started';

export function useVictoryParty(app: App, regionFallback: string, levelId: string | null, charId: string | null, onHome: () => void): VictoryParty {
  useStore(app.store, (s) => s.partyAutoOpen); // phiên giữ được gắn cùng lúc với cờ này → vẽ lại khi có
  const [, force] = useState(0);
  const [due, setDue] = useState(false);
  const s = app.keptLobby;
  // K-260101-466: `homeCall` về 0 mỗi lần bắt đầu ván, nên > 0 là đội trưởng đã về làng sau ván này — kể cả tin tới trước khi màn thắng dựng.
  const homeSeen = useRef(0);
  const launched = useRef(false);
  useEffect(() => {
    const t = setTimeout(() => setDue(true), ELIG_WAIT_MS);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!s) return;
    return s.subscribe(() => force((n) => n + 1));
  }, [s]);
  const room = s?.room;
  const c = app.character;
  // HOTFIX 0.7.8: đội đang ở chế độ 📜 Cốt truyện → màn kế = nhiệm vụ chính thấp nhất trong đội (tính lại sau khi mỗi máy nhận xong nhiệm vụ).
  const storyOn = !!room && room.me >= 0 && room.picks[room.host]?.m === 's';
  const here = !!room && room.me >= 0 ? room.members.filter((m) => !m.away && m.hero) : [];
  const storyQ = storyOn ? partyStoryQuest(app.content, here.map((m) => room!.story[m.seat]).filter((n): n is number => n !== undefined)) : null;
  const playedIdx = mainOrder(app.content).findIndex((q) => q.id === /\|s=([A-Za-z0-9_-]+)/.exec(levelId ?? '')?.[1]);
  const storyBehind = storyOn && playedIdx >= 0 && here.some((m) => (room!.story[m.seat] ?? -1) <= playedIdx);
  const region = storyQ ? storyQ.region : room && room.me >= 0 ? (regionOf(room, room.host) ?? regionFallback) : regionFallback;
  const myIdx = c ? storyIndex(app.content, c) : 0;
  useEffect(() => {
    if (s && s.room.me >= 0) s.announceStory(myIdx);
  }, [s, myIdx, room?.me]);
  useEffect(() => {
    if (s && storyQ && s.room.me === s.room.host && s.room.phase === 'lobby' && s.room.picks[s.room.host]?.r !== storyQ.region) s.setPick(storyQ.region, undefined, 's');
  }, [s, storyQ?.id, room?.phase]);
  // Báo cả phòng: máy mình đủ điều kiện vào bản đồ kế chưa.
  useEffect(() => {
    if (!s || !c || s.room.phase !== 'lobby' || s.room.me < 0) return;
    s.announceElig(region, eligibleFor(app.content, region, c.unlockedRegions, c.level));
  }, [s, c?.id, c?.level, region, room?.phase, room?.me]);
  // Đội trưởng bấm Chơi tiếp / Chơi lại → phòng `started`: giao phiên cho App và vào ván (cả đội cùng lúc).
  useEffect(() => {
    if (!s || launched.current || !charId || s.room.phase !== 'started' || !s.room.startInfo) return;
    const live = app.releaseKeptLobby();
    const ctx = live ? createPartyContext(live) : null;
    if (!ctx) return;
    launched.current = true;
    void app.playParty(ctx, charId);
  });
  // Đội trưởng báo "cả đội về làng".
  useEffect(() => {
    if (!room || room.homeCall === homeSeen.current) return;
    homeSeen.current = room.homeCall;
    if (room.me !== room.host) onHome();
  }, [room?.homeCall]);

  // K-260101-466 (PD-1218): đội đã sang ván mới mà máy này không trong nhóm (vừa nối lại) → đóng màn thắng, về Làng, ở đó có «↩ Về đội».
  const leftBehind = !!room && room.waiting && room.me !== room.host;
  useEffect(() => {
    if (leftBehind) onHome();
  }, [leftBehind]);

  let st: NextState = room ? nextState(room, region, due) : { kind: 'solo' };
  // Chờ mọi máy nhận xong nhiệm vụ vừa thắng (tiến độ mới tới phòng) rồi mới tính màn kế; quá hạn thì thôi chờ.
  if (storyBehind && !due && (st.kind === 'ready' || st.kind === 'blocked')) st = { kind: 'wait' };
  // IN-54: còn trong phòng thì LUÔN ở trong đội — khách không bao giờ có nút tự chơi lẻ; đội trưởng thiếu tin `elig` vẫn chơi tiếp cả đội.
  if (st.kind === 'solo' && room && room.me >= 0 && room.phase === 'lobby') {
    if (room.me !== room.host) st = { kind: 'guest', blocked: [] };
    else if (room.members.filter((m) => !m.away && m.hero).length >= 2) st = { kind: 'ready' };
  }
  const blockedSeats = st.kind === 'blocked' || st.kind === 'guest' ? st.blocked : [];
  const mates =
    room && st.kind !== 'solo'
      ? room.members.filter((m) => !m.away && m.hero).map((m) => ({ seat: m.seat, cls: m.hero!.cls, g: m.hero!.g, lk: m.hero!.lk, name: m.hero!.n ?? '', blocked: blockedSeats.includes(m.seat), host: m.seat === room.host, me: m.seat === room.me }))
      : [];
  const start = (level: string) => {
    if (!s || !c || s.room.me !== s.room.host) return false;
    const info = buildNextStart(s.room, level, c.level, hexSeed(), s);
    return !!info && s.start(info);
  };
  const regions = (app.character?.unlockedRegions ?? ['forest'])
    .map((id) => app.content.regionById.get(id))
    .filter((r): r is NonNullable<typeof r> & { levelRange: [number, number] } => !!r?.levelRange)
    .sort((a, b) => a.index - b.index)
    .map((r) => ({ id: r.id, name: r.name, index: r.index, range: r.levelRange }));
  return {
    st,
    region,
    regions: storyOn ? [] : regions,
    choose: (id: string) => {
      if (s && s.room.me === s.room.host && s.room.phase === 'lobby' && !party_moving(room)) s.setPick(id);
    },
    moving: !!room && room.phase === 'started',
    mates,
    roomSeat: !!room && room.me >= 0 && roomSeatLook(room),
    next: () => start(storyQ ? app.storyLevelId(storyQ) : app.newMazeId(region, undefined, app.character ?? null)),
    replay: () => !!levelId && start(levelId),
    homeAll: () => void s?.homeAll(),
    villageAll: () => !!s && !!c && s.room.me === s.room.host && s.room.phase === 'lobby' && canShareVillage(s.room) && start('village'),
    kick: (seat: number) => !!s && s.room.me === s.room.host && kickMember(s, seat),
  };
}

/** Hàng ảnh cả đội trên màn thắng: 👑 đội trưởng, 🔒 trên bé chưa đủ điều kiện vào màn kế. Từ 4 bé: ô viền màu ghế + số, xếp theo ghế. */
export function MateStrip({ mates, onKick, order, roomSeat }: { mates: VictoryParty['mates']; onKick?: (seat: number) => void; order?: readonly number[] | undefined; roomSeat?: boolean }) {
  const big = mates.length > 3;
  const lans = mates.map((m) => m.seat);
  const list = big ? mates.map((m) => ({ ...m, no: roomSeat ? m.seat : seatOf(order, lans, m.seat) })).sort((a, b) => (a.no ?? 9) - (b.no ?? 9)) : mates.map((m) => ({ ...m, no: null }));
  return (
    <div class={`vic-mates${onKick ? ' can-kick' : ''}`} data-testid="vic-mates" role="list" style={big ? { '--n': mates.length } : undefined}>
      {list.map((m) => {
        const face = <Icon atlas="icons_portraits" frame={portraitFrame(m.cls, m.g, m.lk)} size={big ? 40 : 36} />;
        const lock = m.blocked && <i class="vic-lock" data-testid={`vic-lock-${m.seat}`}>🔒</i>;
        const who = `${m.name || 'Bạn'}${m.blocked ? ', chưa vào được màn kế' : ''}`;
        return (
          <span key={m.seat} class={`vic-mate${m.blocked ? ' blocked' : ''}${big && m.me ? ' me' : ''}`} style={big ? seatStyle(m.no) : undefined} data-testid={`vic-mate-${m.seat}`} data-blocked={m.blocked ? '1' : '0'} data-host={m.host ? '1' : '0'} role="listitem" aria-label={big && m.no !== null ? `Bạn số ${m.no + 1}, ${who}` : who}>
            {big ? (
              <span class="vic-face">
                {face}
                <SeatNo seat={m.no} />
                {lock}
              </span>
            ) : (
              face
            )}
            {big && <b class="vic-name">{m.name}</b>}
            {m.host && <i class="vic-crown">👑</i>}
            {!big && lock}
            {onKick && !m.me && <ConfirmBtn icon="👢" label="Mời bạn ra khỏi đội" testid={`vic-kick-${m.seat}`} cls="kick" onYes={() => onKick(m.seat)} />}
          </span>
        );
      })}
    </div>
  );
}
